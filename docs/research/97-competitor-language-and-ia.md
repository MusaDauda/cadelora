# Competitor Language, Naming & IA Study → New Cadelora Navigation & Flows

Research date: 2026-12-16. Sources: **Hatchet docs + platform changelog** (`docs.hatchet.run` — closest sibling), **Trigger.dev docs**, **Inngest docs**, **Temporal UI docs**, plus Mobbin visual research (Part 1/2 + 95). Purpose: replace the architecture-first route names (`/jobs`, `/dead-letters`, `/attempts`, `/schedules`…) with a navigation, naming and flow model grounded in how the closest products actually talk to users.

---

## 1. Hatchet (closest sibling) — how they structure and talk

### 1.1 Dashboard navigation (from docs + changelog, Dec 2026)
- **Runs** — the home/list page (they call executions **"task runs"** → shown as **Runs**). Filters mirror their API filter model. Run detail is the **"run details view"**; clicking a failed task shows a **"Replay"** button.
- **Workflows** — workflow definitions (DAGs of tasks).
- **Triggers** section in the left sidebar:
  - **Cron Jobs** — list with top-right **"Create Cron Job"**
  - **Scheduled Runs** — list with top-right **"Create Scheduled Run"**, row actions and an **Actions** menu for bulk **Delete / Reschedule** with scope *"The selected rows"* or *"All rows matching the current filters"* (including "all").
- **Rate Limits** — "Rate Limit resource tab".
- **Concurrency** — shows **"Slots in use"** per strategy with server-computed totals.
- **Workers** — worker list + **worker detail** page; worker healthchecks documented separately.
- **Webhooks** — webhook list/create; the incoming webhook **URL is copyable in the dashboard**.
- **Settings** — **API Tokens** ("Create API Token"; Access column shows "Read and write"/"Read"), **Members** (invite + role assignment, per-member **"Can view payloads"** flag), **User Groups**, tenant settings (API URL, alerting, analytics opt-out).
- **Environments/Tenants** — "each tenant represents a separate environment with its own set of workflows and workers."
- Table utilities: **Relative / Absolute timestamp toggle in the Columns menu**; empty states **name the selected time window**; run children tables.

### 1.2 Their most important product decision: **no dead-letter queue page**
> "While Hatchet does not have a built-in dead letter queue feature, the persistence of failed task instances in the dashboard serves a similar purpose. … the failed instances are not automatically moved to a separate queue but are instead persisted in the dashboard for manual management."

Failed runs simply stay in **Runs**, filtered as Failed, and are **Replayed** from the run detail. No separate `/dead-letters` destination, no "redrive" vocabulary.

### 1.3 Vocabulary Hatchet uses (and what it avoids)
| They say | They avoid / hide |
|---|---|
| **Run** / **Task run** | "job execution", "attempt chain" |
| **Replay** (button on run detail) | "redrive", "requeue" |
| **Cancel** / **Cancellation** | "abort/terminate" in primary UI |
| **Triggers → Cron Jobs / Scheduled Runs** | "cron expression manager" |
| **Slots in use** (Concurrency page) | "leases", "fencing tokens", "deficits" |
| **Workers** (list + detail) | "executor fleet", "nodes" |
| **Rate Limits** | "token bucket", "quota guard" |
| **API Tokens** | "API keys" |
| **Members / User Groups** | "RBAC principals" |
| **Settings > Members → "Can view payloads"** | "PII field-level policy" |
| **Pause workflow** with duration (defaults 24h) | "pause dispatch loop" |

Hatchet's English is **short, literal, verb-first**: "Create Cron Job", "Create Scheduled Run", "Replay", "Cancel", "Reschedule", "Delete". Empty states say what the time window is. Errors are human sentences.

---

## 2. Trigger.dev — vocabulary & flow moves (second closest)
- Sidebar: **Runs, Schedules, Queues, Environments, Alerts, Bulk actions, Dashboards, Logs, Test, API keys, Billing, Members**.
- Runs page: filter bar, **"Root only"** toggle, **"Bulk action"** button top-right → panel: choose **Replay** or **Cancel**, optional name, **Version**: *"Current version"* (default) vs *"Same as original run"*; **Environment** (replay into staging); confirm → **bulk action detail page** with progress ("Runs processed 2 / 2", success/fail counts, affected list, **Abort**).
- Run page: **"Replay"** → dialog with editable payload, **Queue**, **Tags**, **Machine**, version policy; text: *"Replay this run — Replaying will create a new run in the selected environment."*
- Run statuses in plain words: `Pending version`, `Queued`, `Dequeued`, `Executing`, `Delayed`, `Completed`, `Failed`, `Canceled`, `Expired`.
- **Dashboards** page (built-in + custom, scope filters Environment/Project/Organization, time range applies to all widgets); sidebar `+` next to Dashboards.
- **Concurrency** page language: *"the run waits in a queue and runs start in trigger order as capacity allows"*, "base concurrency limit", "burstable limit".

## 3. Inngest — vocabulary
- Sidebar: **Apps, Functions, Events, Runs, Insights, Traces**, Manage: **Event Keys, Signing Key, API Keys, Environments**.
- Runs: filter by status/queued/started, search with **CEL** editor; run detail: **Trigger details, Event payload, Run details**; recovery = **"Rerun from beginning"** or **"Rerun from a selected step"** with a warning *"before any recovery action, identify which side effects completed"*; *"share these IDs when you contact support"*.

## 4. Temporal UI — vocabulary
- Left rail: **Namespaces**, pages **Workflows, Schedules, Workers, Task Queues, Settings (users, audit logging)**.
- Actions: **Request Cancellation, Terminate, Reset, Signal, Start Workflow Like This One**; saved views; **Task Failures** pre-built view ("≥5 consecutive failures"); workers tab says explicitly when **no workers are polling**; time format toggle **UTC / Local / Relative**.

---

## 5. The jargon replacement table (what Cadelora must adopt)

| Architectural / backend term (do NOT show in nav or buttons) | User-facing word (adopt) | Seen at |
|---|---|---|
| Job, job instance | **Run** (Task = definition) | Hatchet, Trigger.dev, Inngest |
| Dead-letter queue / DLQ | *(no page)* — Failed filter in **Runs** + saved view **"Needs attention"** | Hatchet (explicit) |
| Redrive | **Replay** | Hatchet, Trigger.dev, Inngest |
| Attempt / lease / fencing token / epoch | **Attempt 1, 2, 3** inside the run timeline; lease/fence details hidden under **Advanced → Lease & fence** for operators | Trigger.dev ("Attempt 1") |
| DRR deficit / fairness quantum | **Fair share** (per-queue/per-workspace share) inside **Queues → Fairness** | Trigger.dev Concurrency language |
| QuotaGuard hard cap | **Usage & limits** → "Monthly worker-minutes", **Spend limit**, "Limit reached" | Trigger.dev, Vercel, Supabase |
| Outbox / idempotency key | not in nav; shown in run detail **Advanced** | Hatchet hides it in docs only |
| Tenant / organisation | **Workspace** (region shown in switcher) | Vercel, Trigger.dev ("Project/Environment") |
| Schedules / cron | **Schedules** (one page; cron string shown as "Every weekday at 9:00 AM · Europe/Berlin") | Trigger.dev, Temporal |
| Batch fan-out | **Batches** (create → progress) | Hatchet "Batch tasks", Trigger.dev "Bulk actions" |
| Worker / node / consumer | **Workers** (Add worker → "Long-running worker" / "Ephemeral worker") | Hatchet, Temporal, Tailscale |
| API keys | **API keys** (page under Settings → Developer) | Trigger.dev, Inngest |
| Webhook deliveries | **Webhooks** → "Recent deliveries", **Replay**, "Signing secret" | Resend, Render, Hashnode |
| Audit log | **Audit log** (Settings → Security) | Hatchet, Dub |
| Rate limit / token bucket | **Rate limits** | Hatchet |
| Concurrency slots / pool | **Concurrency** ("Slots in use") | Hatchet, Trigger.dev |
| GDPR erasure | **Data & privacy** → "Export workspace data", "Delete workspace" | Zapier, Obvious |
| Status page | **Status** (public, bottom of sidebar/footer) | Better Stack, incident.io |

**Copy rules (from all four):**
1. Sentence case everywhere; buttons are **verb + object** ("Replay run", "Create schedule", "Add worker", "Invite member").
2. Plain sentences instead of jargon: *"Runs start in trigger order as capacity allows."* / *"This creates a new run with the same payload."*
3. State names are one-word, capitalized chips: `Queued · Running · Retrying · Succeeded · Failed · Cancelled · Unknown`.
4. Time: relative by default with an absolute tooltip + a **Relative / Absolute toggle in the Columns menu** (Hatchet #5725); empty states name the time window.
5. Every destructive action says the consequence in a full sentence and names the object ("Cancel run `run_9f3k`? …").
6. No internal acronyms (no DRR, DLQ, RLS, outbox, fencing, epoch, quantum, lease) in primary UI. They live in an "Advanced" disclosure for operators only.

---

## 6. NEW Cadelora navigation (proposal — replaces the ch.50 route map)

```
┌ sidebar ──────────────────────────────┐
│  [Workspace switcher ▾]  [env: prod]  │
│                                        │
│  Runs              ← home / default   │
│  Schedules                             │
│  Batches                               │
│  Queues                                │
│  Workers                               │
│  ────────────────                      │
│  Usage & billing                       │
│  Settings  ▸ Members / API keys /     │
│              Webhooks / Audit log /    │
│              Single sign-on /          │
│              Data & privacy            │
│  ────────────────                      │
│  Status ↗  ·  Docs ↗                   │
└────────────────────────────────────────┘
```
- **Default landing = Runs** (Hatchet/Trigger.dev/Inngest do this; no marketing-style "Overview" page).
- **No `/dead-letters`, no `/attempts`** top-level pages: failed runs are a **Failed** filter + saved view **"Needs attention"** inside Runs; the attempt explorer is the run timeline.
- **No `/artifacts`** top-level page: artifacts live in the **run detail → Artifacts** tab (linkable).
- **Webhooks + API keys** live under **Settings → Developer** (as in Hatchet/Trigger.dev/Inngest), not in the main nav.
- **Usage & billing** is one page (meter + plan + spend limit + invoices), never-paywalled.
- **Top bar**: `⌘K` command palette (search runs, queues, workers, schedules, settings), notifications bell (threshold alerts), help menu, workspace/env switcher.
- **Run detail page** (the signature screen): header (Run ID copy, state chip, queue, attempts, duration) + actions **Replay · Cancel** · live pill; body = attempt timeline (Attempt 1, 2, 3 with worker, started, duration, outcome) → **Logs · Payload · Artifacts · Advanced (lease & fence)** tabs.

---

## 7. NEW flows (plain-language, competitor-shaped)

### Flow 1 — First run (onboarding)
1. **Sign up** (email → 6-digit code or passkey) → **Create workspace** (name · region) → land on **Runs** with a 3-step **"Get started"** checklist: ① Create API key ② Trigger your first run ③ Start a worker.
2. Step ① opens a **one-time API key reveal** (copy button, "You won't see this again") + copyable SDK snippet.
3. Step ② opens a **"Run a task"** drawer: task picker, payload JSON editor, "Trigger run" → toast *"Run queued"* + link.
4. Step ③ shows the **Add worker** command (`docker run …` / Helm) with a live "Waiting for your first worker…" indicator that flips to "Worker connected" (Temporal's explicit no-workers state, in plain words).

### Flow 2 — Watch a run, cancel it
1. **Runs** (default list) → row appears at top; click → **Run detail**.
2. Header shows `Running` chip + "Attempt 2 of 5 · started 12s ago". Timeline shows attempts; **Logs** stream.
3. **Cancel run** → confirm dialog: *"Cancel run `run_…`? A running attempt stops at its next heartbeat. This cannot be undone."* → `Cancelling` → `Cancelled`; live watch ends with "Final state — live updates stopped".

### Flow 3 — Replay a failed run (single)
1. **Runs → Failed** (or saved view **"Needs attention"**) → open run → read error + logs.
2. **Replay** → dialog (Trigger.dev pattern): payload (editable), **Version**: `Current version` / `Same as original run`, queue, tags → **Replay run**.
3. New run created → banner *"Replayed from run `run_…`"* → toast with link to the new run.

### Flow 4 — Bulk replay / cancel (bulk action)
1. **Runs** → select rows (or filter) → **Bulk action** → panel: **Replay** or **Cancel**; scope *"Selected runs (12)"* vs *"All runs matching your filters (1,284)"*; version policy; optional name → confirm.
2. **Bulk action page** (its own URL): progress bar "Runs processed 2 / 2", success/fail counts, affected runs list, **Abort** → final receipt + audit link.

### Flow 5 — Create a schedule
1. **Schedules → Create schedule** (modal, Slack/WRITER pattern): name, task, **frequency** (presets + cron), **timezone**, start date, weekday chips, end date.
2. Live **next 5 runs preview** with DST annotation ("02:30 doesn't exist on Mar 8 → runs 03:00").
3. Save → **Schedule detail** tabs: `Overview · Runs · Versions · Misfires`; row actions **Run now · Pause/Resume · Edit**.

### Flow 6 — Batch
1. **Batches → New batch**: task, inputs (JSON array or file upload), queue, concurrency → summary with estimated worker-minutes → **Start batch**.
2. **Batch detail**: donut + counts (Queued/Running/Succeeded/Failed), failed items listed separately, **Cancel batch**, export CSV.

### Flow 7 — Queue health & fair share
1. **Queues** → cards: Waiting · Running · Failed · Throughput · Oldest waiting · status chip (`Paused`, `No workers`).
2. Queue detail tabs: `Overview · Fair share · Settings`; Fair share = per-workspace share table + plain-language explainer; **Pause/Resume** at top with scope sentence.

### Flow 8 — Workers
1. **Workers** → table: Name · Version · Queues · Slots in use · Last heartbeat · Status.
2. **Add worker** split menu: *Long-running worker* vs *Ephemeral worker*; zero-worker empty state = grouped quick-start cards (Tailscale pattern).
3. Worker detail: `Health · Runs · Grants` (resource × action matrix).

### Flow 9 — Usage & billing
1. **Usage & billing** → plan card (state chip `Active` / `Past due` / `Restricted`), **worker-minutes meter** with 70/85/95% marks + reset date + projection; tabs `Usage · Spend limit · Invoices · Payment`.
2. **Change plan** → proration preview (charged today / next invoice / ongoing) → Checkout → **waiting page** (`UNKNOWN_RECONCILING`) → "You're subscribed — we charged $X".
3. At 100%: inline banner *"Monthly limit reached — new runs are paused"* + **Upgrade** / **Adjust spend limit** / export still available.

### Flow 10 — Settings
- **Members**: invite (role picker at invite time + capability list), pending invites, per-member **"Can view payloads"** toggle (Hatchet), roles matrix.
- **API keys**: create → one-time reveal → masked list + revoke.
- **Webhooks**: create (URL + events chips) → signing secret in success toast → recent deliveries (All/Successful/Failed) → payload inspector + **Replay**.
- **Audit log**: sentence rows grouped by day, filters (actor, action, target, outcome), Export CSV.
- **Single sign-on**: verify domain → choose SAML/OIDC → copyable ACS/Entity URLs → **Test sign-in** → enforce toggle + break-glass exclusion.
- **Data & privacy**: retention days + last purge status, **Export workspace data**, **Delete workspace** (typed confirm), **Erasure request** (dry-run preview → typed confirm → audit rows).
- **Break-glass**: read-only banner on every page with countdown; writes disabled.

### Flow 11 — Public status
`/status`: overall headline, active incidents (Summary/Impact/Root cause cards), components with 90-day uptime bars, incident history, subscribe.

---

## 8. What this replaces from the old plan
| Old (architecture-first) | New (research-grounded) |
|---|---|
| `/jobs` + `/attempts` + `/dead-letters` as 3 top-level pages | **Runs** (with Failed filter / "Needs attention" saved view) + run detail timeline |
| "Redrive" verb, typed-confirm DLQ page | **Replay** (single dialog) + **Bulk action** page (scope + progress + abort) |
| `/schedules` with DST tabs as the only entry | **Schedules** + create modal (Slack/WRITER shape) + detail tabs |
| `/artifacts` page | Run detail → **Artifacts** tab |
| API keys / webhooks as top-level | **Settings → Developer** (API keys, Webhooks) |
| "Fencing / lease / DRR / QuotaGuard" in UI | Hidden under **Advanced**; user-facing = Workers, Slots in use, Fair share, Spend limit, Usage |
| `/settings/audit`, `/settings/sso`, `/settings/privacy` separate top-level | **Settings** hub with 6 sub-pages (Members, API keys, Webhooks, Audit log, Single sign-on, Data & privacy) |
| Default landing = /jobs with KPI dashboard | Default landing = **Runs** (list-first), checklist only when empty |

---

## 9. Revised screen count estimate
- **Primary pages (12):** Runs · Run detail · Schedules · Schedule detail · Batches · Batch detail · Queues · Queue detail · Workers · Worker detail · Usage & billing · Status
- **Auth & onboarding (5):** Login · Sign up · Verify code · Create workspace · Get-started checklist (or empty state)
- **Settings (6):** Members · API keys · Webhooks · Audit log · Single sign-on · Data & privacy
- **Overlays/wizards (~12):** ⌘K palette · Run a task · Cancel run confirm · Replay run dialog · Bulk action panel + Bulk action page · Create schedule · New batch · Add worker · Change plan/proration · Top-up · Invite member · API key reveal · Webhook create · SSO wizard · Erasure wizard
- **Total ≈ 35 unique surfaces** (vs 39 before) — but far fewer concepts for the user to learn: everything hangs off **Runs**.

Evidence files: `97-competitor-language-and-ia.md` (this), `94-motion-and-microinteractions.md`, `95-mobbin-motion-animations.md`, `91-mobbin-findings-part2.md`, `90-mobbin-findings.md`, `01`–`06`.
