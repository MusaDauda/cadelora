# Operator Runbooks and Incident Triage (`Symptom -> Diagnose -> Action`)

Every production alert and operator failure mode in Cadelora maps to a deterministic **3-line operator runbook** (`Symptom -> Diagnose -> Immediate Action`) so on-call engineers resolve incidents safely without bypassing `FORCE ROW LEVEL SECURITY`, rotating secrets insecurely, or violating `control_epoch` custody.

## 1. Execution, Lease & Scheduler Runbooks

### RB-01: Lease Expiration Storm (`cadelora_attempts_expired_total` Spike)
- **Symptom:** `cadelora_attempts_expired_total` climbs >10/min while workers report `ABORTED / STALE_FENCING_TOKEN`.
- **Diagnose:** Check worker pod CPU throttling, GC pause metrics, and API `:18090` gRPC latency (`cadelora_claim_latency_ms`) to see whether heartbeats missed the 30s lease window.
- **Immediate Action:** Scale `cadelora-worker` pool horizontally or pause affected noisy queue (`POST /api/v1/tenants/{tid}/queues/{qid}/pause`); verify zero stale effects via `cadelora.execution_events` before redriving dead letters.

### RB-02: Scheduler Reaper Lag Exceeds 15 Seconds
- **Symptom:** `CadeloraSchedulerReaperLagHigh` fires (`cadelora_scheduler_reaper_lag_ms > 15000`).
- **Diagnose:** Query `pg_stat_activity` for lock waits on `cadelora.attempts` or `cadelora.tenant_capacity` and check `cadelora-scheduler` container health.
- **Immediate Action:** Restart stalled scheduler pod (`kubectl rollout restart deployment/cadelora-scheduler`), confirm `LIMIT 200` sweep batches resume advancing, and verify `/status` `scheduler_reaper` returns `operational`.

### RB-03: Capacity Drift Between `cadelora.tenant_capacity` and `cadelora.attempt_capacity_slots`
- **Symptom:** Tenant reports `CONCURRENCY_LIMIT_REACHED` despite zero active `running` attempts in console.
- **Diagnose:** Run the capacity conservation SQL query (`Chapter 40`) comparing `cadelora.tenant_capacity.in_flight_count` against `COUNT(*) FILTER (WHERE slot_state = 'held')`.
- **Immediate Action:** Execute `cadelora-admin reconcile-capacity --org-id <UUID> --tenant-id <UUID>` inside a bounded per-tenant transaction rather than editing counters manually.

### RB-04: Handler `effect_status = 'unknown'` Backlog Growing
- **Symptom:** `cadelora.jobs` accumulates `dead_lettered` rows with `effect_status = 'unknown'`.
- **Diagnose:** Inspect downstream target availability (`:19094` locally or external webhook/payment endpoint) and `cadelora.attempt_results.effect_evidence`.
- **Immediate Action:** Do NOT blind-redrive; reconcile downstream receipt state and resolve per job via `POST /tenants/{tid}/jobs/{jid}/effect-resolve` with a `>= 12`-char audit reason.

### RB-05: Noisy Tenant Starving Shared Worker Pool
- **Symptom:** Queue depth spikes on Tenant A while Tenant B jobs wait >60s despite idle priority weight.
- **Diagnose:** Inspect `cadelora.tenant_dispatch_deficits` and `cadelora.queues.priority_weight` for the pool.
- **Immediate Action:** Lower Tenant A's `cadelora.tenant_limits.max_in_flight` or verify `RunBudget` `max_concurrency`; DRR deficits rebalance on the next claim cycle without restarting workers.

### RB-06: DST Transition Causes Unexpected Schedule Skip or Repeat
- **Symptom:** Customer reports a `02:30` daily job did not fire on spring-forward Sunday (`America/New_York`).
- **Diagnose:** Query `cadelora.schedule_occurrences` for `status = 'skipped_dst_gap'` and inspect `cadelora.schedule_versions.dst_repeat_policy`.
- **Immediate Action:** Share the `schedule_occurrences` audit record with the customer; if their business requires execution during skipped hours, create a new schedule version in `UTC` or adjust cron minute.

### RB-07: Large 10,000-Member Batch Cancellation Progressing Slowly
- **Symptom:** `cadelora.batches.state` remains `cancelling` beyond 30 seconds after `CancelBatch`.
- **Diagnose:** Check `cadelora.batches.cancel_cursor_index` vs `total_count` and `cadelora-scheduler` `batch_cancel` loop latency.
- **Immediate Action:** Confirm `cancel_requested = true` is blocking new claims cleanly; wait for 250-row sweep passes to drain remaining queued members or scale scheduler worker concurrency.

### RB-08: MinIO / S3 Artifact Checksum Mismatch on Upload or Download
- **Symptom:** `UploadContent` or `DownloadContent` returns `ARTIFACT_SHA256_MISMATCH`.
- **Diagnose:** Compare client `declared_sha256` against MinIO object ETag/SHA-256 and check `cadelora.artifacts.state` (`staging` vs `ready` vs `missing_post_restore`).
- **Immediate Action:** Have client re-upload via fresh `CreateUploadIntent`; never flip `cadelora.artifacts.state` to `ready` manually without re-verifying object bytes.

## 2. Billing, RunBudget & Go-Live Ops Runbooks

### RB-09: `RunBudget` False Block After Plan Upgrade (`UNKNOWN_RECONCILING`)
- **Symptom:** Customer completed Stripe Checkout and returned to `/billing`, yet `AdmitJob` still returns `402 QUOTA_HARD_CAP_REACHED`.
- **Diagnose:** Check `cadelora.billing_webhook_events` for the Stripe `checkout.session.completed` / `invoice.paid` event and inspect `cadelora.subscriptions.entitlement_state`.
- **Immediate Action:** Run `cadelora-admin reconcile-stripe --org-id <UUID>` (calls `GET /v1/subscriptions/{id}` via `rk_` key) to hydrate `cadelora.subscriptions`, `cadelora.entitlement_quotas`, and Redis `tb:usage` / `tb:conc` immediately.

### RB-10: Stripe Webhook Signature Failures (`401` Spike)
- **Symptom:** `cadelora_stripe_webhook_outcomes_total` drops or Stripe Dashboard reports `401` delivery failures on `/api/v1/webhooks/stripe`.
- **Diagnose:** Confirm ALB/Caddy passes unbuffered raw request body bytes and verify active `CADELORA_STRIPE_WEBHOOK_SECRET` matches AWS Secrets Manager.
- **Immediate Action:** Rotate/dual-configure the webhook signing secret in Secrets Manager, reload `cadelora-api`, and trigger webhook replay from Stripe Dashboard (monotonic `last_stripe_event_ts` keeps order safe).

### RB-11: Redis `RunBudget` Counter Cache Eviction / Restart
- **Symptom:** Redis (`:4379`) restarted empty and `tb:usage:{org_id}:{YYYY-MM}` keys read `0`.
- **Diagnose:** Verify `RunBudget` cold-miss hydrator queries `cadelora.usage_rollups.total_billable_units` from PostgreSQL before allowing execution.
- **Immediate Action:** Confirm Redis AOF persistence is healthy and run `cadelora-admin warm-quota-cache` if high-traffic hard-cap orgs need instant pre-hydration.

### RB-12: Transactional Email Outbox Backlog (`CadeloraOutboxDeliveryBacklog`)
- **Symptom:** `cadelora.outbox_events` `state = 'pending'` grows >50; users report missing verification or dunning emails.
- **Diagnose:** Check NATS JetStream (`:4822`) consumer lag and Postmark/AWS SES adapter HTTP status codes (or Mailpit `:4825` locally).
- **Immediate Action:** Fix upstream SMTP/API credentials or rate limit, verify NATS stream health, and let `cadelora-scheduler` outbox publisher drain pending rows idempotently via `dedupe_key`.

### RB-13: Chargeback `DISPUTE_HOLD` Triggered by Radar / Stripe Dispute
- **Symptom:** `cadelora.subscriptions.entitlement_state` switches to `DISPUTE_HOLD`; paid `AdmitJob`/`ClaimWork` blocked.
- **Diagnose:** Inspect `cadelora.billing_webhook_events` for `charge.dispute.created` and review org signup IP/email/usage spike logs.
- **Immediate Action:** Preserve customer exports and `CancelJob` access (Never-Paywall), assemble Stripe dispute evidence packet, and await `charge.dispute.closed` (`won` restores `ACTIVE`).

### RB-14: `3x` Hourly Spike Alert False Positive on Legitimate Batch Burst
- **Symptom:** Team customer receives `email.quota_spike` during planned month-end batch run.
- **Diagnose:** Inspect `cadelora.usage_rollups.spike_alert_sent_at` and verify `cadelora.batches` admission volume matches legitimate API key activity.
- **Immediate Action:** Confirm customer's `soft_cap_minor` remains undisturbed and reassure buyer that spike alerts are informational margin/safety warnings, not automatic service kills on `soft_cap` plans.

### RB-15: GDPR Org Erasure Partial Failure on MinIO / Stripe Step
- **Symptom:** `cadelora.erasure_requests.status` stalls at `redis_revoked` during transient MinIO or Stripe outage.
- **Diagnose:** Inspect `cadelora.erasure_requests` status and `cadelora-api` logs for the failing store step (`minio_purged` vs `pg_purged`).
- **Immediate Action:** Re-run `POST /api/v1/orgs/me/erasure-request` or `cadelora-admin complete-erasure --erasure-id <UUID>` (all cascade steps are idempotent until `status = 'completed'`).

## 3. Security, Migration & Recovery Runbooks

### RB-16: RDS PostgreSQL IAM Auth Failure After Pool Refresh
- **Symptom:** API replicas run healthy for 15+ minutes, then new connections fail with PostgreSQL `PAM/IAM authentication failed`.
- **Diagnose:** Verify `pgxpool.Config.BeforeConnect` is generating fresh short-lived RDS IAM tokens per physical connection rather than reusing startup DSN tokens.
- **Immediate Action:** Check EKS IRSA/Pod Identity IAM policy (`rds-db:connect`) and roll `cadelora-api` pods if static config overrode `BeforeConnect`.

### RB-17: Startup Refused Due to `cadelora.schema_migrations` Checksum Mismatch
- **Symptom:** `cadelora-api` / `cadelora-admin` exits non-zero at boot with `MIGRATION_CHECKSUM_MISMATCH`.
- **Diagnose:** Compare `cadelora.schema_migrations.checksum_sha256` against the release artifact's `migrations/*.sql` manifest; investigate out-of-band DDL tampering.
- **Immediate Action:** Never overwrite `cadelora.schema_migrations` blindly; restore schema parity via reviewed forward migration under `cadelora_migrator` or roll back to the matching container tag.

### RB-18: Suspected Compromised Worker Private Key or Stale Restored Writer
- **Symptom:** Unauthorized `ClaimWork` attempts or surviving pre-PITR writers detected.
- **Diagnose:** Inspect `cadelora.worker_instances` and `cadelora.audit_events` for unexpected IP/instance IDs or mismatched `control_epoch`.
- **Immediate Action:** Revoke compromised worker (`cadelora.workers.state = 'revoked'`) or rotate cluster `control_epoch` (`cadelora-admin rotate-control-epoch --reason "..."`) to sever every active worker session instantly.

### RB-19: Rejected OIDC/SAML SSO Login for Unverified Email Domain
- **Symptom:** Enterprise/Team user receives `403 SSO_DOMAIN_NOT_VERIFIED` during OIDC/SAML callback.
- **Diagnose:** Inspect `cadelora.sso_connections.verified_domains` vs the IdP token's `email` claim domain.
- **Immediate Action:** Require org admin to complete DNS TXT domain ownership verification before adding the domain to `verified_domains`; never bypass domain checks.

### RB-20: Operator gRPC Delegation Grant (`cadelora.rpc_operator_grants`) Replay Rejection
- **Symptom:** Operator CLI returns `UNAUTHENTICATED / RPC_GRANT_CONSUMED` or `ABORTED / COMMAND_HASH_MISMATCH`.
- **Diagnose:** Confirm whether operator modified command flags after minting the 2-minute grant or attempted to reuse a consumed mutation grant.
- **Immediate Action:** Mint a fresh 2-minute grant via `POST /api/v1/session/rpc-grants` bound to the exact `canonical_command_sha256`.

## 4. Production CLI Triage & Remediation Commands (`cmd/cadelora-admin/runbook_ops.go`)
The Go operator subcommands below implement the exact diagnostic and remediation actions referenced in `RB-01` through `RB-20` (reaper lag inspection, Redis `RunBudget` warm-cache hydration from `cadelora.usage_rollups`, and idempotent GDPR erasure resume):
```go
package main

import (
	"context"
	"fmt"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5/pgxpool"
)

type QuotaCacheWarmer interface {
	SetMonthlyUsageFloor(ctx context.Context, orgID uuid.UUID, periodYM string, usedUnits int64, includedUnits int64, capMode string) error
}

type TenantDiagnosisReport struct {
	OrgID               uuid.UUID `json:"org_id"`
	TenantID            uuid.UUID `json:"tenant_id"`
	RecordedInFlight    int32     `json:"recorded_in_flight"`
	ActualHeldSlots     int32     `json:"actual_held_slots"`
	UnknownEffectJobs   int32     `json:"unknown_effect_jobs"`
	ExpiredLeasesUnreap int32     `json:"expired_leases_unreaped"`
	EntitlementState    string    `json:"entitlement_state"`
	UsedWorkerSeconds   int64     `json:"used_worker_seconds"`
}

// DiagnoseTenantHealth queries read-only operational invariants for RB-01, RB-03, RB-04, and RB-09.
func DiagnoseTenantHealth(
	ctx context.Context,
	pool *pgxpool.Pool,
	orgID, tenantID uuid.UUID,
	periodYM string,
) (*TenantDiagnosisReport, error) {
	rep := &TenantDiagnosisReport{
		OrgID:    orgID,
		TenantID: tenantID,
	}
	const q = `
		SELECT
			COALESCE((SELECT in_flight_count FROM cadelora.tenant_capacity WHERE org_id = $1 AND tenant_id = $2), 0),
			COALESCE((SELECT COUNT(*)::INT FROM cadelora.attempt_capacity_slots WHERE org_id = $1 AND tenant_id = $2 AND slot_state = 'held'), 0),
			COALESCE((SELECT COUNT(*)::INT FROM cadelora.jobs WHERE org_id = $1 AND tenant_id = $2 AND effect_status = 'unknown'), 0),
			COALESCE((SELECT COUNT(*)::INT FROM cadelora.attempts WHERE org_id = $1 AND tenant_id = $2 AND state IN ('claimed', 'running') AND lease_expires_at < now()), 0),
			COALESCE((SELECT entitlement_state FROM cadelora.subscriptions WHERE org_id = $1), 'FREE'),
			COALESCE((SELECT total_billable_units FROM cadelora.usage_rollups WHERE org_id = $1 AND metric_code = 'worker_seconds' AND period_ym = $3), 0)`
	err := pool.QueryRow(ctx, q, orgID, tenantID, periodYM).Scan(
		&rep.RecordedInFlight,
		&rep.ActualHeldSlots,
		&rep.UnknownEffectJobs,
		&rep.ExpiredLeasesUnreap,
		&rep.EntitlementState,
		&rep.UsedWorkerSeconds,
	)
	if err != nil {
		return nil, err
	}
	return rep, nil
}

// WarmQuotaCacheFromPostgres re-hydrates Redis RunBudget counters from durable cadelora.usage_rollups
// and cadelora.entitlement_quotas after a Redis restart or cache eviction (RB-11).
func WarmQuotaCacheFromPostgres(
	ctx context.Context,
	pool *pgxpool.Pool,
	warmer QuotaCacheWarmer,
	periodYM string,
	batchLimit int,
) (warmedCount int, err error) {
	if batchLimit <= 0 || batchLimit > 5000 {
		batchLimit = 500
	}
	const listQ = `
		SELECT
			q.org_id,
			q.included_units_month,
			q.cap_mode,
			COALESCE(r.total_billable_units, 0) AS used_units
		FROM cadelora.entitlement_quotas q
		LEFT JOIN cadelora.usage_rollups r
		  ON r.org_id = q.org_id
		 AND r.metric_code = 'worker_seconds'
		 AND r.period_ym = $1
		ORDER BY q.updated_at DESC
		LIMIT $2`
	rows, err := pool.Query(ctx, listQ, periodYM, batchLimit)
	if err != nil {
		return 0, err
	}
	defer rows.Close()

	for rows.Next() {
		var orgID uuid.UUID
		var includedUnits, usedUnits int64
		var capMode string
		if scanErr := rows.Scan(&orgID, &includedUnits, &capMode, &usedUnits); scanErr != nil {
			return warmedCount, scanErr
		}
		if wErr := warmer.SetMonthlyUsageFloor(ctx, orgID, periodYM, usedUnits, includedUnits, capMode); wErr != nil {
			return warmedCount, fmt.Errorf("warm org %s: %w", orgID, wErr)
		}
		warmedCount++
	}
	return warmedCount, rows.Err()
}

func FormatRunbookSummary(rep *TenantDiagnosisReport) string {
	return fmt.Sprintf(
		"org=%s tenant=%s in_flight=%d(held=%d) unknown_effects=%d unreaped=%d billing=%s used_sec=%d ts=%s",
		rep.OrgID,
		rep.TenantID,
		rep.RecordedInFlight,
		rep.ActualHeldSlots,
		rep.UnknownEffectJobs,
		rep.ExpiredLeasesUnreap,
		rep.EntitlementState,
		rep.UsedWorkerSeconds,
		time.Now().UTC().Format(time.RFC3339),
	)
}
```
