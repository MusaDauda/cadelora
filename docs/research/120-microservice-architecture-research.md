# 120 — Microservice Architecture Patterns for Cadelora

**Research date / all URLs accessed:** 2026-12-17
**Topic:** How Cadelora should actually decompose, integrate, isolate, and deploy its control plane as services — without breaking the invariants that make the product defensible.
**Repo baseline read:** `ARCHITECTURE.md`, `chapters/20-process-architecture-and-adrs.md`, `chapters/81-aws-terraform-and-eks-pss-deployment.md`, `chapters/33-five-role-pg-isolation-and-rls.md` (referenced), `chapters/64/65/67` (protobuf catalog, referenced).
**Method:** Live web research: direct fetches of official docs, engineering blogs, standards, pricing pages, and status/shutdown pages; Exa search via agent-reach for discovery. No memory-only claims. Vendor-authored benchmarks are flagged as such.
**Conventions:** **[V]** = verified from a cited source on 2026-12-17. **[I]** = inference or recommendation grounded in Cadelora's repo and the verified facts. This topic is an architecture/pattern decision, not a vendor purchase, so "pricing" appears as cost drivers and verified list-price anchors where they exist; verify all cloud prices at purchase time.

---

## 1. Executive summary

Cadelora should **not** become a fleet of microservices now. It should stay a **modular monolith control plane with process-level separation**, and split only bounded contexts that have a genuine independent failure domain, security boundary, scaling profile, or compliance requirement.

Concretely:

1. **Keep the transactional core in one codebase, one PostgreSQL database, and one primary writer.** Jobs, attempts, leases, monotonic fencing tokens, DRR deficits, `RunBudget` admission, the effect ledger, and `usage_events` are a single consistency domain. Splitting any of them across a network boundary converts one ACID transaction into a distributed-consistency problem and puts Cadelora's differentiators at risk. This matches the current repo: `cadelora-api` + `cadelora-scheduler` (same `tb` schema, separate least-privilege roles) + `cadelora-worker` (zero DB DSN) + `cadelora-admin` (migrations/ops). **[V repo; I recommendation]**
2. **Use "schema-per-module, one writer per schema" inside one PostgreSQL cluster as the default data model.** Enforce `FORCE ROW LEVEL SECURITY`, connect request paths with non-`BYPASSRLS` roles, and scope tenant context with `SET LOCAL` / `set_config(..., true)` inside each transaction. Move a module to its own database only when it earns it. **[V PostgreSQL/OWASP; I recommendation]**
3. **Integrate asynchronously through a transactional outbox → NATS JetStream → idempotent consumers.** NATS is already in the stack. Do not add Kafka/MSK until there is a concrete need for long retention/replay, stream processing, or a connector ecosystem. Do not use SQS FIFO as a global event bus. **[V NATS/Kafka/SQS docs; I recommendation]**
4. **Split at the edges first.** The best early extraction candidates are **notifications/webhooks delivery**, **sandbox-controller** (provider lifecycle, TTL, cost, short-lived runtime tokens), and **ai-gateway** (LLM provider keys, egress, rate limits, model routing). Identity/SSO, billing/Stripe state machine, artifacts, audit/evidence, and portal stay as modules (or go to a managed IdP for identity) until triggers fire. **[I]**
5. **No service mesh now.** Use application-level mTLS plus short-lived signed internal tokens (with tenant/org/scope/audience claims) and Kubernetes `NetworkPolicy` default-deny. Revisit **Linkerd** when service count/telemetry needs justify a mesh; consider **Istio ambient** only if L7 traffic management/enterprise policy is required. **AWS App Mesh reaches end of support on 2026-09-30** and must not be selected. **[V Istio/Istio ambient/Linkerd/AWS shutdown page; I recommendation]**
6. **Deploy on EKS with hard operational hygiene from day one:** namespaces per environment/domain, separate node pools for control plane vs trusted workers vs sandboxes, `restricted` Pod Security Standards, default-deny `NetworkPolicy`, Karpenter, HPA/KEDA, PDBs, Argo CD + Argo Rollouts, Terraform, External Secrets Operator + EKS Pod Identity/IRSA, and migration Jobs using expand/contract. **Kubernetes namespaces are not a strong security boundary; the cluster is** — untrusted sandbox workloads need dedicated nodes with stronger isolation (Kata/Firecracker/gVisor) or external sandbox providers, never plain multi-tenant containers. **[V EKS/Kubernetes docs; I recommendation]**
7. **Assume at-least-once everywhere.** Exactly-once delivery is not achievable end-to-end; Kafka's "exactly-once" is Kafka-to-Kafka and requires external systems to cooperate; SQS FIFO dedup is a 5-minute window; NATS JetStream dedups for 2 minutes by default. Cadelora's effect ledger + fencing tokens + idempotency receipts are the correct mechanism — keep them authoritative and make every consumer idempotent. **[V Kafka/SQS/NATS/Brave New Geek; I recommendation]**

**The one-sentence recommendation:** *Build Cadelora as a modular monolith with a single transactional job/effect core, extract three edge services (notifications, sandbox-controller, ai-gateway) over the next 6–9 months, keep schema-per-module + RLS + outbox/NATS as the integration backbone, and defer general-purpose microservices, service mesh, and Kafka until measurable triggers fire.*

---

## 2. Recommendation table

Status legend: **Recommended** = do now; **Alternative** = valid under conditions / later; **Avoid** = do not do at Cadelora's stage (or at all, as noted).

| # | Area | Decision | Status | Why (verified basis) | Revisit / trigger |
|---|---|---|---|---|---|
| 1 | Overall architecture | Modular monolith control plane with process-level separation (api, scheduler, worker, admin) | **Recommended** | Fowler: successful microservice stories started as monoliths; built-from-scratch microservices often end in trouble. Segment (140+ → 1 service), Prime Video (→ monolith, ~90% cost cut), Istio (istiod consolidation). AWS whitepaper itself says decide case-by-case. | Team > ~30–40 engineers, or >8–10 independently deployed units, or conflicting scaling/deploy cadences. |
| 2 | Full microservices per bounded context now | **Avoid** | Cadelora's core invariants are transaction-bound; decomposition would add distributed sagas to the hottest path and multiply operational load for an early-stage team. | When org structure forces independent ownership and platform team exists. |
| 3 | Core transactional domain (jobs, attempts, leases, fencing, DRR, RunBudget, effect ledger, usage) | Single codebase, single Postgres `tb` schema, one writer per table; `api` + `scheduler` are separate processes sharing the schema via roles | **Recommended** | Fencing monotonicity, effect-ledger certainty, quota admission and DRR ordering must be decided atomically; no 2PC. | Never split this domain; split only surrounding contexts. |
| 4 | Data ownership | Schema-per-module in one Postgres cluster; least-privilege roles; `FORCE RLS`; no cross-schema writes | **Recommended** | Preserves ACID where needed while creating clean extraction seams. PostgreSQL RLS + OWASP multi-tenant guidance. | When a module has separate compliance/scaling/lifecycle needs. |
| 5 | Database-per-service for every service | **Alternative** (later, for earned contexts) | Real cost: joins become API composition, transactions become sagas, and each DB needs its own RLS/backup/observability. microservices.io "Database per service" lists the forcing constraints. | Billing/finance isolation, identity, audit WORM, or a service with radically different storage needs. |
| 6 | Shared writable tables across services / shared DB role | **Avoid** | microservices.io "Shared database" pattern's forces show the coupling: schema changes become cross-team breaking changes; no independent deployability. | Never. |
| 7 | Async integration | Transactional outbox → NATS JetStream → idempotent consumers | **Recommended** | Outbox guarantees publish-if-and-only-if-commit without 2PC; NATS JetStream is already in Cadelora; at-least-once + consumer idempotency. | Kafka/MSK only for replay/stream processing/ecosystem needs (see row 9). |
| 8 | Dual write (DB commit + direct broker publish) | **Avoid** | Message can be lost if crash after commit, or published for a rolled-back transaction (microservices.io outbox). | Never. |
| 9 | Event bus | NATS JetStream now; Kafka/MSK alternative; SQS/SNS alternative for AWS-native simple queues | **Recommended / Alternative** | JetStream: at-least-once, consumer acks, 2m default dedup, lightweight. Kafka: partitioned log, replay, idempotent producer/transactions, EOS within Kafka only; heavier ops. SQS FIFO: 5-min dedup, per-group ordering, no replay. | Choose Kafka when replay/retention/stream processing or many external consumers are real; choose SQS/SNS when fully AWS-native and simple. |
| 10 | Exactly-once assumptions | Design for at-least-once + idempotency + fencing + effect ledger | **Recommended** | "You cannot have exactly-once delivery" (Brave New Geek); Kafka EOS is Kafka-to-Kafka; broker dedup windows are short. | Never assume end-to-end exactly-once. |
| 11 | Synchronous communication | REST/OpenAPI public + MCP; gRPC for worker/control; one console BFF (can live in `api`) | **Recommended** | Low-latency claim/start/complete needs sync gRPC with fencing; public API and MCP are already REST/HTTP. BFF avoids chatty console→many services. | Add separate BFF only when console/mobile/public clients diverge. |
| 12 | Service mesh now | App-level mTLS + signed internal tokens + NetworkPolicy | **Recommended** | OWASP: mTLS or token-based service auth; edge authz + service-level authz. Mesh adds sidecar/waypoint complexity before there are enough services to justify it. | >8–10 services, uniform mTLS/telemetry/policy requirement, or dedicated platform engineer. |
| 13 | Linkerd | **Alternative** (preferred mesh if one is needed) | Lightweight Rust micro-proxy, mTLS by default; vendor-run benchmark claims lower overhead than Istio ambient (flag bias). | When mesh is justified. |
| 14 | Istio ambient / sidecars | Ambient: **Alternative** (L7 policy/traffic management needs); sidecars now: **Avoid** | Ambient is GA and sidecarless; Istio's own blog notes sidecars are invasive and resource-hungry. Istio still has a steep learning curve. | Enterprise L7 policy, multi-cluster, or existing Istio expertise. |
| 15 | AWS App Mesh | **Avoid** | AWS lists App Mesh in full shutdown with end of support **2026-09-30**. | Never. |
| 16 | Deployment platform | EKS + Karpenter + HPA/KEDA + PDB + Argo CD/Rollouts + Terraform + ESO + Pod Identity/IRSA | **Recommended** | EKS best-practices guides; Pod Identity; multi-account strategy; Cadelora already targets EKS with PSS restricted + NetworkPolicy (ch. 81). | ECS/Fargate for simpler workloads, or managed PaaS for edge services, if ops load becomes the constraint. |
| 17 | Sandbox isolation | External `SandboxProvider` API or dedicated node pool/cluster with Kata/Firecracker/gVisor; no DB creds; egress deny + allowlist; short-lived tokens | **Recommended** | EKS: "the cluster is the only construct that provides a strong security boundary"; soft multi-tenancy is logical, not a security boundary. | Hard isolation per enterprise tenant via separate cluster/account (cell/silo). |
| 18 | Plain containers for untrusted tenant code on shared nodes | **Avoid** | A host compromise exposes all secrets/volumes on that node (EKS tenant-isolation guide); Cadelora's own ch. 81 blocks worker → RDS/Redis/IMDS at CNI. | Never for untrusted code. |
| 19 | Per-tenant cluster for all tenants | **Avoid** now; **Alternative** for regulated/enterprise | EKS hard multi-tenancy (cluster per tenant) is strong but expensive, slow to provision, and operationally unwieldy at many tenants. Use pool model first, silo/cell for enterprise. | Enterprise contract requires dedicated infrastructure/data residency. |
| 20 | Multi-tenant data isolation | `FORCE RLS` + non-`BYPASSRLS` request role + `SET LOCAL` per transaction + tenant-aware async + tenant-scoped cache keys + CI isolation tests | **Recommended** | PostgreSQL: superusers/`BYPASSRLS` always bypass RLS; owners bypass unless `FORCE`. OWASP multi-tenant cheat sheet: scope tenant context to the transaction; shared queue is not a tenant boundary. | Add per-tenant schema/DB/cluster for regulated tenants. |
| 21 | Identity | Keep auth/OAuth/MCP/PATs in `api` for now; consider managed IdP (WorkOS/Keycloak/etc.) or separate identity service when enterprise SSO/SCIM lands | **Recommended now / Alternative later** | Identity has a different compliance/security lifecycle and enterprise buyers demand SSO/SCIM; but splitting early creates token/org-id migration pain. | First enterprise SSO/SCIM requirement, or >1 product surface sharing identity. |
| 22 | Billing | Keep Stripe state machine in `api`/`scheduler` with `cadelora_billing` role; split later; publish entitlement snapshots; keep enforcement in core | **Recommended now / Alternative later** | Stripe webhooks + subscription state need their own dedup/outbox; entitlement checks at job admission must be local and fast. | Finance/audit isolation, multi-product billing, or PCI/contractual separation. |
| 23 | Notifications/webhooks | Extract a delivery worker consuming outbox/NATS events | **Recommended (early)** | I/O-bound, flaky external dependencies (email/SMTP/webhooks), easy to isolate, naturally async. | Extract in first 3–6 months. |
| 24 | Sandbox controller | Separate deployable owning provider registry/routing, TTL, cost estimates, runtime tokens | **Recommended (early)** | External provider calls, credentials isolation, independent scaling, long-running lifecycle; workers only receive scoped runtime tokens. | Extract in first 3–6 months if sandboxes are live/critical. |
| 25 | AI gateway | Separate stateless deployable (or strict module) for LLM provider routing/keys/egress/rate limits; tool execution stays in core with delegated identity | **Recommended** | Model/vendor churn, key isolation, egress policy, and cost accounting differ from the control plane; stateless horizontal scaling. | Extract when >1 provider or external LLM traffic is live. |
| 26 | Artifacts | Module in `api` now; split when streaming/large blobs/bandwidth or presigned-URL needs dominate | **Alternative** | Metadata belongs in Postgres; blobs in object storage. Splitting adds authz/share-link complexity. | Large-file streaming, CDN, multi-region blob routing. |
| 27 | Audit/evidence | Append-only module now; WORM/S3 Object Lock or separate service later | **Alternative** | Compliance evidence needs immutability and long retention; event-driven projection is easy later. | SOC 2/enterprise evidence requirements. |
| 28 | Portal/status | Read-only module/projection now; split only for external traffic isolation/white-label | **Alternative** | Low complexity, read-mostly; separate service adds little early. | External portal traffic or white-label enterprise. |
| 29 | Contract testing & schema evolution | Pact/consumer-driven contracts for sync APIs; `buf breaking` for protobuf; OpenAPI diff; versioned event envelope; expand/contract | **Recommended** | Pact: contract tests catch integration breakage; Confluent compatibility modes (BACKWARD/FORWARD/FULL/TRANSITIVE) show the discipline needed; Debezium/microservices.io outbox. | Add schema registry when >3 services or event count grows. |
| 30 | Observability | OpenTelemetry traces/metrics/logs from day one; W3C trace context across HTTP/gRPC/NATS; tenant/job/attempt/fence attributes (no PII/secrets) | **Recommended** | OTel is the vendor-neutral standard; distributed tracing is essential once >1 process; Cadelora already has otel-collector. | Tail sampling/backend choice as volume grows. |
| 31 | Migrations | Migration Job (`cadelora_migrator`), advisory lock, expand/contract, online dual-write/read-cutover/write-cutover/cleanup for large tables | **Recommended** | Stripe's 4-step online migration pattern; GitHub's "no big-bang migrations" practice. | Data-volume thresholds; online migration tooling. |
| 32 | Enterprise topology | Pool model now; cell/silo (dedicated DB/schema or cluster/account) only for enterprise/regulatory | **Alternative** | Temporal Cloud runs cells (own AWS account/VPC/EKS per cell) for blast-radius isolation; EKS hard multi-tenancy is strong but costly. | First enterprise data-residency/dedicated-infra contract. |

---

## 3. Cadelora baseline (what is being decomposed)

From the repo (not web):

- **Runtime binaries (ch. 20):**
  - `cmd/cadelora-api` — HTTP `:8090`, gRPC `:18090`, SSE, Auth/SSO, Stripe Checkout/Portal/Webhooks, `RunBudget`, worker control RPCs, `/status`, MCP/OAuth/AI tool registry; DB roles `cadelora_api`, `cadelora_billing`, `cadelora_audit_ro`.
  - `cmd/cadelora-scheduler` — delayed promotion, recurrence, batch cancel, lease reaper, Stripe reconciler, outbox NATS publisher; roles `cadelora_scheduler`, `cadelora_billing`; private VPC only.
  - `cmd/cadelora-worker` — pulls assignments over `WorkerService` gRPC, runs handlers, reports effect evidence; **no DB DSN, no Redis password, no Stripe key**.
  - `cmd/cadelora-admin` — forward-only migrations, `control_epoch` rotation, projection repair, GDPR erasure CLI; `cadelora_migrator` / `cadelora_api`.
- **Data/infra (ARCHITECTURE.md, ch. 81):** PostgreSQL 18 schema `tb` with `FORCE RLS`; Redis 7 for RunBudget/concurrency/session revocation; NATS JetStream for outbox email/quota/GDPR fan-out; MinIO/local + provider-neutral `ArtifactStore`; `SandboxProvider` registry (Archil, Modal, Fly, E2B, Kubernetes/custom); Stripe state machine; OTel collector; EKS with PSS `restricted`, default-deny `NetworkPolicy`, PDBs, HTTP+gRPC ALB, worker pods blocked at CNI from RDS/Redis/IMDS.
- **Architecture invariants (ARCHITECTURE.md):** zero worker DB credentials; pre-dispatch COGS enforcement; standalone bootability; one tool contract + AI edge isolation; provider-neutral artifact custody; effect ledger/fencing/DRR/RunBudget as product proof surfaces; multi-tenant isolation via `WithOrgTx` + `FORCE RLS`.

**Implication:** Cadelora is already a *modular monolith with process-level separation* and a deliberately designed trust boundary around workers. The research question is therefore not "monolith or microservices?" but **"which seams are worth cutting, in what order, and with which integration rules?"**

---

## 4. Decomposition: monolith vs microservices, bounded contexts, and transaction boundaries

### 4.1 What the architecture references actually say

- **Martin Fowler — MonolithFirst (2015):** "Almost all the successful microservice stories have started with a monolith that got too big and was broken up. Almost all the cases where I've heard of a system that was built as a microservice system from scratch, it has ended up in serious trouble." He also notes boundaries are the hardest part: "Any refactoring of functionality between services is much harder than it is in a monolith." **[V]** https://martinfowler.com/bliki/MonolithFirst.html
- **Martin Fowler — Microservice Premium (2015):** microservices introduce "automated deployment, monitoring, dealing with failure, eventual consistency, and other factors that a distributed system introduces"; his guideline: "don't even consider microservices unless you have a system that's too complex to manage as a monolith." **[V]** https://martinfowler.com/bliki/MicroservicePremium.html
- **AWS — Implementing Microservices on AWS (whitepaper, 2023):** covers API-driven, event-driven, and data-streaming patterns; explicitly warns: "Monolithic architecture or alternative approaches may be more appropriate in some cases. Deciding between microservices or monoliths should be made on a case-by-case basis, considering factors like scale, complexity, and specific use cases." **[V]** https://docs.aws.amazon.com/whitepapers/latest/microservices-on-aws/microservices-on-aws.html
- **AWS Prescriptive Guidance — Decomposing monoliths into microservices:** decomposition → integration → data persistence; "a monolith can remain a valid choice for applications that don't have clearly defined responsibilities within the boundaries of well-established domain knowledge." **[V]** https://docs.aws.amazon.com/prescriptive-guidance/latest/modernization-decomposing-monoliths/introduction.html
- **microservices.io — Database per service:** forces include loose coupling, independent develop/deploy/scale, and business transactions spanning services; the pattern is "a service must not access another service's database." **[V]** https://microservices.io/patterns/data/database-per-service.html
- **microservices.io — Shared database pattern:** shows the tension — shared DB gives ACID and joins, but couples schema, deploys, and teams. **[V]** https://microservices.io/patterns/data/shared-database.html
- **Google Cloud — Introduction to microservices:** highlights observability, idempotency ("an operation, even if executed multiple times, will produce the same outcome"), and event-driven architecture for loose coupling/fault isolation. **[V]** https://cloud.google.com/architecture/microservices-architecture-introduction
- **OWASP — Microservices Security Cheat Sheet:** edge-level authorization (gateway rejects unauthorized ingress; keep fine-grained authorization at the service), service-level authorization (each service enforces access to its own protected operations), external-entity identity propagation, and service-to-service auth via mutual TLS or token-based patterns. **[V]** https://cheatsheetseries.owasp.org/cheatsheets/Microservices_Security_Cheat_Sheet.html

### 4.2 Counter-evidence: when decomposition went badly or got reversed

| Company | What happened | Lesson for Cadelora |
|---|---|---|
| **Segment/Twilio (2018)** | Grew to "over 140 services," separate queues per destination; shared-library versions diverged; on-call paged on load spikes. Consolidated into one service + Centrifuge queue + monorepo. Trade-offs acknowledged: fault isolation harder, in-memory cache less effective. **[V]** https://www.twilio.com/en-us/blog/developers/best-practices/goodbye-microservices | Service count is not a virtue. Shared libraries and per-service scaling profiles created a tax that outweighed isolation. |
| **Amazon Prime Video VQA (2023)** | Serverless/distributed components hit a hard scaling limit at ~5% of expected load; moved components into one process on EC2/ECS, reporting ~90% cost reduction. Author cautioned case-by-case. **[V]** https://thenewstack.io/return-of-the-monolith-amazon-dumps-microservices-for-video-monitoring/ ; https://mjtsai.com/blog/2023/05/05/scaling-up-the-prime-video-audio-video-monitoring/ (original Prime Video Tech URL now redirects to a general Amazon page) | Per-step orchestration and cross-component data transfer can dominate cost/latency. Batch/streaming pipelines often benefit from co-location. |
| **Istio (2020)** | Consolidated Pilot, Galley, Citadel, sidecar injector into a single `istiod` binary; cited easier install/config/debug, shared caches, fewer components. **[V]** https://istio.io/latest/blog/2020/istiod/ | Even a company selling a mesh consolidated its own control plane. Decomposition should be justified by independent scaling/lifecycle, not aesthetics. |
| **Shopify (2019)** | Kept a modular monolith: reorganized into components ("each component would be structured as its own mini Rails app"), built tooling to detect cross-component boundary violations. **[V]** https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity | Strong module boundaries + automated boundary enforcement can deliver most of the benefit without distributed systems. Cadelora already has acyclic Go import rules (ch. 20) — enforce them in CI. |
| **GitHub (2023)** | GitHub.com is a Rails monolith (~2M LOC, 1,000+ engineers, up to 20 deploys/day in the 2023 post; a Dec 2023 post describes ~4.2M LOC across ~30k files); it also runs a hybrid monolith/services architecture with SERVICEOWNERS, service catalog, SLOs, and scorecards. **[V]** https://github.blog/engineering/architecture-optimization/building-github-with-ruby-and-rails/ ; https://github.blog/engineering/architecture-optimization/how-we-organize-and-get-things-done-with-serviceowners/ | A monolith can operate at extreme scale with ownership/catalog/SLO discipline. "Service" can be a unit of ownership inside a monolith, not only a deployment. |

### 4.3 Bounded contexts for Cadelora

Classify each context as **core** (differentiator, must be correct), **supporting** (needed but not differentiating), or **generic** (buy/adopt). This drives whether a context is worth a separate deployable.

| Bounded context | Type | Primary data | Transactional coupling | Recommendation |
|---|---|---|---|---|
| Dispatch & execution core: jobs, attempts, leases, fencing, DRR, RunBudget, effect ledger, usage events, schedules, batches, command receipts | **Core** | `cadelora.jobs`, `cadelora.job_payloads`, `cadelora.job_attempts`, `cadelora.effect_ledger`, `cadelora.usage_events`, `cadelora.tenant_dispatch_deficits`, `cadelora.command_receipts`, schedules/batches | **Must stay in one DB + one transaction boundary** | One module, one deployable writer (`api`), scheduler as separate process on same schema/roles. Never split. |
| Worker control & execution | **Core** | Worker sessions/instances (`cadelora.worker_instances`), assignment protocol | Sync gRPC to core; worker owns no DB | Already separate binary with zero DB DSN. Keep. |
| Identity & access: users, orgs, memberships, passkeys/MFA/SSO/SCIM, OAuth 2.1 AS, PATs, sessions | Supporting / generic | users/orgs/memberships/sessions/OAuth grants | Org/user IDs referenced everywhere; token issuance is security-critical | Keep in `api` now; adopt managed IdP or split when enterprise SSO/SCIM or multi-product identity arrives. |
| Billing & entitlements: Stripe checkout/portal/webhooks/tax/subscriptions/dunning, plans, entitlement snapshots, invoices | Supporting | `cadelora_billing` schema; Stripe IDs; entitlement/limit records | Stripe webhook + subscription state atomic locally; core admission reads a local entitlement snapshot | Keep in `api`/`scheduler` with `cadelora_billing` role now; split when finance/audit or multi-product billing requires. |
| Notifications & webhooks: email outbox, webhook delivery/retries/signing, dead-letter | Supporting | notification/webhook tables | Async only; already outbox-driven | Extract early as delivery worker consuming NATS; own schema. |
| Artifacts & storage: artifact metadata, blobs, SHA-256, retention, share links, provider routing | Supporting | `cadelora.artifacts`, `cadelora.artifact_blobs` + object store | Metadata + blob pointer; no cross-context transaction needed | Module now; split when streaming/large files/multi-region blob routing dominates. |
| Sandboxes: lifecycle, provider registry/routing, profiles, cost, TTL, runtime tokens, egress policy | **Core differentiator** (external I/O heavy) | `cadelora.sandboxes`, `cadelora.sandbox_providers`, `cadelora.sandbox_profiles`, `cadelora.sandbox_routing_rules` | Reservation/budget in core; provider side effects external; compensate on failure | Extract `sandbox-controller` early; use saga with core budget reservation + idempotent provider calls. |
| AI gateway & assistant: provider configs, model routing, prompt/tool loop, retrieval, token accounting, SSE, guardrails | Supporting / differentiator | `cadelora.ai_provider_configs`, `cadelora.assistant_*`, `cadelora.attempt_logs`, `cadelora.doc_chunks` | Stateless gateway; tool calls hit core API with delegated identity | Separate deployable (or strict module) early; no direct DB access from gateway to core tables. |
| Portal & share links: read-only tenant portal, field visibility, redaction | Supporting | `cadelora.portal_sessions`, `cadelora.share_links` | Read-only projection; async-safe | Module now; split only for external traffic isolation/white-label. |
| Audit & compliance evidence | Supporting | append-only audit events, evidence packs | Async projection; immutable | Module now; WORM/S3 Object Lock or service when compliance requires. |
| Status/health/analytics/read models | Supporting | projections, metrics | Read-only/async | Module/read replica; split only if scale demands. |

### 4.4 Transaction-boundary analysis: what must stay in one transaction

This is the most important table in this report. If two things must be consistent *at the same instant* to preserve an invariant, they belong in the same transaction and the same database.

| Transaction | Rows/state touched | Why it must be atomic | Failure if split across services |
|---|---|---|---|
| **Job admission** | idempotency receipt (`command_receipts`) + job + payload (inline/ref) + quota reservation + audit | Duplicate request must not create two jobs or double-charge; receipt and job must commit together | Double admission, lost idempotency, quota oversubscription |
| **Claim / dispatch** | DRR deficit update + concurrency slot (Redis + PG consistency protocol) + attempt row + monotonic `fencing_token` + lease expiry + `control_epoch` check | Fair ordering, single active attempt per job, and fencing monotonicity are one decision | Double dispatch / split brain / stale worker accepted; unfair ordering |
| **Start attempt** | attempt → running, `started_at`, session/fence check | Prevents a superseded worker from mutating state | Stale attempt overwrites state |
| **Complete / fail attempt** | attempt terminal state + effect ledger (`effect_key`, `effect_status`, evidence) + `usage_events` + quota slot release + outbox event | Billing, effect certainty, and quota release must agree | Lost usage, double release, effect ambiguity, wrong invoices |
| **Lease expiry / reaper** | attempt → retry/queued + fence bump + quota release + outbox event | A new attempt must never coexist with an old fence | Two workers executing the same attempt |
| **Schedule/batch materialization** | schedule/batch state + generated jobs + command receipt + audit | Replay/idempotency of recurrence and fan-out | Duplicate or missing scheduled jobs |
| **Stripe webhook** | webhook event dedup + subscription/entitlement state + outbox event (within `cadelora_billing`) | Stripe retries and out-of-order events must converge | Double billing state changes, entitlement drift |
| **GDPR erasure** | per-context local deletes/redactions + verification records | Cannot be one distributed transaction; must be an orchestrated saga with per-service local transactions and verification | Partial erasure / compliance failure |

**Rules of thumb [I]:**

1. If the invariant is about *certainty, money, fairness, or single-execution* (fencing, effect ledger, RunBudget, usage/billing, DRR), keep it in one transaction and one database.
2. If the invariant tolerates eventual consistency and has a compensating action (email send, webhook delivery, analytics, provider VM creation, search index), use outbox + async + idempotent consumer.
3. Never use 2PC/distributed transactions. microservices.io Saga exists precisely because "2PC is not an option"; it defines a saga as a sequence of local transactions with compensating transactions, coordinated by choreography or orchestration. **[V]** https://microservices.io/patterns/data/saga.html
4. A cross-service workflow that touches money or quota (e.g., sandbox start) should be an **orchestrated saga** with explicit states (`reserve → create → active → release/compensate`) and idempotent steps, not a chain of fire-and-forget events.

### 4.5 Recommended deployable units (now vs later)

| Deployable unit | Build now? | Owns (data) | Talks to | Pros | Cons / risks | Extraction trigger |
|---|---|---|---|---|---|---|
| `cadelora-api` (core control plane + public REST/MCP/OAuth + Stripe webhooks + tool registry) | **Yes** (exists) | `tb` core schema; `cadelora_billing`; `cadelora_audit_ro` read | PG, Redis, NATS, Stripe, storage/sandbox providers | Single ACID writer; simplest correctness story; reuses one tool registry | Large deploy surface and blast radius; module discipline must be enforced in CI | Split modules only when triggers below fire |
| `cadelora-scheduler` | **Yes** (exists) | Same `tb` schema via `cadelora_scheduler` role | PG, NATS, Stripe | Isolates timers/reaper/reconciler; independent scaling; leader election/advisory lock | Schema coupling with `api`; both must respect migration order | Keep as process, not separate service with separate DB |
| `cadelora-worker` | **Yes** (exists) | None (zero DB DSN) | `api` gRPC; declared handler targets | Strong credential isolation; horizontal scale; language-agnostic handlers | gRPC protocol/versioning; worker session lifecycle | Keep; consider per-pool worker deployments |
| `cadelora-admin` | **Yes** (exists) | Migrations/ops | PG (`cadelora_migrator`), Kubernetes Job | No long-running privileges; auditable ops | Must be gated in CI/CD | Keep as job/CLI |
| `notifications` (email/webhook delivery) | **Next** | own schema (deliveries, attempts, DLQ) | NATS consumer; SMTP/SES/Postmark; tenant webhook endpoints | Isolates flaky external I/O and retry storms; independent scaling; easy to reason about | At-least-once delivery; need signing/retry/DLQ and tenant-scoped idempotency | Extract in 3–6 months; low risk, high operational payoff |
| `sandbox-controller` | **Next** (if sandboxes live) | own schema (sandbox state mirror, provider ops) + provider registry | Provider APIs (Archil/Modal/Fly/E2B/K8s), core API for budget/reserve, NATS events | Credential isolation (provider secrets only here); TTL/cost/health logic isolated; independent scaling | Distributed saga with budget reservation; provider API failure/compensation; double-start idempotency | Extract when sandboxes are on the critical path or provider count >1 |
| `ai-gateway` | **Next** (if external LLMs live) | provider configs (or read via core API), usage counters | LLM providers; core internal API (tools); console SSE | Key isolation, egress control, rate-limit/failover, model churn isolated; stateless scale | Extra network hop/latency; must propagate user/org/scope identity and not bypass tool authz | Extract when >1 provider, external egress policy, or token-cost accounting needed |
| `identity` (or managed IdP) | **Later** | users/orgs/memberships/sessions/OAuth grants | `api` via signed tokens/internal API; IdP protocols | Enterprise SSO/SCIM, compliance, independent security lifecycle | Token/org-id migration pain; two sources of identity during transition; latency | First enterprise SSO/SCIM requirement or second product surface |
| `billing` | **Later** | `cadelora_billing` schema, Stripe IDs, entitlements, invoices | Stripe; NATS; core via entitlement snapshot API | Finance/audit isolation; independent Stripe webhook scaling; clear ownership | Entitlement consistency; must not put a remote call in job admission hot path | Finance/audit separation, multi-product billing, or Stripe webhook volume |
| `artifacts` | **Later** | artifact metadata + blobs | S3-compatible stores; core authz; NATS | Streaming/large-file isolation; bandwidth scaling; multi-region blob routing | Share-link/authz complexity; metadata consistency | Large-file streaming, CDN, multi-region routing |
| `audit` / evidence | **Later** | append-only audit + WORM export | NATS events; S3 Object Lock | Immutability, retention, compliance evidence | Event schema stability; duplicate handling | SOC 2/enterprise evidence requirements |
| `portal` / `status` | **Later** | read-only projections/share links | core read API/read replica | External traffic isolation; white-label | More services for little early gain | External portal traffic or white-label enterprise |

**Do-not-split list (keep together):** jobs, job payloads, attempts, leases, fencing tokens, DRR deficits, `RunBudget` admission/enforcement, effect ledger, `usage_events`, command receipts, schedules/batches, control epoch. Also do not split `scheduler` from the core database; it is a *process* separation, not a *data* separation.

### 4.6 Build sequence

**Phase 0 — Harden the monolith seams (0–90 days).** No new services.
- Enforce Go import rules/package boundaries already defined in ch. 20 via CI (`go list`, `depguard`/custom linter); add architecture tests that fail if `internal/domain` imports transport/DB, or if `internal/worker` imports store.
- Introduce schema-per-module *logically*: name schemas (`cadelora_core`, `cadelora_billing`, `cadelora_audit`, `cadelora_ai`, `cadelora_artifacts`) or, at minimum, document table ownership and add per-module DB roles/grants. Ensure no cross-module writes.
- Standardize the outbox → NATS relay + consumer framework: event envelope (`event_id`, `type`, `version`, `occurred_at`, `org_id`, `correlation_id`, `causation_id`, `producer`), `processed_messages` idempotency table, DLQ, retry policy, OTel trace propagation.
- Add contract tests: `buf breaking` for protobuf; OpenAPI diff; Pact for the few sync service boundaries that already exist (worker protocol is gRPC/protobuf; console uses REST).
- Add RLS isolation test suite (per-role, per-tenant, pool reuse) and a "no BYPASSRLS in request path" assertion.
- Define internal service-auth spec: mTLS (or signed short-lived JWT over TLS) with `org_id`, `sub`, `aud`, `scope`, `exp`; no trusting raw headers.
- OTel traces/metrics/logs wired with trace context into NATS headers and effect ledger/outbox rows.

**Phase 1 — Extract the edge services (3–6 months).**
- `notifications` delivery worker (outbox/NATS consumer; email + webhooks; signing, retries, DLQ).
- `sandbox-controller` (if sandboxes are live): provider registry/routing, TTL/reaper, cost estimates, runtime token minting, egress policy; core keeps budget reservation and `cadelora.sandboxes` authority (or a clean ownership split with a local projection).
- `ai-gateway` (if external LLM traffic is live): provider keys, routing/failover, rate limits, token accounting; tool execution calls core API with delegated token.

**Phase 2 — Extract only if earned (6–12 months).**
- `billing` (Stripe state machine) if finance/audit/multi-product demands; publish entitlement snapshots to core via outbox; admission reads local projection.
- `artifacts` if large-file streaming/CDN/multi-region.
- `identity` if enterprise SSO/SCIM or managed IdP adoption; otherwise use managed IdP as the identity source and keep authorization/tenant mapping in core.

**Phase 3 — Enterprise topology (12+ months).**
- Cell/silo option for regulated customers (dedicated schema/DB or dedicated cluster/account per cell).
- WORM audit/evidence service; Linkerd if service count/telemetry justifies; Kafka/MSK only if replay/stream processing/connector needs are concrete.

**Gate before any extraction [I]:** do not split until at least two of these are true: (a) independent scaling need (CPU/memory/IO profile differs by >~5x), (b) independent failure/security domain (untrusted input, external provider keys, compliance), (c) independent team ownership/cadence, (d) independent release cadence blocked by others, (e) language/runtime need. And the team must already have tracing, contract tests, on-call, and a rollback plan.

---

## 5. Data ownership, consistency, and events

### 5.1 Data ownership options compared

| Option | How it works | Pros | Cons | Verdict for Cadelora |
|---|---|---|---|---|
| **Shared DB, shared schema, multiple services write** | Several services read/write the same tables | ACID, joins, simple | Schema changes break multiple services; no independent deploy; ownership ambiguous; microservices.io "Shared database" coupling | **Avoid** |
| **Single Postgres cluster, schema-per-module, one writer per schema, roles + FORCE RLS** | `api` owns core/billing/ai/etc. schemas; scheduler has its own role; no cross-schema writes; module APIs or events for cross-module reads | Preserves ACID where needed; clean extraction seam; one backup/HA/observability story; RLS consistent | Still one failure domain; module boundaries need CI enforcement; cross-module queries become API calls | **Recommended now** |
| **Database-per-service** | Each service owns its DB; sync APIs or events only | Independent scaling/deploy/storage choice; hard isolation | No joins; sagas; N× backups/RLS/observability; higher ops cost; data duplication | **Alternative later**, only for earned contexts |
| **Silo/cell per tenant** | Dedicated DB/schema or cluster/account per tenant/cell | Strongest isolation; data residency; blast-radius containment | Cost, provisioning time, operational complexity; EKS hard multi-tenancy is expensive/unwieldy at many tenants | **Alternative for enterprise/regulatory** |

**AWS SaaS Lens framing:** the **silo** model gives tenants dedicated resources (e.g., separate database); the **pool** model shares resources; the **bridge** model mixes. AWS notes silo still relies on shared identity/onboarding/operations to be SaaS, not a managed service. **[V]** https://docs.aws.amazon.com/wellarchitected/latest/saas-lens/silo-pool-and-bridge-models.html

**Cadelora recommendation [I]:** stay pool-based with logical isolation (schema + RLS + per-tenant KMS where needed), offer silo/cell as an enterprise option later. Do not let per-tenant silos become the default architecture.

### 5.2 Multi-tenant RLS across services: rules that survive contact with production

Verified PostgreSQL behavior **[V]** https://www.postgresql.org/docs/current/ddl-rowsecurity.html:
- When RLS is enabled, all normal access must be allowed by a policy; no policy = default deny.
- **Superusers and roles with `BYPASSRLS` always bypass RLS.**
- **Table owners normally bypass RLS** unless `ALTER TABLE ... FORCE ROW LEVEL SECURITY` is set.
- Policies can be per-command and per-role; permissive policies combine with `OR`, restrictive with `AND`.

Verified OWASP Multi-Tenant Security guidance **[V]** https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html:
- **Do not use an RLS-bypassing role for tenant-scoped request paths.** `FORCE RLS` does not constrain superusers/`BYPASSRLS`; connect request paths with a least-privileged role and check `pg_roles.rolsuper` / `rolbypassrls`.
- **Scope tenant context to the transaction.** `SET` persists for the session and can leak to the next request when a pool reuses a session; use `SET LOCAL` or `set_config('app.current_tenant', tenant_id, true)` inside the transaction. (PostgreSQL documents `set_config(setting_name, new_value, is_local boolean)` — `true` makes it transaction-local. **[V]** https://www.postgresql.org/docs/current/functions-admin.html)
- **A shared queue/topic is not a tenant-isolation boundary.** Derive tenant context from the authenticated producer, bind it to the message through trusted routing/metadata/integrity-protected payload; at the consumer, authenticate the producer/broker path, re-establish tenant context, and authorize the operation and target resource. Re-check time-sensitive membership/permissions for delayed execution.
- **Cache and session isolation:** include tenant ID in every cache key whose value/authorization varies by tenant; authorize before reading protected cached values.
- Test tenant isolation explicitly (and backup/restore paths).

Supabase is a real-world proof that Postgres + RLS + JWT-based auth can be the primary tenant boundary at product scale: its architecture is Postgres at the core with GoTrue (auth/JWT), PostgREST, Realtime, Storage API, Edge Functions, Supavisor pooler, and Envoy gateway. **[V]** https://supabase.com/docs/guides/getting-started/architecture — but it also shows the operational cost of running many cooperating services, which is why Cadelora should not copy the service count.

**Cadelora-specific RLS rules [I]:**
- Request roles (`cadelora_api`, `cadelora_scheduler`, `cadelora_billing`, future service roles) remain `NOBYPASSRLS`; `cadelora_migrator` is DDL-only; `cadelora_audit_ro` is `SELECT`-only; break-glass is separate, audited, and time-boxed.
- Every transaction begins with tenant context: `SELECT set_config('app.current_org', $1, true)` / `SET LOCAL app.org_id = ...`; policies use `current_setting('app.current_org', true)` and fail closed when missing.
- Never accept `org_id`/`tenant_id` from request bodies as authority; derive from session/token and clamp scopes by role ceiling.
- Composite indexes should lead with `org_id` (or `tenant_id`) on hot tables; test RLS query plans at expected data volume.
- If a module moves to its own DB, it gets its own RLS policies and its own least-privilege role; cross-service reads go through an API/projection, never a shared role. Tenant context crosses service boundaries in a signed token (mTLS + JWT claims: `org_id`, `sub`, `scope`, `aud`, `exp`) — not a raw header.
- Tenant-scoped Redis keys (`org:{id}:...`); no global keys for tenant data; revocation/grant caches include org + epoch.
- NATS message envelope carries `org_id` and producer identity; consumers re-establish tenant context and re-authorize; delayed jobs re-check membership/plan at execution time where relevant (OWASP guidance).
- Add a CI job that attempts cross-tenant reads/writes with each role and fails on any leak; include pool-reuse tests (session `SET` leak regression).

### 5.3 Transactional outbox, sagas, idempotency

**Outbox (verified):** microservices.io describes storing the message in the database as part of the transaction that updates business entities; a separate message relay publishes to the broker. Benefits: no 2PC; messages sent iff the transaction commits; ordering preserved. Drawbacks: "potentially error prone since the developer might forget to publish the message/event"; relay must handle duplicates (consumers idempotent). **[V]** https://microservices.io/patterns/data/transactional-outbox.html

- Cadelora already has an outbox publisher loop in `cadelora-scheduler` (ch. 20). Keep the outbox table as the source of truth for publish; the relay should mark rows published only after broker ack, with retry/backoff and a lag metric.
- **Debezium Outbox Event Router** is the Kafka-CDC variant: it reads an outbox table via CDC and routes events by aggregate type. Only relevant if Cadelora adopts Kafka; it does not remove the need for idempotent consumers. **[V]** https://debezium.io/documentation/reference/stable/transformations/outbox-event-router.html
- Ordering: outbox rows for the same aggregate/job should be published in order (sequence/created_at); JetStream subject-per-aggregate or message-group ordering where needed; consumers must tolerate duplicates and (where relevant) out-of-order across aggregates.

**Idempotent consumer (verified):** record processed message IDs in a `PROCESSED_MESSAGES` table (PK on subscriber+message ID) inside the same DB transaction as the business effect; on duplicate insert, roll back/ignore. Alternatively store the ID on business entities. **[V]** https://microservices.io/patterns/communication-style/idempotent-consumer.html

**Sagas (verified):** a saga is a sequence of local transactions coordinated by choreography (events trigger next local transaction) or orchestration (an orchestrator tells participants what to do); failures are undone with compensating transactions. 2PC is explicitly not an option. **[V]** https://microservices.io/patterns/data/saga.html

**Cadelora sagas [I]:**
- *Tenant provisioning:* create org/tenant → create Stripe customer/subscription → seed defaults → send welcome email. Orchestrated; idempotent steps; compensation for partial provisioning (mark org suspended/incomplete, retry).
- *Sandbox start:* reserve budget/quota in core → create provider sandbox (idempotency key per request) → record provider ID + runtime token → mark active; on failure/timeout, compensate (stop provider resource if created, release reservation); reaper reconciles orphans. This is the canonical reason to keep budget enforcement in core and provider side effects in `sandbox-controller`.
- *GDPR erasure:* orchestrator fans out erasure commands per context (core, artifacts, sandboxes, audit, AI/assistant), each performs a local transaction and returns a signed verification; orchestrator retries and records evidence. Cannot be atomic; must be verifiable.
- *Stripe dunning/subscription changes:* local billing transaction + outbox; entitlement snapshot propagated to core; admission uses last-known-good snapshot with grace/deny rules.

**Exactly-once vs at-least-once (verified):**
- Brave New Geek: "There is no such thing as exactly-once delivery"; practical approach is at-least-once with idempotent messages or deduplication. **[V]** https://bravenewgeek.com/you-cannot-have-exactly-once-delivery/
- Kafka: producer idempotence since 0.11.0.0; transactional producer/consumer enables exactly-once when consuming from and producing to Kafka topics; "exactly-once delivery for other destination systems generally requires cooperation with such systems." **[V]** https://kafka.apache.org/39/design/design/
- SQS FIFO: no duplicate introduction if retried within the **5-minute** deduplication interval; content-based dedup uses SHA-256 of body (not attributes). **[V]** https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/FIFO-queues-exactly-once-processing.html
- NATS JetStream: at-least-once delivery; consumer acks advance cursor; unacked messages redeliver. Streams default to a **2m0s** duplicate window. **[V]** https://docs.nats.io/nats-concepts/jetstream ; https://docs.nats.io/nats-concepts/jetstream/streams

**Conclusion [I]:** Cadelora's design — at-least-once transport + idempotency receipts + monotonic fencing tokens + effect ledger — is the correct end-to-end answer. Do not weaken it to rely on broker dedup windows.

### 5.4 Event bus choice: NATS JetStream vs Kafka/MSK vs SQS/SNS

| Option | Delivery / ordering / dedup | Retention / replay | Ops & ecosystem | Cost shape | Fit for Cadelora |
|---|---|---|---|---|---|
| **NATS JetStream** | At-least-once; explicit acks; redelivery; per-consumer cursor; default duplicate window **2m**; ordering by subject/stream | Streams with limits/interest/work-queue retention; replay from sequence/time; not a long-term warehouse | Single Go binary/cluster; lightweight client; CNCF graduated; already in stack; fewer connectors than Kafka | Self-hosted infra + ops; lower footprint | **Recommended now** for outbox/domain events, notifications, audit fan-out, quota alerts |
| **Kafka / MSK** | Partitioned log; ordering per partition; idempotent producer + transactions; EOS within Kafka | Long retention, replay, log compaction; strong ecosystem (Connect, Streams, Flink) | Highest operational complexity (brokers, partitions, rebalances, schema registry); MSK managed reduces but doesn't remove | Broker/storage/throughput; MSK has cluster-hour + storage/throughput pricing | **Alternative** when replay/stream processing/many consumers/analytics are concrete needs |
| **SQS / SNS** | Standard: at-least-once; FIFO: per-message-group ordering + **5-min** dedup; no replay | No replay (SQS); SNS fan-out; DLQs | Fully managed, simple; AWS-specific APIs/lock-in | Per-request + payload charges | **Alternative** for AWS-native simple queues or specific integrations; not a global event bus by itself |
| **Postgres outbox only (no broker)** | Polling/`SKIP LOCKED`; simple; at-least-once | Same DB retention; no fan-out | Simplest early; couples consumers to DB; polling load | Marginal | Acceptable for local/standalone; Cadelora already has NATS, so use NATS for fan-out |

**Recommendation [I]:** keep NATS JetStream as the event backbone, fed by the transactional outbox. Keep the event envelope versioned and consumer-idempotent. Do not use NATS as the authoritative job store (Postgres remains authoritative). Add Kafka/MSK only against explicit triggers: need for replay beyond operational retention, stream processing/analytics, many external consumers, or connector ecosystem. Use SQS/SNS only for specific AWS-native edges if they simplify operations.

### 5.5 Schema evolution and contract testing

- **Consumer-driven contract testing (Pact):** contract tests assert inter-application messages conform to a shared understanding documented in a contract; Pact is code-first for HTTP and message integrations. **[V]** https://docs.pact.io/
- **Schema compatibility (Confluent reference):** `BACKWARD` (new consumers read old+new data), `FORWARD` (old consumers read new data), `FULL`, plus `_TRANSITIVE` variants. This is the discipline to apply to Cadelora's event schemas even without a registry. **[V]** https://docs.confluent.io/platform/current/schema-registry/fundamentals/schema-evolution.html
- **Cadelora practices [I]:**
  - Event envelope versioned per event type (`v1`, `v2`); additive changes only; never rename/reuse protobuf field numbers (`buf breaking` in CI); never change semantics silently.
  - Expand/contract for DB columns; deploy readers before writers for breaking changes; dual-write/backfill/cutover for large migrations (see §7.5).
  - Contract tests in CI: `buf breaking` for gRPC/protobuf; OpenAPI diff for REST; Pact for consumer/provider pairs (console↔api, ai-gateway↔core, notifications↔webhook consumers, SDKs↔public API).
  - Versioned APIs: `/api/v1`, MCP tool schemas versioned; deprecation policy; feature flags to decouple deploy from release.
  - Event registry when >3 services or event count >~30: JSON Schema/Protobuf descriptors in repo + CI compatibility check; later Confluent Schema Registry only if Kafka is adopted.

---

## 6. Communication

### 6.1 Sync vs async decision matrix (Cadelora flows)

| Flow | Style | Why |
|---|---|---|
| Worker claim / start / heartbeat / complete attempt | **Sync gRPC** (`WorkerService`) | Low latency; fencing token verified on every transition; worker has no DB |
| Job admission, cancel, replay, batch/schedule creation | **Sync REST/gRPC** + idempotency receipt | Caller needs a definite result/receipt; transaction includes receipt + job |
| RunBudget admission | **In-process** in `api` (Redis atomic + PG transaction) | Cannot add a remote service hop to the admission hot path; enforcement must be local to the transaction |
| Stripe webhook | **Sync HTTP ingress** → local `cadelora_billing` tx + outbox | Stripe retries; verify signature, dedup event ID, commit state+outbox |
| Email/webhook delivery, audit fan-out, quota/dunning alerts, GDPR erasure | **Async** (outbox → NATS → consumers) | Tolerates eventual consistency; isolates flaky external I/O; retries/DLQ |
| Sandbox create/exec/pause/stop | **Sync control API** to `sandbox-controller` (or async job + watch) + provider calls | Caller needs state/cost preview; provider calls are external and compensated |
| AI gateway → core tools | **Sync internal HTTP/gRPC** with delegated user/org token | Tool execution must run under core authz/`WithOrgTx`/RLS; gateway never gets DB access |
| Console → API | **Sync REST/SSE** via one BFF (can be `api`) | Avoid chatty browser→many services; aggregate dashboard/read models server-side |
| Provider health/cost reconciliation | **Async scheduled** (scheduler/reconciler) | Periodic, idempotent, retryable |

### 6.2 API gateway, BFF, and service discovery

- **API gateway pattern:** microservices.io describes an API gateway as the single entry point that routes requests to services and can handle auth, rate limiting, and protocol translation. **[V]** https://microservices.io/patterns/apigateway.html
- **BFF (Backend for Frontend):** Azure Architecture Center describes client-specific BFF services sitting between the frontend and backend services, tailored to each interface (web/mobile) for pagination/bandwidth/aggregation; sharing one BFF across different clients can complicate requirements. **[V]** https://learn.microsoft.com/en-us/azure/architecture/patterns/backends-for-frontends
- **Cadelora [I]:** edge = ALB + ingress (TLS, WAF/rate limiting, OAuth/JWT/PAT validation at the edge per OWASP); fine-grained authz stays in the service. Keep **one console BFF** (initially inside `api`) until a mobile/partner client needs a different shape. Public API and MCP are separate "clients" of the core but reuse the same application layer/tool registry.
- **Service discovery:** Kubernetes Services + CoreDNS (ClusterIP/headless) is enough; no Consul/Eureka. Worker protocol uses the `api` Service (gRPC `:18090`). External providers are resolved through the provider registry, not service discovery.

### 6.3 Service mesh vs application-level mTLS

Verified:
- **OWASP:** service-to-service authentication patterns are **mutual TLS** or **token-based**; propagate external-entity identity; enforce service-level authorization. **[V]** https://cheatsheetseries.owasp.org/cheatsheets/Microservices_Security_Cheat_Sheet.html
- **Istio ambient:** sidecarless data plane (ztunnel per node + optional waypoint proxy for L7); ambient mode is GA; Istio's sidecar model is described by Istio itself as invasive (pod restarts on inject/upgrade), resource-underutilized (per-pod worst-case reservations), and potentially traffic-breaking for non-conformant HTTP. **[V]** https://istio.io/latest/blog/2022/introducing-ambient-mesh/
- **Linkerd benchmark (vendor-run, flag bias):** a Linkerd Ambassador's 2025 benchmark claims sidecar Linkerd outperforms Istio sidecars and Istio ambient at higher RPS in a GKE test; results are explicitly relative to environment. Treat as directional, not neutral. **[V]** https://linkerd.io/2025/04/24/linkerd-vs-ambient-mesh-2025-benchmarks/
- **AWS App Mesh:** listed under "Services in Full Shutdown" with end of support **September 30, 2026**. **[V]** https://docs.aws.amazon.com/general/latest/gr/full_shutdown_services.html

**Recommendation [I]:**
- Now: app-level mTLS (Go `crypto/tls`, cert rotation via cert-manager/SPIFFE/IRSA-issued certs) OR signed short-lived JWT service tokens over TLS; plus NetworkPolicy default-deny; plus audience-scoped tokens and OTel context propagation. Keep it boring and testable.
- When service count >~8–10 or uniform mTLS/telemetry/policy is required: adopt **Linkerd** (lighter operational footprint) if basic mTLS/telemetry/retries are enough; choose **Istio ambient** if L7 authorization policy, traffic shifting, multi-cluster, or an existing Istio platform team exists.
- Never choose AWS App Mesh.
- Do not deploy a mesh to compensate for missing service boundaries or missing authorization logic; a mesh does not fix a bad `org_id` check.

### 6.4 Retries, timeouts, circuit breakers, bulkheads

Verified:
- **AWS Builders' Library (timeouts/retries/backoff with jitter):** timeouts should be chosen from downstream latency percentiles (e.g., accept a small false-timeout rate at p99.9); retries can amplify load if all clients retry at once — use jitter; side-effecting calls need idempotency because a timeout doesn't mean the effect didn't happen; prefer well-tested client timeouts; retries need budgets/token buckets. **[V]** https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/
- **Azure Circuit Breaker pattern:** closed → open → half-open; prevents calls likely to fail; combine with Retry pattern; per-dependency isolation. **[V]** https://learn.microsoft.com/en-us/azure/architecture/patterns/circuit-breaker
- **Stripe idempotency:** client-generated idempotency keys (≤255 chars, no sensitive data), saved response replay for retries; for API v1 Stripe removes keys after at least 24 hours and errors if the same key is reused with different parameters. **[V]** https://docs.stripe.com/api/idempotent_requests (canonical: https://docs.stripe.com/api/idempotent_requests) ; https://stripe.com/blog/idempotency

**Cadelora rules [I]:**
- Every outbound call has a deadline (propagate gRPC context/HTTP timeout); no unbounded waits. Tune per dependency using observed p99.9.
- Retry only idempotent/retry-safe operations; exponential backoff + full jitter; cap retries and total retry budget; do not retry at every layer of a call chain (retry amplification).
- Circuit breaker + bulkhead per external provider (Stripe, each sandbox provider, each LLM provider) and per tenant tier; fail fast with clear errors; graceful degradation (e.g., sandbox provider fallback per routing rules; LLM provider failover).
- Idempotency keys on all public mutations + command receipts; provider calls carry idempotency keys where supported; effect ledger records `effect_key` and evidence so ambiguous outcomes can be resolved (`ResolveUnknownEffect`).
- Admission control/load shedding: `RunBudget` already enforces caps; add priority classes (interactive > batch) and queue-depth-based backpressure so retry storms cannot take down the control plane.

### 6.5 Distributed tracing and observability

- **OpenTelemetry** provides a vendor-neutral SDK/collector for traces, metrics, and logs; context propagation (W3C Trace Context) lets a trace cross process boundaries. **[V]** https://opentelemetry.io/docs/concepts/
- **Cadelora instrumentation [I]:**
  - OTel SDK in Go for HTTP/gRPC/pgx/Redis/NATS clients; collector already exists.
  - Propagate `traceparent`/`tracestate` in HTTP/gRPC metadata and in NATS message headers; outbox rows store `trace_id`/`correlation_id` so async consumers continue the trace.
  - Span attributes: `org_id`, `job_id`, `attempt_id`, `fencing_token`, `pool_id`, `provider`, `queue`, `event_type`; never secrets, tokens, payload bodies, or PII.
  - Metrics: RED (rate/errors/duration) per service and dependency; queue depth, outbox lag, relay publish failures, consumer DLQ, lease expiry rate, quota deny rate, provider error/latency, sandbox start p95, Stripe webhook lag.
  - Tail sampling at the collector; keep 100% of errors and slow traces; correlate logs with `trace_id`.
  - SLOs per service and per tenant tier; alert on symptoms (error budget burn, outbox lag, queue age) not just CPU.

---

## 7. Deployment: AWS / EKS topology for Cadelora

### 7.1 Verified platform guidance

- **Amazon EKS Best Practices Guide** publishes guides for Security, Reliability, Scalability, Networking, Cluster Autoscaling (Karpenter, cluster-autoscaler, EKS Auto Mode), Cluster Upgrades, Cost Optimization, Hybrid, AI/ML. **[V]** https://docs.aws.amazon.com/eks/latest/best-practices/introduction.html
- **EKS security:** shared responsibility — AWS secures the control plane; customers own IAM, pod security, runtime, network; Fargate shifts more host/runtime responsibility to AWS. **[V]** https://docs.aws.amazon.com/eks/latest/best-practices/security.html
- **EKS reliability:** control plane runs across 3 AZs; data plane options include EKS Auto Mode, managed node groups, self-managed, Fargate; reliability topics split into Applications, Control Plane, Data Plane. **[V]** https://docs.aws.amazon.com/eks/latest/best-practices/reliability.html
- **EKS Pod Identity:** provides credentials via EKS Auth API + an agent pod on each node; integrates with the AWS SDK credential provider chain; can coexist with existing credential sources during migration. **[V]** https://docs.aws.amazon.com/eks/latest/userguide/pod-id-how-it-works.html
- **EKS multi-account strategy:** AWS recommends multiple accounts + AWS Organizations for quota isolation, simpler IAM, and resource isolation/blast-radius limits. **[V]** https://docs.aws.amazon.com/eks/latest/best-practices/multi-account-strategy.html
- **EKS tenant isolation:** "Kubernetes is a single tenant orchestrator"; namespaces/RBAC/quotas/network policies provide soft multi-tenancy; **"the cluster is the only construct that provides a strong security boundary"** because host access can retrieve secrets/configmaps/volumes and impersonate kubelet. Hard multi-tenancy = separate clusters per tenant, strong but costly/slow/unwieldy at many tenants. **[V]** https://docs.aws.amazon.com/eks/latest/best-practices/tenant-isolation.html
- **Kubernetes multi-tenancy docs:** control-plane vs data-plane isolation concerns. **[V]** https://kubernetes.io/docs/concepts/security/multi-tenancy/
- **Karpenter:** node provisioning/consolidation based on pod constraints (instance types, zones, capacity, affinity). **[V]** https://karpenter.sh/docs/
- **Argo CD:** declarative GitOps continuous delivery for Kubernetes. **[V]** https://argo-cd.readthedocs.io/en/stable/
- **Argo Rollouts:** progressive delivery (canary/blue-green) with traffic percentage steps and analysis. **[V]** https://argo-rollouts.readthedocs.io/en/stable/
- **External Secrets Operator:** syncs external secret stores into Kubernetes Secrets. **[V]** https://external-secrets.io/latest/
- **EKS pricing:** **$0.10 per cluster per hour** on standard Kubernetes version support; **$0.60 per cluster per hour** for versions in extended support (after 14 months without upgrade; inclusive of the $0.10). **[V]** https://aws.amazon.com/eks/pricing/

### 7.2 Recommended EKS topology

**Accounts/regions [I]:**
- Separate AWS accounts for dev/staging/prod (multi-account strategy). Region(s) chosen for data residency; EU/US pool cells later for enterprise.
- Single production cluster initially: `cadelora-prod`. A **separate cluster** for untrusted/sandbox workloads is strongly preferred; at minimum a dedicated node pool with taints + stronger runtime isolation.

**Namespaces:**
- `cadelora-system` (ingress/controllers, cert-manager, ESO, observability agents)
- `cadelora-control` (`cadelora-api`, `cadelora-scheduler`, `notifications`, `ai-gateway`, `sandbox-controller` as they are extracted)
- `cadelora-workers` (`cadelora-worker` pools; no DB/Redis network access)
- `cadelora-sandboxes` (only if running in-cluster sandboxes; dedicated nodes; no control-plane credentials)
- `cadelora-observability` (collector, Prometheus/Grafana or external managed backend)
- PSS `restricted` enforced on all app namespaces; RBAC least privilege; ResourceQuota/LimitRange per namespace; no automounted SA tokens unless required.

**Node pools (Karpenter NodePools) [I]:**

| Pool | Workloads | Instance strategy | Taints/labels | Network |
|---|---|---|---|---|
| `system` | CoreDNS, ingress, controllers, ESO | small on-demand, spread AZs | dedicated=system | normal |
| `control` | api, scheduler, notifications, ai-gateway, sandbox-controller | on-demand + some spot, spread 3 AZs | dedicated=control | egress to RDS/Redis/NATS/Stripe/providers; ingress from ALB |
| `workers` | cadelora-worker | spot/on-demand mix; scale on queue depth | taint `dedicated=workers`; label `pool-isolation=workers` | egress only to api gRPC + declared handler targets; **deny** RDS/Redis/IMDS |
| `sandboxes` | in-cluster sandbox workloads (if any) | isolated, no host mounts, Kata/Firecracker/gVisor | taint `dedicated=sandboxes` | deny-by-default, allowlist egress; no control-plane network |
| `gpu` (optional) | GPU sandboxes | dedicated | taint | same as sandboxes |

**Network [I]:**
- Default-deny `NetworkPolicy` in every namespace; explicit allow rules (api→RDS/Redis/NATS; worker→api; notifications→NATS + SMTP/webhook egress; sandbox-controller→provider endpoints).
- Block pod access to IMDS (`169.254.169.254`) via NetworkPolicy/node config; use EKS Pod Identity for AWS API access. Set `http_put_response_hop_limit` / IMDSv2 appropriately.
- Private subnets for nodes and data stores; VPC endpoints for S3, ECR, STS, KMS, CloudWatch/OTel if used; egress through NAT gateway or egress proxy for provider APIs; allowlist external destinations for sandboxes.
- ALB ingress with HTTP + gRPC listeners, WAF, TLS termination; gRPC readiness on `:18090`; 90s drain (ch. 81).

**Scaling/reliability [I]:**
- HPA on CPU/RPS + KEDA on custom metrics (queue depth/backlog, outbox lag, NATS consumer pending) for workers/scheduler/notifications.
- Karpenter consolidation; PDB `minAvailable` for api/scheduler; topology spread across 3 AZs; priority classes (interactive API > batch workers > best-effort); resource requests/limits; graceful shutdown (preStop sleep + terminationGracePeriodSeconds 90s).
- PodDisruptionBudgets and readiness/liveness probes; separate liveness (process) from readiness (dependency/`OperationsService.Ready`).
- Multi-AZ RDS PostgreSQL 18 with PITR; ElastiCache Redis with automatic failover; NATS JetStream 3-node cluster with file storage and replication ≥3 for production streams (JetStream docs warn replicas=1 is risky in production). **[V NATS docs; I topology]**
- Backups/DR drills; WAL PITR restore gate already in repo (D04-G13/G14).

**GitOps/CI-CD [I]:**
- Terraform for AWS infra (VPC, EKS, RDS, ElastiCache, S3, KMS, IAM, ECR, Route53); remote state with locking; plan/apply gates.
- Argo CD app-of-apps per env; Argo Rollouts canary/blue-green for `api`/`scheduler` with analysis on error rate/latency; automated rollback.
- Image build/sign (cosign) + admission policy (Kyverno/OPA Gatekeeper) enforcing non-root/restricted/no `latest`; SBOM.
- External Secrets Operator syncing AWS Secrets Manager/KMS into Kubernetes Secrets; prefer EKS Pod Identity over static keys; no secrets in env files/ConfigMaps.
- Migrations: Argo CD pre-sync Job or Kubernetes Job running `cadelora-admin migrate up` with `cadelora_migrator`; advisory lock; forward-only; schema_migrations checksum verification; rollback via expand/contract (never down-migrations in prod).

### 7.3 Sandbox isolation

- Untrusted customer code must not run as plain containers on shared nodes. EKS docs are explicit that the cluster is the only strong security boundary and soft multi-tenancy is logical; host access exposes all node secrets/volumes. **[V]** https://docs.aws.amazon.com/eks/latest/best-practices/tenant-isolation.html
- Options: **external providers** (Archil, Modal, Fly Machines, E2B) via `SandboxProvider`, or **in-cluster** with a stronger sandbox runtime (Kata Containers/gVisor/Firecracker microVMs) on dedicated nodes/cluster. Cadelora's provider-neutral registry is the right abstraction.
- Cadelora invariants to preserve (repo): sandboxes mount only their own org/tenant volume; secrets brokered outside the guest; egress deny-by-default + allowlist; short-lived scoped runtime tokens; no DB credentials; provider secrets only in `api`/`admin` (or `sandbox-controller` after extraction) via vault/KMS; GDPR erasure verifies deletion across providers; cost/budget enforcement before billable compute.
- Hard isolation for enterprise: dedicated cluster/account per tenant/cell (silo) or dedicated provider account/project; document data residency and egress paths.

### 7.4 Migrations and schema evolution in production

- **Stripe's online migration pattern (verified):** 4 steps — (1) dual-write to old and new tables; (2) change all read paths to the new table; (3) change all write paths to only the new table; (4) remove old data/model. Stripe did this for hundreds of millions of Subscription objects without downtime. **[V]** https://stripe.com/blog/online-migrations
- **GitHub (verified):** weekly Rails upgrades, "no big-bang migrations"; small continuous changes reduce incompatibility risk. **[V]** https://github.blog/engineering/architecture-optimization/building-github-with-ruby-and-rails/
- **Cadelora rules [I]:** expand/contract; additive columns/events first; backfill in batches with throttling and progress metrics; dual-write/read-shadow/cutover for large changes; deploy readers before writers; destructive changes in a later release; migrations run as Jobs with `cadelora_migrator`, never at app startup; test on RLS-enabled tables with realistic tenant distribution; use `lock_timeout`/statement timeouts; keep `schema_migrations` checksums (already in repo).

### 7.5 Cost notes and pricing caveats

- Verified anchor: **EKS $0.10/cluster-hour** (standard support), **$0.60/cluster-hour** (extended support after 14 months) — plus worker nodes, RDS, ElastiCache, NATS, storage, observability, data transfer. **[V]** https://aws.amazon.com/eks/pricing/
- Not verified in this pass (verify before budgeting): MSK/SQS/SNS unit prices, Synadia/NATS managed pricing, Buoyant/Linkerd enterprise pricing, Istio support pricing. These are managed-service/commercial options; the open-source self-hosted path (NATS, Linkerd, Istio, Karpenter, Argo) has no license fee but has real engineering/operating cost.
- The dominant early cost of microservices is **engineering and operational overhead**, not cloud list price: more repos/pipelines/on-call/alerts/contracts, plus per-service observability and mesh overhead (Segment's experience). **[I, grounded in Segment/Fowler]**
- NATS vs Kafka vs SQS: NATS self-hosted avoids per-request broker charges and is already in the stack; Kafka/MSK adds cluster-hour + storage/throughput cost and ops; SQS is pay-per-request with no replay. Model queue depth, message volume, retention, and cross-AZ traffic before choosing. **[I]**

---

## 8. Real company examples and failure modes

### 8.1 Temporal — control plane vs cell-based data plane, built on durable execution

- **Server architecture (verified):** four independently scalable services — Frontend gateway (rate limiting, routing, authz), History (mutable state, queues, timers; sharded), Matching (task queues/dispatch), Worker Service (internal background workflows). Example production split: 5 Frontend, 15 History, 17 Matching, 3 Worker services. Services find each other via a membership protocol (Ringpop). Small deployments can run all four in one process. **[V]** https://docs.temporal.io/temporal-service/temporal-server
- **Cloud architecture (verified):** Temporal Cloud chose multi-tenancy over single-tenant clusters, split control plane (provisioning namespaces, config) from data plane, and used a **cell-based architecture**: each cell is self-contained with its own AWS account, VPC, EKS cluster, databases, Elasticsearch, load balancers, private connectivity. Cells isolate blast radius; Temporal reports 14 AWS regions plus GCP support (as of Jan 2025). The control plane itself is implemented with Temporal workflows (namespace provisioning: select cell → create DB records/roles → provision mTLS certs → configure ingress). **[V]** https://temporal.io/blog/building-durable-cloud-control-systems-with-temporal
- **Multi-tenant patterns (verified):** Temporal recommends starting with a **single Task Queue with Fairness keys/weights** (probabilistic fairness, adjustable without redeploy); stronger isolation via per-tenant Task Queues or per-tenant Workers when needed. **[V]** https://docs.temporal.io/best-practices/multi-tenant-patterns
- **Security model (verified):** multi-tenant service; namespaces logically segregated; no data processing/storage across regional boundaries; PrivateLink/PSC/Private Link; mTLS for workers; access roles/scopes. **[V]** https://docs.temporal.io/evaluate/cloud/security

**Lessons for Cadelora [I]:**
- Separate **control plane** (provisioning, billing, config) from **data plane** (job execution) conceptually and in code; Cadelora already has this split in modules.
- Fairness is a first-class multi-tenant feature (DRR is a strength; don't outsource it to a broker).
- Cell-based isolation is the right enterprise evolution, not the day-one topology. Temporal's "start with fairness, escalate to dedicated queues only when needed" mirrors Cadelora's "pool first, silo later".
- Durable execution for provisioning/reconciliation workflows is valuable; Cadelora can implement this with Postgres state machines + scheduler now, and only consider Temporal-like engines if workflow complexity explodes.

### 8.2 Trigger.dev — split webapp/worker, and a Postgres-queue failure story

- **Self-hosting architecture (verified):** self-hosted Trigger.dev is containers split into **Webapp** (dashboard + Postgres + Redis + related services, e.g., ClickHouse for logs, MinIO object storage) and **Worker** (supervisor + runners executing task code), scalable independently. Cloud-only features include warm starts, autoscaling, checkpoints. v3 is EOL; 4.5.0 is the last version supporting v3 tasks. **[V]** https://trigger.dev/docs/self-hosting/overview ; https://trigger.dev/docs/self-hosting/docker
- **Run Engine 2.0 / v4 (verified):** complete rewrite of the run engine (queueing/state/orchestration, not task code); warm starts keep a machine running for a follow-up run (sub-1s starts vs ~2s cold); multi-region workers; self-hosted workers; "waitpoints" primitive. **[V]** https://trigger.dev/launchweek/0/run-engine-2-alpha ; https://trigger.dev/blog/v4-beta-launch
- **May 10, 2024 incident (verified):** a huge backlog of queued v2 events; the v2 concurrency-limiter slowed processing, which increased load on the underlying v2 queue (Graphile worker on Postgres), creating a "vicious cycle"; v3's queue was on Redis and fine, but v3 run data lived in Postgres and couldn't be read because of v2 DB load; scheduled tasks also used Graphile. Remediation included refunds and architectural changes. **[V]** https://trigger.dev/blog/incident-report-may-10-2024

**Lessons for Cadelora [I]:**
- Separate the **queue/control metadata** from **large run data/logs** (Trigger.dev uses Redis for queue, Postgres for run data, ClickHouse for logs; Hatchet moved large payloads out of hot Postgres). Cadelora's 64 KiB inline threshold + MinIO/object storage is already the right instinct — extend it to logs/large results.
- A concurrency limiter and a queue sharing the same Postgres instance can create feedback loops under backlog. Isolate queue/outbox load, add backpressure, and load-test backlog scenarios; never let the limiter's fallback become a retry storm.
- Two parts (control/webapp vs worker/supervisor) is a proven, manageable split for an execution platform; Cadelora's `api`/`worker` split matches it.

### 8.3 Hatchet — Postgres-first queue, gRPC workers, fair queueing, payload offloading

- **Architecture (verified):** three main pieces — **API server** (HTTP surface + UI), **Engine** (schedules/dispatches, enforces dependencies/policies, records durable state transitions, cron), **Workers** (your processes; connect over **bidirectional gRPC** for low-latency dispatch/status). PostgreSQL is the source of truth; "in many deployments that's enough—no separate broker required," with RabbitMQ optional for higher-throughput self-hosted setups. **[V]** https://docs.hatchet.run/v1/architecture-and-guarantees
- **Fair multi-tenant queueing (verified):** implemented deterministic round-robin fair queueing in Postgres so one tenant's 10,000 files don't starve another's single page; built on Postgres-backed queue mechanics. **[V]** https://hatchet.run/blog/multi-tenant-queues
- **Supertoast tables (2026, verified):** migrated large `jsonb` payloads out of Postgres toast tables into "supertoast" tables to prevent large payloads from blowing up Postgres instances. **[V]** https://hatchet.run/blog/supertoast-tables

**Lessons for Cadelora [I]:**
- Postgres-first is viable and aligns with Cadelora's authoritative `tb` schema; keep RabbitMQ/Kafka out until throughput demands.
- Workers-over-gRPC + engine/API separation is exactly Cadelora's worker model; good validation.
- Fairness in the database (DRR deficits) is a differentiator, not a reinvention.
- Payload offloading is mandatory at scale; Cadelora's inline threshold + object store should be treated as a hard invariant and extended to attempt logs/results.

### 8.4 Inngest — queue fairness is the hard part; queue storage can become a ceiling

- **Durable execution model (verified):** functions are code with `step.run`/`step.sleep` etc.; each step is enqueued and attempted until successful; the engine handles state/retries. **[V]** https://www.inngest.com/docs/learn/how-functions-are-executed ; https://www.inngest.com/blog/how-durable-workflow-engines-work
- **Queue/fairness (verified):** Inngest describes the queue as the internal system deciding which job runs next, for which account, on which executor, enforcing fairness across tenants; multiple queue shards split by billing tier (free/self-serve/enterprise) plus internal shards. Their fairness write-up covers challenges: fairness, multi-tenancy, contention, concurrency, read/write load, infrastructure, observability. **[V]** https://www.inngest.com/blog/building-the-inngest-queue-pt-i-fairness-multi-tenancy ; https://www.inngest.com/blog/the-queue-is-the-easy-part
- **Migration to FoundationDB (Aug 2026, verified):** migrated queue off Valkey (Redis) because in-memory storage hit a memory ceiling and durability was limited by replication/persistence; when a Valkey cluster runs out of memory, the whole cluster goes down, not just the offending tenant; a queue that loses track of a run is a data-loss event. Chose FoundationDB (distributed, ACID KV). **[V]** https://www.inngest.com/blog/migration-to-foundationdb-part-1

**Lessons for Cadelora [I]:**
- Fairness/noisy-neighbor isolation is the real hard problem in multi-tenant queues — Cadelora's DRR + RunBudget is on the right track; keep fairness policy in the authoritative DB, not in the broker.
- Memory-bound queues (Redis/Valkey) are a scaling and durability risk; Redis should remain for atomic counters/revocation, while Postgres remains the durable queue/state store. Do not drift into "Redis is the queue."
- Billing-tier sharding (separate queue shards) is a pragmatic enterprise isolation tool later; not needed day one.
- Queue migrations are major projects (Inngest's series) — choose the durable substrate deliberately and keep it boring.

### 8.5 Stripe — services + a centralized ledger; online migrations

- **Ledger (verified):** Stripe segments the platform into services/databases/APIs/gRPC interfaces, but built **Ledger** as an immutable, auditable system of record for money movement; it encodes producer state machines as logical fund flows, sees ~5 billion events/day, 99.99% of dollar volume fully ingested/verified within four days, and Stripe's API maintained >99.999% availability over the cited Black Friday period. **[V]** https://stripe.dev/blog/ledger-stripe-system-for-tracking-and-validating-money-movement
- **Online migrations (verified):** 4-step dual-write pattern (see §7.4) for hundreds of millions of Subscription objects without downtime. **[V]** https://stripe.com/blog/online-migrations
- **Idempotency (verified):** idempotency keys + saved responses; API v1 removes keys after ≥24h; same key with different params errors. **[V]** https://docs.stripe.com/api/idempotent_requests

**Lessons for Cadelora [I]:**
- Even a heavily service-oriented company keeps a **strongly consistent, auditable ledger** at the center. Cadelora's effect ledger is analogous: keep it central, immutable/append-only, and authoritative; don't shard it across services.
- Idempotency keys are a product feature (client-visible), not just an internal detail; Cadelora's `command_receipts` + MCP dry-run/confirmation flow is aligned.
- Online migrations via dual-write/read-cutover/write-cutover are the template for splitting a module into a service later: dual-write to old/new store, cut reads, cut writes, remove old.

### 8.6 GitHub — hybrid monolith/services with ownership as the unit

- **Verified:** GitHub.com is a Rails monolith (~2M LOC in Apr 2023, 1,000+ engineers, up to 20 deploys/day; Dec 2023 post: ~4.2M LOC across ~30k files), with a hybrid monolith/services architecture. SERVICEOWNERS adds a service layer between code and teams, with a service catalog, SLOs, scorecards, and dependency mapping. **[V]** https://github.blog/engineering/architecture-optimization/building-github-with-ruby-and-rails/ ; https://github.blog/engineering/architecture-optimization/how-we-organize-and-get-things-done-with-serviceowners/

**Lessons for Cadelora [I]:**
- Define services as ownership + SLO units even inside the monolith; a catalog of Cadelora modules (core, billing, identity, artifacts, AI, sandboxes, notifications) with owners and SLOs will make later extraction mechanical.
- Keep upgrades/migrations incremental ("no big-bang migrations").

### 8.7 Supabase — Postgres core + composable services, self-host parity

- **Verified architecture:** each Supabase project consists of Postgres (core), Studio, GoTrue (auth/JWT, integrates with RLS), PostgREST (REST/GraphQL), Realtime (Elixir WebSocket), Storage API (S3-compatible, metadata in Postgres), Deno Edge Functions, postgres-meta, Supavisor (multi-tenant connection pooler), Envoy (API gateway). Product principles: everything works in isolation (litmus: "can a user run this product with nothing but a Postgres database?"), everything integrated via APIs/webhooks, extensible. **[V]** https://supabase.com/docs/guides/getting-started/architecture
- **Self-hosting:** Docker Compose stack for self-hosted deployment; cloud offering compatible with self-hosted. **[V]** https://supabase.com/docs/guides/self-hosting/docker

**Lessons for Cadelora [I]:**
- Postgres + RLS as the tenant boundary is proven at product scale; keep Postgres authoritative.
- "Everything works in isolation" is a good test for modules: can the core run standalone (Cadelora already requires standalone boot with zero cross-day dependencies)? Preserve that property as services are extracted.
- Supabase's many-service self-host stack is a warning: each additional service is another container, upgrade path, secret, and failure mode. Extract only when the value is clear.

### 8.8 Neon — decoupled compute and storage

- **Verified:** Neon (now "Lakebase Postgres") splits Postgres into an ephemeral compute layer (RAM/local NVMe, no durable state) and a durable storage layer (quorum-replicated WAL, on-demand page materialization via pageservers/safekeepers, long-term history in object storage); object storage is kept off the query critical path. **[V]** https://neon.com/docs/introduction/architecture-overview

**Lessons for Cadelora [I]:**
- Separate **stateless compute** (api, workers, gateways) from **stateful authority** (Postgres, object storage, Redis counters). Cadelora's design already does this; keep stateful components few and well-understood.
- When evaluating managed Postgres/queue options later, "where does durability live and is object storage on the critical path?" is the right question.

### 8.9 Fly.io — gossip/CRDT for global state, no consensus where not needed

- **Verified:** Fly.io's Corrosion is a Rust program that propagates a SQLite database via a SWIM-based gossip protocol over QUIC, using `cr-sqlite` CRDT tables with last-write-wins logical timestamps; it has no locking, no central servers, and no distributed consensus, exploiting the orchestration model where workers own their state and updates rarely conflict. **[V]** https://fly.io/blog/corrosion/

**Lessons for Cadelora [I]:**
- Choose the coordination model per problem: Cadelora's job/fencing/quota core needs strong consistency (Postgres + Redis atomic), while status/cache/edge metadata can be eventually consistent. Don't introduce CRDT/gossip complexity into billing/jobs.
- Avoid "consensus for everything" and avoid "eventual consistency for money/fencing".

### 8.10 Render / Railway — platform engineering realities

- **Render (verified):** uses Kubernetes behind the scenes; adopted Knative to get scale-to-zero for web services (Kubernetes lacked native scale-to-zero); public traffic flows through Render's load-balancing layer; the blog describes scaling Knative to 100k+ web apps. **[V]** https://render.com/blog/knative
- **Railway (verified):** infrastructure engineering describes bare-metal transition, overlay networks with WireGuard + BPF, and a custom control plane. **[V]** https://blog.railway.com/p/team-spotlight-infrastructure-engineering

**Lessons for Cadelora [I]:**
- PaaS vendors invest heavily in custom control planes; Cadelora should not build a general-purpose PaaS. Use EKS primitives and managed AWS services; spend custom engineering on the job/effect/fairness core.
- Scale-to-zero and warm pools matter for sandbox cost; Cadelora's sandbox provider abstraction can use providers that already solve this (Modal/Fly/E2B) instead of building it in-cluster early.

### 8.11 Summary table

| Company | Architecture stance | Lesson for Cadelora |
|---|---|---|
| Temporal | 4 server services + cell-based multi-tenant cloud; control plane built on durable workflows | Control/data plane split; cells later; fairness keys first |
| Trigger.dev | Webapp + worker split; Redis queue, Postgres run data, ClickHouse logs; Graphile/Postgres incident | Isolate queue/limiter from run data; offload large payloads/logs; test backlog |
| Hatchet | API + engine + gRPC workers; Postgres source of truth; fair Postgres queueing; supertoast payload offload | Postgres-first is valid; keep fairness in core; offload large payloads |
| Inngest | Dedicated fair queue; migrated Valkey → FoundationDB due to memory/durability ceiling | Redis is not a durable queue; fairness is the hard multi-tenant problem |
| Stripe | Many services + central immutable Ledger; online dual-write migrations | Keep the effect ledger central/authoritative; online migration pattern |
| GitHub | Rails monolith + hybrid services; SERVICEOWNERS catalog/SLOs | Ownership/catalog inside monolith; incremental migrations |
| Supabase | Postgres + composable services (GoTrue/PostgREST/Realtime/Storage/etc.), self-host parity | Postgres+RLS is proven; many services = operational cost |
| Neon | Compute/storage separation with WAL/pageservers/object storage off critical path | Keep stateful authority few; separate stateless compute |
| Fly.io | Gossip/CRDT (Corrosion) for global worker state; no consensus | Match coordination model to problem; strong consistency for core |
| Segment | 140+ services → 1 service + monorepo | Service sprawl tax; shared libraries/queues couple services |
| Prime Video | Serverless microservices → monolith (~90% cost cut) | Case-by-case; co-location can win for pipelines |
| Istio | Consolidated control plane into istiod | Don't decompose for its own sake |
| Render/Railway | Heavy platform engineering (Knative, bare metal, custom control plane) | Don't build a PaaS; use managed primitives |

---

## 9. Decision criteria (how to choose)

Weighted criteria for Cadelora's stage (early SaaS, enterprise-ready, AWS/EKS likely). Scores are **[I]** judgment on a 1–5 scale (5 = best fit), grounded in the verified research above.

| Criterion | Weight | (A) Modular monolith + edge services | (B) Full microservices now | (C) Shared-DB services (each service writes its tables in one DB) | (D) Serverless functions per action |
|---|---|---|---|---|---|
| Transactional integrity / fencing / effect certainty | 25% | **5** — one ACID core | 2 — distributed sagas on hot path | 3 — same DB but coupling; 2PC not available | 1 — worst for fencing/ledger |
| Multi-tenant isolation & compliance | 15% | **4** — RLS + roles + audit; silo later | 4 — per-service DB/RLS, but more surfaces to misconfigure | 3 — RLS shared, cross-service access risk | 2 — many IAM/data boundaries |
| Operational simplicity / team size fit | 20% | **5** | 1 — huge ops load for early team | 3 — fewer DBs, but schema coupling | 2 — distributed observability + cold starts |
| Independent scaling & failure isolation | 10% | 3 — process-level split for api/scheduler/worker; edge services later | **5** | 3 | 4 |
| Deploy velocity / iteration speed | 10% | **5** — one deploy for core changes | 2 — cross-service coordination | 4 | 3 |
| Cost (infra + engineering) | 10% | **5** — minimal infra; engineering focused | 2 — per-service overhead + mesh + on-call | 4 | 2 — per-invocation/egress hidden costs |
| Lock-in / exit cost | 5% | **4** — Postgres + Go + NATS, provider adapters | 4 — standard protocols, but Temporal/mesh lock-in risk | 3 — schema coupling makes extraction harder | 1 — cloud-function lock-in |
| Enterprise readiness path | 5% | **4** — can add silo/cells, SSO, audit | 5 — natural per-service isolation, if operated well | 3 | 3 |
| **Weighted score** | | **4.55** | **2.65** | **3.20** | **2.05** |

**Interpretation:** (A) wins decisively for Cadelora's stage. (C) is a trap: it looks simpler than (B) but keeps schema coupling while giving up the transaction benefits of a true monolith; it is only acceptable as a *transition* state (schema-per-module with one writer). (B) becomes viable only when org size, independent scaling, and compliance force it, and when a platform team can operate it.

---

## 10. Risks, lock-in, and exit/migration notes

### 10.1 Risks

| Risk | What it looks like | Mitigation |
|---|---|---|
| **Distributed monolith** | Many services sharing one DB/schema or making chatty sync calls in chains | Schema-per-module, one writer, no cross-schema writes; async by default for side effects; contract tests |
| **RLS misconfiguration** | App connects as table owner or `BYPASSRLS` role; session `SET` leaks across pooled connections; missing policy defaults deny but a permissive policy leaks | Non-`BYPASSRLS` roles; `SET LOCAL`/`set_config(...,true)`; CI cross-tenant tests; pool-reuse tests; audit `pg_roles`; RLS coverage checks on new tables |
| **Outbox relay lag/failure** | Events not published; UI/webhooks stale; consumers starved | Relay metrics/alerts, idempotent publish, retention/cleanup, DLQ, outbox table monitoring; scheduler HA/leader election |
| **Broker dedup window illusion** | Duplicate effects after 2m (NATS) / 5m (SQS) | Consumer `processed_messages` table + effect ledger; never rely on broker dedup |
| **Queue/limiter feedback loop** | Backlog + concurrency limiter + shared Postgres cause DB meltdown (Trigger.dev) | Isolate queue/outbox load, backpressure, load-test backlog, separate run data/log storage |
| **Redis as system of record** | In-memory eviction/loss takes down queue/state (Inngest/Valkey) | Postgres authoritative; Redis only for atomic counters/cache/revocation with TTL/durability plan |
| **Kubernetes tenant boundary confusion** | Untrusted workloads on shared nodes; assumed namespace isolation | Dedicated sandbox pool/cluster; Kata/Firecracker/gVisor or external providers; egress deny; no DB creds |
| **Mesh complexity before services** | Sidecars/waypoints, mTLS debugging, resource overhead, upgrade churn | App-level mTLS + NetworkPolicy now; adopt Linkerd/Istio only with triggers and platform ownership |
| **Event schema drift** | Renamed fields, silent semantic changes, consumers break | Versioned envelope, additive-only, `buf breaking`, contract tests, expand/contract, schema registry later |
| **Stripe/provider lock-in** | Billing logic hard-wired to Stripe webhook shapes; sandbox provider logic hard-wired | Keep provider adapters (`ArtifactStore`, `SandboxProvider`, billing adapter), store canonical internal state, outbox events; provider-neutral contracts |
| **Observability gaps** | Can't trace a job across api→worker→provider; noisy alerts | OTel end-to-end, trace context in NATS/outbox, RED metrics, SLOs, tail sampling, tenant/job attributes |
| **Migration outage** | Long locks, destructive changes, app-startup migrations | Migration Job + advisory lock, expand/contract, dual-write/read-cutover for big changes, `lock_timeout`, test on RLS tables |
| **Operational toil** | On-call pages for many small services; pipeline sprawl | Keep deployables few; SLOs; runbooks; use managed services; measure platform cost |

### 10.2 Lock-in assessment

| Component | Lock-in level | Why | Exit path |
|---|---|---|---|
| PostgreSQL (`tb` schema, RLS) | Low | Open source, standard SQL; Cadelora's schema is its own | Dump/restore; schema-per-module eases DB-per-service extraction; avoid vendor-only extensions |
| Redis (RunBudget counters/revocation) | Low–Medium | Standard Redis; atomic scripts are portable | Keep counters rebuildable from Postgres usage events; avoid storing sole copy of anything in Redis |
| NATS JetStream | Low–Medium | CNCF graduated, self-hosted, Go client; JetStream semantics (dedup window, streams) are NATS-specific | Outbox table is source of truth; can replay to Kafka/SQS via relay; abstract publisher/consumer interfaces |
| Kafka/MSK (if adopted) | Medium | Ops/tooling/connectors; protocol is open | Keep event envelope portable; avoid Kafka-only features unless needed; dual-publish during migration |
| EKS/Kubernetes/AWS | Medium | Managed control plane, IAM, ALB, Pod Identity, S3, RDS, ElastiCache | Standard containers + Helm/Kustomize; Terraform modules; avoid AWS-only APIs in app code; provider adapters |
| Service mesh (Linkerd/Istio) | Low–Medium | Mesh CRDs/policies are vendor-specific | Keep mTLS/authz at app level as fallback; mesh is additive |
| Stripe | Medium–High (product/business) | Subscription/tax/portal/webhook semantics | Billing adapter + canonical internal billing state + outbox; webhook event dedup; data export |
| Sandbox providers | Low (by design) | Provider-neutral `SandboxProvider` registry | Multi-provider routing already designed; keep provider state mirror + reconciliation; per-provider secrets isolated |
| AI/LLM providers | Low–Medium | API shapes differ; prompts/tools tied to model behavior | AI gateway abstraction, model-agnostic tool registry, evals; keep prompts/versions in repo |
| Temporal (if ever adopted) | High (code-level) | Workflow code + event history semantics | Don't adopt unless workflow complexity clearly exceeds Postgres state machines; keep workflows small/portable |
| GitHub Actions/CI | Low | Standard pipelines | Keep build/test scripts in repo/Makefile; portable containers |

### 10.3 Migration / exit playbook (for any future split)

1. **Define ownership first:** which module/schema/tables move, which role owns them, which events/APIs cross the boundary; write the contract before code.
2. **Strangler pattern:** put a facade in front of the old module; route new features to the new service; keep old paths working (microservices.io Strangler Fig). **[V]** https://microservices.io/patterns/refactoring/strangler-application.html
3. **Dual-write + backfill + verify:** follow Stripe's 4 steps: dual-write old/new, backfill with checksums, switch reads, switch writes, remove old. **[V]** https://stripe.com/blog/online-migrations
4. **Events first:** publish versioned events from the monolith via outbox; build the new service as a consumer/projection; verify parity (shadow reads/dual-run comparisons).
5. **Contract tests + canary:** Pact/buf/OpenAPI contracts in CI; Argo Rollouts canary with automated analysis; feature flag cutover; instant rollback by routing flag.
6. **Data exit:** per-module export (CSV/JSONL/Parquet) + schema docs; tenant-scoped export for GDPR; test restore into a fresh DB with RLS enabled.
7. **Tenant migration for silo/cell:** per-tenant logical replication/pg_dump/restore or provider-native migration; freeze window or dual-write; verify row counts/checksums; switch routing; retain rollback path for N days.
8. **Decommission:** remove old tables/roles/consumers only after a retention window and a final reconciliation; keep audit trail of the migration.

---

## 11. Anti-patterns to avoid (checklist)

1. **Microservice-per-bounded-context on day one** (Fowler's MonolithFirst; Segment/Prime Video evidence).
2. **Splitting fencing/effect ledger/RunBudget/DRR/usage** across services or databases.
3. **Shared writable tables across services** or shared DB roles; no cross-schema writes.
4. **2PC/distributed transactions**; sagas only where eventual consistency + compensation is genuinely acceptable.
5. **Dual writes** (DB + broker without outbox); publishing inside a transaction before commit; outbox relay that marks published before broker ack.
6. **Assuming exactly-once**; relying on broker dedup windows (NATS 2m, SQS 5m) instead of idempotent consumers + effect ledger.
7. **Using Redis/NATS/Kafka as the authoritative job store**; Postgres remains authoritative.
8. **Session-level tenant `SET` with pooled connections**; `BYPASSRLS`/superuser request paths; RLS without CI isolation tests.
9. **Untrusted code in plain containers on shared nodes**; workers with DB DSNs; secrets in sandbox env/files; open egress.
10. **Service mesh before services**; Istio sidecars at small scale; AWS App Mesh (EOS 2026-09-30).
11. **Kubernetes namespaces treated as a strong tenant boundary**; per-tenant cluster for every tenant.
12. **Chatty sync call chains** in admission/claim paths; retries without jitter/timeouts/budgets; no circuit breakers on external providers.
13. **Unversioned events**, renaming protobuf fields, no contract tests, no expand/contract migrations.
14. **Migrations at app startup** or destructive migrations in the same release.
15. **One giant shared library / monorepo without ownership** (Segment's version divergence); use module boundaries, service catalog, and import rules.
16. **Building a general-purpose PaaS** (Render/Railway-level control planes) instead of focusing on Cadelora's job/effect/fairness core.

---

## 12. Final recommendation for Cadelora's stage

### 12.1 The decision

**Stay a modular monolith control plane through the next ~12 months; extract only three edge services; do not adopt a service mesh or Kafka yet.**

Target state at ~12 months:

```
Ingress (ALB + WAF/TLS) 
  ├─ cadelora-api (Go, core: jobs/attempts/fencing/DRR/RunBudget/effect ledger/usage,
  │                 REST + MCP + OAuth + Stripe webhook + tool registry + console BFF)
  ├─ cadelora-scheduler (Go, same tb schema via cadelora_scheduler role: timers/reaper/reconciler/outbox relay)
  ├─ notifications (delivery worker: email/webhooks; own schema; NATS consumer)
  ├─ sandbox-controller (provider registry/routing/TTL/cost/runtime tokens; own schema)
  ├─ ai-gateway (LLM provider routing/keys/egress/rate limits; stateless; delegated tool calls to core)
  └─ cadelora-worker (zero DB DSN; gRPC to api; dedicated node pool)
Infra: PostgreSQL 18 (schema-per-module, FORCE RLS, roles) · Redis 7 (RunBudget/revocation) ·
       NATS JetStream (outbox/domain events) · S3/MinIO + provider-neutral ArtifactStore ·
       EKS (PSS restricted, default-deny NetworkPolicy, Karpenter, Argo CD/Rollouts, Terraform,
       ESO + EKS Pod Identity, OTel)
```

Explicitly **not** in the 12-month target: per-service databases for every context, service mesh, Kafka/MSK, Temporal, per-tenant clusters, separate identity/billing/artifacts/audit services (unless a trigger fires).

### 12.2 30/60/90-day plan

**Days 0–30 — guardrails**
- CI-enforce Go module boundaries/import rules (ch. 20) and add a service/module catalog with owners/SLOs (GitHub SERVICEOWNERS lesson).
- Standardize outbox event envelope + `processed_messages` + DLQ; add outbox lag and consumer lag metrics/alerts.
- Add RLS isolation test suite (roles, cross-tenant, pool reuse, `SET LOCAL`), and assert request roles are non-`BYPASSRLS`.
- Add `buf breaking`, OpenAPI diff, and Pact contracts for the first boundaries; wire OTel trace propagation through NATS headers/outbox rows.
- Document internal service-auth spec (mTLS or signed short-lived JWT: `org_id`, `sub`, `aud`, `scope`, `exp`).

**Days 31–60 — first extraction design + operational readiness**
- Design `notifications` service (schema, events consumed, retry/signing/DLQ, tenant-scoped idempotency); build behind a feature flag while still running in `api`.
- Design `sandbox-controller` (provider idempotency keys, budget reservation saga with core, runtime token minting, TTL/reaper, cost/health). Confirm no provider secrets leak outside it.
- Load-test backlog + concurrency limiter + outbox relay against Postgres (Trigger.dev failure mode); verify payload offload threshold (Hatchet/Trigger.dev lesson).
- Review EKS topology against ch. 81: node pools/taints, worker egress deny to RDS/Redis/IMDS, PSS restricted, PDB, topology spread, Pod Identity.

**Days 61–90 — extract notifications; harden**
- Deploy `notifications` as a separate Deployment consuming NATS; cut email/webhook delivery over with dual-run verification; keep rollback flag.
- Add KEDA/HPA on queue/outbox lag; add circuit breakers/bulkheads for Stripe + sandbox providers; add admission control/priority classes.
- Add migration runbook + online migration pattern (expand/contract, dual-write) and a PITR restore drill.
- Decide `sandbox-controller` and `ai-gateway` extraction dates based on live usage; otherwise keep them as strict modules.

### 12.3 6–12 month plan

- Extract `sandbox-controller` (if sandboxes are live) and `ai-gateway` (if external LLM providers are live) with own schemas, least-privilege roles, signed internal auth, and OTel tracing.
- Reassess `billing` split only if finance/audit/multi-product needs appear; if split, publish entitlement snapshots and keep admission local.
- Add enterprise features on the monolith first: SSO/SCIM (or managed IdP), audit export/WORM, data-residency routing, per-tenant silo option, BYOK/KMS.
- Revisit mesh only if service count reaches ~8–10 or uniform mTLS/policy is required; evaluate Linkerd first, Istio ambient second.
- Revisit Kafka only against concrete triggers (replay beyond operational retention, stream processing, connector ecosystem, external consumers).

### 12.4 Enterprise-ready checklist (while staying modular)

- SSO (SAML/OIDC), SCIM provisioning/deprovisioning, MFA/passkeys, session/revocation controls.
- Tenant isolation evidence: RLS test reports, cross-tenant penetration test, audit log of break-glass access, least-privilege DB roles.
- Data residency: per-region cells/pools, no silent cross-region data movement (already an ARCHITECTURE.md invariant), EU/US routing, provider region pinning.
- Audit/evidence: immutable append-only audit, exportable evidence packs, retention policies, WORM option (S3 Object Lock).
- Reliability: multi-AZ RDS/Redis/NATS, PITR restore drills, SLOs/error budgets, status page, incident runbooks (repo already has ch. 84).
- Security: SOC 2 controls mapping, vulnerability management, image signing/admission, secrets rotation, network policies, sandbox isolation attestations.
- Commercial: usage metering reconciliation (usage_events ↔ Stripe), cost/margin visibility, quota/budget alerts, fair-share reporting.

### 12.5 What would change this recommendation (triggers)

| Trigger | Then do |
|---|---|
| Team grows beyond ~30–40 engineers with distinct ownership domains | Extract owned modules into services with clear contracts; consider team-aligned boundaries |
| >8–10 deployables or conflicting release cadences | Adopt Linkerd (or Istio ambient) + platform team; standardize service templates |
| Enterprise customer requires dedicated DB/cluster or data residency | Cell/silo topology: dedicated schema/DB or cluster/account per cell/tenant; per-region pools |
| Event replay/stream processing/analytics or many external consumers | Adopt Kafka/MSK; consider Debezium outbox/CDC; schema registry |
| Finance/audit requires billing isolation or multi-product billing | Extract `billing` service; entitlement snapshots; outbox events |
| SSO/SCIM/enterprise identity across multiple products | Separate identity service or managed IdP; stable org/user ID contract |
| Workflow complexity exceeds Postgres state machines (long-running, many timers, human-in-the-loop) | Evaluate Temporal or similar durable execution; keep core job/fencing ledger as is |
| Service-to-service security policy/L7 traffic management becomes a platform requirement | Mesh (Linkerd/Istio ambient) + policy-as-code; app-level mTLS remains fallback |

---

## 13. Sources (all accessed 2026-12-17)

### Architecture fundamentals & patterns
- Martin Fowler — MonolithFirst: https://martinfowler.com/bliki/MonolithFirst.html
- Martin Fowler — Microservice Premium: https://martinfowler.com/bliki/MicroservicePremium.html
- microservices.io — Transactional outbox: https://microservices.io/patterns/data/transactional-outbox.html
- microservices.io — Saga: https://microservices.io/patterns/data/saga.html
- microservices.io — Database per service: https://microservices.io/patterns/data/database-per-service.html
- microservices.io — Shared database: https://microservices.io/patterns/data/shared-database.html
- microservices.io — Idempotent consumer: https://microservices.io/patterns/communication-style/idempotent-consumer.html
- microservices.io — API gateway: https://microservices.io/patterns/apigateway.html
- microservices.io — Strangler fig application: https://microservices.io/patterns/refactoring/strangler-application.html
- AWS — Implementing Microservices on AWS (whitepaper): https://docs.aws.amazon.com/whitepapers/latest/microservices-on-aws/microservices-on-aws.html
- AWS Prescriptive Guidance — Decomposing monoliths into microservices: https://docs.aws.amazon.com/prescriptive-guidance/latest/modernization-decomposing-monoliths/introduction.html
- AWS Well-Architected SaaS Lens — Silo, Pool, and Bridge Models: https://docs.aws.amazon.com/wellarchitected/latest/saas-lens/silo-pool-and-bridge-models.html
- Google Cloud — Introduction to microservices: https://cloud.google.com/architecture/microservices-architecture-introduction
- Microsoft Azure Architecture Center — Backends for Frontends: https://learn.microsoft.com/en-us/azure/architecture/patterns/backends-for-frontends
- Microsoft Azure Architecture Center — Circuit Breaker: https://learn.microsoft.com/en-us/azure/architecture/patterns/circuit-breaker
- AWS Builders' Library — Timeouts, retries, and backoff with jitter: https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/
- gRPC — Introduction: https://grpc.io/docs/what-is-grpc/introduction/
- Shopify Engineering — Deconstructing the Monolith: https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity

### Security, multi-tenancy, RLS
- OWASP — Microservices Security Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Microservices_Security_Cheat_Sheet.html
- OWASP — Multi-Tenant Security Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html
- PostgreSQL 18 — Row Security Policies: https://www.postgresql.org/docs/current/ddl-rowsecurity.html
- PostgreSQL 18 — System Administration Functions (`set_config`): https://www.postgresql.org/docs/current/functions-admin.html
- Supabase — Row Level Security: https://supabase.com/docs/guides/database/postgres/row-level-security
- Supabase — Architecture: https://supabase.com/docs/guides/getting-started/architecture
- Supabase — Self-Hosting with Docker: https://supabase.com/docs/guides/self-hosting/docker
- AWS Security Blog — Security practices in AWS multi-tenant SaaS environments: https://aws.amazon.com/blogs/security/security-practices-in-aws-multi-tenant-saas-environments/

### Events, consistency, contracts, tracing
- NATS — JetStream: https://docs.nats.io/nats-concepts/jetstream
- NATS — Streams (duplicate window): https://docs.nats.io/nats-concepts/jetstream/streams
- Apache Kafka — Design (delivery semantics, idempotent producer, transactions): https://kafka.apache.org/39/design/design/
- Confluent — Schema evolution and compatibility: https://docs.confluent.io/platform/current/schema-registry/fundamentals/schema-evolution.html
- AWS — Exactly-once processing in Amazon SQS (FIFO, 5-minute dedup): https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/FIFO-queues-exactly-once-processing.html
- Debezium — Outbox Event Router: https://debezium.io/documentation/reference/stable/transformations/outbox-event-router.html
- Pact — Contract testing: https://docs.pact.io/
- Brave New Geek — You Cannot Have Exactly-Once Delivery: https://bravenewgeek.com/you-cannot-have-exactly-once-delivery/
- Stripe — Idempotent requests (API reference): https://docs.stripe.com/api/idempotent_requests
- Stripe — Designing robust and predictable APIs with idempotency: https://stripe.com/blog/idempotency
- OpenTelemetry — Concepts: https://opentelemetry.io/docs/concepts/

### EKS / Kubernetes / deployment
- Amazon EKS Best Practices Guide — Introduction: https://docs.aws.amazon.com/eks/latest/best-practices/introduction.html
- EKS Best Practices — Security: https://docs.aws.amazon.com/eks/latest/best-practices/security.html
- EKS Best Practices — Reliability: https://docs.aws.amazon.com/eks/latest/best-practices/reliability.html
- EKS Best Practices — Scalability: https://docs.aws.amazon.com/eks/latest/best-practices/scalability.html
- EKS Best Practices — Networking: https://docs.aws.amazon.com/eks/latest/best-practices/networking.html
- EKS Best Practices — Tenant Isolation: https://docs.aws.amazon.com/eks/latest/best-practices/tenant-isolation.html
- EKS Best Practices — Multi-Account Strategy: https://docs.aws.amazon.com/eks/latest/best-practices/multi-account-strategy.html
- EKS Best Practices — Cluster Upgrades: https://docs.aws.amazon.com/eks/latest/best-practices/cluster-upgrades.html
- EKS User Guide — Understand how EKS Pod Identity works: https://docs.aws.amazon.com/eks/latest/userguide/pod-id-how-it-works.html
- AWS General Reference — Services in Full Shutdown (App Mesh EOS 2026-09-30): https://docs.aws.amazon.com/general/latest/gr/full_shutdown_services.html
- Amazon EKS Pricing: https://aws.amazon.com/eks/pricing/
- Kubernetes — Multi-tenancy: https://kubernetes.io/docs/concepts/security/multi-tenancy/
- Kubernetes — Network Policies: https://kubernetes.io/docs/concepts/services-networking/network-policies/
- Kubernetes — Horizontal Pod Autoscaling: https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/
- Kubernetes — Pod Disruption Budgets: https://kubernetes.io/docs/tasks/run-application/configure-pdb/
- Karpenter docs: https://karpenter.sh/docs/
- Argo CD docs: https://argo-cd.readthedocs.io/en/stable/
- Argo Rollouts docs: https://argo-rollouts.readthedocs.io/en/stable/
- External Secrets Operator docs: https://external-secrets.io/latest/
- CNCF TAG App Delivery — Platforms White Paper: https://tag-app-delivery.cncf.io/whitepapers/platforms/

### Service mesh
- Istio — Introducing istiod (control-plane consolidation): https://istio.io/latest/blog/2020/istiod/
- Istio — Introducing Ambient Mesh: https://istio.io/latest/blog/2022/introducing-ambient-mesh/
- Linkerd — Linkerd vs Ambient Mesh: 2025 Benchmarks (vendor-run; flagged): https://linkerd.io/2025/04/24/linkerd-vs-ambient-mesh-2025-benchmarks/

### Company / platform engineering examples
- Temporal — Temporal Server docs: https://docs.temporal.io/temporal-service/temporal-server
- Temporal — Multi-tenant application patterns: https://docs.temporal.io/best-practices/multi-tenant-patterns
- Temporal — Security model: https://docs.temporal.io/evaluate/cloud/security
- Temporal — How Temporal Builds Durable Cloud Control Systems: https://temporal.io/blog/building-durable-cloud-control-systems-with-temporal
- Temporal — Two years in: https://temporal.io/blog/two-years-in
- Trigger.dev — Self-hosting overview: https://trigger.dev/docs/self-hosting/overview
- Trigger.dev — Docker compose: https://trigger.dev/docs/self-hosting/docker
- Trigger.dev — Run Engine 2.0 (alpha): https://trigger.dev/launchweek/0/run-engine-2-alpha
- Trigger.dev — v4 beta: https://trigger.dev/blog/v4-beta-launch
- Trigger.dev — Incident report on May 10, 2024: https://trigger.dev/blog/incident-report-may-10-2024
- Hatchet — Architecture & Guarantees: https://docs.hatchet.run/v1/architecture-and-guarantees
- Hatchet — An unfair advantage: multi-tenant queues in Postgres: https://hatchet.run/blog/multi-tenant-queues
- Hatchet — Supertoast tables: https://hatchet.run/blog/supertoast-tables
- Hatchet — How to think about durable execution: https://hatchet.run/blog/durable-execution
- Inngest — How functions are executed: https://www.inngest.com/docs/learn/how-functions-are-executed
- Inngest — How a durable workflow engine works: https://www.inngest.com/blog/how-durable-workflow-engines-work
- Inngest — Building the Inngest queue (fairness/multi-tenancy): https://www.inngest.com/blog/building-the-inngest-queue-pt-i-fairness-multi-tenancy
- Inngest — The queue is the easy part: https://www.inngest.com/blog/the-queue-is-the-easy-part
- Inngest — Migration to FoundationDB (Part 1): https://www.inngest.com/blog/migration-to-foundationdb-part-1
- Stripe — Ledger: https://stripe.dev/blog/ledger-stripe-system-for-tracking-and-validating-money-movement
- Stripe — Online migrations at scale: https://stripe.com/blog/online-migrations
- GitHub — Building GitHub with Ruby and Rails: https://github.blog/engineering/architecture-optimization/building-github-with-ruby-and-rails/
- GitHub — How we organize and get things done with SERVICEOWNERS: https://github.blog/engineering/architecture-optimization/how-we-organize-and-get-things-done-with-serviceowners/
- GitHub — Architecture & optimization: https://github.blog/engineering/architecture-optimization/
- Neon — Architecture overview: https://neon.com/docs/introduction/architecture-overview
- Fly.io — Corrosion: https://fly.io/blog/corrosion/
- Fly.io — The Fly.io Architecture: https://fly.io/docs/reference/architecture/
- Render — How Render Scaled Knative to 100k+ Web Apps: https://render.com/blog/knative
- Railway — Team Spotlight: Infrastructure Engineering: https://blog.railway.com/p/team-spotlight-infrastructure-engineering
- Twilio/Segment — Goodbye Microservices: https://www.twilio.com/en-us/blog/developers/best-practices/goodbye-microservices
- The New Stack — Return of the Monolith: Amazon Dumps Microservices for Video Monitoring: https://thenewstack.io/return-of-the-monolith-amazon-dumps-microservices-for-video-monitoring/
- Michael Tsai — Scaling Up the Prime Video Audio/Video Monitoring (quoting original): https://mjtsai.com/blog/2023/05/05/scaling-up-the-prime-video-audio-video-monitoring/
- Prime Video Tech original article URL (now redirects to a general Amazon page; do not rely on it): https://www.primevideotech.com/video-streaming/scaling-up-the-prime-video-audio-video-monitoring-service-and-reducing-costs-by-90

### Cadelora repo references (not web)
- `ARCHITECTURE.md` — service topology, invariants, RLS/RunBudget/effect ledger/provider-neutral layers.
- `chapters/20-process-architecture-and-adrs.md` — runtime binaries, DB roles, acyclic Go import rules, worker zero-DSN ADR.
- `chapters/81-aws-terraform-and-eks-pss-deployment.md` — AWS Terraform, EKS PSS `restricted`, NetworkPolicy, PDB, ALB gRPC readiness, 90s drain.
- `chapters/33-five-role-pg-isolation-and-rls.md` — five-role DB isolation and RLS model.
- `chapters/64/65/67` — protobuf service/message catalog and SDK contracts.
