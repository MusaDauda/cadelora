# Complete Repository Tree and Per-File Ownership

The target `cadelora` application repository separates Go control-plane binaries, shared domain/billing packages, PostgreSQL 18 migrations, Protobuf/OpenAPI contracts, multi-language SDKs, React 19 frontend (`apps/console`), synthetic fixtures, and IaC/verification harnesses. Every file belongs to exactly one owner boundary.

## 1. Complete Target Repository Tree

```text
cadelora/
├── .env.example
├── .github/
│   └── workflows/
│       ├── ci-go-proto.yml
│       ├── ci-console-e2e.yml
│       └── release-containers.yml
├── Makefile
├── go.mod
├── go.sum
├── buf.yaml
├── buf.gen.yaml
├── README.md
├── cmd/
│   ├── cadelora-api/
│   │   └── main.go
│   ├── cadelora-scheduler/
│   │   └── main.go
│   ├── cadelora-worker/
│   │   └── main.go
│   └── cadelora-admin/
│       └── main.go
├── api/
│   ├── proto/
│   │   └── cadelora/
│   │       └── v1/
│   │           ├── common.proto
│   │           ├── jobs.proto
│   │           ├── batches.proto
│   │           ├── schedules.proto
│   │           ├── workers.proto
│   │           ├── artifacts.proto
│   │           ├── administration.proto
│   │           ├── watch.proto
│   │           ├── events.proto
│   │           └── operations.proto
│   ├── openapi/
│   │   └── cadelora-v1.yaml
│   └── schema/
│       ├── job-payload-limits.json
│       └── descriptor-baseline.binpb
├── gen/
│   └── go/
│       └── cadelora/
│           └── v1/
│               └── .gitkeep
├── internal/
│   ├── domain/
│   │   ├── ids.go
│   │   ├── job.go
│   │   ├── attempt.go
│   │   ├── schedule.go
│   │   ├── batch.go
│   │   ├── retry.go
│   │   ├── billing.go
│   │   ├── quota.go
│   │   ├── errors.go
│   │   └── canonical_hash.go
│   ├── application/
│   │   ├── admission.go
│   │   ├── claim.go
│   │   ├── attempt.go
│   │   ├── cancellation.go
│   │   ├── redrive.go
│   │   ├── schedule.go
│   │   ├── batch.go
│   │   ├── artifact.go
│   │   ├── administration.go
│   │   └── gdpr_erasure.go
│   ├── billing/
│   │   ├── stripe_client.go
│   │   ├── checkout.go
│   │   ├── portal.go
│   │   ├── webhook_handler.go
│   │   ├── dunning_fsm.go
│   │   ├── reconciler.go
│   │   ├── runbudget.go
│   │   ├── usage_recorder.go
│   │   └── pricing_catalog.go
│   ├── auth/
│   │   ├── password_argon2.go
│   │   ├── webauthn_passkey.go
│   │   ├── totp_mfa.go
│   │   ├── oidc_saml_sso.go
│   │   ├── session_store.go
│   │   ├── rbac_policy.go
│   │   ├── rpc_grants.go
│   │   ├── worker_challenge.go
│   │   └── disposable_email.go
│   ├── ops/
│   │   ├── outbox_dispatcher.go
│   │   ├── email_adapter.go
│   │   ├── mailpit_adapter.go
│   │   ├── postmark_ses_adapter.go
│   │   ├── breakglass.go
│   │   ├── status_service.go
│   │   ├── legal_consent.go
│   │   └── audit_writer.go
│   ├── scheduling/
│   │   ├── drr_fairness.go
│   │   ├── calendar_cron.go
│   │   ├── interval_eval.go
│   │   ├── misfire.go
│   │   └── backoff.go
│   ├── worker/
│   │   ├── loop.go
│   │   ├── invocation.go
│   │   ├── heartbeat.go
│   │   ├── panic_guard.go
│   │   ├── handlers.go
│   │   ├── effect_evidence.go
│   │   └── drain.go
│   ├── events/
│   │   ├── execution_events.go
│   │   ├── cursor.go
│   │   └── projection.go
│   ├── artifacts/
│   │   ├── minio_store.go
│   │   ├── upload_intent.go
│   │   └── checksum.go
│   ├── store/
│   │   └── postgres/
│   │       ├── pool.go
│   │       ├── rls_tx.go
│   │       ├── migrations.go
│   │       ├── jobs_repo.go
│   │       ├── attempts_repo.go
│   │       ├── leases_repo.go
│   │       ├── fairness_repo.go
│   │       ├── schedules_repo.go
│   │       ├── batches_repo.go
│   │       ├── artifacts_repo.go
│   │       ├── auth_repo.go
│   │       ├── billing_repo.go
│   │       ├── usage_repo.go
│   │       ├── outbox_repo.go
│   │       ├── audit_repo.go
│   │       └── erasure_repo.go
│   ├── store/
│   │   └── redis/
│   │       ├── client.go
│   │       ├── quota_lua.go
│   │       ├── concurrency.go
│   │       └── revocation_cache.go
│   ├── runtime/
│   │   ├── config.go
│   │   ├── otel.go
│   │   ├── scrubber.go
│   │   ├── health.go
│   │   └── epoch.go
│   └── transport/
│       ├── http/
│       │   ├── server.go
│       │   ├── middleware_auth.go
│       │   ├── middleware_csrf.go
│       │   ├── middleware_runbudget.go
│       │   ├── routes_jobs.go
│       │   ├── routes_batches.go
│       │   ├── routes_schedules.go
│       │   ├── routes_artifacts.go
│       │   ├── routes_billing.go
│       │   ├── routes_webhooks.go
│       │   ├── routes_auth_ops.go
│       │   └── routes_status.go
│       └── grpc/
│           ├── server.go
│           ├── interceptors.go
│           ├── mapper_errors.go
│           ├── job_service.go
│           ├── batch_service.go
│           ├── schedule_service.go
│           ├── worker_service.go
│           ├── artifact_service.go
│           ├── watch_service.go
│           ├── admin_service.go
│           └── operations_ready.go
├── pkg/
│   └── client/
│       ├── client.go
│       ├── retry.go
│       ├── canonical.go
│       └── watch.go
├── sdk/
│   ├── python/
│   │   ├── pyproject.toml
│   │   ├── uv.lock
│   │   └── src/
│   │       └── cadelora_client/
│   │           ├── __init__.py
│   │           ├── client.py
│   │           ├── errors.py
│   │           └── retry.py
│   └── typescript/
│       ├── package.json
│       ├── package-lock.json
│       ├── tsconfig.json
│       └── src/
│           ├── index.ts
│           ├── client.ts
│           ├── errors.ts
│           └── int64.ts
├── apps/
│   └── console/
│       ├── package.json
│       ├── package-lock.json
│       ├── tsconfig.json
│       ├── vite.config.ts
│       ├── index.html
│       └── src/
│           ├── main.tsx
│           ├── App.tsx
│           ├── api/
│           │   ├── httpClient.ts
│           │   ├── billingClient.ts
│           │   ├── sseWatch.ts
│           │   └── types.ts
│           ├── components/
│           │   ├── StateMatrixBoundary.tsx
│           │   ├── DataTable.tsx
│           │   ├── ConfirmTypedModal.tsx
│           │   ├── QuotaBanner.tsx
│           │   └── StatusBadge.tsx
│           └── features/
│               ├── auth/
│               │   ├── LoginPage.tsx
│               │   ├── SignupLegalPage.tsx
│               │   └── MfaPasskeyPage.tsx
│               ├── jobs/
│               │   ├── JobsListPage.tsx
│               │   └── JobDetailPage.tsx
│               ├── attempts/
│               │   └── AttemptTimelinePage.tsx
│               ├── queues/
│               │   └── QueuesFairnessPage.tsx
│               ├── workers/
│               │   └── WorkersPoolsPage.tsx
│               ├── schedules/
│               │   └── SchedulesPage.tsx
│               ├── batches/
│               │   └── BatchesPage.tsx
│               ├── deadletters/
│               │   └── DeadLettersRedrivePage.tsx
│               ├── artifacts/
│               │   └── ArtifactsPage.tsx
│               ├── billing/
│               │   ├── BillingPlansPage.tsx
│               │   └── UsageInvoicesPage.tsx
│               ├── settings/
│               │   ├── AuditLogPage.tsx
│               │   ├── SsoSecurityPage.tsx
│               │   └── GdprErasurePage.tsx
│               └── status/
│                   └── PublicStatusPage.tsx
├── migrations/
│   ├── 0001_roles_and_schema.sql
│   ├── 0002_core_jobs_attempts.sql
│   ├── 0003_workers_capacity_fairness.sql
│   ├── 0004_schedules_batches_artifacts.sql
│   ├── 0005_auth_sessions_rbac_grants.sql
│   ├── 0006_billing_entitlements_usage.sql
│   ├── 0007_outbox_audit_breakglass_erasure.sql
│   └── 0008_rls_policies_and_privileges.sql
├── fixtures/
│   ├── effect-sink/
│   │   ├── main.go
│   │   └── store.sql
│   ├── handlers/
│   │   ├── invoice_pdf.go
│   │   └── webhook_relay.go
│   └── vectors/
│       ├── grpc_presence_int64.json
│       ├── stripe_webhook_order.json
│       └── runbudget_cases.json
├── experiments/
│   └── temporal-comparison/
│       ├── README.md
│       ├── cadelora_bench.go
│       ├── temporal_bench.go
│       └── results_schema.json
├── infra/
│   ├── compose.yaml
│   ├── Dockerfile.api
│   ├── Dockerfile.scheduler
│   ├── Dockerfile.worker
│   ├── Dockerfile.console
│   ├── Caddyfile
│   ├── otel-collector-config.yaml
│   ├── prometheus-alerts.yaml
│   ├── kubernetes/
│   │   ├── namespace.yaml
│   │   ├── network-policies.yaml
│   │   ├── api-deployment.yaml
│   │   ├── scheduler-deployment.yaml
│   │   ├── worker-deployment.yaml
│   │   ├── pdb.yaml
│   │   └── ingress-alb.yaml
│   └── terraform/
│       ├── main.tf
│       ├── variables.tf
│       ├── rds_pg18.tf
│       ├── elasticache_redis.tf
│       ├── s3_artifacts.tf
│       ├── eks_cluster.tf
│       ├── iam_roles.tf
│       └── outputs.tf
└── tests/
    ├── integration/
    │   ├── lease_fencing_test.go
    │   ├── drr_fairness_test.go
    │   ├── stripe_dunning_test.go
    │   ├── runbudget_hardcap_test.go
    │   ├── gdpr_erasure_test.go
    │   └── breakglass_audit_test.go
    ├── protocol/
    │   └── grpc_http_parity_test.go
    └── e2e/
        ├── playwright.config.ts
        ├── onboarding_billing.spec.ts
        └── redrive_erasure.spec.ts
```

## 2. Granular File-Level Responsibility Catalog

### 2.1 Binaries & Contracts (`cmd/`, `api/`)

| File Path | Owning Responsibility | Key Symbols / Contracts |
|---|---|---|
| `cmd/cadelora-api/main.go` | Bootstraps `cadelora_api`/`cadelora_billing`/`cadelora_audit_ro` pools, Redis, HTTP `:8090`, gRPC `:18090`, and graceful `90s` drain | `runAPIServer(ctx)` |
| `cmd/cadelora-scheduler/main.go` | Runs bounded reaper, schedule, batch cancel, dunning, and outbox NATS loops | `runSchedulerLoops(ctx)` |
| `cmd/cadelora-worker/main.go` | Connects solely to `:18090` via Ed25519 possession handshake; executes registered handlers | `runWorkerPool(ctx)` |
| `cmd/cadelora-admin/main.go` | Runs `cadelora_migrator` migrations, `control_epoch` rotation, capacity reconciliation, and GDPR/PITR repair | `executeAdminCLI(args)` |
| `api/proto/cadelora/v1/*.proto` | Authoritative `proto3` definitions generating Go, Python, and `ts-proto` (`bigint`) bindings | `JobService`, `WorkerService`, `OperationsService` |
| `api/openapi/cadelora-v1.yaml` | OpenAPI 3.1 contract matching REST DTOs (`DisallowUnknownFields`) | `/api/v1/*`, `/status` |

### 2.2 Domain, Application & Monetization (`internal/domain/`, `internal/application/`, `internal/billing/`)

| File Path | Owning Responsibility | Key Symbols / Contracts |
|---|---|---|
| `internal/domain/job.go`, `attempt.go` | Immutable job/attempt FSM state enums and transition guard predicates | `JobState`, `AttemptState`, `CanTransition()` |
| `internal/domain/billing.go`, `quota.go` | 9-state Stripe entitlement FSM, 4-rung catalog defaults, minor-unit integer types | `PlanTier`, `EntitlementState`, `CatalogDefaults` |
| `internal/domain/canonical_hash.go` | Deterministic binary command frame serialization for HTTP/gRPC idempotency parity | `HashCanonicalAdmit()` |
| `internal/application/admission.go` | Validates payload bounds (`64 KiB` inline / artifact ref), tenant hold, and command receipts | `AdmitJob()` |
| `internal/application/claim.go` | Recovers `claim_request_id`, queries `RunBudget`, runs DRR selection, allocates `fencing_token` | `ClaimWork()` |
| `internal/application/attempt.go` | Enforces `StartAttempt` preconditions, `Heartbeat` extension, and fenced `CompleteAttempt` | `StartAttempt()`, `Heartbeat()`, `CompleteAttempt()` |
| `internal/application/cancellation.go`, `redrive.go` | Handles `CancelJob` race arbitration and `effect_status='unknown'` redrive gating | `CancelJob()`, `RedriveJob()` |
| `internal/application/gdpr_erasure.go` | Orchestrates synchronous Redis -> MinIO -> PG -> Stripe -> 7yr tax anonymization cascade | `ExecuteOrgErasure()` |
| `internal/billing/stripe_client.go`, `checkout.go`, `portal.go` | `StripeClient` (`2026-10-28.endive`) using `rk_` keys, `automatic_tax`, `txcd_10103001`, `invoices.createPreview` | `CreateSubscriptionCheckout()`, `CreatePortalSession()` |
| `internal/billing/webhook_handler.go`, `dunning_fsm.go` | Raw-body HMAC (`<=300s`), `cadelora.billing_webhook_events` dedupe, monotonic `last_stripe_event_ts`, Day 1/3/5/7 dunning | `HandleStripeWebhook()`, `AdvanceDunning()` |
| `internal/billing/runbudget.go`, `usage_recorder.go` | Pre-dispatch Redis Lua hard-cap (`402`), PG cold-miss hydration, 70/85/95% + 3x spike alerts, zero-charge rules | `ReserveExecutionSlot()`, `RecordAttemptUsage()` |

### 2.3 Auth, Go-Live Ops, Scheduling, Worker & Storage (`internal/auth/`, `internal/ops/`, `internal/store/`)

| File Path | Owning Responsibility | Key Symbols / Contracts |
|---|---|---|
| `internal/auth/password_argon2.go`, `webauthn_passkey.go`, `totp_mfa.go` | Argon2id (`m=65536,t=3,p=2`), browser-bound WebAuthn passkeys, AES-GCM TOTP secrets | `HashPasswordArgon2id()`, `VerifyPasskeyUV()` |
| `internal/auth/oidc_saml_sso.go`, `rbac_policy.go`, `rpc_grants.go` | Zero-`sso.tax` OIDC/SAML (`Team`+), last-admin `FOR UPDATE` serialization, 2m operator RPC grants | `ValidateRPCGrant()`, `SetMemberRole()` |
| `internal/auth/worker_challenge.go`, `disposable_email.go` | Ed25519 challenge-response sessions (`control_epoch` bound) and Sybil disposable domain blocking | `VerifyWorkerSignature()`, `IsDisposableEmail()` |
| `internal/ops/outbox_dispatcher.go`, `postmark_ses_adapter.go`, `mailpit_adapter.go` | NATS JetStream publisher reading `cadelora.outbox_events` and dispatching via `Postmark`/`SES` or `Mailpit` | `PublishOutboxBatch()`, `EmailSender` |
| `internal/ops/breakglass.go`, `status_service.go`, `audit_writer.go` | 15m dual-logged read-only support break-glass (`reason >= 12`), public `GET /status`, append-only audit log | `StartBreakglassSession()`, `ComputeHealthStatus()` |
| `internal/store/postgres/rls_tx.go`, `migrations.go` | Enforces `SET LOCAL app.current_org_id` per transaction (`NOBYPASSRLS`) and verifies migration SHA-256 | `WithOrgTx()`, `VerifyMigrationChecksums()` |
| `internal/store/redis/quota_lua.go`, `revocation_cache.go` | Atomic worker-second/concurrency Lua guards and instant session/API-key/worker-grant revocation | `ReserveSlotScript`, `RevokeOrgTokens()` |

### 2.4 Frontend, Migrations, IaC & Tests (`apps/console/`, `migrations/`, `infra/`, `tests/`)

| File Path | Owning Responsibility | Key Symbols / Contracts |
|---|---|---|
| `apps/console/src/components/StateMatrixBoundary.tsx` | Unified 8-state UI handler (`loading`, `empty`, `partial`, `stale`, `unknown`, `error`, `conflict`, `forbidden`) | `<StateMatrixBoundary />` |
| `apps/console/src/features/billing/*.tsx` | Self-serve 4-rung Checkout, `invoices.createPreview` modal, Customer Portal launcher, usage meter | `<BillingPlansPage />`, `<UsageInvoicesPage />` |
| `apps/console/src/features/settings/*.tsx` | Dual-logged break-glass audit log viewer, OIDC/SAML SSO config, typed-confirm GDPR erasure | `<AuditLogPage />`, `<GdprErasurePage />` |
| `migrations/0001..0008.sql` | Forward-only PG 18 DDL creating 5 roles, `tb` core/billing/ops tables, and `FORCE ROW LEVEL SECURITY` | Immutable SHA-256 tracked migrations |
| `infra/terraform/*.tf`, `infra/kubernetes/*.yaml` | RDS PG 18 Multi-AZ, ElastiCache, S3 private buckets, EKS `restricted` PSS, `NetworkPolicy`, ALB gRPC matcher | Production AWS + K8s manifests |
| `tests/integration/*.go`, `tests/e2e/*.spec.ts` | Automated verification for `D04-G01` through `D04-G15` (all `not_run` until application exists) | Race, fencing, `stripe-mock`, `RunBudget` & Playwright specs |

## 3. Ownership Verification Rules

1. **No Generated Code Edits:** Files under `gen/go/`, `sdk/python/src/cadelora_client/gen/`, and `sdk/typescript/src/gen/` are regenerated strictly from `api/proto/` via `buf generate`.
2. **Single Counting Boundary:** Shared packages (`internal/domain/`, `internal/store/postgres/`) are counted once in SLOC accounting regardless of how many `cmd/` binaries link them.
3. **Standalone Fixture Boundary:** `fixtures/effect-sink/` runs exclusively as a synthetic local verification server on `:19094` and is never bundled into production container images.
