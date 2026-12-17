# 117 — Data & Infrastructure Providers for Cadelora

**Research date / access date:** 2026-12-17
**Scope:** Managed PostgreSQL 18-compatible databases; Redis/Valkey; event bus/streaming; secrets management; hosting/orchestration and delivery (IaC, GitOps, CI).
**Cadelora context:** Go control plane + React console; multi-tenant PostgreSQL 18 (`tb` schema) with **5 roles + `FORCE RLS`** (`cadelora_api`, `cadelora_billing`, `cadelora_scheduler`, `cadelora_audit_ro`, `cadelora_migrator` — all `NOBYPASSRLS`); high-write `jobs`/`job_attempts`/`outbox`/`usage_events`; transactional outbox; Redis 7 `RunBudget` Lua counters; NATS JetStream; MinIO/S3-compatible artifacts; MCP/AI assistant; AWS/EKS likely; early SaaS but enterprise-ready compliance ambitions.

**Method:** live vendor pricing pages, docs, release notes, security/trust pages, and AWS Price List API offer files (us-east-1) fetched on 2026-12-17. Prices below are **USD list prices** and, unless noted, exclude tax, support plans, backups beyond included allowances, I/O, egress, cross-AZ transfer, and reserved/committed-use discounts. Calculated monthly figures assume **730 hours** and are marked **(calc)**. Anything not directly verified is labeled as an inference or an open item.

---

## 1. Executive summary

1. **PostgreSQL: AWS RDS for PostgreSQL 18 is the default recommendation for Cadelora.** It is the only option that combines PG 18 GA, broad enterprise compliance (HIPAA-eligible, SOC, ISO, PCI, FedRAMP), all four extensions Cadelora is likely to want (`pg_cron`, `pg_partman`, `pg_audit`, `pgvector`), 35-day PITR, Multi-AZ, VPC-native low latency to EKS, and a clean `NOBYPASSRLS` role model (the RDS master is `NOSUPERUSER` and not granted `BYPASSRLS`). Entry cost is low: `db.t4g.medium` Single-AZ is **$0.065/hr (~$47.45/mo)** plus gp3 **$0.115/GB-mo**; Multi-AZ is **$0.129/hr (~$94.17/mo)** plus **$0.23/GB-mo**.
2. **Neon is the strongest alternative — especially for dev/preview branching and bursty workloads — but not a free lunch.** PG 18 is the default (PG 14–19 supported), branching and scale-to-zero are excellent, and pooling is built in. Caveats: **roles created via the Neon Console/API inherit `neon_superuser`, which includes `BYPASSRLS`** (create the five Cadelora roles via SQL instead); **no `pgaudit`**; `pg_partman` requires `pg_cron` (no background worker); PITR is only 7 days on Launch / 30 days on Scale; always-on compute is **more expensive than RDS** at small sizes.
3. **Supabase is disqualified for Cadelora today:** as of 2026-12-03/17, Supabase's newest Postgres images are 15 and 17; **PG 18 is not offered** (new projects default to 17). Revisit when PG 18 ships.
4. **Tembo's managed Postgres is dead** (shut down in 2025; company pivoted to AI coding agents). **Upstash Kafka is dead** (announced Sep 2024, support ended ~Mar 2025). Both are "Avoid".
5. **PlanetScale Postgres is cheap and has branching + PG 18, but is a poor cultural/feature fit as Cadelora's primary DB:** no `pgaudit`, no superuser, default `postgres` role has `BYPASSRLS`, default PITR is only 2 days, and PlanetScale publicly recommends *against* relying on RLS (April 2026 blog). Good for staging/branching or cost-sensitive non-regulated workloads.
6. **Crunchy Bridge is a solid "Postgres specialist" alternative** (PG 16–19, superuser, `pgaudit`/`pg_cron`/`pg_partman`/`pgvector`/`pgmq`, PgBouncer included on Standard, SOC 2 Type 2, HIPAA) but **pricier than RDS** (Standard-8 2 vCPU/8 GB = **$140/mo**, HA doubles to **$280/mo**, storage **$0.10/GB-mo**).
7. **Aurora PostgreSQL 18 is technically excellent but costlier at Cadelora's current size** (Serverless v2 **$0.12/ACU-hr**, storage **$0.10/GB-mo**, I/O **$0.20/M requests**; 2 ACU always-on ≈ **$175/mo** before I/O/storage). Consider when Cadelora needs Aurora-scale elasticity/global features, not at seed stage.
8. **AlloyDB and Cloud SQL support PG 18 but are cross-cloud** for an AWS/EKS Cadelora; they add egress/latency and a second cloud control plane. Only make sense if Cadelora commits to GCP.
9. **Redis/Valkey: AWS ElastiCache for Valkey (node-based, Multi-AZ, in-VPC) is the recommendation for `RunBudget`.** Valkey `cache.t4g.small` is **$0.0256/hr (~$18.69/mo)**, `cache.t4g.medium` **$0.052/hr (~$37.96/mo)**; Lua `EVAL`/`EVALSHA` are supported. **Upstash Redis is dev/edge-only** for this use: per-command pricing, disk-backed eviction, Lua global lock by default, and 99.99% SLA only with the Prod Pack/Enterprise. **MemoryDB** is the option if counter durability must survive Redis loss (Valkey `db.t4g.small` **$0.0336/hr**, data written **$0.04/GB**). **Redis Cloud** is the multi-cloud/Active-Active alternative.
10. **Event bus: keep self-hosted NATS JetStream** (already in Cadelora's stack; Apache-2.0, CNCF graduated 2026-11-02; streams with Limits/Interest/WorkQueue retention, durable consumers, replay, dedup via `Nats-Msg-Id` with a 2-minute default window). Synadia Cloud (Personal free, Starter **$49/mo**, Pro **$199/mo**) is the managed escape hatch. Avoid Upstash Kafka (sunset), Confluent Cloud (Basic $0 but Standard ~$385/mo, Enterprise ~$895/mo — overkill), Amazon MQ RabbitMQ (mq.m5.large single **$0.288/hr ≈ $210/mo**, 3-node **$0.864/hr ≈ $631/mo**), and Google Pub/Sub (cross-cloud). Use SQS/EventBridge only as AWS-native edge adapters for webhook fan-out, not as the outbox backbone.
11. **Secrets: AWS Secrets Manager + KMS + External Secrets Operator (ESO)** is the recommendation. Secrets Manager is **$0.40/secret/mo + $0.05/10K API calls**; KMS keys **$1/key/mo** + requests after a 20K/month free tier. HCP Vault Dedicated starts at **~$1.58/hr (~$1,150/mo)** for a Small cluster — far too expensive now. Doppler (Developer free for 3 users; Team **$21/user/mo**) and Infisical (Free up to 5 identities; Pro **$20/identity/mo** annual) are viable UX-first alternatives, but add vendors and per-seat/per-identity cost.
12. **Hosting: EKS is the recommendation for Cadelora's enterprise-ready AWS trajectory.** EKS is **$0.10/cluster-hr (~$73/mo)** plus worker compute (EC2 or Fargate at **$0.04048/vCPU-hr + $0.004446/GB-hr**). ECS/Fargate is the simpler alternative (no cluster fee); Northflank BYOC is an interesting "PaaS on your own AWS account" option; Fly/Render/Railway are excellent DX but not the right core for a VPC-native, RLS-isolated, HIPAA-ambitious control plane. Pair with **OpenTofu** (Linux Foundation, MPL-2.0, drop-in Terraform replacement; HCP Terraform free is capped at 500 managed resources), **Argo CD + Argo Rollouts** (free OSS; Akuity Pro starts at **$495/mo**), and **GitHub Actions + Depot** (GitHub Free includes **$12/mo** of compute ≈ 2,000 Linux minutes at $0.006/min; Depot free 500 build minutes, then **$0.006/min** 2-vCPU runner or **$0.04/min** 16-vCPU builder).

### Recommendation table

| Category | Recommended | Alternative | Avoid (now) | Primary reason |
|---|---|---|---|---|
| Managed PostgreSQL 18 | **AWS RDS for PostgreSQL 18** (Multi-AZ in prod; t4g.medium → m7g.large) | **Neon** (dev/preview, bursty; Launch/Scale), **Crunchy Bridge** (Postgres specialist), **PlanetScale Postgres** (staging/cost), **Aurora** only at larger scale | **Supabase** (no PG18), **Tembo** (shut down), **AlloyDB/Cloud SQL** (cross-cloud), **TigerData** as primary (extension lock-in) | PG18 + extensions + compliance + VPC-native + RLS-safe roles |
| Redis / Valkey | **ElastiCache for Valkey** (node-based, Multi-AZ) | **MemoryDB** (durable counters), **Redis Cloud** (multi-cloud/Active-Active) | **Upstash Redis** as `RunBudget` primary; self-managed Redis on EKS without HA | Sub-ms in-VPC Lua counters; predictable pricing; IAM/TLS |
| Event bus / streaming | **NATS JetStream self-hosted on EKS** | **Synadia Cloud** (managed NATS), **SQS/SNS/EventBridge** as edge adapters | **Upstash Kafka** (sunset), **Confluent Cloud** / **Amazon MQ** / **Pub/Sub** at current stage | Already in stack, replay + durable consumers, no new vendor |
| Secrets | **AWS Secrets Manager + KMS + ESO** | **Doppler** or **Infisical** (human/CI secrets, better UX); **Vault** later | **HCP Vault Dedicated** at seed stage; secrets in env/DB | IAM/IRSA-native, rotation, CloudTrail, lowest ops |
| Hosting / orchestration | **AWS EKS** (Karpenter/Spot, Argo CD + Rollouts) | **ECS/Fargate** (simplicity), **Northflank BYOC** (PaaS on own AWS) | **GKE** (cross-cloud), **Fly.io / Render / Railway** as core control plane | VPC-native data access, enterprise compliance, portability |
| IaC / CI | **OpenTofu + GitHub Actions + Depot** | Terraform/HCP Terraform (500-resource free cap), Buildkite, self-hosted ARC runners | Jenkins/undifferentiated heavy CI; HCP Terraform at scale without budget | Low lock-in, cost control, fast Docker builds |

---

## 2. Decision criteria (what "good" means for Cadelora)

Weighted roughly in this order:

1. **PostgreSQL 18 compatibility (hard requirement).** Cadelora's schema and tests assume PG 18; a provider stuck on 17 forces either a downgrade or a migration. PG 18 is current (18.7 as of Nov 2026; PG 19 released 2026-11-19). Verify both major and minor currency and upgrade mechanics.
2. **RLS correctness and role model (hard requirement).** Five roles, all `NOBYPASSRLS`, tables with `FORCE ROW LEVEL SECURITY`; migrations must run as `cadelora_migrator` (table owner, still subject to FORCE RLS). Providers that hand out `SUPERUSER` or `BYPASSRLS` admin roles are not disqualifying by themselves, but Cadelora must (a) create app roles via SQL, (b) never use the admin role for app traffic, and (c) add a CI check that `rolbypassrls = false` and `rolsuper = false` for all five roles.
3. **Extensions and DB-level controls.** `pg_cron`, `pg_partman`, `pgaudit`, `pgvector` are the likely set. Missing `pgaudit` shifts audit burden to app-level `cadelora.audit_*` tables and log pipelines; missing `pg_partman_bgw` means cron-driven partition maintenance. Avoid extensions that make exit hard (TimescaleDB hypertables, Aurora-only features) unless the value is proven.
4. **Durability, HA, PITR, branching.** Multi-AZ, automated backups, PITR window, point-in-time restore testing, and (nice-to-have) copy-on-write branching for preview/staging environments.
5. **Connection pooling and high-write behavior.** Cadelora's job/attempt/outbox tables are write-heavy and contend on leases; PgBouncer transaction pooling is the usual fit (no session state; `SET LOCAL` per transaction). Watch pooler limits, prepared-statement behavior, and failover behavior.
6. **Price at 1x, 10x, 100x.** Entry price matters now; per-CU/ACU/ECPU/command pricing can invert rankings at steady state. Model always-on vs bursty, storage growth, backups, I/O, cross-AZ, and egress.
7. **Compliance and data residency.** SOC 2 Type 2, ISO 27001, HIPAA BAA availability, GDPR/DPA, data residency regions, customer-managed keys, audit logs, private networking.
8. **Vendor viability and ownership.** Tembo and Upstash Kafka are recent reminders; Neon is now part of Databricks (Neon docs cite Databricks' ISO certifications), HashiCorp is part of IBM (price list now says "IBM Vault Dedicated"). Prefer vendors with clear funding/ownership and a portable open-source core.
9. **Exit cost and lock-in.** Standard PostgreSQL + `pg_dump`/logical replication is the baseline; proprietary branching APIs, auth, serverless drivers, and extension forks add switching friction.
10. **Operational burden and AWS/EKS fit.** Same-VPC, same-region access; IAM/IRSA; Terraform/OpenTofu provider maturity; observability integration; support SLA.

---

## 3. Managed PostgreSQL 18-compatible providers

### 3.1 AWS RDS for PostgreSQL 18 — **Recommended**

**Verified facts**
- PG 18 became available on RDS on **2025-11-14**, one day after community release; RDS tracks major versions within ~30 days and minors within ~7 days. Current PG 18 minor on RDS: **18.7 (released 2026-11-26)**. RDS standard support for PG 18 runs to **2031-02-28**, with Extended Support to **2034-02-28** (paid). ([RDS release calendar](https://docs.aws.amazon.com/AmazonRDS/latest/PostgreSQLReleaseNotes/postgresql-release-calendar.html))
- **RLS / roles:** the RDS master user (`postgres`) is **`NOSUPERUSER`** and a member of `rds_superuser`; AWS's documented role definition is `CREATE ROLE postgres WITH LOGIN NOSUPERUSER INHERIT CREATEDB CREATEROLE NOREPLICATION`. `rds_superuser` can create roles/databases and manage extensions, but is not a true superuser. Cadelora's five roles should be created with `CREATE ROLE ... NOSUPERUSER NOBYPASSRLS LOGIN`; the app roles must never be granted `rds_superuser`. ([Understanding rds_superuser](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Appendix.PostgreSQL.CommonDBATasks.Roles.rds_superuser.html))
- **Extensions (PG 18):** RDS's PG 18 extension table includes **`pg_cron`, `pg_partman`, `pgAudit`, `pgvector`** (plus PostGIS, pg_stat_statements, etc.). Extension availability is tied to RDS engine versions — verify exact versions for 18.7 before relying on a feature. ([RDS PostgreSQL extensions](https://docs.aws.amazon.com/AmazonRDS/latest/PostgreSQLReleaseNotes/postgresql-extensions.html))
- **Backups / PITR / HA:** automated backups with PITR up to **35 days**; Multi-AZ (one standby, or two readable standbys); RDS Blue/Green for major upgrades; no native copy-on-write branching (use snapshot restore or Blue/Green for staging).
- **Pooling:** **RDS Proxy** is IAM-auth capable, multiplexes connections, and is priced **per vCPU-hour with a 2-vCPU minimum** at **$0.015/vCPU-hr** (us-east-1 list) → for `db.t4g.medium` (2 vCPU) ≈ **$0.03/hr ≈ $21.90/mo**; alternatively run PgBouncer on EKS. ([RDS Proxy pricing](https://aws.amazon.com/rds/proxy/pricing/))
- **Compliance / residency:** AWS regions worldwide (30+); HIPAA-eligible service (BAA available via AWS Artifact), SOC 1/2/3, ISO 27001, PCI DSS, FedRAMP. Data stays in the chosen region/VPC; KMS encryption at rest; CloudTrail audit.
- **Pricing (us-east-1, On-Demand, verified via AWS Price List API, 2026-12-17):**
  - `db.t4g.medium` (2 vCPU, 4 GiB): **$0.065/hr Single-AZ (~$47.45/mo)**, **$0.129/hr Multi-AZ (~$94.17/mo)**.
  - `db.m7g.large` (2 vCPU, 8 GiB): **$0.168/hr Single-AZ (~$122.64/mo)**, **$0.337/hr Multi-AZ (~$246.01/mo)**.
  - `db.r7g.large` (2 vCPU, 16 GiB): **$0.239/hr Single-AZ (~$174.47/mo)**, **$0.478/hr Multi-AZ (~$348.94/mo)**.
  - gp3 storage: **$0.115/GB-mo Single-AZ**, **$0.230/GB-mo Multi-AZ**; gp3 IOPS **$0.020/IOPS-mo** and throughput **$0.08/MB/s-mo** above baseline (3,000 IOPS / 125 MB/s included).
  - Backup storage beyond the included 100% of provisioned storage: ~**$0.095/GB-mo** (standard RDS backup rate; verify in the RDS pricing page for your region).
- **Fit / verdict:** Best overall for Cadelora. It is not the absolute cheapest per GB or per vCPU, but it removes the most risk: PG 18, full extension set, broad compliance, VPC-native latency, IAM/KMS, predictable Multi-AZ pricing, and no RLS trap. Start with `db.t4g.medium` Single-AZ for dev/staging and Multi-AZ for production; move to `m7g.large` or `r7g.large` when write concurrency/working set demands it. Caveats: no branching; extension versions lag community; RDS Proxy is an extra per-vCPU cost; Extended Support after 2031 is expensive if you forget to upgrade.

### 3.2 Amazon Aurora PostgreSQL-Compatible — **Alternative (scale/HA, later)**

**Verified facts**
- **PG 18 compatibility:** Aurora PostgreSQL 18.6.2 released **2026-11-26** (18.6, 18.6.1, 18.4, 18.3 released through 2026); PG 18 is GA on Aurora. ([Aurora PostgreSQL updates](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraPostgreSQLReleaseNotes/AuroraPostgreSQL.Updates.html))
- **Pricing (us-east-1, verified via AWS Price List API):**
  - Aurora Serverless v2: **$0.120/ACU-hr** standard, **$0.160/ACU-hr** I/O-Optimized; starting capacity **0 ACU** is now offered (scale to zero). 1 ACU ≈ 2 GiB memory with proportional CPU.
  - Provisioned `db.r7g.large` (2 vCPU, 16 GiB): **$0.276/hr** standard (~$201.48/mo) or **$0.359/hr** I/O-Optimized (~$262.07/mo).
  - Storage: **$0.10/GB-mo** standard (I/O-Optimized **$0.225/GB-mo**); I/O **$0.20 per million requests** (standard); backup **$0.021/GB-mo**; RDS Proxy **$0.015/ACU-hr** for Serverless v2.
- **Fit / verdict:** Technically excellent: fast failover, read replicas, Global Database, Serverless v2 autoscaling, PG 18, `pg_cron`/`pg_partman`/`pgaudit`/`pgvector` support. But at Cadelora's likely scale, **2 ACU always-on ≈ $175/mo compute + $10/mo storage (100 GB) + I/O**, versus RDS `t4g.medium` Multi-AZ ≈ **$117/mo** for compute+100 GB. Aurora also has more AWS-specific surface area (ACUs, I/O-Optimized, Global Database) and a higher exit cost. Choose it when Cadelora needs elastic scale, read replicas, or multi-region — not at seed stage.

### 3.3 Neon (Databricks) — **Alternative / best for branching and dev-preview**

**Verified facts**
- **PG versions:** Neon supports **Postgres 14, 15, 16, 17, 18, and 19**; **PG 18 is the default for new projects**. As of Nov 2026, Neon runs 19.0, 18.7, 17.12, 16.16, 15.20, 14.25; minor updates land within days (18.7 was same-day on 2026-11-12). ([Neon version support](https://neon.com/docs/postgresql/postgres-version-support))
- **RLS / roles (critical caveat):** roles created in the Neon Console/API, roles created with `neon roles create` (unless `--access`), and the project's default owner role are granted membership in `neon_superuser`, which **includes `BYPASSRLS`**. Roles created with plain SQL are basic roles without those privileges. **Cadelora must create its five roles via SQL and must not use the project owner role for app traffic or RLS tests.** Neon has no superuser access. ([Neon manage roles](https://neon.com/docs/manage/roles))
- **Extensions:** Neon's extension catalog includes **`pg_cron`, `pg_partman`, `pgvector`, PostGIS, TimescaleDB, pgvectorscale, hypopg**, etc. **`pgaudit` is not listed** (grep of the extension catalog, 2026-12-17). `pg_partman` works, but Neon explicitly says the **`pg_partman` background worker is not configured** — schedule maintenance with `pg_cron`. ([Neon extensions](https://neon.com/docs/extensions), [Neon pg_partman](https://neon.com/docs/extensions/pg_partman))
- **Branching / restore / scale:** copy-on-write branches (10 per project on Free/Launch, 25 on Scale; $1.50/branch-month beyond included; $0.002/branch-hr); instant restore window: **Free 6 hours or 1 GB of changes, Launch 7 days, Scale 30 days**; scale-to-zero after 5 minutes idle; autoscaling up to **16 CU (64 GB)** on Launch, **56 CU (224 GB)** on Scale; **PgBouncer built in, up to 10,000 pooled connections per compute**; read replicas without extra storage cost.
- **Pricing (verified 2026-12-17, [Neon pricing](https://neon.com/pricing)):**
  - **Free:** $0; 100 projects; **100 CU-hrs/month per project**; 1 GB storage/project; 5 GB egress/project; 0.25 CU default; scales to zero; 10 branches/project; 6-hour restore; community support.
  - **Launch:** usage-based, **$0.106/CU-hr**, **$0.35/GB-mo storage**, **$0.20/GB-mo history storage**, **$0.002/branch-hr**, 500 GB egress/project then $0.09/GB, 10 branches/project, 7-day restore, 3-day metrics/logs, billing support; "no monthly minimum or per-project fee".
  - **Scale:** **$0.222/CU-hr**, $0.35/GB-mo storage, 25 branches/project, 30-day restore, 14-day metrics/logs, **SOC 2 report access, HIPAA, IP Allow, Private Networking, uptime SLA**.
  - **Compliance:** SOC 2 Type 1/2, GDPR/CCPA; ISO 27001/27701 via Databricks; **HIPAA on Scale**. ([Neon compliance](https://neon.com/docs/security/compliance))
  - **Regions (fixed at project creation):** AWS `us-east-1`, `us-east-2`, `us-west-2`, `eu-central-1`, `eu-west-2`, `ap-southeast-1`, `ap-southeast-2`, `sa-east-1`; Azure regions are deprecated (no new projects). ([Neon regions](https://neon.com/docs/introduction/regions))
- **Fit / verdict:** Best alternative to RDS and the best choice for **ephemeral preview/staging branches** (a branch per PR with the same PG 18 major version). For production, weigh: (a) always-on cost — **2 CU always-on on Launch = 2 × 730 × $0.106 = $154.76/mo + storage $0.35/GB-mo** (100 GB = $35) ≈ **$189.76/mo (calc)**, versus RDS `t4g.medium` Multi-AZ + 100 GB gp3 ≈ **$117.17/mo (calc)**; on Scale it is **$324.12 + $35 = $359.12/mo (calc)**; (b) no `pgaudit`; (c) the `BYPASSRLS` role trap; (d) 7-day PITR on Launch; (e) region cannot be changed in place. Great for bursty workloads and scale-to-zero dev; not the cheapest steady-state production DB.

### 3.4 Supabase — **Avoid until PG 18 ships**

**Verified facts**
- **PG 18 is not available.** Supabase's changelog (through 2026-12-17) covers 15.19/17.11/17.12; its docs and image repository support 15, 17, and OrioleDB-17; **new projects default to Postgres 17** (per a May 18, 2026 changelog entry). A third-party tracker checked 2026-12-03 confirms PG 18/19 are not offered and upgrades go 15 → 17. ([Supabase changelog](https://supabase.com/changelog), [Supabase upgrading docs](https://supabase.com/docs/guides/platform/upgrading), [Pulore EOL tracker](https://pulore.com/postgresql-end-of-life))
- **Pricing ([Supabase pricing](https://supabase.com/pricing)):** Free $0 (500 MB DB, 2 active projects, paused after 1 week inactivity, shared CPU/500 MB RAM, 5 GB egress); **Pro from $25/mo** (8 GB disk/project included, then $0.125/GB; 250 GB egress then $0.09/GB; 7-day backups; $10/mo compute credit included; compute sizes Micro $10, Small $15, Medium $60, etc.); **Team from $599/mo** (SOC 2 & ISO 27001, HIPAA add-on, SSO, 14-day backups, PrivateLink); Enterprise custom.
- **Extensions:** Supabase pre-installs `pg_cron`, `pg_partman`, `pgaudit`, `pgvector`, `pgmq`, PostGIS, etc. — a strong extension set once PG 18 lands. ([Supabase extensions](https://supabase.com/docs/guides/database/extensions))
- **RLS:** Supabase is built around Postgres RLS and `auth.uid()` policies; the `postgres` role is privileged (not a true superuser in hosted Supabase, but has elevated privileges) — app roles still need explicit `NOBYPASSRLS` verification. PostgREST auto-exposes schemas unless restricted, which is irrelevant to Cadelora's direct-connection architecture but adds surface area if enabled.
- **Fit / verdict:** Good pricing and DX, but **fails the hard PG 18 requirement today**. Do not build Cadelora on PG 17 and upgrade later if PG 18-specific behavior is assumed. Re-evaluate when PG 18 is GA on Supabase and after confirming `FORCE RLS` + five-role behavior on hosted Supabase.

### 3.5 Crunchy Bridge (Crunchy Data) — **Alternative / Postgres specialist**

**Verified facts**
- **PG versions:** supports **PostgreSQL 16, 17, 18, and 19** (15 being phased out, 14 removed); PG 18 provisioning is limited until **2029-05-15**, availability ends **2030-05-14**. ([Crunchy Bridge versions](https://docs.crunchybridge.com/concepts/postgres-versions))
- **Roles / RLS:** each cluster gets a **`postgres` superuser role** (administrators), an **application role**, and individual user roles. `pgaudit` is enabled by default for the `postgres` role and **disabled by default for the application role** — turn it on for the roles you need audited. Because a superuser exists, **FORCE RLS is mandatory** for owner-run tests and Cadelora's app roles must be created `NOBYPASSRLS`. ([Crunchy Bridge user management](https://docs.crunchybridge.com/concepts/users))
- **Extensions:** `pgaudit`, `pg_cron`, `pg_partman`, `pgvector`, `pgmq`, PostGIS, `pg_hint_plan`, `pg_incremental`, FDWs, etc. ([Crunchy Bridge extensions](https://docs.crunchybridge.com/extensions-and-languages))
- **HA / PITR / pooling:** continuous WAL archiving + PITR; HA is available on all non-Hobby plans and **doubles the cluster price**; PgBouncer is included on Standard/Memory plans (not Hobby); single-tenant and private networking. ([Crunchy Bridge HA](https://docs.crunchybridge.com/concepts/high-availability), [plans & pricing](https://docs.crunchybridge.com/concepts/plans-pricing))
- **Pricing (AWS East sampling, docs; 2026-12-17):**
  - Hobby-0 (2 cores/512 MB, no PgBouncer, no HA, no SLA): **$9/mo**; Hobby-1 (2/1 GB) $18; Hobby-2 (2/2 GB) $35; Hobby-4 (2/4 GB) $70.
  - **Standard-4 (1 core/4 GB): $70/mo**; **Standard-8 (2/8 GB): $140/mo**; Standard-16 (4/16 GB): $280; Standard-32 (8/32 GB): $560.
  - Memory-16 (2/16 GB): $240; Memory-32 (4/32 GB): $480.
  - **Storage: $0.10/GB-mo**; HA doubles compute. **Discrepancy:** the marketing pricing page says "plans starting at $10/mo", while the docs list Hobby-0 at **$9/mo** — treat the docs table as authoritative and use the pricing calculator for your region/cloud.
  - **Compliance:** SOC 2 Type 2, HIPAA compliant, SSO enforcement, audit logs, encryption in transit/at rest; deploys on AWS, Azure, or GCP. ([Crunchy pricing](https://www.crunchydata.com/pricing))
- **Fit / verdict:** The best "no-surprises Postgres" alternative if Cadelora wants superuser access, `pgaudit`, PgBouncer, and multi-cloud deployment. Cost is the main drawback: Standard-8 + HA + 100 GB = **$280 + $10 = $290/mo (calc)** versus RDS `t4g.medium` Multi-AZ + 100 GB ≈ **$117/mo (calc)**. Also verify HA failover behavior and storage/IOPS for high-write job tables.

### 3.6 PlanetScale Postgres — **Alternative (cost/branching), not primary**

**Verified facts**
- **GA / versions:** PlanetScale Postgres has been GA since **2025-09-22**. It supports **Postgres 17 and 18 for GA** (currently 17.12 and **18.7**, with 18.7 the default for new databases) and **Postgres 19.0 as a preview**. ([PlanetScale GA](https://planetscale.com/blog/planetscale-for-postgres-is-generally-available), [supported versions](https://planetscale.com/docs/postgres/cluster-configuration/versions))
- **Pricing (Dec 2026 docs, ARM64, us-east-1, 10 GB gp3 included):** **PS-5 (512 MiB) $5/mo single-node or $15/mo HA**; **PS-10 (1 GiB) $10 / $30**; **PS-20 (2 GiB) $17 / $50**; **PS-40 (4 GiB) $28 / $83**; **PS-80 (8 GiB) $50 / $148**. Storage beyond 10 GB: **$0.125/GB-mo**; backups included up to 2× disk? (docs: a 50 GB disk includes 100 GB backup storage); public egress 100 GB included then **$0.06/GB**. HA means one primary + two replicas across three AZs. ([PlanetScale Postgres pricing](https://planetscale.com/docs/postgres/pricing))
- **Roles / RLS:** the default `postgres` role is **`NOSUPERUSER ... BYPASSRLS`** (similar to a superuser with fewer permissions), so Cadelora must create separate `NOBYPASSRLS` roles for the five Cadelora roles and never use the default role for app traffic. PlanetScale's April 2026 blog explicitly **recommends against relying on RLS** ("RLS sounds great until it isn't"), arguing for application-layer authorization. RLS still works in the Postgres engine, but this is a philosophical mismatch with Cadelora's security model. ([PlanetScale roles](https://planetscale.com/docs/postgres/connecting/roles), [PlanetScale RLS blog](https://planetscale.com/blog/rls-sounds-great-until-it-isnt))
- **Extensions:** `pg_cron`, `pg_partman_bgw`, `pgvector`, TimescaleDB, `pg_duckdb`, `pg_squeeze`, `pg_hint_plan`, `auto_explain`, `pg_stat_statements`, plus PlanetScale-internal extensions. **`pgaudit` is not in the supported list** (grep of the extensions page, 2026-12-17). Superuser is not available; extension installation/parameters go through PlanetScale's allowlist/UI. ([PlanetScale extensions](https://planetscale.com/docs/postgres/extensions))
- **PITR / branching / pooling:** PITR default retention **2 days** (restore to 5 minutes before now), longer only if older backups exist or backup schedules/retention are configured; every branch is its own cluster and is billed separately; PgBouncer supported. ([PlanetScale PITR](https://planetscale.com/docs/postgres/backups/point-in-time-recovery))
- **Compliance / regions:** SOC 1 Type 2, SOC 2 Type 2 + HIPAA available (BAA for qualifying customers); AWS regions include us-east-1, us-east-2, us-west-2, eu-central-1, eu-west-1, eu-west-2, ap-southeast-1/2, ap-northeast-1, ap-south-1, ca-central-1, sa-east-1; Enterprise can deploy in any region with 3 AZs. ([PlanetScale security](https://planetscale.com/docs/security), [regions](https://planetscale.com/docs/plans/regions))
- **Fit / verdict:** Unbeatable entry price for HA (PS-20 HA at **$50/mo**, PS-40 HA at **$83/mo**) and excellent branching. But: no `pgaudit`, no superuser, 2-day default PITR, a default `BYPASSRLS` role, and a public anti-RLS stance make it a poor fit for Cadelora's RLS-first, enterprise-audit story. Use it for **staging/preview branches or cost-sensitive prototypes**, not as the production system of record.

### 3.7 Tembo — **Avoid (managed Postgres discontinued)**

- Tembo's own page (last updated 2026-11-29) states: "**Tembo no longer offers managed Postgres.** From 2022 to 2025, Tembo built a managed Postgres platform called Tembo Cloud. In 2025, Tembo shut it down and changed focus to AI coding agents." The open-source projects (pgmq, pg_vectorize, pg_later, pg_timeseries) live on separately. ([Tembo Postgres history](https://www.tembo.io/postgres))
- **Verdict:** Do not evaluate Tembo Cloud for Cadelora; any stale blog/docs link describing Tembo Cloud is obsolete. pgmq/pg_vectorize can still be used as self-managed extensions if needed (Crunchy Bridge includes pgmq).

### 3.8 TigerData (Timescale Cloud) — **Alternative only for time-series analytics**

**Verified facts**
- **PG 18:** TimescaleDB supports PostgreSQL 18 from **2.23.x** onward; current 2.31/2.32 support PG 18 (and PG 15 support was dropped in 2.29.0). Tiger Cloud runs TimescaleDB 2.31 as of 2026-10-26. ([TimescaleDB supported platforms](https://www.tigerdata.com/docs/get-started/timescaledb-supported-platforms), [Tiger Data changelog](https://www.tigerdata.com/docs/get-started/news/new))
- **Pricing (Tiger Data pricing page, 2026-12-17):** Standard services **compute from $30/mo**, storage **$0.177/GiB-month** (effective storage price assumes ~5× compression), plan limits (entry: 4 services, 8 CPU/32 GB memory, 16 TB storage, 5K IOPS), 1 VPC, 1 IP allow-list, private endpoints, **1 HA replica**, **3-day PITR**, email support 9–5 ET. Fluid is a next-gen platform in Public Preview with branching. ([Tiger Data pricing](https://www.tigerdata.com/pricing))
- **Compliance:** SOC 2 Type 2 report available on **Scale or Enterprise** plans; GDPR; **HIPAA on Enterprise**; CCPA. ([Tiger Data security](https://www.tigerdata.com/security))
- **Fit / verdict:** TigerData is optimized for time-series/analytics (hypertables, compression, continuous aggregates). Cadelora's `usage_events` could benefit, but making TimescaleDB the primary database adds extension lock-in (hypertables, compression policies, continuous aggregates), a 3-day PITR on the entry plan, and a higher entry price than RDS. **Better pattern:** keep standard PostgreSQL 18 as the system of record and add a dedicated analytics store (ClickHouse/Tiger/warehouse) later if usage analytics outgrow Postgres.

### 3.9 Google AlloyDB and Cloud SQL for PostgreSQL — **Avoid for an AWS/EKS Cadelora**

**Verified facts**
- **AlloyDB:** supports PG 18 (version policies use PG 18 as an example; release notes reference PG 18 features, e.g., AI functions enabled by default on PG 18+, Iceberg access preview on PG 18+, Nov 2026). Pricing (N2/C4A, default us-central1 list): **vCPU $0.06608/hr**, **memory $0.0112/GiB-hr**; a zonal primary uses one node, HA uses two nodes (in-region standby). A 2 vCPU/8 GiB zonal instance is **2×0.06608 + 8×0.0112 = $0.22176/hr ≈ $161.89/mo (calc)**; HA ≈ **$323.78/mo (calc)**, before storage. ([AlloyDB version policies](https://docs.cloud.google.com/alloydb/docs/db-version-policies), [AlloyDB release notes](https://docs.cloud.google.com/alloydb/docs/release-notes), [AlloyDB pricing](https://cloud.google.com/alloydb/pricing))
- **Cloud SQL for PostgreSQL:** PG 18 is available; PG 19 entered Preview on **2026-12-17**. Cloud SQL Enterprise (General Purpose, us-central1 list): **vCPU $0.0413/hr**, **memory $0.007/GiB-hr**; HA doubles (vCPU $0.0826/hr, memory $0.014/GiB-hr); storage billed separately. A 2 vCPU/8 GiB single instance ≈ **2×0.0413 + 8×0.007 = $0.1386/hr ≈ $101.18/mo (calc)**; HA ≈ **$202.36/mo (calc)**, before storage. ([Cloud SQL release notes](https://docs.cloud.google.com/sql/docs/postgres/release-notes), [Cloud SQL pricing](https://cloud.google.com/sql/pricing))
- **Fit / verdict:** Both are credible PG 18 managed services, but for Cadelora they mean running the control plane on AWS/EKS while the database sits in GCP — cross-cloud egress, latency on every job/attempt/lease write, two IAM/observability/network models, and data-residency complexity. Only consider if Cadelora standardizes on GCP (then Cloud SQL Enterprise is the cost-effective default; AlloyDB when you need its performance/AI features).

### 3.10 PostgreSQL comparison table

| Provider | PG 18? | Roles / RLS caveat | `pgaudit` | `pg_cron` | `pg_partman` | `pgvector` | Branching | PITR window | Pooling | Entry prod-ish cost (calc, 2 vCPU/8 GB, 100 GB, 730 h) | Compliance / regions | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **AWS RDS PG 18** | Yes (18.7) | Master `NOSUPERUSER`, `rds_superuser`; create 5 roles `NOBYPASSRLS` | ✅ | ✅ | ✅ | ✅ | No (snapshots/Blue-Green) | Up to 35 days | RDS Proxy ($0.015/vCPU-hr, min 2) or PgBouncer | **~$117/mo Multi-AZ** (`t4g.medium` + 100 GB gp3); Single-AZ ~$59/mo | HIPAA-eligible, SOC, ISO, PCI, FedRAMP; 30+ regions | **Recommended** |
| Aurora PostgreSQL | Yes (18.6.2) | Like RDS | ✅ | ✅ | ✅ | ✅ | No | 35 days (backups) | RDS Proxy (per ACU-hr for Serverless v2) | **~$185/mo** at 2 ACU always-on + 100 GB, plus I/O | Same as RDS | Alternative at larger scale |
| **Neon** | Yes (default; 14–19) | Console/API roles inherit `neon_superuser` with **BYPASSRLS** → create via SQL | ❌ | ✅ | ✅ (cron, no bgw) | ✅ | ✅ (10–25/project) | Free 6 h; Launch 7 d; Scale 30 d | PgBouncer built-in, up to 10K pooled conns | **~$190/mo** Launch 2 CU always-on + 100 GB; Scale ~$359/mo | SOC 2, ISO 27001/27701 (Databricks), HIPAA on Scale; 8 AWS regions | **Alternative / dev-preview** |
| Supabase | **No (latest 17)** | Elevated `postgres`; verify app roles | ✅ | ✅ | ✅ | ✅ | Preview branches (paid) | 7 d Pro / 14 d Team | Supavisor (pooler) | Pro $25/mo + compute (Micro $10, Small $15, Medium $60) | SOC 2/ISO on Team; HIPAA add-on | **Avoid until PG 18** |
| **Crunchy Bridge** | Yes (16–19) | `postgres` superuser exists; app roles `NOBYPASSRLS`; pgaudit off for app role by default | ✅ | ✅ | ✅ | ✅ | Fork/clone (verify) | Continuous WAL (plan-dependent) | PgBouncer included Standard+ | **~$150/mo** Standard-8 + 100 GB; HA **~$290/mo** | SOC 2 Type 2, HIPAA; AWS/Azure/GCP | **Alternative (specialist)** |
| PlanetScale Postgres | Yes (17, 18.7; 19 preview) | Default `postgres` role has **BYPASSRLS**; no superuser | ❌ | ✅ | ✅ (`bgw`) | ✅ | ✅ (each branch billed) | **2 days default** | PgBouncer | **~$61/mo** PS-20 HA + 90 GB extra; PS-80 HA ~$159/mo | SOC 1/2 + HIPAA available; 12 AWS regions | Alternative (cost/branching); not primary |
| Tembo | n/a | n/a | n/a | n/a | n/a | n/a | n/a | n/a | n/a | n/a | n/a | **Avoid (shut down)** |
| TigerData (Timescale) | Yes (TimescaleDB 2.23+) | Standard PG roles; superuser restricted | ✅ (verify) | ✅ | ✅ | ✅ | Fluid preview | 3 days entry | Managed pooling | From **$30/mo** compute + **$0.177/GiB-mo** storage | SOC 2 (Scale/Enterprise), HIPAA (Enterprise) | Niche (analytics), not primary |
| AlloyDB | Yes | Standard PG; IAM | ✅ | ✅ | ✅ | ✅ | No | Continuous | Managed | **~$162/mo** zonal 2 vCPU/8 GB; HA ~$324/mo | GCP compliance; GCP regions | Avoid (cross-cloud) |
| Cloud SQL | Yes (19 preview) | Standard PG; IAM | ✅ | ✅ | ✅ | ✅ | No | PITR | Managed | **~$101/mo** single 2 vCPU/8 GB; HA ~$202/mo | GCP compliance; GCP regions | Avoid (cross-cloud) |

*Notes:* ✅/❌ reflect whether the extension appears in the provider's current supported-extension documentation as of 2026-12-17; exact versions vary by PG minor. RDS/Aurora include `pgAudit`, `pg_cron`, `pg_partman`, and `pgvector` in their PG 18 extension tables. Crunchy Bridge and Supabase extension lists were verified from their docs; PlanetScale's list has no `pgaudit`; Neon's catalog has no `pgaudit`. TigerData `pgaudit` is marked "verify" because the pricing/extension list was not exhaustively fetched.

**Key discrepancies / marketing-vs-docs findings (Postgres):**
- **Neon** markets role management and RLS support, but its docs reveal that Console/API-created roles carry `neon_superuser` with `BYPASSRLS`. This is a real footgun for RLS-first products; create roles via SQL and test.
- **PlanetScale** sells Postgres but published a blog in April 2026 arguing *against* relying on RLS; its default role also has `BYPASSRLS`, and `pgaudit` is absent. Marketing "Postgres" does not mean "RLS-first friendly".
- **Supabase** markets itself as a Postgres platform but is still on PG 17; its "Postgres 18" absence is easy to miss on generic comparison pages.
- **Crunchy Bridge** pricing page says "starting at $10/mo" while the docs list Hobby-0 at **$9/mo**; Hobby is explicitly not production-grade (no PgBouncer, no HA, no SLA, best-effort monitoring/audit).
- **Aurora** Serverless v2 now advertises "starting capacity 0 ACU" (scale to zero), but a production instance must still keep a minimum capacity while serving; do not budget as if it is always at zero.

---

## 4. Redis / Valkey (RunBudget atomic counters)

**What Cadelora needs:** atomic Lua counters (`EVAL`/`EVALSHA`) for monthly worker-minute and concurrency slots, fast in-region reads/writes (sub-ms to low single-digit ms), high availability with failover, TLS/auth, persistence or reconstructability, and low cost at small scale. `RunBudget` is on the job dispatch hot path, so **network hops and per-command pricing matter more than raw feature breadth**.

### 4.1 AWS ElastiCache for Valkey — **Recommended**

- **Engines:** ElastiCache supports **Valkey** and **Redis OSS**. AWS positions Valkey as the lower-cost option (33% lower serverless pricing, 100 MB minimum storage vs 1 GB for Redis OSS).
- **Lua / commands:** ElastiCache documents `EVAL`, `EVALSHA`, `EVAL_RO`, `EVALSHA_RO`, `SCRIPT LOAD/EXISTS/FLUSH/KILL` among supported commands for serverless caches; node-based clusters support standard Redis/Valkey scripting. `RunBudget` Lua scripts are portable as-is (no provider-specific APIs). ([Supported commands](https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/SupportedCommands.html))
- **Clustering / persistence:** cluster mode with shards/replicas; Multi-AZ with automatic failover; AOF and snapshots for node-based; in-VPC deployment, KMS encryption at rest, TLS in transit, IAM auth (Valkey/Redis OSS).
- **Pricing (us-east-1, verified via AWS Price List API, 2026-12-17):**
  - Node-based Valkey: `cache.t4g.small` **$0.0256/hr (~$18.69/mo)**, `cache.t4g.medium` **$0.052/hr (~$37.96/mo)**, `cache.m7g.large` **$0.1264/hr (~$92.27/mo)**, `cache.r7g.large` **$0.1752/hr (~$127.90/mo)**.
  - Node-based Redis OSS: `cache.t4g.small` **$0.032/hr (~$23.36/mo)**, `cache.t4g.medium` **$0.065/hr (~$47.45/mo)**, `cache.m7g.large` **$0.158/hr (~$115.34/mo)**.
  - **Serverless Valkey:** **$0.084/GB-hr** data stored (minimum **100 MB**), **$0.0023 per million ECPUs**; **Serverless Redis OSS:** **$0.125/GB-hr** (minimum **1 GB**), **$0.0034 per million ECPUs**; backups **$0.085/GB-mo**.
- **Fit / verdict:** Best fit: same region/VPC as EKS, predictable node pricing, Multi-AZ, Lua, no data leaves AWS, and no per-command metering on node-based clusters. For production, use at least primary + replica across AZs (`cache.t4g.medium` × 2 ≈ **$75.92/mo (calc)**) with AOF; for dev, a single `cache.t4g.small` or serverless. **Caveat:** in cluster mode, multi-key Lua scripts require all keys in the same hash slot — either use a single shard (fine for RunBudget's small keyspace) or hash-tag keys (`{org_id}`). Test failover behavior in staging; counters are rebuildable from `cadelora.usage_events` if lost, so ElastiCache (not MemoryDB) is usually sufficient.

### 4.2 Amazon MemoryDB — **Alternative (durable counters)**

- **What it is:** durable, Redis/Valkey-compatible in-memory database with a Multi-AZ transactional log; survives node/AZ failure without losing writes.
- **Pricing (us-east-1 Price List API):** Valkey `db.t4g.small` **$0.0336/hr (~$24.53/mo)**, `db.t4g.medium` **$0.0679/hr (~$49.57/mo)**; Redis OSS `db.t4g.small` **$0.048/hr (~$35.04/mo)**, `db.t4g.medium` **$0.097/hr (~$70.81/mo)**; data written **$0.04/GB (Valkey)** vs **$0.20/GB (Redis OSS)**; snapshots **$0.021/GB-mo**.
- **Fit / verdict:** Choose if losing RunBudget counters on a failover is unacceptable *and* rebuilding from Postgres is too slow. For Cadelora, `cadelora.usage_events` is authoritative, so MemoryDB is a nice-to-have durability upgrade, not the default. Slightly higher write latency than ElastiCache; still single-digit ms.

### 4.3 Redis Cloud (Redis, Inc.) — **Alternative (multi-cloud / Active-Active)**

- **Pricing (redis.io/pricing, 2026-12-17):** Free **30 MB** shared, single DB, best-effort SLA/community support; **Essentials from $0.007/hr ($5/mo)** — shared deployment, 250 MB–100 GB RAM+SSD, single DB, up to 99.99% uptime target, basic support; **Pro from $0.014/hr with a $200/month minimum** — dedicated cloud deployment, unlimited RAM, multiple DBs, Active-Active multi-region, private connectivity; Enterprise/on-prem custom. ([Redis pricing](https://redis.io/pricing/))
- **Compliance:** Trust Center lists SOC 2 Type 2, ISO 27001, ISO 42001, HIPAA, GDPR, CCPA, PCI (verify exact scope for your plan). ([Redis Trust Center](https://trust.redis.io/))
- **Fit / verdict:** Great if Cadelora needs Active-Active across regions or runs multi-cloud; overkill and pricier than ElastiCache for a single-region AWS/EKS deployment. Note the **$200/mo Pro minimum** — easy to miss if you only look at "$0.014/hr".

### 4.4 Upstash Redis — **Avoid as RunBudget primary; acceptable for dev/edge**

- **Pricing (Upstash docs, 2026-12-17):** **Free:** 250 MB, **500K commands/month**, 10 GB bandwidth, 10K commands/sec, 1 DB, no credit card. **Pay-as-you-go:** **$0.20 per 100K commands**, **$0.25/GB-mo storage** (counted on every replica), 200 GB bandwidth free then **$0.03/GB**, max data 100 GB. Fixed plans exist (see upstash.com/pricing/redis). ([Upstash billing](https://upstash.com/docs/redis/overall/billing))
- **Durability / Lua:** Upstash keeps data in memory **and** block storage (persistence always on); idle entries are evicted from memory and reloaded from disk on access. `EVAL` is supported, but **by default a script takes a global lock** (no other command runs while it executes); the `#!lua flags=allow-key-locking` shebang enables per-hash-tag locking. Scripts touching undeclared keys can stall the whole database while loading from disk. ([Upstash durable storage](https://upstash.com/docs/redis/features/durability), [Upstash EVAL](https://upstash.com/docs/redis/commands/scripting/eval))
- **SLA:** 99.99% monthly uptime SLA **only** with the **Prod Pack add-on or Enterprise plan**; Free/PAYG have no SLA. ([Upstash SLA](https://upstash.com/docs/common/help/sla))
- **Fit / verdict:** Excellent DX and generous free tier, but the wrong economics/latency profile for a hot-path `RunBudget` at scale: per-command pricing scales linearly (100M commands/month ≈ **$200/mo** just for commands), disk-backed eviction adds tail-latency risk, and the default global Lua lock serializes scripts. Use it for local/dev rate limiting, edge prototypes, or non-critical caching — not as the production concurrency gate.

### 4.5 Redis/Valkey comparison

| Option | Lua | Clustering | Persistence | Entry price | Main caveat | Verdict |
|---|---|---|---|---|---|---|
| **ElastiCache Valkey (node)** | ✅ `EVAL`/`EVALSHA` | ✅ cluster mode, Multi-AZ | AOF/snapshots | `t4g.small` **$18.69/mo**, `t4g.medium` **$37.96/mo** | Cluster-mode Lua keys must share a slot; VPC-bound | **Recommended** |
| ElastiCache Valkey (serverless) | ✅ | Managed | AWS-managed | **$0.084/GB-hr + $0.0023/M ECPU**, min 100 MB | ECPU metering can be hard to predict at high QPS | Good for spiky/dev |
| MemoryDB (Valkey) | ✅ | ✅ Multi-AZ | Durable Multi-AZ log | `db.t4g.small` **$24.53/mo**, data written $0.04/GB | Slightly higher latency, more expensive | Alternative if durability required |
| Redis Cloud | ✅ | ✅ Active-Active | ✅ | Free 30 MB; Essentials **$5/mo**; Pro **$200/mo minimum** | Pro minimum; extra vendor | Alternative (multi-cloud) |
| Upstash Redis | ⚠️ global lock by default | Replicated | Memory+disk | Free 250 MB/500K cmds; **$0.20/100K cmds** | Per-command cost, tail latency, SLA only with Prod Pack | Dev/edge only |

---

## 5. Event bus / streaming

**What Cadelora needs:** transactional outbox publication (email delivery, quota/dunning alerts, GDPR erasure fan-out, webhooks/events), durable consumers, replay for recovery, ordering where it matters, DLQ/redelivery, low ops, and low cost. Cadelora already runs **NATS JetStream** in its architecture, so the bar for replacing it is high.

### 5.1 NATS JetStream (self-hosted) — **Recommended**

- **License/governance:** Apache-2.0; NATS was accepted to CNCF in 2018 and **graduated on 2026-11-02**. Synadia assigned NATS trademarks to the Linux Foundation in 2025. ([CNCF NATS](https://www.cncf.io/projects/nats/), [CNCF/Synadia announcement](https://www.cncf.io/announcements/2025/05/01/cncf-and-synadia-align-on-securing-the-future-of-the-nats-io-project/))
- **Delivery semantics:** streams support **Limits** (retain until size/age limits; replay from any point), **Interest** (retain until every interested consumer acks), and **WorkQueue** (retain until the first consumer acks) retention policies. Durable consumers, ack/nack, max-deliver, replay by sequence/time, and dedup via `Nats-Msg-Id` (default **2-minute duplicate window**) are supported. ([NATS retention policies](https://docs.nats.io/learn/jetstream/retention-policies), [NATS first stream](https://docs.nats.io/learn/jetstream/your-first-stream))
- **Ops/cost:** single binary; clustering via Raft; file storage on PVC/EBS; runs on EKS with a StatefulSet/Helm chart; cost is compute + EBS only (a small 3-node JetStream cluster can fit in modest requests; no license fee). Operational burden: backups, monitoring (stream limits, consumer lag, pending messages), version upgrades, and capacity planning for file storage.
- **Fit / verdict:** Keep it. It is already in Cadelora's compose/architecture, has no per-message fee, supports replay and durable consumers, and avoids adding a second messaging vendor. **Design notes:** (1) use the outbox table as the source of truth and publish with idempotent `Nats-Msg-Id` keys; (2) use `WorkQueue` for email jobs, `Limits` for event history/audit fan-out; (3) configure explicit `MaxAge`/`MaxBytes` and alert on consumer pending; (4) for DLQ, use max-deliver + advisory/consumer or a dedicated dead-letter stream; (5) run 3 replicas across AZs for production, and test restore.

### 5.2 Synadia Cloud (managed NATS) — **Alternative (managed escape hatch)**

- **Pricing (docs.synadia.com/cloud/pricing, 2026-12-17):** **Personal free** (2 accounts, 10 connections, 100 subs/conn, 2 leaf nodes, 1 MiB max message, 10 GiB network data, 5 GiB standard storage, 10 standard streams, 100 standard consumers/stream, no HA storage); **Starter $49/mo** (3 accounts, 100 connections, 1,000 subs/conn, 3 leaf nodes, 1 MiB, 100 GiB, 10 GiB standard + 1 GiB HA storage, 20 standard streams, 200 consumers/stream, 2 HA streams); **Pro $199/mo** (10 accounts, 1,000 connections, 10,000 subs/conn, 10 leaf nodes, 2 MiB, 1 TiB, 50 GiB standard + 10 GiB HA, 25 streams, 500 consumers/stream, 10 HA streams); **Enterprise custom** (SLA, design review). ([Synadia Cloud pricing](https://docs.synadia.com/cloud/pricing))
- **Fit / verdict:** The cleanest exit from self-managed JetStream if Cadelora's team does not want to operate NATS: same API/client semantics, no re-architecture. Trade-offs: data leaves your VPC/account, adds a vendor relationship and per-tier limits (streams/consumers/connections), and HA storage is metered. Keep self-hosted for cost/control now; revisit if NATS ops becomes a bottleneck or if Cadelora needs global multi-region NATS without running it.

### 5.3 AWS SQS / SNS / EventBridge — **Alternative (edge adapters, not outbox core)**

- **SQS:** standard queues **$0.40 per million requests**, FIFO **$0.50 per million requests**; **1 million requests/month free** (shared across regions, excluding GovCloud). Payload chunking: each 64 KB chunk counts as a request; 1 MiB max per request (up to 10 messages per batch). At-least-once, visibility timeout, DLQ, FIFO ordering per message group with 5-minute dedup. **No replay** of consumed messages. ([SQS pricing](https://aws.amazon.com/sqs/pricing/))
- **SNS:** first 1 million requests/month free, then **$0.50 per million**; HTTP/S notifications, fan-out to SQS/Lambda; FIFO topics. ([SNS pricing](https://aws.amazon.com/sns/pricing/))
- **EventBridge:** **Classic custom event bus $1.00 per million custom events** (ingestion and delivery, per the classic examples; free tier applies to scheduled rules). A **new enhanced custom event bus (launched September 2026)** is priced by data volume: example **$0.18/GB ingress + $0.05/GB egress**; features include built-in storage, ordered delivery, 10,000+ subscriptions, archive/replay, managed event evaluation, JSONata transforms, content-based dedup. ([EventBridge pricing](https://aws.amazon.com/eventbridge/pricing/))
- **Fit / verdict:** Good for AWS-native glue — e.g., outbox publisher → SQS FIFO for email, SNS for fan-out, EventBridge for external/webhook event routing with archive/replay. But SQS has no replay and FIFO throughput/dedup semantics are narrower than JetStream; adopting it as the core bus duplicates Cadelora's existing NATS investment. Use it as an **edge adapter** if Cadelora needs AWS-native delivery targets or wants a managed buffer in front of webhooks.

### 5.4 Confluent Cloud — **Avoid at current stage**

- **Pricing (confluent.io/pricing, 2026-12-17):** **Basic** starts at $0/mo — first eCKU free, then **$0.14/eCKU-hr**, data in/out **$0.05/GB**, storage **$0.08/GB-mo**; **Standard** ~**$385/mo** starting — **$0.75/eCKU-hr**, data in/out $0.035–0.050/GB; **Enterprise** ~**$895/mo** starting — **$1.75–2.25/eCKU-hr**, private networking, GBps scale; **Freight** $2.25/eCKU-hr, minimum 2 eCKUs, ~$2,300/mo starting. Clusters can scale to zero when unused; estimates assume ~70% utilization. ([Confluent pricing](https://www.confluent.io/pricing/))
- **Fit / verdict:** Kafka's ecosystem (Connect, Schema Registry, ksqlDB/Flink, replay by offset, partitioning) is powerful, but Cadelora's outbox/event volume does not need it yet, and the jump from "Basic $0" to a production-grade Standard cluster (~$385/mo) plus egress/storage is significant. Also adds Kafka operational/schema concepts to a Go team already using NATS. Revisit only if Cadelora needs Kafka-native integrations/CDC at scale.

### 5.5 Amazon MQ for RabbitMQ — **Avoid at current stage**

- **Pricing (us-east-1 Price List API):** RabbitMQ `mq.m5.large` single-instance **$0.288/hr (~$210.24/mo)**, 3-node cluster **$0.864/hr (~$630.72/mo)**; `mq.m7g.large` single **$0.2734/hr (~$199.58/mo)**, 3-node **$0.8201/hr (~$598.67/mo)**; storage and data transfer extra. ([Amazon MQ pricing](https://aws.amazon.com/amazon-mq/pricing/))
- **Fit / verdict:** Managed RabbitMQ gives AMQP, quorum queues, DLX/TTL, but it is a per-broker-hour cost with broker-level ops and a second messaging system. No reason to add it while NATS JetStream is already present. Only if a customer/integration requires AMQP 0-9-1.

### 5.6 Google Cloud Pub/Sub — **Avoid for AWS-first**

- **Pricing (cloud.google.com/pubsub/pricing):** throughput **$40/TiB** after the first **10 GiB/month** free (Message Delivery Basic SKU); storage for retained messages extra; ordering keys, dead-letter topics, replay/seek, retention up to 31 days. ([Pub/Sub pricing](https://cloud.google.com/pubsub/pricing))
- **Fit / verdict:** Excellent managed messaging, but cross-cloud from AWS/EKS adds egress, latency, and a second IAM model. Not recommended unless Cadelora is on GCP.

### 5.7 Upstash Kafka — **Avoid (discontinued)**

- Upstash announced the deprecation of Upstash Kafka on **2024-09-06**, stopped accepting new users, and said support would end in six months (~March 2025), pivoting to QStash/Upstash Workflow. Upstash's current pricing page lists Redis, Vector, QStash, Workflow, Box, and Blob — **no Kafka**. ([Upstash deprecation announcement](https://upstash.com/blog/workflow-kafka), [Upstash pricing](https://upstash.com/pricing))
- **Verdict:** Do not consider. QStash/Workflow are HTTP-based task/messaging services, not a drop-in Kafka/JetStream replacement for Cadelora's outbox.

### 5.8 Event bus comparison

| Option | Durable consumers | Replay | Ordering | DLQ | Entry cost | Ops | Verdict |
|---|---|---|---|---|---|---|---|
| **NATS JetStream self-host** | ✅ durable, ack/nack, max-deliver | ✅ by seq/time | Per-stream/subject; ordering by consumer | Via max-deliver/advisory or DLQ stream | Compute + EBS only | Moderate (you run it) | **Recommended** |
| Synadia Cloud | ✅ | ✅ | Same as NATS | Same | Free Personal; **$49/mo** Starter; **$199/mo** Pro | Low | Alternative (managed) |
| AWS SQS | ✅ (visibility timeout) | ❌ | FIFO per message group (5-min dedup) | ✅ native DLQ | **$0.40/M** standard, **$0.50/M** FIFO; 1M free | Very low | Edge adapter |
| AWS SNS / EventBridge | ✅ (SNS) / archive-replay (EB) | EB archive/replay | EB ordered delivery (enhanced bus) | ✅ | SNS **$0.50/M**; EB Classic **$1.00/M**; enhanced bus by GB | Very low | Edge/fan-out |
| Confluent Cloud | ✅ | ✅ (retention/offset) | Per partition | ✅ | Basic $0 + $0.14/eCKU-hr; Standard ~$385/mo | Medium | Overkill now |
| Amazon MQ RabbitMQ | ✅ (quorum queues) | Limited (message TTL/DLX) | Per queue/consumer | ✅ DLX | **$210/mo** single `m5.large`; **$631/mo** 3-node | Medium | Avoid now |
| Google Pub/Sub | ✅ | ✅ (seek, 31-day retention) | Ordering keys | ✅ | **$40/TiB** after 10 GiB free | Low (but cross-cloud) | Avoid on AWS |
| Upstash Kafka | n/a | n/a | n/a | n/a | n/a | n/a | **Avoid (sunset)** |

---

## 6. Secrets management

**What Cadelora needs:** provider secrets (Archil/Modal/Fly/E2B/etc.) held only in `cadelora-api`/`cadelora-admin`, DB credentials for five roles, Stripe/webhook signing secrets, encryption keys for provider credentials at rest, rotation, audit trail, and Kubernetes injection with least privilege. Cadelora's architecture already says "vault/KMS refs"; the question is which vault.

### 6.1 AWS Secrets Manager + AWS KMS + External Secrets Operator — **Recommended**

- **AWS Secrets Manager pricing:** **$0.40 per secret per month** (prorated hourly) + **$0.05 per 10,000 API calls**; no charge for new versions created by rotation. Rotating DB credentials weekly is supported (native RDS rotation or custom Lambda rotation). ([Secrets Manager pricing](https://aws.amazon.com/secrets-manager/pricing/))
- **AWS KMS pricing:** **$1/key/month** (symmetric, asymmetric, HMAC, multi-Region primary/replica, imported material); automatic/on-demand rotations add $1/month for the first and second rotation, capped; API requests **~$0.03 per 10,000** (list; first **20,000 requests/month free**). ([KMS pricing](https://aws.amazon.com/kms/pricing/))
- **External Secrets Operator (ESO):** free open-source Kubernetes operator (CNCF incubation applicant/community project) that syncs AWS Secrets Manager, Vault, GCP/Azure secret managers into Kubernetes `Secret` objects via `ExternalSecret`/`SecretStore`/`ClusterSecretStore`; AWS provider supports IAM role assumption (`spec.provider.aws.role`) for least privilege. ([ESO intro](https://external-secrets.io/main/), [ESO AWS provider](https://external-secrets.io/latest/provider/aws-secrets-manager/), [CNCF incubation issue](https://github.com/cncf/toc/issues/1486))
- **Fit / verdict:** Best fit for AWS/EKS: IRSA-scoped pods read only the secrets they need; CloudTrail logs access; KMS encrypts provider credentials; rotation is built in; no additional vendor or per-seat cost. Estimated cost for 10–30 secrets: **$4–$12/mo** plus negligible API calls. **Design notes:** (1) namespace-scoped `SecretStore` per service, not one cluster-wide store with broad IAM; (2) do not sync all secrets into env vars by default — mount as files or inject only what the process needs; (3) use separate KMS keys per environment/tenant tier where appropriate; (4) enable automatic rotation for DB credentials and test rollback; (5) never put secrets in `cadelora.*` tables, logs, or prompt context.

### 6.2 HashiCorp Vault (IBM) — **Later / enterprise**

- **Status:** HashiCorp is part of IBM (acquisition completed 2025-02-27); HashiCorp's PAYG price table lists **"IBM Vault Dedicated"**. **Vault Community Edition** is free (KV, dynamic DB secrets, PKI, transit, policies, audit logging, auto-unseal with cloud KMS) but lacks namespaces, DR/performance replication, Sentinel, HSM seal wrapping, and official support. **Vault Enterprise** is quote-based (priced mainly by clients). **HCP Vault Dedicated** PAYG: Development cluster **$0.61644/hr**; **Small cluster $1.57799/hr (Essentials) / $1.84299/hr (Standard)** ≈ **$1,152–$1,345/mo**; Medium **$3.16–$3.69/hr**; Large **$7.49–$9.41/hr**. ([IBM/HashiCorp pricing](https://www.ibm.com/products/hashicorp/pricing), [Vault pricing explainer](https://hola.tech/hashicorp-vault-pricing-explained/))
- **Fit / verdict:** Vault is powerful for dynamic DB credentials, PKI, and multi-cloud secret brokering, but **HCP Vault Dedicated is ~$1.1k+/mo at entry** and self-hosted Vault is a nontrivial HA/upgrade/backup responsibility. At Cadelora's stage, Secrets Manager + KMS covers the need at a fraction of the cost. Revisit if Cadelora needs dynamic short-lived DB creds across clouds, Vault's transit/KMS API as a product feature, or enterprise customers mandate Vault.

### 6.3 Doppler — **Alternative (UX-first SaaS)**

- **Pricing (doppler.com/pricing):** **Developer** free for 3 users, **$8/mo per additional user** (CLI, service tokens, 3-day activity logs, config syncs up to 5); **Team $21/mo per user** (change requests, SAML SSO, identity-based auth, RBAC, environment-scoped roles; 14-day trial); Enterprise custom. "AI agents and non-human identities ride free" per Doppler's page. ([Doppler pricing](https://www.doppler.com/pricing))
- **Fit / verdict:** Excellent developer experience for human/CI secrets and config syncs across environments; integrates with Kubernetes/CI. But it is a second SaaS control plane for secrets, per-seat costs grow with team, and Cadelora still needs KMS for encryption-at-rest/provider credential custody. Could be a nice **developer-facing/CI secrets layer** alongside Secrets Manager, not the runtime root of trust.

### 6.4 Infisical — **Alternative (self-host / open-source preference)**

- **Pricing (infisical.com/pricing):** **Free** $0 forever, up to **5 identities**, unlimited projects, 100+ integrations, secret sharing/references/imports/overrides, 2FA; **Pro $20/identity/month** (billed annually, save 13%) — access controls, secret rotation, SAML SSO, 30-day audit log retention, secret versioning, point-in-time recovery; **Advanced** and **Enterprise** tiers; self-hosting or dedicated infrastructure available (Community edition is open source; Enterprise adds paid features). An "identity" is any human or machine that authenticates. ([Infisical pricing](https://infisical.com/pricing))
- **Fit / verdict:** Good option if Cadelora wants an open-source, self-hostable secrets platform or strong developer UX. **Pricing scales per identity** — with many services/machine identities, this can become expensive quickly; count identities before committing. Self-hosted Infisical shifts HA/backup/upgrade work onto Cadelora. Also still needs a KMS/root key strategy.

### 6.5 Secrets comparison

| Option | Pricing | Self-host | K8s integration | Rotation | Verdict |
|---|---|---|---|---|---|
| **AWS Secrets Manager + KMS + ESO** | **$0.40/secret/mo + $0.05/10K calls**; KMS **$1/key/mo** + requests (20K/mo free) | KMS/Secrets Manager are AWS-managed; ESO is OSS | ESO native (IRSA, `SecretStore`) | Native RDS rotation + Lambda/custom | **Recommended** |
| HashiCorp/IBM Vault | Community free; HCP Dedicated Small **~$1.58/hr (~$1,150/mo)**; Enterprise quote | ✅ Community/Enterprise | Vault Agent/ESO | Dynamic DB creds, PKI | Later/enterprise |
| Doppler | Developer free 3 users, **$8/user/mo** extra; Team **$21/user/mo** | ❌ (SaaS) | CLI/Operator/integrations | Yes | Alternative (human/CI) |
| Infisical | Free up to 5 identities; Pro **$20/identity/mo** annual; Enterprise custom | ✅ Community/Enterprise | Operator/CLI | Yes (Pro+) | Alternative (OSS/self-host) |

---

## 7. Hosting / orchestration and delivery

### 7.1 AWS EKS vs ECS/Fargate — **EKS recommended; ECS/Fargate alternative**

- **EKS pricing (aws.amazon.com/eks/pricing):** **$0.10 per cluster per hour (~$73/mo)** for standard Kubernetes version support; **$0.60/cluster-hr** during extended support (standard + $0.50); **Provisioned Control Plane** tiers add **$1.65/hr (XL)**, **$3.40/hr (2XL)**, **$6.90/hr (4XL)**, **$13.90/hr (8XL)**; **EKS Auto Mode** charges a per-instance management fee **on top of EC2** (varies by instance type; contact AWS above 150 nodes). Worker nodes are billed at EC2 rates (On-Demand/Spot/RI/Savings Plans), plus EBS and cross-AZ traffic. ([EKS pricing](https://aws.amazon.com/eks/pricing/))
- **AWS Fargate:** **$0.000011244 per vCPU-second = $0.04048/vCPU-hr**, **$0.000001235 per GB-second = $0.004446/GB-hr** (Linux/x86, us-east-1); ephemeral storage **$0.0000000308/GB-s ≈ $0.000111/GB-hr**; ARM and Spot pricing differ (Fargate Spot up to ~70% off, ECS only). ([Fargate pricing](https://aws.amazon.com/fargate/pricing/))
- **EKS fit:** Cadelora already has multiple Go services, Postgres/Redis/NATS, workers, and a React console; EKS gives consistent deployment, IRSA, HPA/Karpenter, Argo CD/Rollouts, Helm, and portability. Enterprise-ready (SOC/HIPAA/FedRAMP inherited from AWS, plus EKS controls). Cost/complexity: cluster fee + nodes + platform engineering. Use **Karpenter** with Spot for workers and On-Demand for control-plane services; consider EKS Auto Mode only after checking its per-instance fee vs Karpenter.
- **ECS/Fargate fit:** No cluster fee, simpler mental model, IAM task roles, ALB/Service Connect; good if the team is small and wants less Kubernetes surface. At steady state, Fargate per-vCPU/GB pricing can be higher than EC2 Savings Plans/Spot; less ecosystem for Argo Rollouts/Helm; NATS StatefulSet/PVC patterns are more natural on EKS. **Verdict:** EKS primary; ECS/Fargate is a legitimate fallback if Kubernetes operational burden becomes the bottleneck.

### 7.2 Google GKE — **Avoid for AWS-first**

- **Pricing:** **$0.10/cluster/hr** for all clusters; free tier gives **$74.40/month credit** (equivalent to one free Autopilot or zonal Standard cluster); Autopilot pods billed by resource requests; extended release channel adds fees during extended support. ([GKE pricing](https://cloud.google.com/kubernetes-engine/pricing))
- **Verdict:** Excellent Kubernetes, but Cadelora's data layer (RDS/ElastiCache/NATS/S3) is on AWS; running GKE would create cross-cloud database traffic and duplicate IAM/network/observability. Choose GKE only if Cadelora moves the data layer to GCP (Cloud SQL/AlloyDB/Memorystore/Pub/Sub).

### 7.3 Fly.io, Render, Railway, Northflank — PaaS alternatives

| Provider | Verified pricing | Compliance | Fit / verdict |
|---|---|---|---|
| **Fly.io** | Smallest always-on Machine `shared-cpu-1x` 256 MB **$2.19/mo**; 512 MB $3.69; 1 GB $6.70; 2 GB $13.39; `performance-1x` 2 GB $33/mo; volumes **$0.15/GB-mo**; Free plan covers **$5/mo** usage; no platform fee. ([Fly pricing](https://docs.fly.io/about/pricing)) | SOC 2 report, BAA, DPA and Vanta integration now **free on all plans** (changelog 2026-11-18). ([Fly changelog](https://fly.io/changelog/ending-the-compliance-package-baas-and-soc2-freely-available/)) | Great DX/edge and Firecracker VMs; useful for **sandbox/edge** workloads, not the primary VPC-native control plane. No native access to AWS RDS/ElastiCache without public/private networking; limited region/residency story vs AWS. **Avoid as core; possible sandbox provider.** |
| **Render** | **Hobby $0/mo + compute** (25 services, 5 GB bandwidth, single-service previews); **Pro $25/mo + compute** (unlimited users/services, 25 GB bandwidth, autoscaling, isolated environments, OIDC, PrivateLink, workspace audit logs); **Scale $499/mo + compute** (multiple workspaces, 1 TB bandwidth, HIPAA-compliant workspaces, SAML SSO/SCIM, advanced RBAC); Enterprise custom. ([Render pricing](https://render.com/pricing)) | SOC 2 Type 2, ISO 27001; HIPAA-enabled workspaces. ([Render compliance](https://render.com/docs/certifications-compliance)) | Excellent Heroku-like PaaS with managed Postgres/Key Value. But Cadelora needs VPC-native AWS data + EKS ecosystem; Render's Postgres/Redis are separate from RDS/ElastiCache. **Avoid as core; fine for marketing site/docs.** |
| **Railway** | **Hobby $5/mo minimum usage** (includes $5 credits; up to 48 vCPU/48 GB per service, 5 replicas, 5 GB storage); **Pro $20/mo minimum usage** (includes $20 credits; 1,000 vCPU/1 TB per service, 42 replicas); usage rates e.g. **$0.00000772/vCPU-sec** (~$20/vCPU-month) and memory rates listed; Enterprise custom. ([Railway pricing](https://railway.com/pricing)) | Trust Center lists SOC 2 Type 2, SOC 3, HIPAA. ([Railway Trust Center](https://trust.railway.com/)) | Fastest DX, but less enterprise governance/private networking and no VPC-native AWS data. **Avoid as core.** |
| **Northflank** | **Sandbox free** (2 services, 2 jobs, 1 database, up to **$20/mo** resources on Northflank Cloud, 1 BYOC cluster up to 12 vCPU/48 GB, always-on); **Pay-as-you-go from $0.01667/vCPU-hr**, no seat fees, billed per second; **BYOC** runs workloads in the customer's own cloud account/VPC/Kubernetes cluster; control plane on GCP London. ([Northflank pricing](https://northflank.com/pricing), [security/infrastructure](https://northflank.com/security)) | Verify current SOC 2/ISO scope on their trust page. | Interesting **BYOC PaaS** if Cadelora wants PaaS DX while keeping AWS data/network: run workloads in your own AWS account/VPC. Less mature ecosystem than EKS; evaluate as an alternative to ECS/EKS only if the team wants to avoid Kubernetes entirely. |

### 7.4 IaC, GitOps, CI/CD

- **Terraform vs OpenTofu:** HashiCorp Terraform is under IBM/HashiCorp (BSL license since 2023); **HCP Terraform Free** is limited to **500 managed resources**, with Essentials/Standard/Premium paid tiers. **OpenTofu** is a Linux Foundation project, MPL-2.0, drop-in replacement for Terraform, with **3,900+ providers and 23,600+ modules** and unique features (e.g., `-exclude` flag in v1.9). ([HCP Terraform plans](https://developer.hashicorp.com/terraform/cloud-docs/overview), [OpenTofu](https://opentofu.org/)) **Recommendation:** use **OpenTofu** with a remote state backend (S3 + DynamoDB lock) and CI plan/apply; avoid HCP Terraform's 500-resource cap or budget for it. If the team prefers Terraform Cloud, the cap is a real limit once you add EKS/RDS/ElastiCache/IAM/observability resources.
- **Argo CD + Argo Rollouts:** free OSS (Argo is a CNCF graduated project); GitOps sync + progressive delivery (canary/blue-green, analysis). **Akuity Platform Pro starts at $495/month** (1 Argo CD instance, 1 Kargo instance, insights, AI agents, 50 apps, 50 stages, 25M AI tokens); Enterprise custom. ([Akuity pricing](https://akuity.io/pricing)) **Recommendation:** self-host Argo CD + Rollouts on EKS now; managed Akuity only if you need enterprise support/insights and the $495/mo is justified.
- **GitHub Actions:** pricing model now uses **included compute as a dollar amount**: GitHub Free **$12/mo** included compute, Pro **$18**, Team **$18**, Enterprise Cloud **$300**; standard Linux 2-core is **$0.006/min** (so $12 ≈ 2,000 minutes), 1-core **$0.002/min**, arm64 2-core **$0.005/min**, 4-core **$0.012/min**, 8-core **$0.022/min**, 16-core **$0.042/min**; public repos free; self-hosted runners free. ([GitHub Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions), [runner pricing](https://docs.github.com/en/billing/reference/actions-runner-pricing)) **Recommendation:** GitHub Actions for CI (lint/test/build, OpenTofu plan, Argo image updates); add Depot when Docker builds dominate.
- **Depot:** free **500 container build minutes**; pay-as-you-go **$0.006/min** for base 2-vCPU Linux runner, **$0.04/min** for default 16-vCPU builder, plus $0.00005/sec/vCPU for additional sandbox compute. ([Depot pricing](https://depot.dev/pricing)) Fast remote Docker builders with cache; good fit for Go/React multi-stage builds.
- **Buildkite:** Free plan up to **5 users, 10 concurrent jobs, 2,000 Linux vCPU minutes/month**; **Pro $30 per active user/month**; self-hosted agents; 30-day trial. ([Buildkite pricing](https://buildkite.com/pricing/)) Good alternative if Cadelora wants self-hosted runners/agents at scale or needs stronger pipeline orchestration; overkill for a small team now.

### 7.5 Hosting/delivery comparison

| Option | Entry cost | Ops complexity | Enterprise/compliance | Fit for Cadelora |
|---|---|---|---|---|
| **EKS** | **$73/mo** cluster + EC2/Fargate workers | High (K8s platform) | AWS inherited + EKS controls | **Recommended** |
| ECS/Fargate | No cluster fee; **$0.04048/vCPU-hr + $0.004446/GB-hr** | Medium | AWS inherited | Alternative (simplicity) |
| GKE | **$73/mo** cluster; $74.40/mo free credit | High | GCP inherited | Avoid (cross-cloud) |
| Fly.io | From **$2.19/mo** per Machine; volumes $0.15/GB-mo | Low | SOC 2/BAA free on all plans | Sandbox/edge only |
| Render | Hobby $0 + compute; Pro **$25/mo** + compute; Scale **$499/mo** + compute | Low | SOC 2/ISO; HIPAA on Scale | Marketing/docs only |
| Railway | Hobby **$5/mo** min usage; Pro **$20/mo** min usage | Low | SOC 2/SOC 3/HIPAA | Not core |
| Northflank | Free Sandbox; PAYG **from $0.01667/vCPU-hr**; BYOC | Low–medium | Verify | Alternative (BYOC PaaS) |
| **OpenTofu** | Free OSS | Medium | n/a | **Recommended IaC** |
| HCP Terraform | Free up to **500 resources**; paid tiers | Low–medium | HashiCorp/IBM | Alternative |
| **Argo CD + Rollouts** | Free OSS (compute only) | Medium | n/a | **Recommended GitOps** |
| Akuity | Pro **$495/mo** | Low | Vendor SLA | Later |
| **GitHub Actions** | Free **$12/mo** compute; $0.006/min Linux 2-core | Low | GitHub/AWS | **Recommended CI** |
| Depot | Free 500 min; **$0.006/min** 2-vCPU; **$0.04/min** 16-vCPU | Low | Vendor | Recommended for builds |
| Buildkite | Free 5 users/2,000 vCPU-min; Pro **$30/user/mo** | Medium | Vendor/self-hosted agents | Alternative |

---

## 8. Risks, lock-in, and discrepancies

### 8.1 RLS and role-model traps (highest severity)
- **Neon:** Console/API-created roles inherit `neon_superuser` with `BYPASSRLS`. If Cadelora's `cadelora_api`/`cadelora_billing`/`cadelora_scheduler` roles are created that way, **every RLS policy is silently bypassed**. Create roles via SQL, never use `neondb_owner` for app traffic, and add a CI assertion:
  ```sql
  SELECT rolname, rolsuper, rolbypassrls FROM pg_roles
  WHERE rolname IN ('cadelora_api','cadelora_billing','cadelora_scheduler','cadelora_audit_ro','cadelora_migrator');
  -- expect rolsuper = false AND rolbypassrls = false for all five
  ```
- **PlanetScale:** default `postgres` role has `BYPASSRLS`; no superuser. Same CI assertion applies.
- **Crunchy Bridge:** `postgres` is a true superuser; `FORCE ROW LEVEL SECURITY` is required on every tenant table so table owners (`cadelora_migrator`) are also subject to policies. pgaudit is disabled by default for the application role — enable it explicitly.
- **RDS:** master is `NOSUPERUSER` and `rds_superuser` is not `BYPASSRLS`; still verify with the CI query above. Do not grant `rds_superuser` to app roles. Avoid connecting as the master from the app.
- **Supabase:** elevated `postgres` role; verify app roles with the same query if/when PG 18 lands.

### 8.2 Extension and feature lock-in
- **`pgaudit` is missing on Neon and PlanetScale.** If Cadelora's compliance evidence requires DB-level audit logs (not just app `cadelora.audit_*` tables + CloudTrail), those providers require an external log/audit strategy. RDS, Crunchy Bridge, and (once PG 18) Supabase offer it.
- **`pg_partman` background worker** is absent on Neon (use `pg_cron`); PlanetScale has `pg_partman_bgw`; RDS supports `pg_partman` (maintenance via `pg_cron`).
- **TimescaleDB/Aurora-specific features** (hypertables, continuous aggregates, Aurora Global Database, I/O-Optimized) increase exit cost. Keep them out of the core schema unless the business case is explicit.
- **RDS extension versions** are tied to engine versions; don't assume the latest community extension is available on day one.

### 8.3 Cost cliffs to model
- **Neon always-on compute:** Launch 2 CU 24/7 ≈ **$154.76/mo** + storage **$0.35/GB-mo**; Scale 2 CU ≈ **$324.12/mo**. Scale-to-zero only helps if workloads are actually idle. History storage ($0.20/GB-mo), extra branches ($1.50/branch-month), snapshots ($0.09/GB-mo), and egress above 500 GB ($0.09/GB) are easy to miss.
- **Aurora Serverless v2:** ACU-hours + I/O ($0.20/M requests) + storage ($0.10/GB-mo) + backups ($0.021/GB-mo); 2 ACU always-on is ~$175/mo before I/O.
- **RDS:** Multi-AZ doubles compute and gp3 storage; RDS Proxy is per vCPU-hour (min 2 vCPU, ~$21.90/mo for t4g.medium); backup storage beyond 100% of provisioned; Extended Support after PG 18 EOL (2031) jumps to $0.60/cluster-hr equivalents? (RDS Extended Support is a per-vCPU-hour charge — check the RDS pricing page for your instance class).
- **ElastiCache Serverless:** ECPU metering (1 ECPU per KB transferred; commands with extra vCPU time consume more) and minimum storage (100 MB Valkey vs 1 GB Redis OSS); node-based is easier to forecast.
- **Upstash Redis:** $0.20/100K commands — 100M commands/month = $200/mo; storage counted per replica; SLA requires Prod Pack/Enterprise.
- **Confluent Cloud:** Basic "$0" is not production-grade; Standard starts ~$385/mo; Enterprise ~$895/mo; egress and storage extra.
- **Amazon MQ:** per-broker-hour; HA 3-node cluster is ~3× single.
- **EKS:** $0.10/cluster-hr; extended Kubernetes support $0.60/hr; EKS Auto Mode management fee on top of EC2; Fargate is ~2× EC2 on-demand at steady state (model Savings Plans/Spot).
- **GitHub Actions:** included compute is now a dollar allowance ($12/mo Free ≈ 2,000 Linux 2-core minutes); larger runners and macOS ($0.062/min) burn it fast.
- **Cross-cloud:** AlloyDB/Cloud SQL/GKE/Pub/Sub from AWS add egress and latency; avoid unless committing to GCP.

### 8.4 Vendor viability and ownership
- **Tembo:** managed Postgres shut down in 2025 — avoid stale docs/blog posts.
- **Upstash Kafka:** discontinued (announced Sep 2024; support ended ~Mar 2025) — avoid.
- **Neon:** now part of **Databricks** (Neon docs cite Databricks' ISO 27001/27701 certifications); strong backing, but product direction may increasingly align with Databricks' AI/data platform. Keep standard PG portability.
- **HashiCorp:** part of **IBM** since Feb 2025; Vault price list now says "IBM Vault Dedicated"; HCP Terraform remains HashiCorp/IBM. OpenTofu is the neutral fallback.
- **Supabase:** PG 18 lag is a reminder to verify major-version support dates, not just "Postgres" marketing.
- **PlanetScale:** public anti-RLS stance is a strategic mismatch for Cadelora's RLS-first architecture; treat it as a cost/branching tool, not a security-model partner.

### 8.5 Data residency and compliance
- **RDS/Aurora:** pick the AWS region; data stays in-region/VPC; HIPAA BAA via AWS Artifact; SOC/ISO/PCI/FedRAMP; KMS CMKs; CloudTrail.
- **Neon:** project region fixed at creation (8 AWS regions; Azure regions deprecated). Moving regions requires a new project + migration. HIPAA only on Scale.
- **PlanetScale:** 12 AWS regions (plus Enterprise any-region 3-AZ); compliance reports via Trust Center; HIPAA BAA for qualifying customers.
- **Crunchy Bridge:** AWS/Azure/GCP; SOC 2 Type 2; HIPAA; private networking.
- **TigerData:** SOC 2 on Scale/Enterprise; HIPAA on Enterprise; GDPR.
- **Supabase:** Team/Enterprise for SOC 2/ISO; HIPAA add-on; PrivateLink.
- **Secrets Manager/KMS:** regional services; plan multi-region replicas for DR if needed (multi-Region KMS keys cost $1/mo each primary and replica).
- **NATS JetStream self-host:** data stays in your EKS/VPC; Synadia Cloud moves messaging data to Synadia's cloud (verify region/DPA).
- **PaaS (Fly/Render/Railway/Northflank):** verify region list, DPA/BAA, and whether data can stay in the same region as AWS RDS/ElastiCache. Fly's BAA/SOC 2 are now free on all plans, but the data-plane network path to AWS private resources is the bigger issue.

### 8.6 Marketing-vs-docs discrepancies found
1. **Neon roles:** marketing implies role-based isolation; docs show Console/API-created roles get `BYPASSRLS` via `neon_superuser`.
2. **PlanetScale Postgres:** positioned as a modern Postgres, but vendor blog recommends against RLS; `pgaudit` absent; default role has `BYPASSRLS`; PITR default 2 days.
3. **Supabase:** "Postgres" platform but no PG 18 (latest 17) as of 2026-12-17.
4. **Crunchy Bridge:** pricing page "from $10/mo" vs docs Hobby-0 $9/mo; Hobby lacks PgBouncer/HA/SLA.
5. **Confluent Cloud:** "Basic starting at $0/month" vs production Standard ~$385/mo; eCKU + egress/storage drive real cost.
6. **Upstash:** Redis pricing page no longer lists Kafka; Kafka was discontinued in 2025.
7. **GitHub Actions:** older docs/blogs say "2,000 minutes Free"; current billing expresses included compute as **$12/mo** (≈2,000 Linux 2-core minutes at $0.006/min).
8. **EventBridge:** page now leads with the **enhanced custom event bus (Sep 2026, GB-based pricing)**; the classic custom bus ($1.00/million events) is still documented further down. Pick deliberately.
9. **HCP Vault:** listed as "IBM Vault Dedicated" in the HashiCorp/IBM PAYG table; small cluster ~$1.58/hr — much higher than "starting at" impressions.
10. **RDS Proxy:** per-vCPU-hour with a 2-vCPU minimum, not a flat per-proxy fee; model it per instance class.

---

## 9. Migration and exit notes

### 9.1 PostgreSQL (provider → provider)
- **Logical migration path (preferred for minimal downtime):** provision target PG 18, create the five roles (`NOSUPERUSER NOBYPASSRLS`), create schema/tables/grants/policies, then use logical replication (`CREATE PUBLICATION`/`CREATE SUBSCRIPTION`) or a tool like `pgcopydb`/`pg_dump --jobs` for initial copy + CDC; cut over by stopping writes, draining replication, switching connection strings/DNS, and validating.
- **Offline path:** `pg_dump -Fc` → `pg_restore`; simpler for dev/staging; requires downtime proportional to data size.
- **What must be validated post-migration:**
  - `pg_roles`: all five roles have `rolsuper=false`, `rolbypassrls=false`.
  - `pg_class.relforcerowsecurity = true` for all tenant tables; `pg_policies` count matches.
  - Extensions and versions (`pg_extension`), especially `pg_cron` jobs, `pg_partman` config, `pgaudit` settings, `pgvector` indexes (reindex if needed).
  - Sequences/identity values, ownership, default privileges, schema `tb`, search_path.
  - Pooler behavior (transaction pooling, prepared statements, `SET LOCAL`), RLS with pooled connections.
  - Performance on high-write job/attempt/outbox paths; autovacuum/bloat settings; partition maintenance.
- **Provider-specific notes:**
  - **From RDS:** logical replication is supported; watch for RDS-specific roles/parameters and `rds_superuser` grants. Snapshot restore/Blue-Green is for RDS-to-RDS.
  - **From Neon:** use `pg_dump`/logical replication; remember Neon roles created via Console may be `BYPASSRLS` — recreate them properly on the target. Branching can rehearse cutovers cheaply. No `pgaudit` to migrate.
  - **From PlanetScale:** recreate roles without `BYPASSRLS`; check extension differences (no `pgaudit`); PITR/branch history does not migrate.
  - **To Neon:** create the five roles via SQL; enable `pg_cron` for `pg_partman`; no `pgaudit`; verify `neon_superuser` membership is not inherited by app roles.
  - **To Crunchy Bridge:** superuser makes extension migration easy, but enable pgaudit for app roles and verify HA failover.
- **Rehearsal:** use a Neon/PlanetScale branch or RDS snapshot-restored instance to test the full cutover and rollback; measure cutover downtime and pooler warm-up.

### 9.2 Redis / Valkey
- **Lua scripts** are portable (`EVAL`/`EVALSHA`), but cluster-mode requires key hash tags or a single shard. Keep `RunBudget` keys in one slot (e.g., `{quota}:org:...`) or use a non-clustered primary for the counters.
- **Migration:** RDB/AOF import where supported; or dual-write counters with a feature flag and rebuild from `cadelora.usage_events` (authoritative). Because counters are derivable, a cold migration with a short write freeze or dual-write is low risk.
- **Upstash → ElastiCache:** scripts using undeclared keys/global-lock assumptions must be rewritten to declare all keys in `KEYS`; test EVALSHA caching and script flushing.
- **Exit:** ElastiCache/Valkey and Redis Cloud are standard Redis APIs; MemoryDB is compatible; avoid provider-specific modules (RedisJSON/RediSearch) in `RunBudget`.

### 9.3 NATS JetStream
- **Streams/consumers are configuration:** export stream/consumer definitions (`nats stream info`, `nats consumer info`, or declarative config), recreate on target, and replay from a known sequence/time.
- **Self-host → Synadia Cloud:** same client/protocol; set up mirror/sourcing or dual-publish during transition; update credentials/NKey/JWT and subject namespaces.
- **Outbox safety:** keep the Postgres outbox as the source of truth; publisher marks rows sent only after JetStream ack; consumers are idempotent on `effect_key`/message ID. This makes bus migration or replay safe.
- **Backups:** JetStream file store backups (snapshot EBS/PVC or stream mirror); test restore.

### 9.4 Secrets
- **ESO abstraction** makes the store swappable: change `SecretStore`/`ClusterSecretStore` from AWS Secrets Manager to Vault/Doppler/Infisical with minimal app changes.
- **Migration steps:** export secret values via AWS API/CLI into the target (with audit), update ESO store, verify pods reload, rotate credentials after cutover (DB passwords, provider API keys), revoke old IAM/secret access, confirm CloudTrail/KMS logs.
- **KMS:** ciphertext encrypted with a KMS CMK is not portable across clouds/providers; re-encrypt provider credentials on migration. Keep a documented key-rotation/DR procedure (multi-Region keys if needed).

### 9.5 Hosting
- **Containerized Go/React + Helm/Kustomize + OpenTofu modules** keeps EKS ↔ ECS ↔ Northflank BYOC portable; avoid EKS-only CRDs in app manifests (Argo Rollouts can be replaced with ECS blue/green or plain Deployments).
- **Data gravity is the real lock-in:** moving compute is easy; moving RDS/ElastiCache/NATS/S3 is the project. Prefer same-region/same-VPC targets and test cross-AZ latency.
- **CI/CD:** GitHub Actions + OpenTofu + Argo is portable; Depot is a drop-in build accelerator; Buildkite only if self-hosted agents become necessary.

---

## 10. Final recommendation for Cadelora's stage

### 10.1 Recommended baseline (early SaaS, enterprise-ready, AWS/EKS)

| Layer | Choice | Why now | Monthly list estimate (calc) |
|---|---|---|---|
| Control plane compute | **EKS** (standard support) + Karpenter/Spot + On-Demand for critical services | VPC-native access to RDS/ElastiCache; IRSA; Argo; enterprise-ready | **$73/mo** cluster + EC2/Fargate workers (varies; model with Spot/Savings Plans) |
| PostgreSQL 18 | **RDS for PostgreSQL 18**, Multi-AZ `db.t4g.medium` (upgrade to `m7g.large` when needed), 100 GB gp3 | PG 18, pgaudit/pg_cron/pg_partman/pgvector, HIPAA-eligible, 35-day PITR, clean role model | **~$117/mo** (`t4g.medium` Multi-AZ + 100 GB gp3); Single-AZ dev/staging **~$59/mo** |
| Pooling | Start with PgBouncer on EKS or driver-side pooling; add **RDS Proxy** only when connection churn requires it | Avoid per-vCPU Proxy cost until measured | RDS Proxy ≈ **$21.90/mo** for 2 vCPU when enabled |
| Redis / RunBudget | **ElastiCache for Valkey**, Multi-AZ (`cache.t4g.medium` primary + replica), AOF, TLS/IAM auth | Sub-ms Lua counters in-VPC; predictable node pricing | **~$75.92/mo** (2 × `t4g.medium`) |
| Event bus | **NATS JetStream** self-hosted on EKS (3 replicas, EBS PVCs) | Already in stack; replay/durable consumers; no per-message fee | Compute/EBS only (within cluster estimate) |
| Secrets | **AWS Secrets Manager + KMS + ESO** (IRSA-scoped `SecretStore`s) | Least privilege, rotation, CloudTrail; no new vendor | **~$4–$12/mo** for 10–30 secrets + negligible API calls |
| IaC / GitOps | **OpenTofu** (S3 state + DynamoDB lock) + **Argo CD + Argo Rollouts** | Portable, no HCP Terraform 500-resource cap, progressive delivery | Free OSS (compute only) |
| CI / builds | **GitHub Actions** + **Depot** when Docker builds are slow | Free $12/mo compute; $0.006/min 2-vCPU; fast cached builds | **$0–$50/mo** depending on build volume |
| Dev/preview DB | Optional **Neon Launch** project/branches (PG 18) for preview environments | Cheap branching/scale-to-zero; isolate preview workloads from prod RDS | Usage-based; a 0.25 CU idle branch + small storage is typically low tens of dollars/month |

**Estimated core infra floor:** roughly **$270–$400/mo** for cluster + RDS Multi-AZ + ElastiCache Multi-AZ + secrets (excluding worker EC2/Fargate compute, backups beyond included, observability, egress, and sandbox/worker workloads). A cost-optimized early setup (Single-AZ RDS for non-prod, single-AZ Valkey, Spot nodes) can be lower; production-grade Multi-AZ should be budgeted as above. **Do not treat these as quotes** — run the AWS Pricing Calculator for your region and instance sizes.

### 10.2 Phasing / decision triggers

- **Now (0–6 months):** RDS PG 18 Multi-AZ for production; RDS Single-AZ or Neon Launch for staging/preview; ElastiCache Valkey Multi-AZ; self-hosted NATS JetStream; Secrets Manager + KMS + ESO; EKS with OpenTofu + Argo CD/Rollouts; GitHub Actions + Depot. Keep the schema standard PostgreSQL (no Timescale/Aurora-only features), and add the RLS role/`FORCE RLS` CI assertions.
- **When DB spend > ~$1k/mo, or you need read replicas/global/elastic scale:** evaluate **Aurora PostgreSQL** (Serverless v2) or **Neon Scale**; compare actual CU/ACU usage against RDS reserved/Savings Plans. Keep RDS as fallback.
- **When you need branch-per-PR previews or bursty dev environments:** add **Neon Launch** (not Scale) for preview branches; do not move production without re-evaluating pgaudit and PITR.
- **When `usage_events` analytics outgrow Postgres:** add a dedicated analytics store (ClickHouse/TigerData/warehouse) rather than converting the primary DB to TimescaleDB. If TigerData is chosen, keep it as an analytics replica/ETL target, not the system of record.
- **When RunBudget counter loss becomes unacceptable:** move from ElastiCache to **MemoryDB for Valkey** (or add synchronous rebuild-on-start from `cadelora.usage_events` + alerting). Do not make Upstash the production gate.
- **When NATS ops becomes a bottleneck or you need global multi-region:** move to **Synadia Cloud** (Starter/Pro) rather than replacing NATS with Kafka/SQS.
- **When enterprise customers demand Vault/dynamic credentials or multi-cloud secrets:** introduce **Vault** (self-hosted Enterprise or HCP Dedicated) behind ESO, or use Doppler/Infisical for human/CI secrets only.
- **When you commit to GCP:** revisit Cloud SQL Enterprise/AlloyDB, GKE, Memorystore, Pub/Sub as a coherent alternative stack; until then, avoid cross-cloud data planes.

### 10.3 Explicit "do not do now" list
- **Do not** choose **Supabase** until PG 18 is GA there and verified with `FORCE RLS` + five `NOBYPASSRLS` roles.
- **Do not** choose **Tembo Cloud** (shut down) or **Upstash Kafka** (discontinued).
- **Do not** make **PlanetScale Postgres** the production system of record while Cadelora's security story depends on RLS and DB-level audit: no `pgaudit`, default `BYPASSRLS` role, 2-day PITR, anti-RLS vendor stance. It is fine for staging/branching.
- **Do not** run **Confluent Cloud**, **Amazon MQ**, or **Google Pub/Sub** as the core bus at this stage; NATS JetStream is already the right tool.
- **Do not** pay for **HCP Vault Dedicated** (~$1.1k+/mo entry) or **Akuity Pro** ($495/mo) before there is a concrete enterprise requirement.
- **Do not** host the control plane on **Fly.io/Render/Railway** while the data layer is RDS/ElastiCache in AWS: VPC egress/latency/compliance complexity outweighs DX. (Fly remains a good sandbox/edge option.)
- **Do not** put provider secrets in environment variables, Postgres rows, logs, or AI prompt context; use Secrets Manager + KMS + ESO and keep secrets out of the sandbox guest.

---

## 11. Sources (all accessed 2026-12-17)

### PostgreSQL
- AWS RDS for PostgreSQL release calendar — https://docs.aws.amazon.com/AmazonRDS/latest/PostgreSQLReleaseNotes/postgresql-release-calendar.html
- AWS RDS for PostgreSQL extensions (PG 18) — https://docs.aws.amazon.com/AmazonRDS/latest/PostgreSQLReleaseNotes/postgresql-extensions.html
- AWS RDS `rds_superuser` role — https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Appendix.PostgreSQL.CommonDBATasks.Roles.rds_superuser.html
- AWS RDS for PostgreSQL pricing — https://aws.amazon.com/rds/postgresql/pricing/
- AWS RDS Proxy pricing — https://aws.amazon.com/rds/proxy/pricing/
- AWS Price List API, AmazonRDS us-east-1 (offer index) — https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AmazonRDS/current/us-east-1/index.json
- Amazon Aurora PostgreSQL updates — https://docs.aws.amazon.com/AmazonRDS/latest/AuroraPostgreSQLReleaseNotes/AuroraPostgreSQL.Updates.html
- Amazon Aurora pricing — https://aws.amazon.com/rds/aurora/pricing/
- Neon pricing — https://neon.com/pricing
- Neon Postgres version support — https://neon.com/docs/postgresql/postgres-version-support
- Neon manage roles — https://neon.com/docs/manage/roles
- Neon extensions — https://neon.com/docs/extensions
- Neon pg_partman — https://neon.com/docs/extensions/pg_partman
- Neon compliance — https://neon.com/docs/security/compliance
- Neon regions — https://neon.com/docs/introduction/regions
- Supabase pricing — https://supabase.com/pricing
- Supabase upgrading docs — https://supabase.com/docs/guides/platform/upgrading
- Supabase changelog — https://supabase.com/changelog
- Supabase extensions — https://supabase.com/docs/guides/database/extensions
- Pulore PostgreSQL EOL tracker (Cloud SQL/Supabase) — https://pulore.com/postgresql-end-of-life
- Crunchy Data pricing — https://www.crunchydata.com/pricing
- Crunchy Bridge versions — https://docs.crunchybridge.com/concepts/postgres-versions
- Crunchy Bridge user management — https://docs.crunchybridge.com/concepts/users
- Crunchy Bridge extensions — https://docs.crunchybridge.com/extensions-and-languages
- Crunchy Bridge high availability — https://docs.crunchybridge.com/concepts/high-availability
- Crunchy Bridge plans & pricing — https://docs.crunchybridge.com/concepts/plans-pricing
- PlanetScale for Postgres GA — https://planetscale.com/blog/planetscale-for-postgres-is-generally-available
- PlanetScale Postgres supported versions — https://planetscale.com/docs/postgres/cluster-configuration/versions
- PlanetScale Postgres pricing — https://planetscale.com/docs/postgres/pricing
- PlanetScale Postgres roles — https://planetscale.com/docs/postgres/connecting/roles
- PlanetScale Postgres extensions — https://planetscale.com/docs/postgres/extensions
- PlanetScale Postgres PITR — https://planetscale.com/docs/postgres/backups/point-in-time-recovery
- PlanetScale RLS blog — https://planetscale.com/blog/rls-sounds-great-until-it-isnt
- PlanetScale security/compliance — https://planetscale.com/docs/security
- PlanetScale regions — https://planetscale.com/docs/plans/regions
- Tembo Postgres history — https://www.tembo.io/postgres
- Tembo pricing (AI agents) — https://www.tembo.io/pricing
- Tiger Data pricing — https://www.tigerdata.com/pricing
- Tiger Data supported platforms (TimescaleDB/PG18) — https://www.tigerdata.com/docs/get-started/timescaledb-supported-platforms
- Tiger Data changelog — https://www.tigerdata.com/docs/get-started/news/new
- Tiger Data security/compliance — https://www.tigerdata.com/security
- Google AlloyDB pricing — https://cloud.google.com/alloydb/pricing
- AlloyDB version policies — https://docs.cloud.google.com/alloydb/docs/db-version-policies
- AlloyDB release notes — https://docs.cloud.google.com/alloydb/docs/release-notes
- Cloud SQL pricing — https://cloud.google.com/sql/pricing
- Cloud SQL for PostgreSQL release notes — https://docs.cloud.google.com/sql/docs/postgres/release-notes

### Redis / Valkey
- Amazon ElastiCache pricing — https://aws.amazon.com/elasticache/pricing/
- ElastiCache supported commands — https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/SupportedCommands.html
- AWS Price List API, AmazonElastiCache us-east-1 — https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AmazonElastiCache/current/us-east-1/index.json
- AWS Price List API, AmazonMemoryDB us-east-1 — https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AmazonMemoryDB/current/us-east-1/index.json
- Redis Cloud pricing — https://redis.io/pricing/
- Redis Trust Center — https://trust.redis.io/
- Upstash Redis billing — https://upstash.com/docs/redis/overall/billing
- Upstash Redis durable storage — https://upstash.com/docs/redis/features/durability
- Upstash Redis EVAL — https://upstash.com/docs/redis/commands/scripting/eval
- Upstash SLA — https://upstash.com/docs/common/help/sla
- Upstash pricing — https://upstash.com/pricing

### Event bus / streaming
- CNCF NATS project — https://www.cncf.io/projects/nats/
- CNCF/Synadia NATS announcement — https://www.cncf.io/announcements/2025/05/01/cncf-and-synadia-align-on-securing-the-future-of-the-nats-io-project/
- NATS JetStream retention policies — https://docs.nats.io/learn/jetstream/retention-policies
- NATS JetStream first stream (dedup window) — https://docs.nats.io/learn/jetstream/your-first-stream
- Synadia Cloud pricing — https://docs.synadia.com/cloud/pricing
- AWS SQS pricing — https://aws.amazon.com/sqs/pricing/
- AWS SNS pricing — https://aws.amazon.com/sns/pricing/
- Amazon EventBridge pricing — https://aws.amazon.com/eventbridge/pricing/
- AWS Price List API, AWSQueueService / AmazonMQ / AmazonSNS us-east-1 — https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AWSQueueService/current/us-east-1/index.json ; https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AmazonMQ/current/us-east-1/index.json ; https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AmazonSNS/current/us-east-1/index.json
- Confluent pricing — https://www.confluent.io/pricing/
- Amazon MQ pricing — https://aws.amazon.com/amazon-mq/pricing/
- Google Cloud Pub/Sub pricing — https://cloud.google.com/pubsub/pricing
- Upstash Kafka deprecation — https://upstash.com/blog/workflow-kafka

### Secrets
- AWS Secrets Manager pricing — https://aws.amazon.com/secrets-manager/pricing/
- AWS KMS pricing — https://aws.amazon.com/kms/pricing/
- External Secrets Operator intro — https://external-secrets.io/main/
- ESO AWS Secrets Manager provider — https://external-secrets.io/latest/provider/aws-secrets-manager/
- ESO CNCF incubation issue — https://github.com/cncf/toc/issues/1486
- HashiCorp/IBM pricing — https://www.ibm.com/products/hashicorp/pricing
- Vault pricing explainer (2026) — https://hola.tech/hashicorp-vault-pricing-explained/
- Doppler pricing — https://www.doppler.com/pricing
- Infisical pricing — https://infisical.com/pricing

### Hosting / orchestration / delivery
- Amazon EKS pricing — https://aws.amazon.com/eks/pricing/
- AWS Fargate pricing — https://aws.amazon.com/fargate/pricing/
- Google GKE pricing — https://cloud.google.com/kubernetes-engine/pricing
- Fly.io pricing — https://docs.fly.io/about/pricing
- Fly.io compliance changelog — https://fly.io/changelog/ending-the-compliance-package-baas-and-soc2-freely-available/
- Render pricing — https://render.com/pricing
- Render compliance — https://render.com/docs/certifications-compliance
- Railway pricing — https://railway.com/pricing
- Railway Trust Center — https://trust.railway.com/
- Northflank pricing — https://northflank.com/pricing
- Northflank security/infrastructure — https://northflank.com/security
- HCP Terraform plans — https://developer.hashicorp.com/terraform/cloud-docs/overview
- OpenTofu — https://opentofu.org/
- Akuity pricing — https://akuity.io/pricing
- GitHub Actions billing — https://docs.github.com/en/billing/concepts/product-billing/github-actions
- GitHub Actions runner pricing — https://docs.github.com/en/billing/reference/actions-runner-pricing
- Depot pricing — https://depot.dev/pricing
- Buildkite pricing — https://buildkite.com/pricing/

---

*Report prepared for Cadelora internal research. Prices and vendor claims are point-in-time (2026-12-17) and should be re-verified before contract signature or architecture sign-off.*
