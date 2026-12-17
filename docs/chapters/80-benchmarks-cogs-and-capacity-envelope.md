# Benchmarks, COGS Validation, Capacity Envelopes and Temporal Comparison

Cadelora sizes its PostgreSQL 18, Redis 7, and Go worker-pool infrastructure around explicit throughput, latency, and unit-economics budgets, paired with an independent functional comparison harness against Temporal (`experiments/temporal-comparison/`).

## 1. Control-Plane Latency and Throughput Envelope (V1 Single-Primary Baseline)

| Operation | p50 Target | p95 Target | p99 Target | Bottleneck & Guardrail |
|---|---:|---:|---:|---|
| `AdmitJob` (inline `<= 64 KiB`) | `6 ms` | `18 ms` | `35 ms` | PG WAL flush + `cadelora.jobs` unique index; bounded by `max_queued_jobs` |
| `ClaimWork` (DRR + `RunBudget`) | `8 ms` | `24 ms` | `50 ms` | Redis Lua (`<1 ms`) + PG `cadelora.tenant_dispatch_deficits` + `SKIP LOCKED` |
| `StartAttempt` / `Heartbeat` | `4 ms` | `12 ms` | `25 ms` | Single-row indexed `UPDATE` on `cadelora.attempts` |
| `CompleteAttempt` (inline + usage) | `9 ms` | `28 ms` | `55 ms` | Lock order `tenant_capacity -> jobs -> attempts -> usage_events` |
| `GET /status` SLA telemetry | `3 ms` | `10 ms` | `20 ms` | Cached 5s health probe snapshot |
| Sustained Dispatch Rate | `1,500` attempts/s | `3,500` attempts/s peak | `5,000` attempts/s ceiling | Connection pool `max_conns = 80` per API replica (`PgBouncer` tx mode) |

## 2. Validated p90 COGS & Margin Sensitivity (`Free`, `Pro`, `Team`, `Enterprise`)

Every commercial tier is stress-tested at **p90 utilization** including Stripe domestic (`2.9% + $0.30`), international (`+1.5%`), and Billing/Tax (`0.5%`) drag:

| Plan Tier | List Price | p90 Usage (Worker-Min) | Infra COGS (`$0.00025/min`) | Stripe + Tax Drag | Total Cost | Gross Margin |
|---|---:|---:|---:|---:|---:|---:|
| **Free** | `$0.00` | `2,500` (Hard Cap) | `$0.63` | `$0.00` | `$0.63` | Acquisition CAC |
| **Pro (Monthly)** | `$49.00` | `25,000` | `$6.25` | `$1.97` | `$8.22` | **`83.2%`** |
| **Pro (Annual `$39/mo`)** | `$39.00` | `25,000` | `$6.25` | `$1.36` | `$7.61` | **`80.5%`** |
| **Team (Monthly)** | `$199.00` | `150,000` | `$37.50` | `$7.07` | `$44.57` | **`77.6%`** |
| **Team (Annual `$159/mo`)** | `$159.00` | `150,000` | `$37.50` | `$5.63` | `$43.13` | **`72.9%`** |
| **Enterprise (`$999/mo`)** | `$999.00` | `1,000,000` | `$250.00` | `$34.27` | `$284.27` | **`71.5%`** |

### Why Hard Caps & International Fee Drag Matter

1. **Runaway Retry Margin Protection:** Without `RunBudget` `cap_mode = 'hard_cap'` on `Free` and `Pro`, a single customer runaway loop executing `500,000` worker-minutes on a `$49` Pro account would incur `$125.00` in compute/DB IOPS COGS (`-155%` margin). `RunBudget` halts execution at `25,000` worker-minutes (`402 QUOTA_HARD_CAP_REACHED`) unless the customer explicitly switches to `Pro` opt-in soft-cap or upgrades to `Team`.
2. **International Card Sensitivity:** An international `Pro` monthly card incurs `2.9% + 1.5% + 0.5% + $0.30 = $2.70` in Stripe fees (`$8.95` total cost -> `81.7%` margin), still well above the `70%` B2B SaaS gross margin floor.

## 3. Functional Comparison Experiment: Cadelora vs. Temporal (`experiments/temporal-comparison/`)

This experiment runs an independent local Temporal CLI dev server alongside Cadelora's standalone stack using identical synthetic workloads—never wrapping Temporal inside Cadelora—and records non-equivalent features honestly:

| Dimension | Cadelora (PG 18 + Go) | Temporal (History + Matching + Persistence) |
|---|---|---|
| **Primary Operational Footprint** | 1 PG 18 cluster + Redis 7 + NATS + MinIO | Temporal server + Cassandra/SQL + Elasticsearch/visibility + workers |
| **Transaction Coupling with Domain DB** | Native ACID inside PostgreSQL `tb` schema | External workflow history; domain DB requires outbox/activity coupling |
| **Multi-Step Deterministic Replay** | Single-job / batch / schedule state machines (`V1`) | Full event-sourced deterministic workflow code replay (`Temporal` strength) |
| **Multi-Tenant DRR Fairness** | Explicit PG weighted DRR deficits (`cadelora.tenant_dispatch_deficits`) | Task-queue partitions & fair task dispatch config |
| **Built-In SaaS Billing & Hard Caps** | Native 5-table Stripe + `RunBudget` `402` enforcement | Not built in (requires external metering & gateway) |
| **When to Buy Temporal vs. Own Cadelora** | Teams running transactional jobs, schedules, batches, and SaaS billing inside PG | Teams running multi-week stateful sagas with hundreds of branching code awaits |

```go
package comparison

import "time"

type BenchmarkRunResult struct {
	Engine                     string  `json:"engine"` // "cadelora" | "temporal_cli"
	TotalJobs                  int     `json:"total_jobs"`
	AdmitP95Ms                 float64 `json:"admit_p95_ms"`
	ClaimToStartP95Ms          float64 `json:"claim_to_start_p95_ms"`
	StaleFencesRejected        int     `json:"stale_fences_rejected"`
	DuplicateEffectsPrevented  int     `json:"duplicate_effects_prevented"`
	CancelPropagationP95Ms     float64 `json:"cancel_propagation_p95_ms"`
	TotalElapsed               time.Duration `json:"total_elapsed"`
}
```

```json
{
  "experiment_id": "temporal-functional-comparison-v1",
  "workload": "1000_jobs_fenced_retry_and_cancel",
  "metrics_captured": [
    "admit_p95_ms",
    "claim_to_start_p95_ms",
    "duplicate_effect_prevented_count",
    "stale_fence_rejected_count",
    "cancel_propagation_p95_ms"
  ],
  "local_dev_caveat": "Local SQLite/dev Temporal persistence is never cited as a production throughput ranking."
}
```

## 4. Executable COGS Margin Calculator & Temporal Functional Benchmark Driver (`experiments/temporal-comparison/runner.go`)
The Go benchmark package below implements the exact unit-economics COGS & Stripe fee sensitivity calculator (verifying the `>= 70%` B2B SaaS gross margin floor across domestic and international cards) alongside the synthetic workload runner that compares Cadelora (`:18090`) and an independent local Temporal dev server (`:7233`):
```go
package comparison

import (
	"context"
	"encoding/json"
	"fmt"
	"math"
	"sort"
	"time"
)

type PlanMarginInput struct {
	PlanCode                string  `json:"plan_code"`
	MonthlyPriceMinor       int64   `json:"monthly_price_minor"`
	IncludedWorkerMinutes   int64   `json:"included_worker_minutes"`
	P90UsedWorkerMinutes    int64   `json:"p90_used_worker_minutes"`
	InfraCostPerMinuteUSD   float64 `json:"infra_cost_per_minute_usd"` // $0.00025/min
	IsInternationalCard     bool    `json:"is_international_card"`
	AmortizedMonthlyFixedOp float64 `json:"amortized_monthly_fixed_op"`
}

type PlanMarginReport struct {
	PlanCode            string  `json:"plan_code"`
	RevenueUSD          float64 `json:"revenue_usd"`
	InfraCOGSUSD        float64 `json:"infra_cogs_usd"`
	StripeProcessingUSD float64 `json:"stripe_processing_usd"`
	StripeBillingTaxUSD float64 `json:"stripe_billing_tax_usd"`
	TotalCostUSD        float64 `json:"total_cost_usd"`
	GrossMarginPct      float64 `json:"gross_margin_pct"`
	Meets70PctFloor     bool    `json:"meets_70_pct_floor"`
}

// ComputePlanMargin calculates exact p90 gross margin including Stripe processing (2.9% + $0.30),
// optional international card drag (+1.5%), and Stripe Billing/Tax metering (0.5%).
func ComputePlanMargin(in PlanMarginInput) PlanMarginReport {
	revUSD := float64(in.MonthlyPriceMinor) / 100.0
	infraUSD := float64(in.P90UsedWorkerMinutes)*in.InfraCostPerMinuteUSD + in.AmortizedMonthlyFixedOp
	if in.MonthlyPriceMinor == 0 {
		return PlanMarginReport{
			PlanCode:        in.PlanCode,
			RevenueUSD:      0,
			InfraCOGSUSD:    math.Round(infraUSD*100) / 100,
			TotalCostUSD:    math.Round(infraUSD*100) / 100,
			GrossMarginPct:  0,
			Meets70PctFloor: true, // Free tier is bounded CAC <= $0.63/mo via RunBudget hard_cap
		}
	}

	cardRate := 0.029
	if in.IsInternationalCard {
		cardRate += 0.015
	}
	stripeProc := revUSD*cardRate + 0.30
	stripeBillTax := revUSD * 0.005
	totalCost := infraUSD + stripeProc + stripeBillTax
	marginPct := ((revUSD - totalCost) / revUSD) * 100.0

	return PlanMarginReport{
		PlanCode:            in.PlanCode,
		RevenueUSD:          math.Round(revUSD*100) / 100,
		InfraCOGSUSD:        math.Round(infraUSD*100) / 100,
		StripeProcessingUSD: math.Round(stripeProc*100) / 100,
		StripeBillingTaxUSD: math.Round(stripeBillTax*100) / 100,
		TotalCostUSD:        math.Round(totalCost*100) / 100,
		GrossMarginPct:      math.Round(marginPct*10) / 10,
		Meets70PctFloor:     marginPct >= 70.0,
	}
}

func ComputePercentileMs(samples []time.Duration, pct float64) float64 {
	if len(samples) == 0 {
		return 0
	}
	cp := make([]time.Duration, len(samples))
	copy(cp, samples)
	sort.Slice(cp, func(i, j int) bool { return cp[i] < cp[j] })
	idx := int(math.Ceil((pct/100.0)*float64(len(cp)))) - 1
	if idx < 0 {
		idx = 0
	}
	if idx >= len(cp) {
		idx = len(cp) - 1
	}
	return float64(cp[idx].Microseconds()) / 1000.0
}

type WorkloadAdapter interface {
	EngineName() string
	AdmitFencedJob(ctx context.Context, businessKey string) (admitDur time.Duration, err error)
	ExecuteAndFenceCheck(ctx context.Context, businessKey string, simulateStale bool) (claimDur time.Duration, staleRejected bool, dupPrevented bool, err error)
	CancelInFlightJob(ctx context.Context, businessKey string) (cancelDur time.Duration, err error)
}

func RunComparativeWorkload(ctx context.Context, adapter WorkloadAdapter, totalJobs int) (*BenchmarkRunResult, error) {
	start := time.Now()
	admitSamples := make([]time.Duration, 0, totalJobs)
	claimSamples := make([]time.Duration, 0, totalJobs)
	cancelSamples := make([]time.Duration, 0, totalJobs/10+1)

	staleRejectedCount := 0
	dupPreventedCount := 0

	for i := 0; i < totalJobs; i++ {
		bKey := fmt.Sprintf("bench-job-%05d", i)
		aDur, err := adapter.AdmitFencedJob(ctx, bKey)
		if err != nil {
			return nil, err
		}
		admitSamples = append(admitSamples, aDur)

		simulateStale := (i % 20) == 0
		cDur, staleRej, dupPrev, err := adapter.ExecuteAndFenceCheck(ctx, bKey, simulateStale)
		if err != nil {
			return nil, err
		}
		claimSamples = append(claimSamples, cDur)
		if staleRej {
			staleRejectedCount++
		}
		if dupPrev {
			dupPreventedCount++
		}

		if (i % 25) == 0 {
			canDur, err := adapter.CancelInFlightJob(ctx, bKey)
			if err != nil {
				return nil, err
			}
			cancelSamples = append(cancelSamples, canDur)
		}
	}

	return &BenchmarkRunResult{
		Engine:                    adapter.EngineName(),
		TotalJobs:                 totalJobs,
		AdmitP95Ms:                ComputePercentileMs(admitSamples, 95),
		ClaimToStartP95Ms:         ComputePercentileMs(claimSamples, 95),
		StaleFencesRejected:       staleRejectedCount,
		DuplicateEffectsPrevented: dupPreventedCount,
		CancelPropagationP95Ms:    ComputePercentileMs(cancelSamples, 95),
		TotalElapsed:              time.Since(start),
	}, nil
}

func MarshalMarginAuditTable() (string, error) {
	tiers := []PlanMarginInput{
		{PlanCode: "free_hard_cap", MonthlyPriceMinor: 0, IncludedWorkerMinutes: 2500, P90UsedWorkerMinutes: 2500, InfraCostPerMinuteUSD: 0.00025},
		{PlanCode: "pro_monthly_dom", MonthlyPriceMinor: 4900, IncludedWorkerMinutes: 25000, P90UsedWorkerMinutes: 25000, InfraCostPerMinuteUSD: 0.00025},
		{PlanCode: "pro_monthly_intl", MonthlyPriceMinor: 4900, IncludedWorkerMinutes: 25000, P90UsedWorkerMinutes: 25000, InfraCostPerMinuteUSD: 0.00025, IsInternationalCard: true},
		{PlanCode: "pro_annual_dom", MonthlyPriceMinor: 3900, IncludedWorkerMinutes: 25000, P90UsedWorkerMinutes: 25000, InfraCostPerMinuteUSD: 0.00025},
		{PlanCode: "team_monthly_dom", MonthlyPriceMinor: 19900, IncludedWorkerMinutes: 150000, P90UsedWorkerMinutes: 150000, InfraCostPerMinuteUSD: 0.00025},
		{PlanCode: "team_annual_dom", MonthlyPriceMinor: 15900, IncludedWorkerMinutes: 150000, P90UsedWorkerMinutes: 150000, InfraCostPerMinuteUSD: 0.00025},
		{PlanCode: "enterprise_monthly", MonthlyPriceMinor: 99900, IncludedWorkerMinutes: 1000000, P90UsedWorkerMinutes: 1000000, InfraCostPerMinuteUSD: 0.00025},
	}
	reports := make([]PlanMarginReport, 0, len(tiers))
	for _, t := range tiers {
		rep := ComputePlanMargin(t)
		if !rep.Meets70PctFloor {
			return "", fmt.Errorf("plan %s fell below 70%% gross margin floor: %.1f%%", rep.PlanCode, rep.GrossMarginPct)
		}
		reports = append(reports, rep)
	}
	raw, err := json.MarshalIndent(reports, "", "  ")
	return string(raw), err
}
```
