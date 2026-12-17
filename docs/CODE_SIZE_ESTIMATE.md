# Day 04: Cadelora Source-Size Estimate

**Full-scope application planning range: 62,400–104,500 hand-authored SLOC. Upper planning target: 104,500 SLOC.**

Including deployment, IaC, and verification harnesses, plan for **86,400–146,500 SLOC**. These figures are architecture-derived planning estimates; no application source code has been implemented or measured by this blueprint.

Architecture: **Distributed durable execution control plane (Go HTTP + gRPC API, Go Scheduler/Reaper, credential-isolated Go Workers, React 19 SaaS/Operator Console, PG 18 5-role storage, Stripe Billing/Tax/Dunning, QuotaGuard COGS protection, and Go-Live Ops)**.

Source ownership reference: [Repository Tree and File Ownership](chapters/21-repository-tree-and-file-ownership.md). Shared Go packages are counted once; generated Protobuf stubs (`gen/go/`, `sdk/*/gen/`) and `node_modules` are excluded.

## 1. Backend, Core, Billing, SDKs & Protocol Ownership

| Owned Path or Group | Category | Low SLOC | High SLOC | Required Responsibility |
|---|---|---|---|---|
| `cmd/` | backend | 2,000 | 3,400 | `taskbrae-api`, `taskbrae-scheduler`, `taskbrae-worker`, `taskbrae-admin` entrypoints |
| `internal/domain/` | backend | 4,200 | 6,800 | Job/attempt/lease FSMs, billing/dunning FSM, typed IDs, retry policies, domain errors |
| `internal/application/` | backend | 5,800 | 9,400 | Admission, Claim, Attempt, Cancellation, Schedule, Batch, Redrive, GDPR Erasure |
| `internal/billing/` | backend | 3,400 | 5,600 | Stripe `StripeClient` (`2026-10-28.endive`), Checkout/Portal/Tax, webhooks, `QuotaGuard` |
| `internal/store/postgres/` & `migrations/` | database | 6,800 | 11,000 | 5-role `NOBYPASSRLS` SQL queries, `FORCE RLS`, leases, DRR deficits, billing/outbox DDL |
| `internal/auth/` & `internal/ops/` | backend | 3,800 | 6,200 | Argon2id, Passkeys/WebAuthn, TOTP MFA, OIDC/SAML SSO, 15m break-glass, `/status`, Outbox |
| `internal/scheduling/` & `internal/worker/` | backend | 6,800 | 11,000 | DST recurrence, DRR fairness, worker heartbeat loop, panic boundary, effect evidence |
| `internal/transport/http/` & `internal/transport/grpc/` | backend | 4,800 | 8,000 | Equivalent REST (`:8090`), SSE watches, gRPC (`:18090`), operator grants, `ErrorInfo` |
| `pkg/client/`, `sdk/python/`, `sdk/typescript/` | sdk | 5,000 | 8,500 | Hand-authored Go/Python/TS clients, canonical command hashing, retry-safe `int64` |
| `api/proto/` & `api/openapi/` | contracts | 1,800 | 3,200 | `taskbrae.v1` `.proto` contracts and OpenAPI 3.1 schemas (excluding generated code) |
| `experiments/temporal-comparison/` | experiments | 2,000 | 3,900 | Independent functional comparison harness and COGS measurement |

**Backend / Core / Billing / SDK subtotal: 46,400–77,000 SLOC.**

## 2. Frontend Ownership (`apps/console/src/`)

| Frontend Responsibility | Low SLOC | High SLOC | Expected Behavior |
|---|---|---|---|
| Entry, router, auth, ToS/DPA & RBAC providers | 2,000 | 3,400 | Passkey/MFA/SSO onboarding, clickwrap legal gate, tenant/org switcher |
| REST/SSE transport, proration & error clients | 2,800 | 4,600 | Typed DTO clients, `402 QUOTA_HARD_CAP_REACHED`, `UNKNOWN_RECONCILING` polling |
| Product feature screens (`jobs`..`billing`..`status`) | 6,800 | 11,200 | 8-state UI matrices, dead-letter redrive, Stripe Checkout/Portal, `/settings/audit`, `/status` |
| Shared accessible tables, modals & feedback | 3,200 | 5,800 | WCAG 2.1 AA keyboard/focus traps, `Intl` currency/timezone formatting |
| Styles & responsive layout primitives | 1,200 | 2,500 | Responsive layout tokens and non-vendored source styling |

**Frontend subtotal: 16,000–27,500 SLOC.**

## 3. Operating, IaC & Verification Source

| Category | Low SLOC | High SLOC | Scope |
|---|---|---|---|
| Deployment & IaC (`infra/terraform/`, `infra/kubernetes/`, `compose.yaml`) | 8,000 | 14,000 | EKS `restricted` PSS, `NetworkPolicy`, RDS Multi-AZ PG 18, PITR restore, OTel/alerts |
| Verification & fixture harnesses (`tests/`, `fixtures/effect-sink/`) | 16,000 | 28,000 | Lease-fencing races, `stripe-mock` dunning/tax, `QuotaGuard` 402, GDPR purge, Playwright E2E |

## 4. Combined Totals

| Layer | Low Planning SLOC | High Planning SLOC |
|---|---:|---:|
| Backend, Core, Billing, DB & SDKs | 46,400 | 77,000 |
| Frontend (`apps/console/src/`) | 16,000 | 27,500 |
| **Application Source Subtotal** | **62,400** | **104,500** |
| Deployment & IaC Source | 8,000 | 14,000 |
| Verification & Fixture Harnesses | 16,000 | 28,000 |
| **Combined Owned Repository Source** | **86,400** | **146,500** |
