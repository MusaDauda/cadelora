# Cadelora Unique Differentiators: Signature Proof Surfaces and Governance Bets

Cadelora's brand promise is **"Proof, not promises."** The platform owns the layer competitors cannot retrofit: **a provable operations ledger** in PostgreSQL 18 where every job's side effect, fair share, cost, approval, and customer-visible state is backed by a durable, exportable proof object grounded in `fencing_token`, deterministic `effect_key`, persisted Deficit Round-Robin (DRR), `FORCE ROW LEVEL SECURITY`, and `RunBudget`. This chapter defines the product contracts for the **three signature bets** — **Effect Ledger & Certainty Inbox**, **Fair-Share Control Room**, and **Trusted Tenant Portal** — plus the selected secondary bets, the in-app AI assistant **Ask Cadelora** (#13), and **Archil Sandboxes** (#14), a **default-on metered capability** governed by the same ledger, `RunBudget`, cost preview, confirmation, and audit. Storage and sandboxes are **provider-agnostic** behind Cadelora-owned interfaces (`ArtifactStore`, `SandboxProvider`): **Archil is the reference/default provider**, but operators/customers can replace it or run multiple providers simultaneously (regions, residency, GPU/runtime, primary+fallback, per-customer routing, cost optimization, outage fallback). Every contract maps to existing Cadelora primitives; none introduces a new workflow DSL, uncontrolled sandbox race, vendor lock-in, or paywalled safety control.

> **Legacy internal names:** Product surfaces use the Cadelora name. Internal contracts retain `cadelora_` schema prefixes, `cadelora-api`/`cadelora-admin`/`cadelora-worker`, and `CADELORA_*` environment variables where compatibility requires them.

## Selected scope (user decision)

Committed differentiators: **#1 Effect Ledger & Certainty Inbox, #2 Fair-Share Control Room, #3 Trusted Tenant Portal, #4 Cost Firewall & Tenant P&L, #6 Schedule Proof & Misfire Ledger, #7 Replay Lab, #8 Batch Ledger & Selective Recovery, #9 Agent-Safe Operator Access, #10 Control Epoch Quarantine & Failover Drill, #11 Truthful State / Freshness Contract, #12 Compliance Evidence Pack & Auditor Mode, #13 In-App AI Assistant ("Ask Cadelora"), and #14 Archil Sandboxes (default-on metered capability, provider-agnostic storage/sandbox layer)**. #14 is documented in full in [Chapter 77](77-archil-artifact-storage.md); its AI tool surface is in [Chapter 76](76-llm-mcp-integration.md) §4.4 and [Chapter 79](79-in-app-ai-assistant.md) §3.4. Provider-agnostic storage/sandbox management and routing screens are CD-174..177 in [Chapter 77](77-archil-artifact-storage.md) and `research/98-cadelora-screen-index.md`.

**#5 (standalone Approval Gates) is NOT a committed standalone differentiator.** Fence-bound approval holds/quorum policies remain optional and unscheduled (see §5.2). **Safe confirmation before destructive actions remains baseline behavior** on every surface — server-rendered confirmation summaries, single-use tokens, idempotency receipts, and audit — as defined in [Chapter 76](76-llm-mcp-integration.md) §5 and [Chapter 79](79-in-app-ai-assistant.md) §7.3. #13 is documented in full in [Chapter 79](79-in-app-ai-assistant.md).

## 1. Thesis and Primitive-to-Claim Map

Cadelora should not build its own hosted code-sandbox orchestration, model evals, realtime chat, or generic DAG engines. It ships **provider-agnostic isolated sandboxes as a default-on metered capability** (Archil is the reference/default provider; Modal, Fly Machines, E2B, Kubernetes/containerd/custom are replaceable or simultaneous alternatives, and artifacts use provider-neutral `ArtifactStore` with Archil/S3-compatible/local implementations), so any workspace can run untrusted or AI-generated code when needed and operators can route by region, residency, GPU/runtime, cost, or fallback. Cadelora should productize the proof objects already present in the architecture to govern them:

| Existing primitive | Provable claim only Cadelora can make | Signature / secondary surface |
|---|---|---|
| `effect_key = sha256(tenant ‖ job ‖ business_key ‖ step)`, `effect_status`, `effect_evidence`, `non_idempotent_block_unknown`, `ResolveUnknownEffect` (`external_receipt_ref`, reason `>=12`, `expected_job_version`) | "We can prove whether a side effect happened — and resolve uncertainty without re-running it." | **#1 Effect Ledger & Certainty Inbox** |
| `cadelora.tenant_dispatch_deficits` weighted DRR (weight `1..1000`, cap `2000`, floor `10`, `max_slots = min(queue_max, entitlement.max_concurrency)`), `RunBudget` interlock, `worker_grants` | "Fairness is enforced in the same transaction as the claim — not a best-effort sidecar." | **#2 Fair-Share Control Room** |
| `FORCE RLS`, five-role DB isolation, tenant scoping, usage ledger, artifacts, audit, 8-state UI | "A tenant-facing portal can be safe by construction." | **#3 Trusted Tenant Portal** |
| Pre-dispatch `RunBudget` hard cap, soft cap, 70/85/95% + 3x spike alerts, `402 QUOTA_HARD_CAP_REACHED`, zero-charge reasons (`cancelled_free`, `system_error_free`, `idempotent_replay_free`, `cached_free`) | "You cannot get a surprise bill from a retry storm — and every zero-charge is explained." | **#4 Cost Firewall & Tenant P&L** |
| 8-state job FSM, version optimistic concurrency, step-up UV, RBAC, audit, `rpc_operator_grants` | "Approvals cannot be replayed onto a stale attempt or changed payload." | #5 Approval Gates Bound to Fences (optional — not committed standalone; safe confirmations remain baseline) |
| `schedule_versions`, `schedule_occurrences` (`admitted`, `skipped_dst_gap`, `skipped_misfire`, `skipped_overflow`, `blocked_quota`), pinned tzdata, preview API | "We can explain why a scheduled run did or did not happen, down to the DST instant." | #6 Schedule Proof & Misfire Ledger |
| Handler versions, replay version policy, replay lineage, `business_key` dedup, effect keys | "Replays are previewable, version-aware, and effect-safe." | #7 Replay Lab (dry-run/shadow) |
| Dense `batch_members`, atomic counters (`1..10k`), resumable cancel (`250/page`), `completed_with_failures` | "10k fan-out with selective recovery and no accidental re-runs." | #8 Batch Ledger & Selective Recovery |
| `cadelora.rpc_operator_grants` (`<=2m`, action + `canonical_command_sha256`), break-glass, immutable audit | "AI agents operate Cadelora only through signed, expiring, single-command grants with human approval." | #9 Agent-Safe Operator Access |
| `RotateControlEpoch` (owner + step-up MFA + reason), reaper, worker re-enrollment | "Failover fences every stale worker with a previewed blast radius and a receipt." | #10 Control Epoch Quarantine & Failover Drill |
| 8-state UI matrix, SSE watch, `UNKNOWN_RECONCILING`, 409 conflict panels | "No stale green. Ever." | #11 Truthful State / Freshness Contract |
| Immutable audit, dual-logged break-glass, SSO/domain verification, RBAC last-admin guard, GDPR erasure dry-run, `cadelora_audit_ro` | "Auditor-ready evidence generated from the same ledger that runs production." | #12 Compliance Evidence Pack & Auditor Mode |
| `internal/tools` Tool Registry (shared with external MCP), read models, `cadelora.attempt_logs`, `cadelora.job_events`, `cadelora.schedule_occurrences`, `cadelora.dispatch_decisions`, `cadelora.usage_events`, docs index, `cadelora.command_receipts` idempotency, confirmation tokens, `FORCE RLS`, audit | "Ask what happened, why it failed, and how to fix it — with cited evidence and confirmed actions." | **#13 In-App AI Assistant ("Ask Cadelora")** |
| `cadelora.sandboxes`/`cadelora.sandbox_policies`/`cadelora.sandbox_commands`, provider-agnostic `SandboxProvider`/`ArtifactStore` + registry/routing (`cadelora.storage_providers`, `cadelora.sandbox_providers`), Archil reference/default adapters, provider secret custody, `RunBudget` budgets, normalized `cadelora.usage_events` sandbox meters (provider cost vs billed add-on), cost preview, confirmation tokens, `FORCE RLS`, audit | "Any workspace can run isolated code on any allowed provider — every sandbox is cost-previewed, budget-capped, confirmed, audited, and fenced; replace or combine providers without lock-in; never unlimited free compute." | **#14 Archil Sandboxes (default-on metered capability; provider-agnostic storage/sandbox layer)** |

The three signature bets define the brand and are the hardest to copy; the secondary bets, #13, and #14 compound them, make the proof surfaces usable in the moment, and sell governance to higher tiers. Worker-minutes remain the core value metric — never meter per effect or per approval, which would punish safety behavior. Sandbox compute is a separate **metered add-on above included allowance** (default-on capability, not unlimited free usage), with its own cost preview, budgets, and `RunBudget` caps.

## 2. Signature Bet 1 — Effect Ledger & Certainty Inbox

**One-liner:** *"Never double-charge. Know exactly what happened downstream — with proof."*
**Surfaces:** page **Effects** (subtitle "Prove what happened"); saved view **Needs resolution**; actions **Confirm applied** / **Confirm absent & replay**; artifact **Effect certificate**.

### Product Contract
- A single inbox of every uncertain effect across the tenant, sorted by age and blast radius, with tabs `Needs resolution (n)`, `All`, `Confirmed`, `Absent`, `Unknown`.
- A proof chain per effect: key computed → attempt/fence → outbound-start evidence → lease expiry/worker loss → `unknown` → resolution actor/reason/receipt → final job state. Confirming applied marks the job `succeeded` **without re-execution**; confirming absent replays under a fresh fence with the same effect key.
- An exportable **effect certificate** (JSON/PDF preview) with hashes, fence numbers, epoch, timestamps, actor, receipt ref, and audit IDs.
- SDK ergonomics: `ctx.effect("charge", async (effect) => stripe.charges.create(..., { idempotencyKey: effect.key }))` attaches `X-Cadelora-Effect-Key`, `X-Cadelora-Fence`, `X-Cadelora-Epoch` and records evidence/receipt.

### Mapping to Existing Primitives
`cadelora.jobs.effect_status` / `effect_evidence`; `cadelora.attempts.fencing_token`; `control_epoch`; `cadelora.audit_events`; `business_key`; artifacts; dead-letter view; `:19094` synthetic effect sink; `ResolveUnknownEffect` in [Chapter 66](66-governance-configuration-and-effect-resolution-api.md) and effect certainty rules in [Chapter 10](10-job-attempt-lease-and-billing-state-machines.md).

### API / SDK Surface
| Endpoint | Purpose | Notes |
|---|---|---|
| `GET /api/v1/tenants/{tid}/effects?status=unknown&job_id=` | Certainty inbox / filtered list | Keyset pagination; freshness meta |
| `GET /api/v1/tenants/{tid}/effects/{eid}` | Proof chain | Audit links, evidence, resolution |
| `POST /api/v1/tenants/{tid}/effects/{eid}/evidence` (or gRPC `RecordEffectEvidence`) | Record outbound start + receipt | Idempotent by effect key |
| `POST /api/v1/tenants/{tid}/jobs/{jid}/effect-resolve` | Existing resolve; add optional `receipt_artifact_id` | Keeps `expected_job_version`, reason `>=12`, `external_receipt_ref` |
| `GET /api/v1/tenants/{tid}/effects/{eid}/certificate?format=json\|pdf` | Proof artifact | Async PDF state |
| Webhooks `effect.unknown`, `effect.resolved` | Outbox notifications | Team+ for unknown webhook; resolution never gated |

### DDL Sketch (Step-Level Multi-Effect, Additive)
Job-level ledger uses existing `cadelora.jobs` fields; step-level multi-effect adds:

```sql
CREATE TABLE cadelora.effect_records (
  effect_id            UUID PRIMARY KEY,
  org_id               UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE RESTRICT,
  tenant_id            UUID NOT NULL REFERENCES cadelora.tenants(tenant_id) ON DELETE RESTRICT,
  job_id               UUID NOT NULL REFERENCES cadelora.jobs(job_id) ON DELETE CASCADE,
  attempt_id           UUID NULL,
  effect_step          TEXT NOT NULL DEFAULT 'default',
  effect_key           CHAR(64) NOT NULL,
  status               TEXT NOT NULL CHECK (status IN ('none', 'started', 'confirmed', 'unknown', 'absent')),
  evidence_json        JSONB NOT NULL DEFAULT '{}'::jsonb,
  external_receipt_ref TEXT NULL,
  receipt_artifact_id  UUID NULL REFERENCES cadelora.artifacts(artifact_id) ON DELETE SET NULL,
  resolved_by          UUID NULL,
  resolved_at          TIMESTAMPTZ NULL,
  resolution_reason    TEXT NULL CHECK (resolution_reason IS NULL OR length(resolution_reason) >= 12),
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (job_id, effect_step),
  UNIQUE (effect_key)
);
```

Enable `FORCE ROW LEVEL SECURITY` with `cadelora_api` org policy. Retention aligns to plan (`7/30/90/365d`).

### Failure Modes and Guardrails
- **Overpromising "exactly once":** UI/copy says "recorded evidence", not metaphysical certainty; default `unknown` only when outbound-start evidence exists; document that certainty is bounded by downstream idempotency.
- **Downstream ignores idempotency keys:** `effect_policy` options, SDK helpers, `:19094` test harness, and honest copy in the resolve dialog.
- **Noisy unknown inbox:** require evidence rules; saved view `Unknown > 15m`; severity from impact/amount when reported.
- **Stale resolution:** keep `expected_job_version` optimistic concurrency; `409 STALE_VERSION` panel with reload; replay path typed confirm `RESOLVE AND REPLAY`.
- **Never-Paywall:** read/resolve/JSON export are never gated (in-flight safety). Depth is paid: evidence retention, step-level multi-effect + receipt artifacts + `effect.unknown` webhooks Team+; certificate PDF/SSO/audit export Enterprise.

## 3. Signature Bet 2 — Fair-Share Control Room

**One-liner:** *"Prove every customer got their fair turn."*
**Surfaces:** **Fair share** tab on queues; controls **Weight** (Low/Normal/High/Guaranteed), **Share of worker time**, **Waiting time**; explainer **Why this order?**; **Fair-share report**.

### Product Contract
- Live service-share chart (actual share by tenant vs configured weight), per-tenant p95 wait, deficit ledger, starvation-risk alerts, quota-blocked overlay.
- **Why this order?** drawer linked from any run: the deficit snapshot that justified a claim, in plain language, with an Advanced disclosure for `fencing_token`/`deficit_balance`.
- What-if **simulator** before changing weights, with projected share/wait/starvation risk; `Apply weight` requires reason `>=12` chars and writes audit.
- Per-tenant **Guaranteed share** (`min_slots` reserved minimum) for contracted customers; exportable monthly fair-share report (CSV/PDF) for QBRs.
- Copy discipline: primary UI says "Fair share", "Weight", "Share of worker time", "Waiting time"; no DRR/deficit/quantum jargon in primary copy.

### Mapping to Existing Primitives
`cadelora.tenant_dispatch_deficits` (persisted DRR inside the claim transaction, weights `1..1000`, cap `2000`, floor `10`), `cadelora.queues`, `cadelora.worker_grants`, `RunBudget` interlock, `max_slots = min(queue_max, entitlement.max_concurrency)`, `cadelora.jobs.next_eligible_at` ([Chapter 11](11-schedules-batches-and-fairness-semantics.md), [Chapter 40](40-atomic-admission-claim-and-capacity-algorithms.md)). New supporting primitives are sampled `cadelora.dispatch_decisions`, per-minute `cadelora.fairness_snapshots`, and optional `min_slots`.

### API / SDK Surface
| Endpoint | Purpose | Notes |
|---|---|---|
| `GET /api/v1/tenants/{tid}/queues/{qid}/fairness` | Snapshot: deficits, weights, waits, decisions | Freshness meta |
| `POST /api/v1/tenants/{tid}/queues/{qid}/fairness/simulate` | What-if weights/backlog | Must call the same Go/SQL function as claim path |
| `GET /api/v1/tenants/{tid}/queues/{qid}/dispatch-decisions?job_id=` | "Why this order?" | Sampled retention |
| `PUT /api/v1/tenants/{tid}/queues/{qid}/weight` (extends `UpdateQueuePolicy`) | Set weight / `min_slots` | Reason `>=12`; audit; `fairness.weight_changed` |
| `GET /api/v1/tenants/{tid}/fairness-report?range=` | QBR export | CSV/PDF; Team+ |
| Webhooks `fairness.starvation_risk`, `fairness.weight_changed` | Alerts | Outbox |

### DDL Sketch (Additive)
```sql
ALTER TABLE cadelora.tenant_dispatch_deficits
  ADD COLUMN min_slots INT NOT NULL DEFAULT 0 CHECK (min_slots >= 0);

CREATE TABLE cadelora.dispatch_decisions (
  decision_id       UUID PRIMARY KEY,
  org_id            UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE RESTRICT,
  tenant_id         UUID NOT NULL REFERENCES cadelora.tenants(tenant_id) ON DELETE RESTRICT,
  queue_id          UUID NOT NULL REFERENCES cadelora.queues(queue_id) ON DELETE CASCADE,
  job_id            UUID NULL REFERENCES cadelora.jobs(job_id) ON DELETE SET NULL,
  pool_id           TEXT NOT NULL,
  deficit_snapshot_json JSONB NOT NULL,
  weight_used       INT NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_cadelora_dispatch_decisions_job ON cadelora.dispatch_decisions (job_id);
CREATE INDEX idx_cadelora_dispatch_decisions_org_time ON cadelora.dispatch_decisions (org_id, created_at DESC);

CREATE TABLE cadelora.fairness_snapshots (
  snapshot_id       UUID PRIMARY KEY,
  org_id            UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE RESTRICT,
  queue_id          UUID NOT NULL REFERENCES cadelora.queues(queue_id) ON DELETE CASCADE,
  bucket_minute     TIMESTAMPTZ NOT NULL,
  snapshot_json     JSONB NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (queue_id, bucket_minute)
);
```

### Failure Modes and Guardrails
- **Decision-log volume:** sample decisions and store per-minute snapshots; bounded retention; no full per-claim audit flood.
- **Simulator drift:** derive simulator and claim path from one shared function; golden tests; label as estimate; show applied weights.
- **Deficit-row contention:** keep bounded existing DRR update transaction; no extra long locks for analytics.
- **Priority/weight confusion:** presets + preview + explainer; `?` tooltip explains the turn model.
- **Never-Paywall:** inspecting one's own queue health is not gated. Basic fairness panel Pro+; simulator/guaranteed floor/reports Team+; SLA evidence/custom weights Enterprise.

## 4. Signature Bet 3 — Trusted Tenant Portal

**One-liner:** *"Your customers see the truth — without you building a console."*
**Surfaces:** **Customer portal** settings; **Share link**; tenant-facing **Overview / Runs / Schedules / Usage**; **View as customer** preview.

### Product Contract
- **Share links first (fast slice):** expiring, revocable, read-only links to one run/batch/schedule, optional watermark, `no-index`, audited `share_link.created`; individual revocation (competitor gap).
- **Read-only Customer Portal v1:** branded subdomain or iframe with a separate light-brandable shell (logo, accent, support link; no console sidebar). Overview cards (Running, Queued, Needs attention, Next scheduled run, fair-share position, usage vs limit, recent artifacts), scoped runs list/detail with plain-language timeline and redacted logs/payloads, schedules, usage & limits with zero-charge note, artifact downloads, support link with run ID.
- **Admin controls:** enable toggle, custom domain + DNS verify, branding, **field-visibility matrix** (payload/result/logs/artifacts/worker IDs/fence/quota → hidden/redacted/visible), allowed actions (view only vs cancel vs replay failed), session TTL, watermark, IP allowlist, sessions table with revoke, audit, **View as customer** preview with persistent banner.
- Never expose other tenants' deficits, internal stack traces, worker identities, or raw payloads unless explicitly enabled. Portal is not a general auth system.

### Mapping to Existing Primitives
`FORCE RLS` and tenant scoping ([Chapter 33](33-five-role-pg-isolation-and-rls.md)), `cadelora.tenant_dispatch_deficits`, `cadelora.usage_events`, `cadelora.artifacts`, `cadelora.audit_events`, short-lived grant/session patterns (`cadelora.rpc_operator_grants`), break-glass/audit patterns, 8-state UI matrix ([Chapter 50](50-console-workspace-and-8-state-ui-matrix.md)). Portal queries execute with `set_config('app.tenant_id')` / org RLS context under `cadelora_api` (`NOBYPASSRLS`).

### API / SDK Surface
| Endpoint | Purpose | Notes |
|---|---|---|
| `POST /api/v1/tenants/{tid}/portal-sessions` | Mint scoped session | `{ttl_s, actions[], viewer_email?}` → one-time token + URL; audit `portal.session.created` |
| `POST /api/v1/tenants/{tid}/share-links` / `DELETE /api/v1/share-links/{id}` | Expiring/revocable links | `{resource_type, resource_id, ttl_s, watermark}` |
| `GET /api/v1/portal/...` | Tenant-scoped reads | RLS via `set_config('app.tenant_id')`; deny-by-default field policy |
| SDK `cadelora.portal.session(tenantId, opts)` | Mint/embed helper | Iframe/JS snippet; CSP/audience binding |
| Webhooks `portal.session.created`, `share_link.created` | Audit/notification | Outbox |

### DDL Sketch (Additive)
```sql
CREATE TABLE cadelora.portal_sessions (
  portal_session_id UUID PRIMARY KEY,
  org_id            UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE RESTRICT,
  tenant_id         UUID NOT NULL REFERENCES cadelora.tenants(tenant_id) ON DELETE RESTRICT,
  token_sha256      BYTEA NOT NULL UNIQUE CHECK (octet_length(token_sha256) = 32),
  allowed_actions   TEXT[] NOT NULL DEFAULT ARRAY['view'],
  field_policy_json JSONB NOT NULL DEFAULT '{}'::jsonb, -- deny-by-default matrix
  viewer_email      TEXT NULL,
  ip_allowlist      INET[] NULL,
  watermark         BOOLEAN NOT NULL DEFAULT FALSE,
  created_by        UUID NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at        TIMESTAMPTZ NOT NULL,
  revoked_at        TIMESTAMPTZ NULL,
  CHECK (expires_at <= created_at + INTERVAL '7 days')
);

CREATE TABLE cadelora.share_links (
  share_link_id   UUID PRIMARY KEY,
  org_id          UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE RESTRICT,
  tenant_id       UUID NOT NULL REFERENCES cadelora.tenants(tenant_id) ON DELETE RESTRICT,
  resource_type   TEXT NOT NULL CHECK (resource_type IN ('job', 'batch', 'schedule')),
  resource_id     UUID NOT NULL,
  token_sha256    BYTEA NOT NULL UNIQUE CHECK (octet_length(token_sha256) = 32),
  watermark       BOOLEAN NOT NULL DEFAULT FALSE,
  created_by      UUID NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at      TIMESTAMPTZ NOT NULL,
  revoked_at      TIMESTAMPTZ NULL
);
```

### Failure Modes and Guardrails
- **Data leakage (highest risk):** deny-by-default field matrix; server-side redaction (never client-only); no raw payloads/results by default; short TTL; one-time token; audience binding; watermark; audit; pen test before GA.
- **Session theft:** one-time token exchange, short TTL, IP allowlist (Enterprise), CSP/frame-ancestors, revoke on membership/authority change, audit.
- **Cross-tenant access:** every query inside RLS context; cross-tenant resource returns uniform `404`; tests assert `set_config` isolation.
- **Scope creep:** portal is read-only v1 plus explicitly allowed actions; white-label/custom domain/IP allowlist Enterprise.
- **Never-Paywall:** exports and security controls inside the portal are never gated. Share links Pro+; read-only portal Team+; white-label/actions/IP allowlist Enterprise.

## 5. Secondary and New Bets

> **Scope note:** #4 Cost Firewall is committed. #5 Approval Gates (§5.2) is **optional and not committed as a standalone differentiator**; only baseline safe confirmations ship unconditionally. #13 (§5.3) is committed and specified in [Chapter 79](79-in-app-ai-assistant.md).

### 5.1 Cost Firewall & Tenant P&L
**Contract:** pre-dispatch spend controls scoped Org → Tenant → Queue → Handler/Schedule with cap in worker-minutes, sandbox-minutes, or currency, enforcement actions (*Hold*, *Reject at admission `402`*, *Throttle to 1 slot*, *Pause queue*, *Pause/stop sandbox*), priority-floor exemption, 70/85/95% + 3x alerts, forecast card, usage ledger with `Why was I charged?` zero-charge explanation, invoice simulator, per-tenant chargeback export.

**Mapping:** `RunBudget` pre-dispatch hard/soft caps ([Chapter 42](42-runbudget-hard-cap-and-cogs-protection.md)), `402 QUOTA_HARD_CAP_REACHED`, entitlement states, `cadelora.usage_events` (`worker_seconds` + `billed_reason`), `cadelora.tenant_dispatch_deficits`.

**API / DDL:**
```sql
CREATE TABLE cadelora.spend_policies (
  policy_id       UUID PRIMARY KEY,
  org_id          UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE RESTRICT,
  scope_kind      TEXT NOT NULL CHECK (scope_kind IN ('org', 'tenant', 'queue', 'handler', 'schedule')),
  scope_id        UUID NULL,
  cap_unit        TEXT NOT NULL CHECK (cap_unit IN ('worker_minutes', 'sandbox_minutes', 'currency_minor')),
  cap_value       BIGINT NOT NULL CHECK (cap_value > 0),
  enforcement     TEXT NOT NULL CHECK (enforcement IN ('hold', 'reject_402', 'throttle_1_slot', 'pause_queue')),
  priority_floor  INT NOT NULL DEFAULT 0,
  thresholds      INT[] NOT NULL DEFAULT ARRAY[70, 85, 95],
  enabled         BOOLEAN NOT NULL DEFAULT TRUE,
  created_by      UUID NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
```
Endpoints: `POST/GET/PUT /api/v1/spend-policies`, `POST /spend-policies/simulate`, `GET /api/v1/usage/ledger?group_by=tenant|queue|handler&job_id=`, `GET /api/v1/billing/forecast`; extend `402` body with `policy_id`, `reset_at`; webhooks `spend.threshold_crossed`, `spend.cap_reached`, `spend.anomaly_detected`; SDK per-job/batch `max_cost_units`.

**Guardrails:** precedence = most-restrictive-wins; preview "What happens at cap"; hold means running jobs finish and new work waits; caps/alerts/ledger all tiers (trust/transparency never paywalled); per-tenant policies + chargeback Team+; forecast Pro+; anomaly/protected spend Enterprise. Risk: overage cannibalization — position as trust/upgrade driver.

### 5.2 Approval Gates Bound to Fences (optional — not committed as a standalone differentiator)
**Status:** optional/deferred. Standalone approval policies, four-eyes/quorum holds, and channel integrations are **not committed** in the selected scope. What always ships as baseline: **safe confirmation before destructive actions** on every surface (console, SDK, external MCP, Ask Cadelora) — server-rendered confirmation summaries, single-use TTL confirmation tokens, step-up MFA/passkey where configured, `cadelora.command_receipts` idempotency, `canonical_command_sha256` binding, and audit ([Chapter 76](76-llm-mcp-integration.md) §5.2, [Chapter 79](79-in-app-ai-assistant.md) §7.3). The contract below is retained for a future decision.

**Contract:** high-risk actions (refunds, payouts, outbound email, deletes, AI tool calls) require human approval bound to `(job_version, attempt, fencing_token, effect_key, canonical_command_sha256)`. Approvals invalidate on retry or changed payload; approvers see current authoritative payload diff; support four-eyes/quorum, timeout auto-reject/escalate, step-up MFA, channels (email/Slack/webhook).

**Mapping:** 8-state job FSM plus an additive durable hold sub-state (`held_approval` / `held (approval)` vocabulary; does not replace the canonical 8 job states), `cadelora.jobs.version`, attempts/fence, `effect_key`, `cadelora.audit_events`, step-up UV (`RequireFreshStepUp`), RBAC, Outbox notifications, signed `approval_token` bound to command hash + job version.

**API / DDL:**
```sql
CREATE TABLE cadelora.approval_policies (
  policy_id        UUID PRIMARY KEY,
  org_id           UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE RESTRICT,
  scope_kind       TEXT NOT NULL CHECK (scope_kind IN ('handler_version', 'queue')),
  scope_id         UUID NOT NULL,
  condition_json   JSONB NOT NULL DEFAULT '{}'::jsonb, -- amount > X, field match, risk tag
  approver_roles   TEXT[] NOT NULL,
  four_eyes        BOOLEAN NOT NULL DEFAULT FALSE,
  quorum_count     INT NOT NULL DEFAULT 1 CHECK (quorum_count >= 1),
  timeout_action   TEXT NOT NULL DEFAULT 'auto_reject' CHECK (timeout_action IN ('auto_reject', 'escalate')),
  channels         TEXT[] NOT NULL DEFAULT ARRAY['email'],
  enabled          BOOLEAN NOT NULL DEFAULT TRUE,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE cadelora.approvals (
  approval_id      UUID PRIMARY KEY,
  org_id           UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE RESTRICT,
  tenant_id        UUID NOT NULL REFERENCES cadelora.tenants(tenant_id) ON DELETE RESTRICT,
  job_id           UUID NOT NULL REFERENCES cadelora.jobs(job_id) ON DELETE CASCADE,
  job_version      BIGINT NOT NULL,
  attempt_id       UUID NULL,
  fencing_token    BIGINT NULL,
  effect_key       CHAR(64) NULL,
  canonical_command_sha256 CHAR(64) NOT NULL,
  summary          TEXT NOT NULL,
  preview_json     JSONB NOT NULL DEFAULT '{}'::jsonb,
  amount_minor     BIGINT NULL,
  state            TEXT NOT NULL CHECK (state IN ('open', 'approved', 'rejected', 'expired', 'invalidated')),
  requested_by_kind TEXT NOT NULL CHECK (requested_by_kind IN ('user', 'worker', 'agent')),
  requested_by     TEXT NOT NULL,
  expires_at       TIMESTAMPTZ NOT NULL,
  decided_by       UUID NULL,
  decided_at       TIMESTAMPTZ NULL,
  decision_reason  TEXT NULL,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);
```
Endpoints: `POST /api/v1/approval-policies`; worker/SDK `RequestApproval` (`job_id`, `attempt_id`, `fencing_token`, `effect_key`, `summary`, `preview_json`, `amount_minor`) → `approval_id`; admission option `requires_approval`; `GET /api/v1/approvals?state=open`; `POST /api/v1/approvals/{aid}/decide` (`decision`, `reason`, `expected_job_version`, step-up if required); webhooks `approval.requested|decided|expired|invalidated`; SDK `await ctx.approval({summary, amount, preview})`.

**Guardrails:** durable hold releases worker slot; after approval the job resumes as a new attempt under a fresh fence, re-validating `canonical_command_sha256`; policy enforced at the control plane, never SDK-only; decisions available to authorized approvers on all tiers; single-approver hold Pro+; policies/four-eyes/channels Team+; quorum/step-up/SLA escalation Enterprise. Risks: workflow-engine creep (scope to approval holds + effects), approval fatigue (thresholds/digest), stale approval (invalidation rules + UI), agent bypass (server enforcement).

### 5.3 New Bet #13 — In-App AI Assistant ("Ask Cadelora")
**One-liner:** *"Ask what happened, why it failed, and how to fix it — with cited evidence and confirmed actions."*
**Surfaces:** Run detail **Ask what happened** drawer (CD-165); global **Ask Cadelora** assistant (CD-166); **Settings → AI assistant** (CD-167); shared **Confirm action dialog** (CD-150); audit filter **Ask Cadelora**.

**Contract (summary — full specification in [Chapter 79](79-in-app-ai-assistant.md)):**
- A tool-using investigation assistant over Cadelora's own read models and docs (`get_run`, `get_attempts`, `get_logs`, `get_events`, `get_run_events`, `get_queue_state`, `get_fair_share_context`, `get_schedule_history`, `get_batch_status`, `get_usage_and_limits`, `search_docs`, `explain_policy`, `preview_replay`, `propose_fix`) plus gated action tools (`cancel_run`, `replay_run`, `create_schedule`) requiring explicit in-UI confirmation and audit.
- Grounded answers: cites log lines, attempt events, timestamps, IDs, and doc sections; never invents causes; states when data is missing/stale; respects org/tenant RLS; never exposes secrets or hidden payload fields; logs assistant activity to audit.
- **Shared `internal/tools` Tool Registry** with external MCP access ([Chapter 76](76-llm-mcp-integration.md)) — one tool contract, two surfaces — but its own console-session auth, conversation/session store (`cadelora.assistant_sessions`/`cadelora.assistant_messages`/`cadelora.assistant_tool_calls`/`cadelora.assistant_proposals`), retrieval over logs/events/docs, and safety rules.
- Model-agnostic server-side provider config (`cadelora.ai_provider_configs`), streaming SSE responses, bounded prompt/tool loop, per-plan question quotas and rate limits; `RunBudget` still governs any admission triggered by a gated action.

**Mapping to Existing Primitives:** `internal/tools` registry + executor, `cadelora.jobs`/`cadelora.attempts`/`cadelora.job_events`, `cadelora.schedule_occurrences`, `cadelora.batches`, `cadelora.tenant_dispatch_deficits`/`cadelora.dispatch_decisions`, `cadelora.usage_events`, `cadelora.audit_events`, `cadelora.command_receipts`, confirmation tokens, `FORCE RLS`, freshness envelope (§6), `cadelora.attempt_logs` + `cadelora.doc_chunks` (new additive stores).

**Guardrails:** read-only tools by default; no arbitrary SQL/shell/web tool; tenant IDs never accepted from model args; server-side redaction before model calls; destructive actions require confirm-token redemption from the authenticated UI confirm endpoint (chat text cannot approve) + step-up where configured; tool output framed `_untrusted`; no message bodies in audit metadata; Never-Paywall manual reads/cancel/replay/preview/docs stay available without assistant quota.

### 5.4 New Bet #14 — Archil Sandboxes (Default-On Metered Capability; Provider-Agnostic Storage & Sandbox Layer)
**One-liner:** *"Run isolated code in any workspace — on any allowed provider, with a clear price, a hard budget, and proof of what ran."*
**Surfaces:** **Sandboxes — Active** (CD-168); **Create sandbox** (CD-169); **Sandbox detail — Activity & cost** (CD-170); **AI action — Run in sandbox** (CD-171); **Billing — Sandbox usage** (CD-172); **Settings — Sandbox policy** (CD-173); provider management/routing screens **Settings — Storage providers** (CD-174), **Settings — Storage routing rules** (CD-175), **Settings — Sandbox providers** (CD-176), **Create sandbox — Provider & runtime** (CD-177); shared **Confirm action dialog** (CD-150). **Sandboxes** is a top-level console nav item; provider management lives under **Settings**.

**Contract (summary — full specification in [Chapter 77](77-archil-artifact-storage.md)):**
- **Provider-agnostic storage and sandboxes; Archil is reference/default.** `ArtifactStore` (Put/Get/Range/List/Stat/Delete/SignShareURL/Copy/Health) supports Archil, S3-compatible (AWS S3, Cloudflare R2, GCS S3 interop, MinIO), and local dev. `SandboxProvider` (Create/Exec/Pause/Resume/Stop/Delete/Upload/Download/GetUsage/Cost/Health/Capabilities) supports Archil, Modal, Fly Machines, E2B, and Kubernetes/containerd/custom (architecture-level). DB records provider id/region per artifact/blob and sandbox; provider registry/config (`cadelora.storage_providers`, `cadelora.sandbox_providers`), encrypted secret refs, health checks, capability matrix, and routing rules select providers per org/customer/region/file type/plan/class/profile. Operators can replace Archil or run multiple providers simultaneously (e.g. EU→Archil EU, US→S3 US; short commands→Archil, long/GPU→Modal) with primary + ordered fallbacks, cost-aware/residency-aware routing, explicit pinning vs automatic, and no silent cross-region data movement. Only `cadelora-api`/`cadelora-admin` hold provider secrets.
- **Default-on capability for every workspace**, not feature-flagged off: `CADELORA_SANDBOXES_ENABLED=true` (legacy alias `ARCHIL_SANDBOXES_ENABLED=true`) by default; any workspace can create/run an isolated VM when needed on any allowed/healthy provider. Workspace admins can restrict/disable via **Settings → Sandbox policy** and allowed providers; plans clamp size/concurrency/allowance.
- **Two modes:** short-lived `Exec`/`disk.exec` commands (`<=5 min`, fresh microVM/sandbox, files persist) and persistent VMs/sandboxes (`<=24h`, pause/resume/stop/delete where provider capability supports, default 30 min idle auto-pause, durable root disk/volume). Sandbox profiles (runtime/size/duration/GPU) resolve to providers by policy/capability.
- **Metered paid add-on above included allowance:** sandbox seconds metered as vCPU-hours + GiB-hours, plus `disk.exec` calls, storage GiB-hours, and egress. Included monthly allowance by plan (Free 30 min + 250 calls hard-stopped; Pro 2 hr + 2,500 calls; Team 10 hr + 25,000 calls; Enterprise custom); overage billed at add-on rates (`$0.14/vCPU-hr + $0.05/GiB-hr`, `$0.25/1,000` exec calls, `$0.50/GiB-mo` storage, `$0.15/GB` egress) via Stripe metered SKU `sandbox_usage_addon`.
- **Cost preview before start + safeguards:** every start/run/resume returns a server-computed estimate (max cost, allowance/budget remaining, auto-pause/auto-stop); `RunBudget` + workspace/org budgets + concurrency caps block before billable compute; mid-run budget hit auto-pauses/stops; 70/85/95% + anomaly alerts; stop/pause/delete are Never-Paywall.
- **AI-triggered workflows:** external MCP clients (ChatGPT, Claude, Codex, Cursor, Gemini) and Ask Cadelora invoke the shared sandbox tools (`list_sandboxes`, `create_sandbox`, `run_in_sandbox`, `get_sandbox`, `pause_sandbox`, `resume_sandbox`, `stop_sandbox`, `delete_sandbox`, `upload_sandbox_file`, `list_sandbox_files`) with scopes `sandbox:read|write|run`, `costly`/`destructive` confirmation rules, caps, and audit. Tools accept optional `provider`/`profile` (default routing policy), return resolved provider/profile + cost estimate, and respect admin allowed-provider policy; agents can use any allowed provider. "Create a sandbox and run X" shows an estimate card and requires UI confirmation (chat text never approves); UI hides provider unless Advanced or user-chosen.
- **Migration, failover, lock-in avoidance:** per-artifact provider column + dual-write/copy/verify/switch/cutover/rollback, share links/downloads always through `cadelora-api`, GDPR erasure across all providers, provider outage/failover semantics with no silent cross-region movement, normalized metering (provider cost vs billed add-on price, margin/audit), and provider-neutral schema/interfaces so Archil or any provider can be replaced without customer-visible URL changes.
- **Security:** provider microVM/container isolation per sandbox; one org/tenant per sandbox; only own workspace/scratch volume mounted; egress deny-by-default + allowlist; secrets brokered outside the guest (never in env/files/output); provider account keys only in `cadelora-api`/`cadelora-admin`; workers get short-lived scoped runtime tokens only for job-bound sandboxes; Postgres (`cadelora.sandboxes`, `cadelora.sandbox_policies`, `cadelora.storage_providers`, `cadelora.sandbox_providers`, `cadelora.usage_events`) remains authoritative.

**Mapping to Existing Primitives:** `RunBudget` pre-dispatch + budgets ([Chapter 42](42-runbudget-hard-cap-and-cogs-protection.md)), `cadelora.usage_events` + `cadelora.spend_policies` (extended `currency_minor`/`sandbox_minutes`), `cadelora.command_receipts`, confirmation tokens, `FORCE RLS`, audit, `internal/tools` registry, provider secret custody/vault, provider registry/routing (`cadelora.storage_providers`, `cadelora.sandbox_providers`), Archil reference `disk.exec`/sandbox adapters + provider-neutral `ArtifactStore`/`SandboxProvider`.

**Guardrails:** default-on ≠ unlimited free (included allowance + metered add-on + hard caps); cost preview + confirmation before billable compute; no provider account key (e.g. `ARCHIL_API_KEY`) or tenant secret in sandbox; only `cadelora-api`/`cadelora-admin` hold provider secrets; egress deny-by-default; `delete_sandbox` always confirms; output/files framed `_untrusted`; cross-tenant sandbox IDs return uniform `404`; explicit provider pins validated against policy/residency; no silent cross-region data movement; local boot degrades gracefully when no provider is configured.

**Screen list (CD-168 … CD-177; Sandboxes is a top-level console nav item; provider management in Settings):**

| Screen | Name | Placement / purpose |
|---|---|---|
| CD-168 | Sandboxes — Active | Top-level **Sandboxes** page: active/paused/stopped sandboxes, state, size, mode, live cost meter, quick pause/stop/delete, empty state, plain-English explainer + allowance/budget banner |
| CD-169 | Create sandbox | Create drawer/wizard: mode (short command vs persistent VM), image, vCPU/memory, session/idle limits, workspace mount, allowed sites, max cost; live cost estimate panel before **Create**; policy/plan disabled states |
| CD-170 | Sandbox detail — Activity & cost | Tabs **Activity** (commands, files, output, timeline) and **Cost & usage** (vCPU/GiB-hours, exec calls, storage, egress, allowance applied, add-on charges, budget); pause/resume/stop/delete; **Ask Cadelora** drawer seeded with sandbox ID; full 8-state matrix |
| CD-171 | AI action — Run in sandbox | Assistant action card + **Review & confirm** for `create_sandbox`/`run_in_sandbox`/`sandbox_run`: server-rendered cost estimate, allowance/budget remaining, auto-pause/auto-stop, egress allowlist, provenance, step-up when required |
| CD-172 | Billing — Sandbox usage | **Usage & billing → Sandbox usage**: included allowance meter, add-on charges by meter, per-sandbox/per-workspace breakdown, forecast, budget status, 70/85/95% alerts, invoice line preview |
| CD-173 | Settings — Sandbox policy | Workspace admin: enable sandboxes (default on), allow AI sandboxes, allow persistent VMs/short commands, allowed providers/profiles, allowed images, max vCPU/memory/session, idle pause, max concurrent, monthly budget, auto-approve max cost, egress deny-by-default + allowlist, credential brokering refs, audit link |
| CD-174 | Settings — Storage providers | Owner/admin storage provider registry: Archil reference/default + S3-compatible (AWS/R2/GCS interop/MinIO) + local dev; region/residency, capability/health, cost model, write-only credential vault ref, enable/disable, test connection; secrets only in cadelora-api/cadelora-admin |
| CD-175 | Settings — Storage routing rules | Owner/admin storage routing: scope (org/customer/region/file type/class/plan), primary + ordered fallbacks, pinned vs automatic, residency/no-cross-region guard, cost-aware toggle, priority, simulation/dry-run preview, audit |
| CD-176 | Settings — Sandbox providers | Owner/admin sandbox provider registry: Archil reference/default + Modal/Fly/E2B/Kubernetes/custom; region/residency, capability matrix (GPU, pause/resume, max duration), health, cost model, write-only credential ref, enable/disable, test connection, AI allowed-provider policy |
| CD-177 | Create sandbox — Provider & runtime | Advanced provider/profile selection: runtime/image family, profile (vCPU/memory/GPU/duration), provider picker limited to allowed/healthy providers with capability match, residency/region, estimated cost, fallback note; defaults to Automatic routing policy; hidden in basic flow unless Advanced or user-chosen |

## 6. Consolidated API/SDK and Webhook Surface

| Domain | Endpoints | Notes |
|---|---|---|
| Effects | `GET /api/v1/tenants/{tid}/effects`, `GET .../effects/{eid}`, `POST .../effects/{eid}/evidence`, `POST .../jobs/{jid}/effect-resolve`, `GET .../effects/{eid}/certificate` | Keyset pagination, freshness meta; resolve requires `expected_job_version`, reason `>=12` |
| Fairness | `GET .../queues/{qid}/fairness`, `POST .../fairness/simulate`, `GET .../dispatch-decisions`, `PUT .../queues/{qid}/weight`, `GET .../fairness-report` | Same math as claim path |
| Portal | `POST .../portal-sessions`, `POST .../share-links`, `DELETE /api/v1/share-links/{id}`, `GET /api/v1/portal/...` | RLS-scoped, one-time tokens |
| Spend | `POST/GET/PUT /api/v1/spend-policies`, `POST .../simulate`, `GET /api/v1/usage/ledger`, `GET /api/v1/billing/forecast` | Most-restrictive precedence |
| Approvals (optional — not committed standalone; see §5.2) | `POST /api/v1/approval-policies`, `GET /api/v1/approvals`, `POST /api/v1/approvals/{aid}/decide`, worker `RequestApproval` | Fence/version/command-hash bound; baseline safe confirmations ship independently via Chapter 76 §5 / Chapter 79 §7.3 |
| Schedules/Replay/Batches | occurrence ledger/admit, `POST .../jobs/{jid}/replays`, `POST .../batches/{bid}/redrive-failed`, batch export | Never paywall exports |
| Agents/Ops/Compliance | agent identities/proposals/revoke, control-epoch preview/status/quarantine, compliance evidence packs/auditor sessions | Extends existing governance API |
| Ask Cadelora | `POST/GET/DELETE /api/v1/tenants/{tid}/assistant/sessions`, `POST .../sessions/{sid}/messages` (SSE), `POST .../proposals/{pid}/confirm`, `POST .../confirmations/{cid}/execute`, `GET/PUT .../assistant/policy` | Console session only; shares Tool Registry + confirmation store with §5 of Chapter 76; see [Chapter 79](79-in-app-ai-assistant.md) §4.2 |
| Sandboxes | `GET/POST /api/v1/tenants/{tid}/sandboxes`, `POST .../sandboxes/estimate`, `GET .../sandboxes/{sid}`, `POST .../sandboxes/{sid}/exec`, `POST .../pause\|resume\|stop`, `DELETE .../sandboxes/{sid}`, `POST/GET .../sandboxes/{sid}/files`, `GET .../sandboxes/{sid}/usage`, `GET/PUT .../sandbox-policy`, `GET .../sandbox-profiles` | Default-on metered add-on; provider-agnostic (`provider`/`profile` optional); Postgres authoritative; `RunBudget` + budget/concurrency caps; no raw URLs; see [Chapter 77](77-archil-artifact-storage.md) §8 |
| Providers | `GET/POST/PUT /api/v1/admin/storage-providers`, `GET/POST/PUT /api/v1/admin/sandbox-providers`, `GET/POST/PUT /api/v1/admin/storage-routing-rules`, `GET/POST/PUT /api/v1/admin/sandbox-routing-rules`, `POST .../providers/{id}/health-check`, `GET /status` provider health | Owner/admin (`cadelora-admin`/admin API); secrets write-only via vault refs; provider registry/routing data-driven; audit; see [Chapter 77](77-archil-artifact-storage.md) §3–§4 |

New webhooks: `effect.unknown`, `effect.resolved`, `fairness.starvation_risk`, `fairness.weight_changed`, `spend.threshold_crossed`, `spend.cap_reached`, `spend.anomaly_detected`, `approval.requested`, `approval.decided`, `approval.expired`, `approval.invalidated`, `schedule.misfired`, `schedule.dst_gap_skipped`, `schedule.blocked_quota`, `batch.completed_with_failures`, `portal.session.created`, `share_link.created`, `control_epoch.rotated`, `compliance.evidence_pack.ready`, `sandbox.created`, `sandbox.command.completed`, `sandbox.paused`, `sandbox.resumed`, `sandbox.stopped`, `sandbox.deleted`, `sandbox.budget_exceeded`, `sandbox.failed`, `sandbox.expired`.

Cross-cutting freshness envelope for new read surfaces:

```json
{
  "data": {"...": "..."},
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

## 7. Packaging and Never-Paywall Guardrails

| Capability | Free | Pro (`$49`) | Team (`$199`) | Enterprise (`$999+`) |
|---|---|---|---|---|
| Effects inbox + resolve + JSON export | ✓ | ✓ | ✓ | ✓ |
| Effect evidence retention | 7d | 30d | 90d | 365d+ |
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
| Approval decisions (authorized approvers) — optional, not committed standalone | ✓ | ✓ | ✓ | ✓ |
| Approval policies / four-eyes / channels — optional, not committed standalone | — | — | — | — |
| Quorum / step-up / SLA escalation — optional, not committed standalone | — | — | — | — |
| Schedule correctness + occurrence ledger | ✓ | ✓ | ✓ | ✓ |
| Proof export, multi-tz, alerts, catch-up >10 | — | — | ✓ | ✓ |
| Replay dry-run | ✓ | ✓ | ✓ | ✓ |
| Shadow replay / bulk replay | — | — | ✓ | ✓ |
| Batch core + export | ✓ (100) | ✓ (1k) | ✓ (10k) | ✓ (10k) |
| Core REST/SDK reads, cancel, usage (Never-Paywall) | ✓ | ✓ | ✓ | ✓ |
| Hosted remote MCP connector / read-only AI tools | — | ✓ | ✓ | ✓ |
| Governed agent mutations / proposals | — | — | ✓ | ✓ |
| Epoch quarantine console | — | — | ✓ | ✓ |
| Failover drills / evidence | — | — | — | ✓ |
| Freshness contract | ✓ | ✓ | ✓ | ✓ |
| Ask Cadelora — Run detail "Ask what happened" (monthly question quota) | limited | ✓ | ✓ | ✓ |
| Ask Cadelora — global assistant + gated actions via UI confirmation | — | ✓ | ✓ | ✓ |
| Ask Cadelora — custom provider/model, long retention, audit export | — | — | — | ✓ |
| Sandboxes capability (create/run isolated sandbox) | ✓ (30 min + 250 calls/mo, hard stop) | ✓ (2 hr + 2,500 calls) | ✓ (10 hr + 25,000 calls) | ✓ custom |
| Sandbox metered add-on overage (vCPU/GiB-hours, exec calls, storage, egress) | — (hard stop) | ✓ metered add-on | ✓ metered add-on | ✓ custom/committed |
| Sandbox AI tools (external MCP + Ask Cadelora) | — (manual UI trial) | ✓ | ✓ | ✓ |
| Sandbox budget/policy controls + cost preview + alerts | ✓ | ✓ | ✓ | ✓ |
| Compliance evidence pack + auditor sessions | — | — | — | ✓ |
| Access review + audit export | — | — | ✓ | ✓ |

Mandatory rules ([Chapter 00](00-product-contract-and-commercial-pricing.md) §6):
- Never paywall security controls/alerts, customer data export, billing transparency/self-cancel, in-flight safety cancellation, or self-serve GDPR erasure.
- Never paywall effect read/resolve/export, queue-health inspection, or batch exports.
- Never meter per effect or per approval; keep worker-minutes as the core value metric and monetize depth/governance. Sandbox compute is a separate metered add-on above a small included allowance (default-on capability is not unlimited free usage).
- Never paywall sandbox stop/pause/delete, usage/cost visibility, or budget/egress safety controls; always show a server-computed cost preview before billable sandbox compute and require confirmation per policy.
- No feature may contradict existing limits: artifacts remain `<=10 MiB`, workers keep zero DB credentials, RLS `FORCE` isolation applies to every new table, and `RunBudget` remains pre-dispatch.

## 8. Sequencing, Dependencies and Success Metrics

### Now (0–3 months) — "Trust compounding"
1. **Effect Ledger** job-level (list, proof chain, resolve dialog, JSON certificate, SDK effect helper) — depends on existing effect fields/resolve.
2. **Schedule Proof & Misfire Ledger** (occurrence ledger UI, why-didn't-it-run, admit missed, alerts) — depends on occurrence table/preview.
3. **Batch Ledger** (failure clusters, `redrive-failed`, export) — depends on batch members.
4. **Cost Firewall phase 1** (org/tenant caps, usage ledger explainer, forecast) — depends on Redis counter extension.
5. **Freshness Contract** (response envelope + badge + 8-state enforcement).
6. **Share links** (expiring/revocable run/batch/schedule links) — fast slice of portal value.
7. **Ask Cadelora — read-only run investigation** (Run detail drawer, shared Tool Registry `Audience` routing, sessions/messages, docs index, `cadelora.attempt_logs`, model gateway + mock provider, audit) — see [Chapter 79](79-in-app-ai-assistant.md).
8. **Provider-agnostic storage & Archil sandboxes — default-on metered capability** (`ArtifactStore`/`SandboxProvider`, provider registry/routing `cadelora.storage_providers`/`cadelora.sandbox_providers`, Archil reference/default + replaceable/multi-provider adapters, `cadelora.sandboxes`/`cadelora.sandbox_policies`, short command + persistent VM, cost preview, plan allowances + Stripe metered add-on `sandbox_usage_addon`, `RunBudget`/budget/concurrency caps, egress deny-by-default + credential brokering, normalized metering/margin, migration/backfill/rollback, AI/MCP + Ask Cadelora sandbox tools with optional provider/profile, console CD-168..177) — see [Chapter 77](77-archil-artifact-storage.md).

### Next (3–6 months) — "Platform moat"
9. **Fair-Share Control Room** (snapshots, decisions, simulator, tenant 360).
10. **Customer Portal read-only v1** (portal shell, field matrix, sessions, preview).
11. **Ask Cadelora — global assistant, proposals, and gated actions** (`preview_replay`, `propose_fix`, confirm dialog + step-up, audit).
12. **Replay Lab dry-run** (+ lineage).
13. **Agent-Safe Access** (read-only MCP + proposals + approval reuse; see [Chapter 76](76-llm-mcp-integration.md)).
14. **Effect Ledger step-level** (multi-effect per job + receipt artifacts).
15. **Sandbox v2** (file download, streaming process attach, fork/checkpoint reuse).

### Optional / not committed
- **#5 Approval Gates (standalone)** — policies, four-eyes/quorum holds, and channels are not committed; safe confirmations before destructive actions ship as baseline behavior on all surfaces.

### Later (6–12 months) — "Enterprise proof"
16. Portal white-label/actions; Fair-share guaranteed floor/SLA reports.
17. Ask Cadelora enterprise controls (BYO model, long retention, audit export, optional semantic docs search).
18. Control Epoch Quarantine & Failover Drill.
19. Compliance Evidence Pack & Auditor Mode.
20. Cost anomaly detection / protected spend.

### Metrics
- **Certainty:** unknown-effect rate per 1k runs; median time-to-resolution; % paid orgs using SDK effect helper; confirmed double-charge incidents = 0; support escalations tagged "unknown outcome" down.
- **Fairness:** % multi-tenant Team orgs with `>=2` weighted tenants; p95 wait ratio between small and large tenants under burst; simulator→apply conversion; fair-share reports exported.
- **Tenant trust:** share links created; portal sessions/week; weekly active tenant viewers; tickets deflected; Team→Enterprise portal upgrades.
- **Cost:** % orgs with `>=1` spend policy; cap-hit events handled gracefully; invoice disputes down; forecast accuracy.
- **Safety:** approval median decision time (if #5 is ever enabled); stale-approval invalidations; agent proposals approved/rejected; shadow replay external effect leaks = 0; epoch drills completed.
- **Assistant:** % of failed-run views that open Ask what happened; citation-valid answers; "couldn't find evidence" honesty rate; suggestion→confirmed action rate; assistant-originated actions without confirmation = 0; questions deflected from support.
- **Sandboxes:** workspaces with sandbox enabled/used; % sandbox starts preceded by cost preview; AI-triggered sandbox workflows confirmed vs cancelled; add-on attach/expansion; overage revenue vs provider COGS (normalized margin by provider/region); provider mix/routing effectiveness (residency/cost/fallback); migration/backfill parity; budget-cap auto-pause events; orphan sandbox rate; sandbox-originated actions without confirmation = 0; secrets/egress incidents = 0.
- **Business:** Pro→Team and Team→Enterprise expansion attributed to governance features; NRR; win/loss mentions of proof/certainty/fairness/portal/assistant.

## 9. Acceptance Criteria and Cross-Chapter Consistency

| Gate | Pass Condition |
|---|---|
| Effect certainty | Unknown effect blocks automatic replay under `non_idempotent_block_unknown`; `ResolveUnknownEffect` with `confirm_effect_applied` marks job `succeeded` without a new attempt; reason `<12` rejected; `expected_job_version` conflict returns `409`; certificate JSON includes hashes/fence/audit IDs. |
| Fairness | Claim path and simulator use the same Go/SQL function; weights `1..1000`, cap `2000`, floor `10`; `RunBudget` interlock skips blocked tenants; "Why this order?" returns the claim-time deficit snapshot. |
| Portal isolation | Portal session/share token is one-time/TTL-bound/revocable; cross-tenant access returns uniform `404`; deny-by-default field matrix redacts payload/logs/worker IDs; every portal read runs under `FORCE RLS`; audit records session creation/revocation. |
| Cost firewall | Pre-dispatch cap rejects with `402 QUOTA_HARD_CAP_REACHED` including `policy_id`/`reset_at`; zero-charge reasons explain every `0` billable unit; most-restrictive policy wins; usage ledger never paywalled. |
| Approvals (optional — not committed standalone) | If enabled: approval invalidates on retry/changed payload (`canonical_command_sha256` mismatch); durable hold releases worker slot; resume uses fresh fence; four-eyes/quorum enforced server-side; decisions audited. Baseline safe confirmations (single-use 5m token bound to args hash, server-rendered summary, step-up where configured) apply on every surface regardless. |
| Ask Cadelora | Grounded answers cite only evidence IDs returned in that turn; unsupported causes removed/flagged; missing/stale data stated with `as_of`; cross-tenant IDs return `404`; hidden fields/secrets never reach the model; gated actions require UI confirm + single-use token (+ step-up when configured); audit rows carry `actor_kind='user'`, `via='ask_cadelora'`; full gates in [Chapter 79](79-in-app-ai-assistant.md) §10. |
| Archil sandboxes / provider-agnostic layer (#14) | Default-on `CADELORA_SANDBOXES_ENABLED=true` (legacy `ARCHIL_SANDBOXES_ENABLED`); workspace policy can disable/restrict and set allowed providers; `ArtifactStore`/`SandboxProvider` provider-neutral interfaces with Archil reference/default + S3-compatible/Modal/Fly/E2B/Kubernetes/custom implementations; registry/routing supports multi-provider, residency/cost-aware routing, pinned vs auto, ordered fallbacks, no silent cross-region movement; cost estimate (with resolved provider/profile) returned before confirmation for costly tools; included allowance + metered add-on billing with provider cost vs billed price recorded; `RunBudget`/budget/concurrency caps and mid-run auto-pause/stop; short command `<=5 min`, persistent `<=24h`, idle auto-pause 30 min; stop/pause/delete Never-Paywall; egress deny-by-default; secrets brokered never in guest; provider keys only in `cadelora-api`/`cadelora-admin`; workers only short-lived scoped tokens; Postgres authoritative; cross-tenant sandbox ID `404`; migration/backfill/rollback + erasure across providers; AI tools accept optional provider/profile, return resolved provider/profile + cost estimate, audit provider/profile/estimate/actual cost and no secrets/output; screens CD-168..177; full gates in [Chapter 77](77-archil-artifact-storage.md) §13 and [Chapter 76](76-llm-mcp-integration.md) §10. |
| Never-Paywall | Effects resolve/read/export, cancel, queue-health inspection, batch exports, security controls/alerts, billing transparency, and GDPR erasure work on Free and in `PAST_DUE_GRACE`/`DISPUTE_HOLD`. |
| Consistency | No new table bypasses `FORCE RLS`; no new worker path gains DB credentials; artifacts remain `<=10 MiB` and no raw bucket URLs; all new endpoints use strict JSON/unknown-field rejection and uniform `404`. |

Cross-references: [Chapter 00](00-product-contract-and-commercial-pricing.md), [Chapter 10](10-job-attempt-lease-and-billing-state-machines.md), [Chapter 11](11-schedules-batches-and-fairness-semantics.md), [Chapter 32](32-schedule-batch-and-artifact-ddl.md), [Chapter 33](33-five-role-pg-isolation-and-rls.md), [Chapter 42](42-runbudget-hard-cap-and-cogs-protection.md), [Chapter 63](63-batch-schedule-artifact-and-governance-api.md), [Chapter 66](66-governance-configuration-and-effect-resolution-api.md), [Chapter 76](76-llm-mcp-integration.md), [Chapter 77](77-archil-artifact-storage.md), [Chapter 79](79-in-app-ai-assistant.md), [Chapter 85](85-security-hardening-and-threat-model.md).
