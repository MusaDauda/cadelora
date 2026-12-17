# Ordered Implementation Work Packages (`WP-01` to `WP-10`)

Implement Cadelora strictly in dependency-ordered vertical slices. Each work package produces a buildable, independently testable slice rather than leaving stubbed interfaces or unverified SQL migrations.

## 1. Work Package Dependency Graph

| WP | Scope & Primary Owned Paths | Dependencies | Gate Alignment |
|---|---|---|---|
| **WP-01** | Repo bootstrap, `go.mod`, `buf.gen.yaml`, `.proto` generation, OpenAPI 3.1, lint/CI config | None | `D04-G01` |
| **WP-02** | Standalone `infra/compose.yaml` (PG 18, Redis 7, NATS, MinIO, `stripe-mock`, `Mailpit`, OTel, effect sink) | `WP-01` | `D04-G01` |
| **WP-03** | PG 18 migrations `0001..0008`, 5 non-superuser `NOBYPASSRLS` roles, `FORCE RLS`, checksum verifier | `WP-02` | `D04-G02`, `D04-G03` |
| **WP-04** | Auth & RBAC (Argon2id, Passkeys, TOTP, OIDC/SAML, clickwrap ToS/DPA, last-admin lock, worker Ed25519 possession) | `WP-03` | `D04-G04`, `D04-G05` |
| **WP-05** | Core execution engine (`AdmitJob`, `ClaimWork` DRR, `StartAttempt`, `Heartbeat`, `CompleteAttempt`, reaper, effect sink `:19094`) | `WP-04` | `D04-G06`, `D04-G07`, `D04-G08` |
| **WP-06** | `QuotaGuard` (`P0-C3`) Redis Lua + PG `usage_events`/`usage_rollups`, `402` hard cap, 70/85/95% + 3x spike alerts, Sybil guard | `WP-05` | `D04-G09` |
| **WP-07** | Sovereign Stripe runtime (`StripeClient` `2026-10-28.endive`, Checkout, Portal, Tax, `createPreview`, raw-body webhooks, 9-state Dunning FSM) | `WP-06` | `D04-G10` |
| **WP-08** | Schedules (DST UTC), Batches (10k + resumable cancel), MinIO Artifacts (`10 MiB`), gRPC `:18090` + Go/Python/TS SDKs | `WP-05` | `D04-G11`, `D04-G12` |
| **WP-09** | Go-Live Ops (Outbox->JetStream->Mailpit/SES, 15m dual-logged break-glass, `/status`, 4-store GDPR erasure) + React 19 Console (`:5174`) | `WP-07`, `WP-08` | `D04-G09`, `D04-G10` |
| **WP-10** | Cloud IaC (`Terraform`, EKS PSS `restricted`, `NetworkPolicy`, ALB readiness), WAL PITR restore drill, Temporal comparison harness | `WP-09` | `D04-G13`, `D04-G14`, `D04-G15` |

## 2. Detailed Slice Acceptance Deliverables

### `WP-01` & `WP-02` (Contracts & Standalone Local Stack)
- **Files:** `go.mod`, `buf.yaml`, `buf.gen.yaml`, `api/proto/taskbrae/v1/*.proto`, `infra/compose.yaml`, `.env.example`, `Makefile`.
- **Exit Check:** `buf lint && buf generate`, `docker compose -f infra/compose.yaml up -d --wait` reaches healthy PG 18 (`55004`), Redis 7 (`4379`), NATS (`4422`), MinIO (`4900`), `stripe-mock` (`4111`), and `Mailpit` (`4025`/`4825`).

### `WP-03` & `WP-04` (5-Role PG 18 Isolation & Sovereign Auth)
- **Files:** `migrations/0001..0008.sql`, `internal/store/postgres/rls_tx.go`, `internal/store/postgres/migrations.go`, `internal/auth/*.go`.
- **Exit Check:** `taskbrae-admin migrate up` as `tb_migrator`; negative SQL tests confirm `tb_api`/`tb_billing`/`tb_scheduler`/`tb_audit_ro` have `NOBYPASSRLS` and return `0` rows without `SET LOCAL app.current_org_id`; concurrent last-owner demotion returns `409 LAST_ADMIN_REQUIRED`; restarted worker creates new `instance_id` via Ed25519 challenge.

### `WP-05` (Fenced Execution, DRR Fairness & Reaper)
- **Files:** `internal/application/{admission,claim,attempt,cancellation,redrive}.go`, `internal/scheduling/drr_fairness.go`, `fixtures/effect-sink/main.go`.
- **Exit Check:** `go test -race ./tests/integration/...` passes concurrent admission idempotency, `claim_request_id` recovery, `409 STALE_FENCING_TOKEN` against `:19094`, `non_idempotent_block_unknown`, cancellation race, and DRR 50k-backlog non-starvation.

### `WP-06` & `WP-07` (`QuotaGuard` `P0-C3` & Sovereign Stripe Runtime)
- **Files:** `internal/billing/{quotaguard,usage_recorder,stripe_client,checkout,portal,webhook_handler,dunning_fsm,reconciler}.go`, `internal/store/redis/quota_lua.go`.
- **Exit Check:** Free tier hits `402 QUOTA_HARD_CAP_REACHED` at `150,000` worker-seconds while `CancelJob` and exports remain `200 OK`; system errors record `billable_units = 0`; 70/85/95% + 3x spike + Day 1/3/5/7 dunning emails land in `Mailpit`; out-of-order webhooks log `IGNORED_STALE`.

### `WP-08` & `WP-09` (Schedules, Batches, gRPC/SDKs, Go-Live Ops & Console)
- **Files:** `internal/scheduling/calendar_cron.go`, `internal/artifacts/minio_store.go`, `internal/transport/grpc/*.go`, `pkg/client/`, `sdk/python/`, `sdk/typescript/`, `internal/ops/*.go`, `apps/console/src/`.
- **Exit Check:** HTTP/gRPC `canonical_cmd_sha256` parity matches; TypeScript preserves `int64 > Number.MAX_SAFE_INTEGER`; 15m break-glass blocks writes with `403` and logs to `/settings/audit`; GDPR erasure purges Redis/MinIO/PG while keeping 7yr anonymized tax ref; Playwright passes 8-state & WCAG checks.

### `WP-10` (Cloud IaC, PITR Drill & Temporal Comparison)
- **Files:** `infra/terraform/*.tf`, `infra/kubernetes/*.yaml`, `experiments/temporal-comparison/*.go`.
- **Exit Check:** `terraform validate`, `kubectl apply --dry-run=server` against PSS `restricted` namespace, populated WAL PITR restore + `control_epoch` rotation, and Temporal functional comparison tables recorded cleanly.

## 3. CI Pipeline Definition (`.github/workflows/ci-go-proto.yml`)

```yaml
name: taskbrae-ci
on:
  pull_request:
  push:
    branches: [main]
jobs:
  go-proto-and-integration:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-go@v5
        with:
          go-version: "1.24.0"
      - name: Verify Protobuf & Go Generation
        run: |
          buf lint api/proto
          buf generate api/proto
          git diff --exit-code gen/go sdk/
      - name: Run Unit & Race Tests
        run: go test -race ./internal/... ./pkg/...
```

## 4. Production Multi-Stage Dockerfiles & Caddy Same-Origin Routing (`infra/docker/` & `infra/Caddyfile`)
Each Cadelora binary (`taskbrae-api`, `taskbrae-scheduler`, `taskbrae-worker`, `taskbrae-admin`) compiles into a static, non-root `gcr.io/distroless/static-debian12:nonroot` container (`uid=65532`) so Kubernetes `PodSecurityStandards: restricted` admission succeeds with zero shell or root escalation vectors:
```dockerfile
# File: infra/docker/Dockerfile.backend
# Multi-stage build for taskbrae-api, taskbrae-scheduler, taskbrae-worker, and taskbrae-admin
FROM golang:1.24.0-bookworm AS builder
WORKDIR /src

COPY go.mod go.sum ./
RUN go mod download && go mod verify

COPY api/ ./api/
COPY cmd/ ./cmd/
COPY gen/ ./gen/
COPY internal/ ./internal/
COPY pkg/ ./pkg/
COPY migrations/ ./migrations/

ENV CGO_ENABLED=0 GOOS=linux GOARCH=amd64
RUN go build -trimpath -ldflags="-s -w" -o /out/taskbrae-api ./cmd/taskbrae-api && \
    go build -trimpath -ldflags="-s -w" -o /out/taskbrae-scheduler ./cmd/taskbrae-scheduler && \
    go build -trimpath -ldflags="-s -w" -o /out/taskbrae-worker ./cmd/taskbrae-worker && \
    go build -trimpath -ldflags="-s -w" -o /out/taskbrae-admin ./cmd/taskbrae-admin

FROM gcr.io/distroless/static-debian12:nonroot AS runtime-api
WORKDIR /app
COPY --from=builder /out/taskbrae-api /app/taskbrae-api
COPY --from=builder /src/migrations /app/migrations
USER 65532:65532
EXPOSE 8090 18090
ENTRYPOINT ["/app/taskbrae-api"]

FROM gcr.io/distroless/static-debian12:nonroot AS runtime-scheduler
WORKDIR /app
COPY --from=builder /out/taskbrae-scheduler /app/taskbrae-scheduler
USER 65532:65532
ENTRYPOINT ["/app/taskbrae-scheduler"]

FROM gcr.io/distroless/static-debian12:nonroot AS runtime-worker
WORKDIR /app
COPY --from=builder /out/taskbrae-worker /app/taskbrae-worker
USER 65532:65532
ENTRYPOINT ["/app/taskbrae-worker"]
```
```json
{
  "name": "@taskbrae/console",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite --host 127.0.0.1 --port 5174",
    "build": "tsc -b && vite build",
    "test:unit": "vitest run",
    "test:e2e": "playwright test"
  },
  "dependencies": {
    "react": "19.0.0",
    "react-dom": "19.0.0"
  },
  "devDependencies": {
    "@playwright/test": "1.49.0",
    "@types/react": "19.0.1",
    "@types/react-dom": "19.0.1",
    "typescript": "5.7.2",
    "vite": "6.0.3",
    "vitest": "2.1.8"
  }
}
```
```yaml
# File: .github/workflows/ci-full-matrix.yml
name: taskbrae-full-verification
on:
  pull_request:
  push:
    branches: [main]
jobs:
  verify-migrations-rls-and-billing:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-go@v5
        with:
          go-version: "1.24.0"
      - uses: actions/setup-node@v4
        with:
          node-version: "22.11.0"
      - name: Boot Standalone Infrastructure Compose
        run: |
          docker compose -f infra/compose.yaml up -d --wait
      - name: Apply PG 18 Five-Role Migrations & Verify Checksums
        run: |
          go run ./cmd/taskbrae-admin migrate up
          go run ./cmd/taskbrae-admin migrate verify
      - name: Run Integration Gates (D04-G01..D04-G12)
        run: |
          go test -v -race -count=1 ./tests/integration/...
      - name: Run TypeScript Console & SDK Precision Tests
        run: |
          cd apps/console && npm ci && npm run test:unit
```
