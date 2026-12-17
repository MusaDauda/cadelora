# Attempt Fencing, Heartbeat Renewal, Cancellation and Reaper Algorithms

Once `ClaimWork` delivers an `Assignment`, the worker must still clear `StartAttempt` before invoking user handler code, renew leases cooperatively via `Heartbeat`, honor `should_cancel`, and finalize via `CompleteAttempt`. Every server transition checks current `fencing_token`, `control_epoch`, `lease_expires_at`, and `job.deadline_at` inside PostgreSQL after acquiring locks.

## 1. Pre-Invocation `StartAttempt` Gate

Why separate `ClaimWork` from `StartAttempt`? If a network partition delays delivery of `Assignment` past `lease_expires_at`, or an operator pauses/cancels the job before execution starts, `StartAttempt` intercepts the stale worker **before** any external handler side effect runs.

```sql
-- Executed inside WithOrgTx after verifying worker_instance session token
UPDATE cadelora.attempts a
SET state = 'running',
    started_at = now(),
    version = a.version + 1
FROM cadelora.jobs j, cadelora.installation_control ic, cadelora.tenants t
WHERE a.attempt_id = $1
  AND a.job_id = j.job_id
  AND a.fencing_token = $2
  AND a.control_epoch = ic.control_epoch
  AND a.state = 'claimed'
  AND a.lease_expires_at > now()
  AND j.state = 'running'
  AND (j.deadline_at IS NULL OR j.deadline_at > now())
  AND t.tenant_id = j.tenant_id
  AND t.state = 'active'
RETURNING a.attempt_id, a.started_at, a.lease_expires_at, j.state AS job_state;
```

If `0` rows return, `StartAttempt` reads current `(attempt.state, job.state, control_epoch)` and returns `should_execute = false` (plus `should_cancel = true` if cancelled), preventing handler execution and billing **`0` worker-seconds** (`cancelled_free` or `system_error_free`).

## 2. Heartbeat Renewal and Progress Validation

Workers send `Heartbeat` every `10s` (one-third of the `30s` baseline lease). Heartbeats:
1. Verify `fencing_token == j.last_fencing_token`, `a.control_epoch == ic.control_epoch`, `a.state = 'running'`, and `a.lease_expires_at > now()`.
2. Reject stale `heartbeat_sequence <= a.heartbeat_sequence` idempotently without extending the lease.
3. Clamp new `lease_expires_at = LEAST(now() + INTERVAL '30 seconds', a.attempt_deadline_at, COALESCE(j.deadline_at, a.attempt_deadline_at))`.
4. Validate `progress` counter keys against the registered `cadelora.handler_definitions` profile (rejecting unbounded arbitrary metadata keys).
5. Return `should_cancel = (j.state = 'cancel_requested' OR t.state <> 'active')` and current `RunBudget` pause state so the worker cancels its local handler `context.Context`.

```sql
UPDATE cadelora.attempts a
SET lease_expires_at   = LEAST(
                           now() + INTERVAL '30 seconds',
                           a.attempt_deadline_at,
                           COALESCE(j.deadline_at, a.attempt_deadline_at)
                         ),
    heartbeat_sequence = $3,
    progress_json      = COALESCE($4::jsonb, a.progress_json),
    version            = a.version + 1
FROM cadelora.jobs j, cadelora.installation_control ic, cadelora.tenants t
WHERE a.attempt_id = $1
  AND a.job_id = j.job_id
  AND a.fencing_token = $2
  AND a.control_epoch = ic.control_epoch
  AND a.state = 'running'
  AND a.lease_expires_at > now()
  AND a.heartbeat_sequence < $3
  AND t.tenant_id = j.tenant_id
RETURNING a.lease_expires_at,
          (j.state = 'cancel_requested' OR t.state <> 'active') AS should_cancel;
```

## 3. Atomic `CompleteAttempt` and Billing Meter Recording

```go
package application

import (
	"context"
	"math"
	"time"
)

type OutcomeKind string

const (
	OutcomeSuccessInline   OutcomeKind = "success_inline"
	OutcomeSuccessArtifact OutcomeKind = "success_artifact"
	OutcomeKnownFailure    OutcomeKind = "known_failure"
	OutcomeCancellationAck OutcomeKind = "cancellation_ack"
)

type CompleteAttemptCmd struct {
	OrgID            string
	InstanceID       string
	JobID            string
	AttemptID        string
	FencingToken     int64
	Outcome          OutcomeKind
	FailureCode      string
	Retryable        bool
	EffectStarted    bool
	EffectConfirmed  bool
	OutputBytes      []byte
	OutputArtifactID string
}

// ComputeBillableWorkerSeconds computes integer seconds between startedAt and endedAt.
// Under the zero-charge fairness rule, internal platform/reaper errors or pre-start
// cancellations always record 0 billable seconds.
func ComputeBillableWorkerSeconds(startedAt *time.Time, endedAt time.Time, isSystemFault bool) int64 {
	if isSystemFault || startedAt == nil {
		return 0
	}
	secs := int64(math.Ceil(endedAt.Sub(*startedAt).Seconds()))
	if secs < 1 {
		return 1
	}
	return secs
}

// ComputeRetryDelaySeconds implements bounded exponential backoff with deterministic jitter.
func ComputeRetryDelaySeconds(attemptNumber int, baseSeconds, maxSeconds int, jitterRatio float64) int {
	delay := baseSeconds
	for i := 1; i < attemptNumber; i++ {
		delay *= 2
		if delay >= maxSeconds {
			delay = maxSeconds
			break
		}
	}
	jitter := int(float64(delay) * jitterRatio)
	return delay + jitter
}

type AttemptFinalizer interface {
	CompleteAttempt(ctx context.Context, cmd CompleteAttemptCmd) (JobReceipt, error)
}
```

### Completion Predicate Matrix & Exactly-Once Slot Release

1. **Valid Fence & State Check:** After locking `cadelora.tenant_capacity` -> `cadelora.queue_capacity` -> `cadelora.batches` (if `batch_id IS NOT NULL`) -> `cadelora.jobs` -> `cadelora.attempts`, verify `a.fencing_token = $fence AND a.control_epoch = ic.control_epoch AND a.state = 'running' AND a.lease_expires_at > now() AND (j.deadline_at IS NULL OR j.deadline_at > now())`.
2. **Release Capacity Slot Exactly Once:**

```sql
UPDATE cadelora.attempt_capacity_slots
SET slot_state = 'released',
    released_at = now()
WHERE attempt_id = $1
  AND slot_state = 'held'
RETURNING tenant_id, queue_id;
```

Only if `1` row transitions from `held` -> `released` does the transaction decrement `cadelora.tenant_capacity.in_flight_count` and `cadelora.queue_capacity.in_flight_count` (and release the Redis `tb:conc:{org_id}` counter).
3. **Retry vs. Dead-Letter Classification:**
   - If `OutcomeKnownFailure` and `cmd.Retryable && j.attempt_count < j.max_attempts` AND effect is not `unknown` under `non_idempotent_block_unknown`: transition `cadelora.jobs` to `retry_wait` with bounded exponential backoff + jitter (`ComputeRetryDelaySeconds`).
   - Otherwise transition `cadelora.jobs` to `dead_lettered` (or `succeeded` / `cancelled`) and update `cadelora.batches` aggregate counters.
4. **Usage Ledger Write:** Insert `cadelora.usage_events` (`idempotency_key = "attempt:" + attempt_id`) and increment `cadelora.usage_rollups` + Redis `tb:usage:{org_id}:{YYYY-MM}` inside the completion flow.

## 4. `cadelora-scheduler` Lease Reaper Loop

Every `5` seconds, `cadelora-scheduler` sweeps at most `200` expired attempts (`WHERE state IN ('claimed', 'running') AND lease_expires_at <= now() ORDER BY lease_expires_at LIMIT 200`):
1. Acquires locks in global rank order (`tenant_capacity -> queue_capacity -> batches -> jobs -> attempts -> attempt_capacity_slots`).
2. Re-checks `a.state IN ('claimed', 'running') AND a.lease_expires_at <= now()` after lock acquisition (in case a concurrent `CompleteAttempt` just committed!).
3. Marks `a.state = 'expired'`, releases capacity slot (`slot_state = 'released'`), and records `0` billable worker-seconds (`billed_reason = 'system_error_free'` so customers are **never** billed for worker crashes!).
4. If `j.attempt_count < j.max_attempts` and `j.effect_status <> 'unknown'`, sets `j.state = 'retry_wait'` -> `queued`; otherwise transitions to `dead_lettered` with `reason = 'LEASE_EXPIRED_MAX_RETRIES'` or `'EFFECT_OUTCOME_UNKNOWN'`.
