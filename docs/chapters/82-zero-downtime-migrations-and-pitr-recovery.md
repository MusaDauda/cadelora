# Zero-Downtime Migrations, WAL PITR Recovery and Epoch Quarantine

Restoring a PostgreSQL 18 backup after a cluster incident introduces subtle split-brain risks: restored rows might contain pre-backup `lease_expires_at` timestamps or stale `worker_instances` tokens while external downstream systems (or Stripe subscriptions) already advanced past the snapshot point-in-time. Cadelora governs both zero-downtime migrations and populated PITR recovery with strict `control_epoch` quarantine.

## 1. Expand-Contract Zero-Downtime Migration Order

1. **Step 1 (Expand — Backward Compatible):** `cadelora_migrator` adds nullable columns, new tables, or `CREATE INDEX CONCURRENTLY` while older `cadelora-api` replicas remain running.
2. **Step 2 (Dual-Write / Rollout):** Deploy new `cadelora-api` / `cadelora-scheduler` replicas reading both old and new shapes and writing the expanded columns.
3. **Step 3 (Contract — Next Release):** After confirming `0` old replicas remain, backfill defaults in bounded `1,000`-row batches and enforce `NOT NULL` / drop legacy columns.
4. **Checksum Refusal:** Every binary checks `cadelora.schema_migrations.checksum_sha256` at boot and refuses to start if schema history was altered out-of-band.

```sql
-- Example Expand-Contract Migration (0009_expand_priority_tier.sql)
-- Step 1: Expand nullable column + non-blocking concurrent index
ALTER TABLE cadelora.queues ADD COLUMN IF NOT EXISTS priority_class TEXT NULL;
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_cadelora_queues_priority_class
  ON cadelora.queues (org_id, priority_class) WHERE priority_class IS NOT NULL;
```

## 2. Populated WAL PITR Recovery Drill & First Quarantine `control_epoch`

Never restore a backup straight into live production traffic! Execute the following 6-step recovery protocol in an isolated recovery VPC/cluster:

```bash
# Run during disaster recovery drill against isolated recovery target (never overwrite primary blind)
set -euo pipefail

# 1. Restore RDS/pgBackRest snapshot + WAL to target recovery timestamp into isolated instance
# 2. Rotate control_epoch immediately BEFORE allowing API/worker traffic (quarantine mode)
go run ./cmd/cadelora-admin rotate-control-epoch \
  --reason "PITR restore drill: invalidate pre-restore worker sessions and stale fences"

# 3. Classify restored in-flight attempts whose leases were active at backup time
go run ./cmd/cadelora-admin quarantine-restored-attempts \
  --max-age-seconds 0

# 4. Reconcile S3/MinIO artifact presence and live Stripe subscription states
go run ./cmd/cadelora-admin reconcile-artifacts --batch-size 500
go run ./cmd/cadelora-admin reconcile-stripe-subscriptions --batch-size 200
```

### Quarantine & Reconciliation Implementation (`cmd/cadelora-admin/pitr_reconcile.go`)

```go
package main

import (
	"context"
	"fmt"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
)

func RotateControlEpochTx(ctx context.Context, tx pgx.Tx, rotatedBy, reason string) (uuid.UUID, error) {
	if len(reason) < 12 {
		return uuid.Nil, fmt.Errorf("rotation reason must be >= 12 chars")
	}
	newEpoch := uuid.New()
	const q = `
		UPDATE cadelora.installation_control
		SET control_epoch = $1,
		    rotated_at = now(),
		    rotated_by = $2,
		    rotation_reason = $3
		WHERE singleton_id = 1`
	if _, err := tx.Exec(ctx, q, newEpoch, rotatedBy, reason); err != nil {
		return uuid.Nil, err
	}
	const revokeWorkers = `
		UPDATE cadelora.worker_instances
		SET state = 'expired'
		WHERE state IN ('active', 'draining') AND control_epoch <> $1`
	if _, err := tx.Exec(ctx, revokeWorkers, newEpoch); err != nil {
		return uuid.Nil, err
	}
	return newEpoch, nil
}

func QuarantineRestoredAttemptsTx(ctx context.Context, tx pgx.Tx, activeEpoch uuid.UUID) (int64, error) {
	const q = `
		WITH target AS (
			SELECT a.attempt_id, a.job_id, h.effect_policy
			FROM cadelora.attempts a
			JOIN cadelora.jobs j ON j.job_id = a.job_id
			JOIN cadelora.handler_definitions h ON h.handler_id = j.handler_id
			WHERE a.state IN ('claimed', 'running')
			  AND a.control_epoch <> $1
			FOR UPDATE OF j, a
		)
		UPDATE cadelora.attempts a
		SET state = 'expired',
		    ended_at = now(),
		    billable_seconds = 0
		FROM target t
		WHERE a.attempt_id = t.attempt_id`
	tag, err := tx.Exec(ctx, q, activeEpoch)
	return tag.RowsAffected(), err
}
```

### Critical PITR Truthfulness Rules

1. **First Quarantine Epoch Invalidates Old Writers:** Rotating `cadelora.installation_control.control_epoch` immediately rejects any surviving pre-restore worker process or old replica attempting `StartAttempt`, `Heartbeat`, or `CompleteAttempt` (`WORKER_CONTROL_EPOCH_MISMATCH`).
2. **Restored `null` Start Marker Does Not Prove Zero Post-Backup Effects:** An attempt restored in `claimed` or `running` state cannot prove whether the worker executed a downstream side effect *after* the WAL snapshot timestamp (`T_backup`) and *before* the cluster outage (`T_outage`). `quarantine-restored-attempts` transitions restored `claimed`/`running` rows for `fenced_external_effect` / `non_idempotent_block_unknown` handlers to `effect_status = 'unknown'` (`dead_lettered`) so operators verify downstream state rather than silently re-running.
3. **S3 / MinIO and Stripe Reconciliation:** Object stores and Stripe do NOT roll backward automatically with PostgreSQL PITR!
   - `reconcile-artifacts` marks restored `cadelora.artifacts` pointers whose S3 objects are missing as `missing_post_restore` instead of crashing `DownloadContent`.
   - `reconcile-stripe-subscriptions` pulls authoritative live Stripe subscription state (`GET /v1/subscriptions/{id}`) for every org so post-backup upgrades, cancellations, or charge disputes are immediately re-synchronized into `cadelora.subscriptions` and `cadelora.entitlement_quotas`.
4. **Bounded Projection Repair:** Repairing `cadelora.tenant_capacity` / `cadelora.queue_capacity` or `cadelora.batches` counters runs inside bounded per-tenant transactions (`ReconcileTenantCapacity`), never locking all tenants globally.

## 3. Production S3/MinIO Artifact, Stripe Subscription & Capacity Reconciler (`cmd/cadelora-admin/post_restore_reconcile.go`)
The Go administrative reconciliation procedures below execute immediately after `RotateControlEpochTx` and `QuarantineRestoredAttemptsTx` during a populated PostgreSQL 18 WAL PITR recovery drill (`D04-G14`), ensuring object-storage drift, live Stripe subscription upgrades/disputes, and denormalized capacity projections are healed without blind side-effect replay:
```go
package main

import (
	"context"
	"fmt"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type ObjectPresenceChecker interface {
	StatObjectSHA256(ctx context.Context, objectKey string) (exists bool, sizeBytes int64, err error)
}

type LiveStripeSubscriptionSnapshot struct {
	StripeSubscriptionID string
	PlanTier             string // "free" | "pro" | "team" | "enterprise"
	EntitlementState     string // "ACTIVE" | "PAST_DUE_GRACE" | "RESTRICTED_DOWNGRADED" | "CANCELLED_EXPIRED" | "DISPUTE_HOLD"
	CurrentPeriodStart   time.Time
	CurrentPeriodEnd     time.Time
	LatestEventTimestamp int64
}

type LiveStripeReader interface {
	FetchSubscription(ctx context.Context, stripeSubID string) (*LiveStripeSubscriptionSnapshot, error)
}

// ReconcileRestoredArtifactsBatch verifies that every restored cadelora.artifacts row in 'ready' state
// still has its underlying object in S3/MinIO (which does not roll backward on PG PITR).
// Any pointer whose object is missing is transitioned to 'missing_post_restore'.
func ReconcileRestoredArtifactsBatch(
	ctx context.Context,
	pool *pgxpool.Pool,
	store ObjectPresenceChecker,
	batchSize int,
) (checkedCount int, markedMissingCount int, err error) {
	if batchSize <= 0 || batchSize > 1000 {
		batchSize = 250
	}
	const listQ = `
		SELECT artifact_id, org_id, storage_key, size_bytes
		FROM cadelora.artifacts
		WHERE state = 'ready'
		ORDER BY created_at DESC
		LIMIT $1`
	rows, err := pool.Query(ctx, listQ, batchSize)
	if err != nil {
		return 0, 0, err
	}
	type artItem struct {
		ArtifactID uuid.UUID
		OrgID      uuid.UUID
		StorageKey string
		SizeBytes  int64
	}
	var items []artItem
	for rows.Next() {
		var it artItem
		if scanErr := rows.Scan(&it.ArtifactID, &it.OrgID, &it.StorageKey, &it.SizeBytes); scanErr != nil {
			rows.Close()
			return 0, 0, scanErr
		}
		items = append(items, it)
	}
	rows.Close()

	for _, it := range items {
		checkedCount++
		exists, actualSize, statErr := store.StatObjectSHA256(ctx, it.StorageKey)
		if statErr != nil {
			return checkedCount, markedMissingCount, statErr
		}
		if !exists || actualSize != it.SizeBytes {
			const markQ = `
				UPDATE cadelora.artifacts
				SET state = 'missing_post_restore',
				    updated_at = now()
				WHERE artifact_id = $1 AND org_id = $2 AND state = 'ready'`
			tag, uErr := pool.Exec(ctx, markQ, it.ArtifactID, it.OrgID)
			if uErr != nil {
				return checkedCount, markedMissingCount, uErr
			}
			if tag.RowsAffected() > 0 {
				markedMissingCount++
			}
		}
	}
	return checkedCount, markedMissingCount, nil
}

// ReconcileStripeSubscriptionForOrgTx pulls authoritative subscription state from Stripe's API
// after a PITR restore so post-snapshot upgrades, cancellations, or charge disputes are restored.
func ReconcileStripeSubscriptionForOrgTx(
	ctx context.Context,
	tx pgx.Tx,
	orgID uuid.UUID,
	reader LiveStripeReader,
) error {
	var stripeSubID string
	var lastEventTS int64
	const lockSubQ = `
		SELECT COALESCE(stripe_subscription_id, ''), last_stripe_event_ts
		FROM cadelora.subscriptions
		WHERE org_id = $1
		FOR UPDATE`
	if err := tx.QueryRow(ctx, lockSubQ, orgID).Scan(&stripeSubID, &lastEventTS); err != nil {
		return err
	}
	if stripeSubID == "" {
		return nil
	}

	snap, err := reader.FetchSubscription(ctx, stripeSubID)
	if err != nil {
		return fmt.Errorf("fetch live stripe sub %s: %w", stripeSubID, err)
	}

	const updateSubQ = `
		UPDATE cadelora.subscriptions
		SET plan_tier = $2,
		    entitlement_state = $3,
		    current_period_start = $4,
		    current_period_end = $5,
		    last_stripe_event_ts = GREATEST(last_stripe_event_ts, $6),
		    updated_at = now()
		WHERE org_id = $1`
	_, err = tx.Exec(
		ctx,
		updateSubQ,
		orgID,
		snap.PlanTier,
		snap.EntitlementState,
		snap.CurrentPeriodStart,
		snap.CurrentPeriodEnd,
		snap.LatestEventTimestamp,
	)
	return err
}

// ReconcileTenantCapacityProjectionTx recomputes cadelora.tenant_capacity.in_flight_count
// from actual held cadelora.attempt_capacity_slots inside a bounded per-tenant transaction.
func ReconcileTenantCapacityProjectionTx(
	ctx context.Context,
	tx pgx.Tx,
	orgID, tenantID uuid.UUID,
) (previousInFlight int32, repairedInFlight int32, err error) {
	const lockCapQ = `
		SELECT in_flight_count
		FROM cadelora.tenant_capacity
		WHERE org_id = $1 AND tenant_id = $2
		FOR UPDATE`
	if err := tx.QueryRow(ctx, lockCapQ, orgID, tenantID).Scan(&previousInFlight); err != nil {
		return 0, 0, err
	}

	const countHeldQ = `
		SELECT COUNT(*)::INT
		FROM cadelora.attempt_capacity_slots
		WHERE org_id = $1 AND tenant_id = $2 AND slot_state = 'held'`
	if err := tx.QueryRow(ctx, countHeldQ, orgID, tenantID).Scan(&repairedInFlight); err != nil {
		return 0, 0, err
	}

	if previousInFlight != repairedInFlight {
		const fixQ = `
			UPDATE cadelora.tenant_capacity
			SET in_flight_count = $3,
			    updated_at = now()
			WHERE org_id = $1 AND tenant_id = $2`
		if _, err := tx.Exec(ctx, fixQ, orgID, tenantID, repairedInFlight); err != nil {
			return previousInFlight, 0, err
		}
	}
	return previousInFlight, repairedInFlight, nil
}
```
