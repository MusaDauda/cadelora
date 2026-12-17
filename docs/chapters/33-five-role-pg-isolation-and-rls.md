# Five-Role PostgreSQL 18 Isolation and Row-Level Security

Cadelora enforces defense-in-depth multi-tenant isolation directly inside PostgreSQL 18 (`:55004`). Even if an application query handler omits a `WHERE org_id = $1` predicate, PostgreSQL refuses cross-tenant reads or writes because every runtime role carries `NOBYPASSRLS` and every org-scoped table enforces `FORCE ROW LEVEL SECURITY`.

## 1. Five Separated Non-Superuser PostgreSQL Roles

| Role | Privileges | Permitted Tables & Operations | Forbidden Actions |
|---|---|---|---|
| `tb_migrator` | Schema DDL owner | `CREATE`, `ALTER`, `DROP`, `tb.schema_migrations` | Never used by running API, scheduler, or worker containers |
| `tb_api` | Runtime `SELECT/INSERT/UPDATE` | `tb.jobs`, `tb.attempts`, `tb.schedules`, `tb.batches`, `tb.artifacts`, `tb.users`, `tb.sessions`, `tb.outbox_events`, `tb.audit_events` | Cannot `DROP`/`ALTER`, cannot mutate `tb.billing_webhook_events`, cannot `UPDATE/DELETE` `tb.audit_events` |
| `tb_scheduler` | Scoped loop `SELECT/INSERT/UPDATE` | Scheduled promotion, reaper transitions, batch cancel sweeps, `tb.outbox_events` publish | Cannot read/mutate user passwords/MFA secrets or `tb.billing_customers` payment settings |
| `tb_billing` | Billing & quota `SELECT/INSERT/UPDATE` | `tb.billing_customers`, `tb.subscriptions`, `tb.entitlement_quotas`, `tb.usage_events`, `tb.usage_rollups`, `tb.billing_webhook_events`, `tb.outbox_events` | Cannot alter job payloads or execute DDL |
| `tb_audit_ro` | Strict `SELECT` only | Read-only `/status` health views, operator 15m break-glass reads, compliance exports | Zero `INSERT`, `UPDATE`, `DELETE`, or secret-column reads (`password_hash`, `totp_secret_enc`) |

> **Worker Isolation Invariant:** `taskbrae-worker` binaries hold **zero** PostgreSQL roles or DSNs.

```sql
-- Executed during cluster bootstrap as superuser once, prior to migrations
CREATE ROLE tb_migrator  WITH LOGIN PASSWORD 'CHANGE_AT_PROVISIONING' NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS;
CREATE ROLE tb_api       WITH LOGIN PASSWORD 'CHANGE_AT_PROVISIONING' NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS;
CREATE ROLE tb_scheduler WITH LOGIN PASSWORD 'CHANGE_AT_PROVISIONING' NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS;
CREATE ROLE tb_billing   WITH LOGIN PASSWORD 'CHANGE_AT_PROVISIONING' NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS;
CREATE ROLE tb_audit_ro  WITH LOGIN PASSWORD 'CHANGE_AT_PROVISIONING' NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS;

REVOKE ALL ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA tb TO tb_api, tb_scheduler, tb_billing, tb_audit_ro;
GRANT ALL ON SCHEMA tb TO tb_migrator;
```

## 2. `FORCE ROW LEVEL SECURITY` Policies Across All Org-Scoped Tables

Every tenant-scoped table enables both `ENABLE ROW LEVEL SECURITY` and `FORCE ROW LEVEL SECURITY` so even table-owner subroles cannot bypass policy checks unless explicitly operating as `tb_migrator` during maintenance. Fail-closed parsing via `NULLIF(current_setting('app.current_org_id', true), '')::uuid` ensures an unset session variable returns **`0` rows** rather than leaking data.

```sql
-- Core runtime, scheduling, batching, worker, and ops tables
ALTER TABLE tb.tenants                  ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb.tenants                  FORCE ROW LEVEL SECURITY;
ALTER TABLE tb.queues                   ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb.queues                   FORCE ROW LEVEL SECURITY;
ALTER TABLE tb.handler_definitions      ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb.handler_definitions      FORCE ROW LEVEL SECURITY;
ALTER TABLE tb.jobs                     ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb.jobs                     FORCE ROW LEVEL SECURITY;
ALTER TABLE tb.job_payloads             ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb.job_payloads             FORCE ROW LEVEL SECURITY;
ALTER TABLE tb.command_receipts         ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb.command_receipts         FORCE ROW LEVEL SECURITY;
ALTER TABLE tb.attempts                 ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb.attempts                 FORCE ROW LEVEL SECURITY;
ALTER TABLE tb.attempt_results          ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb.attempt_results          FORCE ROW LEVEL SECURITY;
ALTER TABLE tb.execution_events         ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb.execution_events         FORCE ROW LEVEL SECURITY;
ALTER TABLE tb.workers                  ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb.workers                  FORCE ROW LEVEL SECURITY;
ALTER TABLE tb.worker_instances         ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb.worker_instances         FORCE ROW LEVEL SECURITY;
ALTER TABLE tb.worker_grants            ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb.worker_grants            FORCE ROW LEVEL SECURITY;
ALTER TABLE tb.attempt_capacity_slots   ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb.attempt_capacity_slots   FORCE ROW LEVEL SECURITY;
ALTER TABLE tb.schedules                ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb.schedules                FORCE ROW LEVEL SECURITY;
ALTER TABLE tb.schedule_occurrences     ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb.schedule_occurrences     FORCE ROW LEVEL SECURITY;
ALTER TABLE tb.batches                  ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb.batches                  FORCE ROW LEVEL SECURITY;
ALTER TABLE tb.batch_members            ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb.batch_members            FORCE ROW LEVEL SECURITY;
ALTER TABLE tb.artifacts                ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb.artifacts                FORCE ROW LEVEL SECURITY;
ALTER TABLE tb.audit_events             ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb.audit_events             FORCE ROW LEVEL SECURITY;
ALTER TABLE tb.api_keys                 ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb.api_keys                 FORCE ROW LEVEL SECURITY;
ALTER TABLE tb.sso_connections          ENABLE ROW LEVEL SECURITY;
ALTER TABLE tb.sso_connections          FORCE ROW LEVEL SECURITY;

CREATE POLICY org_isolation_jobs ON tb.jobs
  USING (org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid)
  WITH CHECK (org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid);

CREATE POLICY org_isolation_attempts ON tb.attempts
  USING (org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid)
  WITH CHECK (org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid);

CREATE POLICY org_isolation_job_payloads ON tb.job_payloads
  USING (org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid)
  WITH CHECK (org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid);

CREATE POLICY org_isolation_schedules ON tb.schedules
  USING (org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid)
  WITH CHECK (org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid);

CREATE POLICY org_isolation_batches ON tb.batches
  USING (org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid)
  WITH CHECK (org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid);

CREATE POLICY org_isolation_artifacts ON tb.artifacts
  USING (org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid)
  WITH CHECK (org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid);

CREATE POLICY org_isolation_audit_events ON tb.audit_events
  USING (org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid)
  WITH CHECK (org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid);
```

## 3. Explicit Role Privilege Matrix (`GRANT` / `REVOKE`)

```sql
-- Narrow grants prevent accidental credential escalation across roles
GRANT SELECT, INSERT, UPDATE ON tb.jobs, tb.job_payloads, tb.attempts, tb.attempt_results,
  tb.command_receipts, tb.schedules, tb.schedule_versions, tb.schedule_occurrences,
  tb.batches, tb.batch_members, tb.artifacts, tb.workers, tb.worker_instances, tb.worker_grants
  TO tb_api;

GRANT SELECT, INSERT ON tb.execution_events, tb.audit_events, tb.outbox_events TO tb_api;
REVOKE UPDATE, DELETE, TRUNCATE ON tb.execution_events, tb.audit_events, tb.operator_audit_events
  FROM tb_api, tb_scheduler, tb_billing, tb_audit_ro;

GRANT SELECT ON tb.subscriptions, tb.entitlement_quotas, tb.usage_rollups TO tb_api;
GRANT SELECT, INSERT, UPDATE ON tb.billing_customers, tb.subscriptions, tb.entitlement_quotas,
  tb.usage_events, tb.usage_rollups, tb.billing_webhook_events, tb.outbox_events TO tb_billing;

-- tb_audit_ro excludes secret-bearing columns (password_hash, totp_secret_enc, client_secret_enc)
GRANT SELECT (user_id, email, email_verified_at, display_name, totp_enabled, state, created_at)
  ON tb.users TO tb_audit_ro;
GRANT SELECT ON tb.orgs, tb.tenants, tb.queues, tb.jobs, tb.attempts, tb.execution_events,
  tb.audit_events, tb.subscriptions, tb.usage_rollups TO tb_audit_ro;
```

## 4. Scheduler Cross-Tenant Sweep Boundary

Background sweeps in `taskbrae-scheduler` (reaping expired leases across orgs, firing due schedules) cannot leave `app.current_org_id` unset under generic table policies. Instead, `tb_scheduler`:
1. Executes `SECURITY DEFINER` stored functions owned by a tightly scoped scheduler-function role with `SET search_path = tb, pg_temp` that return bounded candidate `(org_id, job_id)` pairs (`LIMIT 200`), and then opens per-org `SET LOCAL app.current_org_id = $org` transactions; **or**
2. Uses a dedicated scheduler RLS policy `current_user = 'tb_scheduler' AND current_setting('app.scheduler_sweep', true) = 'on'` restricted strictly to lease-reap and schedule-tick columns.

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
