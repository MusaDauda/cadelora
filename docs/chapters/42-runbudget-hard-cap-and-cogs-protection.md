# `RunBudget` COGS Hard-Cap Middleware and Free-Tier Abuse Protection

Because Cadelora orchestrates variable-duration distributed workers, an unguarded retry loop or abusive free-tier workspace can burn unbounded worker-minutes and database IOPS. Cadelora enforces **pre-execution `RunBudget` middleware (`P0-C3`)** backed by atomic Redis Lua scripts (`:4379`) and PostgreSQL `cadelora.entitlement_quotas` / `cadelora.usage_rollups` (`:55004`).

## 1. Enforcement Points and `402 QUOTA_HARD_CAP_REACHED`

`RunBudget` executes at **two deterministic gates**:
1. **HTTP / gRPC Job Admission (`AdmitJob` / `AdmitBatch`):** Rejects synchronous job admissions immediately with HTTP **`402 Payment Required`** (or gRPC **`RESOURCE_EXHAUSTED`** with `ErrorInfo.reason = "QUOTA_HARD_CAP_REACHED"`) when the org is in `DISPUTE_HOLD`, `RESTRICTED_DOWNGRADED` above Free baseline, or `cap_mode == 'hard_cap'` with `used_worker_seconds >= included_units_month`.
2. **Pre-Dispatch `ClaimWork` / `StartAttempt`:** Even if jobs were queued earlier before an org hit its ceiling, `ClaimWork` and `StartAttempt` check `RunBudget` before allocating a lease or starting execution, ensuring hard-capped orgs never exceed `included_units_month` or `max_concurrency`.

```json
{
  "error": {
    "code": "QUOTA_HARD_CAP_REACHED",
    "message": "Monthly worker-minute allowance (2,500 min) reached on Free hard_cap plan.",
    "org_id": "01933a10-7b2c-7000-8000-000000000042",
    "plan_tier": "free",
    "cap_mode": "hard_cap",
    "used_worker_seconds": 150000,
    "included_worker_seconds": 150000,
    "portal_url": "/billing",
    "upgrade_url": "/billing?action=upgrade&target=pro"
  },
  "request_id": "req_01933a1109ab"
}
```

## 2. Atomic Redis Concurrency, Cold-Miss Hydration & Usage Lua Guard

Redis stores fast-path counters (`tb:usage:{org_id}:{YYYY-MM}` and `tb:conc:{org_id}`). If Redis was restarted or evicted (`EXISTS == 0`), `RunBudget` hydrates `tb:usage:{org_id}:{YYYY-MM}` synchronously from PostgreSQL `cadelora.usage_rollups` before running the atomic Lua reservation script so Redis restarts never reset monthly quotas to zero!

```go
package billing

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/redis/go-redis/v9"
)

var ErrQuotaHardCapReached = errors.New("QUOTA_HARD_CAP_REACHED")
var ErrConcurrencyLimitReached = errors.New("CONCURRENCY_LIMIT_REACHED")
var ErrEntitlementBlocked = errors.New("ENTITLEMENT_STATE_BLOCKED")

const reserveSlotLua = `
local usage_key = KEYS[1]
local conc_key  = KEYS[2]
local included  = tonumber(ARGV[1])
local max_conc  = tonumber(ARGV[2])
local cap_mode  = ARGV[3]
local ttl_sec   = tonumber(ARGV[4])

local used = tonumber(redis.call("GET", usage_key) or "0")
if cap_mode == "hard_cap" and used >= included then
  return {-1, used, 0}
end

local conc = tonumber(redis.call("GET", conc_key) or "0")
if conc >= max_conc then
  return {-2, used, conc}
end

conc = redis.call("INCR", conc_key)
redis.call("EXPIRE", conc_key, ttl_sec)
return {1, used, conc}
`

type QuotaConfig struct {
	EntitlementState     string
	IncludedSecondsMonth int64
	MaxConcurrency       int32
	CapMode              string
}

type RollupLoader interface {
	LoadMonthlyUsedSeconds(ctx context.Context, orgID, periodMonth string) (int64, error)
}

type RunBudget struct {
	rdb    *redis.Client
	loader RollupLoader
	script *redis.Script
}

func NewRunBudget(rdb *redis.Client, loader RollupLoader) *RunBudget {
	return &RunBudget{rdb: rdb, loader: loader, script: redis.NewScript(reserveSlotLua)}
}

func (q *RunBudget) ReserveExecutionSlot(ctx context.Context, orgID string, qsnap QuotaConfig) error {
	if qsnap.EntitlementState == "DISPUTE_HOLD" || qsnap.EntitlementState == "CANCELED_TERMINATED" {
		return ErrEntitlementBlocked
	}
	now := time.Now().UTC()
	periodMonth := now.Format("2006-01")
	usageKey := fmt.Sprintf("tb:usage:%s:%s", orgID, periodMonth)
	concKey := fmt.Sprintf("tb:conc:%s", orgID)

	exists, err := q.rdb.Exists(ctx, usageKey).Result()
	if err != nil {
		return err
	}
	if exists == 0 && q.loader != nil {
		pgUsed, loadErr := q.loader.LoadMonthlyUsedSeconds(ctx, orgID, periodMonth)
		if loadErr != nil {
			return loadErr
		}
		_ = q.rdb.SetNX(ctx, usageKey, pgUsed, 35*24*time.Hour).Err()
	}

	res, err := q.script.Run(ctx, q.rdb, []string{usageKey, concKey},
		qsnap.IncludedSecondsMonth, qsnap.MaxConcurrency, qsnap.CapMode, 120).Int64Slice()
	if err != nil {
		return err
	}
	switch res[0] {
	case -1:
		return ErrQuotaHardCapReached
	case -2:
		return ErrConcurrencyLimitReached
	default:
		return nil
	}
}

func (q *RunBudget) ReleaseConcurrencySlot(ctx context.Context, orgID string) error {
	concKey := fmt.Sprintf("tb:conc:%s", orgID)
	val, err := q.rdb.Decr(ctx, concKey).Result()
	if err == nil && val < 0 {
		_ = q.rdb.Set(ctx, concKey, 0, 120*time.Second).Err()
	}
	return err
}
```

## 3. Zero-Charge Fairness Rules

Cadelora records every execution outcome in `cadelora.usage_events` with explicit `billed_reason` classification so customers can verify every second billed:

| `billed_reason` | `billable_units` | Condition |
|---|---:|---|
| `included_allowance` | `>= 1` | Valid `StartAttempt` -> terminal completion within `included_units_month`. |
| `metered_usage` | `>= 1` | Valid execution above allowance on `soft_cap` (`Pro` opt-in / `Team` / `Enterprise`); emits Stripe Billing Meter event. |
| `idempotent_replay_free` | **`0`** | Duplicate `AdmitJob` / `ClaimWork` / `CompleteAttempt` retry returning cached receipt. |
| `cancelled_free` | **`0`** | `CancelJob` / `CancelBatch` executed before `StartAttempt` (plus any `CancelJob` call itself). |
| `cached_free` | **`0`** | Deduplicated schedule occurrence check or cached artifact metadata read. |
| `system_error_free` | **`0`** | Attempt reaped due to worker crash, infrastructure loss, `control_epoch` rotation, or stale fence rejection. |

## 4. Threshold Alerts (`70% / 85% / 95%`) and `3x` Hourly Spike Anomaly Detection

1. **Idempotent Threshold Alerts:** Inside `UsageRecorder.RecordAttemptUsage`, after incrementing `cadelora.usage_rollups.total_billable_units`, check `ratio = total_billable_units / included_units_month`. When crossing `0.70`, `0.85`, or `0.95` and the corresponding `alert_70_sent_at` / `alert_85_sent_at` / `alert_95_sent_at` column is `NULL`, set the timestamp and insert `email.quota_threshold` into `cadelora.outbox_events` in the **same transaction**.
2. **3x Hourly Spike Alert:** A sliding hourly bucket (`tb:rate1h:{org_id}:{YYYYMMDDHH}`) compares the current hour's worker-seconds against the trailing 7-day hourly mean. If `current_hour >= 3 * baseline_hour` (minimum threshold `1,800` worker-seconds to avoid noise on low-volume workspaces) and `spike_alert_sent_at` is older than 6 hours, emit `email.quota_spike` via `cadelora.outbox_events`.

```go
package billing

func DetectThresholdCrossing(used, included int64, sent70, sent85, sent95 bool) []int {
	if included <= 0 {
		return nil
	}
	pct := (used * 100) / included
	var alerts []int
	if pct >= 70 && !sent70 {
		alerts = append(alerts, 70)
	}
	if pct >= 85 && !sent85 {
		alerts = append(alerts, 85)
	}
	if pct >= 95 && !sent95 {
		alerts = append(alerts, 95)
	}
	return alerts
}
```

## 5. Free-Tier Sybil & Abuse Throttling + Never-Paywall Exemptions

- **Signup & Email Gate:** Disposable email domains (`IsDisposableEmail`) return `422 DISPOSABLE_EMAIL_REJECTED`; unverified emails cannot create API keys or admit jobs (`403 EMAIL_VERIFICATION_REQUIRED`).
- **Per-IP & Per-Org Rate Limits:** Free tier enforces `1` concurrent worker slot, max `20` queued jobs/minute per org, and `10` signups/hour per `/24` IPv4 (`/48` IPv6) subnet in Redis.
- **Never-Paywall Guarantee:** `RunBudget` middleware is **explicitly bypassed** on `CancelJob`, `CancelBatch`, `/billing/*`, `/settings/audit`, `/status`, `/api/v1/exports/*`, `/api/v1/auth/mfa/*`, and `POST /api/v1/orgs/me/erasure-request`.
