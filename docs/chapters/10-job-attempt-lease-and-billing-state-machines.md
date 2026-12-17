# Job, Attempt, Lease and Billing State Machines

Cadelora coordinates two coupled but cleanly separated state machines: the **Durable Execution FSM** (`cadelora.jobs` and `cadelora.attempts`) and the **9-State Entitlement & Dunning FSM** (`cadelora.subscriptions`). Every transition executes inside a bounded PostgreSQL transaction with explicit conditional predicates (`WHERE version = $expected AND state = $expected`), never across open external network calls.

## 1. Durable Job and Attempt Lifecycle States

| Entity | State | Meaning and Transition Invariant |
|---|---|---|
| `cadelora.jobs` | `scheduled` | Delayed job (`not_before > now()`); scheduler transitions to `queued` once `now() >= not_before`. |
| `cadelora.jobs` | `queued` | Eligible for `ClaimWork` under DRR tenant/queue weights and `RunBudget` admission. |
| `cadelora.jobs` | `running` | Has one active non-expired `cadelora.attempts` row with highest `fencing_token`. |
| `cadelora.jobs` | `retry_wait` | Previous attempt failed/timed out with `attempt_count < max_attempts`; `next_eligible_at` computed deterministically. |
| `cadelora.jobs` | `cancel_requested` | Operator/SDK called `CancelJob` while an attempt was running; awaits `CancellationAck` or lease expiry. |
| `cadelora.jobs` | `succeeded` | Terminal success; immutable `cadelora.attempt_results` committed under winning `fencing_token`. |
| `cadelora.jobs` | `dead_lettered` | Terminal failure after exhausting `max_attempts`, non-retryable handler error, or expired `deadline_at`; eligible for manual redrive. |
| `cadelora.jobs` | `cancelled` | Terminal cancellation confirmed before start (`cancelled_free`) or acknowledged during run. |
| `cadelora.attempts` | `claimed` | Lease allocated via `ClaimWork`; worker has not yet called `StartAttempt`. |
| `cadelora.attempts` | `running` | `StartAttempt` verified `fencing_token` + `control_epoch` + `RunBudget`; billing timer starts here. |
| `cadelora.attempts` | `succeeded` / `failed` / `cancelled` / `expired` | Terminal attempt classification; releases capacity slot and Redis concurrency slot atomically. |

```mermaid
stateDiagram-v2
    [*] --> scheduled: not_before in future
    [*] --> queued: immediate admission
    scheduled --> queued: scheduler eligible
    queued --> running: ClaimWork + StartAttempt
    queued --> cancelled: CancelJob before claim
    running --> succeeded: CompleteAttempt valid fence
    running --> retry_wait: retryable failure or lease expired
    running --> dead_lettered: non-retryable or max_attempts
    running --> cancel_requested: CancelJob while running
    cancel_requested --> cancelled: CancellationAck or reaper expiry
    cancel_requested --> succeeded: CompleteAttempt wins race before ack
    retry_wait --> queued: backoff elapsed
    retry_wait --> cancelled: CancelJob during backoff
    dead_lettered --> queued: explicit operator Redrive
```

## 2. Explicit Job State Transition Guard Matrix

| Transition | Triggering Path | Required SQL Precondition & Lock Rank | Emitted Execution Event |
|---|---|---|---|
| `scheduled -> queued` | `SchedulerPromote` | `state = 'scheduled' AND not_before <= now()` | `job.became_eligible` |
| `queued -> running` | `ClaimWork` | `t.state = 'active' AND q.state = 'active' AND j.state = 'queued'` | `attempt.claimed` |
| `running -> succeeded` | `CompleteAttempt` | `a.fencing_token = $f AND a.control_epoch = ic.control_epoch AND a.lease_expires_at > now()` | `attempt.succeeded` |
| `running -> retry_wait` | `CompleteAttempt` / `Reaper` | `attempt_count < max_attempts AND effect_status <> 'unknown'` | `attempt.retry_scheduled` |
| `running -> dead_lettered` | `CompleteAttempt` / `Reaper` | `attempt_count >= max_attempts OR non_retryable OR effect_status = 'unknown'` | `job.dead_lettered` |
| `queued/retry_wait -> cancelled` | `CancelJob` | `j.state IN ('scheduled', 'queued', 'retry_wait') AND j.version = $v` | `job.cancelled` |
| `running -> cancel_requested` | `CancelJob` | `j.state = 'running' AND j.version = $v` | `job.cancel_requested` |
| `cancel_requested -> cancelled` | `CancellationAck` / `Reaper` | `a.fencing_token = $f OR a.lease_expires_at <= now()` | `job.cancelled` |
| `dead_lettered -> queued` | `RedriveJob` | `j.state = 'dead_lettered' AND (effect_status <> 'unknown' OR ack_unknown_effect = true)` | `job.redriven` |

## 3. Canonical 9-State Stripe Entitlement and Dunning FSM

Cadelora implements the canonical 9-state monetization lifecycle from `SOVEREIGN_BILLING_PATTERN.md` inside `cadelora.subscriptions`, mutated exclusively by verified Stripe webhooks (`POST /api/v1/webhooks/stripe`) or the background Stripe reconciliation loop (`UNKNOWN_RECONCILING`).

```mermaid
stateDiagram-v2
    [*] --> FREE
    FREE --> TRIALING: checkout trial started
    FREE --> ACTIVE: invoice.paid verified
    TRIALING --> ACTIVE: invoice.paid verified
    TRIALING --> RESTRICTED_DOWNGRADED: trial expired unpaid
    ACTIVE --> PAST_DUE_GRACE: invoice.payment_failed
    PAST_DUE_GRACE --> ACTIVE: invoice.paid recovered
    PAST_DUE_GRACE --> RESTRICTED_DOWNGRADED: grace_ends_at 7d elapsed
    ACTIVE --> DISPUTE_HOLD: charge.dispute.created
    DISPUTE_HOLD --> ACTIVE: dispute won
    DISPUTE_HOLD --> CANCELED_TERMINATED: dispute lost
    ACTIVE --> CANCELED_END_OF_PERIOD: cancel_at_period_end true
    PAST_DUE_GRACE --> CANCELED_END_OF_PERIOD: cancel_at_period_end true
    CANCELED_END_OF_PERIOD --> CANCELED_TERMINATED: current_period_end reached
    CANCELED_TERMINATED --> FREE: revert to Free baseline
    ACTIVE --> UNKNOWN_RECONCILING: stripe timeout or webhook gap
    UNKNOWN_RECONCILING --> ACTIVE: GET subscription reconciled
```

| State | Trigger & Grace Window | Execution & Billing Rules |
|---|---|---|
| `FREE` | Default workspace signup or post-cancellation revert | `2,500` worker-min/mo, `1` concurrency slot, `hard_cap`, Never-Paywall active |
| `TRIALING` | Verified Checkout trial start | Trial tier quotas with `hard_cap` COGS ceiling |
| `ACTIVE` | `invoice.paid` / paid `checkout.session.completed` | Full tier concurrency & worker-minute allowance |
| `PAST_DUE_GRACE` | `invoice.payment_failed`; `grace_ends_at = now() + 7 days` | Paid jobs keep running for 7 days; Outbox emits dunning emails on **Day 1, Day 3, Day 5, Day 7** |
| `RESTRICTED_DOWNGRADED` | `grace_ends_at` elapsed unpaid or unpaid trial expiry | Drops execution to `FREE` limits; history, exports, Customer Portal & GDPR erasure remain unlocked |
| `DISPUTE_HOLD` | `charge.dispute.created` / `radar.early_fraud_warning.created` | Blocks new paid `ClaimWork`/`StartAttempt`; keeps `CancelJob`, exports & audit logs open |
| `CANCELED_END_OF_PERIOD` | `cancel_at_period_end = true` | Paid quotas continue until `current_period_end` |
| `CANCELED_TERMINATED` | `customer.subscription.deleted` | Terminates paid plan cleanly and falls back to `FREE` |
| `UNKNOWN_RECONCILING` | Stripe API timeout or browser `success_url` before webhook | Blocks duplicate Checkout mutation; background reconciler polls `GET /v1/subscriptions/{id}` |

### Stripe Webhook Event to Subscription State Mapping

| Stripe Event Type | Guard Condition | Resulting `entitlement_state` & Side Effect |
|---|---|---|
| `checkout.session.completed` | `payment_status == 'paid'` & `created >= last_stripe_event_ts` | `ACTIVE` (or `TRIALING`), sync `entitlement_quotas`, clear Redis cache |
| `checkout.session.async_payment_succeeded` | `created >= last_stripe_event_ts` | `ACTIVE`, emit `email.subscription_activated` Outbox event |
| `checkout.session.async_payment_failed` | `created >= last_stripe_event_ts` | `RESTRICTED_DOWNGRADED`, emit `email.async_payment_failed` |
| `invoice.paid` | `created >= last_stripe_event_ts` | `ACTIVE`, reset `grace_ends_at = NULL`, `dunning_stage_sent = 0` |
| `invoice.payment_failed` | `created >= last_stripe_event_ts` | `PAST_DUE_GRACE`, set `grace_ends_at = now() + 7d`, enqueue Day 1 dunning |
| `customer.subscription.updated` | `created >= last_stripe_event_ts` | Updates `plan_tier`, `seat_count`, `cancel_at_period_end`, `current_period_end` |
| `customer.subscription.deleted` | `created >= last_stripe_event_ts` | `CANCELED_TERMINATED -> FREE`, reset quotas to Free tier |
| `charge.dispute.created` | `created >= last_stripe_event_ts` | `DISPUTE_HOLD`, immediate ops Outbox alert, freeze paid claims |
| `charge.dispute.closed` | `status == 'won'` vs `'lost'` | `ACTIVE` (if won) or `CANCELED_TERMINATED` (if lost) |

## 4. External Effect Certainty vs. Local Outcome Separation

Cadelora strictly separates **local durable attempt state** from **external handler side-effect certainty**:

1. **Before `StartAttempt`:** Zero external effects can be authorized because the worker does not yet hold an `active` execution acknowledgement.
2. **During Handler Execution:** The worker constructs a deterministic `effect_key = sha256(tenant_id || job_id || business_key || effect_step)` and attaches `(fencing_token, control_epoch, effect_key)` to downstream calls.
3. **Unknown Outcome (`effect_status = 'unknown'`):** If a worker crashes or its lease expires after initiating an outbound HTTP/RPC call but before `CompleteAttempt` commits, the reaper transitions the attempt to `expired` and marks `effect_status = 'unknown'` when `effect_evidence` indicates an outbound start without verified confirmation.
4. **Blocking Unsafe Automatic Replay:** Handlers flagged `effect_policy = 'non_idempotent_block_unknown'` transition the job to `dead_lettered` with `reason = 'EFFECT_OUTCOME_UNKNOWN'` instead of blindly spawning a second attempt that could double-charge or double-mutate downstream state.

## 5. Worked Race Timelines

### 5.1 Claim Response Lost Between API and Worker

1. Worker W1 calls `ClaimWork(pool="default", max_count=1)`. API commits `cadelora.attempts` (`attempt_id=A1`, `fencing_token=42`, `lease_expires_at = now() + 30s`) and saves the assignment batch under `claim_request_id` in `cadelora.claim_requests`.
2. TCP connection drops before W1 reads the gRPC response.
3. W1 retries `ClaimWork` with the **exact same `claim_request_id`**. API returns the recovered immutable assignment `A1` with current `validity` (without allocating a second attempt `A2` or leaking a concurrency slot).
4. If the 30s lease expired during the disconnect, `validity` reports `EXPIRED` and W1 skips `StartAttempt`, keeping capacity intact.

### 5.2 Stale Worker Races CompleteAttempt Against Reaper and Successor Worker

1. Worker W1 holds `A1` (`fencing_token=42`, `lease_expires_at = T+30s`), then pauses for 45s on a GC/network stall.
2. At `T+35s`, `cadelora-scheduler` reaper acquires row lock on `cadelora.jobs` then `cadelora.attempts`, sees `lease_expires_at < now()`, marks `A1` `expired`, releases W1's slot, and transitions job to `retry_wait` -> `queued`.
3. At `T+36s`, Worker W2 claims `A2` (`fencing_token=43`) and executes downstream effect with `X-Cadelora-Fence: 43`.
4. At `T+45s`, W1 wakes up and calls `CompleteAttempt(A1, fencing_token=42)`. The SQL conditional update `WHERE attempt_id = $1 AND fencing_token = 42 AND status = 'running'` affects `0` rows; API returns `ABORTED / STALE_FENCE` (`409 Conflict`), and `usage_events` logs `system_error_free` (`0` billable units) for `A1`. If W1 also sent a late request to the synthetic effect sink (`:19094`), the sink rejects `42 < 43` with `409 STALE_FENCING_TOKEN`.

### 5.3 Cancellation Races Completion

1. Operator calls `CancelJob(job_id=J1)` while `A1` is `running`. API transitions `J1` to `cancel_requested` and sets `should_cancel = true`.
2. If W1 calls `CompleteAttempt(success)` **before** receiving `should_cancel = true` and **before** `lease_expires_at`, the `CompleteAttempt` transaction wins the row lock on `J1`, verifies `status IN ('running', 'cancel_requested')` under valid fence, and transitions `J1` to `succeeded` (`already_succeeded = true` returned to late cancel polls).
3. If W1 detects `should_cancel = true` on `Heartbeat` and sends `CancellationAck`, `J1` transitions deterministically to `cancelled` and bills only the actual executed worker-seconds up to acknowledgment.

## 6. Three-Outcome Billing Reconciliation Go Implementation

```go
package billing

import (
	"context"
	"errors"
	"time"
)

type ReconcileOutcome string

const (
	OutcomeConfirmedPaid   ReconcileOutcome = "CONFIRMED_PAID"
	OutcomeConfirmedUnpaid ReconcileOutcome = "CONFIRMED_UNPAID"
	OutcomeStillUnknown    ReconcileOutcome = "STILL_UNKNOWN"
)

type StripeSubStatus struct {
	StripeSubID      string
	Status           string
	CurrentPeriodEnd time.Time
	EventTimestamp   time.Time
}

type StripeFetcher interface {
	FetchSubscription(ctx context.Context, stripeSubID string) (StripeSubStatus, error)
}

func ClassifyStripeStatus(sub StripeSubStatus) (ReconcileOutcome, string) {
	switch sub.Status {
	case "active":
		return OutcomeConfirmedPaid, "ACTIVE"
	case "trialing":
		return OutcomeConfirmedPaid, "TRIALING"
	case "past_due":
		return OutcomeConfirmedUnpaid, "PAST_DUE_GRACE"
	case "unpaid", "incomplete_expired":
		return OutcomeConfirmedUnpaid, "RESTRICTED_DOWNGRADED"
	case "canceled":
		return OutcomeConfirmedUnpaid, "CANCELED_TERMINATED"
	default:
		return OutcomeStillUnknown, "UNKNOWN_RECONCILING"
	}
}

func ReconcileWithBackoff(ctx context.Context, fetcher StripeFetcher, stripeSubID string) (ReconcileOutcome, string, error) {
	if stripeSubID == "" {
		return OutcomeStillUnknown, "UNKNOWN_RECONCILING", errors.New("missing stripe_subscription_id")
	}
	sub, err := fetcher.FetchSubscription(ctx, stripeSubID)
	if err != nil {
		return OutcomeStillUnknown, "UNKNOWN_RECONCILING", err
	}
	outcome, nextState := ClassifyStripeStatus(sub)
	return outcome, nextState, nil
}
```
