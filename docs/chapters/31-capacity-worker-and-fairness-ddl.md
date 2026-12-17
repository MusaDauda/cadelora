# Capacity, Worker Sessions, Grants and Fairness DDL

Cadelora guarantees strict worker authentication, bounded capacity accounting, and weighted Deficit Round-Robin (DRR) scheduling across shared worker pools. Workers authenticate exclusively through Ed25519 possession challenges (`cadelora.workers` and `cadelora.worker_instances`) and hold zero PostgreSQL roles or credentials.

## 1. Worker Registration, Ephemeral Instances and Shared Grants

A registered worker definition (`cadelora.workers`) holds an approved Ed25519 public key and server-governed version. Each running worker process creates an ephemeral `cadelora.worker_instances` session tied to the current `control_epoch`; process restarts allocate a new `instance_id` and never inherit prior leases.

```sql
CREATE TABLE cadelora.workers (
  worker_id           UUID PRIMARY KEY,
  org_id              UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE RESTRICT,
  pool_id             TEXT NOT NULL,
  worker_name         TEXT NOT NULL,
  ed25519_public_key  BYTEA NOT NULL CHECK (octet_length(ed25519_public_key) = 32),
  key_fingerprint     CHAR(64) NOT NULL,
  state               TEXT NOT NULL DEFAULT 'pending_activation' CHECK (state IN (
                        'pending_activation',
                        'active',
                        'revoked'
                      )),
  supported_handlers  JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  revoked_at          TIMESTAMPTZ NULL,
  UNIQUE (org_id, worker_name)
);

CREATE TABLE cadelora.worker_bootstrap_tokens (
  token_id            UUID PRIMARY KEY,
  org_id              UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE RESTRICT,
  worker_id           UUID NOT NULL REFERENCES cadelora.workers(worker_id) ON DELETE CASCADE,
  token_sha256        BYTEA NOT NULL UNIQUE CHECK (octet_length(token_sha256) = 32),
  expires_at          TIMESTAMPTZ NOT NULL,
  consumed_at         TIMESTAMPTZ NULL,
  created_by          UUID NOT NULL,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (expires_at <= created_at + INTERVAL '15 minutes')
);

CREATE TABLE cadelora.worker_instances (
  instance_id         UUID PRIMARY KEY,
  org_id              UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE RESTRICT,
  worker_id           UUID NOT NULL REFERENCES cadelora.workers(worker_id) ON DELETE CASCADE,
  pool_id             TEXT NOT NULL,
  control_epoch       UUID NOT NULL,
  session_token_hash  BYTEA NOT NULL UNIQUE CHECK (octet_length(session_token_hash) = 32),
  capability_version  BIGINT NOT NULL DEFAULT 1,
  max_local_slots     INT NOT NULL CHECK (max_local_slots BETWEEN 1 AND 512),
  in_flight_slots     INT NOT NULL DEFAULT 0 CHECK (in_flight_slots >= 0),
  state               TEXT NOT NULL DEFAULT 'active' CHECK (state IN ('active', 'draining', 'ended', 'expired')),
  last_seen_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at          TIMESTAMPTZ NOT NULL,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_cadelora_worker_instances_active
  ON cadelora.worker_instances (org_id, pool_id, state, expires_at);

CREATE TABLE cadelora.worker_grants (
  grant_id            UUID PRIMARY KEY,
  org_id              UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE RESTRICT,
  worker_id           UUID NOT NULL REFERENCES cadelora.workers(worker_id) ON DELETE CASCADE,
  tenant_id           UUID NOT NULL REFERENCES cadelora.tenants(tenant_id) ON DELETE CASCADE,
  queue_id            UUID NOT NULL REFERENCES cadelora.queues(queue_id) ON DELETE CASCADE,
  handler_id          UUID NOT NULL REFERENCES cadelora.handler_definitions(handler_id) ON DELETE CASCADE,
  min_handler_version BIGINT NOT NULL DEFAULT 1,
  max_handler_version BIGINT NOT NULL DEFAULT 999999,
  state               TEXT NOT NULL DEFAULT 'active' CHECK (state IN ('active', 'revoked')),
  granted_by          UUID NOT NULL,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  revoked_at          TIMESTAMPTZ NULL,
  UNIQUE (worker_id, tenant_id, queue_id, handler_id),
  CHECK (min_handler_version <= max_handler_version)
);
```

## 2. Capacity Conservation and Claim Request Recovery

`cadelora.tenant_capacity` and `cadelora.queue_capacity` track authoritative in-flight slot counts in PostgreSQL alongside Redis fast-path counters. `cadelora.attempt_capacity_slots` acts as a proof ledger ensuring each active attempt occupies at most one slot and releases it exactly once upon terminal transition.

```sql
CREATE TABLE cadelora.tenant_limits (
  tenant_id           UUID PRIMARY KEY REFERENCES cadelora.tenants(tenant_id) ON DELETE CASCADE,
  org_id              UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE RESTRICT,
  max_in_flight       INT NOT NULL DEFAULT 50 CHECK (max_in_flight >= 1),
  max_queued_jobs     INT NOT NULL DEFAULT 10000 CHECK (max_queued_jobs >= 1),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE cadelora.tenant_capacity (
  tenant_id           UUID PRIMARY KEY REFERENCES cadelora.tenants(tenant_id) ON DELETE CASCADE,
  org_id              UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE RESTRICT,
  in_flight_count     INT NOT NULL DEFAULT 0 CHECK (in_flight_count >= 0),
  queued_count        INT NOT NULL DEFAULT 0 CHECK (queued_count >= 0),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE cadelora.queue_capacity (
  queue_id            UUID PRIMARY KEY REFERENCES cadelora.queues(queue_id) ON DELETE CASCADE,
  org_id              UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE RESTRICT,
  in_flight_count     INT NOT NULL DEFAULT 0 CHECK (in_flight_count >= 0),
  queued_count        INT NOT NULL DEFAULT 0 CHECK (queued_count >= 0),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE cadelora.attempt_capacity_slots (
  attempt_id          UUID PRIMARY KEY REFERENCES cadelora.attempts(attempt_id) ON DELETE CASCADE,
  org_id              UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE RESTRICT,
  tenant_id           UUID NOT NULL,
  queue_id            UUID NOT NULL,
  worker_instance_id  UUID NOT NULL,
  slot_state          TEXT NOT NULL CHECK (slot_state IN ('held', 'released')),
  held_at             TIMESTAMPTZ NOT NULL DEFAULT now(),
  released_at         TIMESTAMPTZ NULL
);
CREATE INDEX idx_cadelora_attempt_slots_held
  ON cadelora.attempt_capacity_slots (org_id, tenant_id)
  WHERE slot_state = 'held';

CREATE TABLE cadelora.claim_requests (
  claim_request_id    UUID PRIMARY KEY,
  org_id              UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE RESTRICT,
  instance_id         UUID NOT NULL REFERENCES cadelora.worker_instances(instance_id) ON DELETE CASCADE,
  pool_id             TEXT NOT NULL,
  maximum_count       INT NOT NULL CHECK (maximum_count BETWEEN 1 AND 64),
  assignment_ids      JSONB NOT NULL DEFAULT '[]'::jsonb,
  claim_state         TEXT NOT NULL CHECK (claim_state IN ('assigned', 'empty', 'quota_throttled')),
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at          TIMESTAMPTZ NOT NULL
);
```

## 3. Deficit Round-Robin Fairness and Short-Lived Operator RPC Grants

`cadelora.tenant_dispatch_deficits` persists DRR credits per `(pool_id, tenant_id, queue_id)` so multi-replica `cadelora-api` nodes maintain consistent cross-tenant fairness without centralized in-memory scheduler state. `cadelora.rpc_operator_grants` stores 2-minute human-authorized gRPC delegation tokens without exposing HttpOnly browser session cookies.

```sql
CREATE TABLE cadelora.tenant_dispatch_deficits (
  org_id              UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE RESTRICT,
  pool_id             TEXT NOT NULL,
  tenant_id           UUID NOT NULL REFERENCES cadelora.tenants(tenant_id) ON DELETE CASCADE,
  queue_id            UUID NOT NULL REFERENCES cadelora.queues(queue_id) ON DELETE CASCADE,
  weight              INT NOT NULL DEFAULT 10 CHECK (weight BETWEEN 1 AND 1000),
  deficit_balance     BIGINT NOT NULL DEFAULT 0 CHECK (deficit_balance >= 0),
  last_dispatched_at  TIMESTAMPTZ NOT NULL DEFAULT '1970-01-01T00:00:00Z',
  PRIMARY KEY (pool_id, tenant_id, queue_id)
);

CREATE TABLE cadelora.rpc_operator_grants (
  grant_id                 UUID PRIMARY KEY,
  org_id                   UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE RESTRICT,
  principal_id             UUID NOT NULL,
  parent_session_id        UUID NOT NULL,
  tenant_id                UUID NULL,
  audience                 TEXT NOT NULL CHECK (audience = 'cadelora.v1'),
  action                   TEXT NOT NULL,
  command_sha256           BYTEA NOT NULL CHECK (octet_length(command_sha256) = 32),
  idempotency_key_sha256   BYTEA NULL CHECK (idempotency_key_sha256 IS NULL OR octet_length(idempotency_key_sha256) = 32),
  token_digest             BYTEA NOT NULL UNIQUE CHECK (octet_length(token_digest) = 32),
  control_epoch            UUID NOT NULL,
  state                    TEXT NOT NULL CHECK (state IN ('active', 'consumed', 'revoked')),
  parent_authority_version BIGINT NOT NULL,
  created_at               TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at               TIMESTAMPTZ NOT NULL,
  accepted_receipt_id      UUID NULL,
  version                  BIGINT NOT NULL DEFAULT 1,
  CHECK (expires_at <= created_at + INTERVAL '2 minutes')
);
```

## 4. Capacity Conservation & Claim Recovery SQL Repository (`internal/store/postgres/leases_repo.go`)

```go
package postgres

import (
	"context"
	"fmt"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
)

type CapacityDriftReport struct {
	TenantID         uuid.UUID
	RecordedInFlight int32
	ActualHeldSlots  int32
	Corrected        bool
}

func ReconcileTenantCapacityTx(ctx context.Context, tx pgx.Tx, orgID, tenantID uuid.UUID) (CapacityDriftReport, error) {
	const lockCap = `
		SELECT in_flight_count
		FROM cadelora.tenant_capacity
		WHERE org_id = $1 AND tenant_id = $2
		FOR UPDATE`
	var recorded int32
	if err := tx.QueryRow(ctx, lockCap, orgID, tenantID).Scan(&recorded); err != nil {
		return CapacityDriftReport{}, fmt.Errorf("lock tenant_capacity: %w", err)
	}

	const countHeld = `
		SELECT COUNT(*)::int
		FROM cadelora.attempt_capacity_slots
		WHERE org_id = $1 AND tenant_id = $2 AND slot_state = 'held'`
	var actual int32
	if err := tx.QueryRow(ctx, countHeld, orgID, tenantID).Scan(&actual); err != nil {
		return CapacityDriftReport{}, fmt.Errorf("count held slots: %w", err)
	}

	rep := CapacityDriftReport{
		TenantID:         tenantID,
		RecordedInFlight: recorded,
		ActualHeldSlots:  actual,
		Corrected:        recorded != actual,
	}
	if rep.Corrected {
		const fix = `
			UPDATE cadelora.tenant_capacity
			SET in_flight_count = $3, updated_at = now()
			WHERE org_id = $1 AND tenant_id = $2`
		if _, err := tx.Exec(ctx, fix, orgID, tenantID, actual); err != nil {
			return CapacityDriftReport{}, fmt.Errorf("update tenant_capacity: %w", err)
		}
	}
	return rep, nil
}
```

## 5. Worker Instance Lease Reaper & Grant Revocation Rules

1. **Stale Instance Expiry:** If a worker process crashes without calling `DrainInstance`, `cadelora-scheduler` marks `cadelora.worker_instances.state = 'expired'` once `expires_at <= now()`. Any in-flight attempts owned by that instance continue independently until their `30s` `lease_expires_at` expires, preventing premature double-dispatch if the worker was merely experiencing a brief GC pause.
2. **Grant Narrowing & Immediate Effect:** Updating or revoking a row in `cadelora.worker_grants` updates `cadelora.worker_instances.capability_version` for affected pools and clears the Redis grant cache immediately so removed `(tenant_id, queue_id, handler_id)` scopes stop claiming work on the very next `ClaimWork` transaction.
