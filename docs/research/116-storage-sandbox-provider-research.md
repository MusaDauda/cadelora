# 116 — Storage & Sandbox/Compute Providers for Cadelora

**Research date:** 2026-12-17  
**Prepared for:** Cadelora (durable job orchestration / queue SaaS; Go control plane + React console; multi-tenant PostgreSQL RLS; sandboxes/storage; MCP/AI assistant)  
**Scope:** Artifact/object storage and sandbox/VM compute providers, plus provider-abstraction/routing patterns and a COGS model against Cadelora's published sandbox/storage/egress add-on pricing.  
**Method:** Live vendor pricing pages, docs, trust/compliance pages, and selected third-party/AWS sources fetched on 2026-12-17. Prices are USD list prices unless stated. Where a page was dynamic or a rate was derived from an hourly figure, that is called out. Verify all pricing and contractual terms before signing; this market changes monthly.

---

## 1. Executive summary

Cadelora's architecture already points in the right direction: provider-neutral `ArtifactStore` and `SandboxProvider` interfaces, PostgreSQL as the sole authority, per-tenant provider resources, and Archil as the reference implementation. The live research supports keeping that architecture, but it does **not** support making Archil the only durable storage or the only sandbox provider.

### The six decisions that matter

1. **Use two storage tiers, not one.**
   - **Durable artifacts/payloads:** AWS S3 (primary if Cadelora's control plane is on AWS/EKS) or Cloudflare R2 (zero egress, lower storage cost, EU jurisdiction). Both are strongly consistent, S3-compatible, and 10×+ cheaper per GiB-month than Archil active storage.
   - **Hot POSIX workspace disks + disk-attached exec:** Archil. Its disk/exec model, Firecracker sandboxes, checkpoints/branches, and credential brokering are genuinely differentiated, but its S3 API is deliberately a filesystem exposed over S3 — no versioning, object lock, ACLs, tags, lifecycle, bucket policies, `ListBuckets`, or `UploadPartCopy` — and its active storage is $0.20/GiB-month.
   - **Never make Archil-managed disks the only copy of customer artifacts.** Use Archil BYOB (own S3/R2 bucket) or keep artifacts in S3/R2 directly.

2. **Archil Developer ($10/month minimum) is the right early-stage plan; Team ($500/month minimum) is the first "enterprise-ish" plan; Enterprise is required for DPA/BAA/BYOC/SLA/private networking and BYOB checkpoints.**
   - Archil Developer: 1,000 disks/region, 20 concurrent sandboxes, BYOB, external mounts, network controls, credential brokering. Good for early SaaS.
   - Archil Team: 25,000 disks, 250 concurrent sandboxes, 3 workspaces, SOC 2 documentation, shared Slack; **$500/month minimum** (usage counts toward it). This is the plan Cadelora needs before selling Team-level sandbox concurrency (50 slots) or passing SOC 2 vendor review.
   - Archil Enterprise: custom minimum; adds HIPAA DPA/BAA, BYOC, PrivateLink/VPC peering, SSO/SCIM, advanced API key permissions, 24/7 support, SLA, and checkpoints/branches on BYOB disks.
   - **Capacity trap:** Cadelora's Team plan allows 50 concurrency slots, while Archil Developer caps at 20 concurrent sandboxes. Cadelora's Enterprise plan (250+) aligns with Archil Team (250). Either cap Archil-routed sandbox concurrency by plan or budget Archil Team before selling Team sandboxes.

3. **Archil is excellent for short commands and disk-centric sandboxes; Northflank is the strongest second provider for long-running CPU/GPU and BYOC.**
   - **Archil** is the cheapest and most integrated option for `disk.exec` short commands ($0.05/1,000 calls at default 2 vCPU/4 GiB, execution included, up to 5 minutes per command) and disk-backed persistent sandboxes ($0.055/vCPU-hr + $0.020/GiB-hr; 1 vCPU/2 GiB = **$0.095/hr**). It has Firecracker microVMs, pause/resume with memory, forks/checkpoints (13 ms checkpoint / 33 ms branch), egress firewall with credential brokering, and strong disk consistency. It has **no GPU SKU**, no public APAC region, a 24-hour session cap (then pauses), and a 24-hour maximum idle timeout; BYOC is Enterprise.
   - **Northflank** is the best cost/compliance/BYOC alternative: Cloud Hypervisor microVMs for CPU and gVisor for GPU, sub-second cold starts (~0.8 s), pause/resume, egress secrets/mTLS, BYOC (Kata + gVisor on your cluster), SOC 2 Type II + HIPAA + ISO 27001, at **$0.01667/vCPU-hr + $0.00833/GB-hr** (1 vCPU/2 GiB = **$0.0333/hr**) and GPUs from $0.80/hr (L4) to $2.74/hr (H100). Caveat: pause loses ephemeral storage; no Archil-style memory fork/branch; project region is fixed at creation; BYOC microVM requires bare metal or nested virtualization.
   - **Modal** is the best "burst GPU + huge concurrency" provider: gVisor or microVM isolation, per-second CPU/memory, GPUs from T4 to B200, 10,000 concurrent sandboxes on Team, snapshots, outbound policies with secret injection. Caveats: non-preemptible sandbox rates are 3× preemptible Function rates, region multipliers 1.15×/1.75×, HIPAA only on Enterprise, and a 1 vCPU/2 GiB sandbox is roughly **$0.119/hr** (if 1 vCPU = 0.5 physical core) or **$0.190/hr** (if treated as one physical core).
   - **E2B** is a strong DX alternative (Firecracker, pause/resume with memory, fork/snapshots, secrets injection, SOC 2, HIPAA on Enterprise, EU cluster). But it is **CPU-only** (no GPU), Hobby is 1-hour sessions, Pro is $150/month + usage, and extra concurrency is expensive ($500/month per +500 sandboxes).
   - **Fly Machines** are Firecracker-based and cheap (shared 1 vCPU/2 GiB ≈ $0.0174/hr; performance-1x/2 GiB $33/month ≈ $0.0452/hr), with suspend/resume, global regions, and HIPAA BAA pre-signed on all plans. But the Machines API is lifecycle/config-oriented, not a per-command sandbox API; network policies are port/protocol based, not domain-based; and it is better for long-lived per-tenant VMs than high-volume short commands.
   - **Cloudflare Sandboxes/Containers** are microVM-isolated with a good network story, but control requires a Worker/Durable Object, cold starts are 1–3 s, inactivity timeout is capped at 6 h, snapshots are beta and filesystem-only, per-instance limits are 4 vCPU/12 GiB/20 GB, and there is no GPU. Good if Cadelora commits to Cloudflare Workers; awkward for an AWS/EKS Go control plane.
   - **Railway** and **Render** are credible niche options. Railway has cheap memory, checkpoints/forks/templates, up to 24 vCPU/24 GiB on Pro, SOC 2/HIPAA, but no pause/memory snapshot and idle timeout destroys the sandbox (disk lost unless checkpointed). Render Sandboxes are in public beta, only in Oregon for sandboxes, but have runtime snapshots (memory + CPU), credential brokering, 30-day runtime, and competitive rates ($0.12/active CPU-hr + $0.019/GiB-hr).
   - **Daytona** has good specs (<90 ms startup, VM pause/resume/fork, GPU, SOC 2/HIPAA/ISO), but the organization sandbox ceiling is only 4 vCPU/8 GiB/10 GiB (GPU scales separately), container sandboxes cannot pause/fork, and the open-source repository is no longer maintained (core moved private as of June 2026). Treat it as a secondary/price-competitive option, not a platform foundation.

4. **Fix the unit-economics labels in Chapter 77 before using them for pricing decisions.**
   - Chapter 77 labels `$0.24/hr`, `$0.25/1k calls`, `$0.50/GiB-mo`, and `$0.15/GB` as "Archil Developer/Team reference COGS." They are **Cadelora's retail add-on prices**, not Archil's COGS.
   - Actual Archil list COGS for the default 1 vCPU/2 GiB sandbox is **$0.095/hr** (CPU $0.055 + 2 GiB × $0.020). At Cadelora's $0.24/hr retail price, gross margin is **60.4%** on provider compute. Calls are **80%** gross margin ($0.05/1k COGS vs $0.25/1k retail). Active storage is **60%** gross margin ($0.20 vs $0.50), archive storage is much higher, and direct egress is **53.3%** ($0.07 vs $0.15).

5. **Egress is the margin trap.**
   - If a browser downloads an Archil artifact through Cadelora's AWS/EKS API, the bytes go **Archil → EKS at $0.07/GB** and then **EKS → internet at ~$0.09/GB** (AWS first 10 TB tier) = **~$0.16/GB COGS** against $0.15/GB retail: negative margin.
   - Fixes: (a) mint short-TTL direct signed URLs (Archil share URLs 1 s–7 days; S3/R2 presigned URLs up to 7 days) after Cadelora auth/audit; (b) keep durable artifacts in S3/R2 in the same AWS region so provider→EKS is free and only AWS egress applies (~$0.09/GB, 40% margin); or (c) raise the egress add-on to ~$0.20/GB for double-hop traffic. Do not silently eat the double hop.

6. **Flat per-call pricing only works for Archil-style flat-per-call execution or short commands on per-second providers.**
   - At $0.25/1,000 calls ($0.00025/call), a 1 vCPU/2 GiB command breaks even at roughly **10.9 s on E2B/Daytona**, **7.6 s on Modal**, **27 s on Northflank**, **8.2 s on Railway (100% CPU)**, **7.0 s on Cloudflare standard-2**, and **5.7 s on Render** (full CPU). Archil is flat $0.00005/call for up to 5 minutes, so it has no duration break-even risk. A 5-minute command on E2B costs ~$0.0069 in COGS against $0.00025 revenue — a ~27× loss. Enforce short timeouts (e.g., ≤5–10 s) on non-Archil providers, or bill duration-based exec separately from the flat per-call SKU.

### Top recommendation table

| Need | Recommendation | Why | Key caveat |
|---|---|---|---|
| Durable artifacts (default) | **Recommended: AWS S3** (same region as EKS); **Alternative: Cloudflare R2** | Strong consistency, mature IAM/STS, versioning/Object Lock/lifecycle, Go SDK, same-region free to EKS; R2 is cheaper with zero egress | S3 egress $0.09/GB; request costs; R2 price rises to $0.0185/GB-mo for new subs from 2027-01-01 |
| Durable artifacts (cost/egress-sensitive, early) | **Recommended alternative: Cloudflare R2** | $0.0185/GB-mo (2027), free egress, 10 GB free, EU jurisdiction, strong global consistency, S3 API | Not full AWS feature parity; Cloudflare account concentration; price change; REST management API rate limit |
| Hot workspace disks + short exec | **Recommended: Archil** (Developer early → Team) | Firecracker, persistent disk per tenant, `disk.exec` flat per call, checkpoints/branches, credential brokering, strong disk consistency | No GPU; no APAC public region; active storage $0.20/GiB-mo; 20 concurrent on Developer; no Go SDK; S3 feature gaps; DPA/BAA Enterprise only |
| Long-running CPU sandbox (secondary/primary alternative) | **Recommended: Northflank** | Cheapest compliant microVM/gVisor option; <1 s boot; pause/resume; egress secrets; BYOC on EKS; SOC 2/HIPAA/ISO 27001 | Pause loses ephemeral data; no memory fork/branch; region fixed per project; BYOC microVM needs bare metal/nested virt |
| GPU sandboxes | **Recommended: Modal** or **Northflank** | Modal: broad GPU catalog, huge concurrency, snapshots, outbound policies; Northflank: lower GPU list prices and BYOC | Modal non-preemptible 3×, region multipliers, HIPAA Enterprise; Northflank GPU is gVisor, region/project constraints |
| Enterprise/BYOC/air-gap | **Recommended: Northflank BYOC** or **EKS + agent-sandbox + gVisor/Kata** | Customer VPC/control, residency, no data leaving; Northflank manages the platform; self-host maximizes control | Ops burden for self-host; Kata needs bare metal/nested virt; gVisor compatibility limits |
| Developer-experience alternative | **Alternative: E2B** | Simple SDK, Firecracker, pause/resume/fork/snapshots, secrets injection, SOC 2/HIPAA Enterprise, EU cluster | CPU-only; Pro $150/mo; concurrency add-ons expensive; Enterprise $2k/mo commit |
| Cheap persistent VMs / global apps | **Alternative: Fly Machines** | Firecracker, cheap shared/performance VMs, suspend/resume, 17 regions, HIPAA BAA all plans | Not a per-command sandbox API; port-based network policy; no domain egress brokering; plan machine caps |
| Cloudflare-native sandboxes | **Alternative (conditional): Cloudflare Containers/Sandboxes** | MicroVM isolation, Cloudflare network, R2 integration, $5 Workers Paid + usage | Requires Worker/DO; 1–3 s cold starts; 6 h inactivity cap; snapshots beta; no GPU; R2 egress still billed |
| Beta / niche | **Alternative: Render Sandboxes** (beta), **Railway VMs** | Render: runtime snapshots, credential brokering, 30-day runtime, Oregon-only beta. Railway: cheap memory, checkpoints/forks, 24 vCPU/24 GiB Pro | Render beta, 1 region; Railway destroys idle sandbox (no pause), disk-only checkpoints, no memory snapshot |
| Archive/backup only | **Alternative: Backblaze B2**, **Wasabi**, **Tigris** | B2 $0.00695/GB-mo, 3× free egress; Wasabi $0.00799/GB-mo, free egress/API; Tigris $0.02/GB-mo, zero egress, global | B2 account region fixed; S3 quirks; Wasabi 1 TB monthly minimum + 90-day minimum duration + fair-use egress; Tigris SOC 2 only, global consistency eventual |
| Self-host object storage | **Avoid for production SaaS: MinIO OSS** | AGPLv3; vendor states OSS is end-of-life; AIStor Free is single-node only; Enterprise Lite/Enterprise are paid | Only use MinIO for local/standalone dev, or buy AIStor commercial with support |
| Local filesystem | **Dev/test only** | Zero cost, simple; no durability, no multi-node, no isolation, no compliance | Never production multi-tenant |
| Vendor-specific traps | **Avoid: Archil as sole durable artifact store; MinIO OSS production; local FS production; Wasabi for small per-tenant artifacts; Daytona as platform foundation; self-host Firecracker without orchestration** | See sections for reasons | — |

---

## 2. Decision criteria and weighting

For Cadelora's stage (early SaaS, enterprise-ready ambitions, AWS/EKS likely), the criteria that should drive provider selection are:

| Criterion | Weight | What "good" means for Cadelora |
|---|---:|---|
| AWS/EKS and Go control-plane fit | 20% | First-class Go SDK or clean REST; same-region latency; IAM/STS; VPC/PrivateLink; no mandatory proprietary runtime |
| Security/isolation for untrusted code | 15% | Hardware virtualization (Firecracker/KVM/microVM) or gVisor; no cross-tenant escape; egress deny-by-default; secrets never in guest |
| Compliance and data residency | 15% | SOC 2 Type II report; DPA/BAA availability at a purchasable tier; US/EU regions; no silent cross-region movement |
| Unit economics vs Cadelora add-on prices | 15% | ≥50% gross margin on compute, calls, storage, egress; no negative-margin path; predictable minimums |
| Scale/limits | 10% | Per-tenant disks/buckets; concurrency ≥ Cadelora plan limits; disk/bucket count headroom; region coverage |
| Portability/exit cost | 10% | Standard OCI images; S3-compatible object storage; user-owned bucket option; documented export; no proprietary sole copy |
| API/SDK and webhooks/events | 5% | Go support; idempotency; lifecycle events; clear error semantics; stable API |
| Operational burden | 5% | Managed control plane; health/status page; support/SLA; no need to run hypervisor or storage cluster |
| Maturity/vendor risk | 5% | Funding/roadmap, public status, changelog, customer evidence, not end-of-life |

**Key interpretation:** Cadelora is not buying a single "best" provider; it is buying a **portfolio** with hard residency/capability routing. The highest-weight criteria (AWS/EKS fit, compliance, economics) point to S3/R2 for durable artifacts and a two-provider sandbox strategy: Archil for disk/exec + Northflank (or Modal) for long/GPU workloads.

---

## 3. Artifact / object storage providers

### 3.1 Archil (disks + S3 API)

**What it is:** Archil provides persistent, shared disks (POSIX filesystem + S3-compatible API) and Firecracker sandboxes/serverless execution. Disks can use Archil-managed storage or synchronize to a customer-owned S3/GCS/R2 bucket (BYOB).

**Verified pricing (accessed 2026-12-17):**

| Item | Rate | Notes |
|---|---:|---|
| Active storage | **$0.200/GiB-month** | Time-weighted average data in Archil's high-speed storage layer; cached/written data stays active up to 1 hour after last access/flush |
| Archive storage (Archil-managed disks) | **$0.025/GB-month** | All data on Archil-managed disks, active or not; BYOB disks do not pay archive |
| Serverless tool calls | **$0.050/1,000 calls** | Default size 2 vCPU/4 GiB; execution included; larger sizes multiply call count; up to 5 min/command |
| Sandbox CPU | **$0.055/vCPU-hour** | While running; paused/stopped time is free |
| Sandbox memory | **$0.020/GiB-hour** | While running; paused/stopped time is free |
| Egress out of Archil | **$0.070/GB** | Free to Archil sandboxes/serverless execution; external compute pays $0.07/GB |
| Free | $0 | 5 file systems (10 GB each), 1,000 tool calls/month, 1 hour default sandbox compute (1 vCPU-hr + 2 GiB-hr); Free sessions max 30 min; hard caps; no BYOB; managed allowlist only |
| Developer | **$10/month minimum** | 1,000 file systems, 20 concurrent sandboxes, BYOB, external mounts, advanced observability, private images, network policies + credential brokering; usage counts toward minimum |
| Team | **$500/month minimum** | 25,000 file systems, 250 concurrent sandboxes (+500 for $500/month per block), 3 workspaces, SOC 2 documentation, shared Slack; usage counts toward minimum |
| Enterprise | Custom | Unlimited capacity, SOC 2 + HIPAA DPA/BAA, BYOC/on-prem, SSO/SCIM, advanced API key permissions, private networking (PrivateLink/VPC peering), 24/7 support, SLA, checkpoints/branches on BYOB |

Sources: [Archil pricing](https://archil.com/pricing), [Archil billing docs](https://docs.archil.com/administration/billing), [Archil limits](https://docs.archil.com/reference/limits), [Archil regions](https://docs.archil.com/reference/regions), [Archil security](https://docs.archil.com/details/security).

**Limits and behavior:**

- Sandboxes: 1–32 vCPU, 0.25–64 GiB memory, x86-64, public/private OCI images; max session 24 h (then pauses); default idle timeout 30 min; max idle 24 h; default 32 concurrent commands, max 256; each sandbox's root filesystem is an internal Archil-managed disk (cannot be disabled), so paused/stopped sandboxes keep consuming storage; maintenance events can pause running sandboxes and require resume.
- Serverless execution: default 2 vCPU/4 GiB, configurable 1–32 vCPU / 256 MiB–64 GiB; max command 5 min; max command length 100 KiB; max output 4 MiB per stream (stdout/stderr); default-size call counts 1 per `exec`/`grep`/SQLite query, larger sizes multiply by CPU/memory multiple.
- Disks: max file size 1 PiB; 5,000 connected clients per disk; max write throughput 1 GB/s per disk; 1,000 disks/region on Developer, 25,000 on Team, unlimited Enterprise; BYOB data source files max 5 TiB, path/key max 1,024 bytes, 100k entries per directory over S3.
- S3 API: path-style only; `PutObject` max 5 GiB, multipart up to 5 TiB / 10,000 parts / 5 GiB parts, `CopyObject` max 5 GiB same-bucket, `ListObjectsV2` 1,000 keys/page, `DeleteObjects` 1,000 keys, share URLs 1 s–7 days (default 24 h). No `ListBuckets`, no `UploadPartCopy`, no `aws-chunked`/`STREAMING-*` bodies (must force `request_checksum_calculation=when_required`), no S3 versioning, object lock, ACLs, tags, lifecycle rules, or bucket policies; browser CORS allowlist requires contacting Archil support; keys must fit data source key limits.
- Consistency: strong consistency between Archil clients (disk), including S3 API; mounted clients buffer writes/cache reads; BYOB sync to the backing bucket is asynchronous (file copied after ~15 s without writes, no later than 10 min after first unsynced write; bucket→disk listing refresh up to 5 min). POSIX metadata (mode/owner/xattrs) is not written to the bucket; directory renames aren't atomic in the bucket; deleting a disk does not delete bucket objects.
- Checkpoints/branches: ~13 ms checkpoint, ~33 ms branch, copy-on-write billed once for shared base plus unique data; BYOB checkpoints/branches require Enterprise; sandbox with mounted disks must be stopped before fork; running/paused sandbox with mounted disks refuses fork with `409 sandbox_fork_mounted`.
- Regions: AWS `us-east-1`, `us-west-2`, `eu-west-1` (storage + serverless execution + sandboxes); GCP `us-central1` storage only (no exec/sandboxes); preview `aws-us-east-2`, `gcp-europe-west4`; BYOC (AWS/GCP/Azure/bare metal) Enterprise, full platform including sandboxes/exec.
- Compliance: ongoing SOC 2 Type II audits; SOC 2 documentation on Team/Enterprise; DPA and BAA available to Enterprise; GDPR/CCPA; designed for 99.999% durability and 99.99% availability; contractual SLA Enterprise; BYOC telemetry scrubbed of PII/PHI and file paths/names blocked.
- API/SDK: TypeScript and Python SDKs; REST control-plane API; **no official Go SDK** — Cadelora's Go control plane should use AWS SDK for Go v2 for the S3 path plus a thin REST client for disks/sandboxes, and must PoC JSON casing/error behavior before freezing.
- Data ownership/exit: managed disks export via S3 API or mount; BYOB files are ordinary objects in your bucket, readable without Archil; sandbox images are standard OCI; Archil documents mounting the same disk in E2B/Daytona/Modal/Vercel/any Linux machine. Checkpoints/branches on BYOB are proprietary and Enterprise-only.

**Fit for Cadelora:** Strong for hot per-tenant workspace disks, `disk.exec` short commands, persistent disk-attached sandboxes, and checkpoint/branch experiments. Weak as the sole durable artifact store because of S3 feature gaps, active storage price, no versioning/object lock/lifecycle, no APAC public compute, and no Go SDK. Use BYOB or dual-write artifacts to S3/R2.

**Skeptical notes / discrepancies:**

- Pricing page shows Free "1 hour of sandboxes" while limits docs say Free sessions last at most 30 minutes and billing says Free includes 1 vCPU-hr + 2 GiB-hr per month. These are consistent only if "1 hour" means monthly compute allowance, not session length; do not market it as 1-hour sessions.
- Pricing page puts "SOC 2" under Team, with Developer "not included"; docs Security page says reports are available via Trust Center without stating a plan gate. Billing docs say Team and Enterprise include SOC 2 documentation. Confirm report access and whether a bridge letter is available on Developer before relying on it in a security questionnaire.
- "Multi-AZ durability" and "99.999% durability / 99.99% availability" are designs; the availability SLA is Enterprise-only. Do not represent them as contractual on Developer/Team.
- Each sandbox root disk is an Archil-managed disk; the disk quota likely includes sandbox root disks. Verify with Archil before assuming 1,000 concurrent/retained sandboxes on Developer.

---

### 3.2 AWS S3

**Verified pricing (us-east-1, accessed 2026-12-17 via AWS price list):**

| Item | Rate |
|---|---:|
| S3 Standard storage | **$0.023/GB-month** first 50 TB; $0.022 next 450 TB; $0.021 over 500 TB |
| PUT/COPY/POST/LIST | **$0.005/1,000 requests** |
| GET/SELECT/other | **$0.0004/1,000 requests** |
| Data transfer out to internet | **$0.09/GB** first 10 TB/month (100 GB/month free across AWS services) |
| Free tier | 100 GB data transfer out/month; S3 free tier allowances vary by account/region |

Sources: [S3 pricing](https://aws.amazon.com/s3/pricing/), [AWS S3 price list us-east-1](https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AmazonS3/current/us-east-1/index.json), [S3 consistency](https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html#ConsistencyModel), [S3 multipart limits](https://docs.aws.amazon.com/AmazonS3/latest/userguide/qfacts.html), [presigned URLs](https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html).

**Key facts:**

- Strong read-after-write consistency for PUT/DELETE, including overwrites and deletes; strong consistency for list/metadata/ACL/tag reads.
- Max object 48.8 TiB; multipart 10,000 parts, 5 MiB–5 GiB parts; no minimum last-part size.
- Presigned URLs: IAM user SigV4 up to 7 days; temporary credentials (role/STS) expire with the session, typically ≤6 h for EC2 role credentials.
- Security/isolation: per-tenant prefix + bucket policies + IAM/STS session policies; SSE-S3/SSE-KMS; Object Lock (governance/compliance), versioning, lifecycle, replication, event notifications, Access Points, VPC endpoints, PrivateLink; Block Public Access.
- Residency: broad region coverage; data stays in selected region unless replicated/transferred; AWS DPA/BAA covers S3 (HIPAA-eligible services; verify specific configuration).
- Compliance: SOC 1/2/3, ISO 27001/27017/27018, PCI DSS, HIPAA, FedRAMP, etc.; mature enterprise procurement.
- API/SDK: best-in-class AWS SDK for Go v2, S3-compatible ecosystem, event notifications, inventory, Storage Lens.
- Exit: S3 API is the de facto standard; `aws s3 sync`/rclone/Batch Operations; egress cost is the main exit tax.

**Fit for Cadelora:** Best default durable artifact store if Cadelora's control plane is on AWS/EKS: same-region S3→EKS is free, IAM/STS gives per-tenant scoped access, Object Lock/versioning/lifecycle satisfy enterprise retention, and Go SDK is excellent. Cost: $0.023/GB-mo is 10× cheaper than Archil active storage; egress $0.09/GB is manageable at a $0.15/GB retail price (40% gross margin) if there is no double-hop.

**Skeptical notes:** Request costs matter for very small objects; S3 is not a POSIX filesystem (no `disk.exec`, no atomic rename, no checkpoints); per-tenant isolation is logical (prefix/IAM), not physical; cross-account/region setups add complexity; egress can exceed storage costs for read-heavy workloads.

---

### 3.3 Cloudflare R2

**Verified pricing (accessed 2026-12-17; pricing page last updated 2026-12-15):**

| Item | Standard | Infrequent Access |
|---|---:|---:|
| Storage | **$0.0185/GB-month** for new PAYG subs on/after 2027-01-01; existing subs keep $0.015 until 2027-03-15, then $0.0185 | $0.01/GB-month |
| Class A operations (PUT, LIST, COPY, multipart, lifecycle transitions, etc.) | **$4.50/million** ($0.0045/1,000) | $9.00/million |
| Class B operations (GET, HEAD, etc.) | **$0.36/million** ($0.00036/1,000) | $0.90/million |
| Egress to internet | **Free** | Free |
| Free tier | 10 GB-month storage, 1 million Class A/month, 10 million Class B/month, free egress | Free tier does not apply to IA |
| Buckets | 1,000,000 default; first 100,000 included; $0.10/month per additional bucket | — |

Sources: [R2 pricing](https://developers.cloudflare.com/r2/pricing/), [R2 limits](https://developers.cloudflare.com/r2/platform/limits/), [R2 consistency](https://developers.cloudflare.com/r2/reference/consistency/), [R2 data location](https://developers.cloudflare.com/r2/reference/data-location/), [R2 S3 API compatibility](https://developers.cloudflare.com/r2/api/s3/api/).

**Key facts:**

- Strong global consistency for reads, writes, deletes, list, metadata, IAM.
- Object size up to 5 TiB; max single upload 5 GiB (4.995 GiB); multipart up to 4.995 TiB; max 1,000 keys per list page; max 100 concurrent writes to same key (higher returns 429); default bandwidth 100 Gbps upload/download per account (throttled, not rejected, above limit); Cloudflare REST management API 1,200 requests/5 min; use S3 API/Workers for object traffic.
- Data location: Automatic (closest region to bucket create caller), Location Hints (best effort, not guaranteed), or **Jurisdictional Restrictions** (e.g., `eu`) that guarantee objects are stored within a jurisdiction. Location hints only honored on first bucket creation.
- S3 API: broad compatibility, conditional operations (`If-Match`, `If-None-Match`), presigned URLs, temporary credentials, bucket locks, object lifecycles, storage classes (Standard/IA), event notifications, data access logs, CORS. Verify any specific S3 feature against the compatibility page before relying on it.
- Compliance: Cloudflare holds SOC 2 Type II and ISO 27001; EU jurisdiction available; HIPAA BAA availability/scope for R2 must be confirmed contractually (Cloudflare's compliance portfolio is broad, but verify R2 and the desired data types are in scope).
- API/SDK: S3-compatible via AWS SDKs; Workers API; Cloudflare REST API; Go via AWS SDK for Go v2.
- Exit: standard S3 API; egress free makes leaving cheap; objects are ordinary S3 objects.

**Fit for Cadelora:** Excellent durable artifact store for early SaaS and egress-sensitive workloads: zero egress, lower storage cost than S3, strong consistency, EU jurisdiction, free tier. If Cadelora's API is on AWS/EKS, R2→EKS egress is free, then AWS egress applies (~$0.09/GB, 40% margin at $0.15/GB). Caveats: 2027 price increase, Cloudflare account concentration, not AWS-native IAM (separate API tokens), management API rate limit, and feature parity should be tested.

---

### 3.4 Google Cloud Storage (GCS)

**Verified pricing (accessed 2026-12-17; hourly figures converted at 730 h/month):**

| Item | Rate |
|---|---:|
| Standard storage, regional | **$0.000030137/GiB-hour ≈ $0.022/GiB-month** |
| Standard storage, multi-region | **$0.000035616/GiB-hour ≈ $0.026/GiB-month** |
| Nearline / Coldline / Archive (regional) | $0.000015068 / $0.000006027 / $0.000001918 per GiB-hour (≈ $0.011 / $0.0044 / $0.0014/GiB-month) |
| Class A operations (flat namespace) | $0.005/1,000 |
| Class B operations (flat namespace) | $0.0004/1,000 |
| Egress to worldwide destinations (excl. Asia/Australia) | **$0.12/GB** first 10 TiB; $0.11 next 140 TiB; $0.08 above 150 TiB |
| Egress to Asia/China/Australia | Higher (Asia $0.12/GB first tier; China $0.23/GB; Australia $0.19/GB) |
| Always Free | 5 GB-month Standard in us-west1/us-central1/us-east1 only; 5,000 Class A + 50,000 Class B operations/month |

Sources: [GCS pricing](https://cloud.google.com/storage/pricing), [GCS consistency](https://cloud.google.com/storage/docs/consistency), [GCS interoperability](https://cloud.google.com/storage/docs/interoperability), [GCS locations](https://cloud.google.com/storage/docs/locations).

**Key facts:**

- Strong global consistency for object read-after-write, read-after-delete, list, and metadata; publicly readable cached objects can be eventually consistent unless cache control is managed.
- S3 interoperability via the XML API and HMAC keys (V4 signing); not the native JSON API. Some S3 tools work; verify feature parity (conditional headers, checksums, multipart, etc.) per tool.
- Rich features: versioning, Object Retention/Lock, lifecycle, Autoclass, soft delete, uniform bucket-level access, IAM conditions, signed URLs (V4), customer-managed encryption keys, dual-region/multi-region, hierarchical namespace.
- Per-tenant isolation: prefixes + IAM conditions + STS; service account HMAC keys for S3 interop; signed URLs.
- Residency: regional, dual-region, multi-region, and location constraints; broad compliance (SOC, ISO, HIPAA, PCI, FedRAMP).
- API/SDK: strong Go SDK (`cloud.google.com/go/storage`), gRPC/JSON/XML; not native S3 for the primary SDK.
- Exit: `gsutil`/Storage Transfer Service/rclone; egress $0.12/GB is the highest of the major object stores.

**Fit for Cadelora:** Only compelling if Cadelora is already on GCP or a customer mandates GCP. For an AWS/EKS control plane, GCS adds cross-cloud egress ($0.12/GB to leave GCP, then AWS egress if proxied) and a second IAM model. S3 interop is useful but not as seamless as AWS S3 or R2.

---

### 3.5 Backblaze B2

**Verified pricing (accessed 2026-12-17; U.S. West list; machine-readable pricing page):**

| Item | Rate |
|---|---:|
| Storage | **$6.95/TB/month = $0.00695/GB-month** (billed on byte-hours; annual 1–5 year terms available) |
| Free storage | First **10 GB** always free |
| Egress | Free up to **3× average monthly stored data**; overage **$0.01/GB**; unlimited free egress to/through listed CDN/compute partners (Fastly, Cloudflare, bunny.net, CacheFly, CoreWeave, Equinix Metal, Vultr, phoenixNAP) |
| Transactions | Class A/B/C free for pay-as-you-go; Class D **$0.004/10,000 calls**; first 2,500 Class D calls/day free |
| Minimums | No minimum file size fee; no minimum storage duration fee |
| B2 Overdrive | From $15/TB/month; unlimited free egress to any destination; multi-petabyte commitment required |

Sources: [B2 pricing](https://www.backblaze.com/cloud-storage/pricing), [B2 machine-readable pricing](https://www.backblaze.com/pricing.md), [B2 S3-compatible API](https://www.backblaze.com/docs/cloud-storage-s3-compatible-api), [B2 regions](https://www.backblaze.com/docs/cloud-storage-data-regions), [B2 compliance](https://www.backblaze.com/cloud-storage/compliance).

**Key facts:**

- S3-compatible API + B2 Native API; AWS SDKs work with S3-compatible app keys; official Java/Python/Go SDKs for Native API; presigned URLs for download/upload; SSE-B2 or SSE-C.
- S3 compatibility gaps: limited ACL support (object-level ACLs not supported; bucket ACL only private/public-read), object tagging not fully supported (`x-amz-tagging` rejected on CopyObject/PutObject; GetObjectTagging returns empty), some S3 features unsupported. Verify against the current unsupported-features list.
- Regions: US East (Reston, VA), US West (Sacramento/Phoenix), EU Central (Amsterdam), CA East (Toronto). **Region is chosen at account creation and cannot be changed**; one region per account. Multi-region requires separate accounts or Cloud Replication.
- No minimum storage duration; object lock available; lifecycle rules; Cloud Replication; rate limits documented.
- Compliance: SOC 2 Type 2, HIPAA BAA on request, ISO 27001 via data centers, GDPR/UK GDPR DPAs, PCI-DSS via Stripe, TPN Blue Shield, GovRAMP progressing, TX-RAMP provisional.
- API/SDK: good; S3 quirks mean Cadelora's adapter must normalize errors/features.
- Exit: S3 API / B2 Native API / rclone; egress mostly free up to 3× stored; no minimum duration.

**Fit for Cadelora:** Best pure cost-per-GB durable artifact/archive store: $0.00695/GB-mo with generous free egress. Good for cold/archival artifacts, backups, large payloads. Weaker as a hot multi-region primary because one region per account, S3 feature gaps, and account-level region lock. Great as a second copy / archive tier behind Cadelora's `ArtifactStore`.

---

### 3.6 Wasabi

**Verified pricing (accessed 2026-12-17; pricing changes effective 2026-07-01):**

| Item | Rate |
|---|---:|---:|
| Pay-as-you-go storage | **$7.99/TB/month = $0.00799/GB-month** (all regions: North America, EMEA, APAC) |
| Reserved Capacity Storage (RCS) | Based on $7.99/TB/month with term/capacity discounts; minimum purchase 25 TB |
| Minimum monthly charge | **Tied to 1 TB of active storage per account** (if you store less than 1 TB, you are still charged for 1 TB) |
| Minimum storage duration | **90 days** on Pay-Go; objects deleted earlier incur a "Timed Deleted Storage" charge for the remaining days |
| Egress & API requests | **$0** subject to Wasabi's free egress/API policies |
| Fair use egress policy | Monthly egress ≤ active storage is a good fit; if egress regularly exceeds active storage, Wasabi reserves the right to limit or suspend service |
| Trial | 30 days/100 GB with company email; 14 days/10 GB with freemail |

Sources: [Wasabi pricing](https://wasabi.com/pricing), [Wasabi May 2026 pricing notice](https://docs.wasabi.com/docs/may-2026-wasabi-pricing), [Wasabi pricing FAQs](https://www.wasabi.com/pricing/faq), [Wasabi service URLs/regions](https://docs.wasabi.com/docs/service-urls-for-wasabis-storage-regions-2), [Wasabi compliance](https://docs.wasabi.com/docs/what-third-party-compliances-have-been-attained-by-wasabi).

**Key facts:**

- S3-compatible; many regions (US East/Central/West, Canada, EU Central/Frankfurt/UK/Paris/Milan, APAC Japan/Singapore/Sydney, etc.).
- Object Lock and Compliance mode (mutually exclusive per bucket); versioning; lifecycle; event notifications; bucket policies; IAM-like users/roles/policies; MUA.
- Compliance: data centers SOC 2, ISO 27001, PCI-DSS; Wasabi ISO 27001:2022; HIPAA (BAA via sales), GDPR, CJIS, FERPA, SEC 17a-4.
- API/SDK: S3-compatible; AWS SDKs; no proprietary API required.
- Exit: S3 API; egress free within fair use; 90-day minimum duration means deleting early is not free.

**Fit for Cadelora:** Cheap hot storage with free egress, good for large artifact/archive buckets. **Poor fit for small per-tenant artifacts or ephemeral job payloads**: 1 TB monthly minimum (~$7.99 floor) and 90-day minimum duration penalize churn; fair-use egress is not truly unlimited; per-account minimum complicates multi-tenant free tiers. Use only for bulk/long-lived data if at all.

---

### 3.7 Tigris

**Verified pricing (accessed 2026-12-17):**

| Item | Standard | Infrequent Access | Archive | Archive Instant Retrieval |
|---|---:|---:|---:|---:|
| Storage | **$0.02/GB-month** | $0.01/GB-month | $0.004/GB-month | $0.004/GB-month |
| Class A requests | $0.005/1,000 | $0.005/1,000 | $0.005/1,000 | $0.005/1,000 |
| Class B requests | $0.0005/1,000 | $0.0005/1,000 | $0.0005/1,000 | $0.0005/1,000 |
| Data retrieval | Free | $0.01/GB | Free | $0.03/GB |
| Egress | **Free** | Free | Free | Free |
| Min storage retention | None | 30 days | 90 days | 90 days |
| Object notifications | $0.01/1,000 events | Same | Same | Same |
| Free tier | 5 GB Standard, 10,000 Class A, 100,000 Class B/month | — | — | — |

Sources: [Tigris pricing](https://www.tigrisdata.com/pricing/), [Tigris consistency](https://www.tigrisdata.com/docs/concepts/consistency/), [Tigris regions](https://www.tigrisdata.com/docs/concepts/regions/), [Tigris trust center](https://trust.tigrisdata.com/).

**Key facts:**

- S3-compatible, single endpoint `t3.storage.dev`; global, multi-region, dual-region, or single-region bucket location types. Regions: sjc, ord, iad, ams, fra, lhr, sin, nrt; Fly.io regions add syd, gru, jnb.
- Consistency depends on location type: **Global default is strongly consistent same-region but eventually consistent cross-region** (sub-second replication lag typically); Multi-region and Single-region are strongly consistent globally; Dual-region is strongly consistent same-region, eventually cross-region.
- Features: bucket forks/snapshots, shadow buckets for migration, lifecycle rules, soft deletes, object expiration, per-bucket roles, IAM policies, temporary credentials, presigned URLs, event notifications/webhooks.
- Compliance: SOC 2 Type 2 per Trust Center; no HIPAA/BAA listed publicly — verify before PHI.
- API/SDK: S3-compatible via AWS SDK v2 (Go supported), native SDKs/CLI; good docs.
- Exit: S3 API; zero egress; shadow-bucket migration from S3/GCS/Azure.

**Fit for Cadelora:** Good alternative durable artifact store if Cadelora wants zero egress and lower storage than S3, with global distribution. Caveats: smaller vendor, SOC 2 only (no HIPAA listed), Global buckets are eventually consistent cross-region (choose Multi-region/Single-region for strong global consistency), and data moves to access patterns on Global buckets (residency caution).

---

### 3.8 MinIO (self-host)

**Verified facts (accessed 2026-12-17):**

- MinIO OSS is licensed **AGPLv3**. MinIO's pricing FAQ states: **"MinIO OSS is at end of life and is no longer being maintained. We strongly encourage OSS users to evaluate alternatives or contact MinIO to upgrade to AIStor."**
- AIStor Free: free to download/deploy, full AIStor feature set, **single-node deployment only**, no multi-node resiliency, redistribution prohibited.
- AIStor Enterprise Lite: full-featured, distributed, multi-node, capacity **below 400 TiB**; pricing by usable capacity (contact); Enterprise: unlimited scale, 24/7 support, <4-hour SLA, panic button; contact for pricing.
- S3-compatible API, erasure coding, IAM, encryption, object lock/compliance, replication, multi-tenancy; runs on your hardware/Kubernetes.
- Compliance: yours; MinIO provides software, not a managed service/SLA.

Sources: [MinIO pricing](https://www.min.io/pricing), [MinIO license](https://github.com/minio/minio/blob/master/LICENSE).

**Fit for Cadelora:** Keep MinIO for local standalone dev/CI only, as Chapter 77 already does. Do not build a production SaaS on MinIO OSS given the vendor's EOL statement and AGPL obligations; if self-hosting production object storage, budget AIStor commercial licensing or use cloud object storage.

---

### 3.9 Local filesystem

- **Dev/test only.** No durability across nodes, no replication, no tenant isolation boundary, no signed URL story beyond Cadelora streaming tokens, no compliance, no lifecycle/erasure guarantees.
- Cadelora's design already restricts it to `var/artifacts` with atomic rename and SHA-256 verification. Keep it out of production multi-node deployments.

---

### 3.10 Storage comparison matrix

| Provider | Storage $/GiB-mo | Egress $/GB | Requests | Consistency | S3 API | Min duration / minimum | Regions/residency | Compliance (as verified) | Lock-in/exit |
|---|---:|---:|---|---|---|---|---|---|---|
| Archil managed | Active $0.20; Archive $0.025 | $0.07 out (free to Archil compute) | No per-request fee; tool calls separate | Strong across Archil clients; BYOB bucket async | Partial (no versioning/lock/ACL/tags/lifecycle/policies; path-style; no aws-chunked; no ListBuckets/UploadPartCopy) | No minimum; Developer $10/mo; Team $500/mo | AWS us-east-1/us-west-2/eu-west-1; GCP us-central1 storage only; BYOC Enterprise | SOC 2 Type II (Team+ docs); DPA/BAA Enterprise | Medium: S3 API/mount export; BYOB ordinary objects; proprietary checkpoints Enterprise-only |
| AWS S3 | $0.023 first 50 TB | $0.09 first 10 TB (100 GB free/mo) | $0.005/1k PUT; $0.0004/1k GET | Strong read-after-write | Full | No minimum | Broad regions | SOC/ISO/HIPAA/PCI/FedRAMP | Low: S3 API standard; egress cost |
| Cloudflare R2 | $0.0185 (2027); $0.015 existing until 2027-03-15; IA $0.01 | Free | $4.50/M Class A; $0.36/M Class B | Strong global | Broad (conditional, presigned, locks, lifecycle) | No minimum; free 10 GB | Automatic/location hints; EU jurisdiction | SOC 2 Type II, ISO 27001; confirm HIPAA scope | Low: S3 API; free egress |
| GCS | ~$0.022 regional; ~$0.026 multi-region | $0.12 first 10 TiB | $0.005/1k Class A; $0.0004/1k Class B | Strong global | XML API + HMAC (not native S3) | No minimum; Always Free 5 GB in 3 US regions | Broad regions/dual/multi | Broad (SOC/ISO/HIPAA/PCI/FedRAMP) | Low-medium: GCS API; egress $0.12 |
| Backblaze B2 | $0.00695 | Free up to 3× stored; $0.01 beyond | Class A/B/C free; Class D $0.004/10k | Strong? (B2 is strongly consistent for object ops; verify) | S3-compatible with ACL/tagging gaps | No minimum duration/file size; free 10 GB | Account-level region fixed at creation (US East/West, EU Central, CA East) | SOC 2 Type 2, HIPAA BAA on request, ISO 27001 via DCs, GDPR DPA | Low: S3/Native API; region lock |
| Wasabi | $0.00799 | $0 (fair use: egress ≤ active storage) | $0 (fair use) | Strong (verify) | S3-compatible | **1 TB/month minimum; 90-day min duration** | Many US/EU/APAC regions | SOC 2/ISO 27001/PCI-DSS DCs; HIPAA BAA via sales; GDPR | Low-medium: S3 API; min duration/1 TB floor |
| Tigris | $0.02 Standard; $0.01 IA; $0.004 Archive | Free | $0.005/1k A; $0.0005/1k B | Global: strong same-region, eventual cross-region; Multi/Single: strong global | S3-compatible | No minimum; free 5 GB; IA 30d/Archive 90d retention | 8 regions; global/multi/dual/single | SOC 2 Type 2 only | Low: S3 API; zero egress |
| MinIO OSS/AIStor | Self-host (hardware/ops) or AIStor contact | Self-host | Self-host | Strong | S3-compatible | AIStor Free single-node; Enterprise Lite <400 TiB; contact | Your infra | Yours | High ops; AGPL; OSS EOL |
| Local FS | Dev only | N/A | N/A | Local | No | N/A | Single node | None | N/A |

---

## 4. Sandbox / VM compute providers

### 4.1 Archil sandboxes

**Verified facts:**

- Firecracker microVM per sandbox, own Linux kernel, KVM hardware virtualization; sandboxes cannot reach each other, private networks, or cloud metadata.
- Persistent root filesystem on an Archil-managed disk; mounted Archil disks via FUSE; Docker/Compose, OverlayFS, cgroups v2, FUSE, iptables/nftables inside supported.
- Lifecycle: create (OCI image, 1–32 vCPU, 0.25–64 GiB, x86-64), start/stop, pause (memory + processes snapshot) / resume, fork (running/paused/stopped; root disk checkpoint + branch; ~13 ms checkpoint / ~33 ms branch; mounted-disk sandboxes must be stopped to fork), delete; max session 24 h then pauses; default idle 30 min; max idle 24 h; Free max session 30 min; maintenance can pause and require resume.
- Serverless execution (`disk.exec`/`grep`): Firecracker microVM per call, disk mounted, max 5 min, default 2 vCPU/4 GiB (configurable 1–32 vCPU / 256 MiB–64 GiB), 4 MiB output per stream, 100 KiB command; execution included in $0.05/1,000 calls (default size).
- Network: Developer+ custom egress firewall with CIDR and domain rules, `default: "deny"`, TLS SNI/HTTP Host filtering, TLS inspection only for transform/forward/drain rules, credential brokering (inject headers outside sandbox), `forward_url` to your gateway, dynamic `updateNetwork`, `drain_on_pause`; Free uses managed allowlist (package registries, Git hosts, container registries, OS mirrors, model APIs) and cannot set custom policy. A sandbox created without a policy on Developer+ has **unrestricted egress** — Cadelora must set deny-by-default explicitly.
- Secrets: credential brokering injects secrets into outbound HTTP requests so guest code never sees them; Cadelora's own brokering/vault should be used for its customer credentials; provider account keys never in sandbox.
- Pricing: CPU $0.055/vCPU-hr + memory $0.020/GiB-hr while running; paused/stopped free compute; root disk storage billed separately (active/archive); $0.07/GB egress out; Developer $10/mo min, Team $500/mo min; concurrency 5/20/250.
- Regions: AWS us-east-1/us-west-2/eu-west-1 only for public compute; BYOC any cloud/bare metal Enterprise.
- Compliance: SOC 2 Type II (Team+ docs), DPA/BAA Enterprise, BYOC telemetry scrubbed.
- API/SDK: TS/Python SDKs, REST control plane; no Go SDK; S3 path via AWS SDK Go v2 with checksum workaround.
- GPU: **none documented or priced** — CPU/memory only.

**Fit:** Best for disk-centric persistent sandboxes, checkpoint/branch workflows, and high-volume short commands where per-call pricing beats per-second providers. Not suitable as sole GPU provider or APAC provider; Developer concurrency 20 is below Cadelora Team's 50 slots; Enterprise needed for DPA/BAA/BYOC/SLA/BYOB checkpoints.

---

### 4.2 Modal

**Verified pricing (accessed 2026-12-17):**

| Resource | Rate |
|---|---:|
| CPU (Functions, preemptible) | $0.0000131/core-second = $0.04716/core-hour |
| CPU (Sandboxes, non-preemptible) | **$0.00003942/core-second = $0.1419/core-hour** (1 core = 2 vCPU) |
| Memory (Functions) | $0.00000222/GiB-second = $0.007992/GiB-hour |
| Memory (Sandboxes, non-preemptible) | **$0.00000667/GiB-second = $0.0240/GiB-hour** |
| Volumes | **$0.09/GiB-month** (includes 1 TiB/month free per pricing page) |
| Network egress | **$0.04/GiB** (Starter 1 TiB/mo free; Team 10 TiB; Enterprise 100 TiB) |
| Default-sized sandbox | **$0.0207/hour** (0.125 core + 128 MiB; bursts up to 4 cores/8 GiB reliably) |
| GPU examples | T4 $0.000150/s ($0.54/hr); L4 $0.000206/s ($0.7416/hr); A10 $0.000275/s ($0.99/hr); A100 40GB $0.000608/s ($2.1888/hr); A100 80GB $0.000747/s ($2.6892/hr); H100 SXM5 $0.001192/s ($4.2912/hr); H200 SXM $0.001386/s ($4.9896/hr); B200 $0.002081/s ($7.4916/hr); B300 $0.002497/s ($8.9892/hr) |
| Plans | Starter **$0 + compute** ($30/month free compute credits, 3 seats, 250 containers/10 GPU concurrency, 1 TiB egress); Team **$250/month + compute** ($100/month credits, unlimited seats, 10,000 containers/50 GPU concurrency, 10 TiB egress, SSO/SCIM, budgets, static IP proxy); Enterprise custom (HIPAA, audit logs, Okta SSO, 100 TiB egress) |

Sources: [Modal pricing](https://modal.com/pricing), [Modal sandbox docs](https://modal.com/docs/guide/sandbox), [Modal sandbox resources](https://modal.com/docs/guide/sandbox-resources), [Modal lifecycle](https://modal.com/docs/guide/sandbox-lifecycle), [Modal networking](https://modal.com/docs/guide/sandbox-networking), [Modal security/isolation](https://modal.com/docs/guide/sandbox-security-and-isolation), [Modal snapshots](https://modal.com/docs/guide/sandbox-snapshots), [Modal scale](https://modal.com/docs/guide/sandbox-scale), [Modal regions](https://modal.com/docs/guide/region-selection), [Modal security](https://modal.com/docs/guide/security).

**Key facts:**

- Isolation: gVisor containers or hardware-virtualized microVMs (KVM) — choose VM runtime for strongest isolation; network controls apply to both; sandboxes are restricted from other Workspace resources.
- Lifecycle: default max lifetime 5 minutes; configurable up to **24 hours**; persistent sandboxes can exist indefinitely, but a session between start and pause is max 24 h; longer lifetimes for select Enterprise. `idle_timeout`, `timeout`, spend limits; termination reasons exposed. Sandboxes are billed while active; default keeps containers alive 60 s after last input for Functions (configurable).
- Resources: sandboxes burst above requests; charged `max(request, actual)`; default 0.125 core/128 MiB; supported max 64 cores/336 GiB RAM/512 GiB disk/8 GPUs; CPU parameter is physical cores (1 core = 2 vCPU); minimum 0.125 cores/128 MiB; disk 25 GiB guarantee unbilled? (docs: disk N/A default, 25 GiB guarantee, unbilled; 512 GiB max).
- Scale: Starter 25 creates/s, 250 concurrent; Team 500 creates/s, 10,000 concurrent, 50 GPU; Enterprise ≥500/s, 100,000 default concurrent, custom. No billing for sandbox startups/resumes.
- Snapshots: filesystem snapshots (default retention 30 days; configurable/opt-out), directory snapshots (30 days), memory snapshots (7 days, cannot extend); restore reduces startup latency and branches state.
- Network: default outbound public internet; `block_network=True` blocks all; **Outbound Policies** support allow/block by domain and CIDR, per-domain secret injection on outbound HTTPS, dynamic policy changes; inbound CIDR allowlist and encrypted ports; experimental sidecar proxy.
- Regions: broad/narrow regions (us, eu, ap, etc.); region multipliers **1.15× broad, 1.75× narrow** on base usage pricing; region selection may affect cold-start/availability.
- Compliance: SOC 2 Type II included all plans; GDPR DPA; HIPAA only Enterprise; audit logs Enterprise; customer-supplied encryption keys available; Trust Center.
- API/SDK: Python, JavaScript/TypeScript, Go SDKs (Go SDK is beta per docs index); strong docs; snapshots, volumes, tags, cost attribution; warm pools/sandbox pools for startup latency.
- GPU: broad NVIDIA catalog, including B300/B200/H200/H100/RTX PRO 6000/A100/L40S/L4/T4; GPU sandboxes may have scheduling timeouts on capacity.

**Fit:** Best for GPU sandboxes, high-concurrency bursts, and teams that value DX/snapshots/outbound policies. Caveats: non-preemptible sandbox rates are 3× preemptible Function rates; region multipliers; HIPAA only Enterprise; Team plan $250/mo; 1 vCPU/2 GiB cost ~$0.119/hr (0.5 core) or ~$0.190/hr (1 core) — acceptable at $0.24/hr retail but thinner margin than Archil/Northflank; no per-call flat pricing (duration matters).

---

### 4.3 Fly Machines

**Verified pricing (accessed 2026-12-17; Ashburn/Secaucus lowest regions; per-second billing):**

| Item | Rate |
|---|---:|
| shared-cpu-1x · 256 MB | $0.0030/hr; $2.19/month |
| shared-cpu-1x · 512 MB | $3.69/month |
| shared-cpu-1x · 1 GB | $6.70/month |
| shared-cpu-2x · 2 GB | $13.39/month |
| performance-1x · 2 GB | $0.0458/hr; $33.00/month |
| performance-2x · 4 GB | $0.0917/hr; $66.00/month |
| Additional RAM | $6.00/GB-month (up to 128 GB) |
| Stopped/suspended Machine rootfs | $0.15/GB-month |
| Volumes | $0.15/GB-month (provisioned) |
| Volume snapshots | $0.08/GB-month (first 10 GB/month free) |
| Egress (NA/Europe) | $0.02/GB |
| Egress (Asia Pacific/Oceania/South America) | $0.04/GB |
| Egress (Africa/India) | $0.12/GB |
| Dedicated IPv4 | $2/month |
| Plans | Free $0 ($5 usage/month after card; up to 3 Machines, 3 Sprites); Developer $0 (up to 100 Machines, no cap on spend); Team $250/month includes $150 usage (up to 2,500 Machines, 8 CPU/8 GB remote builders) |

Sources: [Fly pricing](https://fly.io/pricing.md), [Fly resource pricing docs](https://fly.io/docs/about/pricing/), [Fly Machines](https://fly.io/machines/), [Fly Machines API](https://docs.fly.io/machines/api/machines-resource.md), [Fly autostop/autostart](https://docs.fly.io/launch/autostop-autostart.md), [Fly machine states](https://docs.fly.io/machines/machine-states.md), [Fly network policies](https://docs.fly.io/machines/guides-examples/network-policies.md), [Fly suspend/resume](https://docs.fly.io/reference/suspend-resume.md).

**Key facts:**

- Firecracker microVMs (confirmed on fly.io/machines); lightweight VMs, fast boot/stop; cold start ~2 seconds or more for common apps; suspend resume "a few hundred milliseconds" (not guaranteed; memory snapshot may fail and fall back to cold boot; stopped suspended machine invalidates snapshot).
- Machines API: create/list/get/update/start/stop/suspend/delete, leases, metadata, wait states; lifecycle/config oriented. Per-command execution is not a documented Machines API primitive; use app protocols/SSH/Sprites for exec.
- Autostop/autostart via Fly Proxy; `stop` vs `suspend`; suspended machines preserve memory/disk and resume faster; stopped machines cold boot from rootfs; maintenance/reboot behavior.
- Network policies: ingress/egress rules by port and protocol; once a rule exists for a direction, default is deny-all; **policies do not affect traffic routed through Fly Proxy**; no domain/FQDN-based egress brokering documented (unlike Archil/Modal/E2B/Northflank).
- Secrets: app secrets (environment variables); no per-request credential brokering documented.
- Volumes: local NVMe per Machine, one per Machine, provisioned capacity billed whether attached or stopped; snapshots incremental, retention 1–60 days; no shared multi-writer volume primitive (use object storage/Tigris extension).
- Regions: 17+ regions with regional price multipliers (Ashburn/Secaucus 1.0, EU ~1.04–1.15, APAC ~1.27–1.31, São Paulo 1.615).
- Compliance: SOC 2 Type II (paid plans), DPA available, HIPAA BAA pre-signed on all plans (Trust Center); verify scope for Machines/volumes.
- API/SDK: REST Machines API, `flyctl`, `fly-go` client; good docs; no per-command sandbox API.
- GPU: no GPU pricing shown on the public Fly pricing page as of access date; do not assume GPU availability.

**Fit:** Good for long-lived per-tenant VMs/apps and global low-cost compute; cheap shared CPU. Not ideal for Cadelora's high-volume short-command sandbox use case (no per-call exec, port-based egress, suspend not guaranteed). Could be a secondary provider for persistent dev environments or customer-dedicated machines, with Cadelora implementing exec via SSH/app protocol.

---

### 4.4 E2B

**Verified pricing (accessed 2026-12-17):**

| Plan / resource | Rate |
|---|---:|
| Hobby | **$0** + usage; **$100 one-time credits**; sessions up to **1 hour**; 10 concurrent sandboxes; up to 8 vCPU/8 GiB per sandbox; 10 GiB free disk (25 GiB max free disk); 1 sandbox creation/sec |
| Pro | **$150/month** + usage; sessions up to **24 hours**; 100 concurrent sandboxes (expandable to 1,100); up to 32 vCPU/32 GiB on request; 20 GiB free disk (50 GiB max free disk); 5 creations/sec |
| Enterprise | Custom; **starts at $2,000/month commit, 500 concurrent included**; multi-day/persistent sessions; tens of thousands concurrent; up to 32 vCPU/32 GiB; optional BYOC; SSO/SCIM included |
| vCPU | **$0.000014/vCPU-second = $0.0504/vCPU-hour** |
| RAM | **$0.0000045/GiB-second = $0.0162/GiB-hour** |
| Disk | Included 10 GiB Hobby / 20 GiB Pro; no separate per-GiB rate published |
| SSO add-on | $300/month per workspace (Pro; Enterprise included) |
| Extra concurrency | +500 sandboxes for $500/month per pack, up to 1,100 on Pro (Enterprise included) |

Sources: [E2B pricing](https://e2b.dev/pricing), [E2B billing & limits](https://docs.e2b.dev/billing.md), [E2B sandbox lifecycle](https://docs.e2b.dev/sandbox.md), [E2B persistence](https://docs.e2b.dev/sandbox/persistence.md), [E2B snapshots](https://docs.e2b.dev/sandbox/snapshots.md), [E2B internet access](https://docs.e2b.dev/network/internet-access.md), [E2B secrets](https://docs.e2b.dev/secrets.md), [E2B security](https://e2b.dev/security.md), [E2B GPU FAQ](https://docs.e2b.dev/faq/gpu-support.md), [E2B EU region](https://docs.e2b.dev/faq/eu-region.md).

**Key facts:**

- Every sandbox is its own Firecracker microVM; code from one customer cannot reach another.
- Default sandbox 2 vCPU/512 MiB; max 32 vCPU/32 GiB on Pro/Enterprise; max continuous runtime 1 h Hobby / 24 h Pro / custom Enterprise; pausing resets runtime window; paused sandboxes retained **indefinitely** by default unless paused retention is set; pause saves filesystem + memory; filesystem-only pause mode available; snapshots and forking supported; snapshots briefly pause the sandbox and drop active connections.
- Network: outbound internet enabled by default; `allowInternetAccess: false` or `denyOut` CIDR allow/deny lists; domain allowlists via HTTP Host/TLS SNI (ports 80/443 only; QUIC/HTTP3 not supported for domain filtering); bring-your-own SOCKS5 proxy (BYOP); public URLs and traffic access tokens; secrets stored by E2B and injected into outbound HTTPS requests outside the sandbox (write-only management API; up to 10 secrets Hobby/100 Pro per project).
- Limits: API rate limits per project/endpoint (Hobby 1/sec sandbox creation; Pro 5/sec; other endpoint limits vary), 429 with Retry-After; max concurrent builds 20; paused retention unlimited; secrets limits.
- Regions: US default + shared **EU cluster available on every plan** for workspaces verified with a payment method (contact support); each region is a separate deployment; migrating requires rebuilding templates in the new region. Optional BYOC Enterprise (same API; no GPU).
- Compliance: SOC 2 Type II; HIPAA BAA on Enterprise; DPA template; Trust Center; penetration test/bridge letter.
- API/SDK: Python and JavaScript/TypeScript SDKs, REST API, CLI, lifecycle events API/webhooks; **no official Go SDK** in docs index (use REST for Go control plane).
- GPU: **none** — E2B is CPU-only; BYOC does not change this.
- Volumes: persistent storage independent of sandboxes, currently in private beta.

**Fit:** Great developer experience and Firecracker isolation; strong for CPU agent sandboxes with pause/resume/fork and secrets injection. No GPU; Pro base $150/mo; concurrency add-ons expensive; 24h continuous runtime cap (pause resets); no Go SDK; region migration requires template rebuild. Good secondary provider or DX benchmark, not sole provider for GPU/enterprise.

---

### 4.5 Daytona

**Verified pricing (accessed 2026-12-17):**

| Item | Rate |
|---|---:|
| vCPU | **$0.0504/vCPU-hour** |
| Memory | **$0.0162/GiB-hour** |
| Storage | **$0.000108/GiB-hour ≈ $0.0788/GiB-month** (after first 5 GiB free) |
| Windows | $0.0858/vCPU-hour |
| macOS | $0.0082/core-hour |
| GPU on-demand (examples) | RTX 4090 $0.99/hr; RTX 5090 $1.29/hr; L40S $1.99/hr; RTX PRO 6000 $3.39/hr; H100 $4.29/hr; H200 $4.99/hr; B200 $7.49/hr; B300 $8.99/hr |
| GPU preemptible (examples) | RTX 4090 $0.57/hr; L40S $1.14/hr; H100 $2.47/hr; H200 $2.87/hr; B200 $4.30/hr; B300 $5.17/hr |
| Free/credits | Pay-as-you-go; **$200 in free compute included**; startups up to $50k credits |
| Plans | No monthly base listed; Enterprise for larger limits, SSO, audit logs, BYOC (contact sales) |

Sources: [Daytona pricing](https://www.daytona.io/pricing), [Daytona sandboxes docs](https://www.daytona.io/docs/en/sandboxes.md), [Daytona isolation](https://www.daytona.io/docs/en/isolation.md), [Daytona network limits](https://www.daytona.io/docs/en/network-limits.md), [Daytona regions](https://www.daytona.io/docs/en/regions.md), [Daytona architecture](https://www.daytona.io/docs/en/architecture.md), [Daytona trust center](https://trust.daytona.io/), [Daytona OSS README](https://github.com/daytonaio/daytona/blob/main/README.md).

**Key facts:**

- Sandboxes: isolated runtime with dedicated kernel, filesystem, network stack, allocated vCPU/RAM/disk. Default 1 vCPU/1 GiB/3 GiB; **organization maximum 4 vCPU/8 GiB/10 GiB** for regular sandboxes; GPU sandboxes up to 8 GPUs, each GPU adds up to 16 vCPU/192 GiB/512 GiB; Windows/macOS classes available.
- Isolation classes: **Container** (isolated namespaces + cgroup limits; no pause/resume, no fork, no memory snapshot; filesystem snapshot supported); **Linux VM** (full VM with own kernel; supports pause/resume, fork, memory snapshot); **Windows VM** (pause/resume/fork/memory snapshot); **GPU** (isolated container with exclusive GPU; filesystem snapshot; no pause/fork/memory snapshot per lifecycle table).
- Lifecycle: default auto-stop 15 minutes; auto-pause default 60 minutes for non-ephemeral VM sandboxes when neither auto-stop nor auto-pause set; auto-archive/auto-delete/wall-clock TTL; auto-stop 0 disables and can run indefinitely; auto-pause only VM and mutually exclusive with auto-stop; ephemeral sandboxes cannot auto-pause.
- Network: tier-based default restrictions; Tier 1/2 restricted (cannot override; essential services reachable); Tier 3/4 full internet default and per-sandbox allowlist/block-all (CIDR or domain), outbound proxy URL; sandbox-to-sandbox networking off unless linked; preview URLs authenticated via tokens; SSH tokens.
- Regions: US (`us`) and EU (`eu`) shared regions; Earth region for GPU capacity.
- Compliance: SOC 2 Type 1/Type 2, HIPAA, GDPR, ISO/IEC 27001 per Trust Center; security whitepaper published Oct 2026.
- API/SDK: Python, TypeScript/JavaScript, Go, Ruby, Java SDKs; REST/OpenAPI; CLI; good API breadth.
- **Open-source status:** Daytona's public repo README states: **"This repository is no longer maintained. As of June 2026, Daytona's core development has moved to a private codebase."** It remains public/free to fork under its license, but no updates/fixes/releases from the vendor. Commercial SaaS continues; self-host/exit path via the open-source repo is frozen.
- GPU: on-demand and spot/preemptible, up to 8 GPUs; GPU sandboxes are ephemeral and do not support pause/fork/memory snapshot.

**Fit:** Strong price/performance and API breadth, especially GPU preemptible pricing. But org limits (4 vCPU/8 GiB/10 GiB) are small for enterprise sandboxes; container class lacks pause/fork; no public APAC region; OSS repo archived/private raises exit/self-host risk. Use as a secondary/price-competitive provider, not the platform foundation.

---

### 4.6 Northflank

**Verified pricing (accessed 2026-12-17):**

| Item | Rate |
|---|---:|
| CPU | **$0.01667/vCPU-hour** (Northflank Cloud; containers by second) |
| Memory | **$0.00833/GB-hour** |
| Persistent disk (NVMe) | **$0.11657/GiB-month** |
| Network egress | **$0.06/GB** (ingress free) |
| Dedicated egress gateway | $15/gateway-month |
| Additional IOPS / throughput | $7.37/1,000 IOPS-month; $5.85/100 MiB/s-month (first 3,000 IOPS/140 MiB/s included) |
| BYOC | Node vCPU billed by your cloud; Northflank charges $0.02083/node vCPU-hour (volume discounts under CSA); GPU fee $1.00/GB VRAM-month |
| Free Sandbox plan | $0; valid payment method; 2 services, 2 jobs, 1 database; up to $20/mo of resources; 1 BYOC cluster up to 12 vCPU/48 GB; always on |
| Pay-as-you-go | Usage-based; from $0.01667/vCPU-hour; unlimited users/deployments/workloads |
| Enterprise | Custom; platform fee, usage, support, SLA; your VPC/on-prem/air-gapped; SAML/SCIM/audit; white-label |
| GPU examples | L4 24GB $0.80/hr; A100 40GB $1.42/hr; A100 80GB $1.76/hr; H100 80GB $2.74/hr (8× only); RTX PRO 6000 96GB $3.00/hr; H200 141GB $3.14/hr; B200 180GB $5.87/hr |

Sources: [Northflank pricing](https://northflank.com/pricing), [Northflank sandboxes product](https://northflank.com/product/sandboxes), [Northflank sandboxes on cloud docs](https://northflank.com/docs/v1/application/sandboxes/sandboxes-on-northflank-cloud.md), [Northflank sandboxes in your cloud docs](https://northflank.com/docs/v1/application/sandboxes/sandboxes-in-your-own-cloud.md), [Northflank configure sandboxes](https://northflank.com/docs/v1/application/sandboxes/configure-and-manage-sandboxes.md).

**Key facts:**

- Isolation: CPU sandboxes run in **microVMs on Cloud Hypervisor** (dedicated guest kernel, hardware virtualization); GPU sandboxes run under **gVisor** (user-space kernel) automatically; BYOC lets you choose **Kata Containers microVM** or gVisor runtime classes per cluster. On AWS, BYOC microVM node pools require bare-metal instances or eligible non-metal instances with nested virtualization enabled.
- Boot: sub-second cold starts; product page shows 0.8 s ready with cached image (boot microVM + guest kernel 0.41 s, start python:3.12 cached 0.27 s); docs say boot times stay under a second.
- Lifecycle: pause/resume endpoints; pause stops compute billing and ends running processes/terminal sessions; configuration kept; **ephemeral storage lost on pause**; data on attached volumes survives; resume can override settings; scaling to zero has same billing effect; delete destroys service, volumes are separate and must be detached/deleted.
- Storage: local disk per sandbox, persistent volumes (multi-read-write, fast attach), S3 via FUSE; volumes shared between sandboxes; volumes billed per GB-month while sandbox paused.
- Networking/secrets: egress by FQDN, egress secrets injected at egress, mTLS, Tailscale; private endpoints; no public IP by default.
- Regions: Northflank Cloud multiple regions; GPU-enabled regions (e.g., asia-southeast) must be chosen at project creation; **project region cannot be changed**; BYOC any AWS/GCP/Azure/Oracle/CoreWeave/Nebius.
- Compliance: SOC 2 Type II, HIPAA, ISO 27001 (site footer/trust); enterprise supports customer VPC/on-prem/air-gapped.
- API/SDK: Platform API, SDK, CLI; service/deployment model; good for teams wanting a PaaS with sandboxes rather than a bare sandbox API; no Go SDK documented on pricing page (API is REST; check docs for Go).
- GPU: L4/A100/H100/H200/B200/RTX PRO 6000; gVisor isolation for GPU; on-demand; BYOC GPUs billed by your cloud + $1/GB VRAM-month fee.

**Fit:** Strongest overall alternative/secondary provider for Cadelora: lowest compliant CPU rate ($0.0333/hr for 1 vCPU/2 GiB), GPU price leader, sub-second boot, BYOC on EKS, SOC 2/HIPAA/ISO 27001, egress secrets. Caveats: no memory snapshot/fork/branch like Archil/Modal/E2B; pause loses ephemeral data; region fixed per project; service-based model may require mapping Cadelora sandbox IDs to Northflank services; BYOC microVM needs bare metal/nested virtualization.

---

### 4.7 Railway (VMs/sandboxes)

**Verified pricing (accessed 2026-12-17):**

| Item | Rate |
|---|---:|
| Plan minimums | Free $0 (includes $5 monthly usage credits; 10 sandboxes/env; 2 vCPU/2 GB max; idle 1–5 min); Hobby **$5 minimum usage** (includes $5 credits; 50 sandboxes/env; 4 vCPU/4 GB default, 8 vCPU/8 GB max; idle 1–120 min); Pro **$20 minimum usage** (includes $20 credits; 100 sandboxes/env; 8 vCPU/8 GB default, 24 vCPU/24 GB max; idle 1–120 min or never); Enterprise custom (100 default, can raise; highest compute limits) |
| VM CPU | **$40/vCPU-month** = $0.000926/vCPU-minute, **active use only** |
| VM memory | **$20/GB-month** = $0.000463/GB-minute, **while awake (even idle)** |
| VM egress | **$0.05/GB** |
| Volumes | $0.00000006/GB-second ≈ $0.1577/GB-month |
| Object storage | $0.015/GB-month, free egress (separate from VMs) |
| Sleeping/destroyed VMs | $0 (compute); destroyed disk is gone |

Sources: [Railway pricing](https://railway.com/pricing), [Railway sandboxes docs](https://docs.railway.com/sandboxes.md), [Railway trust center](https://trust.railway.com/).

**Key facts:**

- Sandboxes are isolated Linux VMs, available on every plan; scoped to an environment, can join environment private network and databases; standard Ubuntu image with Docker, Node, Python, Git, GitHub CLI, coding agents; boot from standard image, template, checkpoint, fork, or container image.
- `exec` API/SDK (TypeScript SDK preferred; HTTP API/CLI); streaming output, durable session names, reattach, stdin, timeout, max output, abort; `execHttp` limited to 2 min default/10 min max, 16 KB stream truncation.
- Checkpoints: named disk snapshot stored server-side in environment, boot fresh from copy; fork clones running sandbox filesystem (files only, not processes/memory); source must be running; fork stays same region; checkpoints per environment limited (Hobby/Pro; Enterprise can raise); no pause/resume; idle timeout **destroys** sandbox and files, so checkpoint before idle; heartbeat resets idle timer; Hobby/Pro can disable idle timeout.
- Limits: sandboxes/env 10 Free/50 Hobby/100 Pro (Enterprise default 100, raise on request); checkpoints per environment limited (see docs); max size 24 vCPU/24 GB Pro (older Pro 32 vCPU/32 GB; Enterprise custom); idle timeout max 120 min or never on Hobby/Pro; no memory snapshot.
- Network: private networking optional; public domains; network isolation options; secrets via env vars (baked at create; not inherited by fork).
- Regions: multiple Railway regions; sandbox region can be specified for fresh sandbox; fork/checkpoint restores pinned to source region; default US West if preferred region cannot host sandboxes.
- Compliance: SOC 2 Type 2, SOC 3, HIPAA, GDPR, EU-US/Swiss-US DPF (Trust Center).
- GPU: not shown in VM pricing; do not assume GPU support.
- API/SDK: TypeScript SDK, CLI, GraphQL API; no Go SDK documented; less enterprise governance than Northflank/Modal.

**Fit:** Good low-cost VM/sandbox option with checkpoint/fork and broad limits on Pro, but no pause/memory snapshot, idle destroys sandbox (operational risk), and memory is billed while awake even if idle. Better for ephemeral CI/agent runs that checkpoint often than for long-lived stateful workspaces.

---

### 4.8 Render Sandboxes (beta)

**Verified pricing (accessed 2026-12-17; public beta, terms may change):**

| Item | Rate |
|---|---:|
| Plans | Hobby **$0**; Pro **$25/month** + compute; Scale **$499/month** + compute (HIPAA workspaces, SAML SSO/SCIM, advanced RBAC); Enterprise custom |
| Sandbox CPU | **$0.12/active CPU-hour** (billed on actual CPU used) |
| Sandbox memory | **$0.019/GB-hour** provisioned (e.g., 1c-2g = $0.038/hour) |
| Snapshot storage | **$0.08/GB-month** |
| Run state retention | $0.25/GB |
| Example 1c-2g full CPU | $0.12 + $0.038 = **$0.158/hour** |
| Limits | Max 8 CPU/16 GB per sandbox; writable filesystem 40 GB; max runtime timeout 30 days (or disable); max idle timeout 24 h (or disable); suspended resumability 30 days; 10 exposed ports; 100 env vars/256 KB; brokered credentials 25 per sandbox group, 5 KB secret; 4,096 concurrent outbound connections depending on policy |
| Concurrency | Default 100 concurrent per group Hobby; 1,000 per group Pro+; request increase to 5,000 Pro / 10,000 Scale; suspended sandboxes don't count toward concurrency |
| Regions | **1 supported region (Oregon)** for sandboxes (beta limitation) |
| Beta limitations | No private networking to other Render services/datastores yet; APIs/defaults/limits may change |

Sources: [Render pricing](https://render.com/pricing), [Render Sandboxes intro](https://render.com/docs/sandboxes.md), [Render Sandboxes limits](https://render.com/docs/sandboxes-limits.md), [Render Sandboxes creating](https://render.com/docs/sandboxes-creating.md), [Render snapshots](https://render.com/docs/sandboxes-snapshots.md), [Render compliance](https://render.com/docs/certifications-compliance).

**Key facts:**

- Isolated VMs for agents; sub-second spin-up claim; automatic suspend when idle; billing active CPU + provisioned memory, nothing while suspended.
- Snapshots: **runtime snapshot** (filesystem + memory + CPU state; restore requires same compute plan; resume processes) and **filesystem snapshot** (files only; can change plan); snapshots belong to a sandbox group/region; max runtime 30 days or disable.
- Network: default outbound any destination/protocol; optional allowlist up to 100 HTTPS destinations (blocks non-HTTPS and disallowed destinations); exposed public HTTPS ports unauthenticated; inbound requests do not reset idle timeout; suspended URL returns 503.
- Credential brokering: up to 25 brokered credentials per sandbox group, max 5 KB secret value, retained configurations; secrets injected outside sandbox.
- Compliance: SOC 2 Type 2, ISO 27001, HIPAA-enabled workspaces (Scale), GDPR.
- API/SDK: CLI, TypeScript and Python SDKs; REST; no Go SDK documented.

**Fit:** Interesting for US-only agent sandboxes with runtime snapshots and credential brokering at competitive rates, but public beta, one region (Oregon), no private networking, no GPU, and pricing/limits may change. Keep as a watch/alternative, not primary for enterprise.

---

### 4.9 Cloudflare Sandboxes / Containers

**Verified pricing (accessed 2026-12-17; Containers pricing last updated 2026-12-07):**

| Item | Rate |
|---|---:|
| Workers Paid plan | **$5/month** (includes 375 vCPU-minutes, 25 GiB-hours memory, 200 GB-hours disk per month) |
| Container CPU | **$0.000020/vCPU-second = $0.072/vCPU-hour** after included |
| Container memory | **$0.0000025/GiB-second = $0.009/GiB-hour** after included |
| Container disk | **$0.00000007/GB-second = $0.000252/GB-hour ≈ $0.184/GB-month** after included |
| Network egress | North America/Europe **$0.025/GB** (1 TB/month included); Oceania/Korea/Taiwan $0.05/GB (500 GB); everywhere else $0.04/GB (500 GB); **egress to R2 is billed at the same rates** |
| Snapshots | Free during public beta; pricing TBD at GA |
| Instance types | lite 1/16 vCPU/256 MiB/2 GB disk; basic 1/4 vCPU/1 GiB/4 GB; standard-1 1/2 vCPU/4 GiB/8 GB; standard-2 1 vCPU/6 GiB/12 GB; standard-3 2 vCPU/8 GiB/16 GB; standard-4 4 vCPU/12 GiB/20 GB |
| Account limits | 4 vCPU/12 GiB/20 GB per instance; 15,000 concurrent vCPU; 60 TiB concurrent memory; 300 TB concurrent disk; 50 GB total image storage/account |

Sources: [Cloudflare Containers pricing](https://developers.cloudflare.com/containers/pricing/), [Cloudflare Containers limits](https://developers.cloudflare.com/containers/platform-details/limits/), [Cloudflare Sandboxes overview](https://developers.cloudflare.com/sandbox/), [Cloudflare sandbox lifetime](https://developers.cloudflare.com/sandbox/concepts/lifetime/), [Cloudflare container cold starts](https://developers.cloudflare.com/containers/llms-full.txt), [Cloudflare compliance](https://www.cloudflare.com/trust-hub/compliance-resources/).

**Key facts:**

- Sandboxes are isolated places to run code; two environments: **Containers** (full Linux environment from your image, microVM with own kernel/network) and **Dynamic Workers** (JavaScript/Python/Wasm isolates). Control is via a Worker and Durable Object; container instances are addressed through a DO (`getByName`, `ctx.container.start()`).
- Cold starts: 1–3 seconds typical, dependent on image size/entrypoint; container placement optimized for routing/startup; DO and container not guaranteed same location; prepared images not billed while not running.
- Lifetime: inactivity timeout set via `setInactivityTimeout()` up to **6 hours**; code running inside does not count as activity (need DO alarms to keep alive); timeout does not survive DO restart; when timeout ends, SIGTERM then stop; snapshots (public beta) save writable root filesystem only, not mounted filesystems/memory/processes; snapshot expires 30 days after creation or last restore; next `start()` creates a new instance.
- Limits: max 4 vCPU/12 GiB/20 GB per instance; custom instance types minimums 1/16 vCPU/256 MiB/2 GB; account limits high (15k vCPU/60 TiB/300 TB); env vars 16 KB each/640 KB total; outbound HTTP request body 100 MiB default; image storage 50 GB/account.
- Network: Worker controls reachability; outbound handlers/interception; R2 bucket mounts (R2 remains durable); no GPU documented.
- Compliance: Cloudflare holds SOC 2 Type II, ISO 27001; HIPAA BAA availability/scope for Containers/R2 must be confirmed contractually (Cloudflare's compliance portfolio is broad, but verify product scope).
- API/SDK: Workers/Containers APIs, `@cloudflare/sandbox`, Wrangler/cf CLI; **not a standalone REST sandbox API** — requires deploying a Worker/DO shim; Go control plane would call the Worker over HTTP or use Cloudflare API.
- Exit: container images are OCI; snapshots are Cloudflare-specific (30-day expiry); R2 is S3-compatible.

**Fit:** Attractive if Cadelora standardizes on Cloudflare Workers/R2; not a natural fit for a Go control plane on AWS/EKS because of the Worker/DO integration requirement, 6-hour inactivity cap, 1–3 s cold starts, beta snapshots, and no GPU. Also note R2 egress from Containers is still billed — "zero egress" applies to R2 storage egress, not container egress.

---

### 4.10 AWS self-host: Firecracker, EKS, gVisor, Kata, Kubernetes agent-sandbox

**Verified facts:**

- **Firecracker** is open source, Apache 2.0; minimal device model, KVM isolation; boots in **<125 ms**; up to **150 microVMs/second/host**; **<5 MiB overhead per VM**. AWS also now offers managed **Lambda MicroVMs** (Firecracker-based, per-instance-second, full memory/disk state up to 8 hours, suspend/resume, vertical burst to 4× baseline, dedicated URL/JWE auth); pricing is dynamic on the Lambda pricing page and should be quoted.
- **EKS pricing:** **$0.10 per cluster per hour** (standard Kubernetes version support; $0.60/hr in extended support = standard + $0.50/hr); plus EC2/EBS/networking. [EKS pricing](https://aws.amazon.com/eks/pricing/)
- **gVisor:** user-space application kernel (Sentry) intercepts syscalls; stronger than normal containers; runs on normal EC2 instances; no bare-metal requirement. Good for short code-running tasks/many per node; some Linux software compatibility gaps; slower for heavy disk/network. [gVisor docs](https://gvisor.dev/docs/)
- **Kata Containers:** lightweight VM per pod; needs **bare-metal EC2 instances or instances with nested virtualization**; strongest isolation/compatibility; more memory per pod and slower start. [AWS Builder Center: Sandboxing AI Agents on Amazon EKS](https://builder.aws.com/content/3K9QLX56WTjw2NgBE4BOgczwCrq/sandboxing-ai-agents-on-amazon-eks), [Kata Containers](https://katacontainers.io/)
- **Kubernetes agent-sandbox** (SIG Apps, Apache 2.0): `Sandbox` CRD for isolated, stateful, singleton workloads with stable identity, persistent storage, lifecycle pause/resume, scheduled deletion; extensions `SandboxTemplate`, `SandboxClaim`, `SandboxWarmPool` (warm pools for fast allocation); delegates isolation to RuntimeClass (gVisor/Kata). [agent-sandbox README](https://github.com/kubernetes-sigs/agent-sandbox)
- **Cost anchor:** `m7i.metal-24xl` (96 vCPU, 384 GiB) is **$4.838/hour** on-demand in us-east-1 (third-party aggregator of AWS public price lists, updated 2026-12-16; ~$0.0504/vCPU-hour raw, spot ~$1.253/hr, 1-yr reserved ~$3.201/hr). At 60% CPU utilization, a 1 vCPU/2 GiB slice is ~$0.084/hour before EBS/networking/ops; at 100% ~$0.0504/hour. [Usage AI m7i.metal-24xl](https://instances.usage.ai/aws/ec2/m7i.metal-24xl), [EC2 pricing](https://aws.amazon.com/ec2/pricing/on-demand/)
- **Self-host requirements:** EKS control plane + node pools; install gVisor/Kata RuntimeClasses; Karpenter/cluster autoscaler; warm pools; image registry; per-tenant network policies; egress proxy/credential brokering; snapshot/restore; metering; security patching; 24/7 on-call; compliance evidence. AWS Builder Center notes Fargate is not suitable (slow starts, no runtime choice); use Amazon Linux 2023 for gVisor nodes (Bottlerocket lacks gVisor).
- **Compliance:** AWS covers the infrastructure (SOC/ISO/HIPAA/PCI/FedRAMP); Cadelora owns the sandbox isolation, multi-tenancy, patching, monitoring, and evidence. AWS BAA/DPA available.

**Fit:** Strategic option for enterprise/BYOC/air-gapped customers and at-scale economics, but high operational burden. For Cadelora's current stage, do not self-host Firecracker directly; if self-hosting, use EKS + agent-sandbox + gVisor first (no bare metal required), and add Kata for customers needing VM-level isolation on bare metal. Northflank BYOC is a managed shortcut to Kata/gVisor on EKS.

---

### 4.11 Sandbox comparison matrix

| Provider | Isolation | Cold start (published/observed) | Max duration | Pause/resume | Snapshot/fork | GPU | Egress firewall / secrets | 1 vCPU/2 GiB $/hr | Min plan / notable floor | Regions | Compliance | Go SDK/API |
|---|---|---|---|---:|---|---|---|---:|---|---|---|---|
| Archil | Firecracker microVM | Boot not published; checkpoint 13 ms / branch 33 ms; exec microVM per call | Sandbox 24 h session then pauses; exec 5 min | Yes, memory + processes | Yes, disk checkpoints/branches; sandbox fork; BYOB checkpoints Enterprise | None documented | CIDR/domain deny-by-default; credential brokering (Developer+) | **$0.095** | Developer $10/mo; Team $500/mo | AWS us-east-1/us-west-2/eu-west-1; BYOC Enterprise | SOC 2 Type II (Team+ docs); DPA/BAA Enterprise | No official Go SDK; REST + S3 |
| Modal | gVisor or KVM microVM | Not guaranteed; warm pools; default sandbox $0.0207/hr | 24 h (sandbox/session); Enterprise longer | Persistent Sandboxes: experimental pause/resume (pause snapshots filesystem; resume starts new session/host; entrypoint reruns); ephemeral sandboxes no pause | Filesystem/directory/memory snapshots; branching | Yes, broad NVIDIA | Outbound policies domain/CIDR + per-domain secret injection; block_network | **$0.119** (0.5 core) / **$0.190** (1 core) | Starter $0 ($30/mo credits); Team $250/mo | US/EU/APAC broad; 1.15×/1.75× multipliers | SOC 2 all; HIPAA Enterprise | Go SDK (beta), Python/JS |
| Fly Machines | Firecracker | Cold start ~2 s; suspend resume few hundred ms | No hard max documented; runs until stopped | Suspend/resume (not guaranteed; falls back to cold boot) | Suspend memory snapshot; volume snapshots; no sandbox fork/branch | Not shown | Port/protocol network policies; app secrets (no egress brokering documented) | **$0.0174** shared / **$0.0452** performance | Free ($5 usage/mo, 3 Machines); Team $250/mo | 17+ regions | SOC 2 paid; HIPAA BAA all plans | REST Machines API; fly-go client; no per-command exec |
| E2B | Firecracker microVM | Not published; fast Firecracker | 1 h Hobby; 24 h Pro; pause resets; paused retained indefinitely | Yes, memory + filesystem | Snapshots + fork; filesystem-only mode | **None** | CIDR/domain allow/deny; secrets injection at egress; BYOP SOCKS5 | **$0.0828** | Hobby $0 ($100 credits); Pro $150/mo; Enterprise $2k/mo commit | US + EU cluster; BYOC Enterprise | SOC 2 Type II; HIPAA BAA Enterprise | Python/JS SDK; REST; no Go SDK listed |
| Daytona | Container or VM (own kernel for VM) | "Under 90 ms" marketing | Auto-stop default 15 min; can disable (0) to run indefinitely | VM/Windows yes; container no | VM: memory + disk snapshot/fork; container: filesystem snapshot only; GPU no pause/fork | Yes, up to 8 GPUs | Tier-based defaults; CIDR/domain allowlists; block-all; outbound proxy | **$0.0828** | Pay-as-you-go; $200 free compute | US, EU | SOC 2 Type 1/2, HIPAA, GDPR, ISO 27001 | Go SDK, Python, TS, Java, Ruby |
| Northflank | Cloud Hypervisor microVM (CPU); gVisor (GPU); BYOC Kata/gVisor | <1 s; product shows 0.8 s ready cached | No hard max documented; pause/resume; volumes persist | Yes; ephemeral storage lost on pause | No memory snapshot/branch; volumes/S3 for state | Yes, L4/A100/H100/H200/B200/RTX PRO 6000 | Egress FQDN, egress secrets, mTLS, Tailscale | **$0.0333** | Free Sandbox plan; PAYG; Enterprise custom | Multiple cloud regions + BYOC any cloud | SOC 2 Type II, HIPAA, ISO 27001 | REST Platform API; SDK/CLI; Go check docs |
| Railway | Isolated Linux VM | Not published | Idle destroys sandbox (1–120 min or never on Hobby/Pro) | **No pause** | Checkpoint (disk) + fork (disk); no memory snapshot | Not shown | Network isolation; env secrets (no egress brokering documented) | **$0.061–$0.110** | Hobby $5 min; Pro $20 min | Multiple regions | SOC 2 Type 2, SOC 3, HIPAA, GDPR, DPF | TS SDK, CLI, GraphQL API |
| Render | Isolated VM | "Sub-second" marketing | 30 days or disable | Automatic suspend/resume (30-day resumability) | Runtime snapshot (mem+CPU+disk) + filesystem snapshot | Not shown | HTTPS allowlist up to 100 rules; brokered credentials 25/group | **$0.158** full CPU | Hobby $0; Pro $25/mo; Scale $499/mo | **Oregon only** (beta) | SOC 2 Type 2, ISO 27001; HIPAA workspaces Scale | CLI, TS/Python SDK; REST |
| Cloudflare Containers/Sandboxes | MicroVM (own kernel); Dynamic Workers | 1–3 s cold start | Inactivity timeout up to 6 h; no hard max documented | No memory pause; stop/start; snapshot restore | Filesystem-only snapshot (beta, 30-day expiry) | None | Worker-mediated; outbound handlers; R2 mounts | **$0.129** (standard-2 1vCPU/6GiB/12GB) | Workers Paid $5/mo + usage | Global placement | Cloudflare SOC 2/ISO 27001; verify HIPAA scope | Workers/DO API; TS SDK; no standalone Go sandbox API |
| AWS EKS self-host | gVisor (normal EC2) or Kata (bare metal/nested virt) | gVisor fast; Kata slower; Firecracker <125 ms if direct | Your design | Your design (agent-sandbox supports pause/resume) | Your design (snapshots/volumes) | EC2 GPU instances | Your design (NetworkPolicy, egress proxy, secrets) | ~$0.05–$0.09 raw at high utilization + ops | EKS $0.10/cluster-hr + EC2 | AWS regions | AWS infra compliance; you own sandbox controls | agent-sandbox CRDs; Firecracker Go SDK; gVisor/Kata |
| AWS Lambda MicroVMs | Firecracker | Near-instant launch/resume (marketing) | State preserved up to 8 h; suspend/resume | Yes (automatic suspend/resume) | Full memory/disk state up to 8 h | Not specified | AWS IAM/VPC controls; verify egress | Pricing per instance-second (quote) | Serverless; no cluster | AWS regions | AWS compliance | AWS SDKs |

*Notes:* Modal Persistent Sandboxes expose experimental pause/resume; pause ends the session and snapshots the filesystem, resume starts a new session possibly on a different host, and the entrypoint reruns (docs: Persistent Sandboxes). Session max 24 h from Modal scale docs. Archil sandbox cold boot time is not published in limits; the 13 ms/33 ms figures are checkpoint/branch, not boot. Render sandboxes beta terms may change.

---

## 5. Provider abstraction & multi-provider routing patterns

### 5.1 What the market does

Live examples of multi-provider sandbox abstraction/routing:

- **Final Sandbox Router** (hosted + in-process SDK) exposes one API across E2B, Daytona, Modal, Vercel Sandbox, Boat, and Final VMs. It builds an offer for every provider/region, filters by capabilities, ranks by `price`/`latency`/`balanced`, supports `maxPricePerHour`, `require` capabilities (e.g., `snapshot`, `pause`, `pty`, `gpu`), `only`/`ignore`/`order`, `allowFallbacks`, `byok`, `providerOptions`, and `idempotencyKey`. It pins snapshots to the snapshot's provider and returns `unsupported_by_provider` rather than silently degrading. [Final Sandbox Router docs](https://final.ai/docs/sandbox-router/overview)
- **Open Sandbox Router (OSR) spec** (open source, early) codifies the key design fact: **routing is a create-time decision**; once created, every later operation must go to the same provider; the router keeps a durable `sandbox → provider` binding; capability negotiation is first-class; mid-session migration requires snapshot + restore; policy engine enforces allowed providers/regions, isolation floor, and data-residency rules; BYOK first; provider-specific passthrough and pinning; normalized cost estimator/spend caps. [OSR spec](https://github.com/arpeetk/open-sandbox-router)
- **Kubernetes agent-sandbox** standardizes the Kubernetes side: `Sandbox` CRD, `SandboxTemplate`, `SandboxClaim`, `SandboxWarmPool`; stable identity, persistent storage, lifecycle pause/resume; isolation delegated to RuntimeClass (gVisor/Kata). [agent-sandbox](https://github.com/kubernetes-sigs/agent-sandbox)
- **Archil's portability guidance** recommends keeping workspaces on disks synced to your own bucket, building standard OCI images, and mounting the same disk in E2B/Daytona/Modal/Vercel/any Linux machine; moving storage elsewhere means pointing a new layer at the same bucket. [Archil data ownership](https://docs.archil.com/reference/data-ownership)
- **Northflank BYOC** and **E2B BYOC** show the enterprise pattern: same API/control plane, runtimes in the customer's cloud/VPC (Kata/gVisor on Northflank; E2B BYOC on Enterprise; no GPU on E2B). [Northflank BYOC](https://northflank.com/docs/v1/application/sandboxes/sandboxes-in-your-own-cloud.md), [E2B BYOC FAQ](https://docs.e2b.dev/faq/gpu-support.md)

### 5.2 Recommended Cadelora routing design

Cadelora's existing `ArtifactStore`/`SandboxProvider` interfaces are the right seam. Add the following behaviors:

1. **Provider capability manifest (stored in Postgres, versioned):**
   - isolation (`firecracker`, `kvm_microvm`, `gvisor`, `container`, `kata`), max vCPU/memory/disk, max session duration, pause/resume, memory snapshot, disk snapshot, fork/branch, GPU types/count, OCI image support, regions, residency, egress policy types (CIDR/domain), credential brokering, secrets injection, BYOC, pricing units/rates, compliance badges, health/status URL.
   - Capability values must be **verified** by conformance tests, not copied from marketing; store `verified_at` and test version (Final's "only offers a capability once it has passed conformance checks" is the right pattern).

2. **Create-time routing only; durable provider binding:**
   - Filter by hard constraints first: allowed provider policy, residency/region, compliance (SOC2/HIPAA/DPA/BAA), isolation floor, required capabilities, image compatibility, max cost.
   - Rank remaining offers by cost (normalized to Cadelora units: vCPU-seconds, GiB-seconds, exec calls, GiB-month, egress bytes), then latency/reliability, with explicit `price_ceiling` and `prefer_provider`/`pin` overrides.
   - Persist `provider_id`, `provider_resource_id`, `region`, `price_version`, `routing_decision_id` on `cadelora.sandboxes`/`cadelora.artifacts`; never infer provider from an Archil-only column.
   - **No mid-life re-routing** without snapshot/export + restore migration; mark old resource for deletion after verification. This avoids split-brain and matches OSR/Final's model.

3. **Failover semantics:**
   - Create-time retryable failure → try next eligible offer **only within the same residency/allowed-provider policy**; never silently move data cross-region.
   - Runtime failure → mark sandbox degraded/failed; Cadelora's fencing/lease/retry logic decides whether to recreate from checkpoint/image; do not transparently swap providers mid-run.
   - Circuit breaker per provider/region; health probes; status page; `DEPENDENCY_UNAVAILABLE` (retryable 503) to clients; never leak raw provider errors.

4. **Cost guard before billable compute:**
   - Server-computed cost preview from resolved provider/profile and current rate card; `RunBudget` + workspace/org budget + concurrency caps block before create/resume; mid-run budget hit auto-pauses/stops; 70/85/95% alerts.
   - Record `provider_cost_micros` vs `billed_addon_minor` vs `margin_minor` per usage event; reconcile provider invoices monthly; store price version.

5. **Provider-specific options, no lowest-common-denominator loss:**
   - Common `SandboxSpec` + namespaced `provider_options` (e.g., `archil.network.egress`, `modal.outbound_policy`, `northflank.egress_secrets`); reject unknown options explicitly; fail closed if required capability missing (`unsupported_by_provider`).
   - Do not pretend a provider supports pause when it only supports stop; expose `capabilities` on every sandbox handle (Final's handle exposes `capabilities`, `nativeState`, `nativeError`).

6. **Data path and credentials:**
   - Only `cadelora-api`/`cadelora-admin` hold provider secrets; `cadelora-worker` gets short-lived scoped runtime tokens; sandboxes never receive account-wide keys.
   - Egress deny-by-default explicitly configured on every sandbox (Archil Developer+ defaults to unrestricted if no policy; E2B defaults to open internet; Modal defaults to open internet; Render defaults to open; Northflank/Cloudflare are more controlled).
   - Prefer provider credential brokering where available (Archil, Modal, E2B, Northflank, Render); otherwise Cadelora egress proxy/gateway with short-lived tokens; never put customer secrets in env/files/output.
   - Browser downloads: authorize + audit in `cadelora-api`, then mint short-TTL signed URL (direct provider egress) or stream through API when policy requires; measure egress path cost.

7. **Metering normalization:**
   - Providers bill different units: Archil (vCPU-hr, GiB-hr, calls, GiB-month active/archive, GB egress), Modal (core-s, GiB-s, GiB-month volumes, GiB egress), E2B/Daytona (vCPU-s, GiB-s, disk), Northflank (vCPU-hr, GB-hr, GiB-month disk, GB egress), Fly (per-second Machine presets, rootfs GB-month, volume GB-month, GB egress), Cloudflare (vCPU-s, GiB-s, GB-s disk, GB egress), Render (active CPU-hr, provisioned GB-hr, snapshot GB-month), Railway (vCPU-min active, GB-min awake, GB egress).
   - Normalize to Cadelora units in `cadelora.usage_events` (`sandbox_vcpu_seconds`, `sandbox_gib_seconds`, `sandbox_exec_calls`, `sandbox_storage_gib_seconds`, `sandbox_egress_bytes`); keep raw provider meter dimensions for invoice reconciliation.
   - Watch unit traps: Modal physical core = 2 vCPU; Cloudflare bills provisioned memory/disk and active CPU; Render bills provisioned memory and active CPU; Railway bills memory while awake; Archil active vs archive storage; Fly stopped rootfs; E2B/Daytona included disk.

8. **Exit/migration primitives:**
   - Artifacts: S3-compatible API + provider-neutral `Copy`/`List`/`Stat`; dual-write/shadow copy; verify SHA-256; switch `provider_id`; keep old copy until retention expires; support customer-owned bucket (Archil BYOB, S3/R2).
   - Sandboxes: standard OCI images; checkpoint/snapshot export where provider supports it; otherwise rehydrate from durable workspace disk/bucket; run restore test quarterly.
   - Avoid using provider-proprietary checkpoints as the only copy of state; store durable state on a provider-neutral disk/bucket.

### 5.3 Suggested routing policy for Cadelora profiles

| Profile | Primary | Fallback | Why |
|---|---|---|---|
| Short command (`<=5–10 s`, disk-attached) | Archil `disk.exec` | E2B/Northflank with strict timeout + duration billing | Archil flat per-call is unbeatable; other providers per-second only safe for short commands |
| Persistent CPU sandbox with workspace disk | Archil sandbox | Northflank (volume/S3 state) | Archil root disk persists + fork/checkpoints; Northflank cheaper per hour but no memory fork |
| Long-running CPU sandbox (>2 h, no disk affinity) | Northflank | E2B / Fly Machines | Northflank $0.0333/hr, 0.8 s boot, pause/resume, BYOC; E2B DX; Fly cheap VMs |
| GPU sandbox | Modal | Northflank GPU / Daytona GPU | Modal broadest GPU/scale; Northflank lower list prices; Daytona spot GPU |
| Enterprise BYOC / air-gap | Northflank BYOC or EKS agent-sandbox + gVisor/Kata | Archil BYOC Enterprise | Customer VPC/residency; Northflank managed; EKS maximum control |
| Cloudflare-native app | Cloudflare Containers/Sandboxes | R2 + Worker | Only if app is already Workers/DO; otherwise avoid Worker dependency |
| US-only beta / runtime snapshots | Render Sandboxes | — | Runtime memory snapshots + brokering; beta and Oregon-only |
| Durable artifacts | S3 (AWS) or R2 | B2/Tigris/Wasabi for archive | Strong consistency, lifecycle/lock, low cost, egress economics |

---

## 6. Cost model for Cadelora's pricing

### 6.1 Cadelora list add-on rates (from Chapter 77 / architecture)

| Meter | Cadelora retail price |
|---|---:|
| Sandbox CPU | $0.14/vCPU-hour |
| Sandbox memory | $0.05/GiB-hour |
| Default sandbox (1 vCPU/2 GiB) | **$0.24/hour** |
| Short commands | **$0.25/1,000 exec calls** |
| Sandbox/artifact storage | **$0.50/GiB-month** |
| Egress | **$0.15/GB** |
| Included sandbox allowance | Free 30 min + 250 calls hard-stopped; Pro 2 hr + 2,500 calls; Team 10 hr + 25,000 calls; Enterprise custom |
| Plan worker-minutes (Chapter 00) | Free 2,500; Pro 25,000; Team 150,000; Enterprise 1,000,000+ (separate from sandbox add-on allowance; do not double count) |

### 6.2 Archil COGS vs Cadelora retail

| Meter | Archil list COGS | Cadelora retail | Gross margin |
|---|---:|---:|---:|
| 1 vCPU/2 GiB sandbox-hour | **$0.095** ($0.055 CPU + 2 × $0.020 memory) | $0.240 | **60.4%** |
| 1,000 default exec calls | **$0.050** | $0.250 | **80.0%** |
| Active storage GiB-month | **$0.200** | $0.500 | **60.0%** |
| Archive storage GiB-month | **$0.025** | $0.500 | **95.0%** |
| Egress GB (direct Archil share URL) | **$0.070** | $0.150 | **53.3%** |
| Egress GB (Archil → EKS → internet) | **$0.070 + ~$0.090 = ~$0.160** | $0.150 | **−6.7%** |
| Storage GiB-month on S3 (same region) | $0.023 + request costs | $0.500 | ~95% |
| Storage GiB-month on R2 | $0.0185 (2027) + request costs | $0.500 | ~96% |

**Conclusion:** Chapter 77's statement that `$0.24/hr` etc. are "Archil Developer/Team reference COGS" is incorrect; those are Cadelora retail rates. Actual Archil COGS is $0.095/hr for the default sandbox, giving 60.4% gross margin. Fix the chapter so pricing decisions and investor/unit-economics models use the right numbers.

### 6.3 Normalized provider cost and margin for Cadelora's default sandbox (1 vCPU/2 GiB)

Assumptions: 1 vCPU = 1 hardware thread/vCPU; Modal 1 physical core = 2 vCPU (so 0.5 core); Cloudflare standard-2 instance has 1 vCPU/6 GiB/12 GB disk; Render full CPU use; Railway 100% and 10% CPU active; Fly shared-cpu-1x with 256 MB base + additional RAM; prices exclude free tiers and request/egress costs.

| Provider | COGS per 1 vCPU/2 GiB-hour | Gross margin at $0.24/hr | Notes |
|---|---:|---:|---|
| Archil | **$0.0950** | **60.4%** | $0.055 + 2×$0.020 |
| Northflank | **$0.0333** | **86.1%** | $0.01667 + 2×$0.00833 |
| E2B | **$0.0828** | **65.5%** | $0.0504 + 2×$0.0162 |
| Daytona | **$0.0828** | **65.5%** | same rates; disk extra |
| Modal (0.5 core = 1 vCPU) | **$0.1190** | **50.4%** | non-preemptible sandbox rate |
| Modal (1 core = 2 vCPU) | **$0.1899** | **20.9%** | if 1 vCPU treated as 1 physical core |
| Fly shared-cpu-1x/2 GiB | **$0.0174** | **92.8%** | shared CPU; $2.19 + 1.75 GB × $6/mo |
| Fly performance-1x/2 GiB | **$0.0452** | **81.2%** | $33/mo |
| Render 1c-2g (full CPU) | **$0.1580** | **34.2%** | $0.12 active CPU + $0.038 memory |
| Railway 1vCPU/2GB (100% CPU) | **$0.1096** | **54.3%** | $40/vCPU-mo + $40/2GB-mo |
| Railway 1vCPU/2GB (10% CPU) | **$0.0603** | **74.9%** | memory billed while awake |
| Cloudflare standard-2 (1vCPU/6GiB/12GB) | **$0.1290** | **46.2%** | provisioned 6 GiB + 12 GB disk; plus Workers/DO |
| Cadelora retail | $0.2400 | — | — |

**Note on rounding:** providers with fixed instance shapes (Cloudflare standard-2 = 1 vCPU/6 GiB; Fly presets; Render 1c-2g) can cost more than a theoretical 1 vCPU/2 GiB slice. Cadelora should round up to provider instance shapes in cost previews.

### 6.4 Short-command economics and break-even duration

At Cadelora's flat **$0.25/1,000 calls = $0.00025/call**, for a 1 vCPU/2 GiB command:

| Provider | Billing model | Break-even duration for $0.00025 revenue | 5-minute command COGS | 5-minute margin |
|---|---:|---:|---:|---:|
| Archil `disk.exec` | Flat $0.00005/call up to 5 min | **No duration risk** (flat) | $0.00005 | 80% |
| E2B | Per second | **10.9 s** | $0.0069 | **−2,660%** |
| Daytona | Per second | **10.9 s** | $0.0069 | −2,660% |
| Modal (0.5 core) | Per second | **7.6 s** | $0.0099 | −3,860% |
| Modal (1 core) | Per second | **4.7 s** | $0.0158 | −6,220% |
| Northflank | Per second/hour | **27.0 s** | $0.0028 | −1,012% |
| Fly shared | Per second | **51.8 s** | $0.00145 | −480% |
| Fly performance-1x | Per second | **19.9 s** | $0.0038 | −1,420% |
| Render 1c-2g | Per second (active CPU + memory) | **5.7 s** | $0.0132 | −5,180% |
| Railway (100% CPU) | Per minute | **8.2 s** | $0.0091 | −3,540% |
| Railway (10% CPU) | Per minute | **14.9 s** | $0.0050 | −1,900% |
| Cloudflare standard-2 | Per second | **7.0 s** | $0.0108 | −4,220% |

**Implication:** The $0.25/1k flat exec SKU is only safe on Archil-style flat-per-call pricing or with a hard timeout around 5–10 seconds on per-second providers. For longer commands, bill duration-based (vCPU-seconds/GiB-seconds) or route to Archil. Enforce this in `SandboxSpec.ExecRequest.Timeout` and pricing policy; otherwise a customer can run 5-minute jobs through the cheap exec SKU and destroy margin.

### 6.5 Storage economics for bulk artifacts (illustrative)

Assumptions: 10 TiB stored (10,240 GiB), 1 million objects × 10 MiB, 1 million PUTs, 1 million GETs, 1 TB egress in the month, no free tiers, Standard tier, 730 h/month. Archil active assumes all 10 TiB active; "1 TiB active" shows a hot subset with the rest archive.

| Provider | Storage cost | Request cost | Egress cost | Approx. monthly total |
|---|---:|---:|---:|---:|
| AWS S3 | 10,240 × $0.023 = $235.52 | 1M PUT × $0.005/1k = $5.00; 1M GET × $0.0004/1k = $0.40 | 1,024 GB × $0.09 = $92.16 | **~$333.08** |
| Cloudflare R2 (2027 rate) | 10,240 × $0.0185 = $189.44 | 1M Class A × $0.0045/1k = $4.50; 1M Class B × $0.00036/1k = $0.36 | $0 | **~$194.30** |
| GCS regional (~$0.022) | 10,240 × $0.022 = $225.28 | 1M Class A × $0.005/1k = $5.00; 1M Class B × $0.0004/1k = $0.40 | 1,024 GB × $0.12 = $122.88 | **~$353.56** |
| Backblaze B2 | 10,240 × $0.00695 = $71.17 | $0 (Class A/B/C free) | $0 (1 TB ≤ 3× 10 TiB) | **~$71.17** |
| Wasabi | 10,240 × $0.00799 = $81.82 | $0 (fair use) | $0 (1 TB ≤ 10 TiB active) | **~$81.82** |
| Tigris Standard | 10,240 × $0.02 = $204.80 | 1M A × $0.005/1k = $5.00; 1M B × $0.0005/1k = $0.50 | $0 | **~$210.30** |
| Archil managed (all active) | 10,240 × $0.20 = $2,048 + 10,240 × $0.025 = $256 | No per-request fee | 1,024 GB × $0.07 = $71.68 (direct) | **~$2,375.68** |
| Archil managed (1 TiB active, rest archive) | 1,024 × $0.20 = $204.80 + 10,240 × $0.025 = $256 | No per-request fee | $71.68 | **~$532.48** |

**Implication:** For bulk artifacts, S3/R2/B2/Wasabi/Tigris are 3×–30× cheaper than Archil managed all-active storage. Use Archil for hot workspace disks (where POSIX/exec/fork matter) and keep durable artifacts in object storage. Archil BYOB (own bucket) removes the archive fee and gives ordinary S3 objects, but active cache remains $0.20/GiB-month for hot data and checkpoints/branches on BYOB require Enterprise.

### 6.6 Plan-level scenarios and fixed-cost floors

**Per-workspace provider COGS (Archil, direct egress):**

| Plan | Included sandbox usage | Archil compute+calls COGS | Example storage/egress COGS | Provider COGS | Plan price | Provider gross margin (excl. platform COGS) |
|---|---|---:|---:|---:|---:|---:|
| Free | 0.5 hr + 250 calls + 1 GiB active + 1 GB egress | $0.0475 + $0.0125 = $0.06 | $0.20 + $0.07 = $0.27 | **$0.33** | $0 | acquisition cost |
| Pro | 2 hr + 2,500 calls + 10 GiB active + 10 GB egress | $0.19 + $0.125 = $0.315 | $2.00 + $0.70 = $2.70 | **$3.02** | $49 (plus metered add-ons) | ~93.8% before platform COGS |
| Team | 10 hr + 25,000 calls + 100 GiB active + 50 GB egress | $0.95 + $1.25 = $2.20 | $20.00 + $3.50 = $23.50 | **$25.70** | $199 (plus metered add-ons) | ~87.1% before platform COGS |
| Enterprise | 100 hr + 250,000 calls + 1,000 GiB active + 500 GB egress | $9.50 + $12.50 = $22.00 | $200.00 + $35.00 = $235.00 | **$257.00** | $999+ | ~74.3% before platform COGS |

**Caveats:** (1) these examples assume storage/egress are included in the plan price; if they are metered add-ons at $0.50/GiB-mo and $0.15/GB, compare those add-on revenues separately. (2) Platform COGS (PostgreSQL/API/Redis/NATS/OTel/payment fees) in Chapter 00 is separate and must be added. (3) The Free-tier example shows why per-Free-workspace Archil disks are dangerous: **1,000 Free workspaces each with 1 GiB active disk = $200/month storage COGS with $0 revenue**, plus $25/month archive if managed disks. Do not create a dedicated Archil disk per Free workspace; use a shared bucket/prefix or lazy disk creation only when a sandbox is actually requested. (4) Archil Free plan only allows 5 disks total — Cadelora cannot provision one disk per workspace on Archil Free.

**Runaway compute example:** 50 concurrent sandboxes running 24/7 for 30 days = 36,000 sandbox-hours. Archil COGS = 36,000 × $0.095 = **$3,420**. Cadelora retail at $0.24/hr = **$8,640** (60.4% margin) **if metered**; if included in a $199 Team plan with no metering/cap, the loss is catastrophic. This validates Cadelora's `RunBudget` + metered add-on + concurrency caps; never make sandbox concurrency unmetered/unlimited.

**Fixed-cost floors to budget:**

| Vendor | Minimum monthly commitment | When it matters |
|---|---:|---|
| Archil Developer | $10/month (usage counts toward min) | Early stage; 1,000 disks/20 concurrent |
| Archil Team | **$500/month** (usage counts toward min) | SOC 2 docs, 25,000 disks, 250 concurrent; Cadelora Team/Enterprise sandbox concurrency |
| Archil Enterprise | Custom | DPA/BAA/BYOC/PrivateLink/SSO/SCIM/SLA/BYOB checkpoints |
| Modal Starter | $0 + compute; $30/month free credits | Small usage; 250 containers/10 GPU |
| Modal Team | **$250/month** + compute | 10,000 containers/50 GPU, SSO/SCIM, budgets |
| E2B Pro | **$150/month** + usage | 24h sessions, 100 concurrent; SSO +$300/mo; extra concurrency $500/500 |
| E2B Enterprise | Starts at **$2,000/month commit** | HIPAA BAA, 500 concurrent, BYOC optional |
| Fly Team | **$250/month** (includes $150 usage) | 2,500 Machines, support |
| Render Pro / Scale | $25/month / **$499/month** | Scale needed for HIPAA workspaces, SAML/SCIM |
| Railway Hobby / Pro | $5 / $20 minimum usage | Sandbox concurrency/size limits |
| Northflank | Free Sandbox plan (payment method) / PAYG | No monthly platform minimum on PAYG; enterprise custom |
| Cloudflare Workers Paid | **$5/month** | Required for Containers; plus Workers/DO usage |

### 6.7 Egress path analysis (critical)

| Path | Provider egress | Cloud/AWS egress | Total COGS/GB | Margin at $0.15/GB |
|---|---:|---:|---:|---:|
| Archil share URL direct to browser | $0.07 | $0 | **$0.07** | **53.3%** |
| Archil → EKS API → browser | $0.07 | ~$0.09 | **~$0.16** | **−6.7%** |
| S3 same region → EKS → browser | $0 (same region) | ~$0.09 | **~$0.09** | **40.0%** |
| R2 → EKS → browser | $0 | ~$0.09 | **~$0.09** | **40.0%** |
| B2 → EKS → browser (beyond 3× free) | $0.01 | ~$0.09 | **~$0.10** | **33.3%** |
| Wasabi → EKS → browser (within fair use) | $0 | ~$0.09 | **~$0.09** | **40.0%** |
| Tigris → EKS → browser | $0 | ~$0.09 | **~$0.09** | **40.0%** |
| GCS → EKS → browser (cross-cloud) | $0.12 | ~$0.09 | **~$0.21** | **−40.0%** |
| Sandbox egress direct (provider) | Varies | — | e.g., $0.02–$0.07 | 53–87% |

**Recommendation:** For large downloads, authorize/audit in `cadelora-api` then mint a short-TTL direct signed URL (Archil share URL 1 s–7 days; S3/R2 presigned URL up to 7 days) instead of proxying bytes through EKS. If policy requires streaming through `cadelora-api` (e.g., to avoid exposing provider endpoints, or to verify SHA-256), price egress at ≥$0.20/GB or keep artifacts in S3/R2 same region so the only egress is AWS's $0.09/GB. Never route Archil→EKS→internet at $0.15/GB.

---

## 7. Risks, lock-in, and exit notes

### 7.1 Vendor risks and discrepancies

| Vendor | Risk / discrepancy | Mitigation |
|---|---|---|
| Archil | Early-stage/small vendor; no official Go SDK; S3 API lacks versioning/object lock/lifecycle/ACL/tags/bucket policies/ListBuckets/UploadPartCopy/aws-chunked; browser CORS requires support; no GPU; no public APAC compute; 24h sandbox session; Developer 20 concurrent/1,000 disks; Team $500 minimum; DPA/BAA only Enterprise; BYOB checkpoints Enterprise-only; async BYOB sync; POSIX metadata not in bucket; sandbox root disks consume storage/disk quota; maintenance can pause sandboxes | Keep durable artifacts in S3/R2; use Archil BYOB; thin Go REST client + AWS SDK; PoC checksums/path-style/CORS; budget Team before Team-plan concurrency; negotiate Enterprise for DPA/BAA/BYOC; monitor disk counts; don't rely on checkpoints as sole state |
| Modal | Sandbox non-preemptible rates are 3× preemptible; region multipliers 1.15×/1.75×; HIPAA only Enterprise; default 5 min timeout; memory snapshots 7-day retention; GPU capacity scheduling timeouts; egress $0.04/GB; volumes $0.09/GiB-mo (1 TiB free) | Use warm pools/snapshots for startup; pin regions; budget region multipliers; Enterprise for HIPAA; set timeouts/idle; monitor GPU capacity; compare Northflank GPU prices |
| Fly | No per-command sandbox API; network policy port/protocol only (no FQDN egress brokering); suspend resume not guaranteed; stopped rootfs billed; volumes single-machine; no GPU shown; SOC 2 paid plans; plan machine caps; app secrets not egress-brokered | Use for long-lived Machines only; implement exec via SSH/app protocol; use app-level egress controls; test suspend fallback; HIPAA BAA all plans |
| E2B | No GPU; Hobby 1 h sessions; Pro $150/mo; extra concurrency $500/500; Enterprise $2k/mo commit; no official Go SDK; region migration requires template rebuild; paused sandbox retention default indefinite (storage cost risk); secrets only 10/100 per project | Use for CPU sandboxes; enforce paused retention; budget Pro/Enterprise; use REST from Go; test EU cluster; don't assume GPU |
| Daytona | Org max 4 vCPU/8 GiB/10 GiB; container class no pause/fork; GPU no pause/fork; only US/EU; OSS repo archived/private since June 2026; no self-host updates | Use only as secondary/price-competitive; VM class for pause/fork; don't depend on OSS self-host; verify commercial roadmap/exit terms |
| Northflank | Pause loses ephemeral storage; no memory snapshot/fork/branch; project region fixed at creation; BYOC microVM needs bare metal/nested virt; service-based model; Go SDK not documented on pricing page | Use volumes/S3 for durable state; choose region up front; check API/Go support; test BYOC on EKS with gVisor first |
| Railway | No pause; idle timeout destroys sandbox and disk; memory billed while awake; checkpoints/fork disk-only; no Go SDK documented; no GPU shown; sandbox caps per environment | Checkpoint frequently; set idle timeout/heartbeat; use for ephemeral runs; verify enterprise controls |
| Render | Public beta (APIs/defaults/limits may change); only 1 region (Oregon) for sandboxes; no private networking in beta; no GPU; 40 GB disk; 25 brokered credentials/group; HIPAA only Scale | Treat as watch/alternative; not primary until GA/regions; budget Scale $499 for HIPAA |
| Cloudflare | Requires Worker/DO control plane; cold start 1–3 s; inactivity max 6 h; snapshots beta/filesystem-only/30-day expiry; max 4 vCPU/12 GiB/20 GB; no GPU; R2 egress from Containers still billed; DO/container may be in different locations; HIPAA scope needs confirmation | Use only if Cloudflare-native; add alarm keepalives; don't rely on snapshots for memory; test R2 egress billing; confirm BAA scope |
| AWS self-host | High ops burden; gVisor compatibility limits; Kata needs bare metal/nested virt; EKS $0.10/hr + EC2 + EBS + networking; security patching/on-call; must build warm pools, snapshots, egress proxy, metering | Start with managed providers; if self-hosting, use agent-sandbox + gVisor on normal EC2; add Kata only where required; cost model at 60%+ utilization |
| MinIO | OSS EOL per vendor; AGPLv3; AIStor Free single-node only; multi-node requires commercial license; no managed SLA | Keep MinIO local dev only; use S3/R2/B2 for production; budget AIStor if self-hosting |
| Wasabi | 1 TB monthly minimum; 90-day minimum storage duration; fair-use egress (≤ active storage; can suspend); marketing "no egress fees" hides fair use/minimums | Use only for large long-lived data; model churn; keep egress ≤ stored |
| B2 | Account region fixed at creation; one region per account; S3 ACL/tagging gaps; free egress only up to 3× stored; Class D transaction charges after 2,500/day | Use as archive/second copy; separate accounts per region; test S3 compatibility |
| R2 | Storage price rises to $0.0185/GB-mo for new subs 2027-01-01 (existing $0.015 until 2027-03-15); Cloudflare account concentration; REST API rate limit 1,200/5 min; management API not for object traffic | Model 2027 price; use S3 API for objects; keep exit path via S3 API; consider multi-cloud copy for enterprise |
| GCS | Egress $0.12/GB highest; S3 interop via XML/HMAC not native; cross-cloud to AWS adds egress; Always Free only 3 US regions | Use only if GCP-native/customer mandate; otherwise S3/R2 |
| Tigris | SOC 2 only (no HIPAA/BAA listed); Global bucket cross-region reads eventually consistent; data moves to access patterns on Global; smaller vendor | Use Multi-region/Single-region for strong global consistency; verify compliance; keep S3-compatible exit |
| AWS Lambda MicroVMs | New/emerging; pricing not statically extracted; limits/regions/egress details need PoC | Watch; evaluate for AWS-native Firecracker sandboxes once pricing/limits are clear |

### 7.2 Lock-in and exit cost by provider

| Provider | Primary lock-in | Exit mechanism | Exit cost/effort |
|---|---|---|---|
| Archil | Proprietary disk format on managed disks; checkpoints/branches proprietary (BYOB checkpoints Enterprise-only); control-plane API; no Go SDK | S3 API/mount export; BYOB bucket already ordinary S3 objects; standard OCI images; mount disk in other providers | Low if BYOB + artifacts in S3; medium if managed disks + checkpoints (copy out at $0.07/GB + rewrite) |
| AWS S3 | IAM/policies, event notifications, Object Lock/lifecycle; egress cost | S3 API, rclone, Batch Operations, Storage Transfer | Low API effort; egress $0.09/GB; highest if huge data |
| R2 | Cloudflare API tokens, Workers bindings; S3-compatible objects | S3 API; egress free | Low; verify feature parity before relying on R2-only features |
| GCS | GCP IAM/JSON API; HMAC interop | GCS API/Transfer Service/rclone | Medium; egress $0.12/GB |
| B2 | Account-level region lock; Native API features; S3 quirks | S3/Native API/rclone; egress mostly free | Low API effort; region migration requires new account/copy |
| Wasabi | 90-day min duration; 1 TB minimum; fair use | S3 API; egress free within fair use | Low API effort; early deletion charges |
| Tigris | Smaller vendor; global bucket semantics | S3 API; zero egress; shadow-bucket migration | Low |
| MinIO | Self-hosted ops; AGPL; OSS EOL | Standard S3 API; migrate to cloud/object store | High operational; data copy |
| Modal | Modal SDK/Images/Volumes/snapshots; gVisor/microVM runtime; region/workspace model | OCI images; filesystem snapshots; volumes; standard protocols; API | Medium: rewrite function/sandbox orchestration, export volumes/snapshots |
| Fly | Fly apps/Machines/volumes/private network; fly.toml/API | OCI images; volume snapshots; Machines API; no per-command exec | Medium: replace Fly Proxy/autostart/volumes; persistent VMs easier to move |
| E2B | E2B templates/envd; snapshots; SDK; paused retention | OCI/Docker templates; snapshots; REST API; standard Linux | Medium: rebuild templates per provider; no Go SDK; snapshots not portable |
| Daytona | Daytona snapshots/VM classes/SDK; OSS frozen | OCI images; snapshots; REST/SDKs; export filesystem | Medium-high: self-host exit is frozen; migrate to commercial/other provider |
| Northflank | Northflank projects/services/volumes/BYOC clusters; PaaS model | OCI images; volumes/S3; Platform API; BYOC on your cluster | Medium: re-map service/sandbox lifecycle; BYOC data stays in your cloud |
| Railway | Railway environments/checkpoints/templates/GraphQL API | Container images; checkpoints (disk); API/CLI | Medium: rebuild orchestration; no pause/memory snapshot |
| Render | Render services/sandbox groups/snapshots; beta APIs | OCI images; snapshots; CLI/SDK | Medium; beta migration risk |
| Cloudflare | Workers/DO/Containers runtime; Durable Object storage; snapshots | OCI images; R2/S3; Workers API | High for control plane: must rewrite Worker/DO shim; snapshots 30-day expiry |
| EKS self-host | Your own platform | You own everything; standard OCI/K8s | Highest control, highest ops; portable by design |
| AWS Lambda MicroVMs | AWS-only primitives; 8h state | Firecracker/OCI images; AWS APIs | Medium; AWS lock-in |

### 7.3 Migration/exit runbook (Cadelora-specific)

1. **Artifacts:** Keep `cadelora.artifact_blobs` with one active + optional shadow copy per provider; dual-write new artifacts to target; backfill with provider `List`/`Copy`; verify SHA-256/size; flip `provider_id`; keep source read-only for retention window; delete after grace period; record erasure receipt.
2. **Sandboxes:** Keep OCI images in Cadelora-owned registry; persist durable state on mounted org disk or S3/R2 bucket; on migration, snapshot/export disk, restore to target provider, validate checksums/permissions, switch routing rule; for Archil checkpoints, copy out via S3 API/mount before deleting; test restore quarterly.
3. **Contracts:** Negotiate data deletion, export assistance, subprocessor list, DPA/BAA, SLA/credits, price-change notice, and termination assistance. For Archil, ask specifically about DPA/BAA on Enterprise, BYOB checkpoint/branch Enterprise, SOC 2 report access on Developer vs Team, and disk quota for sandbox root disks.
4. **Residency:** Pin data by region; never fallback cross-region; for EU use Archil `eu-west-1`/S3 `eu-*`/R2 EU jurisdiction/Tigris EU regions/Northflank EU/BYOC; for APAC, Archil public has no compute (use Northflank/AWS/EKS/E2B? E2B only US/EU; Modal APAC; Fly APAC; Cloudflare global; Render Singapore? Render sandboxes only Oregon).
5. **Cost monitoring:** Reconcile provider invoices to `provider_cost_micros`; alert on margin <40% per meter; watch active storage, egress path, disk count, paused sandboxes, provisioned memory/disk shapes, region multipliers, and minimum commitments.

---

## 8. Final recommendation for Cadelora's stage

### 8.1 Recommended architecture now (early SaaS, AWS/EKS control plane)

| Layer | Recommendation | Plan/commitment |
|---|---|---|
| Durable artifacts / job payloads | **AWS S3** in the same region as EKS (primary) or **Cloudflare R2** if egress-sensitive/cost-sensitive | S3 pay-as-you-go; enable versioning + lifecycle + Object Lock where required; R2 free tier for early/dev; model 2027 price |
| Hot workspace disks + short commands | **Archil Developer** ($10/month minimum) | 1,000 disks, 20 concurrent sandboxes, BYOB, network controls, credential brokering; keep artifacts dual-written to S3/R2 |
| Persistent/CPU sandboxes beyond Archil's disk niche | **Northflank** (PAYG) as secondary provider | $0.01667/vCPU-hr + $0.00833/GB-hr; 0.8 s boot; SOC 2/HIPAA/ISO; pause/resume; egress secrets; BYOC option |
| GPU sandboxes | **Modal** (Starter → Team when needed) or **Northflank GPU** | Modal for breadth/scale; Northflank for lower GPU list prices/BYOC; keep GPU routing policy separate |
| Enterprise/BYOC (when needed) | **Northflank BYOC** on EKS or **EKS + agent-sandbox + gVisor** | gVisor on normal EC2 first; Kata only on bare metal/nested virt; Archil BYOC Enterprise optional |
| Local dev | MinIO/local filesystem | Keep standalone boot; never production |

**Why this stack:** It preserves Cadelora's provider-neutral design, puts durable bytes on commodity S3/R2 (cheap, compliant, S3-standard exit), uses Archil where it is genuinely differentiated (disk-backed exec/sandboxes/checkpoints), and adds Northflank as a low-cost compliant second provider with BYOC and GPU coverage. It avoids single-vendor dependency for the highest-risk layers (durable data and enterprise isolation).

### 8.2 What to change before scaling

1. **Fix Chapter 77's COGS table:** replace "Archil Developer/Team reference COGS" with actual Archil rates and label Cadelora's $0.24/$0.25/$0.50/$0.15 as retail. Add gross-margin columns.
2. **Fix egress routing:** implement direct signed URLs for downloads; do not proxy Archil artifacts through EKS at $0.15/GB; consider $0.20/GB egress price for proxied traffic.
3. **Fix exec pricing policy:** restrict flat $0.25/1k calls to Archil `disk.exec` or enforce ≤5–10 s timeouts on per-second providers; bill longer exec by duration.
4. **Do not create a dedicated Archil disk per Free workspace:** Archil Free has 5 disks total; Developer has 1,000; 1,000 Free disks at 1 GiB active = $200/month. Use lazy disk creation or a shared bucket/prefix for Free.
5. **Plan Archil Team before selling Team sandbox concurrency:** Developer caps at 20 concurrent sandboxes; Cadelora Team includes 50 slots. Either cap Archil-routed sandboxes at 20 on Developer or budget Archil Team ($500/mo minimum) as soon as Team/Enterprise sandboxes are sold.
6. **Add conformance tests for capabilities:** test pause/resume, fork, snapshot, egress deny-by-default, secret brokering, disk checksums, region pinning, and provider failure modes before marking a provider eligible for routing.
7. **Compliance packaging:** Until Archil Enterprise is purchased, do not put PHI or customer data requiring an Archil DPA/BAA on Archil-managed disks. Keep regulated durable data in AWS S3/EKS (AWS BAA/DPA) or use Enterprise providers (Modal/Northflank/E2B/Fly) with signed BAAs/DPAs. Use Archil Team for SOC 2 documentation when selling Team/Enterprise; negotiate Enterprise for DPA/BAA/BYOC/SLA.

### 8.3 Triggers to revisit

| Trigger | Action |
|---|---|
| Archil usage approaches 20 concurrent sandboxes or 1,000 disks/region | Upgrade to Archil Team ($500/mo min) or shift long CPU sandboxes to Northflank |
| Enterprise customer requires DPA/BAA/BYOC/APAC | Negotiate Archil Enterprise or move durable artifacts to S3 + sandboxes to Northflank BYOC/EKS; do not sign obligations Archil can't back |
| GPU demand > occasional | Add Modal Team ($250/mo) or Northflank GPU; benchmark GPU list prices and cold starts |
| Egress exceeds ~20% of storage or double-hop margin negative | Switch primary artifacts to S3 same-region or R2; enforce direct signed URLs; reprice egress |
| Archil S3 feature gap blocks enterprise retention/audit | Move artifacts to S3 (Object Lock/versioning/lifecycle) and keep Archil for hot disks/exec only |
| Self-host/BYOC customer demand | Evaluate Northflank BYOC first; then EKS agent-sandbox + gVisor/Kata; use Archil BYOC Enterprise only if disk/exec differentiation is required |
| Provider outage or price change | Failover routing within same residency; keep secondary provider warm; re-run cost model quarterly |

---

## 9. Source URLs (all accessed 2026-12-17)

**Archil**
- https://archil.com/pricing
- https://docs.archil.com/administration/billing
- https://docs.archil.com/reference/limits
- https://docs.archil.com/reference/regions
- https://docs.archil.com/details/security
- https://docs.archil.com/details/consistency
- https://docs.archil.com/compute/sandboxes/introduction
- https://docs.archil.com/compute/sandboxes/firewall
- https://docs.archil.com/compute/serverless-execution
- https://docs.archil.com/concepts/branches-and-checkpoints
- https://docs.archil.com/concepts/metering
- https://docs.archil.com/protocols/s3-api
- https://docs.archil.com/reference/data-ownership
- https://docs.archil.com/reference/byoc

**Object storage**
- AWS S3 pricing: https://aws.amazon.com/s3/pricing/
- AWS S3 price list (us-east-1): https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AmazonS3/current/us-east-1/index.json
- AWS S3 consistency: https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html#ConsistencyModel
- AWS S3 multipart limits: https://docs.aws.amazon.com/AmazonS3/latest/userguide/qfacts.html
- AWS S3 presigned URLs: https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html
- Cloudflare R2 pricing: https://developers.cloudflare.com/r2/pricing/
- R2 limits: https://developers.cloudflare.com/r2/platform/limits/
- R2 consistency: https://developers.cloudflare.com/r2/reference/consistency/
- R2 data location: https://developers.cloudflare.com/r2/reference/data-location/
- R2 S3 compatibility: https://developers.cloudflare.com/r2/api/s3/api/
- Google Cloud Storage pricing: https://cloud.google.com/storage/pricing
- GCS consistency: https://cloud.google.com/storage/docs/consistency
- GCS interoperability: https://cloud.google.com/storage/docs/interoperability
- GCS locations: https://cloud.google.com/storage/docs/locations
- Backblaze B2 pricing: https://www.backblaze.com/cloud-storage/pricing
- B2 machine-readable pricing: https://www.backblaze.com/pricing.md
- B2 S3-compatible API: https://www.backblaze.com/docs/cloud-storage-s3-compatible-api
- B2 regions: https://www.backblaze.com/docs/cloud-storage-data-regions
- B2 compliance: https://www.backblaze.com/cloud-storage/compliance
- Wasabi pricing: https://wasabi.com/pricing
- Wasabi pricing notice: https://docs.wasabi.com/docs/may-2026-wasabi-pricing
- Wasabi pricing FAQs: https://www.wasabi.com/pricing/faq
- Wasabi regions: https://docs.wasabi.com/docs/service-urls-for-wasabis-storage-regions-2
- Wasabi compliance: https://docs.wasabi.com/docs/what-third-party-compliances-have-been-attained-by-wasabi
- Tigris pricing: https://www.tigrisdata.com/pricing/
- Tigris consistency: https://www.tigrisdata.com/docs/concepts/consistency/
- Tigris regions: https://www.tigrisdata.com/docs/concepts/regions/
- Tigris trust center: https://trust.tigrisdata.com/
- MinIO pricing: https://www.min.io/pricing
- MinIO license: https://github.com/minio/minio/blob/master/LICENSE

**Sandboxes/compute**
- Modal pricing: https://modal.com/pricing
- Modal sandboxes: https://modal.com/docs/guide/sandbox
- Modal resources: https://modal.com/docs/guide/sandbox-resources
- Modal lifecycle: https://modal.com/docs/guide/sandbox-lifecycle
- Modal networking: https://modal.com/docs/guide/sandbox-networking
- Modal security/isolation: https://modal.com/docs/guide/sandbox-security-and-isolation
- Modal snapshots: https://modal.com/docs/guide/sandbox-snapshots
- Modal persistence: https://modal.com/docs/guide/sandbox-persistence
- Modal scale: https://modal.com/docs/guide/sandbox-scale
- Modal regions: https://modal.com/docs/guide/region-selection
- Modal security: https://modal.com/docs/guide/security
- Fly pricing: https://fly.io/pricing.md
- Fly resource pricing: https://fly.io/docs/about/pricing/
- Fly Machines: https://fly.io/machines/
- Fly Machines API: https://docs.fly.io/machines/api/machines-resource.md
- Fly autostop/autostart: https://docs.fly.io/launch/autostop-autostart.md
- Fly machine states: https://docs.fly.io/machines/machine-states.md
- Fly network policies: https://docs.fly.io/machines/guides-examples/network-policies.md
- Fly suspend/resume: https://docs.fly.io/reference/suspend-resume.md
- E2B pricing: https://e2b.dev/pricing
- E2B billing & limits: https://docs.e2b.dev/billing.md
- E2B lifecycle: https://docs.e2b.dev/sandbox.md
- E2B persistence: https://docs.e2b.dev/sandbox/persistence.md
- E2B snapshots: https://docs.e2b.dev/sandbox/snapshots.md
- E2B internet access: https://docs.e2b.dev/network/internet-access.md
- E2B secrets: https://docs.e2b.dev/secrets.md
- E2B security: https://e2b.dev/security.md
- E2B GPU FAQ: https://docs.e2b.dev/faq/gpu-support.md
- E2B EU region: https://docs.e2b.dev/faq/eu-region.md
- Daytona pricing: https://www.daytona.io/pricing
- Daytona sandboxes: https://www.daytona.io/docs/en/sandboxes.md
- Daytona isolation: https://www.daytona.io/docs/en/isolation.md
- Daytona network limits: https://www.daytona.io/docs/en/network-limits.md
- Daytona regions: https://www.daytona.io/docs/en/regions.md
- Daytona architecture: https://www.daytona.io/docs/en/architecture.md
- Daytona trust center: https://trust.daytona.io/
- Daytona OSS README: https://github.com/daytonaio/daytona/blob/main/README.md
- Northflank pricing: https://northflank.com/pricing
- Northflank sandboxes product: https://northflank.com/product/sandboxes
- Northflank sandboxes on cloud: https://northflank.com/docs/v1/application/sandboxes/sandboxes-on-northflank-cloud.md
- Northflank sandboxes in your cloud: https://northflank.com/docs/v1/application/sandboxes/sandboxes-in-your-own-cloud.md
- Northflank configure sandboxes: https://northflank.com/docs/v1/application/sandboxes/configure-and-manage-sandboxes.md
- Railway pricing: https://railway.com/pricing
- Railway sandboxes docs: https://docs.railway.com/sandboxes.md
- Railway trust center: https://trust.railway.com/
- Render pricing: https://render.com/pricing
- Render Sandboxes intro: https://render.com/docs/sandboxes.md
- Render Sandboxes limits: https://render.com/docs/sandboxes-limits.md
- Render Sandboxes creating: https://render.com/docs/sandboxes-creating.md
- Render snapshots: https://render.com/docs/sandboxes-snapshots.md
- Render compliance: https://render.com/docs/certifications-compliance
- Cloudflare Containers pricing: https://developers.cloudflare.com/containers/pricing/
- Cloudflare Containers limits: https://developers.cloudflare.com/containers/platform-details/limits/
- Cloudflare Sandboxes overview: https://developers.cloudflare.com/sandbox/
- Cloudflare sandbox lifetime: https://developers.cloudflare.com/sandbox/concepts/lifetime/
- Cloudflare container cold starts: https://developers.cloudflare.com/containers/llms-full.txt
- Cloudflare compliance: https://www.cloudflare.com/trust-hub/compliance-resources/
- Firecracker: https://firecracker-microvm.github.io/
- gVisor: https://gvisor.dev/docs/
- Kata Containers: https://katacontainers.io/
- Kubernetes agent-sandbox: https://github.com/kubernetes-sigs/agent-sandbox
- AWS EKS pricing: https://aws.amazon.com/eks/pricing/
- AWS EC2 pricing: https://aws.amazon.com/ec2/pricing/on-demand/
- AWS Lambda MicroVMs: https://aws.amazon.com/lambda/lambda-microvms/
- AWS Lambda pricing: https://aws.amazon.com/lambda/pricing/
- AWS Builder Center: Sandboxing AI Agents on Amazon EKS: https://builder.aws.com/content/3K9QLX56WTjw2NgBE4BOgczwCrq/sandboxing-ai-agents-on-amazon-eks
- m7i.metal-24xl pricing reference: https://instances.usage.ai/aws/ec2/m7i.metal-24xl

**Routing/abstraction**
- Final Sandbox Router overview: https://final.ai/docs/sandbox-router/overview
- Final Sandbox Router routing: https://final.ai/docs/sandbox-router/routing
- Final Sandbox Router catalog/pricing: https://final.ai/docs/sandbox-router/catalog-and-pricing
- Final Sandbox Router sandboxes: https://final.ai/docs/sandbox-router/sandboxes
- Open Sandbox Router spec: https://github.com/arpeetk/open-sandbox-router
- Kubernetes agent-sandbox: https://github.com/kubernetes-sigs/agent-sandbox

**Cadelora internal references**
- `chapters/00-product-contract-and-commercial-pricing.md`
- `chapters/77-archil-artifact-storage.md`
- `ARCHITECTURE.md`

---

## 10. Appendix — discrepancy and assumption log

1. **Chapter 77 COGS label:** `$0.24/hr`, `$0.25/1k calls`, `$0.50/GiB-mo`, `$0.15/GB` are Cadelora retail add-on prices, not Archil COGS. Actual Archil COGS is $0.095/hr for 1 vCPU/2 GiB, $0.05/1k default calls, $0.20/GiB-mo active storage, $0.025/GB-mo archive, $0.07/GB egress.
2. **Archil Free vs Developer disk capacity:** Free plan has 5 disks total (10 GB each), not per-workspace; Cadelora's "default-on sandboxes for every workspace" cannot create a dedicated Archil disk per Free workspace on the Free plan. Developer ($10/mo min) gives 1,000 disks/region; Team gives 25,000.
3. **Archil concurrency vs Cadelora plans:** Archil Developer 20 concurrent sandboxes vs Cadelora Team 50 concurrency slots and Enterprise 250+. Plan capacity mapping accordingly.
4. **Archil SOC 2 access:** Pricing table puts SOC 2 under Team/Enterprise; docs say ongoing audits and Trust Center; billing docs say Team/Enterprise include SOC 2 documentation. Confirm report/bridge letter access on Developer before relying on it.
5. **Archil sandbox root disks:** Create Sandbox provisions an internal persistent Archil disk for the root filesystem; assume it counts against disk quotas and storage billing; verify with vendor.
6. **Archil egress double-hop:** Archil→EKS costs $0.07/GB, then AWS egress ~$0.09/GB; at $0.15/GB retail this is negative margin. Direct signed URLs or same-region S3/R2 avoid this.
7. **Modal core vs vCPU:** Modal CPU parameter is physical cores (1 core = 2 vCPU); sandbox non-preemptible rate is $0.00003942/core/sec and memory $0.00000667/GiB/sec. The 1 vCPU/2 GiB cost depends on whether Cadelora treats 1 vCPU as 0.5 core or 1 core; cost preview must normalize.
8. **Modal default sandbox $0.0207/hr:** This corresponds to 0.125 core + 128 MiB at non-preemptible sandbox rates, not a 1 vCPU/2 GiB sandbox.
9. **E2B "Hobby FREE" vs usage costs:** Hobby includes $100 one-time credits, not unlimited free usage; Pro $150/month base plus usage; Enterprise $2,000/month commit. E2B is CPU-only.
10. **Daytona "milliseconds" vs org limits:** Marketing says under 90 ms startup; docs cap regular sandbox resources at 4 vCPU/8 GiB/10 GiB per organization; container sandboxes cannot pause/fork; OSS repo is no longer maintained.
11. **Fly "Firecracker" vs API scope:** Fly Machines use Firecracker, but the Machines API is lifecycle/config-oriented and does not document a per-command exec endpoint; network policies are port/protocol, not domain-based.
12. **Cloudflare "zero egress" vs container egress:** R2 egress is free, but Cloudflare docs explicitly say egress from Containers to an R2 bucket is billed at the container egress rates. Snapshots are free during beta; pricing TBD at GA; inactivity timeout max 6 h.
13. **Wasabi "no egress/API fees" vs fair use/minimums:** 1 TB monthly minimum, 90-day minimum storage duration, fair-use egress (≤ active storage; can limit/suspend). $7.99/TB/month effective 2026-07-01.
14. **B2 "free egress" vs 3×:** Free egress up to 3× average monthly stored data; beyond $0.01/GB; region fixed at account creation; S3 ACL/tagging limitations.
15. **MinIO "free" vs EOL:** OSS is AGPLv3 and vendor states OSS is end-of-life; AIStor Free is single-node only; multi-node AIStor is commercial.
16. **R2 2027 price:** Standard storage rises to $0.0185/GB-month for new PAYG subscriptions on/after 2027-01-01; existing subscriptions keep $0.015 until 2027-03-15. Model both.
17. **GCS monthly conversion:** GCS pricing page displayed hourly rates; monthly figures are derived by multiplying by 730 h and should be verified against the GCP pricing calculator/SKUs for the chosen region.
18. **AWS S3 egress:** $0.09/GB first 10 TB/month, 100 GB/month free across AWS services; AWS price list for S3 storage/requests verified from us-east-1 price list JSON. EC2 metal price is from a third-party aggregator of AWS public price lists; verify in AWS calculator before financial commitments.
19. **Lambda MicroVMs:** Feature set verified (Firecracker, 8-hour state, suspend/resume, per-instance-second billing, 4× burst), but detailed pricing was dynamic/not extracted; request a quote/PoC before relying on it.
20. **Compliance scope:** Vendor-level certifications do not automatically cover every product/feature; confirm in contract/trust center that S3/R2/Archil disks/Modal sandboxes/Northflank sandboxes/etc. and the desired data types (PHI, card data, EU personal data) are in scope, and that a DPA/BAA is signed at the plan Cadelora will purchase.
