# Cadelora Artifact Storage and Default-On Sandboxes — Provider-Agnostic Layer with Archil as Reference

Cadelora keeps PostgreSQL 18 (`tb` schema) as the sole authority for artifact metadata, sandbox metadata/lifecycle, retention, GDPR erasure, jobs, leases, provider registry/routing, and billing. **Both artifact storage and isolated sandboxes are provider-agnostic layers behind Cadelora-owned interfaces.** **Archil is the reference/default provider** — its S3-compatible API and serverless `disk.exec`/Firecracker sandboxes are the first production implementations — but operators and customers can replace Archil with another provider or run **multiple providers at the same time** (different regions, data residency, runtime/GPU needs, primary + fallback, per-customer routing, cost optimization, provider outage fallback). No provider is hardcoded into the artifact or sandbox domain model.

- **Artifact storage (default-on):** bounded artifact/payload bytes are written through the provider-neutral `ArtifactStore` interface (`internal/artifacts`). Implementations include **Archil** (reference/default), **S3-compatible** stores (AWS S3, Cloudflare R2, Google Cloud Storage via S3 interop, MinIO), and **local filesystem** for development. Every artifact/blob row records its `provider_id` and `region`; routing is data/config-driven, never inferred from an Archil-only column.
- **Isolated sandboxes/VMs (default-on, metered add-on):** sandboxes are **enabled by default for every workspace** as a **metered paid add-on** above any included allowance. They run through the provider-neutral `SandboxProvider` interface (`internal/sandboxes`/`internal/sandbox` service) with implementations for **Archil** (reference/default), **Modal**, **Fly Machines**, **E2B/E2B-compatible** APIs, and **Kubernetes/containerd/custom** runtimes (architecture-level). Sandbox profiles (runtime, size, duration, GPU) resolve to providers by policy and capability.
- **Local standalone boot** keeps MinIO (or local filesystem) as the default artifact backend and needs no Archil account. When no sandbox provider is configured/healthy, sandbox calls return a clear unavailable error and `/status` reports `sandboxes.providers=not_configured` (compatibility alias `archil.sandboxes=not_configured`) instead of breaking boot.

> **Legacy internal names:** Blueprint contracts retain `cadelora_` schema prefixes, `cadelora-api`/`cadelora-admin` service names, and `CADELORA_*` environment variables. The product name is **Cadelora**. In this chapter `cadelora-api` is the Cadelora API process (blueprint binary `cmd/cadelora-api`), `cadelora-admin` is the Cadelora admin/ops process (`cmd/cadelora-admin`), and `cadelora-worker` is the zero-DB-credential worker (`cmd/cadelora-worker`).

## 1. Scope and Integration Decision

| Priority | Integration | Why |
|---|---|---|
| **P0** | **Provider-neutral artifact / large-payload storage** behind `internal/artifacts` with `ArtifactStore`; **Archil** is the reference/default implementation (one Archil disk per org/tenant where Archil is selected, accessed over its S3 API from `cadelora-api`) | Directly maps to existing `cadelora.artifacts` upload-intent → SHA-256 verify → `ready` flow; strongly consistent read-after-write; per-disk credential isolation matches Cadelora's tenant model; small surface with feature-flag rollback and drop-in S3-compatible/local implementations. |
| **P0/P1 — committed, default-on** | **Provider-neutral isolated sandboxes / VMs** for every workspace through `SandboxProvider`: short-lived `exec`/`disk.exec` (`<=5 min`) and persistent sandboxes/VMs (`<=24h`, pause/resume/stop/delete), with deny-by-default egress, credential brokering, cost preview, metered add-on billing, and AI/MCP tools. Archil is the reference/default compute provider; Modal/Fly/E2B/Kubernetes/custom are replaceable or simultaneous alternatives. | Committed capability, not tied to one vendor. Any workspace can create/run an isolated VM when needed; capability is on by default (`CADELORA_SANDBOXES_ENABLED=true`, legacy alias `ARCHIL_SANDBOXES_ENABLED=true`), while usage is metered above included allowance so it is never unlimited free. Fencing, retries, `RunBudget`, cost caps, confirmation, and effect evidence stay in Cadelora. |
| **P1 — optional** | **Per-job/per-tenant durable workspaces + checkpoints/branches per attempt** on any storage/sandbox provider that exposes the needed capability | Optional capability for AI/compute ICPs: retry attempts branch from a pre-attempt checkpoint instead of re-running from scratch; backend and workers share files via provider-neutral object API or mount. Capability is declared in the provider capability matrix. |
| **Not recommended** | Replacing PostgreSQL 18, Redis 7, NATS, or primary queues; using storage services as control-plane DB/Redis; treating branches as a tenant security boundary; hardcoding a single storage or sandbox vendor into domain tables | Violates Cadelora invariants (`FORCE RLS` five-role isolation, zero-DB-credential workers, standalone boot, provider replaceability) and provider guidance. |

Design principles:
1. **PostgreSQL remains source of truth** for `cadelora.artifacts`, `cadelora.artifact_blobs`, `cadelora.sandboxes`, `cadelora.sandbox_policies`, `cadelora.storage_providers`, `cadelora.sandbox_providers`, routing rules, org/tenant mapping, provider resource IDs, states, retention, metering, and erasure receipts. Providers store bytes and run microVMs/sandboxes, never lease/queue/billing authority.
2. **Provider-neutral domain model; Archil is reference/default only.** Artifact and sandbox tables store `provider_id`, `region`, and provider resource references. Domain logic calls `ArtifactStore` / `SandboxProvider`; no `archil_*` column or `ARCHIL_*` env var is required for core behavior.
3. **One tenant boundary per provider resource.** Where a provider supports disks/buckets/namespaces (e.g. Archil disk per org, S3 prefix/bucket per org), credentials are scoped to that org/tenant resource; never share one disk/bucket namespace across untrusted orgs and never treat a branch as a security boundary. Sandboxes mount only their own org/tenant workspace or an ephemeral scratch volume.
4. **Only `cadelora-api`/`cadelora-admin` hold provider secrets.** All provider credentials/API keys (Archil or any other provider) live in the encrypted credential vault/secret manager and are resolved only by `cadelora-api`/`cadelora-admin`. `cadelora-worker`, the console, and sandboxes never receive account-wide provider keys. Workers receive scoped, short-lived runtime tokens or mounts only when executing a job-bound sandbox.
5. **Preserve zero raw bucket URLs.** Browser downloads stream through `cadelora-api` after auth + SHA-256 verification, or a short-TTL signed/share URL may be minted through the provider adapter only after authorization and audit logging. Never return provider credentials or raw bucket endpoints to browsers.
6. **Provider registry + default-on capability.** A data/config-driven provider registry (`cadelora.storage_providers`, `cadelora.sandbox_providers`) and routing rules select providers per org/customer/region/file type/plan/class/profile. Legacy `CADELORA_ARTIFACT_BACKEND` and `ARCHIL_SANDBOXES_ENABLED` remain bootstrap/compat aliases, not the only switch. Sandboxes are governed by workspace `cadelora.sandbox_policies` (admin can disable or restrict) and plan controls; absence of any healthy sandbox provider degrades gracefully without breaking standalone boot.
7. **Default-on is not unlimited free.** Every sandbox start/run returns a server-computed cost preview, debits plan included allowance first, then bills the metered add-on, and is blocked by `RunBudget`/budget/concurrency caps before billable compute starts. Pricing is normalized across providers: provider COGS vs billed add-on price is recorded separately for margin and audit.
8. **No silent cross-region data movement.** Routing/fallback is residency-aware and explicit. Data never leaves its pinned region or residency boundary because a provider is degraded or cheaper; failover is limited to eligible providers in the same allowed region/residency unless an authorized operator explicitly changes policy.

## 2. Architecture and Data Flow

```mermaid
flowchart LR
  subgraph "Cadelora control plane (unchanged authority)"
    API["cadelora-api / cadelora-api :8090\nartifact + sandbox endpoints, RunBudget"]
    SCH["cadelora-scheduler / cadelora-scheduler\nstaging GC, provider health, orphan GC"]
    ADMIN["cadelora-admin / cadelora-admin\nmigrations, provider registry, GDPR erasure, backfill"]
    PG[("PostgreSQL 18 tb schema\ncadelora.artifacts + cadelora.artifact_blobs\ncadelora.sandboxes + provider registry/routing")]
    REDIS[("Redis 7\nRunBudget counters")]
    NATS["NATS JetStream"]
    REG["Provider Registry & Routing\ncapabilities, health, cost, residency"]
    VAULT[("Encrypted credential vault\nKMS/Secrets Manager refs")]
    API --> PG
    API --> REDIS
    API --> REG
    REG --> VAULT
    SCH --> PG
    SCH --> NATS
    ADMIN --> PG
    ADMIN --> REG
  end
  subgraph "Cadelora execution"
    W["cadelora-worker / cadelora-worker\nzero DB DSN, fencing_token"]
    W -->|"gRPC WorkerService"| API
  end
  subgraph "Storage providers (selectable; Archil reference/default)"
    ARCHIL_S3[("Archil S3 API\ndisk per org/tenant")]
    S3C[("S3-compatible\nAWS S3 / R2 / GCS / MinIO")]
    LOCAL[("Local filesystem\ndev only")]
  end
  subgraph "Sandbox providers (selectable; Archil reference/default)"
    ARCHIL_CP["Archil control plane\ndisk.exec + Firecracker sandboxes"]
    MODAL["Modal"]
    FLY["Fly Machines"]
    E2B["E2B / compatible"]
    K8S["Kubernetes / containerd / custom"]
  end
  API -->|"ArtifactStore\nPut/Get/Range/List/Stat/Delete\nSignShareURL/Copy/Health"| ARCHIL_S3
  API --> S3C
  API --> LOCAL
  API -->|"SandboxProvider\nCreate/Exec/Pause/Resume/Stop/Delete\nUpload/Download/GetUsage/Cost/Health/Capabilities"| ARCHIL_CP
  API --> MODAL
  API --> FLY
  API --> E2B
  API --> K8S
  SCH -->|"Health probes + GC"| ARCHIL_S3
  SCH -->|"Health probes + orphan GC"| ARCHIL_CP
  W -.->|"job-bound sandbox only:\nshort-lived scoped runtime token"| ARCHIL_CP
  ARCHIL_CP -.->|"deny-by-default egress +\ncredential brokering"| EXT["Approved external APIs"]
```

### 2.1 Storage Provider Interface — `ArtifactStore`

`internal/artifacts` owns one provider-neutral interface. The legacy high-level helpers (`PutStaging`, `Get`, `Head`, `Delete`, `DeletePrefix`, `List`) are thin wrappers over these primitives so existing upload/download/retention callers do not change.

```go
package artifacts

import (
	"context"
	"time"
)

type PutOptions struct {
	MediaType   string
	SHA256Hex   string // optional precondition for verify-on-write
	ContentType string
	Metadata    map[string]string
}

type ObjectInfo struct {
	Key         string
	Size        int64
	SHA256Hex   string
	MediaType   string
	ETag        string
	VersionID   string
	ModifiedAt  time.Time
	ProviderID  string
	Region      string
}

type ShareOptions struct {
	TTL         time.Duration // capped by policy, e.g. minutes..hours
	Method      string        // GET | HEAD
	Disposition string
}

type Range struct {
	Offset int64
	Length int64
}

type ArtifactStore interface {
	// Put writes bytes at key (scoped to org/tenant prefix) and returns verified metadata.
	Put(ctx context.Context, key string, body []byte, opts PutOptions) (ObjectInfo, error)
	// Get returns the full object bytes (bounded by caller to <=10 MiB + 1).
	Get(ctx context.Context, key string) ([]byte, ObjectInfo, error)
	// Range returns a byte range for streaming/partial reads without buffering the full object.
	Range(ctx context.Context, key string, r Range) ([]byte, ObjectInfo, error)
	// List returns object metadata under a prefix with pagination/continuation.
	List(ctx context.Context, prefix string, cursor string, limit int) ([]ObjectInfo, string, error)
	// Stat returns existence, size, checksum and metadata without reading bytes.
	Stat(ctx context.Context, key string) (ObjectInfo, bool, error)
	// Delete removes one object; idempotent on missing objects.
	Delete(ctx context.Context, key string) error
	// SignShareURL mints a short-TTL download URL when the provider supports it.
	// Callers must authorize + audit first; cadelora-api may instead stream bytes itself.
	SignShareURL(ctx context.Context, key string, opts ShareOptions) (string, time.Time, error)
	// Copy copies within the provider (or server-side when supported); used by backfill/dual-write.
	Copy(ctx context.Context, srcKey, dstKey string) (ObjectInfo, error)
	// Health probes provider reachability/auth/capacity for /status and routing.
	Health(ctx context.Context) (ProviderHealth, error)
}
```

**Implementations (at least):**

| Implementation | Status | Notes / capability differences |
|---|---|---|
| **Archil** (`archil_store.go` + `archil_control.go`) | **Reference / default** | S3 API path-style only; bucket name = disk ID (`dsk-...`), branch bucket = `dsk-...<branch>`; region-specific endpoint; supports `HeadBucket`, `GetBucketLocation`, `ListObjectsV2`, `GetObject` (Range/If-Match/versionId), `HeadObject`, `PutObject`, `DeleteObject`, `DeleteObjects` (1000), `AppendObject` (`<=1 MiB`), `CopyObject` (same disk `<=5 GiB`), multipart, SigV4 presigned URLs, share URLs (`1s..7d`). Limitations: no `ListBuckets`, no `UploadPartCopy`, no S3 versioning/object-lock/ACL/tags/lifecycle/bucket policies, no `aws-chunked` streaming uploads (force request checksums to `when_required`), only `/` delimiter, `.archil/` reserved, browser CORS allowlist requires Archil support. No official Go SDK: use AWS SDK for Go v2 for S3 + thin REST client for control plane; verify JSON casing against a live PoC before freezing. |
| **S3-compatible** | **Committed** | AWS S3, Cloudflare R2, Google Cloud Storage via S3 interop, MinIO (local default). Use AWS SDK Go v2 with per-provider endpoint/region/path-style/checksum settings. Capabilities vary: presigned URLs generally available; `CopyObject`/multipart limits vary; GCS/R2 may not support every header (`If-Match`, checksums); local MinIO is standalone default. Provider adapter normalizes errors and enforces `<=10 MiB` object ceiling. |
| **Local filesystem** | **Dev/test only** | Rooted directory under `var/artifacts`, key-safe path mapping, atomic temp-file rename, SHA-256 verification, `SignShareURL` returns a short-TTL `cadelora-api` streaming token (never a raw `file://` path). Never used in production multi-node deployments. |

**DB records provider id/region per artifact/blob; never hardcode Archil.** `cadelora.artifacts` carries the authoritative serving `provider_id`, `region`, and `blob_key`; `cadelora.artifact_blobs` records every physical copy (active/shadow/stale/purged) with its own `provider_id`, `region`, `bucket_or_disk_ref`, `object_key`, `sha256`, and `state`. Provider-specific resource IDs (e.g. Archil `disk_id`, S3 bucket/prefix) live in `cadelora.storage_providers`/`cadelora.storage_bindings` or `provider_resource_ref` — never in domain logic.

Archil S3 client requirements (reference adapter): path-style addressing, `aws.RequestChecksumCalculationWhenRequired` (Archil returns `501 NotImplemented` for `STREAMING-*`/`aws-chunked` bodies), `Get` limited to `10 MiB + 1` to enforce Cadelora's artifact ceiling, and key builder unchanged (`artifacts/{org_id}/{artifact_id}`). Backend selection resolves through routing rules (falling back to the registry default provider). On `429`/`503`/timeouts from any provider, return retryable `503 DEPENDENCY_UNAVAILABLE` with backoff/circuit breaker; never leak raw provider errors to clients.

### 2.2 Sandbox Provider Interface — `SandboxProvider`

```go
package sandbox

import (
	"context"
	"time"
)

type SandboxSpec struct {
	ProfileID     string            // runtime/size/duration/GPU profile resolved before provider call
	Mode          string            // persistent_vm | exec_session
	Image         string            // from policy allowlist
	VCPU          int
	MemMiB        int
	GPU           *GPURequest       // optional; provider capability required
	TTL           time.Duration
	IdleTTL       time.Duration
	MountOrgDisk  bool
	EgressPolicy  EgressPolicy      // deny-by-default + allowlist
	Env           map[string]string // non-secret only
	SecretBroker  []SecretBrokerRef
	MaxCostMinor  int64
	IdempotencyKey string
	OrgID         string
	TenantID      string
	JobID         string
	AttemptID     string
}

type ExecRequest struct {
	Command        string
	Cwd            string
	Timeout        time.Duration // provider-capped, e.g. <=5 min for short commands
	Env            map[string]string
	MaxOutputBytes int
}

type ExecResult struct {
	CommandID  string
	State      string
	ExitCode   *int
	Stdout     []byte
	Stderr     []byte
	Truncated  bool
	Duration   time.Duration
}

type UsageReport struct {
	ProviderID         string
	ProviderSandboxID  string
	VCPUSeconds        int64
	GiBSeconds         int64
	ExecCalls          int64
	StorageGiBSeconds  int64
	EgressBytes        int64
	ProviderCostMicros int64
	Currency           string
	AsOf               time.Time
}

type Capabilities struct {
	PersistentVM      bool
	ShortCommand      bool
	PauseResume       bool
	StopKeepDisk      bool
	FileUpload        bool
	FileDownload      bool
	SnapshotsForks    bool
	GPU               bool
	MaxVCPU           int
	MaxMemMiB         int
	MaxSessionSeconds int
	MaxExecSeconds    int
	Regions           []string
	DataResidency     []string
	EgressAllowlist   bool
	SecretBrokering   bool
	CustomImages      bool
}

type SandboxProvider interface {
	Create(ctx context.Context, spec SandboxSpec) (ProviderSandbox, error)
	Exec(ctx context.Context, providerSandboxID string, req ExecRequest) (ExecResult, error) // short command
	Pause(ctx context.Context, providerSandboxID string) error
	Resume(ctx context.Context, providerSandboxID string) (ProviderSandbox, error)
	Stop(ctx context.Context, providerSandboxID string) error
	Delete(ctx context.Context, providerSandboxID string) error
	UploadFile(ctx context.Context, providerSandboxID, path string, body []byte, mediaType string) (FileInfo, error)
	DownloadFile(ctx context.Context, providerSandboxID, path string) ([]byte, FileInfo, error)
	GetUsage(ctx context.Context, providerSandboxID string) (UsageReport, error) // usage + provider cost
	Health(ctx context.Context) (ProviderHealth, error)
	Capabilities(ctx context.Context) (Capabilities, error)
}
```

**Implementations (architecture-level):**

| Provider | Status | Mapping notes / limitations |
|---|---|---|
| **Archil** | **Reference / default** | `disk.exec` = short-lived `Exec` (`<=5 min`, fresh Firecracker microVM, disk mounted at `/workspace`; Archil term `/mnt/archil`); persistent Firecracker VM = `Create`/`Pause`/`Resume`/`Stop`/`Delete` (`<=24h`, default 30 min idle pause, durable root disk); `UploadFile`/`DownloadFile` via disk/S3 API or sandbox file API; `GetUsage` polls Archil usage/billing endpoints; egress firewall + credential brokering (`transform.headers`, `forward_url`). |
| **Modal** | **Replaceable / simultaneous** | Serverless containers/functions and Sandboxes with GPU support; map `Create`/`Exec`/`Stop`/`Delete`; pause/resume and persistent VM semantics depend on Modal sandbox/snapshot features; egress controls via network policies/proxies; file upload/download via filesystem APIs; usage from Modal billing/usage APIs. Use where long-running/GPU workloads or cost profile fit better. |
| **Fly Machines** | **Replaceable / simultaneous** | Firecracker-based Machines with fast start/stop, regions, persistent volumes; map `Create`/`Exec` (via machine exec/SSH or process), `Pause`/`Resume` (machine suspend/resume or stop/start semantics), `Delete`, file transfer via machine API/volume; egress via network policies/proxies; usage from Fly billing/machine metrics. |
| **E2B** | **Replaceable / simultaneous** | Firecracker sandboxes optimized for AI code execution; short-lived `Exec`, sandbox lifecycle, file upload/download, templates/custom images, pause/resume where supported; GPU/capability varies by plan/template; egress/secret controls via sandbox env/network policy; usage from E2B usage API. |
| **Kubernetes / containerd / custom** | **Architecture-level / self-hosted** | `SandboxProvider` backed by Kubernetes Pods/Jobs (gVisor/Kata/Firecracker via containerd shim), namespaces/NetworkPolicies for egress, PVCs/CSI for workspace disks, object storage for artifacts; pause/resume via checkpoint/restore where available or stop/start; file transfer via exec/copy or object store; usage from cAdvisor/metrics-server + cloud billing; custom adapters must implement the same interface, capability declaration, health, and metering contract. |

**Sandbox profiles** (`cadelora.sandbox_profiles`) decouple what the user/AI asks for from which provider runs it. A profile declares `profile_id`, `runtime`/`image_family`, `mode`, `vcpu`, `mem_mib`, `gpu` (optional), `max_duration_seconds`, `idle_ttl_seconds`, `storage_class`, `residency`/`region`, and `required_capabilities`. Resolution selects the first healthy provider matching policy + capabilities + residency + cost constraints; if the caller pins a provider/profile, policy validates it (see §4).

## 3. Provider Registry, Config, Credentials Vault and Capability Matrix

Provider management is **data/config-driven** and lives in the control plane:

- **`cadelora.storage_providers`** — one row per configured storage provider instance: `provider_id` (stable slug, e.g. `archil-eu`, `aws-s3-us`, `minio-local`, `local-dev`), `kind` (`archil|s3|gcs_s3|r2|minio|local_fs|custom`), `display_name`, `region`, `residency` (`us|eu|...`), `endpoint`, `config_json` (non-secret: path-style, bucket/disk template, checksum mode), `credential_secret_ref`, `credential_version`, `capabilities_json` (from adapter `Capabilities`/probe), `enabled`, `priority`, `health_status` (`healthy|degraded|unhealthy|unknown`), `last_health_at`, `cost_model_json` (per-GiB, egress, request pricing reference), `created_at`/`updated_at`.
- **`cadelora.sandbox_providers`** — one row per configured sandbox provider instance: `provider_id`, `kind` (`archil|modal|fly|e2b|kubernetes|custom`), `display_name`, `region`, `residency`, `endpoint`, `config_json` (non-secret), `credential_secret_ref`, `credential_version`, `capabilities_json` (vcpu/mem/GPU/max durations/pause-resume/regions), `enabled`, `priority`, `health_status`, `last_health_at`, `cost_model_json` (vCPU-hr, GiB-hr, exec call, storage, egress, GPU), `created_at`/`updated_at`.
- **`cadelora.sandbox_profiles`** — named profiles (e.g. `default-1vcpu`, `python-2vcpu-4gib`, `gpu-a10g`, `long-job-24h`) with required capabilities; profiles resolve to providers by policy/capability, never by hardcoded provider ID.
- **Encrypted secret refs:** provider credentials are stored in AWS Secrets Manager/KMS/Vault/K8s External Secrets; PostgreSQL stores only `credential_secret_ref` (+ key version/envelope metadata if a local envelope is used), never raw keys. Rotating a credential updates the vault and bumps `credential_version`; `cadelora-api`/`cadelora-admin` resolve it at call time and scrub it from logs.
- **Health checks:** `cadelora-scheduler`/`cadelora-api` probe each enabled provider on a schedule (and on error) via `Health(ctx)`; update `health_status`/`last_health_at`, emit OTel metrics and `/status` summary (`storage.providers`, `sandboxes.providers`), and feed routing eligibility. Repeated failures open a circuit breaker and mark degraded.
- **Capability matrix:** adapters return `Capabilities(ctx)` on registration/probe; registry stores the normalized matrix so routing can filter providers without provider-specific conditionals. Capabilities include: persistence, short command, pause/resume, stop-keeps-disk, file upload/download, snapshots/forks, GPU, max vCPU/mem/session/exec, regions/residency, egress allowlist, secret brokering, custom images.
- **Custody rule:** **only `cadelora-api`/`cadelora-admin` hold provider secrets** (resolved from vault). `cadelora-worker`, console, browser, and sandboxes never receive provider credentials; workers get only short-lived scoped runtime tokens/mounts for job-bound sandboxes.

## 4. Routing Policies

Routing decides which provider serves an artifact operation or sandbox profile. Rules are stored in `cadelora.storage_routing_rules` / `cadelora.sandbox_routing_rules` and evaluated by `cadelora-api` with a recorded decision (audit + optional `cadelora.routing_decisions` row for explainability). **Routing is deterministic, explainable, and residency-safe.**

### 4.1 Selectors and rule shape
Selectors (most-specific-wins with explicit precedence): `org_id`, `customer_id`/tenant, `region`/`residency`, `file_type`/`artifact_class` (e.g. `payload`, `artifact`, `export`, `sandbox_file`), `plan`, `sandbox_profile`, `runtime`/`gpu_required`, `class`/`storage_class`, and optional `cost_ceiling`. Each rule carries:
- `provider_id` (primary) and ordered `fallbacks[]` (provider IDs),
- `routing_mode`: `pinned` (always this provider; fail closed if unhealthy rather than moving data) or `auto` (ordered fallback among eligible providers),
- `allow_cross_region_fallback` (default **false**; only true with explicit operator policy and residency compatibility),
- `residency_constraint` / `allowed_regions[]`,
- `max_cost_per_unit`/cost preference (`cost_aware`), `priority`, `enabled`, `reason`, `updated_by`, timestamps.

Precedence: explicit org/customer pin → tenant/workspace rule → residency/region constraint → file type/class or sandbox profile/capability match → plan/class rule → platform default provider (reference default: Archil where configured, otherwise MinIO/S3-compatible/local for storage; Archil for sandboxes when healthy). A pinned rule never silently falls back across regions; an automatic rule may fall back only to eligible providers that satisfy residency, capability, health, and cost constraints.

### 4.2 Simultaneous multi-provider use
Multiple providers can be active at the same time — the registry is not a single global switch:
- **Residency/region split:** EU artifacts → Archil EU disk/region; US artifacts → S3 US bucket; sandbox profiles pinned to regional providers.
- **Workload split:** short commands (`exec_session`, `<=5 min`) → Archil `disk.exec`; long-running or GPU workloads → Modal/Fly/E2B/Kubernetes profile; storage-only artifacts → S3-compatible/R2/MinIO.
- **Primary + ordered fallback:** primary Archil, fallback S3-compatible in the same region; primary Modal, fallback Kubernetes/E2B if capability/residency matches. Fallback applies to new writes/new sandboxes; existing artifacts/sandboxes stay on their recorded provider unless an explicit migration runs.
- **Per-customer/per-org routing:** an Enterprise customer can pin `aws-s3-eu` + `modal-eu`, while another uses Archil default; BYOB/S3-compatible can be selected per org/tenant.
- **Cost-aware routing:** when policy allows multiple eligible providers, route to lowest expected normalized cost (including egress/region) within residency/capability constraints; record provider cost and billed price separately. Cost optimization never overrides residency/pinning.
- **Explicit pinning vs automatic:** API/UI/agent callers may explicitly pass `provider` (and/or `profile` for sandboxes) when allowed by policy; absent explicit choice, the routing policy resolves automatically. Explicit pinning is validated against `cadelora.sandbox_policies.allowed_providers`/storage policy and residency; denied pins return a policy error rather than silently rerouting. **No silent cross-region data movement:** if no eligible provider exists in the required region/residency, return a clear unavailable/policy error and degraded status, not a cross-region write.

## 5. Credential Custody and Tenant Isolation

1. **Provider key custody:** All provider secrets (`ARCHIL_API_KEY`, S3 access keys, Modal/Fly/E2B tokens, Kubernetes credentials) live only in `cadelora-api`/`cadelora-admin` runtime secrets (AWS Secrets Manager → K8s Secret, External Secrets, or vault) referenced by `credential_secret_ref`. Never in `cadelora-worker`, console, browser, logs, argv, or `.env.example`. Extend `ScrubLogString` ([Chapter 85](85-security-hardening-and-threat-model.md)) to redact `key-` Archil keys, disk tokens, S3 secret keys, share-URL tokens, and other provider token patterns.
2. **One tenant boundary per provider resource:** for Archil provision one disk per org/tenant; for S3-compatible use per-org/tenant bucket or prefix with scoped credentials; for sandbox providers use org/tenant namespaces/labels and never mount another org's workspace. Store provider resource references in `cadelora.storage_bindings`/`provider_resource_ref` or `cadelora.sandboxes.provider_resource_ref`. Never rely on POSIX permissions or subdirectories as isolation.
3. **Scoped runtime credentials:** `cadelora-api` requests short-TTL, resource-scoped credentials/tokens per org/tenant or per sandbox (Archil disk-scoped S3 credentials via `AddS3User`/`RemoveUser`, S3 STS/session credentials, provider sandbox tokens). Store only the credential identifier/reference in PostgreSQL, never raw secrets.
4. **Browser access:** stream artifact downloads through `cadelora-api` (which reads via the resolved `ArtifactStore`). If direct links are required, mint a provider share/signed URL only after org/tenant authorization, audit the event, cap TTL (minutes–hours), and never return provider credentials or raw bucket endpoints to the browser. Share links always go through `cadelora-api` authorization; they are not raw provider URLs exposed in UI.
5. **Default-on sandboxes:** provider microVMs/containers isolate tenants (own kernel or equivalent isolation per provider); use deny-by-default egress with explicit domain/CIDR allowlist from `cadelora.sandbox_policies`; inject secrets outside the sandbox with **credential brokering** from Cadelora's secret broker, never put provider API keys or tenant credentials inside the sandbox. Route approved model/API calls through a Cadelora gateway (`forward_url`/proxy) for logging/limits where the provider supports it. `cadelora-worker` receives a short-lived, per-sandbox runtime token/mount only for a job-bound sandbox after `cadelora-api` authorizes the attempt; it never holds provider account keys or a DB DSN.
6. **Sandbox isolation and limits:** one sandbox maps to one org/tenant and mounts only its own workspace volume or ephemeral scratch disk; never mount another org's volume and never treat a branch as a boundary. Restrict base images to `cadelora.sandbox_policies.allowed_images`, cap uploads at `<=10 MiB` per file, scan/redact command output before returning it to AI surfaces, delete the root disk on `delete_sandbox`, and keep paused/stopped sandboxes free of compute charges.
7. **Audit:** log provider create/update/delete, credential issue/revoke/rotate, routing rule changes, routing decisions, share URL mint, backfill/migration, erasure counts, and every sandbox lifecycle/command/file/budget event to `cadelora.audit_events` (`provider.registered|updated|disabled`, `provider.health_changed`, `routing.rule_updated`, `routing.decided`, `artifact.migrated`, `sandbox.created`, `sandbox.command.started|completed`, `sandbox.paused|resumed|stopped|deleted`, `sandbox.file.uploaded`, `sandbox.budget_exceeded`, `sandbox.policy.updated`).

## 6. DDL Sketches (Additive Migrations)

```sql
-- Provider registry: storage (Archil is a reference/default row, not hardcoded)
CREATE TABLE cadelora.storage_providers (
  provider_id            TEXT PRIMARY KEY, -- slug: archil-eu, aws-s3-us, minio-local, local-dev
  kind                   TEXT NOT NULL CHECK (kind IN ('archil','s3','gcs_s3','r2','minio','local_fs','custom')),
  display_name           TEXT NOT NULL,
  region                 TEXT NOT NULL,
  residency              TEXT NOT NULL DEFAULT 'default',
  endpoint               TEXT NULL,
  config_json            JSONB NOT NULL DEFAULT '{}'::jsonb, -- non-secret only
  credential_secret_ref  TEXT NULL, -- vault/KMS reference; never raw secret
  credential_version     INT NOT NULL DEFAULT 1,
  capabilities_json      JSONB NOT NULL DEFAULT '{}'::jsonb,
  cost_model_json        JSONB NOT NULL DEFAULT '{}'::jsonb,
  enabled                BOOLEAN NOT NULL DEFAULT TRUE,
  priority               INT NOT NULL DEFAULT 100,
  health_status          TEXT NOT NULL DEFAULT 'unknown'
                           CHECK (health_status IN ('healthy','degraded','unhealthy','unknown')),
  last_health_at         TIMESTAMPTZ NULL,
  created_at             TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE cadelora.sandbox_providers (
  provider_id            TEXT PRIMARY KEY,
  kind                   TEXT NOT NULL CHECK (kind IN ('archil','modal','fly','e2b','kubernetes','custom')),
  display_name           TEXT NOT NULL,
  region                 TEXT NOT NULL,
  residency              TEXT NOT NULL DEFAULT 'default',
  endpoint               TEXT NULL,
  config_json            JSONB NOT NULL DEFAULT '{}'::jsonb,
  credential_secret_ref  TEXT NULL,
  credential_version     INT NOT NULL DEFAULT 1,
  capabilities_json      JSONB NOT NULL DEFAULT '{}'::jsonb,
  cost_model_json        JSONB NOT NULL DEFAULT '{}'::jsonb,
  enabled                BOOLEAN NOT NULL DEFAULT TRUE,
  priority               INT NOT NULL DEFAULT 100,
  health_status          TEXT NOT NULL DEFAULT 'unknown'
                           CHECK (health_status IN ('healthy','degraded','unhealthy','unknown')),
  last_health_at         TIMESTAMPTZ NULL,
  created_at             TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE cadelora.sandbox_profiles (
  profile_id             TEXT PRIMARY KEY,
  display_name           TEXT NOT NULL,
  runtime                TEXT NOT NULL, -- image family/runtime, e.g. python, node, ubuntu, cuda
  mode                   TEXT NOT NULL CHECK (mode IN ('persistent_vm','exec_session','either')),
  vcpu                   INT NOT NULL CHECK (vcpu BETWEEN 1 AND 128),
  mem_mib                INT NOT NULL CHECK (mem_mib BETWEEN 256 AND 262144),
  gpu_json               JSONB NULL, -- optional {type, count, vram_gib}
  max_duration_seconds   INT NOT NULL CHECK (max_duration_seconds BETWEEN 60 AND 86400),
  idle_ttl_seconds       INT NOT NULL DEFAULT 1800 CHECK (idle_ttl_seconds BETWEEN 60 AND 86400),
  residency              TEXT NULL,
  required_capabilities  TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  enabled                BOOLEAN NOT NULL DEFAULT TRUE,
  created_at             TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Routing rules (most-specific-wins; pinned vs auto; ordered fallbacks)
CREATE TABLE cadelora.storage_routing_rules (
  rule_id                UUID PRIMARY KEY,
  org_id                 UUID NULL REFERENCES cadelora.orgs(org_id) ON DELETE CASCADE,
  tenant_id              UUID NULL REFERENCES cadelora.tenants(tenant_id) ON DELETE CASCADE,
  customer_id            TEXT NULL,
  region                 TEXT NULL,
  residency              TEXT NULL,
  artifact_class         TEXT NULL CHECK (artifact_class IS NULL OR artifact_class IN ('payload','artifact','export','sandbox_file','other')),
  plan_code              TEXT NULL,
  provider_id            TEXT NOT NULL REFERENCES cadelora.storage_providers(provider_id) ON DELETE RESTRICT,
  fallback_provider_ids  TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  routing_mode           TEXT NOT NULL DEFAULT 'auto' CHECK (routing_mode IN ('pinned','auto')),
  allow_cross_region_fallback BOOLEAN NOT NULL DEFAULT FALSE,
  allowed_regions        TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  cost_aware             BOOLEAN NOT NULL DEFAULT FALSE,
  max_cost_per_gib_micros BIGINT NULL,
  priority               INT NOT NULL DEFAULT 100,
  enabled                BOOLEAN NOT NULL DEFAULT TRUE,
  reason                 TEXT NULL,
  updated_by             UUID NULL,
  created_at             TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE cadelora.sandbox_routing_rules (
  rule_id                UUID PRIMARY KEY,
  org_id                 UUID NULL REFERENCES cadelora.orgs(org_id) ON DELETE CASCADE,
  tenant_id              UUID NULL REFERENCES cadelora.tenants(tenant_id) ON DELETE CASCADE,
  customer_id            TEXT NULL,
  region                 TEXT NULL,
  residency              TEXT NULL,
  profile_id             TEXT NULL REFERENCES cadelora.sandbox_profiles(profile_id) ON DELETE SET NULL,
  plan_code              TEXT NULL,
  provider_id            TEXT NOT NULL REFERENCES cadelora.sandbox_providers(provider_id) ON DELETE RESTRICT,
  fallback_provider_ids  TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  routing_mode           TEXT NOT NULL DEFAULT 'auto' CHECK (routing_mode IN ('pinned','auto')),
  allow_cross_region_fallback BOOLEAN NOT NULL DEFAULT FALSE,
  allowed_regions        TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  cost_aware             BOOLEAN NOT NULL DEFAULT FALSE,
  max_cost_per_hour_micros BIGINT NULL,
  priority               INT NOT NULL DEFAULT 100,
  enabled                BOOLEAN NOT NULL DEFAULT TRUE,
  reason                 TEXT NULL,
  updated_by             UUID NULL,
  created_at             TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Artifact provenance: provider id/region per artifact AND per physical blob
ALTER TABLE cadelora.artifacts
  ADD COLUMN provider_id TEXT NULL REFERENCES cadelora.storage_providers(provider_id) ON DELETE RESTRICT,
  ADD COLUMN region TEXT NULL,
  ADD COLUMN blob_key TEXT NULL;
-- Legacy cadelora.artifacts.backend (minio|s3|archil) is deprecated and mapped to provider_id at migration; new code uses provider_id.

CREATE TABLE cadelora.artifact_blobs (
  blob_id            UUID PRIMARY KEY,
  artifact_id        UUID NOT NULL REFERENCES cadelora.artifacts(artifact_id) ON DELETE CASCADE,
  org_id             UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE RESTRICT,
  provider_id        TEXT NOT NULL REFERENCES cadelora.storage_providers(provider_id) ON DELETE RESTRICT,
  region             TEXT NOT NULL,
  bucket_or_disk_ref TEXT NULL, -- provider resource ref (e.g. Archil disk id or S3 bucket)
  object_key         TEXT NOT NULL,
  sha256             CHAR(64) NOT NULL,
  byte_count         BIGINT NOT NULL CHECK (byte_count BETWEEN 0 AND 10485760),
  media_type         TEXT NULL,
  role               TEXT NOT NULL DEFAULT 'active' CHECK (role IN ('active','shadow','migrating','stale','purged')),
  state              TEXT NOT NULL DEFAULT 'ready' CHECK (state IN ('staging','ready','purged','missing')),
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  verified_at        TIMESTAMPTZ NULL,
  UNIQUE (provider_id, object_key)
);
CREATE INDEX idx_cadelora_artifact_blobs_artifact ON cadelora.artifact_blobs (artifact_id, role);

-- Generalize legacy per-org/tenant storage binding (kept for compatibility; provider-neutral columns)
CREATE TABLE cadelora.storage_bindings (
  binding_id             UUID PRIMARY KEY,
  org_id                 UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE RESTRICT,
  tenant_id              UUID NULL REFERENCES cadelora.tenants(tenant_id) ON DELETE RESTRICT,
  provider_id            TEXT NOT NULL REFERENCES cadelora.storage_providers(provider_id) ON DELETE RESTRICT,
  region                 TEXT NULL,
  provider_resource_ref  TEXT NULL, -- e.g. Archil disk id, S3 bucket/prefix; never a raw secret
  resource_state         TEXT NOT NULL DEFAULT 'active'
                           CHECK (resource_state IN ('provisioning','active','deleting','deleted','error')),
  key_prefix             TEXT NOT NULL DEFAULT 'artifacts',
  credential_secret_ref  TEXT NULL,
  created_at             TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (org_id, tenant_id, provider_id)
);

-- P1: per-attempt durable workspaces (provider-neutral resource ref)
CREATE TABLE cadelora.workspaces (
  workspace_id         UUID PRIMARY KEY,
  org_id               UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE RESTRICT,
  tenant_id            UUID NOT NULL REFERENCES cadelora.tenants(tenant_id) ON DELETE RESTRICT,
  job_id               UUID NOT NULL REFERENCES cadelora.jobs(job_id) ON DELETE CASCADE,
  provider_id          TEXT NOT NULL REFERENCES cadelora.storage_providers(provider_id) ON DELETE RESTRICT,
  region               TEXT NOT NULL,
  provider_resource_ref TEXT NOT NULL, -- e.g. Archil disk id or bucket/prefix
  state                TEXT NOT NULL CHECK (state IN ('active', 'checkpointed', 'expired', 'deleted')),
  retain_until         TIMESTAMPTZ NOT NULL,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE cadelora.workspace_branches (
  branch_id            UUID PRIMARY KEY,
  workspace_id         UUID NOT NULL REFERENCES cadelora.workspaces(workspace_id) ON DELETE CASCADE,
  attempt_id           UUID NOT NULL,
  branch_name          TEXT NOT NULL,
  base_checkpoint      TEXT NULL,
  state                TEXT NOT NULL CHECK (state IN ('creating', 'ready', 'failed', 'deleted')),
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (workspace_id, branch_name)
);

-- Default-on sandbox policy per workspace/tenant (admin can disable or restrict; provider allowlist)
CREATE TABLE cadelora.sandbox_policies (
  org_id                  UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE CASCADE,
  tenant_id               UUID NOT NULL REFERENCES cadelora.tenants(tenant_id) ON DELETE CASCADE,
  enabled                 BOOLEAN NOT NULL DEFAULT TRUE,
  allow_ai_sandboxes      BOOLEAN NOT NULL DEFAULT TRUE,
  allow_persistent_vm     BOOLEAN NOT NULL DEFAULT TRUE,
  allow_exec              BOOLEAN NOT NULL DEFAULT TRUE,
  allowed_providers       TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[], -- empty = all enabled providers allowed by routing
  allowed_profiles        TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  max_vcpu                INT NOT NULL DEFAULT 4 CHECK (max_vcpu BETWEEN 1 AND 32),
  max_mem_mib             INT NOT NULL DEFAULT 8192 CHECK (max_mem_mib BETWEEN 256 AND 65536),
  max_session_seconds     INT NOT NULL DEFAULT 86400 CHECK (max_session_seconds BETWEEN 60 AND 86400),
  idle_ttl_seconds        INT NOT NULL DEFAULT 1800 CHECK (idle_ttl_seconds BETWEEN 60 AND 86400),
  max_concurrent          INT NOT NULL DEFAULT 5 CHECK (max_concurrent BETWEEN 1 AND 250),
  monthly_budget_minor    BIGINT NULL CHECK (monthly_budget_minor IS NULL OR monthly_budget_minor >= 0),
  auto_approve_max_cost_minor BIGINT NOT NULL DEFAULT 100 CHECK (auto_approve_max_cost_minor >= 0),
  egress_default_deny     BOOLEAN NOT NULL DEFAULT TRUE,
  egress_allowlist        TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  allowed_images          TEXT[] NOT NULL DEFAULT ARRAY['python:3.13','node:22','ubuntu:24.04'],
  updated_by              UUID NOT NULL,
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (org_id, tenant_id)
);

-- Authoritative sandbox lifecycle (provider-neutral; Postgres owns state/billing)
CREATE TABLE cadelora.sandboxes (
  sandbox_id           UUID PRIMARY KEY,
  org_id               UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE RESTRICT,
  tenant_id            UUID NOT NULL REFERENCES cadelora.tenants(tenant_id) ON DELETE RESTRICT,
  workspace_id         UUID NULL REFERENCES cadelora.workspaces(workspace_id) ON DELETE SET NULL,
  job_id               UUID NULL REFERENCES cadelora.jobs(job_id) ON DELETE SET NULL,
  attempt_id           UUID NULL,
  created_by_kind      TEXT NOT NULL CHECK (created_by_kind IN ('user','api_key','ai_agent','worker','system')),
  created_by           TEXT NOT NULL,
  provider_id          TEXT NOT NULL REFERENCES cadelora.sandbox_providers(provider_id) ON DELETE RESTRICT,
  provider_sandbox_id  TEXT NULL, -- opaque provider resource id (Archil, Modal, Fly, E2B, K8s pod)
  provider_resource_ref TEXT NULL, -- root disk/volume ref
  region               TEXT NOT NULL,
  profile_id           TEXT NULL REFERENCES cadelora.sandbox_profiles(profile_id) ON DELETE SET NULL,
  mode                 TEXT NOT NULL CHECK (mode IN ('persistent_vm','exec_session')),
  state                TEXT NOT NULL CHECK (state IN ('creating','running','pausing','paused','resuming','stopped','deleting','deleted','failed','expired')),
  vcpu                 INT NOT NULL CHECK (vcpu BETWEEN 1 AND 128),
  mem_mib              INT NOT NULL CHECK (mem_mib BETWEEN 256 AND 262144),
  gpu_json             JSONB NULL,
  base_image           TEXT NOT NULL,
  egress_policy_json   JSONB NOT NULL DEFAULT '{"default":"deny"}'::jsonb,
  secret_broker_refs   TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  max_session_seconds  INT NOT NULL DEFAULT 86400 CHECK (max_session_seconds BETWEEN 60 AND 86400),
  idle_ttl_seconds     INT NOT NULL DEFAULT 1800 CHECK (idle_ttl_seconds BETWEEN 60 AND 86400),
  max_cost_minor       BIGINT NULL CHECK (max_cost_minor IS NULL OR max_cost_minor >= 0),
  estimated_cost_minor BIGINT NOT NULL DEFAULT 0,
  actual_cost_minor    BIGINT NOT NULL DEFAULT 0,
  provider_cost_minor  BIGINT NOT NULL DEFAULT 0,
  version              BIGINT NOT NULL DEFAULT 1,
  pause_expires_at     TIMESTAMPTZ NULL,
  expires_at           TIMESTAMPTZ NOT NULL,
  last_activity_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at           TIMESTAMPTZ NULL
);
CREATE INDEX idx_cadelora_sandboxes_org_state ON cadelora.sandboxes (org_id, tenant_id, state);
CREATE INDEX idx_cadelora_sandboxes_provider ON cadelora.sandboxes (provider_id, provider_sandbox_id);

CREATE TABLE cadelora.sandbox_commands (
  command_id           UUID PRIMARY KEY,
  sandbox_id           UUID NOT NULL REFERENCES cadelora.sandboxes(sandbox_id) ON DELETE CASCADE,
  org_id               UUID NOT NULL,
  tenant_id            UUID NOT NULL,
  kind                 TEXT NOT NULL CHECK (kind IN ('exec','process')),
  command_text_sha256  BYTEA NOT NULL CHECK (octet_length(command_text_sha256) = 32),
  state                TEXT NOT NULL CHECK (state IN ('queued','running','succeeded','failed','timed_out','cancelled')),
  exit_code            INT NULL,
  stdout_bytes         INT NULL,
  stderr_bytes         INT NULL,
  duration_ms          INT NULL,
  started_at           TIMESTAMPTZ NULL,
  ended_at             TIMESTAMPTZ NULL,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE cadelora.sandbox_files (
  file_id       UUID PRIMARY KEY,
  sandbox_id    UUID NOT NULL REFERENCES cadelora.sandboxes(sandbox_id) ON DELETE CASCADE,
  org_id        UUID NOT NULL,
  tenant_id     UUID NOT NULL,
  path          TEXT NOT NULL CHECK (path LIKE '/%' AND length(path) <= 1024),
  byte_count    BIGINT NOT NULL CHECK (byte_count BETWEEN 0 AND 10485760),
  sha256        CHAR(64) NOT NULL,
  media_type    TEXT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (sandbox_id, path)
);

-- Metering: normalized meters across providers + provider cost vs billed price for margin/audit
ALTER TABLE cadelora.usage_events
  ADD COLUMN provider_id TEXT NULL,
  ADD COLUMN meter_kind TEXT NOT NULL DEFAULT 'worker_seconds'
    CHECK (meter_kind IN ('worker_seconds','sandbox_vcpu_seconds','sandbox_gib_seconds','sandbox_exec_calls','sandbox_storage_gib_seconds','sandbox_egress_bytes')),
  ADD COLUMN quantity BIGINT NULL,
  ADD COLUMN unit_price_micros BIGINT NULL,
  ADD COLUMN cost_minor BIGINT NULL,          -- billed add-on amount (price book)
  ADD COLUMN provider_cost_micros BIGINT NULL, -- normalized provider COGS from usage feed
  ADD COLUMN provider_currency TEXT NULL,
  ADD COLUMN margin_minor BIGINT NULL;

-- Preserve existing erasure states; add provider-neutral purge state additively
ALTER TABLE cadelora.erasure_requests DROP CONSTRAINT IF EXISTS erasure_requests_status_check;
ALTER TABLE cadelora.erasure_requests ADD CONSTRAINT erasure_requests_status_check
  CHECK (status IN (
    'accepted', 'redis_revoked', 'minio_purged', 'archil_purged', 'providers_purged', 'pg_purged', 'completed'
  ));
```

The existing `cadelora.artifacts.byte_count BETWEEN 0 AND 10485760` (`10 MiB`) constraint, `declared_sha256`/`verified_sha256` checks, `state` lifecycle (`staging → ready → tombstoned/purged/missing_post_restore`), and `retain_until` remain unchanged. New org-scoped tables enable `FORCE ROW LEVEL SECURITY` with `cadelora_api` policies per [Chapter 33](33-five-role-pg-isolation-and-rls.md). Legacy `archil_disk_id`/`backend` columns (if present from earlier migrations) are mapped into `provider_id`/`provider_resource_ref` and deprecated; new code never branches on Archil-specific columns.

## 7. Artifact Lifecycle, SHA-256, Retention, GDPR Erasure and No Raw URLs

The P0 integration preserves every existing artifact contract from [Chapter 32](32-schedule-batch-and-artifact-ddl.md), [Chapter 36](36-go-live-ops-email-breakglass-and-gdpr-erasure.md), and [Chapter 63](63-batch-schedule-artifact-and-governance-api.md), independent of provider:

1. **Upload intent → PUT → SHA-256 → `ready`:** `POST /api/v1/tenants/{tid}/artifacts/upload-intents` validates `byte_count <= 10485760` (`10 MiB`) and 32-byte `declared_sha256`; `PUT .../artifacts/{aid}/content` resolves the provider via routing policy, streams bytes through the selected `ArtifactStore.Put` (Archil disk/S3 API, S3-compatible, or local dev), verifies SHA-256 in `cadelora-api`, records `provider_id`/`region`/blob row, and only then transitions `staging → ready`. Checksum mismatch deletes the staged object and rejects.
2. **Staging timeout:** `cadelora-scheduler` marks `staging` intents older than `15` minutes `tombstoned` and deletes the object from the active provider(s) recorded in `cadelora.artifact_blobs`.
3. **Retention/GC:** `ready` artifacts referenced by active jobs/attempt results cannot be purged until `now() >= retain_until` and no active attempt references them, or until org erasure. GC uses per-blob provider refs, never a global bucket assumption.
4. **GDPR erasure cascade across all providers:** `cadelora-admin`/API resolves every blob for the org across **all** storage providers (active, shadow, migrating, stale), revokes provider credentials/tokens, deletes per-provider resources (managed Archil disks, S3 buckets/prefixes, local dev files, sandbox root volumes), verifies via provider `List`/`Stat`/health, marks `cadelora.artifacts.state = 'purged'` and blob rows `purged`, and records per-provider counts (`archil_disk_deleted`, `archil_objects_deleted`, `provider_id`, `objects_deleted`) in the erasure receipt. Add `providers_purged` to `cadelora.erasure_requests.status` while keeping legacy `minio_purged`/`archil_purged` values valid. The 7-year tax ledger anonymization is unchanged.
5. **No raw bucket URLs:** downloads stream through `cadelora-api` after org/tenant authorization and SHA-256 verification, regardless of provider. If a product surface needs a direct link, mint a provider signed/share URL through `ArtifactStore.SignShareURL` only after authorization + audit, cap TTL, and never return provider credentials. Share links/downloads always go through `cadelora-api` authorization; provider URL is never stored as the public contract.
6. **Copy/backfill:** `ArtifactStore.Copy` supports provider-side copy when available; cross-provider migration uses streaming Get→Put with SHA-256 verification (see §9).

## 8. P1 Workspaces and Default-On Metered Sandboxes (Committed, Provider-Agnostic)

### 8.1 P1 — Per-Attempt Workspaces, Checkpoints and Branches (optional)
- On attempt start, create a branch from a pre-attempt checkpoint so retries resume from durable files instead of re-running from scratch; store metadata in `cadelora.workspaces`/`cadelora.workspace_branches` with `provider_id`/`provider_resource_ref`.
- Workers read/write via the resolved provider's object API (Archil S3 API path-style + `when_required` checksums, S3-compatible, etc.) or a scoped mount/token; `cadelora-worker` still holds **zero DB credentials**.
- `cadelora-scheduler` GCs expired workspaces/branches. Capability caveat: branch/checkpoint support is provider-declared in `Capabilities`; where a provider lacks individual branch/checkpoint delete (e.g. Archil today), use bounded workspace-disk retention or whole-disk deletion; BYOB checkpoints/branching are Enterprise-only where supported, and branches share parent credentials/tenant boundary.
- Optional EKS CSI mount requires `/dev/fuse`/privileges and conflicts with `restricted` PSS unless scoped to a dedicated node pool; prefer provider API / `Exec` for control-plane services.

### 8.2 Sandboxes — Default-On Capability (Committed)
- **Default-on, not feature-flagged off.** `CADELORA_SANDBOXES_ENABLED=true` (legacy alias `ARCHIL_SANDBOXES_ENABLED=true`) is the global capability gate; workspace policy can still restrict/disable. Workspaces can create/run an isolated VM whenever a healthy allowed provider exists: **short-lived command execution** (`Exec`/`disk.exec`, `<=5 min`) or a **persistent VM/sandbox** (`<=24h`, pause/resume/stop/delete). Tenant admins restrict/disable via `cadelora.sandbox_policies` (including `allowed_providers`); plans clamp sizes, concurrency, and allowances. Default-on capability does **not** mean unlimited free usage.
- **Provider resolution:** every sandbox request carries a resolved `provider_id` + `profile_id` (from explicit args or routing policy). `cadelora.sandboxes` records provider/profile/region and opaque provider resource refs. The API returns provider/profile with the cost estimate and final usage (UI hides provider unless advanced/user-chosen; see Chapter 79).
- **Two execution modes:**
  - **Short-lived `Exec`/`disk.exec`:** fresh microVM/sandbox per command with the tenant workspace volume mounted at `/workspace` (Archil term `/mnt/archil`; UI calls it Working folder/Files); `<=5 min` per command; default 2 vCPU/4 GiB (configurable within provider/plan caps, e.g. 1–32 vCPU, 256 MiB–64 GiB); command input `<=100 KiB`; stdout/stderr truncated at 4 MiB each. Longer work is chunked into multiple calls or moved to a persistent VM.
  - **Persistent sandbox/VM:** one isolated microVM/sandbox per sandbox with durable root disk/volume on the provider; `<=24h` session; default 1 vCPU/2 GiB (max provider/plan caps, e.g. 32 vCPU/64 GiB); default 30 min idle auto-pause (configurable `idle_ttl_seconds`); pause snapshots/restores where provider capability allows (otherwise explicit capability error or documented stop/start fallback), stop discards compute but keeps root disk where supported, delete removes root disk (mounted workspace volumes survive).
- **Authority:** `cadelora.sandboxes`, `cadelora.sandbox_commands`, `cadelora.sandbox_files`, `cadelora.sandbox_policies`, `cadelora.sandbox_providers`, `cadelora.sandbox_profiles` in PostgreSQL are authoritative for lifecycle, policy, provider selection, version, cost, and audit. Providers are compute backends; `cadelora-api` owns all provider control-plane calls through `SandboxProvider`. Job-bound sandboxes still complete through `CompleteAttempt` with the existing `fencing_token` and effect evidence; they never bypass fencing, `RunBudget`, or effect resolution. `cadelora-worker` receives a short-lived scoped runtime token/mount only for a job-bound sandbox when needed, never provider account keys.
- **Lifecycle state machine:** `creating → running → pausing → paused → resuming → running`, `running|paused → stopped → deleting → deleted`, plus `failed` and `expired`. Transitions are idempotent with `expected_version` optimistic concurrency (`409 STALE_VERSION`); `stop/pause/delete` are allowed even when a budget cap or plan limit is hit (Never-Paywall in-flight safety). Scheduler reaps orphans and expired sessions (`expires_at`, idle TTL, 24h max), auto-pauses idle VMs, reconciles `cadelora.sandboxes` vs each provider's list, and deletes root disks on delete.
- **API surface:** `GET/POST /api/v1/tenants/{tid}/sandboxes`, `POST .../sandboxes/estimate` (cost preview; accepts optional `provider`/`profile`), `GET .../sandboxes/{sid}`, `POST .../sandboxes/{sid}/exec`, `POST .../pause|resume|stop`, `DELETE .../sandboxes/{sid}`, `POST/GET .../sandboxes/{sid}/files` (uploads `<=10 MiB`, downloads stream through `cadelora-api` with zero raw URLs), `GET .../sandboxes/{sid}/usage`, `GET/PUT .../sandbox-policy`; provider/profile discovery `GET /api/v1/tenants/{tid}/sandbox-profiles` (allowed profiles/providers summary; secrets never exposed). Webhooks: `sandbox.created`, `sandbox.command.completed`, `sandbox.paused`, `sandbox.resumed`, `sandbox.stopped`, `sandbox.deleted`, `sandbox.budget_exceeded`, `sandbox.failed`, `sandbox.expired`.

### 8.3 Pricing and Metering Model (Normalized Across Providers)
- **Add-on, billed above any included allowance.** Capability is default-on; usage is a paid add-on priced from Cadelora's normalized price book, independent of which provider executes. All quantities are metered per second/call into `cadelora.usage_events` (`meter_kind` = `sandbox_vcpu_seconds`, `sandbox_gib_seconds`, `sandbox_exec_calls`, `sandbox_storage_gib_seconds`, `sandbox_egress_bytes`, plus `provider_id`), rolled into `cadelora.usage_rollups`, and reported to Stripe as the metered add-on SKU `sandbox_usage_addon` (usage records / metered subscription item). Postgres remains authoritative for every unit and price.
- **Provider cost vs billed add-on price:** each provider adapter reports normalized usage and `provider_cost_micros` (from provider usage/billing APIs or configured cost model); Cadelora records `provider_cost_micros`, `cost_minor` (billed add-on), and `margin_minor` per event/rollup. Reconciliation jobs compare `cadelora.usage_events` to provider invoices/usage endpoints; margin/audit dashboards show COGS vs billed by provider, region, org, and profile. Provider pricing changes update `cost_model_json` without changing customer price book unless intentionally changed.
- **Customer add-on rates (USD, list; Archil Developer/Team reference COGS ~2.5x):**

| Meter | Cadelora add-on rate | Archil reference COGS (Developer/Team) | Metering rule |
|---|---:|---:|---|
| Persistent sandbox CPU | `$0.14 / vCPU-hour` | `$0.055 / vCPU-hour` | Per-second while running; 60 s minimum per start/resume |
| Persistent sandbox memory | `$0.05 / GiB-hour` | `$0.020 / GiB-hour` | Per-second while running; 60 s minimum per start/resume |
| Default sandbox (1 vCPU / 2 GiB) | `$0.24 / hour` | `$0.095 / hour` | Derived from CPU + memory meters |
| Short-lived `disk.exec` | `$0.25 / 1,000 calls` | `$0.05 / 1,000 calls` | 1 call per command; larger sizes multiply by `ceil(max(vCPU/2, GiB/4))` |
| Sandbox/workspace storage | `$0.50 / GiB-month` | `$0.225 / GiB-month` (active + archive) | Metered GiB-hours on provider-managed disks; BYOB bucket billed by customer |
| Sandbox egress | `$0.15 / GB` | `$0.07 / GB` | Bytes leaving provider/Cadelora; within-provider transfer free |

- **Included monthly allowances (defaults in plan entitlements; configurable):** expressed in default-size (1 vCPU/2 GiB) sandbox-hours plus `disk.exec` calls; larger sizes consume allowance proportionally (`equivalent_hours = (vcpu_hours*0.14 + gib_hours*0.05) / 0.24`). Storage/egress are always metered add-on.

| Plan | Included sandbox allowance / mo | Included `disk.exec` calls / mo | Over-allowance behavior | Max concurrent sandboxes | Max size / session |
|---|---:|---:|---|---:|---|
| **Free** | `0.5 hr` (30 min) | `250` | Hard-stop at allowance; no paid overage (upgrade to continue) | `1` | `2 vCPU / 4 GiB`, `30 min` |
| **Pro** | `2 hr` | `2,500` | Metered add-on at rates above; workspace/org budget caps | `5` | `8 vCPU / 16 GiB`, `24 h` |
| **Team** | `10 hr` | `25,000` | Metered add-on; spend policies + alerts | `25` | `16 vCPU / 32 GiB`, `24 h` |
| **Enterprise** | Custom committed | Custom committed | Committed/custom rates | Custom (up to `250+`, provider plan permitting) | Up to `32 vCPU / 64 GiB`, `24 h` |

- **Cost preview before start:** `POST .../sandboxes/estimate` and every `create_sandbox` / `run_in_sandbox` / `resume_sandbox` call returns a server-computed estimate: resolved `provider`/`profile` (returned in payload; hidden in basic UI unless advanced/chosen), rate breakdown, planned duration (or max session), estimated max cost, allowance remaining, monthly budget spent/remaining, auto-pause/auto-stop times, and whether overage applies. Confirmation summaries are rendered from authoritative state, never model text. Example: persistent 2 vCPU/4 GiB for 1 h = `2*$0.14 + 4*$0.05 = $0.48` max, before allowance; default 1 vCPU/2 GiB for 1 h = `$0.24` max. The UI/agent shows *"Estimated cost: up to $0.48/hour while running. You pay per second; idle VMs pause after 30 minutes and stop at 24 hours."* (provider name only in Advanced/details unless explicitly chosen).
- **Budgets and caps:** per-request `max_cost_minor` (default `$10.00`, plan/workspace clamp), per-workspace monthly `monthly_budget_minor`, and org `cadelora.spend_policies` cap in `currency_minor` or `sandbox_minutes` (most-restrictive-wins). `RunBudget` pre-check reserves budget + concurrency before billable compute starts and returns `402 QUOTA_HARD_CAP_REACHED` / `SANDBOX_BUDGET_EXCEEDED` with `policy_id`, `reset_at`, allowance/budget remaining, and upgrade/budget link. A running sandbox that reaches its `max_cost_minor` or workspace budget is auto-paused (default) or auto-stopped per policy, with `sandbox.budget_exceeded` audit + webhook. Exhausted allowance on paid plans continues at add-on rates if budget remains; Free hard-stops.
- **Cost safeguards:** 70/85/95% allowance/budget alerts; per-org anomaly alert (3x trailing daily spend); default idle auto-pause 30 min; hard 24h session ceiling; per-sandbox and per-org concurrency caps; no persistent VM without explicit user/agent action; stop/pause/delete never blocked by quota; BYOB storage option; region co-location (`aws-us-east-1`, `aws-us-west-2`, `aws-eu-west-1`, or provider regions) to minimize egress; OTel metrics poll `/api/billing/usage` + `/api/billing/summary` and compare to Cadelora meter ledger for reconciliation.

### 8.4 AI and MCP Tool Surface (External + In-App)
- **Same Tool Registry, default-on when policy allows.** External clients (ChatGPT, Claude, Codex, Cursor, Gemini, custom agents via MCP/REST) can invoke sandbox tools once granted scopes at OAuth consent/PAT creation; the in-app assistant **Ask Cadelora** uses the same registry with console-session auth. Tool list and exact JSON schemas are defined in [Chapter 76](76-llm-mcp-integration.md) §4.4 and [Chapter 79](79-in-app-ai-assistant.md) §3.4: `list_sandboxes`, `create_sandbox`, `run_in_sandbox`, `get_sandbox`, `pause_sandbox`, `resume_sandbox`, `stop_sandbox`, `delete_sandbox`, `upload_sandbox_file`, `list_sandbox_files`.
- **Provider/profile in tools:** `create_sandbox` and `run_in_sandbox` accept optional `provider` and/or `profile`; omitted means default routing policy. Results and cost estimates return the resolved `provider` and `profile`. Admin policy (`cadelora.sandbox_policies.allowed_providers` + provider enablement + routing rules) controls which providers AI agents may use; agents can use any allowed provider, and explicit provider requests are validated (never silently rerouted across residency). Confirmation/cost caps are unchanged.
- **Scopes:** `sandbox:read` (list/get/files), `sandbox:write` (create/pause/resume/stop/delete/upload), `sandbox:run` (run commands). Role ceiling: viewer can read; developer+ can write/run; `delete_sandbox` is destructive and always requires confirmation. Token scopes ∩ role ceiling ∩ workspace AI policy ∩ `cadelora.sandbox_policies.allow_ai_sandboxes` ∩ allowed providers decide visibility.
- **Cost estimate + confirmation:** costly tools (`create_sandbox`, `run_in_sandbox`, `resume_sandbox`) return `estimate` before confirmation, including resolved provider/profile and normalized price. `standard` (default AI policy) requires a confirmation token with the server-rendered cost summary; `strict` requires confirmation for all mutations; `trusted` auto-executes costly calls only when estimate `<= auto_approve_max_cost_minor` and within budget (delete always confirms); `read_only` hides/denies sandbox mutations. `dry_run=true` returns estimate with zero writes. External confirmation tokens live in Redis (`tb:ai:confirm:`), bound to grant/tenant/tool/canonical args/idempotency; internal assistant tokens are additionally bound to `user_id` + `session_id` + `proposal_id` and redeem only from the UI confirm endpoint.
- **Caps and audit:** per-token/per-org rate limits, concurrency caps, max session 24h, `disk.exec` <=5 min, uploads `<=10 MiB`, `RunBudget` + budget hard caps, and `ai.tool.{name}` audit plus domain `sandbox.*` events with estimate vs actual cost, `provider_id`/`profile_id`, `confirmation_id`, `args_sha256`, actor (`ai_agent` for external; `user` with `via=ask_cadelora` for internal). No command output, file contents, or secrets in audit metadata.

### 8.5 Security and Isolation (Provider-Agnostic)
- Provider sandbox isolation: microVM/container boundary per sandbox/command per provider capability (Archil/Fly Firecracker, E2B Firecracker, Modal/Kubernetes with gVisor/Kata or equivalent); cannot reach other sandboxes, private networks, or cloud metadata. One org/tenant per sandbox; mounts only that tenant's workspace volume or ephemeral scratch disk.
- Egress deny-by-default; explicit domain/CIDR allowlist from `cadelora.sandbox_policies`; route approved model/API calls through Cadelora's gateway for logging/limits where supported; egress blocked events are visible to the user. Provider egress mechanisms are declared in `Capabilities` and enforced by adapter/policy.
- Secrets brokering only (outside the guest); secret values never enter env vars, files, logs, or command output. Secret-like `env` keys are rejected (`SANDBOX_SECRET_NOT_ALLOWED`); use a broker reference. No provider account key in any sandbox, worker, console, or browser.
- Base images restricted to policy allowlist; uploads size/SHA-256 checked and scanned; command output bounded/truncated and redacted before AI surfaces; paused/stopped sandboxes hold no compute charges; delete removes root disk and records a receipt; erasure cascade deletes sandboxes/volumes across all providers and records counts.

### 8.6 Failure Modes (Sandbox-Specific)

| Failure Mode | Behavior & Mitigation |
|---|---|
| No sandbox provider configured (local boot) | `/status` shows `sandboxes.providers=not_configured` (compat `archil.sandboxes=not_configured`); sandbox calls return `503 SANDBOX_BACKEND_NOT_CONFIGURED`; boot and other features unaffected. |
| Requested provider/profile not allowed by policy | `403 SANDBOX_PROVIDER_NOT_ALLOWED` / `SANDBOX_PROFILE_NOT_ALLOWED`; no compute started; audit denial; explicit pin is never silently rerouted. |
| Workspace policy disabled / AI sandboxes disabled | `403 SANDBOX_DISABLED_BY_POLICY`; no compute started; audit denial. |
| Budget/allowance exceeded before start | `402 QUOTA_HARD_CAP_REACHED` / `SANDBOX_BUDGET_EXCEEDED` with `policy_id`, `reset_at`, remaining allowance/budget, upgrade/budget link; zero compute started. |
| Budget exceeded mid-run | Auto-pause (default) or auto-stop per policy; persist state on disk; audit + webhook `sandbox.budget_exceeded`; user can raise budget/resume or delete. |
| Concurrency cap hit | `SANDBOX_CONCURRENCY_LIMIT` retryable with `retry_after_seconds`; existing sandboxes unaffected; stop/pause/delete still allowed. |
| Provider 429 / capacity / outage | Backoff + circuit breaker; health status degraded; routing falls back to next eligible provider in same residency for new sandboxes if policy allows, otherwise retryable `503 DEPENDENCY_UNAVAILABLE` / `SANDBOX_CAPACITY_UNAVAILABLE`; running sandboxes stay on their provider and are not silently migrated; `/status` degraded. |
| Provider capability gap (e.g. no pause/resume, no GPU) | Routing filters by `Capabilities` before selection; if an explicit profile requires an unavailable capability, return `SANDBOX_CAPABILITY_UNAVAILABLE` before billable compute; no silent downgrade. |
| Command exceeds provider short-command limit | Provider returns timeout; command marked `timed_out`; durable writes fsynced; suggest chunking or persistent VM. |
| Session exceeds 24 h | Auto-pause/stop at `expires_at`; state persisted; no silent runaway compute. |
| Invalid state transition / stale version | `409 STALE_VERSION` / `SANDBOX_STATE_CONFLICT`; UI refreshes authoritative state. |
| Secret pasted into env/file | `SANDBOX_SECRET_NOT_ALLOWED`; scrub output; audit; use credential brokering. |
| Egress blocked | Command gets network error; policy shows allowed sites; request allowlist change via admin audit. |
| Orphaned sandbox after crash | Scheduler reconciles `cadelora.sandboxes` vs each enabled provider's list; auto-pause/delete per retention; audit `sandbox.expired`. |
| Cost spike / meter drift | Budget caps + alerts; reconcile `cadelora.usage_events` vs provider usage/billing feeds; alert on drift; OTel dashboard. |

## 9. Migration, Backfill, Failover and Lock-In Avoidance

### 9.1 Artifact migration between providers (and provider replacement)
Artifacts carry an authoritative per-artifact `provider_id`/`region` plus per-blob rows so migration is incremental, auditable, and reversible:
1. **Register/validate target provider** (`cadelora-admin storage-provider add ...`, health check green, credential secret ref set, capability/cost model stored).
2. **Dual-write/shadow:** enable a `shadow` routing rule or `--dual-write` mode for selected orgs/classes so new uploads write to source and target; verify SHA-256 and read parity; source stays authoritative (`cadelora.artifacts.provider_id` unchanged) until parity is proven.
3. **Copy/backfill:** `cadelora-admin migrate-artifacts --from <provider> --to <provider> --org <id> --class artifact --dry-run` then `--apply`; worker streams via `Get`→`Put` (or provider `Copy`), verifies size + SHA-256, writes `cadelora.artifact_blobs` row with role `migrating`→`shadow`, never changes `cadelora.artifacts.provider_id` until cutover. Resume-safe by blob row/idempotency.
4. **Verify:** compare `Stat`/SHA-256 for every artifact, sample `Range`/`Get` reads, and run parity checks; fail closed on mismatch and keep source serving.
5. **Switch/cutover:** atomically update routing rule and `cadelora.artifacts.provider_id` (per artifact/batch, behind a feature flag/org allowlist); reads resolve to target; keep source blobs as `stale`/read-fallback for a bounded rollback window.
6. **Rollback:** flip routing rule/`provider_id` back to source and restore reads; dual-write/backfill can be repeated; no data loss because source blobs are retained until explicit cleanup.
7. **Decommission/removal:** after verification + retention window, purge stale blobs on source, revoke/rotate its credentials, mark provider `enabled=false`/`deleted`; audit receipt. Share links/downloads always go through `cadelora-api` and resolve the artifact's current provider, so provider replacement does not break customer URLs.
8. **GDPR erasure across all providers:** erasure enumerates `cadelora.artifact_blobs` for the org across every provider (including shadow/stale/migrating), deletes and verifies each, and records per-provider counts; a provider removed from routing still remains reachable to `cadelora-admin` for erasure/retention obligations until its resources are verified deleted.

### 9.2 Sandbox provider migration/failover
- Running sandboxes are bound to their recorded `provider_id`/`provider_sandbox_id`; they are **not** silently migrated between providers. Pause/resume/stop/delete always call the sandbox's recorded provider adapter.
- New sandboxes use routing rules: on provider outage/429, an `auto` rule may create on the next healthy eligible provider in the same residency (if capability/profile matches); a `pinned` rule returns a clear unavailable error instead of rerouting. Existing sandbox state remains on its provider.
- Provider replacement for a profile is a routing/profile change for **new** sandboxes; optional fork/checkpoint migration is only allowed when both providers support snapshot/export and the operator explicitly initiates it, with residency/erasure verification. Decommission waits until all sandboxes/volumes on the old provider are deleted/expired and receipts recorded.

### 9.3 Provider outage/failover semantics (both layers)
- Health probes + circuit breaker mark provider degraded; `/status` and audit reflect it; alerts fire.
- **Storage:** new writes route to next eligible provider only if policy allows fallback and residency/region matches (or explicit cross-region allowed); reads for existing artifacts continue from the recorded provider, or if unavailable return retryable `503 DEPENDENCY_UNAVAILABLE` (or serve a verified shadow copy in the same residency if one exists). Never silently move bytes across regions.
- **Sandboxes:** new sandbox creation may fall back within policy/residency; running sandboxes are not moved; command calls to an unhealthy provider fail retryably without starting duplicate billable compute; stop/pause/delete remain available and idempotent where provider API permits.
- Every failover decision records `routing.decided`/`provider.health_changed` audit with reason, source/target provider, region/residency, and policy rule.

### 9.4 Lock-in avoidance
- Open interfaces (`ArtifactStore`, `SandboxProvider`), provider-neutral schema (no Archil-only required columns), data-driven registry/routing, and standard object formats (S3 API where available, plain files/export) keep artifacts and sandbox definitions portable.
- Per-artifact/per-blob provider columns + `cadelora-admin` export/backfill CLI + documented exit drills (S3 API export, bucket copy, BYOB, sandbox volume export) ensure an operator can replace Archil or add a second provider without schema changes or customer-visible URL changes.
- Provider-specific features are optional capabilities; core Cadelora contracts (SHA-256, retention, erasure, lifecycle, metering, confirmation, audit) work across all supported providers and degrade explicitly when a capability is absent.

## 10. Cost Model and Cautions

Archil list rates on Developer/Team are **reference/default pricing** (COGS; verify actual plan via `GET /api/billing/subscription`; Archil's public pricing lists Free / Developer `$10/mo` minimum / Team `$500/mo` minimum / Enterprise, not a "Pro" tier). Other providers have their own cost models in `cadelora.storage_providers.cost_model_json`/`cadelora.sandbox_providers.cost_model_json`; customer add-on prices stay normalized unless changed in the price book:

| Resource | Archil reference list (COGS) | Cadelora add-on price |
|---|---:|---:|
| Serverless tool calls (`disk.exec`, `disk.grep`) | `$0.05 / 1,000 calls` (default 2 vCPU/4 GiB included) | `$0.25 / 1,000 calls` |
| Active storage | `$0.20 / GiB-month` | `$0.50 / GiB-month` (metered GiB-hours; BYOB bucket billed by customer) |
| Archive storage (Archil-managed disks) | `$0.025 / GB-month` (BYOB avoids this; you pay your bucket) | Included in storage add-on |
| Sandbox / service CPU | `$0.055 / vCPU-hour` | `$0.14 / vCPU-hour` |
| Sandbox / service memory | `$0.020 / GiB-hour` (`1 vCPU + 2 GiB = $0.095/hr`) | `$0.05 / GiB-hour` (`1 vCPU + 2 GiB = $0.24/hr`) |
| Data transfer out of Archil | `$0.07 / GB` (within Archil free) | `$0.15 / GB` |

**Unit-economics guardrail (now that sandboxes are default-on):** Cadelora Pro is `$49/mo` with `25,000` included worker-minutes and modeled infra COGS of `$0.00025/min` = `$6.25` ([Chapter 80](80-benchmarks-cogs-and-capacity-envelope.md)). Running **all** Pro worker-minutes on Archil persistent sandboxes at `$0.095/hr` costs ~`$39.58` (1 vCPU/2 GiB) — ~81% of Pro revenue — destroying the `>79%` gross-margin target. Default-on capability therefore ships with hard commercial controls, not unlimited free compute:
- **Small included allowances + metered add-on above allowance** (Pro 2 hr + 2,500 calls, Team 10 hr + 25,000 calls; Free 30 min + 250 calls hard-stopped). Overage bills at `~2.5x` Archil reference COGS (`$0.24/hr` default VM, `$0.25/1,000` exec calls), so heavy sandbox use is margin-accretive rather than absorbed into worker-minute pricing.
- **Prefer short commands for short (`<=5 min`) steps** (execution included in `$0.05/1,000` reference calls; chunk longer work) and require explicit action for persistent VMs; default idle pause 30 min and hard 24h session ceiling.
- **Cost preview before start** in console, MCP, and Ask Cadelora; `RunBudget` + budget + concurrency caps block billable compute before start; mid-run budget hit auto-pauses/stops.
- **Never-Paywall in-flight safety:** stop/pause/delete and usage/cost visibility are never blocked by quota or plan limits.
- **Storage/egress:** prefer **BYOB/S3-compatible** for plain artifact retention to avoid managed archive fees and keep data portable; use provider-managed disks for sandbox/workspace state where needed. Watch egress — co-locate `cadelora-api`/workers with the storage/sandbox region (`aws-us-east-1`, `aws-us-west-2`, `aws-eu-west-1`, or provider regions); external mounts count as outbound; poll provider usage/billing endpoints into OTel and reconcile with `cadelora.usage_events` (`provider_cost_micros` vs `cost_minor`).
- **Provider selection as cost lever:** cost-aware routing may choose a cheaper eligible provider in the same residency/capability class; record provider cost and margin so optimization is measurable and auditable.

## 11. Environment Configuration

The provider registry (DB rows + routing rules) is the primary switch. Env vars seed/override bootstrap entries and hold secret references/values only for `cadelora-api`/`cadelora-admin`. Archil remains the reference/default provider, but selection is data/config-driven and multiple providers may be enabled simultaneously.

```bash
# Global capability gates (default-on; not the only provider switch)
CADELORA_ARTIFACT_STORAGE_ENABLED=true
CADELORA_SANDBOXES_ENABLED=true

# Provider registry bootstrap (DB is source of truth; env seeds initial rows/rules)
CADELORA_STORAGE_PROVIDER_REGISTRY=archil,minio          # comma-separated provider slugs to bootstrap
CADELORA_STORAGE_DEFAULT_PROVIDER=archil                 # reference default; overridden by routing rules
CADELORA_SANDBOX_PROVIDER_REGISTRY=archil                # e.g. archil,modal,fly,e2b,kubernetes
CADELORA_SANDBOX_DEFAULT_PROVIDER=archil                 # reference default; overridden by routing rules

# Legacy compatibility aliases (mapped into registry/default rule at boot; deprecated as sole switch)
CADELORA_ARTIFACT_BACKEND=archil        # legacy -> default storage routing rule; minio|s3|archil
ARCHIL_SANDBOXES_ENABLED=true           # legacy -> archil sandbox provider enabled

# Per-provider config & credential refs (cadelora-api / cadelora-admin only; secrets from vault/KMS, never .env or argv in prod)
ARCHIL_REGION=aws-us-east-1
ARCHIL_CONTROL_ENDPOINT=https://control.green.us-east-1.aws.prod.archil.com
ARCHIL_S3_ENDPOINT=https://s3.green.us-east-1.aws.prod.archil.com
ARCHIL_CREDENTIAL_SECRET_REF=secretsmanager:cadelora/archil/api-key   # raw ARCHIL_API_KEY only via vault/env for local PoC
ARCHIL_ARTIFACT_KEY_PREFIX=artifacts

# S3-compatible example (AWS S3 / R2 / GCS S3 interop / MinIO)
S3_PROVIDER_REGION=us-east-1
S3_PROVIDER_ENDPOINT=https://s3.us-east-1.amazonaws.com
S3_PROVIDER_CREDENTIAL_SECRET_REF=secretsmanager:cadelora/s3-us
# MinIO local standalone default: MINIO_ROOT_USER/MINIO_ROOT_PASSWORD from compose; no external account required

# Sandbox provider reference/default tuning (applies per provider via config_json, not global hardcode)
ARCHIL_SANDBOX_DEFAULT_VCPU=1
ARCHIL_SANDBOX_DEFAULT_MEM_MIB=2048
ARCHIL_SANDBOX_MAX_VCPU=32
ARCHIL_SANDBOX_MAX_MEM_MIB=65536
ARCHIL_SANDBOX_MAX_SESSION_SECONDS=86400
ARCHIL_SANDBOX_IDLE_TTL_SECONDS=1800
ARCHIL_EXEC_MAX_DURATION_SECONDS=300
ARCHIL_SANDBOX_DEFAULT_CONCURRENCY=5
ARCHIL_SANDBOX_MAX_COST_MINOR_DEFAULT=1000
```

- **Local standalone boot:** `minio` (or `local-dev` filesystem) is the default storage provider; no Archil credentials required. If no sandbox provider is configured/healthy, `/status` reports `sandboxes.providers=not_configured` and sandbox calls return `503 SANDBOX_BACKEND_NOT_CONFIGURED` without breaking boot.
- **Provider-specific config** (endpoints, regions, max sizes, cost model, capability overrides) lives in `cadelora.storage_providers.config_json`/`cadelora.sandbox_providers.config_json` and vault refs, not in code paths that assume Archil. Runtime per-disk S3 creds or provider tokens are fetched from the vault/KMS per org/tenant with TTL and never stored raw in PostgreSQL or argv.

## 12. Rollout Phases, Migration, Rollback and Failure Modes

### Rollout Phases
- **Phase 0 — Verify reference provider and registry baseline (~0.5 day):** confirm Archil plan/limits via `/api/billing/subscription`, choose regions, create dev key, run PoC (disk create, S3 put/get/range/list/delete with `when_required` + path-style, `disk.exec`, share URL, sandbox deny-egress, cleanup). Define `cadelora.storage_providers`/`cadelora.sandbox_providers` schema and seed Archil as reference/default + MinIO/local dev.
- **Phase 1 — Provider-neutral artifact adapter P0 (~3–5 days):** implement `ArtifactStore` + Archil reference adapter (`archil_store.go` + `archil_control.go`), S3-compatible adapter (AWS SDK Go v2) and local filesystem adapter; registry/routing resolution, config/env, `/status` probes, additive migration (`cadelora.artifacts.provider_id/region`, `cadelora.artifact_blobs`, `cadelora.storage_providers`, `cadelora.storage_routing_rules`, `cadelora.storage_bindings`), upload/download/staging-timeout wiring, erasure cascade across providers, audit, metrics/alerts. Run **shadow/dual-write**: write new artifacts to MinIO and Archil, verify SHA-256 and read parity, keep MinIO authoritative until parity is proven.
- **Phase 2 — Provisioning + backfill (~2–4 days):** `cadelora-admin storage-provider add/health` + `cadelora-admin provision-storage --org-id` (or lazy on first upload), per-org scoped credential rotation/TTL, `cadelora-admin migrate-artifacts --from minio --to archil --dry-run` then `--apply` with SHA-256 verification, switch reads org-by-org with source read fallback; verify rollback.
- **Phase 3 — Workspaces P1 (~1 week):** `cadelora.workspaces`/`workspace_branches` provider-neutral, branch-per-attempt from checkpoint where capability allows, scheduler GC/retention, console workspace/artifact states.
- **Phase 4 — Default-on metered sandboxes (committed):** `SandboxProvider` interface + Archil reference adapter + at least one alternative adapter skeleton/implementation (Modal/Fly/E2B/Kubernetes) with capability matrix; `cadelora.sandboxes`/`cadelora.sandbox_policies`/`cadelora.sandbox_profiles`/`cadelora.sandbox_providers`/`cadelora.sandbox_routing_rules`/`cadelora.sandbox_commands`/`cadelora.sandbox_files`/usage meters; `CADELORA_SANDBOXES_ENABLED=true` default with graceful not-configured degrade; plan allowances + add-on rates + Stripe metered SKU + cost preview; `RunBudget`/budget/concurrency caps; short-command + persistent VM lifecycle (pause/resume/stop/delete, idle auto-pause, 24h ceiling); egress deny-by-default + credential brokering; job-bound handler mode with scoped runtime tokens; AI/MCP + Ask Cadelora tools with optional provider/profile and confirmation; console screens CD-168..177; orphan GC + audit + OTel; local compose keeps boot working without Archil key.
- **Phase 5 — Multi-provider hardening & exit plan:** enable second provider/routing rules (residency/cost/GPU), failover drills, provider health dashboards, runbooks for provider outage/429/key rotation/erasure verification, sandbox budget/runaway incident runbook, subprocessor/DPA documentation, per-provider export/exit drill, provider replacement/removal procedure.

**Rollback:** flip routing rules / per-artifact `provider_id` / org binding back to source provider; dual-write or reverse backfill preserves data. No provider is required for local boot or disaster recovery; Archil remains reference/default but replaceable.

### Failure Modes

| Failure Mode | Behavior & Mitigation |
|---|---|
| Provider outage / timeout | Circuit breaker + timeout; artifact/sandbox endpoints return retryable `503 DEPENDENCY_UNAVAILABLE` or route to next eligible provider in policy/residency; health degraded; local boot unaffected. |
| `429` capacity/concurrency | Retry with backoff; alert; keep per-org budgets and bounded concurrency; route new work to fallback if policy allows. |
| Checksum mismatch | Delete staged object; reject upload; never transition to `ready`; keep source serving. |
| Disk/volume full / quota | Surface retryable storage error; alert; do not admit new staging intents beyond cap; failover to eligible provider for new writes if allowed. |
| Erasure incomplete | Retry idempotently across all providers; verify `List`/`Stat`; record per-provider counts; do not mark `completed` until verified. |
| Credential leak | Rotate provider credential via vault/control-plane token API; revoke scoped credentials/tokens; scrub logs; audit. |
| Provider API limitation hit (e.g. `501`, copy >5 GiB, no pause/resume) | Adapter normalizes errors; use `when_required` checksums/path-style/multipart/provider-appropriate copy; capability matrix routes around unsupported features; test in CI. |
| Branch/checkpoint accumulation | Bounded retention or whole-disk lifecycle; provider capability declared; note individual delete may be unsupported. |
| Sandbox cost spike | `RunBudget` pre-check, cost preview, per-workspace/org budget caps, included allowance + metered add-on, idle auto-pause, 24h ceiling, mid-run auto-pause/stop, alerts. |
| Region latency / egress | Co-locate control plane and workers with provider region; monitor egress; residency-aware routing. |
| Cross-region policy violation attempt | Deny explicit pin/fallback that crosses residency unless `allow_cross_region_fallback` and residency-compatible policy; audit denial; no silent data movement. |

## 13. Acceptance Gates

| Gate | Pass Condition |
|---|---|
| Artifact contract parity | 10 MiB cap, `artifacts/{org_id}/{artifact_id}` key, SHA-256 verified before `ready`, staging timeout deletes, download streams through `cadelora-api` with zero raw bucket URLs, for every `ArtifactStore` implementation. |
| Provider-neutral storage interface | `ArtifactStore` implements Put/Get/Range/List/Stat/Delete/SignShareURL/Copy/Health; Archil reference, S3-compatible (AWS/R2/GCS interop/MinIO), and local dev adapters pass contract tests; `cadelora.artifacts`/`cadelora.artifact_blobs` record `provider_id`/`region`; no Archil-only column required by domain logic. |
| Provider registry & secrets | `cadelora.storage_providers`/`cadelora.sandbox_providers` support multiple enabled providers, capability matrix, cost model, health checks, encrypted secret refs; provider secrets only in `cadelora-api`/`cadelora-admin`; absent from `cadelora-worker`, console, browser, logs, argv, `.env.example`; `ScrubLogString` redacts provider secrets. |
| Routing policies | Rules support org/customer/region/file type/class/plan/profile selectors, primary + ordered fallbacks, pinned vs auto, cost-aware and residency-aware selection, simultaneous multi-provider use (e.g. EU→Archil EU, US→S3 US; short→Archil, GPU/long→Modal); explicit pin validated against policy; no silent cross-region movement; routing decisions audited. |
| Tenant isolation | One provider resource/namespace per org/tenant; cross-org artifact access returns uniform `404`; RLS tests pass; branches never cross org boundaries; sandbox mounts only own workspace/scratch volume. |
| GDPR erasure across providers | All providers' credentials revoked, objects/volumes/disks deleted and verified, `cadelora.artifacts`/blobs marked `purged`, per-provider receipt counts recorded, 7-year tax retention intact. |
| Shadow/backfill/migration parity | Dual-write SHA-256/read parity verified; `migrate-artifacts --dry-run` then `--apply` verifies checksums; per-artifact provider column switches atomically; rollback restores source reads; provider decommission verified. |
| Default-on metered sandboxes | `CADELORA_SANDBOXES_ENABLED=true` default (legacy `ARCHIL_SANDBOXES_ENABLED`); workspace policy can disable/restrict and set allowed providers; Free hard-stopped at allowance; paid overage billed as `sandbox_usage_addon`; cost preview returned before start with resolved provider/profile; `RunBudget`/budget/concurrency/duration caps enforced; short command <=5 min, persistent <=24h, idle auto-pause 30 min; stop/pause/delete never quota-blocked; orphan GC verified. |
| Sandbox provider interface & profiles | `SandboxProvider` implements Create/Exec/Pause/Resume/Stop/Delete/Upload/Download/GetUsage/Cost/Health/Capabilities; Archil reference + at least architecture-level Modal/Fly/E2B/Kubernetes/custom adapters; profiles resolve by policy/capability; provider-specific features degrade explicitly; no provider hardcoded in sandbox domain. |
| Sandbox isolation & secrets | One org/tenant per sandbox; only own workspace/scratch volume mounted; deny-by-default egress verified; no provider account key in any sandbox; workers only short-lived scoped tokens; secret-like env rejected; brokered headers never visible in guest; delete removes root disk; erasure cascade verified. |
| Sandbox AI/MCP governance | External + Ask Cadelora tools use shared registry; optional `provider`/`profile` accepted, default routing policy applied, results/estimates return resolved provider/profile; admin policy controls allowed providers; scopes `sandbox:read\|write\|run` ∩ role ∩ policy; costly tools return estimate and require confirmation per policy mode; delete always confirms; audit has provider/profile, estimate/actual cost, confirmation_id/actor and no secrets/output; cross-tenant sandbox IDs return uniform `404`. |
| Metering normalization & margin | Provider usage normalized to canonical meters; `provider_cost_micros`, billed `cost_minor`, and `margin_minor` recorded per event/rollup; reconciliation against provider usage/billing endpoints; price book independent of provider; audit/report by provider/region/org/profile. |
| Local boot without external provider | No Archil/provider credentials: standalone boot passes, `/status` reports `sandboxes.providers=not_configured` (compat `archil.sandboxes=not_configured`), sandbox calls return retryable `503 SANDBOX_BACKEND_NOT_CONFIGURED`, MinIO/local filesystem remains default artifact backend. |

Cross-references: [Chapter 20](20-process-architecture-and-adrs.md), [Chapter 32](32-schedule-batch-and-artifact-ddl.md), [Chapter 36](36-go-live-ops-email-breakglass-and-gdpr-erasure.md), [Chapter 42](42-runbudget-hard-cap-and-cogs-protection.md), [Chapter 61](61-worker-control-and-enrollment-protocol.md), [Chapter 63](63-batch-schedule-artifact-and-governance-api.md), [Chapter 73](73-local-compose-stripe-mock-and-mailpit-setup.md), [Chapter 76](76-llm-mcp-integration.md), [Chapter 78](78-unique-differentiators.md), [Chapter 79](79-in-app-ai-assistant.md), [Chapter 80](80-benchmarks-cogs-and-capacity-envelope.md), [Chapter 81](81-aws-terraform-and-eks-pss-deployment.md), [Chapter 85](85-security-hardening-and-threat-model.md).
