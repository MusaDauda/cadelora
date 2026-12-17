# Process Architecture, Layer Boundaries and Architecture Decision Records

Cadelora separates control-plane coordination, asynchronous scheduling, credential-isolated handler execution, and browser presentation into explicit process and package boundaries. No process shares mutable in-memory locks for lease authority, and zero cross-day runtime dependencies exist.

## 1. Runtime Binaries and Acyclic Dependency Direction

| Binary | Responsibility | Allowed DB Role(s) | Network Exposure |
|---|---|---|---|
| `cmd/cadelora-api` | HTTP (`:8090`), gRPC (`:18090`), SSE watches, Auth/SSO, Stripe Checkout/Webhooks, `RunBudget`, Worker control RPCs, `/status` | `cadelora_api`, `cadelora_billing`, `cadelora_audit_ro` | Ingress ALB / internal gRPC |
| `cmd/cadelora-scheduler` | Delayed promotion, interval/calendar recurrence, batch cancel passes, expired lease reaper, Stripe reconciler, Outbox NATS publisher | `cadelora_scheduler`, `cadelora_billing` | Private VPC only (metrics/health) |
| `cmd/cadelora-worker` | Pulls assignments via `WorkerService` gRPC, manages attempt `context.Context`, renews heartbeats, executes registered handlers, reports effect evidence | **None (Zero DB DSN)** | Egress to API `:18090` & declared handler targets |
| `cmd/cadelora-admin` | Forward-only SQL migrations, `control_epoch` rotation, bounded projection repair, GDPR erasure CLI | `cadelora_migrator` (migrations) / `cadelora_api` (ops) | Bastion / CI job only |

### Acyclic Go Import Rules

```text
cmd/* -> internal/transport/{http,grpc}, internal/runtime
internal/transport/* -> internal/application, internal/auth, internal/billing, internal/ops
internal/application -> internal/domain, internal/scheduling, internal/events, internal/artifacts
internal/billing -> internal/domain
internal/ops -> internal/domain
internal/store/postgres -> internal/domain, internal/application (repository interfaces)
internal/store/redis -> internal/domain
internal/worker -> pkg/client (gRPC WorkerService client only; ZERO store/postgres imports)
internal/domain -> stdlib only (ZERO http, grpc, pgx, redis, stripe SDK imports)
```

## 2. Binary Lifecycle & Startup Dependency Order

1. **`cadelora-admin migrate up`:** Connects as `cadelora_migrator`, verifies `cadelora.schema_migrations` checksums, applies pending forward migrations, and exits `0`.
2. **`cadelora-api` Startup:** Verifies `cadelora.schema_migrations` parity via `cadelora_api` read-only check, connects `cadelora_api` + `cadelora_billing` + `cadelora_audit_ro` pools (with `BeforeConnect` IAM hook if enabled), pings Redis (`:4379`), warms active `control_epoch`, binds `:8090` (HTTP) and `:18090` (gRPC), and marks `OperationsService.Ready = SERVING`.
3. **`cadelora-scheduler` Startup:** Connects as `cadelora_scheduler` + `cadelora_billing`, connects NATS JetStream (`:4422`), and launches bounded independent loops (`reaper: 5s`, `delayed_jobs: 2s`, `schedules: 5s`, `batch_cancel: 2s`, `outbox_publish: 1s`, `dunning_reconcile: 60s`). Stopping the scheduler never interrupts running worker leases.
4. **`cadelora-worker` Startup:** Loads Ed25519 key, executes `CreateSessionChallenge -> CreateInstanceSession` against `:18090`, receives ephemeral `instance_id`, and spawns `max_local_slots` claim/execute workers.

## 3. Architecture Decision Records (ADRs)

### ADR-004-01: PostgreSQL 18 Authoritative Leases Over In-Memory or Etcd Coordination
- **Context:** Distributed workers need crash-safe lease ownership, monotonic fencing tokens, and transactional coupling with job payloads and usage ledgers.
- **Decision:** Keep all authoritative lease state, `fencing_token` sequences, and DRR deficits in PostgreSQL 18 (`tb` schema) using short transactions and `SELECT ... FOR UPDATE`, rather than adding ZooKeeper/etcd or trusting Redis TTL keys for durability. Redis is strictly used for fast `RunBudget` atomic counters, concurrency slots, and session/revocation caches backed by PostgreSQL truth.
- **Consequences:** Eliminates dual-write drift between job outcomes and billing/lease ownership; bounds throughput to PostgreSQL connection/row-lock budgets (~5,000 claims/sec per primary), which handles V1 paying workloads cleanly.

### ADR-004-02: Zero Database Credentials on `cadelora-worker`
- **Context:** Workers execute user/application-defined handlers and contact external endpoints, making them higher blast-radius than the control plane.
- **Decision:** `cadelora-worker` processes never receive a PostgreSQL DSN, Redis password, or Stripe `rk_` key. They authenticate to `cadelora-api` via Ed25519 possession challenge-response + short-lived worker session tokens (`cadelora.worker_instances`) over gRPC (`:18090`).
- **Consequences:** A compromised worker cannot query other tenants' tables, bypass `FORCE ROW LEVEL SECURITY`, or forge `cadelora.usage_events`.

### ADR-004-03: Equivalent HTTP (`:8090`) and gRPC (`:18090`) Over Shared Application Services
- **Context:** Browser consoles and webhook producers require REST/SSE JSON, while high-throughput Go/Python/TS workers and SDKs require typed streaming Protobuf (`cadelora.v1`).
- **Decision:** Both `internal/transport/http` and `internal/transport/grpc` parse wire inputs into identical typed commands in `internal/application` and validate canonical command hashes (`sha256`) identically. Human-initiated gRPC calls use 2-minute scoped `cadelora.rpc_operator_grants` instead of exposing HttpOnly browser cookies.
- **Consequences:** Zero divergence in retry, idempotency, or authorization semantics across transports.

### ADR-004-04: Pre-Dispatch `RunBudget` Worker-Minute Hard Caps (`P0-C3`)
- **Context:** Infinite retry loops or compromised API keys can spin up thousands of worker-minutes, destroying SaaS gross margin or customer budgets.
- **Decision:** Enforce `RunBudget` atomically in Redis + PG before `ClaimWork`/`StartAttempt` dispatches execution. `Free` and `Pro` default to `cap_mode = 'hard_cap'`, returning HTTP `402 QUOTA_HARD_CAP_REACHED` (or throttling claims) while keeping `CancelJob`, exports, billing portal, and GDPR erasure on the Never-Paywall list.
- **Consequences:** Guarantees bounded worst-case COGS (`$0.63/mo` per Free workspace) and eliminates surprise overage invoices.

### ADR-004-05: Sovereign 5-Table Stripe Billing & 5-Role PG Isolation
- **Context:** Relying on external SaaS auth/billing proxies or superuser DB connections creates lock-in, `sso.tax`, and cross-tenant leak risk.
- **Decision:** Own Argon2id/Passkeys/TOTP/OIDC-SAML auth, own 5 non-superuser `NOBYPASSRLS` PostgreSQL roles (`cadelora_migrator`, `cadelora_api`, `cadelora_scheduler`, `cadelora_billing`, `cadelora_audit_ro`) with `FORCE ROW LEVEL SECURITY`, and own the 5-table Stripe runtime (`StripeClient` `2026-10-28.endive` + `stripe-mock` `:4111`).
- **Consequences:** 100% standalone local bootability and verifiable multi-tenant isolation.

### ADR-004-06: Standalone Zero Cross-Day Boot Guarantee
- **Context:** The 21-product suite includes dedicated billing (`Meterwick`) and operations (`Tenantridge`) products.
- **Decision:** Cadelora boots with `requires_days: []` using its own `tb` schema, `stripe-mock` (`:4111`), and `Mailpit` (`:4025`). Future integrations export standard OTel/webhook/API events without becoming startup dependencies.
- **Consequences:** Customers and reviewers can deploy or verify Cadelora completely standalone.

## 4. Core Go Application Service Interfaces

```go
package application

import "context"

type AdmitJobCmd struct {
	OrgID          string
	TenantID       string
	QueueID        string
	HandlerID      string
	HandlerVersion int64
	BusinessKey    string
	IdempotencyKey string
	ContentType    string
	PayloadBytes   []byte
}

type JobReceipt struct {
	ReceiptID string
	JobID     string
	Version   int64
	Status    string
}

type AdmissionService interface {
	AdmitJob(ctx context.Context, cmd AdmitJobCmd) (JobReceipt, error)
	CancelJob(ctx context.Context, orgID, jobID string, expectedVersion int64, reason string) (JobReceipt, error)
	RedriveJob(ctx context.Context, orgID, jobID string, expectedVersion int64, ackUnknownEffect bool, reason string) (JobReceipt, error)
}

type SchedulerLoops interface {
	RunReaperSweep(ctx context.Context, limit int) (int, error)
	RunDelayedPromotion(ctx context.Context, limit int) (int, error)
	RunScheduleTick(ctx context.Context, limit int) (int, error)
	RunBatchCancelPass(ctx context.Context, limit int) (int, error)
	RunDunningSweep(ctx context.Context, limit int) (int, error)
	RunOutboxPublisher(ctx context.Context, limit int) (int, error)
}
```
