# Cadelora Master Design Synthesis — Console Screens, Flows & UI System

**Status:** Final synthesis (v1.0, 2026-12-16)
**Inputs:** `01`–`06` (desk research, ~140 companies), `90-mobbin-findings.md` (Part 1 — 63 screens, ~53 companies), `91-mobbin-findings-part2.md` (Part 2 — ~68 screens + 7 flows, 47 new companies). Combined: **100+ companies studied**, every claim below traceable to those files.
**Grounding:** blueprint chapters 50–51 (console workspace, 8-state matrix, a11y/i18n), 60–66 (API contracts), 00 (pricing/ICP).

---

## 1. Ten design principles (evidence-derived)

1. **Fencing must be visible.** No competitor shows lease/fence epochs as a first-class UI object (Temporal buries attempts in events; Hatchet/Inngest show step retries only). The attempt/fence timeline is Cadelora's signature screen (04 §A).
2. **One canonical state vocabulary everywhere** — API, filters, badges, docs, logs (02 §C.12). Job states: `scheduled → ready → leased → retry_wait → succeeded | failed | cancelled | dead_lettered`, plus `held (quota)` and `held (approval)`.
3. **The 8-state matrix is the differentiator.** Stale and unknown are "almost never explicit" across all 17 queue dashboards and 26 dev consoles studied (02 §H.41, 03). Every data view gets one `<DataView>` wrapper with `loading / empty / partial / stale / unknown / error / conflict / forbidden` (04 §D table is the spec).
4. **Destructive blast radius scales confirmation strength** — one-click single retry, confirm for scheduler run-now, **typed-confirm** for redrive/purge/erase (`REDRIVE 12` for bulk) (02 §D.21, 05 §D).
5. **Bulk actions are tracked async entities with their own progress pages** — Trigger.dev's best pattern; serves 10k batch progress and bulk redrive (01 §3).
6. **Latency, not just size** (Sidekiq's rule) — pair every backlog number with throughput and age (02 §G.34).
7. **Usage meters document themselves in place** — definition, billing basis, reset date, projection, threshold ticks at 70/85/95% + 3× spike (03 "Usage, billing", 06 §4).
8. **Never-paywall is navigation-visible, not hidden** — in restricted/402 states, locked modules render visibly disabled with a reason; exports, portal, cancel, GDPR erasure, security stay reachable (03, 06 §5).
9. **Preview before mutation everywhere possible** — proration preview, redrive dry-run, DST-shift preview, erasure dry-run. Nobody in the competitive set does all four (02 §D.22, 05 §E).
10. **Search & filters are keyboard-first and URL-encoded** — `⌘K` palette indexes resources (job IDs, queues, workers, tenants) not just pages; filter state lives in the URL; saved views are server-persisted per user (02 §A.3–4, 03).

---

## 2. Screen inventory (routes from chapter 50)

### 2.1 `/login`, `/signup` — auth
- **Layout:** centered card; magic-link primary → password secondary → `Sign in with a passkey` + `Email sign-in code` alternates → SSO tertiary (Better Stack, Luma, Wise, Peec AI — 91 §18). Work-email helper drives org/SSO discovery (Peec AI). Inline `Change email` / `Reset password` links (Luma). ToS/DPA clickwrap gates submit (06 §9). SSO-required org shows a notice with break-glass exemption path.
- **States:** unknown = IdP timeout with "Continue waiting / Go back"; forbidden = "This workspace requires SSO"; all submit buttons show busy + `aria-busy`.

### 2.2 `/jobs` — run history list
- **Columns:** status chip (icon + text) · Job ID (mono, copy) · queue · tenant · worker · trigger (schedule/API/batch/redrive) · attempts `2/5` · created (relative + absolute tooltip) · duration · cost units · markers (`fenced ×N`, `quota-held`, `will fail`, `dedup <id>`) (05 §A, 02 §C.18).
- **Above the table:** KPI strip tied to the time window (n8n: prod executions, failed, failure rate, avg run time — 91 §5.1); optional dual chart (Kestra counts + timeline).
- **Filters:** status multi-select with counts (state tabs carry counts — GoodJob/Bull Board), queue, worker, trigger, time presets (`15m/4h/24h/7d` segmented — WRITER 91 §5.5), text search on ID; active filters as removable chips; **Save view** (server-side) with defaults (Running, Failed & unresolved, Next hour).
- **Live:** auto-refresh toggle default off with "N new since you paused" pill + "as of HH:mm:ss" stale timestamp (05 §A).
- **Bulk:** select → floating action bar with count (`Retry 12 · Cancel 3 · Clear`) (n8n 91 §5.1) → confirm → async progress page → receipt summary.
- **Row behavior:** inline expand for attempt/error preview (ClickUp 91 §5.2); failed rows get soft tint (n8n); whole row is a link with visible focus ring.

### 2.3 `/jobs/:jobId` — job detail (signature screen)
- **Sticky header:** back-to-filtered-list, type + short ID, tenant/queue chips, state badge with icon + text; for Running: elapsed timer + "lease held by worker-7 · expires in 2m 10s". Actions: **CancelJob** (danger, typed/reason confirm), Retry/Replay (version policy dropdown), Redrive (dead letters), Open logs, Copy link (04 §A, 05 §B).
- **Stat strip:** Created · Started · Duration · Attempts (n) · fence epoch · Next retry in · Quota impact — `<time>` + Intl, relative text/absolute tooltip (Rollbar pattern).
- **Live watch:** connection pill `Live` / `Paused` / `Reconnecting (attempt 2)` / `Offline — showing last known as of 10:42:03`; pause/resume + "N new events while paused" jump-to-latest; `aria-live="polite"` for state transitions only; reduced-motion disables pulsing; terminal state stops the stream ("Final state — live watch ended") (04 §A).
- **Attempt/fence timeline (main column):** lifetime histogram colored by outcome with annotation markers (cancel, redrive, quota block) and click-to-filter; vertical attempt list (newest first) where each row = attempt #, fence epoch, worker, start→end, duration, outcome chip, error class, expandable; **lease epoch mini-bar**: `lease acquired → heartbeats → expiry → fence reject / completion accepted (epoch 4 ≥ 4) / rejected — stale epoch 3 < 4` (04 §A). Waterfall segments per attempt: queue wait (DRR) · admission wait (quota) · lease/dispatch · run · backoff; dashed for throttled (Buildkite) (05 §B).
- **Evidence tabs:** Summary · Logs · Payload/Result (redacted JSON + raw toggle) · Related (same queue/worker/tenant/batch ±N s) · Events · Artifacts (deep-link).
- **Sidebar:** provenance (idempotency key, source, redrive lineage), chronological activity with actors, QuotaGuard context.
- **Log viewer:** histogram colored by level (clickable filter), search with match count, live/pause with buffering + "jump to latest", wrap toggle, download, per-line expand; explicit `no log lines yet — waiting for worker output` and `no new output for 60s — job may be hung` states (Vercel/Render/Modal/Railway log patterns — 90 §4.2, 91 §8.6).

### 2.4 `/attempts` — cross-job attempt explorer
- Row: attempt #, job link, status (incl. `fenced`, `lease_expired`, `backoff_scheduled`, `exhausted`), worker, lease age, fence token, started, duration, **next retry countdown**, exit reason (05 §C).
- Filters + saved views; group-by-job toggle (n8n run index); **failure-signature clustering** with counts and evidence rows (Dovetail themes — 91 §8.3); slide-over detail with prev/next across the filtered set (Boomi).

### 2.5 `/dead-letters` — typed-confirm redrive
- Columns: job/attempt, queue, tenant, reason code + message, attempts `5/5`, dead-lettered at, payload size, redrive count/outcome.
- Detail: full error chain, original input, **redrive dry-run preview** (version policy, re-executed steps, quota impact).
- **Typed-confirm dialog:** title names the object(s); consequences summary; type `REDRIVE` or `REDRIVE 12` (bulk shows count + first IDs + "+N more"); confirm disabled until exact match; focus trap; errors via `aria-describedby`.
- **Statuses:** `CANCELLED` vs `PERMANENTLY FAILED` distinct (Teachable 91 §9.6); auto-disable endpoint pattern → "Webhook disabled after several failed attempts. Re-enable" becomes redrive-safety copy.
- Receipt: `N succeeded · M skipped · K conflicted` + audit link (02 §D.25).

### 2.6 `/queues` — queue health & DRR fairness
- **Queue card/table:** depth **decomposed** (`Ready · Leased · Delayed · Dead-lettered · Completed(period)`) + **DRR deficit** + `QuotaGuard-held` (02 §B.6); throughput paired with backlog and **latency** (oldest waiting job age); modifier chips: `paused`, `draining`, `rate_limited`, `quota_capped`, `no_workers` (conditional only — badge must mean "act now", 02 §B.7).
- **Pause/resume top-of-page** with scope + persistence copy ("new jobs admitted durably; nothing dispatches until resume — backlog drains FIFO") (GCP Tasks via 01 §7).
- **DRR fairness panel (novel):** per-tenant deficit table, quantum, recent service decisions, fairness sparkline + plain-language explainer (closest analog: Hatchet concurrency page).
- **Metrics:** percentile latency chart with p90/p95/p99/p999 legend (PlanetScale 91 §13.1), drag-select zoom, auto-refresh interval selector, estimated-cost chip.

### 2.7 `/workers` — fleet & grants
- **Columns:** identity + tags, address, agent version + OS, queues consumed, slots used/total, active leases + fence tokens, **last heartbeat age**, status (Tailscale machines + Flower + Mission Control — 91 §6.2).
- **Health semantics:** `no workers` (alert card, first-class) vs `queue paused` vs `heartbeat stale` vs `metrics unavailable` are four different states (02 §F.31); stale workers groupable/collapsible (Flower).
- **Detail tabs:** Details / Health / Leases / Grants / Logs (AWS EC2 master-detail — 91 §6.1); capacity chart with **Used vs Reserved** series (Modal 91 §6.3).
- **Enrollment:** split "Add worker" menu (long-lived vs ephemeral executor — Tailscale's Linux server/Client device) + grouped quick-start cards when zero workers.
- **Grants:** resource × action permission matrix component (Kafbat/Conduktor pattern), shared with `/settings/sso` role mapping; audit trail of grant changes.

### 2.8 `/schedules` — versions, DST preview, misfires
- **Row:** name, cron + **human-readable description**, IANA timezone, status, **next run with localized datetime + tz (Hex 91 §7.2)**, last run outcome inline, version, owner; enable toggle + `Run now` + kebab (Manus 91 §7.5).
- **Detail tabs:** Overview · Versions (diff, active badge, pinned on in-flight runs) · **Upcoming** (next N runs; DST-shift annotations: "02:30 does not exist on 2026-03-08 → runs 03:00"; multi-timezone comparison selector — incident.io 91 §7.3) · **Misfires** (first-class: scheduled-for, detected-at, lateness, policy, resulting job, reason) · Runs.
- **Recurrence builder:** interval + weekday chips + end date + completion-relative option ("create next job when previous finishes" — Amie 91 §7.1); validation helper text for month-length/DST edge cases (Reddit 91 §7.4); calendar month preview of upcoming runs with hover details (Origin 91 §7.6).

### 2.9 `/batches` — fan-out progress
- Creation wizard: job template + input source → summary with **estimated cost** (Koyeb pattern).
- Progress page: per-status donut + counts, **bulk-action-style progress page** (Runs processed 2/2 + success/fail + affected list + Abort — Trigger.dev); child drill-down reuses failed-items-listed-separately pattern (AWS SFN); post-completion export.

### 2.10 `/artifacts` — bounded artifacts
- Grouped by type with counts (Vercel Resources 91 §6.5); size/type/retention columns; signed download via API proxy `≤ 10 MiB`; redaction gates inherited from job payload policy; always downloadable (never-paywall).

### 2.11 `/billing` — 4-rung plans, meter, dunning
- **Order:** state banners (grace/dispute/restricted) → current plan card (tier, state pill `ACTIVE`/`PAST_DUE_GRACE`, renewal date, estimated next invoice) → **worker-minute meter** (used/included/%, **threshold ticks 70/85/95 + 3× spike marker**, reset date, projection: "at current rate you hit the Pro cap in ~6h") → plan grid (4 cards, Monthly/Annual segmented with savings tag, current-plan accent border + disabled CTA, Team = Recommended) → payment method → invoices (status chips, PDF async states, CSV export) → danger zone (cancel via Portal) (06 §1–7, 91 §11).
- **Plan change:** proration preview modal with 3-section breakdown (Charged today / Next invoice / Ongoing) + one-sentence summary; pending preview = skeleton; confirm → `UNKNOWN_RECONCILING` waiting page → "You are subscribed · We charged you $19.00" (Savee 91 §15.1).
- **Top-ups:** quick presets `$10/$25/$50` + custom amount + "Completed credit purchases are confirmed after payment succeeds" (Cofounder 91 §11.6); redeem code (Base44 91 §11.1).
- **States:** `402 QUOTA_HARD_CAP_REACHED` renders inline quota card with upgrade CTA (never a dead table); `SPENDING LIMIT` tab hosts QuotaGuard config (Cohere 91 §11.2); limit-reached rows get red banner + "Add more" (Teachable 91 §15.2); restricted mode keeps billing/export/cancel/erasure reachable with locked modules visible + tooltip.
- **Tabs:** `USAGE | INVOICES | SPENDING LIMIT | PAYMENT`; per-queue breakdown under the meter; "last aggregated at" freshness note.

### 2.12 `/settings/audit`, `/settings/sso`, `/settings/privacy`
- **Audit:** sentence-row log grouped by day with actor avatars (Coda 91 §16.2) or table with actor/action/target/before→after/IP; filters (event type w/ wildcard, actor, resource, outcome, interface UI/API/CLI/system, range); export CSV always; deep link from every resource; immutable (no edit/delete UI); **break-glass mode**: persistent read-only banner + expiry countdown + dual-logged start/end + read-only lock icons (06 §14–15).
- **SSO:** provider chooser rows with logos + Configure + Docs (Plane 91 §10.5); domain verification gate with consequence callout (Canva 91 §10.2); requirement banner before activation (Langdock 91 §10.3); copyable SP metadata (ACS URL, Entity ID); `force_sso` toggle + break-glass exclusion list; **Test sign-in**; per-IdP wizard (WorkOS).
- **Privacy (GDPR):** first-class nav item (differentiator — no console studied has it); erasure wizard with **dry-run preview** ("this removes 3,412 jobs, 2 artifacts") typed-confirm (type org name), staged flow (anonymize → schedule → purge), audit rows with before/after; data-retention controls with last-purge status + range input (Obvious 91 §12.1); export rows with progress pill and explicit scope ("Delete my data" vs "Delete my account" — Zapier 91 §12.2); retention inheritance notes (Loom 91 §12.6).

### 2.13 `/status` — public page
- Headline computed from components (`All Systems Operational` / `Partial System Outage` / …); active incidents directly under headline; components with status chip + **90-day uptime bars** (4–5 color steps + pattern/label for a11y, gray = no data) + uptime %; `Uptime | Performance` toggle with 24h/7d/30d/90d; maintenance banner; incident history with Summary/Impact/Root Cause cards (incident.io 91 §8.5); footer: uptime formula, data freshness, subscribe (email/RSS/webhook/JSON).
- **States:** component Unknown = "Status unavailable — last known Operational at 10:38 UTC" (grey, dashed), never silently green; cached fallback banner. Same uptime numbers/formula power `/billing` SLA credits.

### 2.14 Cross-cutting shells
- **Scope stack:** Org → Project → Environment → Resource, switchers searchable, context shown twice (sidebar + header) and encoded in URL (03).
- **Settings IA:** grouped ACCOUNT / WORKSPACE / ACCESS & SECURITY / PLAN & BILLING (Hex 91 §7.2; Dub 91 §10.1); danger-zone tab with typed confirm naming the object (Featurebase 91 §12.5).
- **Command palette (`⌘K`):** resource-scoped tabs (Jobs / Attempts / Dead letters / Queues / Workers / Schedules — Mercury 91 §17.6); verb-expanded suggestions (`Replay…`, `Cancel…`, `Redrive…` — Magnific 91 §17.1); `Go to X` navigation group (Devin); `QUERIES` section for saved filters (Supabase); searchable shortcut cheatsheet at `⌘/` (Frame.io 91 §17.2); footer key-hint bar.
- **Nav counts + liveness:** counts beside every nav item (Vanta 91 §6.4); "no active executions" liveness text (n8n); `Action Required` card in nav (Vercel 91 §11.4).

---

## 3. Core flows (end-to-end)

| # | Flow | Steps (compressed) | Key evidence |
|---|---|---|---|
| F1 | **Signup → first job** | passkey-first create → TOTP QR + backup codes (reveal-once, confirm-entry) → clickwrap → org create (name + region + plan select inline — Lovable/Replit wizards, 91 §14.2–14.3) → checklist card w/ progress (GitHub 91 §14.1) → API key one-time-reveal banner (Hex) → admit first job via copy-snippet or template | 90 §2, 91 §14 |
| F2 | **Admit job → live watch → cancel** | `AdmitJob 201` → jobs row appears (optimistic + receipt) → open detail → SSE Live pill → attempt timeline animates → CancelJob confirm ("worker fenced at next heartbeat") → `cancelling` chip → terminal + "live watch ended" | 04 §A, 05 §B |
| F3 | **Dead-letter triage → redrive** | `/dead-letters` → cluster by signature → open entry → error chain + dry-run preview → typed-confirm `REDRIVE` → progress receipt → audit link | 05 §D, 02 §D |
| F4 | **Batch 10k** | wizard → submit → async progress page (donut + per-status counts + Abort) → failed items listed separately → export summary | 01 §3, 05 §B |
| F5 | **Schedule create w/ DST** | recurrence builder (weekday chips + end) → cron preview → timezone picker w/ multi-tz comparison → next-N-runs preview w/ DST annotations → save → misfire history tab appears after first miss | 91 §7, 05 §E |
| F6 | **Upgrade / top-up** | usage meter hits 85% banner → plan grid → proration preview → Stripe Checkout → waiting page (`UNKNOWN_RECONCILING`) → success names amount → meter resets | 91 §15, 06 §3–4 |
| F7 | **Invite & roles** | `Invite` (role picker at invite time, capability preview in dialog) → pending invitations list → member row role dropdown → last-owner lock error state | 91 §16.1, 06 §11–12 |
| F8 | **SSO setup** | verify domain (TXT) → choose provider (SAML/OIDC rows) → paste IdP metadata / copy SP URLs → test sign-in → enforce toggle + exclusion list → audit entry | 91 §10, 06 §13 |
| F9 | **GDPR erasure** | `/settings/privacy` → dry-run preview → typed-confirm org name → staged execution → audit rows with before/after → anonymized tax refs retained | 06 §16, 91 §12 |
| F10 | **Break-glass** | enter read-only mode w/ reason → persistent banner + expiry on every page → writes blocked server-side with friendly errors → dual-logged exit + owner notified | 06 §15 |

---

## 4. UI system

- **Tokens:** light-first with full dark mode (table stakes across the set — River, Oban, PlanetScale, Modal); status colors always icon + text, never color alone; hatched/striped fills for no-data and fenced-out (Neon's striped no-data chart — 91 §13.6).
- **Typography:** sans for UI, **monospace for all IDs, fence tokens, payloads, logs** (universal in queue dashboards); `Intl` everything (dates with explicit tz label, relative via `RelativeTimeFormat`, money via `NumberFormat` with account currency, worker-minutes shown beside $).
- **Tables:** sticky headers, right-aligned numerics, comfortable density, virtualized rows, cursor pagination, column show/hide gear, per-column header filters (WRITER), row = link, inline expand, failed-row tint, `Export CSV` respecting filters.
- **Status chip system:** one component, `<icon + label + optional count>`; conditional badges only when actionable; state pills for `Running` (amber), `Success` (green), `Failed` (red), `Unknown` (grey dashed), `Cancelled`, `Stale`.
- **Forms:** top error summary + inline field errors (Okta 91 §10.6); right-hand contextual help panel for dense config; helper text under every toggle; copy buttons on all identifiers/URLs; disclosures for advanced settings.
- **Toasts & receipts:** success toasts can carry one-time secrets (`Copy signing secret` — Render 91 §9.3); every mutation ends in a receipt (counts + audit link); no toast-only failures for conflicts.
- **Modals:** focus trap + restore, typed-confirm component with exact-match validation, footer = left text-cancel / right primary, Esc cancels, `aria-describedby` errors.
- **A11y (WCAG 2.1 AA gate):** semantic tables; `aria-busy` skeletons; `aria-live` polite for state transitions/assertive only for destructive confirmations; uptime bars as labeled grids; skip links; reduced-motion variants for all live indicators; Sidekiq 8.0 OKLCH contrast discipline as the benchmark.
- **Responsive 3-breakpoint:** ≥1280 full console; 768–1279 condensed rail; <768 sidebar → dropdown, tables → cards or horizontal scroll with sticky first column, timelines vertical, action slot sticky.
- **Performance:** virtualized tables, decoupled count/list queries, SSE payload pagination, per-route code splitting, auto-refresh intervals with pause-on-hidden-tab.

---

## 5. Anti-patterns (explicitly not copied)

1. **localStorage saved views** (Temporal) — server-persist per user.
2. **Single-JSON-argument input forms** (Temporal) — structured payload editor with validation.
3. **One-number queue depth** (most OSS dashboards) — always decompose.
4. **Purge without undo/preview** (RabbitMQ purge, Flower shutdown) — typed-confirm + dry-run + receipt.
5. **Silent missed cron runs** (Solid Queue/GoodJob skips) — misfire history as first-class tab.
6. **Spinner-forever on unknown outcomes** (universal gap) — `UNKNOWN_RECONCILING` with correlation key + poll.
7. **Hiding nav in restricted/402 states** (SST-style scoping done right, most others hide) — show locked modules disabled with reason; never-paywall items stay reachable.
8. **Jargon without scaffolding** (Temporal event-history terms) — plain-language explainers + `?` help on every metric.
9. **Color-only status** (every surveyed product fails somewhere) — icon + text always.
10. **Toasts as the only failure surface** — inline conflict/forbidden panels with recovery actions.
11. **Per-pane live toggles absent** (DLQ pages that stream while you select) — `/dead-letters` and batch selection start paused.
12. **Plan-gating security/exports/erasure** (industry SSO-tax pattern) — Cadelora's never-paywall list is enforced in the IA.

---

## 6. Coverage appendix

- **Desk research (01–06):** 140 companies across 8 categories (28 orchestration, 17 queue dashboards, 26 dev consoles, 22 observability/incident, 24 automation/CI/batch, 22 billing/auth).
- **Mobbin Part 1 (90):** ~53 companies / 63 screens — run tables, empty states, API keys, pricing/billing, run detail, logs, status pages.
- **Mobbin Part 2 (91):** 47 net-new companies / ~68 screens + 7 flows — workers/fleet, schedules/timezones, error tracking, webhooks, SSO/audit, usage/credits, data retention, DB consoles, command palettes, auth, workspace-create/upgrade/seats flows.
- **Combined: 100+ distinct companies**, all Mobbin items curated in collection ["Cadelora Console Research"](https://mobbin.com/collections/b1b04414-6113-413d-a53b-8dda9edcb599/mobile/screens).
