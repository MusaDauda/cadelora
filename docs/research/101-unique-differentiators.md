# Cadelora Unique Differentiators — Product Strategy & Competitive Research 101

**Date:** 2026-12-16
**Scope:** Product strategy, competitive research, prioritized feature proposals, Figma-ready screen ideas.
**Grounding:** `research/README.md`, `research/98-cadelora-screen-index.md`, `research/99-master-design-synthesis.md`, `research/97-competitor-language-and-ia.md`, `research/01-orchestration-platforms.md`, `ARCHITECTURE.md`, `BOOK_INTRO.md`, `chapters/00`, `10`, `11`, `36`, `40`, `60`, `63`, `66`.
**Live market research (Dec 2026):** vendor pricing pages, docs, changelogs, HN/G2/community complaints, plus Mobbin web screen searches. Links in §13.
**Naming note:** blueprint chapters still use the legacy name "Cadelora"; this report uses **Cadelora**.

---

## 0. Prioritized Roadmap (read this first)

| Rank | Proposal | Type | Core Cadelora primitive | Effort | Plan placement | Horizon | Primary ICP |
|---:|---|---|---|---|---|---|---|
| 1 | **Effect Ledger & Certainty Inbox** | ★ Signature | `effect_key` + `fencing_token` + `effect_status` + `ResolveUnknownEffect` | M (job-level) → L (step-level) | Resolve/read all tiers (never-paywall safety); depth Team/Enterprise | **Now** | FinTech, SaaS, AI pipelines |
| 2 | **Fair-Share Control Room** | ★ Signature | `tenant_dispatch_deficits` DRR + weights + RunBudget interlock | M–L | Basic Pro+; simulator/floor/reports Team+; SLA Enterprise | **Next** | Multi-tenant platforms, SRE |
| 3 | **Trusted Tenant Portal** | ★ Signature | RLS + tenant scoping + DRR + usage + artifacts + audit | L (M for share links + read-only v1) | Share links Pro+; portal Team+; white-label Enterprise | **Next** (share links **Now**) | Multi-tenant platforms |
| 4 | **Cost Firewall & Tenant P&L** | Supporting | RunBudget hard cap + 70/85/95 + 3× alerts + zero-charge fairness | M | Caps/alerts/ledger all tiers; per-tenant policies + chargeback Team+ | **Now** | All, esp. AI pipelines |
| 5 | **Approval Gates Bound to Fences** | Supporting | State machine + fence/version binding + step-up UV + audit | L | Decisions all tiers; policies/four-eyes Team+; quorum/step-up Enterprise | **Next** | AI agents, FinTech |
| 6 | **Schedule Proof & Misfire Ledger** | Supporting | Immutable versions + occurrence ledger + DST preview | S–M | Core all tiers; proof export/multi-tz/alerts Team+ | **Now** | FinTech, SaaS, ops |
| 7 | **Replay Lab (dry-run + shadow)** | Supporting | Versioned handlers + replay policy + effect keys + quota | M (dry-run) → L (shadow) | Dry-run all; shadow/bulk Team+ | **Next** | All |
| 8 | **Batch Ledger & Selective Recovery** | Supporting | Dense batch membership + counters + resumable cancel | S–M | Core all; 10k size Team+; exports never paywalled | **Now** | SaaS, data/AI pipelines |
| 9 | **Agent-Safe Operator Access** | Supporting | `rpc_operator_grants` (≤2m, command-hash-bound) + audit | M–L | Read-only Pro+; governed mutations Team+; SSO agent identities Enterprise | **Next** | AI-native teams, platforms |
| 10 | **Control Epoch Quarantine & Failover Drill** | Supporting | `control_epoch` rotation + reaper + worker enrollment | S–M | Team+; drills/evidence Enterprise | **Later** | Enterprise, SRE |
| 11 | **Truthful State / Freshness Contract** | Supporting | 8-state UI matrix + SSE + reaper/unknown semantics | S–M | All tiers; SLA reporting Team+ | **Now** | All |
| 12 | **Compliance Evidence Pack & Auditor Mode** | Supporting | Immutable audit + break-glass + SSO/RBAC + retention/erasure | M | Enterprise; access review Team+ | **Later** | Enterprise, regulated |

**Thesis in one sentence:** While every competitor races to *host and run* code (AI agents, microVM sandboxes, evals, realtime), Cadelora should own the layer they cannot retrofit: **a provable operations ledger** — every job's side effect, fair share, cost, approval, and customer-visible state is backed by a durable, exportable proof object grounded in PostgreSQL, fencing, and RLS.

**Brand promise:** *"Proof, not promises."* Cadelora is the durable job platform you can **prove things with**: it ran once, it was fair, it cost what it said, a human approved it, and your customer saw the truth.

**The 3 signature bets (define the brand, hardest to copy):**
1. **Effect Ledger & Certainty Inbox** — "Never double-charge. Know exactly what happened."
2. **Fair-Share Control Room** — "Prove every customer got their fair turn."
3. **Trusted Tenant Portal** — "Your customers see the truth — without you building a console."

---

## 1. Executive summary

### 1.1 What changed in the market in 2026

1. **Everyone pivoted to AI agents and sandboxes.** Trigger.dev ships chat agents, sandboxed tasks, session traces, and 142 MCP tools; Inngest shipped Sandboxes (microVMs from `step.sandbox`), Agent Evals/scores/sessions, and deferred functions; Hatchet is now "a durable execution engine for Pydantic AI"; Temporal is publishing "always-on agents" material; Modal sells Sandboxes for coding agents; Restate and DBOS lean into agents. Cadelora's V1 explicitly excludes custom user-code sandboxing (ch. 00 §7) — chasing that race would burn focus against better-funded infra players and contradict the architecture.
2. **Fairness is being acknowledged as a platform problem — but still gated or crude.** AWS launched SQS fair queues (July 2025); Inngest's multi-tenancy key-queue scheduling "requires Enterprise access on request"; Hatchet offers concurrency keys and Group Round Robin; Trigger.dev 4.7 added per-key + total concurrency. No one exposes **weighted, persisted fairness with an explanation, simulator, and per-tenant wait SLA**.
3. **Usage-based pricing is producing loud bill-shock complaints.** Temporal Cloud is action-based ($50/M actions, Business plan greater of $500/mo or 10% of usage; schedules count as active storage); HN practitioners call it heavy/expensive and hard to self-host; Trigger.dev users publicly report $5k/month costs and migrating to VPSs; Inngest counts every run and step (50k free, Pro $99 for 1M, $50/M overage). Meanwhile adjacent infra (Railway, Koyeb, Modal, PlanetScale) set expectations for transparent per-second usage, spend controls, and even *agent-readable pricing catalogs* (PlanetScale `pricing.md` + SQL-queryable prices). **Nobody sells pre-dispatch spend firewalls with per-tenant chargeback and a zero-charge ledger.**
4. **Human-in-the-loop approvals are hot but architecturally shallow.** Inngest documents `step.waitForEvent()` HITL; River Pro has "wait for people and events"; OpenAI's Agents SDK has approval interruptions; OWASP AISVS C09-02 requires tamper-resistant approval of high-impact actions. None bind an approval to the **attempt, lease fence, job version, and canonical command hash**, so approvals can go stale or be replayed by a different attempt.
5. **Postgres-native durability is a real, growing camp.** Hatchet (MIT, Postgres-backed), River (Pro: workflows, global limits, batching, DLQ, waits for approvals/webhooks, per-queue retention), Oban Pro ($150/mo per app: workflows, smart engine, global limits, partitions, Oban Web), DBOS. Cadelora's differentiation inside this camp is **multi-tenant governance**: RLS, fencing, DRR fairness, RunBudget, break-glass.
6. **Complaint themes are consistent across vendors:** opaque pricing, stale or missing misfire/DST correctness, no visible attempt/fence lineage, dead letters as a graveyard rather than a workflow, tenant support tickets ("where is my job?"), and fear of agents/automation taking destructive actions without guardrails.

### 1.2 Strategic conclusion

Cadelora cannot win a feature race on sandboxes, model evals, or hosted compute. It can win a category it already has the primitives for: **"provable background operations"** — the system of record for the *consequences* of work, not just the work itself.

Three proof objects, each impossible to bolt onto a Redis/stateless queue:
- **Certainty:** `Effect` — the durable record of an external side effect, its fence, its evidence, and a human resolution when the outcome is unknown.
- **Fairness:** `Fair share` — persisted DRR weights and deficits, dispatch explanations, per-tenant wait SLOs, and a what-if simulator.
- **Trust:** `Tenant Portal` — a scoped, redacted, RLS-backed window for Cadelora customers' own customers.

Everything else in this report compounds those three (cost firewall, fence-bound approvals, schedule proof, replay lab, batch ledger, agent-safe access, epoch quarantine, freshness contract, compliance pack).

---

## 2. Competitive landscape — evidence

### 2.1 Billing units & pricing posture (verified Dec 2026)

| Vendor | Billing unit | Entry / notable terms | What it signals | Sources |
|---|---|---|---|---|
| **Hatchet** | Runs + events + durable-stream bytes + active storage; workers/slots/backlog limits | 1M runs + 1M events free/mo; $30/M runs, $5/M events; 2k runs/day on free; MIT self-host | Cheapest Postgres-native option; competes on price/perf; fairness = concurrency keys/GRR | [hatchet.run/pricing](https://hatchet.run/pricing) |
| **Trigger.dev** | Compute seconds + $0.000025/run | Free $5 credits, 20 concurrent; Hobby $10; Pro $50; batchTrigger up to 1,000/call; waits >5s not billed | Best-in-class DX & run observability; cost complaints at scale ($5k/mo) | [trigger.dev/pricing](https://trigger.dev/pricing), [sentiment](https://thereisanagentforthis.com/agent/trigger-dev/) |
| **Inngest** | Every function run + every step | 50k executions free, 5 concurrent steps; Pro $99/mo for 1M, $50/M over | Step-level billing surprises; key-queue multi-tenancy enterprise-gated | [inngest.com/pricing](https://www.inngest.com/pricing), [flow control](https://www.inngest.com/docs/durable-execution/flow-control) |
| **Temporal Cloud** | Actions + active/retained storage + plan % | $50/M actions; Business greater of $500/mo or 10% of usage; schedules count as active storage; Developer = 10% of usage | Powerful but heavy/expensive; action modeling drives surprise bills; UI jargon | [temporal.io/pricing](https://temporal.io/pricing), [docs](https://docs.temporal.io/cloud/pricing), [HN](https://news.ycombinator.com/item?id=48314087) |
| **River / River Pro** | OSS core + paid Pro subscription | Workflows, global limits, sequences, batching, DLQ table, waits for approvals/webhooks/deadlines, encrypted jobs, per-queue retention; River UI | Closest Postgres-native philosophy; single-app library, not a multi-tenant SaaS control plane | [riverqueue.com](https://riverqueue.com/), [riverqueue.com/pro](https://riverqueue.com/pro) |
| **Oban Pro** | Per-application license | $150/mo per application ($135 annual); workflows, smart engine, global limits, rate limits, partitioning, burst mode, Oban Web | Elixir/Python ecosystem; rich engine, weak cross-tenant governance/billing | [oban.pro](https://oban.pro/), [pricing](https://oban.pro/pricing) |
| **Sidekiq Pro/Ent** | Flat license | Pro $99/mo or $995/yr; Enterprise from $269/mo per 100 threads; batches, rate limiting, cron, unique jobs, encryption gated | Add-on pricing; no multi-tenant fairness or cost governance | [sidekiq.org](https://sidekiq.org/) |
| **Modal** | Per-second CPU/mem/GPU + sandboxes | Default sandbox ~$0.0207/hr; $30/mo free credits; 1M concurrent sandboxes claim | Owns agent compute/sandbox layer; partner, don't compete | [modal.com/pricing](https://modal.com/pricing) |
| **Railway / Render / Koyeb / Fly.io** | Per-second usage / instance plans | Railway $5 credits, transparent per-GB-sec/vCPU-sec; Koyeb $29/mo w/ $10 compute; Render fixed instance tiers; Fly per-machine | Set user expectations: usage transparency, spend limits, simple plan ladders | [railway](https://railway.com/pricing), [render](https://render.com/pricing), [koyeb](https://www.koyeb.com/pricing), [fly](https://fly.io/docs/about/pricing/) |
| **PlanetScale** | Resource-based DB plans | Publishes `pricing.md` + SQL-queryable price catalog for agents | "Agent-readable product contract" is emerging as a dev-tool expectation | [planetscale.com/pricing](https://planetscale.com/pricing) |
| **Restate / DBOS** | Self-hosted first / cloud | Journal/oplog replay, invocation retention + "restart as new", SQL introspection; DBOS = Postgres durable execution | Confirms Postgres durability + replay lineage as credible; thin on governance/billing | [restate.dev](https://restate.dev/), [dbos.dev](https://www.dbos.dev/) |

### 2.2 Where the 2026 feature race is (and isn't)

**Crowded (avoid head-on):**
- Hosted execution/sandboxes/microVMs: Modal, Trigger, Inngest, Hatchet/Pydantic AI, Cloudflare/Vercel Workflows.
- AI evals/scores/experiments: Inngest (scores, deferred scorers, experiments), Trigger (observability/LLM cost).
- Realtime frontend streaming: Trigger Realtime, Inngest `useAgent`/`useChat`.
- Generic MCP servers for triggering runs: Trigger (142 tools), Hatchet `hatchet mcp`, Inngest webhook patching, Svix dashboard MCP.
- Workflow DSL/DAG engines: Temporal, Inngest, Hatchet, Oban Pro, River Pro — Cadelora should stay job/batch/schedule-first and add *approval/effect steps* only where its proof objects require it.

**Uncrowded (Cadelora's ground):**
- **Effect certainty**: no competitor models external side-effect status (`unknown`) as a durable, operator-resolvable, exportable ledger with evidence.
- **Weighted fairness as a visible product**: no competitor exposes persisted DRR deficits, dispatch explanations, what-if simulation, per-tenant wait SLOs.
- **Tenant-facing operations portal**: Svix has an App Portal for webhooks; nobody offers an embedded tenant portal for durable jobs/queues with fairness, usage, and redacted run views.
- **Pre-dispatch cost firewall with zero-charge fairness**: everyone meters post-hoc; Cadelora can refuse dispatch before COGS is incurred, per tenant/queue/handler, and prove which runs were free.
- **Fence-bound human approvals**: HITL exists; binding approvals to fence + job version + command hash does not.
- **Schedule correctness proof**: DST gaps/repeats and misfires are logged in Cadelora's occurrence ledger; competitors hide skipped runs or silently shift.
- **Agent operators with signed, short-lived, command-hash-bound grants**: competitors ship broad MCP tools; Cadelora's `rpc_operator_grants` model is a real governance moat.
- **Truthful UI states** (stale/unknown/partial/conflict): researched as a gap across 17 queue dashboards and 26 dev consoles (`research/99` §1.3).

### 2.3 Complaint evidence (what buyers are actually angry about)

- **Temporal:** "poorly designed, slow and ridiculously heavy infra wise… sales team appalling… don't get trapped into nexus" (HN, May 2026); "tricky to self host/scale cost effectively… reflected in cloud pricing" (HN, Aug 2025); G2 reviewers cite action-based pricing being hard to estimate and a steep learning curve (Oct 2026).
- **Trigger.dev:** "we were spending too much… costs were 5k per month. Too much." (X post cited by There Is An Agent For This, Sep 2026); a reviewer notes per-tenant limit ≠ global limit until v4.7 (Oct 2026).
- **Redis/BullMQ:** "Redis is the ceiling… A full Redis does not slow down. It refuses… the message was gone." (Matheus Morett, Sep 2026) — validates Cadelora's Postgres admission wedge.
- **Inngest:** multi-tenancy fairness gated to Enterprise on request (flow-control docs); step-based billing counts each step as an execution (Inngest alternatives comparison, Dec 2026).
- **General:** no-vendor complaints about stale dashboards and "unknown" outcomes; the design research explicitly found stale/unknown/partial states almost never modeled (`research/99` §1.3, `02-queue-dashboards.md` §H.41).

---

## 3. Cadelora's moat inventory (primitive → provable claim)

| Existing primitive (blueprint) | Claim only Cadelora can make | Proposal that monetizes it |
|---|---|---|
| `effect_key = sha256(tenant‖job‖business_key‖step)`, `effect_status`, `effect_evidence`, `non_idempotent_block_unknown`, `ResolveUnknownEffect` with `external_receipt_ref` + reason ≥12 + `expected_job_version` | "We can prove whether a side effect happened — and resolve uncertainty without re-running it." | #1 Effect Ledger, #7 Replay Lab |
| `fencing_token` (BIGINT monotonic) + installation `control_epoch` + stale-fence rejection + `:19094` effect sink | "Duplicate side effects from stale workers are structurally rejected, and you can see the rejection." | #1 Effect Ledger, #5 Approvals, #10 Epoch Quarantine |
| `cadelora.tenant_dispatch_deficits` weighted DRR (weights 1..1000, cap 2000, floor 10, max slots = min(queue, entitlement)), RunBudget interlock, `worker_grants` | "Fairness is enforced in the same transaction as the claim — not a best-effort sidecar." | #2 Fair-Share Control Room |
| `FORCE RLS`, five-role DB isolation, `tenant_id` scoping, zero-DB-credential workers, scoped API keys | "A tenant-facing portal can be safe by construction." | #3 Trusted Tenant Portal |
| RunBudget pre-dispatch hard cap, soft cap, 70/85/95% + 3× spike alerts, `402 QUOTA_HARD_CAP_REACHED`, zero-charge fairness (`cancelled_free`, `system_error_free`, `idempotent_replay_free`, `cached_free`) | "You cannot get a surprise bill from a retry storm — and every zero-charge is explained." | #4 Cost Firewall |
| 8-state job FSM + version optimistic concurrency + `held (quota)`/`held (approval)` vocabulary + step-up UV + audit | "Approvals cannot be replayed onto a stale attempt or changed payload." | #5 Approvals |
| Immutable `schedule_versions`, `schedule_occurrences` states (`admitted`, `skipped_dst_gap`, `skipped_misfire`, `skipped_overflow`, `blocked_quota`), preview API, misfire policies, pinned tzdata | "We can explain why a scheduled run did or did not happen, down to the DST instant." | #6 Schedule Proof |
| Handler versions + replay version policy + replay lineage + business_key dedup | "Replays are previewable, version-aware, and effect-safe." | #7 Replay Lab |
| Dense `batch_members`, atomic counters, 1..10k admission, resumable cancel (250/page), `completed_with_failures` | "10k fan-out with selective recovery and no accidental re-runs." | #8 Batch Ledger |
| `cadelora.rpc_operator_grants` (≤2m, bound to action + `canonical_command_sha256`), break-glass read-only 15m dual-logged, immutable audit | "AI agents can operate Cadelora only through signed, expiring, single-command grants with human approval." | #9 Agent-Safe Access |
| `RotateControlEpoch` (owner + step-up MFA + reason), reaper, worker re-enrollment | "Failover fences every stale worker with a previewed blast radius and a receipt." | #10 Epoch Quarantine |
| 8-state UI matrix, SSE live watch, `UNKNOWN_RECONCILING`, 409 conflict panels | "No stale green. Ever." | #11 Freshness Contract |
| Immutable audit, dual-logged break-glass, SSO/domain verification, RBAC last-admin guard, GDPR erasure dry-run, `cadelora_audit_ro` | "Auditor-ready evidence, generated from the same ledger that runs production." | #12 Compliance Pack |

---

## 4. Competitive feature matrix (proposed capabilities)

Legend: ● strong / first-class · ◐ partial / adjacent · ○ absent.

| Capability | Cadelora target | Hatchet | Trigger.dev | Inngest | Temporal | River Pro | Oban Pro | Sidekiq Ent | Modal | SQS fair queues |
|---|---|---|---|---|---|---|---|---|---|---|
| Postgres transactional admission | ● | ● | ○ | ○ | ○ (history store) | ● | ● | ○ | ○ | ○ |
| Visible monotonic fence/epoch + stale-fence rejection | ● | ◐ leases | ◐ attempts | ◐ | ◐ task tokens | ◐ | ○ | ○ | ○ | ○ |
| External effect certainty ledger + operator resolution | ● | ○ | ○ (step memo) | ○ (step memo) | ○ | ○ | ○ | ○ | ○ | ○ |
| Weighted persisted fair-share + explanation + simulator | ● | ◐ keys/GRR | ◐ per-key conc. | ◐ enterprise key-queue | ◐ partitions | ◐ limits | ◐ limits | ○ | ○ | ◐ transparent |
| DST-safe occurrence ledger + misfire proof | ● | ○ | ○ | ○ | ◐ schedules | ◐ periodic | ◐ crons | ◐ cron | ○ | ○ |
| 10k atomic batch + selective failed redrive | ● | ◐ batch tasks | ◐ 1k batch / bulk | ◐ batching | ◐ | ◐ | ◐ | ◐ Pro | ○ | ○ |
| Pre-dispatch hard spend caps + zero-charge ledger | ● | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ (usage) | ○ |
| Fence-bound approvals (four-eyes/quorum) | ● | ○ | ○ (waitpoints) | ◐ waitForEvent | ◐ signals/updates | ◐ waits | ○ | ○ | ○ | ○ |
| Embedded tenant portal (white-label) | ● | ○ | ○ | ○ | ○ (namespaces only) | ○ | ○ | ○ | ○ | ○ |
| Agent operators with signed short-lived grants | ● | ◐ local MCP | ◐ 142-tool MCP | ◐ MCP | ○ | ○ | ○ | ○ | ○ | ○ |
| Break-glass + auditor evidence pack | ● | ○ | ◐ audit | ◐ audit | ◐ audit | ○ | ○ | ◐ | ○ | ○ |
| Truthful stale/partial/unknown UI contract | ● | ◐ | ◐ | ◐ | ○ | ○ | ○ | ○ | ○ | ○ |

---

## 5. The three signature bets

### ★ Signature Bet 1 — Effect Ledger & Certainty Inbox

**One-liner:** *"Never double-charge. Know exactly what happened downstream — with proof."*
**User-facing names:** page **Effects** (subtitle: "Prove what happened"); saved view **Needs resolution**; actions **Confirm applied** / **Confirm absent & replay**; artifact **Effect certificate**.

**Why it defines the brand.** Every durable-execution vendor sells "we retry safely". The unspoken part is the crash window: the worker called the payment API and died before reporting. Temporal, Trigger, Inngest, River, Oban all leave that to application idempotency. Cadelora already has the only complete protocol for it: deterministic `effect_key`, monotonic fence, `effect_status = unknown`, blocking auto-replay under `non_idempotent_block_unknown`, and `ResolveUnknownEffect` with external receipt + reason + optimistic version. Productizing it turns an internal safety mechanism into a **buyer-visible guarantee** — the reason a FinTech chooses Cadelora over a cheaper queue.

**What the buyer gets.**
- A single inbox of every uncertain effect across all tenants, sorted by age and blast radius.
- A proof chain for each effect: key → attempt/fence → outbound-start evidence → lease expiry → unknown → resolution actor/reason/receipt → final job state (without re-execution if confirmed applied).
- A printable/JSON **effect certificate** that an auditor or finance controller can accept.
- SDK ergonomics so recording evidence is one line, not a project.

**Defensibility.** Requires transactional coupling of job state, attempt fence, effect key derivation, unknown-blocking policy, optimistic-concurrency resolution, and immutable audit. Bolting this onto a Redis queue or a step-memoization engine means re-architecting state authority. Cadelora's `:19094` effect sink already validates monotonicity, giving a credible demo lab.

**Packaging.** Read/export/resolve are **never paywalled** (in-flight safety, Never-Paywall #4). Depth is paid: evidence retention aligned to plan (7/30/90/365d), step-level multi-effect ledger + receipt artifacts + `effect.unknown` webhooks Team+, certificate PDF/SSO/audit export Enterprise.

**Proof metrics.** % of paid orgs declaring `effect_policy`; unknown effects resolved < 15 min; zero confirmed double-charge incidents; "effect ledger" mentioned in win/loss; reduction in support escalations.

---

### ★ Signature Bet 2 — Fair-Share Control Room

**One-liner:** *"Prove every customer got their fair turn."*
**User-facing names:** **Fair share** tab; controls **Weight** (Low / Normal / High / Guaranteed), **Share of worker time**, **Waiting time**; explainer drawer **Why this order?**; **Fair-share report**.

**Why it defines the brand.** Cadelora's second ICP is multi-tenant B2B platforms whose #1 operational fear is a noisy tenant starving everyone else and churning paying customers. In 2026, fairness is either enterprise-gated (Inngest key-queue on request), count-based (Hatchet GRR), or invisible (SQS fair queues). Cadelora has **weighted, persisted DRR inside the PostgreSQL claim transaction**, with a starvation floor, deficit cap, quota interlock, and per-pool grants. Turning that into an operable, explainable control room makes fairness a **sales feature** for Cadelora's customers, not just a scheduling algorithm.

**What the buyer gets.**
- Live service-share chart (actual share by tenant vs configured weight), per-tenant p95 wait, deficit ledger, starvation-risk alerts.
- "Why this order?" — the deficit snapshot that justified a specific claim, linked from any run.
- What-if simulator before changing a weight, with projected share and waits.
- Per-tenant "Guaranteed share" (reserved min slots) for contracted customers; exportable monthly fair-share report for QBRs.

**Defensibility.** Persisted deficits + plan-tier weights + RunBudget interlock + claim-time enforcement is a database-native design. Stateless/Redis engines cannot reconstruct or export why a tenant was skipped. New supporting primitives are small: sampled `cadelora.dispatch_decisions`, per-minute `cadelora.fairness_snapshots`, optional `min_slots`.

**Packaging.** Basic fairness visibility Pro+; simulator, guaranteed floor, fair-share reports Team+; contractual fairness SLA evidence + custom weights Enterprise. Never gate the ability to inspect one's own queue health.

**Proof metrics.** % Team orgs with >1 weighted tenant; p95 wait gap between tenants under burst; fairness-related churn/tickets; QBR reports generated; upgrade attribution from Pro → Team.

---

### ★ Signature Bet 3 — Trusted Tenant Portal

**One-liner:** *"Your customers see the truth — without you building a console."*
**User-facing names:** **Customer portal** (settings), **Share link**, tenant-facing **Overview / Runs / Schedules / Usage**, **View as customer** preview.

**Why it defines the brand.** Cadelora's platform customers sell to *their* tenants. Every one of them eventually builds a "where is my job?" dashboard — or fields tickets. Svix proved the demand for embeddable customer portals in webhooks; no durable-jobs vendor offers one. Because Cadelora's data is RLS-partitioned by tenant, has DRR fairness data, usage ledgers, artifacts, and an 8-state UI, it can mint **scoped, expiring, revocable tenant sessions** that are safe by construction. This converts Cadelora from a backend dependency into a **product surface Cadelora's customers ship to their own customers** — the stickiest possible position.

**What the buyer gets.**
- **Share links first (fast):** expiring, revocable, read-only links to a run/batch/schedule, with optional watermark. (Competitor gap: Windmill's public links cannot be individually revoked per research/01.)
- **Tenant Portal:** branded subdomain or iframe; home (running/queued/needs attention, next schedule, fair-share position, usage vs limit, recent artifacts), scoped runs list/detail with redaction, usage & limits, artifact downloads, support link.
- **Admin controls:** field-visibility matrix (payload/result/logs/artifacts/worker IDs/fence/quota), allowed actions (view only vs cancel vs replay-failed), session TTL, IP allowlist, sessions/revocation, audit, "View as customer" preview banner.

**Defensibility.** Requires tenant-partitioned data (RLS), fairness/usage data per tenant, safe redaction pipeline, and session scoping. A shared-queue competitor would need to retrofit tenant isolation and a redaction model. Also creates switching costs: Cadelora becomes embedded in the customer's own product.

**Packaging.** Share links Pro+; read-only Customer Portal Team+; white-label/custom domain/tenant actions/IP allowlist Enterprise. Never paywall exports or security controls inside the portal.

**Proof metrics.** # of portal sessions minted; weekly active tenant viewers; support tickets deflected (self-reported); Team/Enterprise attach rate; NRR lift.

---

## 6. Ranked proposals (detailed)

Each proposal follows the required template: **Problem · Why competitors lack it / defensibility · Primitive mapping · UI/UX surface · API/SDK · Effort · Monetization · Risks**. Signature bets above are summarized here with implementation specifics; the other nine are full proposals.

---

### 1. Effect Ledger & Certainty Inbox ★
**Problem.** Workers crash between initiating an external call and reporting completion. The job is ambiguous: did the charge/email/ledger write happen? Today operators inspect Stripe/ERP manually, then resolve. The protocol exists in the backend but is invisible as a ledger, has no per-effect granularity, no evidence artifact, no customer-facing proof, and no SDK ergonomics. Finance and support cannot answer "was this customer charged twice?" without engineering.

**Why competitors lack it / defensibility.** Temporal retries activities; Trigger/Inngest memoize completed steps; River/Oban retry jobs. None model *external effect certainty* as a first-class durable object with an operator resolution verb that can mark a job succeeded **without re-execution**, or redrive under a fresh fence with the same effect key. Cadelora's deterministic `effect_key`, monotonic fence, `non_idempotent_block_unknown`, and optimistic-concurrency resolution are architectural, not a UI layer.

**Primitive mapping.** `cadelora.jobs.effect_status` / `effect_evidence`; `cadelora.attempts.fencing_token`; `control_epoch`; `cadelora.audit_events`; artifacts (receipt upload); `business_key`; dead-letter view; 8-state UI; `:19094` effect sink.

**UI/UX surface.**
- New console page **Effects** (`/effects`, sidebar under Runs): tabs `Needs resolution (n)` · `All` · `Confirmed` · `Absent` · `Unknown`; table columns: effect key (short mono, copy), run, tenant, handler, fence, status chip, amount/impact summary (if reported), age, last actor. Saved view `Unknown > 15m`.
- **Effect detail** (`/effects/:effectId`): left = vertical proof chain (key computed → attempt claimed with fence 42 → outbound started evidence `POST /charges` → lease expired/worker lost → Unknown recorded → operator resolved `confirmed applied`, receipt `sink_tx_…`, reason → run succeeded, no re-execution). Right sidebar = canonical input summary (redacted), receipt artifact preview, audit trail, `Export certificate`.
- **Resolve dialog:** two radio cards — *It was applied — mark succeeded* / *It was not applied — replay safely*; required external receipt reference + reason ≥12 chars; warning copy: "Replaying creates Attempt 2 under fence 43. The downstream effect key stays the same, so an idempotent receiver will not apply it twice." Typed confirm (`RESOLVE AND REPLAY`) only on the replay path. 409 stale version state: "This run changed since you opened it. Reload to see the latest attempt."
- **Run detail** new `Effect` tab + stat chip `effect unknown`; **batch** `unknown_effect_count` drills into filtered members.
- **Certificate** preview: A4/PDF/JSON with hashes, fence numbers, timestamps, actor, receipt ref, audit IDs.

**API/SDK.** `GET /api/v1/tenants/{tid}/effects?status=unknown&job_id=`; `GET .../effects/{eid}` (proof chain); extend existing `POST .../jobs/{jid}/effect-resolve` with optional `receipt_artifact_id`; `POST .../effects/{eid}/evidence` (or worker gRPC `RecordEffectEvidence`); `GET .../effects/{eid}/certificate?format=json|pdf`; webhooks `effect.unknown`, `effect.resolved`. SDK helper: `ctx.effect("charge", async (effect) => stripe.charges.create(..., { idempotencyKey: effect.key }))` auto-attaches `X-Cadelora-Effect-Key`, `X-Cadelora-Fence`, `X-Cadelora-Epoch` and records evidence/receipt.

**Effort.** M for job-level ledger (uses existing fields + new list/detail/certificate + SDK helper); L for step-level multi-effect per job (new effect table + worker protocol).

**Monetization.** Resolve/read/export never paywalled. Evidence retention by plan; multi-effect steps, receipt artifacts, `effect.unknown` webhooks Team+; certificate PDF + SSO + long audit Enterprise.

**Risks.** SDK adoption friction; "unknown" noise if evidence rules are loose; downstreams that ignore idempotency keys (mitigate: honest copy "certainty is as strong as downstream idempotency", `effect_policy` options, test harness); support load; overclaiming exactly-once. Mitigate by labeling recorded evidence, not metaphysical certainty, and defaulting unknown only when outbound start evidence exists.

---

### 2. Fair-Share Control Room ★
**Problem.** One tenant's 50k-job backlog delays a small tenant's 5 jobs; platform teams cannot prove fairness, tune weights safely, answer "why is my job slow?", or contract a guaranteed share. DRR exists in the database but is a single table row set, not an operating surface.

**Why competitors lack it / defensibility.** Hatchet: concurrency keys + Group Round Robin (count-based, per-key; no persisted weights/deficits/explanations). Inngest: key-queue multi-tenancy "requires Enterprise access on request"; no weighted deficit UI. Trigger 4.7: per-key + total concurrency limits; no fairness history. AWS SQS fair queues: transparent, no weights, no per-tenant wait SLA, no simulator. Temporal: task-queue partitions. Cadelora's persisted `tenant_dispatch_deficits` with weights tied to plan tier, cap 2000, floor weight 10, and RunBudget interlock inside the claim transaction is unique.

**Primitive mapping.** `cadelora.tenant_dispatch_deficits`, `cadelora.queues`, `cadelora.worker_grants`, RunBudget, `max_slots = min(queue_max, entitlement.max_concurrency)`, `cadelora.jobs.next_eligible_at`; new sampled `cadelora.dispatch_decisions`, per-minute `cadelora.fairness_snapshots`, optional `min_slots` reservation.

**UI/UX surface.**
- `/queues/:id/fairness` **Fair share** tab: header explainer ("Fair share keeps one busy customer from delaying everyone else."); stacked service-share chart (actual share vs configured weight), per-tenant p95 wait, starvation-risk alert card, quota-blocked overlay.
- **Deficit ledger table:** Tenant · Weight (inline edit w/ preview) · Deficit · Active/Max slots · Dispatched (1h) · p95 wait · Status. Row expand = last 5 dispatch decisions.
- **Simulator drawer:** "What if Acme's weight goes 10 → 2?" inputs backlog/duration; outputs projected share, p95 wait, starvation risk; `Apply weight` requires reason ≥12 chars → audit.
- **Why this order?** drawer linked from run detail: deficit snapshot at claim time, in plain language.
- **Tenant 360** (`/tenants/:id`): queues, weight, wait SLO, spend, open unknowns, portal status.
- **Fair-share report** export (CSV/PDF, monthly).
- Copy discipline: no "DRR/deficit/quantum" in primary UI — "Fair share", "Weight", "Share of worker time", "Waiting time"; `?` explainer explains the turn model.

**API/SDK.** Existing `UpdateQueuePolicy`/`PUT /workers/{wid}/grants`; add `GET /queues/{qid}/fairness`, `POST /queues/{qid}/fairness/simulate`, `GET /queues/{qid}/dispatch-decisions?job_id=`, `GET /tenants/{tid}/fairness-report?range=`, `PUT /tenants/{tid}/queues/{qid}/weight`; webhooks `fairness.starvation_risk`, `fairness.weight_changed`. SDK: tenant context helper; optional `min_slots` contract.

**Effort.** M–L.

**Monetization.** Basic fairness panel Pro+; simulator, guaranteed floor, reports Team+; fairness SLA evidence + custom weights Enterprise.

**Risks.** Decision-log volume/cost (sample + snapshots); simulator drifting from SQL (derive from same function); weight complexity (presets + preview); DRR semantics vs priority confusion; Postgres deficit-row contention (already designed, keep bounded).

---

### 3. Trusted Tenant Portal ★
**Problem.** Cadelora's platform customers field "where is my job / why is it slow / what am I using?" tickets. Building a tenant UI means auth, isolation, redaction, audit, and support burden. Existing options: namespaces/tenants in an API (Temporal/Hatchet) or a webhook-only portal (Svix App Portal). Nothing for durable jobs.

**Why competitors lack it / defensibility.** Requires tenant-partitioned storage and safe session scoping; Cadelora has `FORCE RLS`, tenant-scoped keys, DRR fairness, usage ledger, artifacts, audit, and an 8-state design system. Also becomes embedded product surface → switching cost.

**Primitive mapping.** RLS/tenant scoping, `cadelora.tenant_dispatch_deficits`, `cadelora.usage_events`, `cadelora.artifacts`, `cadelora.audit_events`, `cadelora.rpc_operator_grants`-style short-lived sessions, break-glass/audit patterns, 8-state components.

**UI/UX surface.**
- **Share links (ship first):** `/share/:token` read-only minimal page for one run/batch/schedule; expiry, revoke, optional watermark, no-index, audit `share_link.created`.
- **Customer portal** (`/portal/:tenantSlug`, separate shell, logo + accent color + support link): Overview cards (Running, Queued, Needs attention, Next scheduled run, "You're receiving 34% of worker time (weight 10)", Usage vs limit, Recent artifacts); Runs list/detail with plain-language timeline, redacted logs/payloads, artifact downloads, "Contact support" with run ID; Schedules (next runs); Usage & limits (meter + zero-charge note).
- **Admin** `/settings/portal`: enable toggle, custom domain + DNS verify, branding, **field-visibility matrix** (payload/result/logs/artifacts/worker IDs/fence/quota), allowed actions (view / cancel / replay failed / download artifacts), session TTL, watermark, IP allowlist, sessions table with revoke, audit; **View as customer** preview with persistent banner.
- Never expose other tenants' deficits, internal stack traces, worker identities, or raw payloads unless explicitly enabled.

**API/SDK.** `POST /api/v1/tenants/{tid}/portal-sessions` {ttl_s, actions[], viewer_email?} → one-time token + URL; `POST /api/v1/tenants/{tid}/share-links` {resource_type, resource_id, ttl_s}; `DELETE /share-links/{id}`; scoped portal endpoints (`/api/v1/portal/runs`, …) enforced with `set_config('app.tenant_id')` + RLS; SDK `cadelora.portal.session(tenantId, opts)`; embed via iframe/JS snippet; webhooks `portal.session.created`, `share_link.created`.

**Effort.** L (M for share links + read-only v1 with 4 screens).

**Monetization.** Share links Pro+; read-only portal Team+; white-label/custom domain/actions/IP allowlist Enterprise.

**Risks.** Data leakage (biggest — mitigate deny-by-default field policy, server-side redaction, no raw payloads by default, short TTL, watermark, audit, security review/pen test); session theft (one-time token, bind audience, CSP); branding/support scope creep; portal not a general auth system (document).

---

### 4. Cost Firewall & Tenant P&L
**Problem.** Usage-based orchestration produces bill shock (Temporal actions; Trigger $5k/mo complaints; Inngest per-step). Platform teams cannot cap per-tenant or per-queue spend before dispatch, cannot explain invoice lines, and cannot pass costs through to customers. AI pipelines fear runaway retries/LLM loops.

**Why competitors lack it / defensibility.** Everyone meters *after* execution; Cadelora's RunBudget denies dispatch **before** COGS with hard/soft caps, 70/85/95 + 3× spike alerts, and zero-charge fairness. Extending policies to tenant/queue/handler/schedule scopes with an invoice-grade ledger is a productization of existing primitives, not a new billing engine.

**Primitive mapping.** Redis RunBudget counters, `402 QUOTA_HARD_CAP_REACHED`, entitlement states, `cadelora.usage_events` (worker_seconds + zero-charge reasons), spend ceilings, Outbox alerts, `cadelora.tenant_dispatch_deficits`.

**UI/UX surface.**
- `/billing` → **Spend controls** tab: policy tree (Org → Tenant → Queue → Handler/Schedule), create-policy drawer (scope picker, cap in minutes or $, enforcement action radio cards with consequence copy: *Hold* / *Reject at admission (402)* / *Throttle to 1 slot* / *Pause queue*, priority-floor exemption, alert thresholds chips, "What happens at cap" preview).
- **Usage ledger:** line items with `Why was I charged?` drawer showing billable vs zero-charge reason (`cancelled_free`, `system_error_free`, `idempotent_replay_free`, `cached_free`) and linked runs.
- **Forecast card:** "At current rate: 182k / 150k min by Nov 28 → ~$48 overage"; **spike card**: "3.1× spike at 14:20 — 62% from tenant acme `invoice.render`".
- **Invoice simulator** modal for the period; per-tenant chargeback export CSV/API; Cost Guard card on queue and tenant pages.

**API/SDK.** `POST/GET/PUT /api/v1/spend-policies` (scope, cap, action, priority_floor, thresholds); `POST /spend-policies/simulate`; `GET /api/v1/usage/ledger?group_by=tenant|queue|handler&job_id=`; `GET /api/v1/billing/forecast`; webhooks `spend.threshold_crossed`, `spend.cap_reached`, `spend.anomaly_detected`; SDK per-job/batch `max_cost_units`; extend 402 body with `policy_id`, `reset_at`.

**Effort.** M (scoped Redis counters via Lua; policy table; UI).

**Monetization.** Caps, alerts, ledger all tiers (trust/never-paywall transparency). Per-tenant policies + chargeback export Team+; forecast Pro+; anomaly detection + protected spend Enterprise.

**Risks.** Overage revenue cannibalization (offset by Team/Enterprise value and trust); counter race/precedence (define most-restrictive-wins); hold vs reject semantics (document + preview); currency/FX display; avoid surprising "throttle" behavior without preview.

---

### 5. Approval Gates Bound to Fences
**Problem.** High-risk actions (refunds, payouts, outbound email, deletes, AI agent tool calls) need human approval. Existing HITL patterns (`waitForEvent`, waits) are decoupled from the attempt/lease: approvals can be replayed by a retried attempt, approvers see stale payloads, no four-eyes/quorum, no audit-grade proof. Regulators/OWASP AISVS C09-02 and OpenAI Agents guardrails push explicit approval checkpoints for irreversible actions.

**Why competitors lack it / defensibility.** Inngest/River/Trigger offer waits/events; none bind approval to `(job_version, attempt, fencing_token, effect_key, canonical_command_sha256)` or invalidate on retry/change. Cadelora's versioned FSM, optimistic concurrency, step-up UV, RBAC, and audit make fence-bound approvals native.

**Primitive mapping.** New `held (approval)` state/sub-state; `cadelora.jobs.version`; attempts/fence; `effect_key`; `cadelora.audit_events`; step-up UV (`RequireFreshStepUp`); RBAC roles; Outbox notifications; `cadelora.rpc_operator_grants`-style signed tokens.

**UI/UX surface.**
- `/approvals` inbox: `Waiting on me (n)` / `All open` / `Resolved`; cards show action summary ("Refund $420 to Acme"), tenant, requester (human/agent/worker), age, expires-in, risk badge.
- **Approval detail:** left = what will happen (plain-language summary, amount, recipient, payload diff, policy reason, prior attempts); right = run context (attempt, fence, effect key, tenant, audit). Actions `Approve` / `Reject` (reason required), step-up MFA modal if required. States: `expired` ("Approval expired — run held; request again"), `invalidated` ("Run retried as attempt 2 with a changed payload — approval no longer valid"), `conflict` (version changed).
- **Run detail:** chip `Waiting for approval · expires in 3h`; timeline event; "Requested by agent (session …)".
- **Settings → Approval policies:** list + builder (scope: handler version/queue; condition: always, amount > X, field match, risk tag; approvers: role/user, four-eyes, quorum; timeout: auto-reject/escalate; channels: email/Slack/webhook).

**API/SDK.** `POST /api/v1/approval-policies`; worker/SDK `RequestApproval` {job_id, attempt_id, fencing_token, effect_key, summary, preview_json, amount_minor} → `approval_id`; admission option `requires_approval`; `GET /api/v1/approvals?state=open`; `POST /api/v1/approvals/{aid}/decide` {decision, reason, expected_job_version}; response/signed `approval_token` bound to command hash + job version, presented on resume/effect call; webhooks `approval.requested|decided|expired|invalidated`. SDK: `await ctx.approval({ summary, amount, preview })` — releases the worker slot while held; resumes as a new attempt under a fresh fence after approval, re-validating the command hash.

**Effort.** L.

**Monetization.** Approval decisions always available to authorized approvers; single-approver holds Pro+; policies/four-eyes/channels Team+; quorum/step-up/SLA escalation/audit export Enterprise.

**Risks.** Workflow-engine creep (keep to approval holds + effects, not arbitrary DAGs); worker slot occupancy (durable hold must release slots); notification latency/deliverability; approval fatigue (digest, SLA, thresholds); stale approval (invalidation rules + UI); agent bypass (policy enforced at control plane, not SDK-only).

---

### 6. Schedule Proof & Misfire Ledger
**Problem.** Silent cron failures and DST bugs are catastrophic in finance/payroll/settlement. Competitors show cron strings and basic runs; misfires are hidden (skipped by OSS queues), DST gaps/repeats shift silently or double-fire, version changes are opaque, and "why didn't it run?" has no answer.

**Why competitors lack it / defensibility.** Cadelora already logs `schedule_occurrences` (`admitted`, `skipped_dst_gap`, `skipped_misfire`, `skipped_overflow`, `blocked_quota`), immutable `schedule_versions`, pinned tzdata, DST repeat policy, bounded catch-up, and a preview API. Productizing the ledger + proof export + alerts is cheap and sharp.

**Primitive mapping.** `cadelora.schedules`, `cadelora.schedule_versions`, `cadelora.schedule_occurrences`, `misfire_policy`, `max_catchup_count`, `dst_repeat_policy`, preview endpoint, RunBudget `blocked_quota`, schedule jobs.

**UI/UX surface.**
- **Upcoming & DST proof** on schedule detail: 12-month DST strip (spring gaps, fall repeats), next-12 local + UTC table with annotations ("02:30 does not exist on 2027-03-14 → skipped_dst_gap"), multi-timezone comparison selector, iCal export.
- **Occurrence ledger** tab: scheduled-for, detected-at, lateness, state chip, policy applied, resulting run link, reason. **"Why didn't it run?"** explainer per row; `Admit missed occurrence now` dialog with quota impact preview + typed confirm.
- **Versions** diff (cron/tz/input/handler version) with "3 in-flight runs pinned to v2"; misfire history; alerts config for `skipped_dst_gap`, `skipped_overflow`, `blocked_quota`.
- Template gallery in create flow: daily 9:00 local, weekdays 9:00, hourly, month-end, custom.

**API/SDK.** Existing preview; add `GET /schedules/{sid}/occurrences?state=skipped_*`; `POST /schedules/{sid}/occurrences/{oid}/admit`; webhooks `schedule.misfired`, `schedule.dst_gap_skipped`, `schedule.blocked_quota`; SDK recurrence helpers; optional `dst_gap_policy: skip | shift_forward` (default `skip` to preserve contract, explicit annotation either way).

**Effort.** S–M.

**Monetization.** Core schedule correctness all tiers; proof export, multi-tz comparison, misfire alerts, catch-up >10 Team+; long-retention audit export Enterprise.

**Risks.** 5-field cron can't express "last business day" (offer interval/template helpers, don't fake cron); tzdata updates (pin + changelog); skipped-gap default surprising (explain + optional shift policy); alert fatigue (only actionable defaults).

---

### 7. Replay Lab (dry-run + shadow)
**Problem.** Replay/redrive is scary: teams don't know if the handler version changed, whether effects will re-fire, how much quota it consumes, or whether the new output is correct. Competitors offer replay with a warning; none offer previewed side-effect reuse or shadow execution.

**Why competitors lack it / defensibility.** Cadelora has versioned handlers, replay version policy, deterministic effect keys, `business_key` dedup, RunBudget, artifacts, and the effect sink. Combining them yields replay modes competitors can't match without the effect ledger.

**Primitive mapping.** Handler version pinning; replay lineage; `effect_key` reuse; `business_key`; RunBudget; artifacts; batch/bulk action progress pattern; effect sink.

**UI/UX surface.**
- **Replay wizard:** mode cards — *Dry run* (no execution: validates handler version/schema, quota impact, effects reused vs new, conflicts), *Shadow* (runs in a shadow queue with external effects blocked; diff output vs original), *Live* (creates a new run). Options: version policy (current vs original), reuse confirmed effects (default on), target queue, max attempts. Preview line: "2 confirmed effects will be reused; 1 new effect will execute; est. 45s / 12 worker-min; quota after: 68%." Typed confirm for bulk.
- **Lineage tab** on run detail: original → replay → replay tree, with mode/actor/reason; **shadow compare** side-by-side JSON/log diff.
- Bulk replay reuses the existing async progress page + Abort.

**API/SDK.** `POST /jobs/{id}/replays` {mode: dry_run|shadow|live, version_policy, reuse_effects, target_queue_id}; `GET /replays/{id}`; SDK `ctx.isReplay`, `ctx.replayOf`, `ctx.shadow`; shadow queue flag `external_effects: blocked` (SDK effect client refuses; recommend egress proxy for hard guarantee).

**Effort.** M (dry-run) → L (shadow with enforcement).

**Monetization.** Dry-run all tiers; shadow + bulk Team+; shadow quota at reduced/zero rate (define).

**Risks.** Shadow side effects leaking (never claim hard block without egress control; use explicit warning + effect-client enforcement + allowlisted mocks); storage cost; naming confusion (retry vs redrive vs replay — keep "Replay" as primary verb, "Confirm absent & replay" for effects); non-deterministic handlers.

---

### 8. Batch Ledger & Selective Recovery
**Problem.** 10k fan-out (invoices, backfills, migrations, AI batches) breaks at partial failure: opaque progress, retrying everything, duplicate business keys, unknown effects mixed with plain failures, slow exports. Trigger caps `batchTrigger` at 1,000/call and bulk actions at 500 IDs; Sidekiq batches are Pro; Oban/River have workflows/batching but thinner triage.

**Why competitors lack it / defensibility.** Cadelora has atomic 1..10k batches, dense `batch_members`, atomic counters, resumable cancel (250/page), `completed_with_failures`, and business_key dedup so succeeded members are never re-run. Adding `redrive-failed` + clustering + export is incremental.

**Primitive mapping.** `cadelora.batches`, `cadelora.batch_members`, counters, `unknown_effect_count`, resumable cancel cursor, business_key, effect ledger, artifacts, bulk-action progress pattern.

**UI/UX surface.**
- **Batch detail ledger:** state donut + counts, failure clusters ("412 failed: upstream 429"), virtualized member table filterable by state (failed / unknown effect / cancelled / succeeded), per-member outcome/effect status/artifact link, throughput + ETA, resumable cancel progress.
- **Replay failed only** action (`Replay 412 failed`) with typed confirm, skips succeeded/cancelled, routes unknown effects to Effect Ledger first; conflict receipt (`N succeeded · M skipped · K conflicted`).
- **New batch wizard:** input source (paste JSONL, upload CSV artifact, map columns), schema + duplicate business_key validation, review & estimate (cost, duration, quota).
- **Export** results CSV/JSON (never paywalled).

**API/SDK.** `POST /batches/{bid}/redrive-failed`; `GET /batches/{bid}/members?state=failed`; `POST /batches/{bid}/export`; webhook `batch.completed_with_failures`; SDK `admitBatch` + `onBatchProgress`.

**Effort.** S–M.

**Monetization.** Core all tiers; batch size Free 100 / Pro 1k / Team 10k (align with existing plan ladder; check pricing table before shipping); exports all tiers; clustering/priority redrive Team+.

**Risks.** 10k-row UI performance (virtualize/keyset); clustering accuracy (server-side error class grouping); redrive business_key conflicts (explicit receipt); changing batch limits could affect existing plan promises — confirm with pricing owner.

---

### 9. Agent-Safe Operator Access
**Problem.** AI coding agents increasingly operate production queues. Competitors ship broad MCP tools (Trigger 142 tools, Hatchet local MCP, Inngest MCP webhook patching, Svix MCP). Broad API keys give agents destructive power: a prompt-injected agent can replay 10k runs or cancel a queue. Teams need agent productivity with human-grade guardrails.

**Why competitors lack it / defensibility.** Cadelora has `cadelora.rpc_operator_grants` — tokens ≤2 minutes bound to `action` + `canonical_command_sha256` — plus step-up UV, break-glass read-only, scoped API keys, and immutable audit. Wrapping MCP in **propose → human approve → signed single-command grant** is a governance moat, not a feature race.

**Primitive mapping.** `rpc_operator_grants`, `canonical_cmd_sha256`, step-up UV, RBAC/scoped API keys, audit actor kinds, approval holds (#5), Outbox notifications.

**UI/UX surface.**
- `/settings/agent-access`: agent identities (name, type, owner, allowed verbs, tenant/queue scope, blast-radius policy: max affected runs, time window, approval threshold), recent agent sessions timeline with kill switch ("Revoke all agent sessions"), audit filter `actor_kind=agent`.
- **Proposal cards** (reuse Approvals inbox): "Agent `claude-code` wants to replay 12 runs in queue `invoices` — canonical hash `3a7b…`" → Approve/Reject; on approve, console mints short-lived grant and executes (or returns token to agent).
- Run detail shows "Requested by agent (session …)" linking to audit.
- MCP tools: read (`list_runs`, `get_run`, `get_attempts`, `get_effect`, `get_usage`, `list_schedules`, `get_occurrences`) + propose-only mutations (`propose_replay`, `propose_cancel`, `propose_redrive_failed`). No direct destructive tools by default.

**API/SDK.** `POST /api/v1/agent-identities`; `POST /api/v1/agent-proposals` → `proposal_id` + canonical hash; `POST /api/v1/agent-proposals/{id}/approve` (mints existing rpc grant); `POST /api/v1/agent-sessions/{id}/revoke`; MCP server package (`@cadelora/mcp`); audit query `?actor_kind=agent`.

**Effort.** M–L.

**Monetization.** Read-only MCP Pro+ (or free read-only to seed AI-native adoption); governed mutations + proposals Team+; SSO-bound agent identities + audit export Enterprise.

**Risks.** Prompt injection (propose-only, blast caps, no raw secrets, short-lived grants); approval fatigue (auto-approve policies for low-risk reads/replays within cap); MCP churn (thin stable tool set); security review needed.

---

### 10. Control Epoch Quarantine & Failover Drill
**Problem.** During failover/restore/incident, stale workers and split-brain can commit effects. Competitors offer pause/terminate/drain but no installation-wide fencing epoch rotation with blast-radius preview, verification, and audit receipt. Cadelora's `control_epoch` exists but is an API call only.

**Why competitors lack it / defensibility.** Monotonic `control_epoch` in every attempt/effect authorization is Cadelora-specific. `RotateControlEpoch` already requires owner + step-up MFA + reason ≥12 chars.

**Primitive mapping.** `cadelora.installation_control.control_epoch`, `RotateControlEpoch`, reaper, worker session/bootstrap tokens, `cadelora.audit_events`, `support_breakglass_sessions` banner pattern.

**UI/UX surface.**
- `/settings/operations` (or **Incident tools**, owner/admin): current epoch card (epoch ID, age, active leases by epoch, workers by epoch), **Quarantine worker** action (preview leases/grants revoked), **Rotate fence epoch** wizard: (1) Quiesce (pause dispatch/drain with scope) → (2) Rotate (impact preview: "14 active leases on epoch e-1 will be fenced; 3 workers must re-enroll"; typed confirm `ROTATE EPOCH` + step-up) → (3) Verify (stale `CompleteAttempt` rejections, workers re-enrolled, jobs re-queued, unknown effects surfaced) + receipt/audit link.
- **Failover readiness card:** last PITR/restore drill, epoch age, worker version skew, last DR test; **staging drill** button.
- Persistent quarantine banner; copy: "Rotating the epoch fences every worker from the previous epoch. It does not copy data or change your database."

**API/SDK.** Existing `POST /api/v1/admin/control-epoch/rotate`; add `POST /control-epoch/preview`, `GET /control-epoch/status`, `POST /workers/{id}/quarantine`; webhook `control_epoch.rotated`; CLI `cadelora ops rotate-epoch`.

**Effort.** S–M.

**Monetization.** Team+ (governance/DR); drills + evidence Enterprise.

**Risks.** Dangerous operation (step-up, typed confirm, preview, staging-only drills); re-enrollment storm (staged/backoff); false DR confidence (copy clarifies fencing ≠ replication).

---

### 11. Truthful State / Freshness Contract
**Problem.** Dashboards show stale green or partial data as complete; operators make wrong incident calls. Research across 17 queue dashboards and 26 dev consoles found stale/unknown/partial states almost never explicit. Cadelora's 8-state UI matrix is a design principle, not yet an API contract.

**Why competitors lack it / defensibility.** Cadelora already has `UNKNOWN_RECONCILING`, unknown effect, stale lease semantics, SSE watch, and the 8-state matrix. Making freshness a response contract makes "no stale green" a brand promise competitors' UI-only patches can't match.

**Primitive mapping.** 8-state `<DataView>`, SSE `Last-Event-ID`, reaper/lease expiry, `UNKNOWN_RECONCILING`, status page components, 409 conflict envelope.

**UI/UX surface.** Global **FreshnessBadge** in header/table corners (`Live · as of 10:42:03` / `Stale 45s` / `Partial — 2 of 3 sources` / `Unknown — last known …`); `<DataView>` wrapper enforces all 8 states; degraded banner; run detail "Final state — live watch ended"; 409 conflict panel with reload/diff; status page uses same contract; "Export includes freshness metadata".

**API/SDK.** Standard response envelope `meta.freshness {as_of, source, lag_ms, completeness, degraded_components, unknown_count}` on all GETs; `GET /status.json` with components + freshness; SSE resume tokens + `gap_detected` event; SDK `watch()` surfaces gaps.

**Effort.** S–M.

**Monetization.** All tiers; SLA reporting/status history Team+.

**Risks.** Overhead/caching; false stale alarms (thresholds per view); contract migration for existing endpoints (version envelope).

---

### 12. Compliance Evidence Pack & Auditor Mode
**Problem.** Enterprise buyers need SOC 2/DPA/access-review evidence; teams screenshot audit logs and configs. Competitors provide raw audit logs, not packaged evidence or auditor sessions.

**Why competitors lack it / defensibility.** Cadelora has immutable audit, dual-logged break-glass, SSO/domain verification, RBAC last-admin guard, retention + GDPR erasure dry-run, status/uptime, and `cadelora_audit_ro`. Packaging these is aggregation, not new infrastructure.

**Primitive mapping.** `cadelora.audit_events`, `cadelora.operator_audit_events`, break-glass sessions, SSO connections, RBAC, retention/erasure, status/SLA, invoices/usage.

**UI/UX surface.** `/settings/compliance`: control cards (Access · Change · Execution integrity · Data protection · Availability · Billing) with "Evidence available / Action needed"; date range; **Generate evidence pack** (async progress → signed manifest + PDF/JSON zip); **Auditor sessions** table (create time-boxed read-only session, max 7d, scope, revocable, watermarked, dual-logged); **Access review** table (members, roles, last active, SSO, API keys, agent identities); subprocessors + DPA acceptance history; retention/erasure log.

**API/SDK.** `POST /compliance/evidence-packs` {range, controls}; `GET /compliance/evidence-packs/{id}`; `POST /compliance/auditor-sessions` {email, ttl, scope}; `GET /compliance/controls`; CLI `cadelora compliance pack`.

**Effort.** M.

**Monetization.** Enterprise (pack + auditor sessions); access review + audit export Team+.

**Risks.** Overclaiming certification (say "control evidence", not "SOC 2 certified"); stale evidence (generated_at + hashes); PDF maintenance; auditor session security (read-only, scoped, expiring, watermarked, audit).

---

## 7. Figma-ready screen ideas

**Frame standard:** 1440×900, full sidebar on console screens (per `research/98`), light/dark for new foundations, 8-state variants for every list/detail. Language: plain English; no DRR/DLQ/fence jargon in primary UI (operators get an "Advanced" disclosure). Naming: `CD-1XX · <Name>`. Portal frames use a separate light-brandable shell (no console sidebar).

### 7.1 New screen index (extends `research/98`)

| Frame | Route | Layout / key components | Signature copy | 8-state notes |
|---|---|---|---|---|
| **CD-109 · Effects — Needs resolution** | `/effects` | KPI strip (Unknown count, oldest age, resolved today) · tabs · table (effect key mono, run, tenant, handler, fence, status chip, impact, age) · bulk select | "Prove what happened. Resolve unknown effects without guessing." | Empty = "No unknown effects — every side effect has evidence." Loading skeleton rows; Stale badge; Partial if receipt store unavailable |
| **CD-110 · Effects — All / Resolved** | `/effects?tab=all` | Same table + filters (status, tenant, handler, date) + saved views | "Confirmed applied · Confirmed absent · Replaying" | Forbidden hides raw payload, keeps IDs/status |
| **CD-111 · Effect detail — Proof chain** | `/effects/:id` | Left: vertical proof chain (key → attempt/fence → outbound evidence → lease expiry → unknown → resolution) · right: input summary, receipt artifact, audit, Export certificate | "Effect key computed from tenant, run, business key, and step. Fence 42 could not be reused by a stale worker." | Unknown = amber dashed; Conflict = "Run changed since opened" with reload |
| **CD-112 · Resolve effect dialog** | modal | Two radio cards (Applied / Not applied — replay), receipt ref input, reason textarea (≥12), consequence preview, typed-confirm on replay | "Confirming applied marks the run succeeded without running it again." / "Replaying creates Attempt 2 under fence 43. The effect key stays the same." | Error inline via `aria-describedby`; busy state on submit; 409 conflict variant |
| **CD-113 · Effect certificate preview** | `/effects/:id/certificate` | A4 preview: hashes, fence, epoch, timestamps, actor, receipt, audit IDs; Download PDF/JSON | "Effect certificate — generated from the execution ledger" | Loading PDF skeleton; error retry |
| **CD-114 · Queues → Fair share (Control room)** | `/queues/:id/fairness` | Header explainer · service-share stacked chart (actual vs weight) · starvation alert card · deficit ledger table (weight edit, deficit, slots, dispatched, p95 wait) · row expand last decisions | "Fair share keeps one busy customer from delaying everyone else." | Stale sparkline; Unknown if metrics store lagging; Partial if some tenants no data |
| **CD-115 · Fair share — Simulator drawer** | drawer | Weight slider/presets, backlog inputs, projected share chart, p95 wait, risk badge, `Apply weight` + reason | "At weight 2, Acme's projected share drops from 34% to 11%; p95 wait for Beta falls from 4m to 50s." | Loading projection skeleton; conflict if weight changed meanwhile |
| **CD-116 · Why this order? drawer** | from run detail | Deficit snapshot at claim time, plain-language timeline, link to queue fairness | "At 10:42:03Z Beta had 420 credits vs Acme's 80, so Beta was claimed first." | Unknown if decision not sampled ("older than retention") |
| **CD-117 · Tenant 360** | `/tenants/:id` | Tabs Overview / Runs / Fair share / Usage / Effects · KPI tiles · portal status · actions (hold, weight, portal session) | "Everything one customer sees and consumes." | Partial if portal disabled; Forbidden for non-operator roles |
| **CD-118 · Fair-share report** | modal | Range picker, per-tenant share/wait table, chart, export CSV/PDF | "Fair-share report · November 2026" | Empty range state; async PDF state |
| **CD-119 · Customer portal — Home** | `/portal/:slug` | Portal shell (logo, tenant name, support link) · cards: Running, Queued, Needs attention, Next scheduled run, Fair-share position, Usage vs limit, Recent artifacts | "Your work with Acme. Live status, schedules, and usage." | Stale/Unknown explicitly shown; no internal worker/fence data |
| **CD-120 · Customer portal — Runs / Run detail** | `/portal/:slug/runs` | Scoped table; run detail plain-language timeline, redacted logs/payloads, artifacts, Contact support | "Run `run_9f3k` · Succeeded in 42s" | Forbidden hides redacted fields with explanation; unknown effect shows "We're checking with the provider" |
| **CD-121 · Settings → Customer portal** | `/settings/portal` | Enable toggle, domain verify, branding, **field-visibility matrix**, allowed actions, session TTL, watermark, sessions table, `View as customer` preview | "Choose exactly what your customers can see." | Preview banner persistent; conflict on domain already verified elsewhere |
| **CD-122 · Share link create/manage** | modal + table | Resource picker, TTL presets, watermark toggle, created links table with revoke | "Anyone with this link can view this run until it expires or is revoked." | Expired/revoked states; copy one-time URL toast |
| **CD-123 · Approvals inbox** | `/approvals` | Tabs `Waiting on me (n)` / `All open` / `Resolved` · cards/table (summary, tenant, requester, age, expires-in, risk) | "Approve high-risk actions before they happen." | Empty = "Nothing waiting on you"; stale age badge; expired rows |
| **CD-124 · Approval detail** | `/approvals/:id` | Left: what will happen (summary, amount, payload diff, policy reason, prior attempts) · right: run/attempt/fence/effect context/audit · Approve/Reject + step-up modal | "Refund $420.00 to Acme · requested by worker · expires in 3h" | Invalidated (version changed), expired, conflict, forbidden (not an approver) |
| **CD-125 · Settings → Approval policies** | `/settings/approvals` | Policy list + builder (scope, condition, approvers, four-eyes/quorum, timeout, channels) | "Ask a human before money moves." | Validation errors; empty state with template |
| **CD-126 · Billing → Spend controls** | `/billing?tab=spend` | Policy tree table (scope, cap, action, current %, alerts, owner) · forecast card · spike card · create policy | "Set the ceiling before the bill arrives." | At-cap card with `402` link; past-due restricted state keeps controls visible |
| **CD-127 · Create spend policy drawer** | drawer | Scope picker, cap input (min or $), action radio cards, priority floor, thresholds, "What happens at cap" preview | "At cap, hold new work in this queue — running jobs finish." | Preview loading; conflict if scope deleted |
| **CD-128 · Usage ledger — Why charged?** | `/billing/usage` | Line items + drawer: billable vs zero-charge reason, linked runs, policy | "Zero charge: run was cancelled before it started (`cancelled_free`)." | Unknown if usage aggregation lagging ("last aggregated 10:40") |
| **CD-129 · Schedule — Upcoming & DST proof** | `/schedules/:id/upcoming` | 12-month DST strip, next-12 local+UTC table, annotations, multi-tz compare, iCal | "02:30 doesn't exist on Mar 14 in New York — this run will be skipped (`skipped_dst_gap`)." | Empty for paused/retired; stale tzdata notice |
| **CD-130 · Schedule — Occurrence ledger** | `/schedules/:id/occurrences` | Table: scheduled-for, detected-at, lateness, state chip, policy, run link, "Why didn't it run?" | "Why didn't it run? The scheduler was paused during the window; policy `skip` applied." | `blocked_quota` links to usage; `skipped_*` chips |
| **CD-131 · Admit missed occurrence dialog** | modal | Occurrence summary, quota impact, typed confirm | "Admit this missed run now? It will use 12 worker-minutes." | 402 quota state; conflict if already admitted |
| **CD-132 · Replay wizard** | `/runs/:id/replay` | Step 1 mode cards (Dry run / Shadow / Live) · Step 2 options · Step 3 preview (effects reused, new effects, quota, duration) · Step 4 confirm | "Dry run checks what would happen without running anything." | Preview skeleton; conflict if run already replaying; forbidden shadow on Free |
| **CD-133 · Replay lineage** | run detail tab | Tree of original → replays with mode, actor, reason, outcome; shadow compare diff | "Original run → Replay by @maya (dry run) → Replay by agent (live)" | Partial if old runs outside retention |
| **CD-134 · Batch ledger** | `/batches/:id` | Donut + counters · failure clusters · virtualized member table · filters · throughput/ETA · Replay failed only · Export | "9,995 succeeded · 5 failed · Replay 5 failed only" | Unknown effect members routed to Effects; empty/loading/partial |
| **CD-135 · Batch — Replay failed only dialog** | modal | Count, first IDs, skipped succeeded count, conflict preview, typed confirm | "Replay 5 failed runs? 9,995 succeeded runs will not re-run." | Conflict receipt after submit |
| **CD-136 · Settings → Agent access** | `/settings/agent-access` | Agent identities table, permissions matrix, blast-radius policy, recent sessions timeline, Revoke all | "Agents can look. Changes need a signed grant and a human." | Revoked session state; forbidden for non-admins |
| **CD-137 · Agent proposal card** | Approvals inbox | Agent identity, proposed verb, affected count, canonical hash, scope, Approve/Reject | "Agent `claude-code` proposes replaying 12 runs in `invoices`." | Expired proposal; hash mismatch conflict |
| **CD-138 · Incident tools — Fence epoch** | `/settings/operations` | Current epoch card, active leases by epoch, workers by epoch, Quarantine worker, Rotate fence epoch, Failover readiness | "Rotating fences every worker from the previous epoch. It does not copy data." | Unknown if worker telemetry stale; owner-only forbidden state |
| **CD-139 · Rotate epoch wizard** | modal/flow | 3 steps (Quiesce → Rotate with impact preview + typed `ROTATE EPOCH` + step-up → Verify) + receipt | "14 active leases will be fenced; 3 workers must re-enroll." | Busy/reconciling state; error with retry |
| **CD-140 · Compliance — Evidence packs** | `/settings/compliance` | Control cards, date range, Generate pack, packs table, Auditor sessions, Access review | "Evidence, generated from the ledger that runs production." | Generating progress; expired auditor session; forbidden |
| **CD-141 · Freshness states set** | global | FreshnessBadge, stale/partial/unknown/conflict/forbidden panels, degraded banner | "Stale — last known 10:42:03 · Showing partial data (2 of 3 sources)" | The set itself |

### 7.2 New components for page 02 (Components)

- `EffectStatusChip` (Unknown / Confirmed applied / Confirmed absent / Replaying) — icon + text, never color alone.
- `ProofChain` vertical timeline with evidence nodes + receipt attachment.
- `FairnessShareChart` (stacked area: actual vs configured weight) + `DeficitLedgerTable` + `WeightControl` (presets Low/Normal/High/Guaranteed).
- `FieldVisibilityMatrix` (rows: payload/result/logs/artifacts/worker ID/fence/quota; columns: hidden/redacted/visible) with "Preview as customer" button.
- `PortalShell` (light-brandable: logo, tenant name, support link; no console sidebar).
- `ApprovalCard`, `ApprovalPreviewPane` (diff + policy reason), `StepUpModal`.
- `SpendPolicyTree`, `CapActionRadioCards`, `UsageLedgerTable` + `ZeroChargeReasonChip`.
- `OccurrenceLedgerTable`, `DSTYearStrip`, `MisfireExplainer`.
- `ReplayModeCard`, `ReplayPreviewList`, `LineageTree`.
- `FreshnessBadge`, `StaleBanner`, `PartialDataPanel`, `UnknownPanel`, `ConflictPanel` (reload/diff).
- `EpochWizardStepper`, `ImpactPreviewList`, `EvidenceControlCard`, `AuditorSessionRow`.
- `AgentSessionTimeline`, `ProposalCard`, `BlastRadiusMeter`.

### 7.3 Copy rules for new surfaces

- Verbs: **Confirm applied**, **Confirm absent & replay**, **Resolve**, **Apply weight**, **Replay failed only**, **Approve**, **Reject**, **Rotate fence epoch**, **Generate evidence pack**.
- Explainers in one sentence, with `?` tooltips:
  - Fairness: "Each customer earns a turn based on weight. A busy customer can't take more than their share while someone else is waiting."
  - Effects: "If a worker disappears mid-call, we mark the effect unknown and won't re-run it until a person confirms what happened."
  - Approvals: "Approvals are tied to this exact run and payload. If the run retries with different data, the approval expires."
  - Spend: "At your limit, new work waits in this queue. Running jobs finish."
- Keep `fencing_token`, `control_epoch`, `deficit_balance`, `effect_key` in **Advanced → Lease & fence** disclosures for operators; show plain equivalents elsewhere ("Attempt 2 · fence 43").

---

## 8. API/SDK surface summary (new endpoints)

| Domain | Endpoint | Purpose | Notes |
|---|---|---|---|
| Effects | `GET /api/v1/tenants/{tid}/effects?status=unknown&job_id=` | Certainty inbox / filtered list | Keyset pagination; freshness meta |
| Effects | `GET /api/v1/tenants/{tid}/effects/{eid}` | Proof chain | Includes audit links, evidence, resolution |
| Effects | `POST /api/v1/tenants/{tid}/effects/{eid}/evidence` (or gRPC `RecordEffectEvidence`) | Worker/SDK records outbound start + receipt | Idempotent by effect key |
| Effects | `POST /api/v1/tenants/{tid}/jobs/{jid}/effect-resolve` | Existing resolve; add `receipt_artifact_id` | Keep `expected_job_version`, reason ≥12 |
| Effects | `GET /api/v1/tenants/{tid}/effects/{eid}/certificate?format=json|pdf` | Proof artifact | Async PDF state |
| Fairness | `GET /api/v1/tenants/{tid}/queues/{qid}/fairness` | Snapshot: deficits, weights, waits, decisions | Freshness meta |
| Fairness | `POST /api/v1/tenants/{tid}/queues/{qid}/fairness/simulate` | What-if weights | Same math as claim path |
| Fairness | `GET /api/v1/tenants/{tid}/queues/{qid}/dispatch-decisions?job_id=` | "Why this order?" | Sampled retention |
| Fairness | `PUT /api/v1/tenants/{tid}/queues/{qid}/weight` (extends UpdateQueuePolicy) | Set weight/min_slots | Reason ≥12; audit |
| Fairness | `GET /api/v1/tenants/{tid}/fairness-report?range=` | QBR export | CSV/PDF |
| Portal | `POST /api/v1/tenants/{tid}/portal-sessions` | Mint scoped session | TTL, actions, one-time token |
| Portal | `POST /api/v1/tenants/{tid}/share-links` / `DELETE /share-links/{id}` | Expiring revocable run/batch/schedule links | Watermark option |
| Portal | `GET /api/v1/portal/...` | Tenant-scoped reads | RLS via `set_config('app.tenant_id')` |
| Spend | `POST/GET/PUT /api/v1/spend-policies` | Scope policies (org/tenant/queue/handler/schedule) | Precedence: most restrictive |
| Spend | `POST /api/v1/spend-policies/simulate` | Preview enforcement + cost | |
| Spend | `GET /api/v1/usage/ledger`, `GET /api/v1/billing/forecast` | Explainability + forecast | Zero-charge reasons |
| Approvals | `POST /api/v1/approval-policies` | Policy CRUD | Scope + conditions |
| Approvals | `GET /api/v1/approvals`, `POST /api/v1/approvals/{aid}/decide` | Inbox + decision | `expected_job_version`, step-up |
| Approvals | Worker `RequestApproval` | Durable hold | Returns `approval_id`; releases slot |
| Schedules | `GET /api/v1/tenants/{tid}/schedules/{sid}/occurrences?state=skipped_*` | Occurrence ledger | Existing table |
| Schedules | `POST .../occurrences/{oid}/admit` | Admit missed run | Quota preview; typed confirm |
| Replay | `POST /api/v1/tenants/{tid}/jobs/{jid}/replays` | dry_run / shadow / live | Version policy, reuse_effects |
| Replay | `GET /api/v1/replays/{rid}` | Progress/lineage | |
| Batches | `POST /api/v1/tenants/{tid}/batches/{bid}/redrive-failed` | Selective recovery | Skips succeeded; unknown routed |
| Batches | `GET /batches/{bid}/members?state=failed`, `POST /batches/{bid}/export` | Triage + export | Never-paywall export |
| Agents | `POST /api/v1/agent-identities`, `POST /api/v1/agent-proposals`, `POST /api/v1/agent-proposals/{id}/approve`, `POST /api/v1/agent-sessions/{id}/revoke` | Governed agent ops | Reuses `rpc_operator_grants` |
| Ops | `POST /api/v1/admin/control-epoch/preview`, `GET /control-epoch/status`, `POST /workers/{id}/quarantine` | Blast-radius preview + status | Extends existing rotate |
| Compliance | `POST /api/v1/compliance/evidence-packs`, `POST /compliance/auditor-sessions`, `GET /compliance/controls` | Evidence + auditor access | Signed manifest |

**Cross-cutting response envelope (proposal #11):**
```json
{
  "data": { "...": "..." },
  "meta": {
    "freshness": {
      "as_of": "2026-12-16T10:42:03Z",
      "source": "primary",
      "lag_ms": 120,
      "completeness": "full",
      "degraded_components": [],
      "unknown_count": 0
    }
  }
}
```

**Webhooks (new):** `effect.unknown`, `effect.resolved`, `fairness.starvation_risk`, `spend.threshold_crossed`, `spend.cap_reached`, `spend.anomaly_detected`, `approval.requested`, `approval.decided`, `approval.expired`, `approval.invalidated`, `schedule.misfired`, `schedule.dst_gap_skipped`, `schedule.blocked_quota`, `batch.completed_with_failures`, `portal.session.created`, `control_epoch.rotated`, `compliance.evidence_pack.ready`.

---

## 9. Packaging & never-paywall guardrails

**Rules that must not break** (ch. 00 §6): security controls & alerts, customer data export, billing transparency/self-cancel, in-flight safety cancellation, GDPR erasure are never gated by plan or entitlement state.

| Capability | Free | Pro ($49) | Team ($199) | Enterprise ($999+) |
|---|---|---|---|---|
| Effects inbox + resolve + JSON export | ✓ | ✓ | ✓ | ✓ |
| Effect evidence retention | 7d (plan retention) | 30d | 90d | 365d+ |
| Multi-effect steps, receipt artifacts, `effect.unknown` webhooks | — | — | ✓ | ✓ |
| Effect certificate PDF / SSO / audit export | — | — | — | ✓ |
| Fairness panel (own queues) | basic | ✓ | ✓ | ✓ |
| Fairness simulator / guaranteed floor / reports | — | — | ✓ | ✓ |
| Fair-share SLA evidence / custom weights | — | — | — | ✓ |
| Share links | — | ✓ | ✓ | ✓ |
| Customer portal (read-only) | — | — | ✓ | ✓ |
| White-label portal, actions, IP allowlist | — | — | — | ✓ |
| Spend caps + alerts + usage ledger | ✓ | ✓ | ✓ | ✓ |
| Per-tenant spend policies + chargeback export | — | — | ✓ | ✓ |
| Forecast | — | ✓ | ✓ | ✓ |
| Anomaly detection / protected spend | — | — | — | ✓ |
| Approval decisions (authorized approvers) | ✓ | ✓ | ✓ | ✓ |
| Approval policies, four-eyes, channels | — | simple hold | ✓ | ✓ |
| Quorum, step-up, SLA escalation | — | — | — | ✓ |
| Schedule correctness + occurrence ledger | ✓ | ✓ | ✓ | ✓ |
| Proof export, multi-tz, alerts, catch-up >10 | — | — | ✓ | ✓ |
| Replay dry-run | ✓ | ✓ | ✓ | ✓ |
| Shadow replay / bulk replay | — | — | ✓ | ✓ |
| Batch core + export | ✓ (100) | ✓ (1k) | ✓ (10k) | ✓ (10k) |
| Read-only MCP | — | ✓ | ✓ | ✓ |
| Governed agent mutations / proposals | — | — | ✓ | ✓ |
| Epoch quarantine console | — | — | ✓ | ✓ |
| Failover drills / evidence | — | — | — | ✓ |
| Freshness contract | ✓ | ✓ | ✓ | ✓ |
| Compliance evidence pack + auditor sessions | — | — | — | ✓ |
| Access review + audit export | — | — | ✓ | ✓ |

**Value metric fit:** worker-minutes stay the value metric; all new features either improve trust in that meter (cost firewall, zero-charge ledger) or sell governance to higher tiers (Team/Enterprise), protecting the 4-rung ladder and >77% margin model in ch. 00. Avoid charging per "approval" or per "effect" — it punishes safety behavior and invites gaming.

---

## 10. Sequencing, dependencies & success metrics

### 10.1 Now (0–3 months) — "Trust compounding" (S/M, mostly UI + contract)
1. **#1 Effect Ledger** job-level (list, proof chain, resolve dialog, JSON certificate, SDK effect helper). *Depends on existing effect fields/resolve.*
2. **#6 Schedule Proof & Misfire Ledger** (occurrence ledger UI, why-didn't-it-run, admit missed, alerts). *Depends on occurrence table/preview.*
3. **#8 Batch Ledger** (failure clusters, redrive-failed endpoint, export). *Depends on batch members.*
4. **#4 Cost Firewall phase 1** (org/tenant caps, usage ledger explainer, forecast). *Depends on Redis counters extension.*
5. **#11 Freshness Contract** (response envelope + FreshnessBadge + 8-state enforcement). *Depends on middleware + DataView.*
6. **#3 Share links** (expiring/revocable run/batch/schedule links). *Fast slice of portal value; depends on token/session infra.*

### 10.2 Next (3–6 months) — "Platform moat"
7. **#2 Fair-Share Control Room** (snapshots, decisions, simulator, tenant 360).
8. **#3 Customer Portal read-only v1** (portal shell, field matrix, sessions, preview).
9. **#5 Approval Gates phase 1** (policy + hold + inbox + fence/version binding).
10. **#7 Replay Lab dry-run** (+ lineage).
11. **#9 Agent-Safe Access** (read-only MCP + proposals + approvals reuse).
12. **#1 Effect Ledger step-level** (multi-effect per job + receipt artifacts).

### 10.3 Later (6–12 months) — "Enterprise proof"
13. **#3 Portal white-label + actions**; **#2 guaranteed floor/SLA reports**.
14. **#5 quorum/step-up/escalation**; **#7 shadow replay**.
15. **#10 Epoch Quarantine & Failover Drill**.
16. **#12 Compliance Evidence Pack & Auditor Mode**.
17. **#4 anomaly detection / protected spend**.

### 10.4 Success metrics (instrument from day one)
- **Certainty:** unknown-effect rate per 1k runs; median time-to-resolution; % paid orgs using SDK effect helper; confirmed double-charge incidents = 0; support escalations tagged "unknown outcome" ↓.
- **Fairness:** % multi-tenant Team orgs with ≥2 weighted tenants; p95 wait ratio between small and large tenants under burst; simulator→apply conversion; fair-share reports exported; churn/ticket themes.
- **Tenant trust:** share links created; portal sessions/week; weekly active tenant viewers; tickets deflected; Team→Enterprise portal upgrades.
- **Cost:** % orgs with ≥1 spend policy; cap-hit events handled gracefully (no runaway overage); invoice disputes ↓; forecast accuracy.
- **Safety:** approval median decision time; stale-approval invalidations; agent proposals approved/rejected; shadow replay external effect leaks = 0; epoch drills completed.
- **Business:** Pro→Team and Team→Enterprise expansion attributed to governance features; NRR; win/loss mentions of "proof/certainty/fairness/portal".

---

## 11. What NOT to build (anti-gimmicks)

1. **MicroVM/code sandboxes.** Inngest, Trigger, Modal, Hatchet/Pydantic AI, Cloudflare/Vercel are all-in; Cadelora's blueprint explicitly excludes it. Instead, document how workers can run sandboxed jobs on Modal/E2B and report effects/approvals back.
2. **AI copilot chat bolted onto the console.** Low trust value; competitors already ship MCP/agents. Build governed *agent access* (#9), not a chatbot.
3. **A general workflow/DAG DSL.** Temporal/Inngest/Oban/River own this. Cadelora's proof objects (effects, approvals, batches) deliver more unique value without becoming a workflow language.
4. **Agent evals/scores/experiments.** Inngest/Trigger are investing heavily; not Cadelora's wedge.
5. **Custom dashboard builder.** Observability sprawl; fixed, truthful views + exports beat widget builders at this stage.
6. **Public job marketplace/template store.** Premature; templates belong inside schedule/batch wizards.
7. **Per-effect/per-approval metering.** Punishes safety behavior; keep the worker-minute value metric and monetize depth/governance.

---

## 12. Risk register (top 8)

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Effect certainty overpromises ("exactly-once") and downstream ignores idempotency | Med | High | Language discipline ("recorded evidence"); effect policy options; SDK helpers; test sink; document downstream requirements |
| Portal leaks tenant data/PII | Low–Med | Critical | Deny-by-default field matrix; server-side redaction; no raw payloads by default; short TTL; watermark; audit; pen test |
| Fairness simulator diverges from claim SQL | Med | Med | Share one Go/SQL function; golden tests; label as estimate; show applied weights |
| Spend caps cannibalize overage revenue | Med | Med | Position as trust/upgrade driver; keep overage opt-in on Pro; Team/Enterprise value; monitor expansion |
| Approval holds consume worker slots / create workflow creep | Med | Med | Durable hold releases slot; re-queue under fresh fence; scope to approvals + effects, not DAGs |
| Agent/MCP prompt injection triggers destructive action | Med | High | Propose-only default; blast-radius caps; ≤2m command-hash-bound grants; human approval; no raw secrets |
| Shadow replay causes real side effects | Low–Med | High | Dry-run default; explicit warning; SDK effect client blocks; egress proxy for hard guarantee; staging-first |
| Compliance pack overclaims certification | Med | Med | "Control evidence," generated_at + hashes; legal review; no certification language without audit |

---

## 13. Sources

**Vendor pricing/docs/changelogs (accessed 2026-12-16):**
- Hatchet pricing: https://hatchet.run/pricing · tasks: https://docs.hatchet.run/v1/tasks · concurrency: https://docs.hatchet.run/v1/concurrency · Pydantic AI: https://pydantic.dev/articles/hatchet-pydantic-ai
- Trigger.dev pricing: https://trigger.dev/pricing · changelog: https://trigger.dev/changelog · metadata: https://trigger.dev/docs/runs/metadata · idempotency: https://trigger.dev/docs/idempotency
- Inngest pricing: https://www.inngest.com/pricing · flow control: https://www.inngest.com/docs/durable-execution/flow-control · HITL: https://www.inngest.com/docs/durable-execution/durable-agents/human-in-the-loop · changelog: https://www.inngest.com/changelog · noisy-neighbor blog: https://www.inngest.com/blog/fixing-multi-tenant-queueing-concurrency-problems
- Temporal pricing: https://temporal.io/pricing · cloud pricing docs: https://docs.temporal.io/cloud/pricing · always-on agents: https://temporal.io/blog/the-durable-execution-behind-always-on-agents
- River: https://riverqueue.com/ · River Pro: https://riverqueue.com/pro
- Oban Pro: https://oban.pro/ · pricing: https://oban.pro/pricing
- Sidekiq: https://sidekiq.org/
- Modal pricing/sandboxes: https://modal.com/pricing
- Railway: https://railway.com/pricing · Render: https://render.com/pricing · Koyeb: https://www.koyeb.com/pricing · Fly.io: https://fly.io/docs/about/pricing/ · PlanetScale: https://planetscale.com/pricing
- Restate: https://restate.dev/ · DBOS: https://www.dbos.dev/
- Cloudflare Workflows / Vercel Workflow billing context: https://dev.to/hpoyrazk/inngest-alternatives-in-2026-compared-by-what-each-one-bills-311i

**Complaints / reviews / market evidence:**
- Temporal HN (heavy/expensive self-host): https://news.ycombinator.com/item?id=48314087 · https://news.ycombinator.com/item?id=44844763
- Temporal Cloud G2 reviews: https://www.g2.com/products/temporal-cloud/reviews
- Trigger.dev sentiment/cost: https://thereisanagentforthis.com/agent/trigger-dev/
- Redis/BullMQ outbox story: https://madmorett.com/articles/redis-is-the-ceiling/
- AWS SQS fair queues: https://aws.amazon.com/blogs/compute/building-resilient-multi-tenant-systems-with-amazon-sqs-fair-queues/
- Martin Fowler, durable execution for agents: https://martinfowler.com/articles/durable-execution-agents.html
- OpenAI Agents guardrails/approvals: https://developers.openai.com/api/docs/guides/agents/guardrails-approvals
- OWASP AISVS C09-02 high-impact action approval: https://github.com/OWASP/AISVS/blob/main/1.0/research/chapters/C09-Orchestration-and-Agents/C09-02-High-Impact-Action-Approval.md

**Internal research referenced:**
- `research/README.md`, `research/01-orchestration-platforms.md`, `research/02-queue-dashboards.md`, `research/90-mobbin-findings.md`, `research/91-mobbin-findings-part2.md`, `research/97-competitor-language-and-ia.md`, `research/98-cadelora-screen-index.md`, `research/99-master-design-synthesis.md`
- Blueprint chapters: `00` (ICP, pricing, never-paywall), `10` (FSMs, effect certainty), `11` (schedules, batches, DRR), `36` (break-glass, erasure), `40` (admission/idempotency/business_key), `60` (HTTP admission), `63` (schedule/batch/artifact/governance API), `66` (unknown-effect resolution, grants, step-up)

**Mobbin:** web screen searches for approval/usage-limit patterns (e.g., Relevance AI, Lemni, Assembly, Melio, Microsoft Teams) confirmed recurring approval-queue and usage-banner patterns; full Mobbin corpus for this project remains in `research/90` and `research/91` (collection: https://mobbin.com/collections/b1b04414-6113-413d-a53b-8dda9edcb599/mobile/screens).
