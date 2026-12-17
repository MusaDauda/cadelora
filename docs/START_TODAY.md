# Start Today — Cadelora Standalone Bootstrap & Blueprint Verification

All commands below specify their exact working directory, prerequisites, and whether they run **now** (blueprint validation) or **after implementation** (running the Go/React/PG application). Never replace `<REPO_ROOT>` with user-specific home directories.

## 1. Validate this blueprint right now (read-only)

Run from `<REPO_ROOT>` (`C:\Users\Musa\Documents\07 - Projects\github-legend` on Windows, or your cloned repository root) to verify chapter integrity, multi-language fenced syntax, anchors, conservative Mermaid diagrams, and `gate.json` v2 parity without mutating tracked files:

```bash
# Run now from <REPO_ROOT>
python Implementation/tools/assemble.py --day 4 --check --require-final
python Implementation/tools/gate_status.py --day 4
python Implementation/tools/test_tools.py -v
```

To regenerate `README.md` and `validation-report.json` after editing any chapter under `Implementation/Day-04-Cadelora/chapters/`:

```bash
# Run now from <REPO_ROOT> when updating blueprint chapters
python Implementation/tools/assemble.py --day 4 --write-report
```

## 2. Ordered application implementation sequence (after blueprint review)

Follow the dependency-ordered vertical slices in [Work Packages](chapters/72-ordered-implementation-work-packages.md) and [Local Compose Setup](chapters/73-local-compose-stripe-mock-and-mailpit-setup.md):

1. **Initialize Go workspace & toolchain locks** (`WP-01`, [Chapter 70](chapters/70-toolchain-locking-and-repo-bootstrap.md)):
   - Pin `go 1.24`, `buf` v2, `protoc-gen-go`, `protoc-gen-go-grpc`, Python `uv.lock`, and React 19 `package-lock.json`.
2. **Boot standalone local dependencies** (`WP-02`, [Chapter 73](chapters/73-local-compose-stripe-mock-and-mailpit-setup.md)):
   - Start PostgreSQL 18 (`55004`), Redis 7 (`4379`), NATS JetStream (`4422`), MinIO (`4900`), `stripe-mock` (`4111`), `Mailpit` (`4025`/`4825`), and OTel (`4317`) using `infra/compose.yaml`.
3. **Apply PostgreSQL 18 schema & 5-role RLS isolation** (`WP-03`, [Chapters 30–35](chapters/30-core-job-attempt-and-payload-ddl.md)):
   - Execute migrations as `cadelora_migrator`; verify `cadelora_api`, `cadelora_scheduler`, `cadelora_billing`, and `cadelora_audit_ro` all enforce `NOBYPASSRLS` and `FORCE ROW LEVEL SECURITY`.
4. **Implement domain core, lease fencing & RunBudget** (`WP-04`, [Chapters 40–42](chapters/40-atomic-admission-claim-and-capacity-algorithms.md)):
   - Build atomic `AdmitJob`, `ClaimWork` (DRR fairness), `StartAttempt`, `Heartbeat`, `CompleteAttempt`, reaper loops, and Redis+PG `RunBudget` middleware (`402 QUOTA_HARD_CAP_REACHED`).
5. **Implement Stripe Checkout, Tax, Portal & Dunning FSM** (`WP-05`, [Chapter 44](chapters/44-stripe-checkout-portal-tax-and-webhook-runtime.md)):
   - Wire `StripeClient` (`2026-10-28.endive`) using Restricted API Keys (`rk_`), raw-body `Stripe-Signature` verification, monotonic `last_stripe_event_ts`, and 7-day `PAST_DUE_GRACE` dunning via `cadelora.outbox_events`.
6. **Build gRPC/HTTP parity, Go-Live Ops & React 19 Console** (`WP-06`–`WP-09`, [Chapters 50, 60–65](chapters/50-console-workspace-and-8-state-ui-matrix.md)):
   - Expose REST `:8090`, gRPC `:18090`, public `GET /status`, 15m dual-logged break-glass, GDPR erasure cascade, and the 8-state operator/billing console (`:5174`).
7. **Run local standalone & env-gated acceptance suites** (`WP-10`, [Chapters 90–91](chapters/90-acceptance-gate-matrices.md)):
   - Record synthetic test evidence for `D04-G01` through `D04-G15` under `evidence/day-04/`.

Capability slices after the core workspaces pass (external edges; never required for local boot): remote MCP/OAuth tool edge ([Chapter 76](chapters/76-llm-mcp-integration.md)), **provider-agnostic artifact storage** (`ArtifactStore`: Archil reference/default, S3-compatible AWS/R2/GCS/MinIO, local filesystem dev; provider registry/routing replaces `CADELORA_ARTIFACT_BACKEND` as the only switch) and **default-on metered sandboxes** (`SandboxProvider`: Archil reference/default + Modal/Fly/E2B/Kubernetes/custom; `CADELORA_SANDBOXES_ENABLED=true`, legacy `ARCHIL_SANDBOXES_ENABLED=true`; paid add-on above included allowance, cost preview, `RunBudget`, AI/MCP + Ask Cadelora tools with optional provider/profile; local boot degrades gracefully when provider credentials are absent) ([Chapter 77](chapters/77-archil-artifact-storage.md)), selected differentiator proof surfaces including provider-agnostic storage/sandboxes CD-168..177 ([Chapter 78](chapters/78-unique-differentiators.md)), and the in-app AI assistant **Ask Cadelora** sharing the Tool Registry with a `mock` provider for offline local boot ([Chapter 79](chapters/79-in-app-ai-assistant.md)).

## 3. Target application bootstrap commands (after implementation)

Run from the future standalone `<CADELORA_REPO_ROOT>` after implementing the application binaries:

```bash
# Run after application implementation from <CADELORA_REPO_ROOT>
cp .env.example .env
docker compose -f infra/compose.yaml up -d postgres redis nats minio stripe-mock mailpit
go run ./cmd/cadelora-admin migrate up
go run ./cmd/cadelora-api &
go run ./cmd/cadelora-scheduler &
go run ./cmd/cadelora-worker --pool default --concurrency 4 &
npm --prefix apps/console run dev -- --port 5174
```

## 4. Reading map by engineering discipline

| Role / Focus | Primary Chapters |
|---|---|
| Product, Pricing, COGS & Never-Paywall | [Chapter 00](chapters/00-product-contract-and-commercial-pricing.md), [Chapter 80](chapters/80-benchmarks-cogs-and-capacity-envelope.md) |
| State Machines & Distributed Algorithms | [Chapters 10–11](chapters/10-job-attempt-lease-and-billing-state-machines.md), [Chapters 40–45](chapters/40-atomic-admission-claim-and-capacity-algorithms.md) |
| PG 18 DDL, 5 Roles, Auth & Billing Tables | [Chapters 30–36](chapters/30-core-job-attempt-and-payload-ddl.md) |
| HTTP, gRPC/Protobuf & Multi-Language SDKs | [Chapters 60–65](chapters/60-http-foundation-and-job-admission-api.md) |
| Production IaC, PITR, OTel & 3-Line Runbooks | [Chapters 81–85](chapters/81-aws-terraform-and-eks-pss-deployment.md) |
| Acceptance Matrices & Verbatim Observations | [Chapters 90–91](chapters/90-acceptance-gate-matrices.md) |
| LLM / MCP Integration, OAuth 2.1 & AI Safety | [Chapter 76](chapters/76-llm-mcp-integration.md), [Chapter 85](chapters/85-security-hardening-and-threat-model.md) |
| Archil Artifact Storage & Default-On Metered Sandboxes, Selected Differentiators & Ask Cadelora | [Chapter 77](chapters/77-archil-artifact-storage.md), [Chapter 78](chapters/78-unique-differentiators.md), [Chapter 79](chapters/79-in-app-ai-assistant.md) |
