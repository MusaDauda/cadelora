# Atomic Admission, Claim Allocation and Capacity Conservation

Cadelora's execution core relies on strict PostgreSQL lock ordering and deterministic SQL predicates so concurrent API servers, schedulers, and workers never deadlock, leak concurrency slots, or admit conflicting duplicates.

## 1. Global Lock Ordering Invariant

Every transaction mutating multiple core tables MUST acquire row locks (`SELECT ... FOR UPDATE`) in strict ascending rank order:

1. `cadelora.installation_control` (shared read unless rotating `control_epoch`)
2. `cadelora.orgs` / `cadelora.tenants` / `cadelora.queues`
3. `cadelora.tenant_capacity` -> `cadelora.queue_capacity`
4. `cadelora.tenant_dispatch_deficits`
5. `cadelora.batches` (when updating batch counters)
6. `cadelora.jobs`
7. `cadelora.attempts` -> `cadelora.attempt_capacity_slots`
8. `cadelora.worker_instances`

Because every path—`AdmitJob`, `ClaimWork`, `CompleteAttempt`, `CancelJob`, and `ReaperSweep`—follows this exact ascending order, circular lock waits cannot occur.

## 2. Idempotent `AdmitJob` Transaction

`AdmitJob` normalizes payload defaults into canonical JSON/bytes, computes `canonical_cmd_sha256`, and enforces idempotency + active `business_key` uniqueness inside one `READ COMMITTED` transaction under `WithOrgTx`:

```sql
-- Step 1: Check existing command_receipt for (org_id, 'admit_job', idempotency_key)
SELECT receipt_id, canonical_cmd_sha256, response_snapshot
FROM cadelora.command_receipts
WHERE org_id = $1 AND action = 'admit_job' AND idempotency_key = $2
FOR UPDATE;

-- If found and canonical_cmd_sha256 == $3: return cached response_snapshot (200/201 idempotent).
-- If found and canonical_cmd_sha256 != $3: return 409 IDEMPOTENCY_KEY_CONFLICT.

-- Step 2: Check tenant/queue state (must not be held/archived; paused queue still admits!)
SELECT t.state, q.state, tl.max_queued_jobs, tc.queued_count
FROM cadelora.tenants t
JOIN cadelora.queues q ON q.tenant_id = t.tenant_id
JOIN cadelora.tenant_limits tl ON tl.tenant_id = t.tenant_id
JOIN cadelora.tenant_capacity tc ON tc.tenant_id = t.tenant_id
WHERE t.tenant_id = $4 AND q.queue_id = $5
FOR UPDATE OF tc;

-- Step 3: Insert cadelora.jobs, cadelora.job_payloads, cadelora.execution_events, and cadelora.command_receipts atomically.
INSERT INTO cadelora.jobs (
  job_id, org_id, tenant_id, queue_id, handler_id, handler_version,
  business_key, idempotency_key, canonical_cmd_sha256, state,
  max_attempts, attempt_timeout_s, not_before, next_eligible_at, deadline_at, retain_until
)
VALUES (
  $6, $1, $4, $5, $7, $8,
  $9, $2, $3, CASE WHEN $10::timestamptz > now() THEN 'scheduled' ELSE 'queued' END,
  $11, $12, $10, COALESCE($10, now()), $13, $14
)
ON CONFLICT (org_id, tenant_id, queue_id, business_key) DO NOTHING
RETURNING job_id;
```

> **Paused Queue vs. Tenant Hold:** A `paused` queue continues admitting durable jobs (`queued_count` increments) while blocking `ClaimWork` so operators can drain or inspect backlog safely. A `held` tenant rejects new admissions with `409 TENANT_HELD`, blocks `ClaimWork`, and gates ordinary `StartAttempt` transitions.

## 3. Fair `ClaimWork` with Deficit Round-Robin and `SKIP LOCKED`

Workers call `ClaimWork(instance_id, pool_id, maximum_count, wait_timeout_seconds)`. Notice that `ClaimWork` **never** returns jobs from another org or ungranted queue, and **never** creates a second lease when a retry carries the same `claim_request_id`.

```go
package application

import (
	"context"
	"time"
)

type Assignment struct {
	JobID             string    `json:"job_id"`
	AttemptID         string    `json:"attempt_id"`
	TenantID          string    `json:"tenant_id"`
	QueueID           string    `json:"queue_id"`
	HandlerID         string    `json:"handler_id"`
	HandlerVersion    int64     `json:"handler_version"`
	FencingToken      int64     `json:"fencing_token"`
	ControlEpoch      string    `json:"control_epoch"`
	LeaseExpiresAt    time.Time `json:"lease_expires_at"`
	AttemptDeadlineAt time.Time `json:"attempt_deadline_at"`
	JobDeadlineAt     time.Time `json:"job_deadline_at"`
	Validity          string    `json:"validity"` // "VALID" | "EXPIRED" | "SUPERSEDED"
}

type ClaimCommand struct {
	ClaimRequestID string
	OrgID          string
	InstanceID     string
	PoolID         string
	MaximumCount   int32
	WaitTimeout    time.Duration
}

type ClaimResult struct {
	ClaimRequestID string       `json:"claim_request_id"`
	State          string       `json:"claim_state"` // "ASSIGNED" | "EMPTY" | "QUOTA_THROTTLED"
	Assignments    []Assignment `json:"assignments"`
}

func SelectClaimLeaseDuration(attemptTimeoutS int32) time.Duration {
	if attemptTimeoutS > 0 && attemptTimeoutS < 30 {
		return time.Duration(attemptTimeoutS) * time.Second
	}
	return 30 * time.Second
}

type ClaimAllocator interface {
	AllocateAssignments(ctx context.Context, cmd ClaimCommand) (ClaimResult, error)
}
```

### Claim Allocation Steps & SQL Candidate Lock

1. **Recover Existing `claim_request_id`:** If `cadelora.claim_requests` already holds `claim_request_id`, load those exact `assignment_ids`, check their current `lease_expires_at` and `state`, and return them with `Validity = "VALID"` or `"EXPIRED"`—zero duplicate leases created.
2. **Pre-Claim `RunBudget` Check:** Invoke `RunBudget.ReserveExecutionSlot(org_id)` (`Chapter 42`). If `DISPUTE_HOLD`, `RESTRICTED_DOWNGRADED` above `1` slot, or `hard_cap` exhausted, record `claim_state = 'quota_throttled'` and return empty `Assignments` (never killing `CancelJob` or exports).
3. **DRR Candidate Selection:** Select eligible `(tenant_id, queue_id)` pairs granted to `worker_id` in `pool_id` where `tc.in_flight_count < tl.max_in_flight` and `q.state = 'active'`, ordered by `deficit_balance DESC`.
4. **Atomic Row Lock & Fence Minting:**

```sql
-- Lock eligible queued jobs for granted queue without head-of-line blocking
SELECT j.job_id, j.attempt_count, j.attempt_timeout_s, j.deadline_at, j.version
FROM cadelora.jobs j
JOIN cadelora.worker_grants wg
  ON wg.org_id = j.org_id
 AND wg.tenant_id = j.tenant_id
 AND wg.queue_id = j.queue_id
 AND wg.handler_id = j.handler_id
WHERE j.org_id = $1
  AND j.queue_id = $2
  AND j.state = 'queued'
  AND j.next_eligible_at <= now()
  AND wg.worker_id = $3
  AND wg.state = 'active'
  AND j.handler_version BETWEEN wg.min_handler_version AND wg.max_handler_version
ORDER BY j.next_eligible_at ASC, j.admitted_at ASC
LIMIT $4
FOR UPDATE OF j SKIP LOCKED;
```

5. **Commit Lease & Release Capacity Slot Tracking:** Allocate `nextval('cadelora.fencing_seq')`, insert `cadelora.attempts (state = 'claimed')`, insert `cadelora.attempt_capacity_slots (slot_state = 'held')`, increment `cadelora.tenant_capacity.in_flight_count` & `cadelora.queue_capacity.in_flight_count`, update `cadelora.jobs (state = 'running', active_attempt_id, last_fencing_token, attempt_count = attempt_count + 1)`, and deduct DRR deficit.
6. **Long-Poll Wake Hints:** If no work is immediately available (`wait_timeout_seconds > 0`, max `20s`), subscribe briefly to Redis/NATS wake hints for `(org_id, pool_id)` while re-checking PostgreSQL periodically and honoring `ctx.Done()` without holding any DB connection open during the sleep.

## 4. Capacity Conservation Proof Query & Drift Repair

At any quiescent state (or under `ReconcileTenantCapacity`), the following invariant holds identically across all tenants:

```sql
SELECT tc.tenant_id,
       tc.in_flight_count AS recorded_in_flight,
       COUNT(acs.attempt_id) FILTER (WHERE acs.slot_state = 'held') AS actual_held_slots
FROM cadelora.tenant_capacity tc
LEFT JOIN cadelora.attempt_capacity_slots acs ON acs.tenant_id = tc.tenant_id
GROUP BY tc.tenant_id, tc.in_flight_count
HAVING tc.in_flight_count <> COUNT(acs.attempt_id) FILTER (WHERE acs.slot_state = 'held');
```

Whenever `ReconcileTenantCapacity` detects a mismatch (e.g., after an abrupt infrastructure crash before Redis sync), it runs inside `WithOrgTx`, locks `cadelora.tenant_capacity` then `cadelora.attempt_capacity_slots`, updates `in_flight_count` to match `actual_held_slots`, and emits an `audit_events` repair log.
