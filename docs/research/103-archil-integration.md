# Archil Integration Research for Cadelora

**Research date:** December 2026 (Archil docs current through the December 2026 changelog)
**Scope:** What Archil actually is (verified from archil.com and docs.archil.com), how it fits Cadelora's Go/PostgreSQL 18/Redis 7/NATS/MinIO stack, and a concrete, phased integration + MVP proof-of-concept plan.
**Account assumption:** The user states they have an Archil **"Pro"** plan. Note: Archil's public pricing page, billing docs, and API as of this research list **Free / Developer ($10/mo minimum) / Team ($500/mo minimum) / Enterprise (custom)** — there is no plan named "Pro" anywhere in pricing, docs, changelog, or API reference. Verify the actual plan/limits first via `GET /api/billing/subscription` (see §8). All metered rates are identical on Developer and Team, so the cost model below holds regardless of which paid tier the console shows.

---

## Decision update (2026-12-17)

**Both Archil uses are now committed.** This section supersedes the earlier "P2 / opt-in" framing in §1, §8, §9, §10, and §13.

1. **Committed use #1 — artifact storage backend (P0):** unchanged. One Archil disk per org/tenant behind `internal/artifacts`, selected by `CADELORA_ARTIFACT_BACKEND=minio|s3|archil` (MinIO default for standalone boot); SHA-256, 10 MiB cap, staging GC, retention, GDPR erasure cascade, and no-raw-URL invariant preserved. Postgres remains authoritative.
2. **Committed use #2 — isolated sandboxes/VMs, default-on metered paid add-on:** sandboxes are **enabled by default for every workspace**, not feature-flagged off and not strictly opt-in P2. Config default is `ARCHIL_SANDBOXES_ENABLED=true`; any workspace can create/run an isolated VM when needed — short-lived `disk.exec` (`<=5 min`) or persistent Firecracker VM (`<=24h`, pause/resume/stop/delete, default 30 min idle auto-pause). Workspace admins can restrict/disable via `cadelora.sandbox_policies` (Settings → Sandbox policy, CD-173); plans clamp size/concurrency/allowance. **Default-on does NOT mean unlimited free usage.** Local boot still works without Archil credentials: `/status` reports `archil.sandboxes=not_configured` and sandbox calls return `503 SANDBOX_BACKEND_NOT_CONFIGURED`.
3. **Pricing/metering (Developer plan rates; verify actual Archil plan via `GET /api/billing/subscription`):** Archil Developer is a `$10/mo` minimum (usage counts toward minimum; Team `$500/mo` minimum; no published "Pro" tier). Archil COGS: `$0.05/1,000` `disk.exec` calls, `$0.055/vCPU-hr` + `$0.020/GiB-hr` sandbox compute (`$0.095/hr` at 1 vCPU/2 GiB), `$0.20/GiB-mo` active + `$0.025/GB-mo` archive storage, `$0.07/GB` egress. **Cadelora add-on customer rates (~2.5x COGS):** `$0.14/vCPU-hr + $0.05/GiB-hr` (`$0.24/hr` default 1 vCPU/2 GiB; `$0.48/hr` 2 vCPU/4 GiB), `$0.25/1,000` `disk.exec` calls, `$0.50/GiB-mo` sandbox/workspace storage, `$0.15/GB` egress. **Included monthly allowances:** Free `30 min` default-size + `250` exec calls, **hard-stopped** (no paid overage); Pro `2 hr` + `2,500` calls; Team `10 hr` + `25,000` calls; Enterprise custom. Overage bills as Stripe metered add-on SKU `sandbox_usage_addon`. Every start/run/resume returns a **server-computed cost preview** (rate breakdown, max cost, allowance/budget remaining, auto-pause/auto-stop) before confirmation; `RunBudget` + workspace/org budgets + concurrency caps block before billable compute; mid-run budget hit auto-pauses/stops; 70/85/95% + anomaly alerts; stop/pause/delete and usage visibility are Never-Paywall.
4. **AI/MCP tool access:** external clients (ChatGPT, Claude, Codex, Cursor, Gemini, custom agents via MCP/REST) can invoke sandbox tools once granted scopes at OAuth consent/PAT creation; the in-app assistant **Ask Cadelora** uses the same registry with console-session auth. Tools: `list_sandboxes`, `create_sandbox`, `run_in_sandbox`, `get_sandbox`, `pause_sandbox`, `resume_sandbox`, `stop_sandbox`, `delete_sandbox`, `upload_sandbox_file`, `list_sandbox_files` (v2 adds download/streaming/fork). Scopes: `sandbox:read`, `sandbox:write`, `sandbox:run`. Risk classes: `costly` for `create_sandbox`/`run_in_sandbox`/`resume_sandbox`, `destructive` for `delete_sandbox` (always confirmed), `additive` for pause/stop/upload. Policy modes `read_only|standard|strict|trusted` (default `standard`): costly tools require cost-preview confirmation in `standard`/`strict`; `trusted` auto-executes only when estimate `<= auto_approve_max_cost_minor` and within budget; `dry_run` previews only. Per-token/per-org rate limits, concurrency caps, `RunBudget`, audit (`ai.tool.*` + `sandbox.*`, estimate vs actual cost, no output/secrets).
5. **Security/isolation:** Firecracker microVM per sandbox; one org/tenant per sandbox; only own workspace/scratch disk mounted; egress deny-by-default + allowlist; credential brokering (`transform.headers`) and `forward_url` gateway, secrets never in env/files/output; `ARCHIL_API_KEY` only in `cadelora-api`/`cadelora-admin`; `cadelora-worker` gets only short-lived scoped runtime tokens/mounts for job-bound sandboxes; Postgres (`cadelora.sandboxes`, `cadelora.sandbox_policies`, `cadelora.sandbox_commands`, `cadelora.sandbox_files`, `cadelora.usage_events`) authoritative; delete removes root disk; erasure cascade deletes sandboxes/disks.
6. **Adjusted cost guardrails (because sandboxes are default-on):** small included allowances + metered overage at ~2.5x Archil COGS (never absorb persistent sandboxes into Pro worker-minute pricing); default idle auto-pause 30 min and hard 24h ceiling; prefer `disk.exec` for `<=5 min` steps; cost preview before every start; budgets + `RunBudget` + concurrency caps; mid-run auto-pause/stop; monitor `cadelora.usage_events` vs Archil `/api/billing/usage`; co-locate compute/storage in `aws-us-east-1`/`aws-us-west-2`/`aws-eu-west-1`; prefer BYOB for plain artifact retention; reconcile COGS/margin in Chapter 80.

**Superseded wording:** wherever later sections say sandboxes are "opt-in", "P2", "paid add-on/Enterprise only", or "feature-flagged", read **default-on metered paid add-on** as defined above. The detailed product contract is in `chapters/77-archil-artifact-storage.md`; tool schemas are in `chapters/76-llm-mcp-integration.md` §4.4 and `chapters/79-in-app-ai-assistant.md` §3.4; screens are CD-168..173 in `research/98-cadelora-screen-index.md`.

---

## 1. Executive summary

**What Archil is:** Archil is a serverless runtime + storage layer for AI agents and untrusted code. Its primitives are:

1. **Durable elastic POSIX disks** — S3-backed filesystems (Archil-managed bucket by default, or bring-your-own-bucket on S3/GCS/R2/MinIO/generic S3-compatible). Disks expose four access paths: FUSE mount (`archil mount`), strongly consistent **S3-compatible HTTP API**, TypeScript/Python SDKs, and **serverless execution / sandboxes** that mount the disk directly.
2. **Serverless execution (`disk.exec`)** — one-shot Firecracker microVM per command with the disk mounted at `/mnt/archil`; up to 5 minutes per command; 2 vCPU / 4 GiB default (1–32 vCPU, 256 MiB–64 GiB configurable); billed per call, execution included.
3. **Persistent sandboxes** — Firecracker microVMs with a durable root filesystem on an Archil disk, pause/resume with memory intact, fork from checkpoint (~33 ms), private/public ports, supervised services, private OCI images, per-sandbox egress firewall with credential brokering, up to 24 h sessions (default idle pause 30 min).
4. **Disk services / apps** — preset single-disk services (PostgreSQL, Redis, HTTP file server, ClickHouse, Meilisearch, Qdrant) and "apps" such as managed Postgres, billed like sandboxes while active and pausing when idle.
5. **Checkpoints, branches, workspaces, git hosting (beta), CI runners (beta), desktops** — copy-on-write snapshots/branches (~13 ms / ~33 ms), multi-disk workspaces, git repos on disks, ephemeral GitHub Actions runners.

**What Archil is not:** It is not a distributed job scheduler, queue, workflow engine, or a replacement for Cadelora's authoritative PostgreSQL 18 lease/fencing/billing state machine, Redis `RunBudget`, or NATS JetStream. Its own docs recommend PostgreSQL for task claims/locks and describe disk services as app templates, not HA control-plane databases.

**Best integration path for Cadelora (ranked):**

| Priority | Integration | Why |
|---|---|---|
| **P0** | **Artifact / large-payload storage backend** behind `internal/artifacts` (Archil disk per org/tenant, accessed over Archil's S3 API from `cadelora-api`) | Directly maps to existing `cadelora.artifacts` upload-intent → SHA-256 verify → `ready` flow; strongly consistent read-after-write; per-disk credential isolation matches Cadelora's tenant model; small surface area, feature-flag rollback to MinIO/S3 |
| **P1** | **Per-job/per-tenant durable workspaces + checkpoints/branches per attempt** | New product capability for AI/compute ICPs: retry attempts branch from a pre-attempt checkpoint instead of re-running from scratch; backend and workers share the same files via S3 API + mount/exec |
| **P0/P1 — committed, default-on (superseded from P2/opt-in by 2026-12-17 decision)** | **Isolated sandboxes/VMs** via `disk.exec` (short ≤5 min steps) or persistent Firecracker sandboxes (≤24h, pause/resume/stop/delete), with egress firewall + credential brokering, default-on (`ARCHIL_SANDBOXES_ENABLED=true`), metered paid add-on above included allowance, cost preview, budgets, `RunBudget`, AI/MCP + Ask Cadelora tools | Committed second use of Archil. Lets any workspace run untrusted/AI-generated code without building Firecracker orchestration; fencing, retries, RunBudget, cost caps, confirmation, and effect evidence stay in Cadelora; never unlimited free compute |
| **Not recommended** | Replacing PostgreSQL 18, Redis 7, NATS, or primary queues; using disk services as control-plane DB/Redis; using branches as a tenant security boundary | Violates Cadelora invariants (`FORCE RLS` 5-role isolation, zero-DB-credential workers, standalone boot) and Archil's own guidance |

**MVP steps (short version):** verify plan/key/region → create a disk → exercise S3 API with AWS SDK for Go v2 (path-style + `when_required` checksums) → exercise `disk.exec` and a Firecracker sandbox with deny-all egress → wrap in a `internal/artifacts` adapter behind `CADELORA_ARTIFACT_BACKEND=archil` → dual-write/shadow artifacts → add per-org disk provisioning + GDPR disk deletion → measure latency/cost and decide BYOB vs managed. Full steps/commands in §9.

---

## 2. Cadelora stack context (what we are integrating with)

From `ARCHITECTURE.md`, `START_TODAY.md`, `BOOK_INTRO.md`, `research/98-cadelora-screen-index.md`, and blueprint chapters 20, 32, 36, 42, 61, 63, 73, 80, 81, 85 (blueprint binaries are named `cadelora-*`; product name in console/design is Cadelora, and the task brief refers to the Go services as `cadelora-api`/`cadelora-scheduler`/`cadelora-worker`/`cadelora-admin`):

- **Go services:** `cadelora-api` (HTTP `:8090`, gRPC `:18090`, auth/SSO, Stripe, `RunBudget`, worker control), `cadelora-scheduler` (delayed promotion, recurrence, batch cancel, lease reaper, Stripe reconciler, NATS outbox publisher), `cadelora-worker` (pull assignments over gRPC, **zero DB DSN**, executes handlers, reports effect evidence), `cadelora-admin` (migrations, `control_epoch` rotation, projection repair, GDPR erasure CLI).
- **Data/infra:** PostgreSQL 18 (`tb` schema, 5 non-superuser `NOBYPASSRLS` roles, `FORCE ROW LEVEL SECURITY`, `org_id` scoping), Redis 7 (atomic `RunBudget` counters + revocation), NATS JetStream (transactional outbox), MinIO locally / Amazon S3 in prod (bounded artifacts, 10 MiB default ceiling, 64 KiB inline threshold), Stripe + `stripe-mock`, Mailpit/SES, OTel, effect-sink.
- **Artifact model (`ch. 32`, `ch. 63`, `ch. 36`, `ch. 85`):**
  - `cadelora.artifacts` rows have `artifact_id`, `org_id`, `tenant_id`, `job_id`, `attempt_id`, `object_key` (server-generated `artifacts/{org_id}/{artifact_id}`), `media_type`, `declared_sha256`, `verified_sha256`, `byte_count <= 10 MiB`, `state` (`staging → ready → tombstoned/purged`), `retain_until`.
  - Endpoints: `POST /api/v1/tenants/{tid}/artifacts/upload-intents`, `PUT .../artifacts/{aid}/content`, `GET .../artifacts/{aid}/content`. **Zero raw bucket URLs leak**; downloads stream through `cadelora-api` after org/tenant authorization + SHA-256 verification.
  - Staging intents older than 15 minutes are tombstoned/deleted by `cadelora-scheduler`; GDPR erasure lists/hard-deletes every object under `artifacts/{org_id}/` and marks rows `purged`.
- **Worker isolation:** workers never receive PG DSN/Redis/Stripe keys; they only speak `WorkerService` gRPC with Ed25519 session handshake + `fencing_token`; K8s NetworkPolicy blocks workers from RDS/Redis/IMDS.
- **Product/ICP:** durable execution, scheduling, batches, fenced workers, multi-tenant SaaS with `Free/Pro/Team/Enterprise`; AI & compute pipeline builders are an explicit ICP (`BOOK_INTRO.md`).
- **Local boot invariant:** `requires_days: []`, single `infra/compose.yaml` with zero external network prerequisites. Artifact storage remains behind `CADELORA_ARTIFACT_BACKEND=minio|s3|archil`; sandboxes are default-on (`ARCHIL_SANDBOXES_ENABLED=true`) but must degrade gracefully when Archil credentials are absent (`archil.sandboxes=not_configured`, `503 SANDBOX_BACKEND_NOT_CONFIGURED`) so local standalone boot still works without an Archil account.

**Implication:** Archil fits Cadelora best as an **optional storage + compute execution backend**, not a new hard runtime dependency. Keep MinIO/S3 as the default/local backend and add Archil as a pluggable backend.

---

## 3. What Archil provides (verified facts)

### 3.1 Storage / disks

- Disks are POSIX-compatible filesystems backed by object storage; active data lives in Archil's high-speed storage layer (multi-AZ replicated), backing bucket holds durable copies. Managed mode = Archil-managed bucket; BYOB = your S3/GCS/R2/MinIO bucket, each file written as an ordinary object at its path. ([architecture](https://docs.archil.com/details/architecture), [data sources](https://docs.archil.com/concepts/data-sources), [data ownership](https://docs.archil.com/reference/data-ownership))
- Durability/availability design targets: **99.999% durability** (from `fsync` return, before bucket sync), **99.99% availability**. Writes are durable once `fsync` returns; bucket sync is asynchronous (file copied after ~15 s without writes; usually tens of seconds). ([security](https://docs.archil.com/details/security), [consistency](https://docs.archil.com/details/consistency))
- Access paths:
  - **FUSE mount** via `archil` CLI on Linux (`/dev/fuse`, root, `CAP_SYS_ADMIN`; not for Fargate/Lambda) and macOS 26+ FSKit app; Docker bind-mount from host or in-container mount; Kubernetes CSI driver (RWO/RWX, dynamic or static provisioning, Helm OCI chart); Terraform provider. ([containers](https://docs.archil.com/mounting/containers), [CSI](https://docs.archil.com/reference/csi-driver), [Terraform](https://docs.archil.com/reference/terraform))
  - **S3-compatible API** per region, path-style, bucket name = disk ID (`dsk-...`), branch bucket = `dsk-...<branch>`. Strongly read-after-write consistent with committed disk writes. Supports `HeadBucket`, `GetBucketLocation`, `ListObjectsV2`, `GetObject` (Range, If-Match, `versionId=<checkpoint>`), `HeadObject`, `PutObject` (If-None-Match:*), `DeleteObject`, `DeleteObjects` (1000), `AppendObject` (≤1 MiB/call), `CopyObject` (same disk ≤5 GiB), multipart (5 MiB min part, 10k parts, ≤5 TiB), SigV4 presigned URLs, and Archil **share URLs** (1 s–7 days, default 24 h). Limitations: no `ListBuckets`, no `UploadPartCopy`, no S3 versioning/object-lock/ACL/tags/lifecycle/bucket policies, no `aws-chunked` streaming uploads (must set request checksums to `when_required`), path-style only, `/` only delimiter, browser CORS allowlist requires contacting Archil support, `.archil/` reserved. ([S3 API](https://docs.archil.com/protocols/s3-api))
  - **SDKs:** TypeScript `disk` (Node 22.19+/Bun/browsers) and Python `archil` (3.10+, sync + `.aio`). **No official Go SDK** — use REST Control Plane API + S3 API with AWS SDK for Go v2 (or `archil` CLI/mount). ([SDK overview](https://docs.archil.com/sdks/overview))
  - **REST Control Plane API** per region (`Authorization: Bearer key-...`), envelope `{success, data}` / `{success:false,error}`; disk IDs `dsk-{16 hex}`. ([API reference](https://docs.archil.com/api-reference/introduction))
- **Checkpoints & branches:** named immutable point-in-time snapshots (~13 ms p50) and copy-on-write writable branches (~33 ms p50), independent of disk size; billed once for shared base + unique data. Available on Archil-managed disks in all AWS regions on every plan; BYOB checkpoints/branching only on **Enterprise** (Developer/Team BYOB uses native object format). Deleting individual branches/checkpoints is currently **not supported** (docs). ([branches & checkpoints](https://docs.archil.com/concepts/branches-and-checkpoints), [metering](https://docs.archil.com/concepts/metering))
- **Workspaces:** mount several disks as one filesystem with scoped visibility. ([workspaces](https://docs.archil.com/disks/workspaces))
- **Disk services / apps:** preset Postgres, Redis, HTTP file server, ClickHouse, Meilisearch, Qdrant; custom OCI image services; auto-pause after idle, wake on connection, stable TLS hostname; compute billed at sandbox rates, storage separately. "Apps" provides ready-made Postgres instances on Archil-managed disks. ([disk services](https://docs.archil.com/disks/services), [apps](https://docs.archil.com/apps/introduction), [Postgres guide](https://docs.archil.com/guides/apps/postgres))
- **SQLite integration:** `@archildata/sqlite` runs queries via serverless execution on a SQLite file on a disk (1 tool call/query; writes need exclusive file access). ([SQLite](https://docs.archil.com/integrations/sqlite))
- **Git hosting (beta):** git repos as disks, clone/push over HTTPS with scoped expiring tokens, `repo.commit()` without clone, `repo.fork()` copy-on-write, signed push webhooks. ([changelog](https://docs.archil.com/reference/changelog))

### 3.2 Serverless execution (`disk.exec`)

- Launches a fresh Firecracker microVM with disk mounted at `/mnt/archil` (working directory), runs Bash/Python/Node/etc., returns stdout/stderr/exit code/timing, shuts VM down. Files persist on disk; VM state does not.
- Default image includes coreutils, grep, sed, awk, find, curl, jq, python3, node, `archil` CLI. Any public OCI image via `baseImage`, private/prepared images via Images API (`POST /api/images` → poll `GET /api/images/{id}` → pass `imageId`).
- Size: default 2 vCPU / 4 GiB; configurable 1–32 vCPU, 256 MiB–64 GiB; larger sizes bill as multiples of default (ceil of max vCPU/2, mem/4). Network policy (`network.egress`) supported on paid plans.
- Limits: **5 minutes max per command** (returns `504 Exec timed out`, flushed/fsync writes durable), command input ≤100 KiB, stdout/stderr truncated at 4 MiB each, no separate stdin (write to disk first), concurrent commands per disk scale to hundreds (raise to thousands on request).
- Billing: **$0.05 per 1,000 calls**, execution included (no separate CPU/mem charge for the call); storage and egress separate. ([serverless execution](https://docs.archil.com/compute/serverless-execution), [limits](https://docs.archil.com/reference/limits), [billing](https://docs.archil.com/administration/billing))
- Latency: median ~82 ms end-to-end trivial command from laptop to us-west-2 (~37 ms `queueMs`), first call on new disk ~331 ms median; default image/size starts from warm microVM pool.
- Parallel search: `disk.grep` / `POST /api/disks/{id}/grep` fans out ripgrep across ephemeral microVMs (≤30 s, configurable concurrency/results). ([grep API](https://docs.archil.com/api-reference/serverless-execution/grep-disk))

### 3.3 Persistent sandboxes

- One Firecracker microVM per sandbox, own Linux kernel, KVM hardware virtualization (not shared-kernel containers); cannot reach other sandboxes, private networks, or cloud metadata. Runs as root inside guest; supports Docker/Compose/OverlayFS/cgroups/FUSE/iptables inside VM; nested virtualization not supported. ([sandboxes intro](https://docs.archil.com/compute/sandboxes/introduction))
- Size 1–32 vCPU, 0.25–64 GiB, x86-64, public or private OCI images; root filesystem is an Archil-managed disk (survives stop/start/pause/resume; deleted with sandbox); additional Archil disks mounted at chosen paths survive sandbox deletion.
- Lifecycle: **session max 24 h** (then pauses; Free 30 min), default idle timeout 30 min (set `idleTtlSeconds` 0 to disable), max idle 24 h. Stop keeps root disk, discards memory/processes; pause snapshots CPU+memory+processes; delete removes root disk (mounted disks kept). Fork branches root disk (~33 ms), forks can be forked; sandboxes with additional mounts must be stopped before fork (external mounts shared, not isolated).
- Processes: `exec`, `run` (streaming, stdin, `kill`, `disconnect`, `attach` by process id + cursor), file upload/download, env vars at sandbox/command level, labels (≤32).
- Network: ports private until exposed (`exposePort`) or private via port tokens (`X-Archil-Token`); public ports served over TLS on 443 with publicly trusted cert. Egress firewall on Developer+: `default: "deny"` + domain/CIDR allow/deny, TLS inspection only for transform/forward_url/drain rules, **credential brokering** adds headers outside sandbox (secrets never visible inside), **egress forwarding** to your gateway with metadata headers, dynamic `updateNetwork`, `drain_on_pause`. Free plan: managed allowlist (package registries, Git hosts, container registries, OS mirrors, model APIs), no custom policy. ([firewall](https://docs.archil.com/compute/sandboxes/firewall), [ports](https://docs.archil.com/compute/sandboxes/ssh-and-ports))
- Billing: **$0.055/vCPU-hour + $0.020/GiB-hour** while running (1 vCPU/2 GiB = **$0.095/hr**); paused/stopped = no compute charges; storage billed separately. ([billing](https://docs.archil.com/administration/billing))

### 3.4 Auth, credentials, multi-tenancy

Four distinct credential classes (not interchangeable) ([authorization](https://docs.archil.com/concepts/authorization), [access](https://docs.archil.com/disks/access)):

| Credential | Env var | Scope | Notes |
|---|---|---|---|
| **Control-plane API key** | `ARCHIL_API_KEY` | Account/organization + single region; full access to all disks/sandboxes in it | `Authorization: Bearer key-...`; manage disks, tokens, sandboxes, exec; keep only on backend |
| **Disk token** (mount) | `ARCHIL_MOUNT_TOKEN` (CLI) / `ARCHIL_DISK_TOKEN` (TS SDK) | One disk (incl. branches/checkpoints) | TTL or one-time; hashed at rest; returned once; `token_file` mount option |
| **S3 credentials** | AWS SDK creds | One disk, read-write unless `readOnly`, TTL up to 8760 h | Returned once; no account-wide S3 keys; use presigned/share URLs for browsers |
| **IAM principal** (`awssts`) | instance/task role | One disk, AWS IAM role/user ARN | Recommended for AWS same-region mounts; no long-lived secret |

- **Isolation rule (docs best practice):** a disk is the unit of access isolation. Use **one disk per tenant** (or per org/tenant), not a shared disk with subdirectories or POSIX permissions; branches are **not** a security boundary (they share the parent disk's credentials). Disk creation p50 9.3 ms, so per-tenant provisioning via API is intended. ([best practices](https://docs.archil.com/administration/best-practices), [per-tenant storage guide](https://docs.archil.com/guides/storage/per-tenant-storage))
- Organizations/workspaces group disks and billing; separate Dev/Prod orgs recommended; multiple orgs can be billed under one contract. ([organizations](https://docs.archil.com/administration/organizations))

### 3.5 Security / compliance

- AES-256 at rest, TLS 1.2+ in transit; keys managed by Archil KMS and rotated; disk tokens hashed; IP allowlists for mounts; per-disk S3 creds; API keys region/org scoped.
- Ongoing **SOC 2 Type II** audits (security, availability, confidentiality; reports via trust center), GDPR & CCPA compliant, DPAs and HIPAA BAAs available to **Enterprise**; monthly pen testing via Casco Security; vulnerability disclosure `security@archil.com`.
- BYOC/on-prem available on Enterprise (runs disks + sandboxes + exec in your cloud/bare metal, egress-only management, telemetry scrubbed of PII/PHI).
- Public regions: `aws-us-east-1`, `aws-us-west-2`, `aws-eu-west-1`, `gcp-us-central1`; compute (exec/sandboxes) only in AWS public regions (and BYOC); preview regions `aws-us-east-2`, `gcp-us-west1`, `gcp-europe-west4`. Disks/metadata stay in selected region; service logs may include file names/paths (exception noted in subprocessors).
- Uptime history at status.archil.com. ([security](https://docs.archil.com/details/security), [regions](https://docs.archil.com/reference/regions), [trust center](https://security.archil.com/))

### 3.6 Limits worth designing around

- Disks per region: Free 5, **Developer 1,000**, **Team 25,000**, Enterprise unlimited. Concurrent sandboxes: Free 5, **Developer 20**, **Team 250** (+500 per $500/mo block), Enterprise unlimited. Workspaces: 1 / 1 / 3 / unlimited.
- Per disk: max 5,000 connected clients; max 1 GB/s write, unlimited read (5.9 GB/s seen), 8 GiB/s per client; max file 1 PiB; max 1 data source per disk; name ≤100 chars `[A-Za-z0-9_-]`.
- BYOB synced disks: max file 5 TiB, key ≤1,024 bytes, ≤100k entries listed over S3.
- Sandboxes: max 24 h session, default idle 30 min, default 32 concurrent commands (max 256), max 32 vCPU/64 GiB.
- Serverless exec: 5 min/command, 100 KiB command, 4 MiB per output stream, default 2 vCPU/4 GiB.
- S3 API: PutObject ≤5 GiB, multipart ≤5 TiB, CopyObject ≤5 GiB, ListObjectsV2 page 1,000, DeleteObjects 1,000, share URL ≤7 days. ([limits](https://docs.archil.com/reference/limits))

---

## 4. Pricing (public, verified) and plan note

Rates on Developer and Team ([pricing](https://archil.com/pricing), [billing docs](https://docs.archil.com/administration/billing)):

| Resource | Rate | Notes |
|---|---:|---|
| Serverless tool calls (`disk.exec`, `disk.grep`, SQLite query) | **$0.05 / 1,000 calls** | Default 2 vCPU/4 GiB included; larger size = multiple calls (ceil of max(vCPU/2, GiB/4)) |
| Active storage | **$0.20 / GiB-month** | Time-weighted average data in high-speed layer (stays active up to 1 h after last access) |
| Archive storage | **$0.025 / GB-month** | All data on **Archil-managed** disks, active or not; BYOB disks don't pay it (you pay your bucket) |
| Sandbox / service CPU | **$0.055 / vCPU-hour** | Metered while running; paused/stopped free |
| Sandbox / service memory | **$0.020 / GiB-hour** | 1 vCPU + 2 GiB = $0.095/hr |
| Data transfer within Archil | **Free** | To tool calls/sandboxes |
| Data transfer out of Archil | **$0.07 / GB** | To external compute; external mounts reads count as outbound |

Plan minimums: **Free $0** (5 disks ≤10 GB each, 1,000 tool calls, 1 vCPU-hr + 2 GiB-hr sandbox, 5 concurrent sandboxes, 30-min sessions, managed egress allowlist); **Developer $10/mo minimum** (1,000 disks, 20 concurrent sandboxes, BYOB, external mounts, private images, custom egress firewall + credential brokering); **Team $500/mo minimum** (25,000 disks, 250 concurrent sandboxes, 3 workspaces, SOC 2 docs, shared Slack); **Enterprise custom** (unlimited, private networking, SSO/SCIM, HIPAA/BAA/DPA, BYOB checkpoints, BYOC, SLA). Paid plans are **minimums, not add-on fees**: usage counts toward the minimum (e.g., $6 usage on Developer bills $10; $18 bills $18).

**"Pro" plan discrepancy:** No "Pro" tier is published. Before planning capacity, run:

```bash
curl -s -H "Authorization: Bearer $ARCHIL_API_KEY" \
  "https://control.green.us-east-1.aws.prod.archil.com/api/billing/subscription"
# also: /api/billing/summary and /api/billing/usage
```

Use the returned plan + limits as source of truth. If the console labels a plan "Pro", map it to its actual disk/sandbox/workspace limits (likely Developer-equivalent or legacy).

---

## 5. Recommended integration architecture

```mermaid
flowchart LR
  subgraph "Cadelora Control Plane (unchanged authority)"
    API["cadelora-api :8090 / gRPC :18090<br/>artifact endpoints, RunBudget"]
    SCH["cadelora-scheduler<br/>staging GC, branch/disk GC"]
    ADMIN["cadelora-admin<br/>migrations, GDPR erasure, reconcile"]
    PG[("PostgreSQL 18 tb schema<br/>cadelora.artifacts + archil_disk_id")]
    REDIS[("Redis 7<br/>RunBudget counters")]
    NATS["NATS JetStream"]
    MINIO[("MinIO / S3<br/>default artifact backend")]
    API --> PG
    API --> REDIS
    SCH --> PG
    SCH --> NATS
    API --> MINIO
  end

  subgraph "Cadelora Execution"
    W["cadelora-worker<br/>zero DB DSN, fencing_token"]
    W -->|"gRPC WorkerService"| API
  end

  subgraph "Archil (artifact backend flag; sandboxes default-on metered)"
    CP["Archil Control Plane API<br/>REST, region-scoped key"]
    S3["Archil S3 API<br/>per-disk credentials, path-style"]
    DISK[("Archil Disk per org/tenant<br/>dsk-... managed or BYOB")]
    EXEC["Serverless exec<br/>Firecracker ≤5 min"]
    SBX["Persistent sandbox<br/>≤24h, egress firewall"]
    CP --> DISK
    S3 --> DISK
    EXEC --> DISK
    SBX --> DISK
  end

  API -->|"Storage adapter (Go)<br/>Put/Get/Delete/Head/List, SHA-256"| S3
  API -->|"Provision disk / creds / share URL / status"| CP
  ADMIN -->|"Create/Delete disk, backfill"| CP
  SCH -->|"GC staging objects, branches"| S3
  API -->|"Sandbox service: create/exec/pause/resume/stop/delete<br/>cost preview + RunBudget + metering"| CP
  W -.->|"job-bound sandbox only:<br/>short-lived scoped runtime token"| CP
  SBX -.->|"deny-by-default egress +<br/>credential brokering"| EXT["Approved external APIs"]
```

**Design principles:**
1. **PostgreSQL remains the source of truth** for `cadelora.artifacts`, org/tenant mapping, disk IDs, states, retention, and erasure receipts. Archil stores bytes (and optionally workspaces), never lease/queue/billing authority.
2. **Disk per org (or per tenant where stronger isolation is sold)** — credentials are disk-scoped; never share one disk across untrusted orgs; never treat a branch as a security boundary.
3. **Only `cadelora-api`/`cadelora-admin` hold `ARCHIL_API_KEY`** (control plane). `cadelora-worker`, console, and sandboxes never receive it. Workers get scoped disk tokens/mounts or short-lived sandbox runtime tokens only for job-bound sandboxes.
4. **Preserve Cadelora's zero-raw-bucket-URL invariant:** browser downloads continue to stream through `cadelora-api` after auth + SHA-256 verification, or (if product wants direct links) mint a short-TTL Archil **share URL** only after authorization and audit-log it. Never return disk S3 credentials to the browser.
5. **Feature flag + adapter:** `CADELORA_ARTIFACT_BACKEND=minio|s3|archil`; local compose keeps MinIO default so standalone boot still works with no external account.

---

## 6. Component-by-component change plan

| Component | Change | Phase |
|---|---|---|
| `internal/artifacts/` | New `archil_store.go` implementing the existing artifact store interface (`PutStaging`, `Get`, `Delete`, `DeletePrefix`, `Head`, `List`) using AWS SDK for Go v2 against Archil S3 API; key builder stays `artifacts/{org_id}/{artifact_id}`; keep SHA-256 verification in `cadelora-api`; add `archil_control.go` REST client (create/get/delete disk, add/remove S3 user, share URL, billing usage). | P0 |
| `internal/application/artifact.go` | Backend selection from org config; upload-intent → stream to Archil disk → verify SHA-256 → `ready`; staging timeout deletion calls backend; download streams from Archil via `cadelora-api`. | P0 |
| `internal/application/gdpr_erasure.go` | Add `archil_disk_deleted` / `archil_objects_deleted` to receipt; revoke disk users then delete managed disk (or delete prefix + stop sync for BYOB); mark `cadelora.artifacts` purged. Update `cadelora.erasure_requests` check constraint if states enumerated (`ch. 36`). | P0 |
| `internal/domain` + migration `00xx_archil_storage.sql` | `cadelora.orgs`/`cadelora.tenants`: `archil_disk_id`, `archil_region`, `archil_disk_state`; optional `cadelora.storage_bindings` (org/tenant, backend, disk_id, region, key_prefix, credential_secret_ref, created_at); `cadelora.artifacts.backend` default `'minio'`. Never store raw secrets in PG — store KMS/Secrets Manager reference or encrypted envelope. | P0 |
| `cmd/cadelora-api` | Config/env parsing, startup health probe (`GET /api/disks/{id}` or S3 `HeadBucket`) when enabled, `/status` component `archil`, error mapping (429/503 → retry/backoff; uniform 404 to clients). | P0 |
| `cmd/cadelora-scheduler` | Reuse staging-timeout sweep; add Archil disk/branch GC loop (delete expired branches/checkpoints, tombstoned objects) and reconcile loop. | P0/P1 |
| `cmd/cadelora-admin` | `provision-archil-disk --org-id`, `backfill-artifacts --from minio --to archil --dry-run`, `reconcile-artifacts` (extend existing PITR reconcile), `erasure --org`. | P0 |
| `cmd/cadelora-worker` | P0: no change. P1: optional helper to mount/checkout disk or read/write via S3 API using per-attempt scoped credentials. Sandboxes (committed default-on): `archil-exec` handler type dispatching `POST /api/disks/{id}/exec` or sandbox create/exec; map result to `CompleteAttempt` with effect evidence; enforce 5-min chunking/24h session semantics; never bypass `RunBudget`/fencing; worker gets only short-lived scoped runtime token, never `ARCHIL_API_KEY`. | P1 + sandbox |
| `internal/artifacts` + DB (workspaces) | New `cadelora.workspaces`/`cadelora.workspace_branches` (job_id, attempt_id, disk_id, branch, checkpoint, state); attempt start creates branch from pre-attempt checkpoint; success can promote/merge logically; failure keeps branch for debugging; scheduler GCs. | P1 |
| `infra/compose.yaml` / `.env.example` | Add optional Archil env vars (all blank/disabled by default). Keep MinIO service unchanged for standalone boot. | P0 |
| `infra/terraform/` | Add `archil-data/archil` Terraform provider (API key via env/secret) for baseline disks/tokens if desired; EKS: optionally install CSI driver Helm chart + IAM role for node mounts (only if mounting into pods; S3 API path needs no FUSE/CAP_SYS_ADMIN). | P1 |
| `infra/kubernetes/` | If mounting disks into `cadelora-worker` pods: CSI driver requires `/dev/fuse` + privileges, external DNS, and either IAM role or per-disk token secret. This conflicts with `restricted` PSS unless scoped to dedicated node pool — prefer S3 API / `disk.exec` for control-plane services. | P1 (optional) |
| `apps/console` | Artifacts tab: show storage backend/region/retention, optional "copy share link" (short TTL, audited); settings show Archil connection status/usage; keep 8-state matrix. | P0/P1 |
| `GET /status` + OTel | Add `archil` health/latency/error metrics; Archil billing usage polled into OTel metrics; alerts on 429/5xx/egress. | P0 |
| Docs/runbooks (`ch. 84`) | Runbook: Archil outage fallback to MinIO/S3, rotate API key, revoke disk token/S3 creds, disk full/429, erasure verification. | P0 |

---

## 7. Code examples (Go REST + S3, TS/Python SDK, CLI)

### 7.1 Environment variables (backend only)

```bash
# Core Archil config (cadelora-api / cadelora-admin only)
ARCHIL_API_KEY=key-...                 # control-plane key, org+region scoped; secret manager only
ARCHIL_REGION=aws-us-east-1            # aws-us-east-1 | aws-us-west-2 | aws-eu-west-1 | gcp-us-central1
ARCHIL_CONTROL_ENDPOINT=https://control.green.us-east-1.aws.prod.archil.com
ARCHIL_S3_ENDPOINT=https://s3.green.us-east-1.aws.prod.archil.com

# Cadelora feature flag / backend selection
CADELORA_ARTIFACT_BACKEND=minio        # minio | s3 | archil (default minio for standalone boot)
ARCHIL_ARTIFACT_KEY_PREFIX=artifacts   # keys remain artifacts/{org_id}/{artifact_id}

# Runtime per-disk S3 creds (issued per org/tenant, TTL-bound; fetched from secrets manager/KMS, never in .env or argv)
ARCHIL_S3_ACCESS_KEY_ID=...
ARCHIL_S3_SECRET_ACCESS_KEY=...
ARCHIL_DISK_ID=dsk-...                 # bucket name for S3 API

# Sandboxes: committed default-on metered add-on
ARCHIL_SANDBOXES_ENABLED=true          # default true; workspace policy can disable
ARCHIL_SANDBOX_DEFAULT_VCPU=1
ARCHIL_SANDBOX_DEFAULT_MEM_MIB=2048
ARCHIL_SANDBOX_MAX_SESSION_SECONDS=86400
ARCHIL_SANDBOX_IDLE_TTL_SECONDS=1800
ARCHIL_EXEC_MAX_DURATION_SECONDS=300
ARCHIL_SANDBOX_DEFAULT_CONCURRENCY=5
ARCHIL_SANDBOX_MAX_COST_MINOR_DEFAULT=1000

# Mount / sandbox paths only (job-bound workers only; never on cadelora-api)
ARCHIL_MOUNT_TOKEN=...                 # or token_file=<root-only file>
ARCHIL_DISK_TOKEN=...                  # TS SDK mount token
ARCHIL_MAX_THROTTLE_WAIT=10            # seconds retrying sandbox capacity 429s
```

### 7.2 Go: Archil control-plane REST client (no official Go SDK)

```go
package archil

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"time"
)

type Client struct {
	BaseURL string // e.g. https://control.green.us-east-1.aws.prod.archil.com
	APIKey  string // key-...
	HTTP    *http.Client
}

type envelope[T any] struct {
	Success bool   `json:"success"`
	Data    T      `json:"data"`
	Error   string `json:"error"`
}

func NewClient(baseURL, apiKey string) *Client {
	return &Client{BaseURL: baseURL, APIKey: apiKey, HTTP: &http.Client{Timeout: 60 * time.Second}}
}

func (c *Client) do(ctx context.Context, method, path string, in any, out any) error {
	var body *bytes.Reader
	if in != nil {
		b, err := json.Marshal(in)
		if err != nil {
			return err
		}
		body = bytes.NewReader(b)
	} else {
		body = bytes.NewReader(nil)
	}
	req, err := http.NewRequestWithContext(ctx, method, c.BaseURL+path, body)
	if err != nil {
		return err
	}
	req.Header.Set("Authorization", "Bearer "+c.APIKey)
	if in != nil {
		req.Header.Set("Content-Type", "application/json")
	}
	resp, err := c.HTTP.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()
	if resp.StatusCode == http.StatusTooManyRequests {
		return fmt.Errorf("archil: capacity/concurrency limit reached (429)")
	}
	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		var e envelope[any]
		_ = json.NewDecoder(resp.Body).Decode(&e)
		return fmt.Errorf("archil: %s %s -> %d: %s", method, path, resp.StatusCode, e.Error)
	}
	if out == nil {
		return nil
	}
	var env envelope[json.RawMessage]
	if err := json.NewDecoder(resp.Body).Decode(&env); err != nil {
		return err
	}
	if !env.Success {
		return fmt.Errorf("archil: %s", env.Error)
	}
	return json.Unmarshal(env.Data, out)
}

type Disk struct {
	ID     string `json:"id"`
	Name   string `json:"name"`
	Region string `json:"region"`
	Status string `json:"status"`
}

func (c *Client) CreateDisk(ctx context.Context, name string) (Disk, error) {
	var d Disk
	err := c.do(ctx, http.MethodPost, "/api/disks", map[string]any{"name": name}, &d)
	return d, err
}

func (c *Client) GetDisk(ctx context.Context, diskID string) (Disk, error) {
	var d Disk
	err := c.do(ctx, http.MethodGet, "/api/disks/"+diskID, nil, &d)
	return d, err
}

func (c *Client) DeleteDisk(ctx context.Context, diskID string) error {
	return c.do(ctx, http.MethodDelete, "/api/disks/"+diskID, nil, nil)
}

type S3Creds struct {
	AccessKeyID     string `json:"s3AccessKeyId"`
	SecretAccessKey string `json:"s3SecretKey"`
	Identifier      string `json:"identifier"`
}

// AddS3User creates disk-scoped S3 credentials; secret is returned once.
func (c *Client) AddS3User(ctx context.Context, diskID, nickname, ttl string, readOnly bool) (S3Creds, error) {
	var out S3Creds
	err := c.do(ctx, http.MethodPost, "/api/disks/"+diskID+"/users", map[string]any{
		"type": "s3", "nickname": nickname, "ttl": ttl, "readOnly": readOnly,
	}, &out)
	return out, err
}

func (c *Client) RemoveUser(ctx context.Context, diskID, userType, identifier string) error {
	return c.do(ctx, http.MethodDelete, "/api/disks/"+diskID+"/users/"+userType+"/"+identifier, nil, nil)
}

type ShareURL struct {
	URL       string `json:"url"`
	ExpiresIn int    `json:"expiresIn"`
}

// CreateShareURL mints a credential-free download URL (1s..7d). Audit-log before returning to a user.
func (c *Client) CreateShareURL(ctx context.Context, diskID, key string, expiresIn int) (ShareURL, error) {
	var out ShareURL
	err := c.do(ctx, http.MethodPost, "/api/disks/"+diskID+"/share",
		map[string]any{"key": key, "expiresIn": expiresIn}, &out)
	return out, err
}

type ExecResult struct {
	Stdout   string `json:"stdout"`
	Stderr   string `json:"stderr"`
	ExitCode int    `json:"exitCode"`
	Timing   struct {
		QueueMs int64 `json:"queueMs"`
		TotalMs int64 `json:"totalMs"`
	} `json:"timing"`
}

func (c *Client) Exec(ctx context.Context, diskID, command string) (ExecResult, error) {
	var out ExecResult
	err := c.do(ctx, http.MethodPost, "/api/disks/"+diskID+"/exec",
		map[string]any{"command": command}, &out)
	return out, err
}
```

> Note: `POST /api/disks`, `POST /api/disks/{id}/users`, `POST /api/disks/{id}/share`, and `POST /api/disks/{id}/exec` are the documented routes; field names above follow the docs/SDK naming (`s3AccessKeyId`/`s3SecretKey` per `disks/access`; confirm exact JSON casing against a live response in the PoC before freezing the adapter).

### 7.3 Go: Archil S3 API with AWS SDK for Go v2

```go
package archil

import (
	"bytes"
	"context"
	"crypto/sha256"
	"encoding/hex"
	"fmt"
	"io"

	"github.com/aws/aws-sdk-go-v2/aws"
	awsconfig "github.com/aws/aws-sdk-go-v2/config"
	"github.com/aws/aws-sdk-go-v2/credentials"
	"github.com/aws/aws-sdk-go-v2/service/s3"
	"github.com/aws/aws-sdk-go-v2/service/s3/types"
)

type S3Store struct {
	Client *s3.Client
	DiskID string // bucket name = dsk-... (or dsk-....<branch>)
}

// NewS3Store requires:
//   endpoint = https://s3.green.us-east-1.aws.prod.archil.com
//   region   = matching SigV4 region (e.g. us-east-1 for aws-us-east-1)
//   access/secret = disk-scoped S3 credentials (never account API key)
func NewS3Store(ctx context.Context, endpoint, region, accessKey, secretKey, diskID string) (*S3Store, error) {
	cfg, err := awsconfig.LoadDefaultConfig(ctx,
		awsconfig.WithRegion(region),
		awsconfig.WithCredentialsProvider(credentials.NewStaticCredentialsProvider(accessKey, secretKey, "")),
		// Archil rejects aws-chunked streaming uploads: force non-streaming checksum mode.
		awsconfig.WithRequestChecksumCalculation(aws.RequestChecksumCalculationWhenRequired),
	)
	if err != nil {
		return nil, err
	}
	cli := s3.NewFromConfig(cfg, func(o *s3.Options) {
		o.BaseEndpoint = aws.String(endpoint)
		o.UsePathStyle = true // Archil serves path-style only
	})
	return &S3Store{Client: cli, DiskID: diskID}, nil
}

func (s *S3Store) PutArtifact(ctx context.Context, key string, body []byte, mediaType string) (string, error) {
	sum := sha256.Sum256(body)
	_, err := s.Client.PutObject(ctx, &s3.PutObjectInput{
		Bucket:        aws.String(s.DiskID),
		Key:           aws.String(key),
		Body:          bytes.NewReader(body),
		ContentType:   aws.String(mediaType),
		ContentLength: aws.Int64(int64(len(body))),
		// Optional ownership for non-root sandbox users:
		// Metadata? use custom headers via middleware if needed (x-archil-uid/gid/mode).
	})
	if err != nil {
		return "", fmt.Errorf("archil put %s: %w", key, err)
	}
	return hex.EncodeToString(sum[:]), nil
}

func (s *S3Store) GetArtifact(ctx context.Context, key string) ([]byte, string, error) {
	out, err := s.Client.GetObject(ctx, &s3.GetObjectInput{
		Bucket: aws.String(s.DiskID),
		Key:    aws.String(key),
	})
	if err != nil {
		return nil, "", err
	}
	defer out.Body.Close()
	b, err := io.ReadAll(io.LimitReader(out.Body, 10*1024*1024+1)) // 10 MiB Cadelora artifact cap
	if err != nil {
		return nil, "", err
	}
	sum := sha256.Sum256(b)
	return b, hex.EncodeToString(sum[:]), nil
}

func (s *S3Store) DeletePrefix(ctx context.Context, prefix string) (int, error) {
	deleted := 0
	p := s3.NewListObjectsV2Paginator(s.Client, &s3.ListObjectsV2Input{
		Bucket: aws.String(s.DiskID), Prefix: aws.String(prefix),
	})
	for p.HasMorePages() {
		page, err := p.NextPage(ctx)
		if err != nil {
			return deleted, err
		}
		if len(page.Contents) == 0 {
			continue
		}
		ids := make([]types.ObjectIdentifier, 0, len(page.Contents))
		for _, obj := range page.Contents {
			ids = append(ids, types.ObjectIdentifier{Key: obj.Key})
		}
		if _, err := s.Client.DeleteObjects(ctx, &s3.DeleteObjectsInput{
			Bucket: aws.String(s.DiskID),
			Delete: &types.Delete{Objects: ids, Quiet: aws.Bool(true)},
		}); err != nil {
			return deleted, err
		}
		deleted += len(ids)
	}
	return deleted, nil
}
```

Key S3 client requirements from Archil docs: **path-style addressing**, **request checksums `when_required`** (Archil returns `501 NotImplemented` for `STREAMING-*`/`aws-chunked` bodies; AWS CLI/boto3/JS v3/Go SDK v2 support this), multipart for >5 GiB, no `UploadPartCopy` (raise copy threshold or use `CopyObject` ≤5 GiB), only `ListObjectsV2`, bucket = disk ID, branch = `dsk-....<branch>`. ([S3 API docs](https://docs.archil.com/protocols/s3-api))

### 7.4 TypeScript/Python SDK snippets (for `cadelora-admin` tooling or PoC scripts)

```ts
// Node 22.19+; npm install disk
import * as archil from "disk";

const { disk, token } = await archil.createDisk({ name: `org-${orgId}` });
// persist disk.id (dsk-...) with the org; `token` is one-time, store encrypted if needed

const creds = await disk.createS3Credentials({ nickname: "cadelora-api", ttl: "720h", readOnly: false });
// store creds.s3AccessKeyId / creds.s3SecretKey in KMS/Secrets Manager

// Per-attempt workspace branch (P1): checkpoint is created from a mounted disk
// (`archil checkpoints create /mnt/archil pre-attempt`), then branch via SDK:
const branch = await disk.createBranch({ name: "attempt-123", fromCheckpoint: "pre-attempt" });

// Serverless command against the disk (default-on sandbox):
const proc = await disk.exec("python3 render.py /mnt/archil/input.json > /mnt/archil/out.pdf", {
  stream: true,
  vcpuCount: 2,
  memSizeMib: 4096,
  network: { egress: { default: "deny", allow: ["pypi.org", "files.pythonhosted.org"] } },
});
const res = await proc.wait();
```

```python
# Python 3.10+; pip install archil
import archil

result = archil.create_disk(name=f"org-{org_id}")
disk = result.disk
creds = disk.create_s3_credentials(nickname="cadelora-api", ttl="720h", read_only=False)
sandbox = archil.create_sandbox(
    name=f"job-{job_id}",
    base_image="python:3.13",
    vcpu_count=2, mem_size_mib=4096,
    mounts=[archil.SandboxMountSpec(disk=disk.id, path="/mnt/archil")],
    network=archil.SandboxNetwork(egress=archil.SandboxEgressPolicy(default="deny", allow=["pypi.org"])),
)
print(sandbox.exec("python3 /mnt/archil/run.py").stdout)
sandbox.pause()
```

### 7.5 CLI / REST quick commands

```bash
# Control plane auth
export ARCHIL_API_KEY="key-..."
export ARCHIL_REGION="aws-us-east-1"

# Create disk + one-time mount token
npx disk create cadelora-poc

# Inspect / list
npx disk list
npx disk get dsk-xxxxxxxxxxxxxxxx

# Serverless exec (disk mounted at /mnt/archil, cwd = disk root)
npx disk exec dsk-xxxxxxxxxxxxxxxx "echo hello > hello.txt && cat hello.txt"

# Add S3 credentials (secret shown once) — via REST
curl -s -X POST \
  -H "Authorization: Bearer $ARCHIL_API_KEY" -H "Content-Type: application/json" \
  -d '{"type":"s3","nickname":"poc","ttl":"24h"}' \
  "https://control.green.us-east-1.aws.prod.archil.com/api/disks/dsk-xxxxxxxxxxxxxxxx/users"

# Use S3 API from AWS CLI
export AWS_ACCESS_KEY_ID="<access-key-id>"
export AWS_SECRET_ACCESS_KEY="<secret-key>"
export AWS_REQUEST_CHECKSUM_CALCULATION=when_required
aws s3 cp ./report.json s3://dsk-xxxxxxxxxxxxxxxx/artifacts/org/report.json \
  --endpoint-url https://s3.green.us-east-1.aws.prod.archil.com
aws s3api list-objects-v2 --bucket dsk-xxxxxxxxxxxxxxxx --prefix artifacts/ \
  --endpoint-url https://s3.green.us-east-1.aws.prod.archil.com

# Mount (Linux/WSL2 only; needs /dev/fuse + root; not needed for S3 API path)
export ARCHIL_MOUNT_TOKEN="<disk-token>"
sudo --preserve-env=ARCHIL_MOUNT_TOKEN archil mount myorg/cadelora-poc /mnt/archil --region aws-us-east-1
```

---

## 8. Credentials, multi-tenant isolation, and security design

1. **API key custody:** `ARCHIL_API_KEY` lives only in `cadelora-api`/`cadelora-admin` runtime secrets (AWS Secrets Manager → K8s Secret, or External Secrets). Never in `cadelora-worker`, console, browser, logs, argv, or `.env.example`. Extend `ScrubLogString` (`ch. 85`) to redact `key-` Archil API keys, disk tokens, S3 secret keys, and share-URL tokens.
2. **One disk per org (or tenant):** provision on org creation/first artifact write; store `archil_disk_id`/region in `cadelora.storage_bindings` (or `cadelora.orgs`). Never share a disk across orgs; never rely on POSIX permissions or subdirectories as isolation; branches/checkpoints share parent credentials and are **not** a tenant boundary.
3. **Per-disk runtime credentials:** `cadelora-api` requests a disk-scoped S3 credential pair per org (TTL-bound, rotate via `AddDiskUser`/`RemoveUser`), or uses IAM role auth if running on AWS in the same region. Store secret in KMS-encrypted envelope/Secrets Manager; PG stores only the credential identifier/ref. For read-only console/export paths, issue `readOnly: true` creds or share URLs (≤7 days) instead.
4. **Browser access:** keep Cadelora's "no raw bucket URLs" rule — stream artifact downloads through `cadelora-api` (which can read Archil via S3 API using backend creds). If direct download links are desired, mint an Archil **share URL** after org/tenant auth, log an audit event, and cap TTL (minutes–hours). Presigned S3 URLs also work but require Archil support to allowlist the console origin for CORS.
5. **Untrusted code (default-on sandboxes):** sandboxes are Firecracker microVMs (own kernel, KVM), cannot reach other sandboxes/private networks/cloud metadata. Use `default: "deny"` egress policy with explicit domain/CIDR allowlist; use **credential brokering** (`transform.headers`) so secrets are injected by Archil's proxy outside the sandbox; use `forward_url` to route model/API calls through a Cadelora gateway for logging/limits. Never put `ARCHIL_API_KEY` or tenant credentials inside the sandbox.
6. **RunBudget + cost guard:** `RunBudget` remains the pre-dispatch gate (`402 QUOTA_HARD_CAP_REACHED`). Add workspace/org sandbox budget + concurrency guards and cost preview before billable compute starts; meter sandbox vCPU-seconds/GiB-seconds/exec calls/storage/egress into `cadelora.usage_events` and reconcile with Archil `/api/billing/usage`; bill overage as metered add-on `sandbox_usage_addon`; auto-pause/stop on budget hit.
7. **GDPR erasure / retention:** erasure cascade (`ch. 36`) must revoke disk users/tokens/S3 creds, then delete the managed disk (or delete all keys under `artifacts/{org_id}/` for BYOB and stop sync), verify with `ListObjectsV2`, and record counts in the erasure receipt (`archil_disk_deleted`, `archil_objects_deleted`). Add `cadelora.erasure_requests` state if needed.
8. **Compliance:** Archil is SOC 2 Type II (ongoing), GDPR/CCPA, AES-256/TLS 1.2+; DPAs/BAAs and BYOC are Enterprise. For Team/Developer, SOC 2 report via trust center/security@archil.com; document Archil as a subprocessor in Cadelora's DPA and privacy page. Choose region matching Cadelora deployment (eu-west-1 for EU residency; note compute only in AWS regions).
9. **Availability / failure isolation:** treat Archil as optional dependency with circuit breaker + timeout; on failure, artifacts endpoints return retryable 503 (or fall back to MinIO/S3 if dual-write enabled). Keep MinIO/S3 path working locally and in disaster recovery. Do not make local boot require Archil.
10. **Supply chain / key rotation:** rotate API keys via `POST /api/tokens` + delete old; rotate per-disk S3 creds with TTL; revoke on offboarding; audit all disk create/delete/share actions in `cadelora.audit_events`.

---

## 9. Cost estimate (with "Pro" plan caveat)

**Baseline rates** (same on Developer/Team): active storage $0.20/GiB-mo, archive $0.025/GB-mo (managed disks), calls $0.05/1,000, sandbox $0.055/vCPU-hr + $0.020/GiB-hr, egress $0.07/GB, within-Archil transfer free. Minimums: Developer $10/mo, Team $500/mo (usage counts toward minimum).

| Scenario | Assumptions | Monthly Archil usage | Bill (Developer min $10) | Bill (Team min $500) |
|---|---|---:|---:|---:|
| **PoC / MVP artifacts** | 10 orgs, 50 GB managed stored, 5 GiB avg active, 20 GB egress, no exec | $1.25 archive + $1.00 active + $1.40 egress = **$3.65** | **$10.00** (minimum) | **$500.00** (minimum) |
| **Early production (artifacts + short exec)** | 100 orgs, 500 GB managed, 50 GiB active, 100k tool calls, 50 sandbox-hours (1 vCPU/2 GiB), 100 GB egress | $12.50 + $10.00 + $5.00 + $4.75 + $7.00 = **$39.25** | **$39.25** (≤20 concurrent sandboxes) | **$500.00** (minimum) |
| **Team scale** | 2 TB managed, 200 GiB active, 1M calls, 1,000 sandbox-hours (1 vCPU/2 GiB), 500 GB egress | $51.20 + $40.00 + $50.00 + $95.00 + $35.00 = **$271.20** | n/a (disk/sandbox limits) | **$500.00** (minimum) |
| **All Pro worker-minutes on persistent sandboxes** | Cadelora Pro includes 25,000 worker-min/mo; 1 vCPU/2 GiB = $0.095/hr | 416.67 hr × $0.095 = **$39.58** (2 vCPU/4 GiB = **$79.17**) | **$39.58–$79.17** | — |
| **Same 25,000 min via serverless exec** | 1 call per job-minute (or 1 call per 5-min job) | 25,000 calls = **$1.25** (or 5,000 calls = **$0.25**) + storage | **$1.25–$10** | — |

**Unit-economics warning:** Cadelora's Pro plan is $49/mo with 25,000 included worker-minutes and modeled infra COGS of `$0.00025/min` = $6.25 (`ch. 80`). Running **all** Pro worker-minutes on Archil persistent sandboxes at $0.095/hr would cost ~$39.58 (1 vCPU/2 GiB) — ~81% of Pro revenue — destroying the 83% gross-margin target. **Serverless `disk.exec` is dramatically cheaper per short command** (execution included in $0.05/1,000 calls; 5-min cap), so:
- Use `disk.exec` for short (≤5 min) untrusted/code steps; chunk longer work or use persistent sandboxes as a **default-on metered paid add-on above included allowance** (small plan allowances: Free 30 min hard-stop, Pro 2 hr, Team 10 hr; overage at ~2.5x COGS) with cost preview, `RunBudget` budgets, concurrency caps, and idle auto-pause/24h ceiling — never absorbed into Pro worker-minute pricing.
- Avoid persistent sandboxes idling (default 30-min idle pause; stop/pause explicitly after jobs).
- Prefer managed storage only for checkpoint/branch features; use **BYOB** (own S3/MinIO bucket) for plain artifact retention to avoid the $0.025/GB-mo archive fee and keep data portable (note BYOB checkpoints require Enterprise).
- Watch egress ($0.07/GB) — keep `cadelora-api`/workers in same region as disks (`aws-us-east-1`, `aws-us-west-2`, `aws-eu-west-1`); reads to external compute/mounts count as egress, while Archil-internal exec/sandbox traffic is free.
- Monitor `/api/billing/usage` + `/api/billing/summary`; set internal per-org Archil budget counters.

---

## 10. Migration / rollout phases

### Phase 0 — Verify account & baseline (0.5 day)
- Confirm plan/limits via `/api/billing/subscription`; confirm region; create dev org/API key; run PoC (§11).
- Decide artifact backend default: keep MinIO/S3; Archil opt-in per org (`CADELORA_ARTIFACT_BACKEND=archil` or per-org binding).

### Phase 1 — Artifact storage adapter (P0, ~3–5 days)
- Add `internal/artifacts/archil_store.go` + `archil_control.go`; env/config; `/status` probe; migration adding `cadelora.artifacts.backend` + `cadelora.storage_bindings`/org disk columns.
- Wire upload-intent → Archil PUT → SHA-256 verify → `ready`; download stream via `cadelora-api`; staging timeout → DELETE.
- Feature flag + shadow mode: dual-write new artifacts to MinIO and Archil, verify checksums/reads, compare latency; keep MinIO authoritative until parity proven.
- Extend GDPR erasure (`cadelora-admin` + API) and audit logs; add `archil` health/metrics/alerts.
- Rollback: flip flag back to MinIO; no data loss (dual-write or backfill reverse).

### Phase 2 — Per-org provisioning + backfill (~2–4 days)
- `cadelora-admin provision-archil-disk --org-id` (or lazy provision on first upload); store disk ID/region; issue per-org S3 creds into secrets manager with TTL/rotation; revoke on offboarding.
- Backfill existing `cadelora.artifacts` objects from MinIO/S3 → Archil (`cadelora-admin backfill-artifacts --dry-run` then `--apply`), verify SHA-256, switch reads org-by-org; keep MinIO read fallback during migration.
- Choose managed vs BYOB per deployment: for prod artifact retention with portability, point each org disk at the existing S3/MinIO bucket via data source (`bucketPrefix` per org or separate buckets; note one data source per disk, async sync to bucket, strongly consistent reads via Archil S3 API). Keep managed disks for workspace/checkpoint features.

### Phase 3 — Workspaces + checkpoints/branches per attempt (P1, ~1 week)
- New `cadelora.workspaces`/`cadelora.workspace_branches`; on attempt start create branch from pre-attempt checkpoint; workers read/write via S3 API or mount/exec; scheduler GCs expired branches/checkpoints (note: individual branch/checkpoint deletion currently unsupported by Archil — plan disk lifecycle accordingly, e.g., workspace disks with bounded retention or delete whole disk).
- Console surfaces artifacts/workspaces with existing 8-state matrix; audit actions.

### Phase 4 — Sandboxes default-on metered add-on (committed; superseded from P2/opt-in)
- Ship sandbox service + `cadelora.sandboxes`/`cadelora.sandbox_policies`/`cadelora.sandbox_commands`/`cadelora.sandbox_files`/usage meters; `ARCHIL_SANDBOXES_ENABLED=true` default with graceful not-configured degrade; workspace policy can disable/restrict; plan allowances + Cadelora add-on rates + Stripe metered SKU `sandbox_usage_addon`; server-computed cost preview before start; `RunBudget` + workspace/org budgets + concurrency caps; mid-run auto-pause/stop.
- Add `archil-exec` / `archil-sandbox` handler mode in `cadelora-worker` (or a separate `il-runner`): `RunBudget` pre-check → dispatch `disk.exec` (≤5 min) or sandbox create/exec with per-attempt disk mount + deny-by-default egress + credential brokering → report result/effect evidence with existing fencing token; workers get only short-lived scoped runtime tokens, never `ARCHIL_API_KEY`; enforce timeouts/chunking and cleanup (stop/pause/delete).
- Expose AI/MCP + Ask Cadelora sandbox tools (`list_sandboxes`, `create_sandbox`, `run_in_sandbox`, `get_sandbox`, `pause_sandbox`, `resume_sandbox`, `stop_sandbox`, `delete_sandbox`, `upload_sandbox_file`, `list_sandbox_files`) with scopes `sandbox:read|write|run`, cost-preview confirmation, caps, and audit; console screens CD-168..173; keep default trusted workers unchanged.

### Phase 5 — Production hardening & exit plan
- Terraform for baseline disks/tokens; optional CSI only for dedicated node pools (not `restricted` control-plane pods); KMS/secret rotation; OTel dashboards/alerts; runbooks for Archil outage (fallback to MinIO/S3), 429 capacity, quota, erasure verification; document subprocessor/DPA; exit strategy (BYOB bucket + OCI images + S3 API export, per Archil data-ownership docs).

---

## 11. Minimal MVP proof-of-concept (concrete steps/commands)

**Goal:** Prove Archil S3 API + serverless exec + sandbox + erasure semantics against a disposable disk, then validate a Go adapter against Cadelora's artifact contract. No production code changes in the PoC.

**Prereqs:** Archil account/API key; Node.js 22.19+ or curl; optionally AWS CLI and Go 1.24; Linux/WSL2 only if testing FUSE mount.

```bash
# 1) Configure
export ARCHIL_API_KEY="key-..."          # from console.archil.com/api-keys
export ARCHIL_REGION="aws-us-east-1"
export ARCHIL_CONTROL="https://control.green.us-east-1.aws.prod.archil.com"
export ARCHIL_S3="https://s3.green.us-east-1.aws.prod.archil.com"

# 2) Verify plan/key/limits (default usage window is 7 days; see /api-reference/billing/get-usage)
curl -s -H "Authorization: Bearer $ARCHIL_API_KEY" "$ARCHIL_CONTROL/api/billing/subscription" | jq
curl -s -H "Authorization: Bearer $ARCHIL_API_KEY" "$ARCHIL_CONTROL/api/billing/usage" | jq

# 3) Create disposable disk (record dsk-... and one-time token)
npx disk create cadelora-poc
export DISK_ID="dsk-xxxxxxxxxxxxxxxx"

# 4) Serverless exec sanity + persistence
npx disk exec "$DISK_ID" "printf 'region,revenue\\nwest,120\\neast,95\\n' > sales.csv && python3 -c \"import csv,collections;print(sum(int(r['revenue']) for r in csv.DictReader(open('sales.csv'))))\""
npx disk exec "$DISK_ID" "cat sales.csv"   # proves files persist across fresh microVMs

# 5) Create disk-scoped S3 creds (secret shown once)
curl -s -X POST -H "Authorization: Bearer $ARCHIL_API_KEY" -H "Content-Type: application/json" \
  -d '{"type":"s3","nickname":"poc","ttl":"24h"}' "$ARCHIL_CONTROL/api/disks/$DISK_ID/users" | jq
export AWS_ACCESS_KEY_ID="<s3AccessKeyId>"
export AWS_SECRET_ACCESS_KEY="<s3SecretKey>"
export AWS_REQUEST_CHECKSUM_CALCULATION=when_required

# 6) S3 API contract: put/get/list/range/delete with checksum when_required + path-style
aws s3 cp sales.csv "s3://$DISK_ID/artifacts/org_demo/a1.csv" --endpoint-url "$ARCHIL_S3"
aws s3api list-objects-v2 --bucket "$DISK_ID" --prefix artifacts/ --endpoint-url "$ARCHIL_S3"
aws s3 cp "s3://$DISK_ID/artifacts/org_demo/a1.csv" - --endpoint-url "$ARCHIL_S3"
aws s3 rm "s3://$DISK_ID/artifacts/org_demo/a1.csv" --endpoint-url "$ARCHIL_S3"

# 7) Share URL (browser download without credentials)
curl -s -X POST -H "Authorization: Bearer $ARCHIL_API_KEY" -H "Content-Type: application/json" \
  -d '{"key":"sales.csv","expiresIn":600}' "$ARCHIL_CONTROL/api/disks/$DISK_ID/share" | jq

# 8) Sandbox with deny-all egress + mounted disk (Node 22.19+)
cat > poc.mjs <<'EOF'
import * as archil from "disk";
const disk = await archil.getDisk(process.env.DISK_ID);
const sbx = await archil.createSandbox({
  name: "cadelora-poc",
  baseImage: "python:3.13",
  vcpuCount: 1, memSizeMiB: 2048,
  mounts: [{ disk: disk.id, path: "/mnt/archil" }],
  network: { egress: { default: "deny" } },
});
const r = await sbx.exec("python3 -c 'print(open(\"/mnt/archil/sales.csv\").read())'");
console.log(r.exitCode, r.stdout);
await sbx.pause();
await sbx.resume();
console.log((await sbx.exec("echo resumed")).stdout);
await sbx.stop();
await sbx.delete();
EOF
DISK_ID="$DISK_ID" node poc.mjs

# 9) Go S3 adapter smoke test (paste §7.3 into a temp module)
mkdir -p /tmp/archil-go && cd /tmp/archil-go
go mod init poc && go get github.com/aws/aws-sdk-go-v2/service/s3 github.com/aws/aws-sdk-go-v2/credentials github.com/aws/aws-sdk-go-v2/config
# write main.go using NewS3Store + PutArtifact/GetArtifact/DeletePrefix, run with env above

# 10) Cleanup: revoke S3 user + delete sandbox/disk
curl -s -X DELETE -H "Authorization: Bearer $ARCHIL_API_KEY" "$ARCHIL_CONTROL/api/disks/$DISK_ID/users/s3/<identifier>"
npx disk delete "$DISK_ID"
```

**PoC acceptance criteria (record as evidence):**
- `npx disk list` works; `disk.exec` output persists across calls; stdout/stderr/exit code/timing observed.
- S3 Put/Get/List/Range/Delete succeeds with `AWS_REQUEST_CHECKSUM_CALCULATION=when_required` and path-style; SHA-256 matches; no `501 NotImplemented`.
- Share URL downloads without creds and expires; delete makes it 404.
- Sandbox with `default: "deny"` blocks outbound network; mounted disk read/write persists across pause/resume; stop/delete cleans up.
- Go adapter passes Cadelora artifact contract: 10 MiB cap, SHA-256 verify, `artifacts/{org_id}/{artifact_id}` key, prefix delete for erasure.
- Latency/cost recorded: disk create (~9 ms p50 expected), exec queueMs, first vs warm call, storage/egress/call counters in `/api/billing/usage`.
- (Optional WSL2/Linux) `archil mount` + `archil checkpoints create` + `archil branches create` works; note checkpoint/branch deletion unsupported.

---

## 12. Risks and alternatives

| Risk | Impact | Mitigation |
|---|---|---|
| **"Pro" plan doesn't exist publicly / plan limits unknown** | Wrong capacity/cost assumptions | Call `/api/billing/subscription`; map actual limits; budget for Developer ($10 min, 20 sandboxes, 1,000 disks) or Team ($500 min, 250 sandboxes, 25k disks) |
| **Persistent sandbox cost vs Cadelora COGS** | Margin loss on Pro ($49) | Sandboxes are default-on but metered paid add-on above small included allowance (Free hard-stop; Pro 2 hr + 2,500 calls; Team 10 hr + 25,000 calls; overage ~2.5x COGS); cost preview before start; use `disk.exec` for ≤5-min steps; idle auto-pause 30 min + 24h ceiling; `RunBudget` + workspace/org budgets + concurrency caps; stop/pause/delete Never-Paywall |
| **Egress $0.07/GB + archive $0.025/GB-mo** | Surprise bill, especially external mounts / cross-region workers | Co-locate `cadelora-api`/workers in disk region; use BYOB for artifact retention (no archive fee, data stays in your bucket); monitor usage API |
| **No Go SDK** | Build/maintenance of REST client | Thin internal client (§7.2) with contract tests against live API; use AWS SDK Go v2 for S3; pin API behavior via PoC |
| **S3 API limitations** (no bucket policies/lifecycle/versioning, no `UploadPartCopy`, path-style only, `when_required` checksums, CORS allowlist via support, no `ListBuckets`, 5 GiB PutObject) | Feature gaps for generic S3 use | Keep Cadelora's own auth/streaming/retention logic; use `PutObject`/multipart/`DeleteObjects`; avoid server-side multipart copy; test checksum env in CI; request CORS allowlist if browser presigned URLs needed |
| **Branches/checkpoints share credentials; no branch/checkpoint delete yet** | Tenant isolation risk; storage accumulation | One disk per tenant/org; branches only within tenant for attempts; bounded workspace disk lifecycle/whole-disk deletion; track retention |
| **BYOB checkpoints/branching only on Enterprise; async bucket sync** | Can't branch BYOB on Developer/Team; direct bucket reads can be stale | Use managed disks for branch/workspace features; read via Archil S3 API for strong consistency; BYOB for plain artifacts/portability |
| **Compute only in AWS public regions (exec/sandboxes)** | EU/GCP deployments can't run compute locally | Storage in `gcp-us-central1` or `eu-west-1`; compute in AWS `eu-west-1` for EU; BYOC on Enterprise |
| **Vendor dependency / exit** | Lock-in | BYOB bucket (ordinary objects), standard OCI images, S3 API export, mount portability to E2B/Daytona/Modal/K8s; Terraform; keep MinIO/S3 fallback |
| **Availability/outage or 429 capacity** | Artifact/exec failures | Circuit breaker/timeouts; fallback to MinIO/S3; retry with backoff; alerting; status.archil.com; don't make local boot depend on Archil |
| **Security/compliance scope** | DPA/BAA only Enterprise; logs may include paths | Document subprocessor; region selection; avoid PHI unless Enterprise BAA; scrub secrets/logs; KMS-envelope credentials; per-disk least privilege |
| **Sandbox lifecycle maintenance (`pause`/`failed` events)** | Lost in-memory state | Persist all durable state to mounted disk; handle resume/restart; checkpoint before long work; idempotent effects + fencing in Cadelora |

**Alternatives if Archil doesn't fit:** stay with MinIO/S3 + AWS S3 (artifact storage) and E2B/Daytona/Modal or self-hosted Firecracker (sandboxes); JuiceFS/EFS/FSx for shared POSIX; Temporal for workflow orchestration (not needed for Cadelora's V1); managed Postgres/Redis (RDS/ElastiCache) for control plane. Archil's differentiator is per-tenant fast disks + Firecracker exec/sandbox + strongly consistent S3 API in one primitive set.

---

## 13. Prioritized checklist

### P0 — Validate & artifact backend (MVP)
- [ ] Verify Archil plan/limits via `GET /api/billing/subscription`; document whether "Pro" = Developer/Team/legacy.
- [ ] Choose region (`aws-us-east-1` / `aws-us-west-2` / `aws-eu-west-1`; compute only AWS).
- [ ] Run PoC (§11): disk create, S3 put/get/list/delete with `when_required`, `disk.exec`, share URL, sandbox deny-egress + mount, cleanup.
- [ ] Decide managed vs BYOB per environment (managed for checkpoints/branches; BYOB S3/MinIO for artifact portability).
- [ ] Add `internal/artifacts/archil_store.go` (AWS SDK Go v2, path-style, checksum when_required) + `archil_control.go` REST client.
- [ ] Add config/env (`CADELORA_ARTIFACT_BACKEND`, `ARCHIL_*`), keep MinIO default; update `.env.example`.
- [ ] Migration: `cadelora.artifacts.backend`, `cadelora.storage_bindings`/`cadelora.orgs.archil_disk_id`, region/state; never store raw secrets in PG.
- [ ] Wire upload-intent → PUT → SHA-256 verify → `ready`; download stream via `cadelora-api`; staging timeout delete.
- [ ] Extend GDPR erasure: revoke creds, delete disk/prefix, receipt counts; audit log.
- [ ] `/status` Archil probe + OTel metrics/alerts; scrub Archil secrets in logs.
- [ ] Shadow/dual-write artifacts, verify checksum/latency parity, then flip feature flag per org.
- [ ] Add rollback runbook (flag back to MinIO/S3).

### P1 — Per-org provisioning, backfill, workspaces
- [ ] Per-org disk provisioning (`cadelora-admin provision-archil-disk` or lazy) + S3 credential rotation/TTL + revoke on offboarding.
- [ ] `cadelora-admin backfill-artifacts --dry-run/--apply` from MinIO/S3 → Archil with SHA-256 verification; reverse rollback path.
- [ ] `cadelora.workspaces`/`cadelora.workspace_branches`; branch per attempt from checkpoint; scheduler GC/retention (mind no branch/checkpoint delete API).
- [ ] Console artifacts/workspaces states + audited short-TTL share links (or stream-only).
- [ ] Optional Terraform provider for baseline disks/tokens; optional CSI only on dedicated node pool.

### P1/P2 — Sandboxes default-on metered add-on (committed; superseded from opt-in)
- [ ] `ARCHIL_SANDBOXES_ENABLED=true` default; workspace `cadelora.sandbox_policies` (enable/AI/images/egress/budget/concurrency/size/session); plan allowances (Free 30 min + 250 calls hard-stop, Pro 2 hr + 2,500, Team 10 hr + 25,000, Enterprise custom) and Cadelora add-on rates (`$0.14/vCPU-hr + $0.05/GiB-hr`, `$0.25/1,000` exec calls, `$0.50/GiB-mo` storage, `$0.15/GB` egress) + Stripe metered SKU `sandbox_usage_addon`.
- [ ] `archil-exec`/`archil-sandbox` handler mode in `cadelora-worker`/`il-runner`; `RunBudget` + budget/concurrency pre-check; 5-min `disk.exec` or 24h persistent session; default 30 min idle pause; cost preview before start.
- [ ] Deny-by-default egress + credential brokering/`forward_url` to Cadelora gateway; never expose `ARCHIL_API_KEY`/tenant creds in sandbox; worker gets only short-lived scoped runtime token.
- [ ] Map sandbox vCPU-seconds/GiB-seconds/exec calls/storage/egress into `cadelora.usage_events`/COGS; workspace/org budget caps; mid-run auto-pause/stop; 70/85/95% alerts; reconcile with Archil billing usage.
- [ ] AI/MCP + Ask Cadelora sandbox tools with scopes `sandbox:read|write|run`, cost-preview confirmation, caps, audit; screens CD-168..173; stop/pause/delete cleanup; orphan GC; failure/resume handling; effect evidence + fencing preserved; stop/pause/delete Never-Paywall.

### P3 — Hardening & scale
- [ ] Usage/billing API dashboards + cost alerts; egress/storage optimization (BYOB, region co-location, active-data awareness).
- [ ] Multi-region/residency plan; Team/Enterprise feature review (concurrent sandboxes 20→250, 25k disks, SOC2/Slack, DPA/BAA/BYOC).
- [ ] Subprocessor/DPA/privacy docs; incident runbook for Archil outage/429/keys; exit drill (export via S3 API / BYOB bucket).
- [ ] Load test at target org/artifact/sandbox concurrency; verify 5,000 clients/disk and S3 throughput assumptions.

---

## 14. Sources / links

**Archil product & pricing**
- Homepage: https://archil.com/ (markdown: https://archil.com/index.md)
- Pricing: https://archil.com/pricing (markdown: https://archil.com/pricing.md)
- Solutions: https://archil.com/solutions/agent-platforms, /solutions/ci-builds, /solutions/document-ai, /solutions/observability, /solutions/ml-training, /solutions/quant-research, /solutions/robotics, /use-cases/data-intensive
- LLM index: https://archil.com/llms.txt
- Trust center: https://security.archil.com/ ; Status: https://status.archil.com

**Archil docs (https://docs.archil.com/...)**
- Full docs dump used: https://docs.archil.com/llms-full.txt ; index: https://docs.archil.com/llms.txt
- Getting started: /getting-started/introduction, /getting-started/quickstart
- Admin/billing: /administration/billing, /administration/best-practices, /administration/organizations
- Concepts: /concepts/authorization, /concepts/branches-and-checkpoints, /concepts/data-sources, /concepts/metering, /concepts/sharing-disks
- Compute: /compute/serverless-execution, /compute/sandboxes/introduction, /compute/sandboxes/firewall, /compute/sandboxes/images, /compute/sandboxes/ssh-and-ports, /compute/search-files, /compute/ci-runners, /compute/sandboxes/desktops
- Disks/storage: /disks/access, /disks/files-and-objects, /disks/services, /disks/workspaces, /protocols/s3-api, /data-sources/s3-object-storage
- Guides: /guides/storage/per-tenant-storage, /guides/storage/mount-existing-bucket, /guides/apps/postgres, /guides/analytics/duckdb, /integrations/sqlite, /integrations/ai-sdk, /integrations/python-agent-tools
- Mounting: /mounting/linux, /mounting/macos, /mounting/containers, /mounting/docker-compose
- SDKs: /sdks/overview, /sdks/typescript, /sdks/python
- Reference: /reference/limits, /reference/regions, /reference/changelog, /reference/client-release-notes, /reference/archil-cli, /reference/disk-cli, /reference/csi-driver, /reference/terraform, /reference/data-ownership, /reference/byoc, /reference/troubleshooting
- Details: /details/architecture, /details/consistency, /details/security, /details/caching, /details/comparison, /details/support
- API reference: /api-reference/introduction, /api-reference/disks/create-disk, /api-reference/disks/get-disk, /api-reference/disks/list-disks, /api-reference/disks/delete-disk, /api-reference/disks/create-share-url, /api-reference/disks/prefetch-disk, /api-reference/disks/checkpoint-diff, /api-reference/disk-users/add-user, /api-reference/disk-users/remove-user, /api-reference/serverless-execution/exec-disk, /api-reference/serverless-execution/exec-multi, /api-reference/serverless-execution/grep-disk, /api-reference/sandboxes/create-sandbox, /api-reference/sandboxes/pause-sandbox, /api-reference/sandboxes/resume-sandbox, /api-reference/sandboxes/fork-sandbox, /api-reference/sandboxes/expose-sandbox-port, /api-reference/sandboxes/get-sandbox-usage, /api-reference/images/build-image, /api-reference/tokens/create-token, /api-reference/billing/get-subscription, /api-reference/billing/get-usage, /api-reference/billing/get-summary
- Apps: /apps/introduction, /apps/postgres
- Legal: /legal/subprocessors

**Cadelora repo references**
- `ARCHITECTURE.md`, `START_TODAY.md`, `BOOK_INTRO.md`, `research/98-cadelora-screen-index.md`
- `chapters/20-process-architecture-and-adrs.md` (binaries, ADRs, invariants)
- `chapters/32-schedule-batch-and-artifact-ddl.md` (`cadelora.artifacts`, staging/ready/purged lifecycle)
- `chapters/36-go-live-ops-email-breakglass-and-gdpr-erasure.md` (GDPR multi-store erasure, `/status`)
- `chapters/42-runbudget-hard-cap-and-cogs-protection.md` (`RunBudget` `402`, Redis Lua)
- `chapters/61-worker-control-and-enrollment-protocol.md` (zero-DB-DSN workers, gRPC/fencing)
- `chapters/63-batch-schedule-artifact-and-governance-api.md` (artifact upload-intent/download endpoints)
- `chapters/73-local-compose-stripe-mock-and-mailpit-setup.md` (MinIO local, `.env.example`, standalone boot)
- `chapters/80-benchmarks-cogs-and-capacity-envelope.md` (plan pricing, COGS $0.00025/min, margins)
- `chapters/81-aws-terraform-and-eks-pss-deployment.md` (S3 artifacts, EKS PSS/NetworkPolicy)
- `chapters/82-zero-downtime-migrations-and-pitr-recovery.md` (`reconcile-artifacts` in PITR)
- `chapters/85-security-hardening-and-threat-model.md` (secret custody, log scrubbing, S3 key builder)

---

## Decision update 2 (2026-12-17) — provider-agnostic storage and sandboxes

**Archil is now the reference/default provider, not the only provider.** This supersedes the single-provider framing in the sections above (and the earlier Decision update) wherever it implies Archil-only storage/sandbox selection or `CADELORA_ARTIFACT_BACKEND`/`ARCHIL_SANDBOXES_ENABLED` as the only switch.

1. **Provider-neutral interfaces:** artifact storage uses `ArtifactStore` (`Put/Get/Range/List/Stat/Delete/SignShareURL/Copy/Health`) with implementations for **Archil** (reference/default), **S3-compatible** (AWS S3, Cloudflare R2, Google Cloud Storage via S3 interop, MinIO), and **local filesystem** for dev. Sandboxes use `SandboxProvider` (`Create/Exec/Pause/Resume/Stop/Delete/Upload/Download/GetUsage/Cost/Health/Capabilities`) with implementations for **Archil** (reference/default), **Modal**, **Fly Machines**, **E2B**, and **Kubernetes/containerd/custom** (architecture-level). DB records `provider_id`/`region` per artifact/blob and sandbox; domain tables never hardcode Archil.
2. **Provider registry/config + credentials vault:** `cadelora.storage_providers`, `cadelora.sandbox_providers`, `cadelora.sandbox_profiles`, encrypted secret refs, health checks, and capability matrix drive selection. Only `cadelora-api`/`cadelora-admin` hold provider secrets; `cadelora-worker`, console, and sandboxes never do.
3. **Multi-provider + routing:** operators/customers can replace Archil with another provider or run multiple providers at the same time (regions, data residency, runtime/GPU needs, primary + fallback, per-customer routing, cost optimization, outage fallback). Routing rules support org/customer/region/file type/class/plan/profile, primary + ordered fallbacks, explicit pinning vs automatic, cost-aware and residency-aware selection, and **no silent cross-region data movement** (e.g. EU→Archil EU, US→S3 US; short commands→Archil, long/GPU→Modal).
4. **Migration/failover/metering/lock-in avoidance:** dual-write/copy/verify/switch/cutover/rollback with a per-artifact provider column; share links/downloads always authorize through `cadelora-api`; GDPR erasure across all providers; provider outage/failover semantics; normalized usage meters with provider cost vs billed add-on price/margin recorded for audit; open interfaces/export/exit drills keep Archil replaceable.
5. **Sandbox tools and UI:** `create_sandbox`/`run_in_sandbox` accept optional `provider` or `profile` (default routing policy), return resolved provider/profile + cost estimate, and respect admin allowed-provider policy; UI hides provider unless Advanced or user-chosen. New screens CD-174..177 cover Settings — Storage providers, Storage routing rules, Sandbox providers, and Create sandbox — Provider & runtime.
6. **Pricing unchanged as reference:** the Developer/Team Archil rates in this document remain the **reference pricing/COGS** for the Archil reference adapter. Other providers use their own cost models in `cadelora.*_providers.cost_model_json`; Cadelora's customer add-on price book remains normalized (`$0.14/vCPU-hr + $0.05/GiB-hr`, `$0.25/1,000` exec calls, `$0.50/GiB-mo` storage, `$0.15/GB` egress) with provider COGS and margin recorded separately.

**Authoritative contract:** `chapters/77-archil-artifact-storage.md` (provider-neutral storage/sandbox layer); tool schemas in `chapters/76-llm-mcp-integration.md` §4.4 and `chapters/79-in-app-ai-assistant.md` §3.4; screens CD-174..177 in `research/98-cadelora-screen-index.md` §15.
