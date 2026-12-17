# Product Contract, Paying ICPs, Commercial Wedge and 4-Rung Pricing

Cadelora is a commercial, standalone durable-execution and fenced worker-orchestration platform (`cadelora`) built for engineering organizations that require PostgreSQL-backed transactional job durability, monotonic lease fencing (`fencing_token` + `control_epoch`), Deficit Round-Robin (DRR) multi-tenant queue fairness, DST-safe calendar schedules, bounded batch fan-out, and first-class HTTP (`:8090`) + gRPC (`:18090`) SDK parity.

## 1. Ideal Customer Profiles (ICPs) and Buyer Pain

Cadelora serves three concrete paying customer segments rather than generic developer demos:

1. **Seed–Series B SaaS & FinTech Backend Teams (Primary ICP — `Pro` & `Team` Tiers):**
   - **Pain:** Redis/BullMQ queues silently lose jobs on OOM/eviction and cannot participate in ACID database transactions alongside domain tables; meanwhile, Temporal Cloud or self-hosted Temporal requires operating Cassandra/Elasticsearch/multi-service clusters and paying per-action premiums or `$1,000+/mo` enterprise minimums.
   - **Wedge:** Cadelora delivers transactional job admission inside PostgreSQL 18 (`tb` schema), monotonic `fencing_token` protection against split-brain duplicate side effects, and drop-in Go/Python/TypeScript SDKs on a single self-contained control plane.
2. **Multi-Tenant B2B Platform & SRE Teams (`Team` & `Enterprise` Tiers):**
   - **Pain:** One noisy tenant flooding a shared worker pool starves paying customers; naive `SKIP LOCKED` queues offer zero cross-tenant weighted fairness or hard worker-minute spend ceilings.
   - **Wedge:** Cadelora enforces PostgreSQL DRR fairness (`cadelora.tenant_dispatch_deficits`), explicit worker-pool tenant grants (`cadelora.worker_grants`), zero-DB-credential worker processes, and pre-dispatch `RunBudget` concurrency/minute hard caps.
3. **AI & Document Pipeline Operators (`Pro` & `Team` Tiers):**
   - **Pain:** Long-running LLM/extraction workers stall, crash mid-run, or loop infinitely on transient upstream failures, creating runaway compute COGS without clear dead-letter redrive or per-tenant kill switches.
   - **Wedge:** Heartbeat lease renewal with cooperative `should_cancel`, synthetic downstream effect-key verification (`:19094` test harness), and automatic 70/85/95% + 3x spike quota alerts protect customer and platform margins simultaneously.

## 2. Competitive Landscape & Wedge Matrix

| Dimension | Cadelora (`Day 04`) | Temporal Cloud / Self-Hosted | Redis + BullMQ / Sidekiq | Cloud Managed Queues (SQS + Lambda) |
|---|---|---|---|---|
| **Storage Authority** | Owned PostgreSQL 18 (`tb` schema + `FORCE RLS`) | History + Matching + Cassandra/SQL + ES | Ephemeral/AOF Redis RAM | Proprietary AWS queue + separate state DB |
| **Fencing Against Stale Workers** | Built-in `BIGINT fencing_token` + `control_epoch` | Activity heartbeat + task token | None natively (at-least-once races) | Visibility timeout only (no monotonic token) |
| **Multi-Tenant Fairness** | Weighted Deficit Round-Robin (`cadelora.tenant_dispatch_deficits`) | Task-queue partitions (Enterprise/tuned) | Manual per-tenant queues | Fair-queue limitations / noisy-neighbor risk |
| **Runaway COGS Protection** | Pre-dispatch `RunBudget` (`402` Hard Cap + 70/85/95% + 3x spike) | Action-based billing (uncapped surprise spikes) | None | Account concurrency limit only |
| **Enterprise SSO (`OIDC`/`SAML`)** | Included on `Team` (`$199/mo`, zero `sso.tax`) | High-tier enterprise gate | Commercial Pro add-on | AWS IAM Identity Center only |

## 3. Value Metric Validation (5-Test Pricing Gate)

| Criterion | Cadelora Design Choice |
|---|---|
| **Value Metric** | **Executed Worker-Minutes/month** (billable run duration from `StartAttempt` to terminal completion, tracked in integer `worker_seconds`) + **Concurrency Slots & Seats** |
| **Test 1: Buyer Alignment** | Scales directly with customer workload volume and parallel worker throughput rather than punishing idle scheduled definitions or stored job history |
| **Test 2: Predictability** | Pre-execution `RunBudget` prevents surprise bills on Free/Pro (`hard_cap`) and triggers 70/85/95% + 3x spike Outbox alerts on all tiers |
| **Test 3: Zero-Charge Fairness** | Duplicate retries (`idempotent_replay_free`), pre-start cancellations (`cancelled_free`), cached lookups (`cached_free`), and platform/reaper faults (`system_error_free`) bill `0` units |
| **Test 4: Marginal Cost Track** | Directly tracks control-plane DB/API/MinIO/OTel compute (`$0.00025/worker-min` p90 COGS) |
| **Test 5: Defensibility** | Combines PostgreSQL ACID fencing, DRR multi-tenant scheduling, and OIDC/SAML SSO without `sso.tax` surcharges |

## 4. Four-Rung Commercial Pricing Ladder (USD)

All monetary amounts are persisted in integer minor units (`BIGINT` cents) paired with `CHAR(3)` ISO-4217 currency (`USD` default).

| Feature / Quota | Free (`$0`) | Pro (`$49/mo` or `$39/mo` annual) | Team (`$199/mo` or `$159/mo` annual) | Enterprise (`$999+/mo`) |
|---|---|---|---|---|
| **Monthly Price (`unit_amount_minor`)** | `0` | `4900` (`46800` yr) | `19900` (`190800` yr) | `99900`+ custom |
| **Included Worker-Minutes / mo** | `2,500` (`150,000` sec) | `25,000` (`1,500,000` sec) | `150,000` (`9,000,000` sec) | `1,000,000+` |
| **Overage Rate** | Hard-capped (`0`) | `$0.002/min` (`opt-in` only) | `$0.0015/min` (`15` cents / 100 min) | Custom committed rate |
| **Max Concurrency (`max_concurrency`)** | `1` slot | `10` slots | `50` slots | `250+` dedicated pools |
| **Included Seats (`max_seats`)** | `2` | `5` | `15` (`+$19/seat` extra) | Unlimited |
| **Active Schedules & Batches** | `2` schedules | `25` schedules | Unlimited | Unlimited |
| **Audit & Job Retention (`retention_days`)** | `7` days | `30` days | `90` days | `365+` days |
| **Default Cap Policy (`cap_mode`)** | `hard_cap` (immutable) | `hard_cap` (opt-in soft cap) | `soft_cap` (configurable spend cap) | Contract SLA + alerts |
| **Authentication & SSO** | Passkeys, Argon2id, MFA | Passkeys, MFA, OAuth | OIDC/SAML SSO included | OIDC/SAML + SCIM + dedicated KMS |
| **Support & Operations** | Community docs | Email + `/status` SLA | Priority support + 15m Break-Glass | Dedicated Slack + 99.95% SLA + DPA |

```json
{
  "pricing_catalog_version": "2026-11-01",
  "currency": "USD",
  "tax_code": "txcd_10103001",
  "tiers": [
    {"plan_tier": "free", "monthly_minor": 0, "annual_minor": 0, "included_worker_minutes": 2500, "included_worker_seconds": 150000, "max_concurrency": 1, "max_seats": 2, "retention_days": 7, "cap_mode": "hard_cap", "sso_enabled": false},
    {"plan_tier": "pro", "monthly_minor": 4900, "annual_minor": 46800, "included_worker_minutes": 25000, "included_worker_seconds": 1500000, "overage_per_1k_minor": 200, "max_concurrency": 10, "max_seats": 5, "retention_days": 30, "cap_mode": "hard_cap", "sso_enabled": false},
    {"plan_tier": "team", "monthly_minor": 19900, "annual_minor": 190800, "included_worker_minutes": 150000, "included_worker_seconds": 9000000, "overage_per_1k_minor": 150, "max_concurrency": 50, "max_seats": 15, "extra_seat_minor": 1900, "retention_days": 90, "cap_mode": "soft_cap", "sso_enabled": true},
    {"plan_tier": "enterprise", "monthly_minor": 99900, "annual_minor": 999000, "included_worker_minutes": 1000000, "included_worker_seconds": 60000000, "max_concurrency": 250, "max_seats": 1000, "retention_days": 365, "cap_mode": "soft_cap", "sso_enabled": true}
  ]
}
```

## 5. Modeled p90 COGS Unit Economics and Stripe Fee Sensitivity

Every tier margin model accounts explicitly for infrastructure cost **and** payment-rail drag (**Stripe domestic `2.9% + $0.30`**, **international `+1.5%`**, **Stripe Billing/Tax `~0.5%`**):

| Cost Component (p90 Monthly Utilization) | Free (`2.5k` min) | Pro Monthly (`$49`) | Pro Annual (`$39/mo`) | Team Monthly (`$199`) |
|---|---:|---:|---:|---:|
| **PG 18 + API + Scheduler Compute (`$0.18 / 1k` min)** | `$0.45` | `$4.50` | `$4.50` | `$27.00` |
| **MinIO Payload/Artifact I/O + Redis/NATS (`$0.07 / 1k` min)** | `$0.18` | `$1.75` | `$1.75` | `$10.50` |
| **Stripe Domestic Fee (`2.9% + $0.30`)** | `$0.00` | `$1.72` | `$1.16` (amortized `$13.87/yr`) | `$6.07` |
| **Stripe Billing & Automatic Tax Fee (`0.5%`)** | `$0.00` | `$0.25` | `$0.20` | `$1.00` |
| **Total Modeled p90 COGS + Payment Drag** | **`$0.63`** | **`$8.22`** | **`$7.61`** | **`$44.57`** |
| **Gross Margin (Domestic / International `-1.5%`)** | Free Acquisition | **`83.2%`** / `81.7%` | **`80.5%`** / `79.0%` | **`77.6%`** / `76.1%` |

- **Free-Tier Sybil & COGS Cap:** Disposable email domains are rejected at registration, email verification is mandatory before admitting jobs, and Free concurrency is capped at `1` slot with a strict `2,500` worker-min/mo hard cap (`$0.63` worst-case CAC/infra burn per active Free workspace).
- **Annual vs. Monthly Fee Drag Sensitivity:** On a hypothetical `$19/mo` micro-tier, Stripe's `$0.30` fixed floor consumes `1.58%` alone (`4.98%` total fee drag vs. `3.97%` on `$49/mo` Pro). Keeping Pro at `$49/mo` monthly (`$468/yr` annual) protects `>79%` gross margin across domestic and international cards.

## 6. Mandatory Never-Paywall List

The following capabilities MUST NEVER be blocked by plan tier, `PAST_DUE_GRACE`, `RESTRICTED_DOWNGRADED`, `DISPUTE_HOLD`, or `402 QUOTA_HARD_CAP_REACHED`:

1. **Security Controls & Alerts:** WebAuthn Passkeys, TOTP MFA enrollment/verification, RBAC role revocation, session logout, leaked-credential warnings, and dual-logged break-glass audit visibility (`/settings/audit`).
2. **Customer Data Export:** Full JSON/CSV/artifact exports of jobs, attempts, execution events, and dead-letter payloads.
3. **Billing Transparency & Self-Cancellation:** Access to `/billing`, current usage rollups, historical invoices, and Stripe Customer Portal cancellation/downgrade.
4. **In-Flight Safety Cancellation:** `CancelJob` and `CancelBatch` commands to halt running work and stop further downstream side effects.
5. **Self-Serve GDPR Erasure:** `POST /api/v1/orgs/me/erasure-request` executing multi-store tenant deletion while retaining anonymized 7-year tax/invoice references.

## 7. Durable Domain Promises and V1 vs. V2 Scope

- **Durable Admission Promise:** Once `AdmitJob` returns `201 Created` (HTTP) or `OK` (gRPC), the job row, payload (inline `<= 64 KiB` or verified MinIO artifact), idempotency receipt, and `job.admitted` execution event are durably committed in PostgreSQL 18.
- **Monotonic Lease Fencing:** Every attempt receives a monotonically increasing `fencing_token` (`BIGINT`) plus installation `control_epoch` (`UUID`). Stale workers whose lease expired or whose `control_epoch` changed during failover cannot commit `CompleteAttempt` or authorize downstream effect mutations.
- **V1 Baseline (This Blueprint):** Single-cluster PostgreSQL 18 + Go API/Scheduler/Worker + Redis 7 + NATS + MinIO + React 19 Console + Stripe Checkout/Portal/Tax/Dunning + `RunBudget` + Temporal comparison harness.
- **V2 Roadmap (Out of Scope for V1):** Multi-region active-active Raft metadata replication, custom Rust/Wasm untrusted user-code sandboxing (covered by Day 15 Patchmere), and multi-cloud KMS BYOK federation.

## 8. Core Go Domain & Entitlement Catalog Types

```go
package domain

import "time"

type PlanTier string

const (
	TierFree       PlanTier = "free"
	TierPro        PlanTier = "pro"
	TierTeam       PlanTier = "team"
	TierEnterprise PlanTier = "enterprise"
)

type EntitlementState string

const (
	StateFree                EntitlementState = "FREE"
	StateTrialing            EntitlementState = "TRIALING"
	StateActive              EntitlementState = "ACTIVE"
	StatePastDueGrace        EntitlementState = "PAST_DUE_GRACE"
	StateRestrictedDowngrade EntitlementState = "RESTRICTED_DOWNGRADED"
	StateDisputeHold         EntitlementState = "DISPUTE_HOLD"
	StateCanceledEOP         EntitlementState = "CANCELED_END_OF_PERIOD"
	StateCanceledTerminated  EntitlementState = "CANCELED_TERMINATED"
	StateUnknownReconciling  EntitlementState = "UNKNOWN_RECONCILING"
)

type TierDefaults struct {
	Tier                 PlanTier
	MonthlyMinor         int64
	AnnualMinor          int64
	IncludedSecondsMonth int64
	OveragePer1KMinMinor int64
	MaxConcurrency       int32
	MaxSeats             int32
	RetentionDays        int32
	DefaultCapMode       string
	SSOEnabled           bool
}

var CatalogDefaults = map[PlanTier]TierDefaults{
	TierFree: {
		Tier: TierFree, MonthlyMinor: 0, AnnualMinor: 0,
		IncludedSecondsMonth: 150000, MaxConcurrency: 1, MaxSeats: 2,
		RetentionDays: 7, DefaultCapMode: "hard_cap", SSOEnabled: false,
	},
	TierPro: {
		Tier: TierPro, MonthlyMinor: 4900, AnnualMinor: 46800,
		IncludedSecondsMonth: 1500000, OveragePer1KMinMinor: 200, MaxConcurrency: 10, MaxSeats: 5,
		RetentionDays: 30, DefaultCapMode: "hard_cap", SSOEnabled: false,
	},
	TierTeam: {
		Tier: TierTeam, MonthlyMinor: 19900, AnnualMinor: 190800,
		IncludedSecondsMonth: 9000000, OveragePer1KMinMinor: 150, MaxConcurrency: 50, MaxSeats: 15,
		RetentionDays: 90, DefaultCapMode: "soft_cap", SSOEnabled: true,
	},
	TierEnterprise: {
		Tier: TierEnterprise, MonthlyMinor: 99900, AnnualMinor: 999000,
		IncludedSecondsMonth: 60000000, MaxConcurrency: 250, MaxSeats: 1000,
		RetentionDays: 365, DefaultCapMode: "soft_cap", SSOEnabled: true,
	},
}

type QuotaSnapshot struct {
	OrgID               string
	Tier                PlanTier
	State               EntitlementState
	IncludedUnitsMonth  int64
	UsedUnitsMonth      int64
	MaxConcurrency      int32
	ActiveConcurrency   int32
	CapMode             string
	SoftCapMinor        *int64
	PeriodEnd           time.Time
}
```
