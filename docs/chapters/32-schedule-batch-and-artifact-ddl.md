# Schedule, Batch, Schema Registry and Artifact DDL

Cadelora persists immutable schedule versions, UTC-keyed schedule occurrences, bounded fan-out batches, offline payload schemas, and MinIO-backed artifact upload intents inside PostgreSQL 18. Every table enforces `org_id` tenant scoping and strict referential invariants.

## 1. Schedules, Immutable Versions and Occurrences

Schedule mutations never edit historical `cadelora.schedule_versions` rows; updating a cron expression or payload appends `version_num + 1` and updates `cadelora.schedules.active_version_num` atomically.

```sql
CREATE TABLE cadelora.schedules (
  schedule_id         UUID PRIMARY KEY,
  org_id              UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE RESTRICT,
  tenant_id           UUID NOT NULL REFERENCES cadelora.tenants(tenant_id) ON DELETE RESTRICT,
  queue_id            UUID NOT NULL REFERENCES cadelora.queues(queue_id) ON DELETE RESTRICT,
  handler_id          UUID NOT NULL REFERENCES cadelora.handler_definitions(handler_id) ON DELETE RESTRICT,
  schedule_key        TEXT NOT NULL,
  state               TEXT NOT NULL CHECK (state IN ('active', 'paused', 'retired')),
  active_version_num  INT NOT NULL DEFAULT 1 CHECK (active_version_num >= 1),
  misfire_policy      TEXT NOT NULL DEFAULT 'skip'
                        CHECK (misfire_policy IN ('skip', 'fire_latest', 'catchup_bounded')),
  max_catchup_count   INT NOT NULL DEFAULT 10 CHECK (max_catchup_count BETWEEN 1 AND 50),
  next_run_at         TIMESTAMPTZ NULL,
  last_evaluated_at   TIMESTAMPTZ NULL,
  version             BIGINT NOT NULL DEFAULT 1,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (org_id, tenant_id, schedule_key)
);

CREATE INDEX idx_cadelora_schedules_due
  ON cadelora.schedules (next_run_at)
  WHERE state = 'active' AND next_run_at IS NOT NULL;

CREATE TABLE cadelora.schedule_versions (
  schedule_id         UUID NOT NULL REFERENCES cadelora.schedules(schedule_id) ON DELETE CASCADE,
  org_id              UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE RESTRICT,
  version_num         INT NOT NULL CHECK (version_num >= 1),
  recurrence_kind     TEXT NOT NULL CHECK (recurrence_kind IN ('interval', 'calendar')),
  interval_seconds    INT NULL CHECK (interval_seconds IS NULL OR interval_seconds >= 5),
  cron_expression     TEXT NULL,
  iana_timezone       TEXT NOT NULL DEFAULT 'UTC',
  dst_repeat_policy   TEXT NOT NULL DEFAULT 'first_only' CHECK (dst_repeat_policy IN ('first_only', 'both')),
  anchor_at           TIMESTAMPTZ NOT NULL,
  default_input_json  JSONB NOT NULL DEFAULT '{}'::jsonb,
  default_timeout_s   INT NOT NULL DEFAULT 60 CHECK (default_timeout_s BETWEEN 1 AND 86400),
  created_by          UUID NOT NULL,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (schedule_id, version_num),
  CHECK (
    (recurrence_kind = 'interval' AND interval_seconds IS NOT NULL)
    OR (recurrence_kind = 'calendar' AND cron_expression IS NOT NULL)
  )
);

CREATE TABLE cadelora.schedule_occurrences (
  occurrence_id       UUID PRIMARY KEY,
  org_id              UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE RESTRICT,
  schedule_id         UUID NOT NULL REFERENCES cadelora.schedules(schedule_id) ON DELETE CASCADE,
  version_num         INT NOT NULL,
  occurrence_key      TEXT NOT NULL,
  scheduled_for_utc   TIMESTAMPTZ NOT NULL,
  status              TEXT NOT NULL CHECK (status IN (
                        'admitted',
                        'skipped_misfire',
                        'skipped_overflow',
                        'skipped_dst_gap',
                        'blocked_quota'
                      )),
  job_id              UUID NULL REFERENCES cadelora.jobs(job_id) ON DELETE SET NULL,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (schedule_id, occurrence_key)
);
CREATE INDEX idx_cadelora_sched_occ_lookup
  ON cadelora.schedule_occurrences (org_id, schedule_id, scheduled_for_utc DESC);
```

## 2. Batches and Dense Member Aggregation

`cadelora.batches` tracks aggregate fan-out completion without scanning `cadelora.jobs` on every UI poll. Batch cancellation progresses via `cancel_cursor_index` in bounded 250-row sweeps.

```sql
CREATE TABLE cadelora.batches (
  batch_id             UUID PRIMARY KEY,
  org_id               UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE RESTRICT,
  tenant_id            UUID NOT NULL REFERENCES cadelora.tenants(tenant_id) ON DELETE RESTRICT,
  batch_key            TEXT NOT NULL,
  state                TEXT NOT NULL CHECK (state IN (
                         'open',
                         'running',
                         'cancelling',
                         'completed',
                         'cancelled',
                         'completed_with_failures'
                       )),
  total_count          INT NOT NULL DEFAULT 0 CHECK (total_count BETWEEN 0 AND 10000),
  queued_count         INT NOT NULL DEFAULT 0 CHECK (queued_count >= 0),
  running_count        INT NOT NULL DEFAULT 0 CHECK (running_count >= 0),
  succeeded_count      INT NOT NULL DEFAULT 0 CHECK (succeeded_count >= 0),
  failed_count         INT NOT NULL DEFAULT 0 CHECK (failed_count >= 0),
  cancelled_count      INT NOT NULL DEFAULT 0 CHECK (cancelled_count >= 0),
  unknown_effect_count INT NOT NULL DEFAULT 0 CHECK (unknown_effect_count >= 0),
  cancel_requested     BOOLEAN NOT NULL DEFAULT FALSE,
  cancel_cursor_index  INT NOT NULL DEFAULT 0 CHECK (cancel_cursor_index >= 0),
  version              BIGINT NOT NULL DEFAULT 1,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at         TIMESTAMPTZ NULL,
  UNIQUE (org_id, tenant_id, batch_key),
  CHECK (queued_count + running_count + succeeded_count + failed_count + cancelled_count = total_count)
);

CREATE TABLE cadelora.batch_members (
  batch_id            UUID NOT NULL REFERENCES cadelora.batches(batch_id) ON DELETE CASCADE,
  org_id              UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE RESTRICT,
  member_index        INT NOT NULL CHECK (member_index >= 0),
  job_id              UUID NOT NULL UNIQUE REFERENCES cadelora.jobs(job_id) ON DELETE CASCADE,
  terminal_state      TEXT NULL,
  effect_status       TEXT NOT NULL DEFAULT 'none',
  PRIMARY KEY (batch_id, member_index)
);
```

## 3. Schema Registry and MinIO Artifact Lifecycle

Payloads and outputs exceeding the `64 KiB` inline threshold are staged in MinIO (`:4900`) via bounded upload intents (`10 MiB` baseline ceiling) and validated against SHA-256 checksums before `cadelora.artifacts.state` transitions from `staging` to `ready`.

```sql
CREATE TABLE cadelora.schema_registry (
  schema_id           UUID PRIMARY KEY,
  org_id              UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE RESTRICT,
  schema_name         TEXT NOT NULL,
  schema_version      INT NOT NULL CHECK (schema_version >= 1),
  format              TEXT NOT NULL CHECK (format IN ('json_schema_2020_12', 'protobuf_descriptor')),
  schema_body         TEXT NOT NULL CHECK (octet_length(schema_body) <= 131072),
  body_sha256         CHAR(64) NOT NULL,
  compatibility_mode  TEXT NOT NULL DEFAULT 'backward' CHECK (compatibility_mode IN ('backward', 'full', 'none')),
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (org_id, schema_name, schema_version)
);

CREATE TABLE cadelora.artifacts (
  artifact_id         UUID PRIMARY KEY,
  org_id              UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE RESTRICT,
  tenant_id           UUID NOT NULL REFERENCES cadelora.tenants(tenant_id) ON DELETE RESTRICT,
  job_id              UUID NULL REFERENCES cadelora.jobs(job_id) ON DELETE SET NULL,
  attempt_id          UUID NULL,
  object_key          TEXT NOT NULL UNIQUE,
  media_type          TEXT NOT NULL,
  declared_sha256     BYTEA NOT NULL CHECK (octet_length(declared_sha256) = 32),
  verified_sha256     BYTEA NULL CHECK (verified_sha256 IS NULL OR octet_length(verified_sha256) = 32),
  byte_count          BIGINT NOT NULL CHECK (byte_count BETWEEN 0 AND 10485760),
  state               TEXT NOT NULL CHECK (state IN ('staging', 'ready', 'tombstoned', 'purged', 'missing_post_restore')),
  retain_until        TIMESTAMPTZ NOT NULL,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  purged_at           TIMESTAMPTZ NULL
);

CREATE INDEX idx_cadelora_artifacts_gc
  ON cadelora.artifacts (state, retain_until)
  WHERE state IN ('staging', 'tombstoned');
```

## 4. Artifact Garbage Collection, Batch Counter Integrity & Schedule Tiers

1. **Staging Timeout:** Uncommitted `staging` upload intents older than `15` minutes are marked `tombstoned` by `cadelora-scheduler` and deleted from MinIO without ever entering `ready`.
2. **Dependency Guard:** A `ready` artifact referenced by an active `cadelora.jobs` or `cadelora.attempt_results` row cannot be purged until `now() >= retain_until` and no active attempt references it, or until an org triggers immediate GDPR erasure (`Chapter 36`).
3. **Zero Raw Bucket URLs:** Neither HTTP nor gRPC responses return raw MinIO credentials or direct unauthenticated bucket endpoints; downloads stream through `cadelora-api` after org/tenant authorization and SHA-256 verification.
4. **Plan Tier Schedule Limits:** `Free` workspaces permit `2` active schedules, `Pro` permits `25`, and `Team`/`Enterprise` permit unlimited schedules (enforced at `CreateSchedule` using `SELECT COUNT(*) ... FOR UPDATE` on org schedules).

## 5. Batch Aggregate Counter Verification Query

```sql
-- Verifies incremental cadelora.batches counters match authoritative cadelora.jobs states
SELECT b.batch_id,
       b.queued_count AS rec_queued,
       COUNT(j.job_id) FILTER (WHERE j.state IN ('scheduled', 'queued', 'retry_wait')) AS actual_queued,
       b.running_count AS rec_running,
       COUNT(j.job_id) FILTER (WHERE j.state IN ('running', 'cancel_requested')) AS actual_running
FROM cadelora.batches b
JOIN cadelora.batch_members bm ON bm.batch_id = b.batch_id
JOIN cadelora.jobs j ON j.job_id = bm.job_id
WHERE b.org_id = $1 AND b.batch_id = $2
GROUP BY b.batch_id, b.queued_count, b.running_count;
```
