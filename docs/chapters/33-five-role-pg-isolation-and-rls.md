# Five-Role PostgreSQL 18 Isolation and Row-Level Security

Cadelora enforces defense-in-depth multi-tenant isolation directly inside PostgreSQL 18 (`:55004`). Even if an application query handler omits a `WHERE org_id = $1` predicate, PostgreSQL refuses cross-tenant reads or writes because every runtime role carries `NOBYPASSRLS` and every org-scoped table enforces `FORCE ROW LEVEL SECURITY`.

## 1. Five Separated Non-Superuser PostgreSQL Roles

| Role | Privileges | Permitted Tables & Operations | Forbidden Actions |
|---|---|---|---|
| `cadelora_migrator` | Schema DDL owner | `CREATE`, `ALTER`, `DROP`, `cadelora.schema_migrations` | Never used by running API, scheduler, or worker containers |
| `cadelora_api` | Runtime `SELECT/INSERT/UPDATE` | `cadelora.jobs`, `cadelora.attempts`, `cadelora.schedules`, `cadelora.batches`, `cadelora.artifacts`, `cadelora.users`, `cadelora.sessions`, `cadelora.outbox_events`, `cadelora.audit_events` | Cannot `DROP`/`ALTER`, cannot mutate `cadelora.billing_webhook_events`, cannot `UPDATE/DELETE` `cadelora.audit_events` |
| `cadelora_scheduler` | Scoped loop `SELECT/INSERT/UPDATE` | Scheduled promotion, reaper transitions, batch cancel sweeps, `cadelora.outbox_events` publish | Cannot read/mutate user passwords/MFA secrets or `cadelora.billing_customers` payment settings |
| `cadelora_billing` | Billing & quota `SELECT/INSERT/UPDATE` | `cadelora.billing_customers`, `cadelora.subscriptions`, `cadelora.entitlement_quotas`, `cadelora.usage_events`, `cadelora.usage_rollups`, `cadelora.billing_webhook_events`, `cadelora.outbox_events` | Cannot alter job payloads or execute DDL |
| `cadelora_audit_ro` | Strict `SELECT` only | Read-only `/status` health views, operator 15m break-glass reads, compliance exports | Zero `INSERT`, `UPDATE`, `DELETE`, or secret-column reads (`password_hash`, `totp_secret_enc`) |

> **Worker Isolation Invariant:** `cadelora-worker` binaries hold **zero** PostgreSQL roles or DSNs.

```sql
-- Executed during cluster bootstrap as superuser once, prior to migrations
CREATE ROLE cadelora_migrator  WITH LOGIN PASSWORD 'CHANGE_AT_PROVISIONING' NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS;
CREATE ROLE cadelora_api       WITH LOGIN PASSWORD 'CHANGE_AT_PROVISIONING' NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS;
CREATE ROLE cadelora_scheduler WITH LOGIN PASSWORD 'CHANGE_AT_PROVISIONING' NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS;
CREATE ROLE cadelora_billing   WITH LOGIN PASSWORD 'CHANGE_AT_PROVISIONING' NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS;
CREATE ROLE cadelora_audit_ro  WITH LOGIN PASSWORD 'CHANGE_AT_PROVISIONING' NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS;

REVOKE ALL ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA tb TO cadelora_api, cadelora_scheduler, cadelora_billing, cadelora_audit_ro;
GRANT ALL ON SCHEMA tb TO cadelora_migrator;
```

## 2. `FORCE ROW LEVEL SECURITY` Policies Across All Org-Scoped Tables

Every tenant-scoped table enables both `ENABLE ROW LEVEL SECURITY` and `FORCE ROW LEVEL SECURITY` so even table-owner subroles cannot bypass policy checks unless explicitly operating as `cadelora_migrator` during maintenance. Fail-closed parsing via `NULLIF(current_setting('app.current_org_id', true), '')::uuid` ensures an unset session variable returns **`0` rows** rather than leaking data.

```sql
-- Core runtime, scheduling, batching, worker, and ops tables
ALTER TABLE cadelora.tenants                  ENABLE ROW LEVEL SECURITY;
ALTER TABLE cadelora.tenants                  FORCE ROW LEVEL SECURITY;
ALTER TABLE cadelora.queues                   ENABLE ROW LEVEL SECURITY;
ALTER TABLE cadelora.queues                   FORCE ROW LEVEL SECURITY;
ALTER TABLE cadelora.handler_definitions      ENABLE ROW LEVEL SECURITY;
ALTER TABLE cadelora.handler_definitions      FORCE ROW LEVEL SECURITY;
ALTER TABLE cadelora.jobs                     ENABLE ROW LEVEL SECURITY;
ALTER TABLE cadelora.jobs                     FORCE ROW LEVEL SECURITY;
ALTER TABLE cadelora.job_payloads             ENABLE ROW LEVEL SECURITY;
ALTER TABLE cadelora.job_payloads             FORCE ROW LEVEL SECURITY;
ALTER TABLE cadelora.command_receipts         ENABLE ROW LEVEL SECURITY;
ALTER TABLE cadelora.command_receipts         FORCE ROW LEVEL SECURITY;
ALTER TABLE cadelora.attempts                 ENABLE ROW LEVEL SECURITY;
ALTER TABLE cadelora.attempts                 FORCE ROW LEVEL SECURITY;
ALTER TABLE cadelora.attempt_results          ENABLE ROW LEVEL SECURITY;
ALTER TABLE cadelora.attempt_results          FORCE ROW LEVEL SECURITY;
ALTER TABLE cadelora.execution_events         ENABLE ROW LEVEL SECURITY;
ALTER TABLE cadelora.execution_events         FORCE ROW LEVEL SECURITY;
ALTER TABLE cadelora.workers                  ENABLE ROW LEVEL SECURITY;
ALTER TABLE cadelora.workers                  FORCE ROW LEVEL SECURITY;
ALTER TABLE cadelora.worker_instances         ENABLE ROW LEVEL SECURITY;
ALTER TABLE cadelora.worker_instances         FORCE ROW LEVEL SECURITY;
ALTER TABLE cadelora.worker_grants            ENABLE ROW LEVEL SECURITY;
ALTER TABLE cadelora.worker_grants            FORCE ROW LEVEL SECURITY;
ALTER TABLE cadelora.attempt_capacity_slots   ENABLE ROW LEVEL SECURITY;
ALTER TABLE cadelora.attempt_capacity_slots   FORCE ROW LEVEL SECURITY;
ALTER TABLE cadelora.schedules                ENABLE ROW LEVEL SECURITY;
ALTER TABLE cadelora.schedules                FORCE ROW LEVEL SECURITY;
ALTER TABLE cadelora.schedule_occurrences     ENABLE ROW LEVEL SECURITY;
ALTER TABLE cadelora.schedule_occurrences     FORCE ROW LEVEL SECURITY;
ALTER TABLE cadelora.batches                  ENABLE ROW LEVEL SECURITY;
ALTER TABLE cadelora.batches                  FORCE ROW LEVEL SECURITY;
ALTER TABLE cadelora.batch_members            ENABLE ROW LEVEL SECURITY;
ALTER TABLE cadelora.batch_members            FORCE ROW LEVEL SECURITY;
ALTER TABLE cadelora.artifacts                ENABLE ROW LEVEL SECURITY;
ALTER TABLE cadelora.artifacts                FORCE ROW LEVEL SECURITY;
ALTER TABLE cadelora.audit_events             ENABLE ROW LEVEL SECURITY;
ALTER TABLE cadelora.audit_events             FORCE ROW LEVEL SECURITY;
ALTER TABLE cadelora.api_keys                 ENABLE ROW LEVEL SECURITY;
ALTER TABLE cadelora.api_keys                 FORCE ROW LEVEL SECURITY;
ALTER TABLE cadelora.sso_connections          ENABLE ROW LEVEL SECURITY;
ALTER TABLE cadelora.sso_connections          FORCE ROW LEVEL SECURITY;

CREATE POLICY org_isolation_jobs ON cadelora.jobs
  USING (org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid)
  WITH CHECK (org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid);

CREATE POLICY org_isolation_attempts ON cadelora.attempts
  USING (org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid)
  WITH CHECK (org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid);

CREATE POLICY org_isolation_job_payloads ON cadelora.job_payloads
  USING (org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid)
  WITH CHECK (org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid);

CREATE POLICY org_isolation_schedules ON cadelora.schedules
  USING (org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid)
  WITH CHECK (org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid);

CREATE POLICY org_isolation_batches ON cadelora.batches
  USING (org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid)
  WITH CHECK (org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid);

CREATE POLICY org_isolation_artifacts ON cadelora.artifacts
  USING (org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid)
  WITH CHECK (org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid);

CREATE POLICY org_isolation_audit_events ON cadelora.audit_events
  USING (org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid)
  WITH CHECK (org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid);
```

## 3. Explicit Role Privilege Matrix (`GRANT` / `REVOKE`)

```sql
-- Narrow grants prevent accidental credential escalation across roles
GRANT SELECT, INSERT, UPDATE ON cadelora.jobs, cadelora.job_payloads, cadelora.attempts, cadelora.attempt_results,
  cadelora.command_receipts, cadelora.schedules, cadelora.schedule_versions, cadelora.schedule_occurrences,
  cadelora.batches, cadelora.batch_members, cadelora.artifacts, cadelora.workers, cadelora.worker_instances, cadelora.worker_grants
  TO cadelora_api;

GRANT SELECT, INSERT ON cadelora.execution_events, cadelora.audit_events, cadelora.outbox_events TO cadelora_api;
REVOKE UPDATE, DELETE, TRUNCATE ON cadelora.execution_events, cadelora.audit_events, cadelora.operator_audit_events
  FROM cadelora_api, cadelora_scheduler, cadelora_billing, cadelora_audit_ro;

GRANT SELECT ON cadelora.subscriptions, cadelora.entitlement_quotas, cadelora.usage_rollups TO cadelora_api;
GRANT SELECT, INSERT, UPDATE ON cadelora.billing_customers, cadelora.subscriptions, cadelora.entitlement_quotas,
  cadelora.usage_events, cadelora.usage_rollups, cadelora.billing_webhook_events, cadelora.outbox_events TO cadelora_billing;

-- cadelora_audit_ro excludes secret-bearing columns (password_hash, totp_secret_enc, client_secret_enc)
GRANT SELECT (user_id, email, email_verified_at, display_name, totp_enabled, state, created_at)
  ON cadelora.users TO cadelora_audit_ro;
GRANT SELECT ON cadelora.orgs, cadelora.tenants, cadelora.queues, cadelora.jobs, cadelora.attempts, cadelora.execution_events,
  cadelora.audit_events, cadelora.subscriptions, cadelora.usage_rollups TO cadelora_audit_ro;
```

## 4. Scheduler Cross-Tenant Sweep Boundary

Background sweeps in `cadelora-scheduler` (reaping expired leases across orgs, firing due schedules) cannot leave `app.current_org_id` unset under generic table policies. Instead, `cadelora_scheduler`:
1. Executes `SECURITY DEFINER` stored functions owned by a tightly scoped scheduler-function role with `SET search_path = tb, pg_temp` that return bounded candidate `(org_id, job_id)` pairs (`LIMIT 200`), and then opens per-org `SET LOCAL app.current_org_id = $org` transactions; **or**
2. Uses a dedicated scheduler RLS policy `current_user = 'cadelora_scheduler' AND current_setting('app.scheduler_sweep', true) = 'on'` restricted strictly to lease-reap and schedule-tick columns.

## 5. Go Transaction Wrapper Enforcing `SET LOCAL app.current_org_id`

```go
package postgres

import (
	"context"
	"fmt"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

// WithOrgTx opens a transaction pinned to orgID via SET LOCAL app.current_org_id.
// PgBouncer transaction pooling remains 100% safe because SET LOCAL scopes strictly to tx.
func WithOrgTx(ctx context.Context, pool *pgxpool.Pool, orgID uuid.UUID, fn func(pgx.Tx) error) error {
	if orgID == uuid.Nil {
		return fmt.Errorf("postgres: non-nil orgID required for RLS transaction")
	}
	tx, err := pool.BeginTx(ctx, pgx.TxOptions{IsoLevel: pgx.ReadCommitted})
	if err != nil {
		return err
	}
	defer func() { _ = tx.Rollback(ctx) }()

	if _, err := tx.Exec(ctx, "SELECT set_config('app.current_org_id', $1, true)", orgID.String()); err != nil {
		return fmt.Errorf("postgres: bind app.current_org_id: %w", err)
	}
	if err := fn(tx); err != nil {
		return err
	}
	return tx.Commit(ctx)
}
```
