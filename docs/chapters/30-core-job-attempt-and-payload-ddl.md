# Core Job, Attempt and Payload PostgreSQL 18 DDL

Cadelora stores all durable job admissions, inline/artifact payloads, monotonic attempt leases, immutable results, command receipts, and execution events inside the `tb` schema on PostgreSQL 18 (`:55004`). Every timestamp uses `TIMESTAMPTZ` at microsecond precision (`UTC`), every primary/foreign identifier is a `UUID` (v7 time-ordered where applicable), and every tenant-scoped table carries `org_id UUID NOT NULL` for `FORCE ROW LEVEL SECURITY`.

## 1. Schema Bootstrap and Migration Checksum Ledger

Startup refuses to boot if any applied migration row in `cadelora.schema_migrations` has a SHA-256 checksum mismatch against the embedded binary migration set. No runtime binary (`cadelora_api`, `cadelora_scheduler`, `cadelora_billing`, `cadelora_audit_ro`) holds `CREATE`/`ALTER`/`DROP` privileges.

```sql
CREATE SCHEMA IF NOT EXISTS tb;

CREATE TABLE cadelora.schema_migrations (
  version          INT PRIMARY KEY,
  name             TEXT NOT NULL,
  checksum_sha256  CHAR(64) NOT NULL,
  applied_by       TEXT NOT NULL,
  applied_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE cadelora.installation_control (
  singleton_id     SMALLINT PRIMARY KEY DEFAULT 1 CHECK (singleton_id = 1),
  control_epoch    UUID NOT NULL,
  rotated_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  rotated_by       TEXT NOT NULL,
  rotation_reason  TEXT NOT NULL CHECK (length(rotation_reason) >= 12)
);
```

## 2. Organizations, Tenants, Queues and Handler Versions

`cadelora.orgs` represents the commercial billing organization (customer account), while `cadelora.tenants` represents isolated logical execution namespaces inside an org (or 1:1 in `Free`/`Pro` workspaces).

```sql
CREATE TABLE cadelora.orgs (
  org_id            UUID PRIMARY KEY,
  slug              TEXT UNIQUE NOT NULL CHECK (slug ~ '^[a-z0-9][a-z0-9-]{2,48}$'),
  display_name      TEXT NOT NULL,
  tos_version       TEXT NOT NULL,
  tos_accepted_at   TIMESTAMPTZ NOT NULL,
  dpa_accepted_at   TIMESTAMPTZ NULL,
  erasure_state     TEXT NOT NULL DEFAULT 'active'
                      CHECK (erasure_state IN ('active', 'erasure_requested', 'erased')),
  erased_at         TIMESTAMPTZ NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE cadelora.tenants (
  tenant_id         UUID PRIMARY KEY,
  org_id            UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE RESTRICT,
  tenant_key        TEXT NOT NULL,
  state             TEXT NOT NULL DEFAULT 'active' CHECK (state IN ('active', 'held', 'archived')),
  hold_reason       TEXT NULL,
  policy_version    BIGINT NOT NULL DEFAULT 1 CHECK (policy_version >= 1),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (org_id, tenant_key)
);
CREATE INDEX idx_cadelora_tenants_org ON cadelora.tenants (org_id, state);

CREATE TABLE cadelora.queues (
  queue_id          UUID PRIMARY KEY,
  org_id            UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE RESTRICT,
  tenant_id         UUID NOT NULL REFERENCES cadelora.tenants(tenant_id) ON DELETE RESTRICT,
  queue_name        TEXT NOT NULL,
  priority_weight   INT NOT NULL DEFAULT 10 CHECK (priority_weight BETWEEN 1 AND 1000),
  state             TEXT NOT NULL DEFAULT 'active' CHECK (state IN ('active', 'paused', 'draining')),
  max_in_flight     INT NOT NULL DEFAULT 100 CHECK (max_in_flight >= 1),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (org_id, tenant_id, queue_name)
);

CREATE TABLE cadelora.handler_definitions (
  handler_id        UUID PRIMARY KEY,
  org_id            UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE RESTRICT,
  handler_name      TEXT NOT NULL,
  effect_policy     TEXT NOT NULL CHECK (effect_policy IN (
                      'idempotent_safe',
                      'fenced_external_effect',
                      'non_idempotent_block_unknown'
                    )),
  default_timeout_s INT NOT NULL DEFAULT 60 CHECK (default_timeout_s BETWEEN 1 AND 86400),
  default_max_tries INT NOT NULL DEFAULT 5 CHECK (default_max_tries BETWEEN 1 AND 50),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (org_id, handler_name)
);

CREATE TABLE cadelora.handler_versions (
  handler_version_id UUID PRIMARY KEY,
  org_id             UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE RESTRICT,
  handler_id         UUID NOT NULL REFERENCES cadelora.handler_definitions(handler_id) ON DELETE CASCADE,
  version_num        BIGINT NOT NULL CHECK (version_num >= 1),
  input_schema_id    UUID NULL,
  output_schema_id   UUID NULL,
  status             TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'deprecated', 'retired')),
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (handler_id, version_num)
);
```

## 3. Durable Jobs, Payloads and Command Idempotency Receipts

Every admitted job splits immutable metadata (`cadelora.jobs`) from large bytes (`cadelora.job_payloads`, inline `<= 64 KiB` or `artifact_id` pointer to MinIO) so queue eligibility scans never load multi-kilobyte `BYTEA` blobs into hot PostgreSQL shared buffers.

```sql
CREATE TABLE cadelora.jobs (
  job_id               UUID PRIMARY KEY,
  org_id               UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE RESTRICT,
  tenant_id            UUID NOT NULL REFERENCES cadelora.tenants(tenant_id) ON DELETE RESTRICT,
  queue_id             UUID NOT NULL REFERENCES cadelora.queues(queue_id) ON DELETE RESTRICT,
  handler_id           UUID NOT NULL REFERENCES cadelora.handler_definitions(handler_id) ON DELETE RESTRICT,
  handler_version      BIGINT NOT NULL CHECK (handler_version >= 1),
  business_key         TEXT NOT NULL,
  idempotency_key      TEXT NOT NULL,
  canonical_cmd_sha256 BYTEA NOT NULL CHECK (octet_length(canonical_cmd_sha256) = 32),
  state                TEXT NOT NULL CHECK (state IN (
                         'scheduled',
                         'queued',
                         'running',
                         'retry_wait',
                         'cancel_requested',
                         'succeeded',
                         'dead_lettered',
                         'cancelled'
                       )),
  effect_status        TEXT NOT NULL DEFAULT 'none' CHECK (effect_status IN (
                         'none', 'started', 'confirmed', 'unknown'
                       )),
  attempt_count        INT NOT NULL DEFAULT 0 CHECK (attempt_count >= 0),
  max_attempts         INT NOT NULL DEFAULT 5 CHECK (max_attempts BETWEEN 1 AND 50),
  attempt_timeout_s    INT NOT NULL DEFAULT 60 CHECK (attempt_timeout_s BETWEEN 1 AND 86400),
  retry_policy_version TEXT NOT NULL DEFAULT 'exp_jitter_v1',
  not_before           TIMESTAMPTZ NULL,
  next_eligible_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  deadline_at          TIMESTAMPTZ NULL,
  batch_id             UUID NULL,
  schedule_id          UUID NULL,
  occurrence_id        UUID NULL,
  active_attempt_id    UUID NULL,
  last_fencing_token   BIGINT NOT NULL DEFAULT 0 CHECK (last_fencing_token >= 0),
  version              BIGINT NOT NULL DEFAULT 1 CHECK (version >= 1),
  admitted_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at         TIMESTAMPTZ NULL,
  retain_until         TIMESTAMPTZ NOT NULL,
  UNIQUE (org_id, tenant_id, idempotency_key),
  UNIQUE (org_id, tenant_id, queue_id, business_key)
    DEFERRABLE INITIALLY IMMEDIATE
);

CREATE INDEX idx_cadelora_jobs_claim_eligible
  ON cadelora.jobs (org_id, queue_id, next_eligible_at, admitted_at)
  WHERE state = 'queued';

CREATE INDEX idx_cadelora_jobs_scheduler_promote
  ON cadelora.jobs (next_eligible_at)
  WHERE state IN ('scheduled', 'retry_wait');

CREATE INDEX idx_cadelora_jobs_dead_letters
  ON cadelora.jobs (org_id, completed_at DESC)
  WHERE state = 'dead_lettered';

CREATE TABLE cadelora.job_payloads (
  job_id               UUID PRIMARY KEY REFERENCES cadelora.jobs(job_id) ON DELETE CASCADE,
  org_id               UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE RESTRICT,
  media_type           TEXT NOT NULL DEFAULT 'application/json',
  schema_id            TEXT NULL,
  schema_version       INT NULL,
  inline_bytes         BYTEA NULL CHECK (inline_bytes IS NULL OR octet_length(inline_bytes) <= 65536),
  artifact_id          UUID NULL,
  content_sha256       BYTEA NOT NULL CHECK (octet_length(content_sha256) = 32),
  byte_count           BIGINT NOT NULL CHECK (byte_count >= 0),
  payload_purged_at    TIMESTAMPTZ NULL,
  CHECK ((inline_bytes IS NOT NULL) OR (artifact_id IS NOT NULL) OR (payload_purged_at IS NOT NULL))
);

CREATE TABLE cadelora.command_receipts (
  receipt_id           UUID PRIMARY KEY,
  org_id               UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE RESTRICT,
  tenant_id            UUID NULL,
  actor_id             UUID NOT NULL,
  action               TEXT NOT NULL,
  idempotency_key      TEXT NOT NULL,
  canonical_cmd_sha256 BYTEA NOT NULL CHECK (octet_length(canonical_cmd_sha256) = 32),
  resource_kind        TEXT NOT NULL,
  resource_id          UUID NOT NULL,
  accepted_version     BIGINT NOT NULL,
  response_snapshot    JSONB NOT NULL,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at           TIMESTAMPTZ NOT NULL,
  UNIQUE (org_id, action, idempotency_key)
);
```

## 4. Monotonic Attempt Leases, Results and Execution Events

`cadelora.fencing_seq` generates strictly monotonic `BIGINT` fencing tokens across all attempts. Only the attempt whose `fencing_token` matches `cadelora.jobs.last_fencing_token` and whose `control_epoch` matches `cadelora.installation_control.control_epoch` can commit `cadelora.attempt_results`.

```sql
CREATE SEQUENCE cadelora.fencing_seq START 1 INCREMENT 1 NO CYCLE;

CREATE TABLE cadelora.attempts (
  attempt_id          UUID PRIMARY KEY,
  org_id              UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE RESTRICT,
  tenant_id           UUID NOT NULL REFERENCES cadelora.tenants(tenant_id) ON DELETE RESTRICT,
  job_id              UUID NOT NULL REFERENCES cadelora.jobs(job_id) ON DELETE CASCADE,
  attempt_number      INT NOT NULL CHECK (attempt_number >= 1),
  worker_instance_id  UUID NOT NULL,
  fencing_token       BIGINT NOT NULL UNIQUE,
  control_epoch       UUID NOT NULL,
  state               TEXT NOT NULL CHECK (state IN (
                        'claimed',
                        'running',
                        'succeeded',
                        'failed',
                        'cancelled',
                        'expired'
                      )),
  heartbeat_sequence  BIGINT NOT NULL DEFAULT 0 CHECK (heartbeat_sequence >= 0),
  progress_json       JSONB NULL,
  claimed_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  started_at          TIMESTAMPTZ NULL,
  lease_expires_at    TIMESTAMPTZ NOT NULL,
  attempt_deadline_at TIMESTAMPTZ NOT NULL,
  ended_at            TIMESTAMPTZ NULL,
  billable_seconds    INT NOT NULL DEFAULT 0 CHECK (billable_seconds >= 0),
  version             BIGINT NOT NULL DEFAULT 1 CHECK (version >= 1),
  UNIQUE (job_id, attempt_number)
);

CREATE INDEX idx_cadelora_attempts_reaper
  ON cadelora.attempts (lease_expires_at)
  WHERE state IN ('claimed', 'running');

CREATE TABLE cadelora.attempt_results (
  attempt_id          UUID PRIMARY KEY REFERENCES cadelora.attempts(attempt_id) ON DELETE CASCADE,
  org_id              UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE RESTRICT,
  job_id              UUID NOT NULL REFERENCES cadelora.jobs(job_id) ON DELETE CASCADE,
  outcome_kind        TEXT NOT NULL CHECK (outcome_kind IN (
                        'success_inline',
                        'success_artifact',
                        'known_failure',
                        'cancellation_ack'
                      )),
  media_type          TEXT NULL,
  inline_output       BYTEA NULL CHECK (inline_output IS NULL OR octet_length(inline_output) <= 65536),
  output_artifact_id  UUID NULL,
  output_sha256       BYTEA NULL CHECK (output_sha256 IS NULL OR octet_length(output_sha256) = 32),
  failure_code        TEXT NULL,
  failure_message     TEXT NULL CHECK (failure_message IS NULL OR length(failure_message) <= 512),
  effect_evidence     JSONB NULL,
  recorded_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE cadelora.execution_events (
  event_seq           BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  event_id            UUID NOT NULL UNIQUE,
  org_id              UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE RESTRICT,
  tenant_id           UUID NOT NULL,
  job_id              UUID NOT NULL REFERENCES cadelora.jobs(job_id) ON DELETE CASCADE,
  attempt_id          UUID NULL,
  event_type          TEXT NOT NULL,
  actor_kind          TEXT NOT NULL CHECK (actor_kind IN ('client', 'worker', 'scheduler', 'operator', 'billing')),
  payload             JSONB NOT NULL DEFAULT '{}'::jsonb,
  occurred_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_cadelora_exec_events_job
  ON cadelora.execution_events (org_id, job_id, event_seq);
```

## 5. Retention, Business-Key Anchor and Partitioning Rationale

- **Anchor Retention Beyond Inline Content:** Inline `job_payloads.inline_bytes` and `attempt_results.inline_output` expire according to `entitlement_quotas.retention_days` (`7d` Free, `30d` Pro, `90d` Team, `365d+` Enterprise) by setting `payload_purged_at = now()`, `inline_bytes = NULL`, while retaining the `cadelora.jobs` `business_key` and `idempotency_key` anchor across the configured deduplication horizon.
- **Monotonic Stream Cursor:** `cadelora.execution_events.event_seq` uses `IDENTITY` sequences so `WatchJob` SSE and gRPC streams resume deterministically (`WHERE event_seq > $after_seq ORDER BY event_seq ASC LIMIT 100`) without timestamp collisions.
- **Index Selectivity:** Partial indexes `WHERE state = 'queued'`, `WHERE state IN ('scheduled', 'retry_wait')`, and `WHERE state IN ('claimed', 'running')` keep index working-set size proportional only to active backlog rather than millions of historical `succeeded` jobs.

## 6. Repository Query Contracts (`internal/store/postgres/jobs_repo.go`)

```go
package postgres

import (
	"context"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
)

type JobRow struct {
	JobID            uuid.UUID
	OrgID            uuid.UUID
	TenantID         uuid.UUID
	QueueID          uuid.UUID
	State            string
	EffectStatus     string
	AttemptCount     int32
	LastFencingToken int64
	Version          int64
	AdmittedAt       time.Time
}

func FetchJobForUpdate(ctx context.Context, tx pgx.Tx, orgID, jobID uuid.UUID) (JobRow, error) {
	const q = `
		SELECT job_id, org_id, tenant_id, queue_id, state, effect_status,
		       attempt_count, last_fencing_token, version, admitted_at
		FROM cadelora.jobs
		WHERE org_id = $1 AND job_id = $2
		FOR UPDATE`
	var row JobRow
	err := tx.QueryRow(ctx, q, orgID, jobID).Scan(
		&row.JobID, &row.OrgID, &row.TenantID, &row.QueueID, &row.State,
		&row.EffectStatus, &row.AttemptCount, &row.LastFencingToken, &row.Version, &row.AdmittedAt,
	)
	return row, err
}

func PurgeExpiredInlinePayloads(ctx context.Context, tx pgx.Tx, orgID uuid.UUID, batchLimit int) (int64, error) {
	const q = `
		WITH target AS (
			SELECT j.job_id
			FROM cadelora.jobs j
			JOIN cadelora.job_payloads jp ON jp.job_id = j.job_id
			WHERE j.org_id = $1
			  AND j.retain_until <= now()
			  AND jp.payload_purged_at IS NULL
			LIMIT $2
			FOR UPDATE OF jp SKIP LOCKED
		)
		UPDATE cadelora.job_payloads jp
		SET inline_bytes = NULL,
		    payload_purged_at = now()
		FROM target
		WHERE jp.job_id = target.job_id`
	tag, err := tx.Exec(ctx, q, orgID, batchLimit)
	return tag.RowsAffected(), err
}
```
