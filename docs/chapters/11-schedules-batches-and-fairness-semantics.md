# Schedules, Batches and Deficit Round-Robin Fairness Semantics

Cadelora provides deterministic recurring schedules (interval and IANA timezone-aware calendar cron), atomic fan-out batches with resumable cancellation, and multi-tenant Deficit Round-Robin (DRR) weighted scheduling. Every scheduling decision is derived from PostgreSQL database time (`now() AT TIME ZONE 'UTC'`) and bounded indexed scans so multiple `cadelora-scheduler` instances run concurrently without leader-election split-brain.

## 1. Immutable Schedule Versions and Recurrence Envelopes

A schedule (`cadelora.schedules`) owns a mutable control header (`state`: `active | paused | retired`, `misfire_policy`, `max_catchup_count`) and an append-only sequence of immutable `cadelora.schedule_versions` rows (`version_num`, `recurrence_kind`, `interval_seconds`, `cron_expr`, `timezone`, `default_input`, `default_options`).

1. **Interval Recurrence (`interval`):** Uses exact epoch-aligned timestamps (`anchor_at + k * interval_seconds`). Each occurrence carries deterministic `occurrence_key = fmt.Sprintf("sched:%s:v%d:k%d", scheduleID, versionNum, k)`.
2. **Calendar Cron Recurrence (`calendar`):** Evaluates 5-field cron expressions (`minute hour day-of-month month day-of-week`) against an explicit pinned IANA timezone (`America/New_York`, `Europe/London`, `UTC`) converted to UTC instants using Go `time.LoadLocation` backed by pinned `tzdata`.
3. **DST Ambiguity & Gap Rules:**
   - **Spring Forward (Skipped Local Time, e.g., `02:30` skipped):** If a scheduled local minute does not exist on a DST transition day, the occurrence is **skipped** (`skipped_dst_gap` logged in `cadelora.schedule_occurrences`) rather than silently shifting by 1 hour.
   - **Fall Back (Repeated Local Hour, e.g., `01:30` occurs twice):** Cadelora evaluates against UTC instants; the first occurrence (`EDT -04:00`) fires once and the second (`EST -05:00`) is **distinct in UTC** or deduplicated per configured `dst_repeat_policy` (`first_only` default, `both` explicit). Occurrence identity always encodes the exact UTC Unix timestamp (`sched:<id>:v<ver>:utc<unix>`), preventing duplicate local-minute collisions.

### Worked DST & Month-End Evaluation Examples

| Rule / Cron Expression | Zone | Target Date | Evaluated UTC Instants | Classification |
|---|---|---|---|---|
| `30 2 * * *` | `America/New_York` | `2027-03-14` (Spring Forward) | None (`02:30` skipped between `01:59 EST` and `03:00 EDT`) | `skipped_dst_gap` |
| `30 1 * * *` (`first_only`) | `America/New_York` | `2026-11-01` (Fall Back) | `2026-11-01T05:30:00Z` only (`01:30 EDT`) | `admitted` once |
| `30 1 * * *` (`both`) | `America/New_York` | `2026-11-01` (Fall Back) | `05:30:00Z` (`EDT`) AND `06:30:00Z` (`EST`) | `admitted` twice (distinct UTC keys) |
| `0 9 31 * *` | `UTC` | `2026-11-30` (30-day month) | None (next match is `2026-12-31T09:00:00Z`) | Standard cron DOM match |

## 2. Misfire Policies and Bounded Sparse Scanning

When `cadelora-scheduler` recovers from maintenance or worker saturation, `misfire_policy` governs overdue slots:

| Policy | Behavior on Overdue Occurrences (`scheduled_for < now() - grace_window`) |
|---|---|
| `skip` | Marks missed slots `skipped_misfire` in `cadelora.schedule_occurrences` and advances `next_run_at` to the next future slot. |
| `fire_latest` | Admits at most the single most recent overdue occurrence and marks older slots `skipped_misfire`. |
| `catchup_bounded` | Admits up to `max_catchup_count` (hard ceiling `50` per transaction) oldest overdue slots in chronological order; remainder marked `skipped_overflow`. |

Every scheduler tick locks at most `100` due schedules (`SELECT ... FROM cadelora.schedules WHERE state = 'active' AND next_run_at <= now() ORDER BY next_run_at LIMIT 100 FOR UPDATE SKIP LOCKED`), inserts `cadelora.schedule_occurrences` with `ON CONFLICT (schedule_id, occurrence_key) DO NOTHING`, and atomically admits the corresponding `cadelora.jobs` rows in the same transaction.

> **Billing Rule for Schedules:** Defining, pausing, validating, or skipping a misfired schedule bills **`0` worker-minutes**. Only admitted jobs that execute `StartAttempt` consume tenant worker-minute quota, and `RunBudget` checks org entitlement before dispatching scheduled jobs (`blocked_quota` occurrence state if over hard cap).

## 3. Atomic Batches, Progress Aggregation and Resumable Cancellation

A batch (`cadelora.batches`) groups `1` to `10,000` heterogeneous jobs admitted under one atomic transaction (`AdmitBatch`) or chunked staged upload before seal:

1. **Dense Membership (`cadelora.batch_members`):** Every member tracks `(batch_id, member_index, job_id, terminal_state, effect_status)`. Zero gaps in `0..total_count-1` allow keyset resumable cursor scans (`WHERE member_index >= cancel_cursor_index`).
2. **Incremental Counter Invariant:** `cadelora.batches` maintains `total_count`, `queued_count`, `running_count`, `succeeded_count`, `failed_count`, `cancelled_count`, and `unknown_effect_count`. Whenever a member job reaches a terminal state, the completion/cancellation transaction updates `cadelora.batch_members` and `cadelora.batches` counters atomically in fixed lock order (`cadelora.batches` after `cadelora.jobs`? Wait: strictly `cadelora.batches` rank 5 BEFORE `cadelora.jobs` rank 6!).
3. **Resumable Batch Cancellation (`CancelBatch`):** Large batches (`10,000` members) cannot hold a multi-second lock across all rows. `CancelBatch` marks `cadelora.batches.cancel_requested = true` immediately (blocking new member claims) and cancels members in bounded pages of `250` rows per transaction via `cadelora-scheduler` until `queued_count + running_count == 0`.
4. **Partial Failure Semantics:** If `9,998` members succeed and `2` enter `dead_lettered`, `cadelora.batches.state` transitions to `completed_with_failures`, preserving per-member diagnostics and allowing targeted redrive of only failed members without re-running the `9,998` succeeded jobs.

## 4. Weighted Deficit Round-Robin (DRR) Multi-Tenant Fairness

Raw `SELECT ... FOR UPDATE SKIP LOCKED ORDER BY created_at` suffers from head-of-line starvation when Tenant A submits 50,000 jobs and Tenant B submits 5 jobs. Cadelora eliminates noisy-neighbor starvation using PostgreSQL-persisted Deficit Round-Robin (`cadelora.tenant_dispatch_deficits`):

```go
package scheduling

type TenantQueueWeight struct {
	TenantID      string
	QueueID       string
	Weight        int64 // 1..1000 based on plan_tier and configured queue priority
	Deficit       int64 // accumulated dispatch credits
	ActiveSlots   int32
	MaxSlots      int32 // min(queue_max_slots, org_entitlement.max_concurrency)
}

// ComputeNextDeficitRound updates DRR credits across eligible tenants in a pool.
// Each tenant gains quantum = Weight * baseQuantum up to maxDeficitCap,
// preventing an idle tenant from hoarding unbounded burst credits.
func ComputeNextDeficitRound(tenants []TenantQueueWeight, baseQuantum, maxDeficitCap int64) []TenantQueueWeight {
	out := make([]TenantQueueWeight, len(tenants))
	for i, t := range tenants {
		if t.ActiveSlots < t.MaxSlots {
			next := t.Deficit + (t.Weight * baseQuantum)
			if next > maxDeficitCap {
				next = maxDeficitCap
			}
			t.Deficit = next
		}
		out[i] = t
	}
	return out
}

// SelectFairQueueOrder picks queues with positive deficit and available capacity,
// deducting dispatchCost per claimed job so high-throughput tenants yield to waiting peers.
func SelectFairQueueOrder(tenants []TenantQueueWeight, dispatchCost int64, maxClaims int) []string {
	var picks []string
	work := make([]TenantQueueWeight, len(tenants))
	copy(work, tenants)

	for len(picks) < maxClaims {
		bestIdx := -1
		for i, t := range work {
			if t.ActiveSlots >= t.MaxSlots || t.Deficit < dispatchCost {
				continue
			}
			if bestIdx == -1 || t.Deficit > work[bestIdx].Deficit {
				bestIdx = i
			}
		}
		if bestIdx == -1 {
			break
		}
		picks = append(picks, work[bestIdx].QueueID)
		work[bestIdx].Deficit -= dispatchCost
		work[bestIdx].ActiveSlots++
	}
	return picks
}
```

### Fairness SQL Replenishment & Starvation Invariants

```sql
-- Bounded DRR credit replenishment executed inside ClaimWork when eligible queues exist
UPDATE cadelora.tenant_dispatch_deficits d
SET deficit_balance = LEAST(
  2000,
  d.deficit_balance + (GREATEST(d.weight, 10) * 100)
)
FROM cadelora.queues q, cadelora.tenants t
WHERE d.pool_id = $1
  AND d.queue_id = q.queue_id
  AND d.tenant_id = t.tenant_id
  AND q.state = 'active'
  AND t.state = 'active'
  AND EXISTS (
    SELECT 1 FROM cadelora.jobs j
    WHERE j.queue_id = d.queue_id AND j.state = 'queued' AND j.next_eligible_at <= now()
  );
```

1. **Starvation Prevention:** Lower-priority queues (`priority = 1`) still receive a minimum `10` floor weight (`GREATEST(d.weight, 10)`) per pool sweep so urgent queues (`priority = 100`) cannot permanently starve background cleanups.
2. **Worker Pool Grants (`cadelora.worker_grants`):** Shared worker pools only claim work for `(tenant_id, queue_id)` pairs with an active, non-revoked grant matching the worker's verified `handler_id` + `handler_version` compatibility range. Empty grants mean **zero** tenants, never "all tenants".
3. **RunBudget Interlock:** Even when a tenant has positive DRR deficit and queued jobs, `ClaimWork` skips that tenant immediately if `RunBudget` flags `entitlement_state IN ('DISPUTE_HOLD', 'RESTRICTED_DOWNGRADED')` or `hard_cap` exhaustion, recording an `execution_event` (`quota_blocked`) without burning worker slots.

## 5. Schedule & Fairness Configuration Profile

```yaml
schedule_defaults:
  max_catchup_count: 50
  grace_window_seconds: 60
  dst_repeat_policy: first_only
  scheduler_batch_limit: 100
fairness:
  drr_base_quantum: 100
  drr_max_deficit_cap: 2000
  low_priority_floor_weight: 10
  batch_cancel_page_size: 250
```
