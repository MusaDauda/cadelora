# Cadelora Root Architecture Overview

Cadelora boots 100% standalone with zero cross-day runtime dependencies (`requires_days: []`). All durable state, lease fencing, Stripe billing state machines, `RunBudget` COGS enforcement, transactional email outbox dispatch, and multi-tenant isolation execute inside Cadelora's owned Go control plane, PostgreSQL 18 (`cadelora` schema), Redis 7, NATS JetStream, and MinIO. **Artifact storage and isolated sandboxes/VMs are provider-agnostic layers:** `ArtifactStore` (Archil reference/default, S3-compatible AWS S3/Cloudflare R2/GCS S3 interop/MinIO, local filesystem dev) and `SandboxProvider` (Archil reference/default, Modal, Fly Machines, E2B, Kubernetes/containerd/custom) are selected through a data/config-driven provider registry and routing rules (`cadelora.storage_providers`, `cadelora.sandbox_providers`). Operators/customers can replace Archil or run multiple providers simultaneously (regions, residency, GPU/runtime, primary+fallback, per-customer routing, cost optimization, outage fallback). **Sandboxes are default-on** (`CADELORA_SANDBOXES_ENABLED=true`, legacy alias `ARCHIL_SANDBOXES_ENABLED=true`) as a **metered paid add-on** above included allowance, with clear cost preview, budgets, `RunBudget`, confirmation, and AI/MCP tools. Local boot degrades gracefully when external provider credentials are absent; MinIO/local filesystem remains the default standalone artifact backend.

## 1. Service and infrastructure topology

```mermaid
flowchart LR
  Web["React 19 Console (:5174)"] -->|"Same-Origin REST / SSE"| API["Go API Server (:8090 / gRPC :18090)"]
  SDK["Go / Python / TS SDKs"] -->|"HTTP :8090 or gRPC :18090"| API
  AI["LLM clients: Claude / ChatGPT / Codex / Cursor / Gemini"] -->|"MCP Streamable HTTP /mcp + OAuth 2.1 + AI PATs"| API
  Worker["Trusted Workers (No DB DSN)"] -->|"mTLS / Session Token (gRPC :18090)"| API
  API -->|"cadelora_api & cadelora_billing (NOBYPASSRLS)"| PG[("PostgreSQL 18 (:55004, schema cadelora)")]
  API -->|"RunBudget & Concurrency Counters"| Redis[("Redis 7 (:4379)")]
  API -->|"ArtifactStore (provider-neutral)\nArchil default / S3-compatible / local dev"| Storage[("Storage providers: Archil, AWS S3/R2/GCS/MinIO (:4900), local")]
  API -->|"SandboxProvider (provider-neutral)\nArchil default / Modal / Fly / E2B / K8s"| SandboxP[("Sandbox providers + registry/routing\nprovider secrets cadelora-api/cadelora-admin only")]
  Worker -.->|"job-bound sandbox only:\nshort-lived scoped runtime token"| SandboxP
  Scheduler["Go Scheduler & Reaper"] -->|"cadelora_scheduler (NOBYPASSRLS)"| PG
  Scheduler -->|"Outbox Publish"| NATS["NATS JetStream (:4422)"]
  NATS -->|"Email Adapter"| Mail["Postmark / SES / Mailpit (:4025)"]
  SandboxP -.->|"deny-by-default egress +\ncredential brokering"| ExtAPI["Approved external APIs"]
  Stripe["Stripe API / stripe-mock (:4111)"] -->|"Raw-Body Webhook"| API
  Worker -->|"Outbound Effect Key + Fence"| Sink["Downstream / Effect Sink (:19094)"]
```

## 2. Port allocation map

| Component | Protocol | Port | Authority & Scope |
|---|---|---|---|
| `cadelora-api` (HTTP) | HTTP/1.1, HTTP/2, SSE | `8090` | Job/Batch/Schedule REST API, Stripe Checkout/Portal/Webhooks, `/status`, Break-Glass, remote MCP `/mcp`, `/api/v1/ai/tools/*`, OAuth `/oauth/*` + `/.well-known/*`, in-app assistant `/api/v1/tenants/{tid}/assistant/*` (SSE) (TLS at LB/ingress) |
| `cadelora-api` (gRPC) | gRPC (`cadelora.v1`) | `18090` | Worker control protocol, `JobService`, `WatchService`, `OperationsService.Ready` |
| `apps/console` | Vite / React 19 + TS | `5174` | Operator & customer SaaS UI, 8-state matrices, `/billing`, `/sandboxes` (CD-168..173), Settings provider management/routing (CD-174..177), `/settings/audit` |
| `postgres` | PostgreSQL 18 (`tb`) | `55004` | Authoritative job/attempt/lease/schedule/billing/outbox/audit store with `FORCE RLS` |
| `redis` | Redis 7 | `4379` | Atomic `RunBudget` worker-minute & concurrency counters, session/grant revocation |
| `nats` | NATS JetStream | `4422` (`4822` monitor) | Transactional outbox email delivery, quota/dunning alerts, GDPR erasure fan-out |
| `minio` | S3-Compatible Object Store | `4900` (`4901` console) | Standalone local default storage provider behind `ArtifactStore` for job payloads above inline threshold (`64 KiB`) and bounded artifacts (`10 MiB` default); replaceable by Archil/S3-compatible/local dev via provider registry/routing |
| `archil` (external reference) | HTTPS S3 API + Control Plane REST | `443` | Reference/default storage provider (one disk per org/tenant) and sandbox provider (`disk.exec <=5 min`, persistent Firecracker VM `<=24h`); replaceable or combinable with S3-compatible/Modal/Fly/E2B/Kubernetes/custom; provider secrets only in `cadelora-api`/`cadelora-admin`; Postgres `cadelora.sandboxes`/`cadelora.storage_providers`/`cadelora.sandbox_providers`/`cadelora.usage_events` authoritative; no local-boot dependency |
| `stripe-mock` | Local Stripe Emulator | `4111` | Standalone local Checkout, Portal, Tax, Subscription, and webhook replay testing |
| `mailpit` | Local SMTP / Web UI | `4025` (`4825` UI) | Local transactional email capture for verification, dunning, and 70/85/95% alerts |
| `otel-collector` | OTLP gRPC / HTTP | `4317` / `4318` | Traces, worker-minute metrics, structured logs with PII/secret scrubbers |
| `effect-sink` | HTTP Test Receiver | `19094` | Synthetic downstream receiver validating `fencing_token` monotonicity & idempotency |

## 3. Fenced worker execution and RunBudget sequence

```mermaid
sequenceDiagram
  participant Client as Tenant SDK
  participant API as Go API (:8090/:18090)
  participant Redis as Redis RunBudget
  participant PG as PG 18 (tb schema)
  participant Worker as Trusted Worker
  participant Sink as Downstream Effect Target

  Client->>API: AdmitJob(idempotency_key, business_key, payload)
  API->>PG: INSERT cadelora.jobs + cadelora.job_payloads + cadelora.command_receipts
  PG-->>API: Committed job_id (status=queued)
  API-->>Client: 201 Created (receipt_id, job_id)
  Worker->>API: ClaimWork(pool_id, max_count)
  API->>Redis: Eval RunBudget(org_id, cap_mode, max_concurrency)
  alt Hard Cap Reached or DISPUTE_HOLD
    Redis-->>API: DENY (QUOTA_HARD_CAP_REACHED)
    API-->>Worker: Empty / Tenant Throttled (402 on direct admit)
  else Within Allowance
    Redis-->>API: ALLOW + increment concurrency slot
    API->>PG: Allocate attempt_id + monotonic fencing_token
    PG-->>API: Assignment(job_id, attempt_id, fencing_token, control_epoch)
    API-->>Worker: Assignment
    Worker->>API: StartAttempt(attempt_id, fencing_token)
    API->>PG: Transition attempt -> running (recorded started_at)
    Worker->>Sink: Execute(effect_key, fencing_token)
    Sink-->>Worker: 200 OK (effect_receipt)
    Worker->>API: CompleteAttempt(attempt_id, fencing_token, result)
    API->>PG: Verify fence & update cadelora.usage_events + release slot
  end
```

## 4. Five-role database and build boundary

```mermaid
flowchart TD
  subgraph "Control Plane & Storage Isolation"
    API["cadelora-api (:8090/:18090)"] -->|"cadelora_api (NOBYPASSRLS)"| PG[("PostgreSQL 18 (:55004)")]
    API -->|"cadelora_billing (NOBYPASSRLS)"| PG
    Sched["cadelora-scheduler"] -->|"cadelora_scheduler (NOBYPASSRLS)"| PG
    Audit["Read-Only Ops & Break-Glass"] -->|"cadelora_audit_ro (SELECT only)"| PG
    Mig["Migration Job"] -->|"cadelora_migrator (DDL only)"| PG
  end
  subgraph "Untrusted / Credential-Isolated Execution"
    W["cadelora-worker (Zero DB DSN)"] -->|"gRPC WorkerService Only"| API
  end
```

## 5. Architecture invariants

1. **Zero Worker DB Credentials:** `cadelora-worker` processes never receive PostgreSQL connection strings; all state transitions flow through authenticated `WorkerService` gRPC endpoints.
2. **Pre-Dispatch COGS Enforcement:** `RunBudget` enforces `max_concurrency` and monthly `included_units_month` before dispatching durable worker attempts, protecting against runaway retry storms.
3. **Standalone Bootability:** Every dependency (`PG 18`, `Redis 7`, `NATS`, `MinIO`, `stripe-mock`, `Mailpit`, `effect-sink`) boots via a single local `compose.yaml` with zero external network or cross-day prerequisites. External storage/sandbox providers and MCP/OAuth are edges, never local-boot dependencies: MinIO/local filesystem is the default standalone storage provider; sandboxes are default-on when any healthy allowed sandbox provider is configured, and without provider credentials `/status` reports `sandboxes.providers=not_configured` (compat `archil.sandboxes=not_configured`) and sandbox calls return `503 SANDBOX_BACKEND_NOT_CONFIGURED` while boot and all other features work.
4. **One Tool Contract + AI Edge Isolation:** MCP, REST `/api/v1/ai/tools/*`, Gemini/OpenAI exports, and the in-app assistant **Ask Cadelora** all come from one `internal/tools` registry (with `Audience` routing: external/internal/both); OAuth 2.1/PKCE tokens and `cdlr_ai_` PATs bind `org_id`/`tenant_id` at consent (never tool arguments), every tool runs under `WithOrgTx` + `FORCE RLS`, and destructive/costly tools require server-rendered confirmation tokens (costly sandbox starts return a server-computed cost estimate before confirmation). Ask Cadelora uses the console session (not OAuth/PATs), its own conversation/session store and log/doc retrieval, and never exposes secrets or hidden fields.
5. **Provider-Neutral Artifact Custody and Default-On Sandboxes:** Artifacts stay `<=10 MiB` with SHA-256 verification before `ready`; downloads stream through `cadelora-api` with no raw bucket URLs; `ArtifactStore` implementations (Archil reference/default, S3-compatible AWS/R2/GCS/MinIO, local dev) record `provider_id`/`region` per artifact/blob and never replace PostgreSQL/Redis/NATS authority. Provider secrets live only in `cadelora-api`/`cadelora-admin` (vault/KMS refs); provider registry/routing supports replacement and simultaneous multi-provider use with no silent cross-region data movement. Sandboxes are default-on for workspaces (`CADELORA_SANDBOXES_ENABLED=true`, legacy `ARCHIL_SANDBOXES_ENABLED`) and run on any allowed `SandboxProvider` (Archil reference/default, Modal, Fly, E2B, Kubernetes/custom) but are metered as a paid add-on above included allowance: Postgres (`cadelora.sandboxes`, `cadelora.sandbox_policies`, `cadelora.sandbox_providers`, `cadelora.usage_events`) is authoritative, `RunBudget` + workspace/org budgets + concurrency caps block before billable compute, egress is deny-by-default with credential brokering, secrets never enter the guest, and workers receive only short-lived scoped runtime tokens for job-bound sandboxes.
6. **Proof Surfaces:** Effect Ledger, Fair-Share Control Room, Trusted Tenant Portal, Cost Firewall, Schedule Proof, Replay Lab, Batch Ledger, Agent-Safe Operator Access, Control Epoch Quarantine, Truthful State/Freshness, Compliance Evidence, the in-app AI assistant **Ask Cadelora**, and default-on metered **Archil Sandboxes / provider-agnostic storage & sandbox layer** (screens CD-168..177) productize existing primitives (`effect_key`, `fencing_token`, `tenant_dispatch_deficits`, RLS, `RunBudget`, `internal/tools`, audit); read/resolve/export, sandbox pause/stop/delete, and safety controls remain Never-Paywall. Standalone Approval Gates (#5) are optional/not committed; safe confirmation before destructive/costly actions remains baseline behavior.

## 6. LLM / MCP Integration Edge

- **Endpoint & auth:** stateless remote MCP at `POST https://mcp.cadelora.dev/mcp` (Streamable HTTP, `2026-07-28` target + `2025-11-25` compatibility; optional `/mcp/{tenantSlug}`) mounted on `cadelora-api`/`cadelora-api` `:8090`; REST `/api/v1/ai/tools/*` + OpenAPI 3.1/Gemini exports; OAuth AS `/oauth/*` + `/.well-known/*` (PKCE S256, CIMD first, DCR fallback, audience-bound 15m JWTs, rotating refresh) and scoped `cdlr_ai_` PATs. Tenant is chosen at consent; scopes are clamped by role ceiling and workspace policy (`read_only|standard|strict|trusted`).
- **12 core MVP tools + sandbox group:** `list_queues`, `list_tasks`, `run_task`, `get_run`, `wait_for_run` (`<=25s` long-poll), `list_runs`, `cancel_run`, `replay_run`, `preview_schedule`, `create_schedule`, `run_batch`, `get_usage`, plus default-on metered sandbox tools `list_sandboxes`, `create_sandbox`, `run_in_sandbox`, `get_sandbox`, `pause_sandbox`, `resume_sandbox`, `stop_sandbox`, `delete_sandbox`, `upload_sandbox_file`, `list_sandbox_files` (scopes `sandbox:read|write|run`; costly/destructive confirmation; optional `provider`/`profile` defaulting to routing policy, results/estimates return resolved provider/profile, admin allowed-provider policy applies). Mutations support `dry_run`, `cadelora.command_receipts` idempotency, canonical-args confirmation tokens, `RunBudget`, and `ai_agent` audit; tenant data is framed `_untrusted`; no billing/erasure/secret/admin tools are exposed. External clients ChatGPT/Claude/Codex/Cursor/Gemini can invoke sandbox tools once granted scopes. v2 adds MCP Tasks/progress/resources, sandbox file download/streaming/fork, and A2A v3. See [Chapter 76](chapters/76-llm-mcp-integration.md).
- **In-app assistant ("Ask Cadelora"):** tool-using investigation assistant over the same Tool Registry (`audience: internal|both`) with console-session auth, its own session store (`cadelora.assistant_*`), `cadelora.attempt_logs` + `cadelora.doc_chunks` retrieval, bounded prompt/tool loop (<=3 rounds / <=12 tool calls / 45s), model-agnostic server-side gateway (`cadelora.ai_provider_configs`, `mock` provider for standalone boot), SSE streaming, citation-validated evidence answers, and gated actions (`cancel_run`, `replay_run`, `create_schedule`) plus governed sandbox tools (`create_sandbox`, `run_in_sandbox`, etc.) that require UI confirmation + cost preview + step-up where configured. See [Chapter 79](chapters/79-in-app-ai-assistant.md).

## 7. Provider-Agnostic Artifact Storage and Default-On Metered Sandboxes (Archil Reference/Default)

- **Placement (storage — provider-neutral):** P0 backend behind `internal/artifacts` with `ArtifactStore` (`Put/Get/Range/List/Stat/Delete/SignShareURL/Copy/Health`). Implementations: **Archil** (reference/default, S3 API, one disk per org/tenant), **S3-compatible** (AWS S3, Cloudflare R2, GCS S3 interop, MinIO), **local filesystem** dev. Provider registry/routing (`cadelora.storage_providers`, `cadelora.storage_routing_rules`) replaces `CADELORA_ARTIFACT_BACKEND` as the sole switch; legacy var remains a bootstrap/compat alias. DB records `provider_id`/`region` per artifact and per physical blob (`cadelora.artifacts`, `cadelora.artifact_blobs`); keys remain `artifacts/{org_id}/{artifact_id}`; SHA-256, `10 MiB` cap, 15-minute staging GC, retention, and GDPR erasure cascade preserved across all providers.
- **Placement (sandboxes — committed, default-on, provider-neutral):** `CADELORA_SANDBOXES_ENABLED=true` (legacy alias `ARCHIL_SANDBOXES_ENABLED=true`) by default for every workspace, routed through `SandboxProvider` (`Create/Exec/Pause/Resume/Stop/Delete/Upload/Download/GetUsage/Cost/Health/Capabilities`) with **Archil reference/default** plus architecture-level **Modal, Fly Machines, E2B, Kubernetes/containerd/custom**. Short-lived `Exec`/`disk.exec` (`<=5 min`) and persistent VMs/sandboxes (`<=24h`, pause/resume/stop/delete where supported, default 30 min idle auto-pause). Profiles (runtime/size/duration/GPU) resolve to providers by policy/capability (`cadelora.sandbox_providers`, `cadelora.sandbox_profiles`, `cadelora.sandbox_routing_rules`). Postgres `cadelora.sandboxes`/`cadelora.sandbox_policies`/`cadelora.sandbox_commands`/`cadelora.sandbox_files` are authoritative; providers run compute only. Workspace admins can disable/restrict and set allowed providers via Settings (CD-173/176); plans clamp size/concurrency/allowance.
- **Routing & multi-provider:** per org/customer/region/file type/class/plan/profile; primary + ordered fallbacks; simultaneous multi-provider use (e.g. EU→Archil EU, US→S3 US; short commands→Archil, long/GPU→Modal); cost-aware and residency-aware; explicit pinning vs automatic; **no silent cross-region data movement**. Provider registry supports encrypted secret refs, health checks, capability matrix, migration/backfill (dual-write/copy/verify/switch/rollback), outage/failover semantics, and lock-in avoidance. See [Chapter 77](chapters/77-archil-artifact-storage.md) §3–§4, §9.
- **Pricing/metering (paid add-on above included allowance, normalized across providers):** meter `sandbox_vcpu_seconds`, `sandbox_gib_seconds`, `sandbox_exec_calls`, `sandbox_storage_gib_seconds`, `sandbox_egress_bytes` into `cadelora.usage_events` and Stripe metered SKU `sandbox_usage_addon`; record provider cost vs billed add-on price (`provider_cost_micros`, `cost_minor`, `margin_minor`) for margin/audit. Add-on rates: `$0.14/vCPU-hr + $0.05/GiB-hr` (`$0.24/hr` for 1 vCPU/2 GiB), `$0.25/1,000` exec calls, `$0.50/GiB-mo` storage, `$0.15/GB` egress (Archil Developer/Team reference COGS). Included monthly allowance: Free 30 min + 250 calls hard-stopped; Pro 2 hr + 2,500 calls; Team 10 hr + 25,000 calls; Enterprise custom. Every start/run/resume returns a server-computed cost preview with resolved provider/profile; `RunBudget` + workspace/org budget + concurrency caps block before billable compute; mid-run budget hit auto-pauses/stops; 70/85/95% alerts; stop/pause/delete Never-Paywall.
- **Custody & isolation:** All provider secrets (Archil or other) live only in `cadelora-api`/`cadelora-admin` via vault/KMS refs; per-resource credentials are TTL-bound; `cadelora-worker` keeps zero DB credentials and gets only short-lived scoped runtime tokens/mounts for job-bound sandboxes. Downloads/share links always authorize through `cadelora-api` (no raw bucket URLs). Sandboxes mount only their own org/tenant workspace/scratch volume; provider isolation prevents reaching other sandboxes/private networks/cloud metadata; egress deny-by-default + allowlist; secrets brokered outside the guest, never in env/files/output; `delete_sandbox` always confirms and removes the root disk; GDPR erasure enumerates and verifies deletion across all providers. Optional P1 workspaces/branches remain opt-in. See [Chapter 77](chapters/77-archil-artifact-storage.md).

## 8. Signature Product Surfaces and Governance Extensions

- **Effect Ledger & Certainty Inbox:** proof-chain inbox over `effect_key`/`fencing_token`/`effect_status`/`effect_evidence` + `ResolveUnknownEffect` (`expected_job_version`, `external_receipt_ref`, reason `>=12`) with confirm-applied-without-reexecution, confirm-absent-replay, certificate export, and `effect.unknown|resolved` webhooks. Read/resolve/JSON export are Never-Paywall.
- **Fair-Share Control Room:** persisted `cadelora.tenant_dispatch_deficits` DRR weights/deficits + `RunBudget` interlock, per-tenant p95 wait, `Why this order?` decisions, same-math what-if simulator, guaranteed `min_slots`, and fair-share reports.
- **Trusted Tenant Portal:** share links first, then an RLS-scoped read-only portal (`cadelora.portal_sessions`/`cadelora.share_links`) with one-time TTL tokens, deny-by-default field-visibility matrix, server-side redaction, audit, and white-label Enterprise controls.
- **Secondary bets:** Cost Firewall & Tenant P&L (scoped `cadelora.spend_policies` over RunBudget, usage-ledger zero-charge explainability, forecast/chargeback). Standalone fence-bound Approvals (#5) are optional/not committed; safe confirmations before destructive actions remain baseline on every surface.
- **Selected scope:** differentiators #1, #2, #3, #4, #6, #7, #8, #9, #10, #11, #12, plus #13 **In-App AI Assistant ("Ask Cadelora")** ([Chapter 79](chapters/79-in-app-ai-assistant.md)) and #14 **Archil Sandboxes (default-on metered capability, provider-agnostic storage/sandbox layer with Archil reference/default)** ([Chapter 77](chapters/77-archil-artifact-storage.md), screens CD-168..177 incl. provider management/routing CD-174..177). See [Chapter 78](chapters/78-unique-differentiators.md) for the selected-scope contract, proof surfaces, API/DDL sketches, packaging, and acceptance gates.

