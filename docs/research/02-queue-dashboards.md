# Category B — Job/Queue Library Dashboards

Research on the consoles that are the most direct visual ancestors of Cadelora's `/queues`, `/jobs`, `/attempts`, `/dead-letters`, and `/workers` screens: job-queue web UIs (BullMQ, Sidekiq, Oban, River, GoodJob, Solid Queue, Flower), their infrastructure siblings (RedisInsight, RabbitMQ Management UI), and the Kafka console family (Conduktor, Kafbat, AKHQ, UI for Apache Kafka, Redpanda Console, CloudAMQP, Memphis).

---

## Method & source notes

- **What was collected:** product pages, official docs, GitHub READMEs/release notes/changelogs, wiki pages, and independent reviews/comparisons. Screenshots were not viewed directly; UI descriptions come from text, alt text, docs, and page dumps (e.g., GoodJob's live demo HTML, Sidekiq's ERB view source).
- **Tooling:** `websearch` + `webfetch` (markdown). No Mobbin (handled by main session). No logins; GoodJob's public demo page and docs pages were fetched directly.
- **Confidence markers:**
  - *High* — stated explicitly in official docs/README/changelog (e.g., Bull Board's dashboard tour, River UI release notes, Sidekiq 8.0 notes).
  - *Medium* — from independent reviews/blogs or inferred from multiple secondary sources (e.g., Flower's visual quality, RabbitMQ Management UI ergonomics).
  - *Low / flagged* — marketing copy only, or features gated behind paid tiers that could not be verified hands-on.
- **Bias to keep in mind:** vendor pages (Taskforce, Conduktor, Redpanda, Oban Pro) describe their own products; independent comparisons (Factor House, Pi Stack, BullMQ's own "Bull Board vs Taskforce" article) were used to triangulate. Where a project is a fork or discontinued, that is called out (Kafbat ← Provectus kafka-ui; Memphis discontinued by Superstream).
- **Cadelora lens:** each teardown ends with *Borrow for Cadelora* and *Avoid / gaps*, aimed at the five screens above and the eight required view states (loading, empty, partial, stale, unknown, error incl. 402, conflict 409, forbidden).

---

## Per-company teardowns

### 1. Taskforce.sh (BullMQ) — https://taskforce.sh

**What the dashboard is**
The commercial, team-oriented dashboard for BullMQ/Bull by the BullMQ creators. Connects via a Redis URL or a lightweight Taskforce Connector (for private Redis). Positioned as monitoring + alerts + team access on top of job management. (High)

**Key screens & IA**
- Sidebar: connections → queues (auto-discovered), plus org/team switching.
- Per-queue tabs: **Metrics, Jobs, Groups (BullMQ Pro), Schedulers, Workers, Flows**. (High)
- Queue bar: `+` Add job, global pause/resume, queue deletion. (High)
- Top-level: Alerts/Monitors, Organizations & custom roles, audit log (incl. AI-agent tokens). (Medium–High)
- Flows tab: interactive pan/zoom parent–child job graph, color-coded per state, large child groups collapsed into summary cards, selected flow kept in URL (shareable), "View in Jobs" cross-link (jumps to another queue if needed). (High)

**Key flows**
- *Inspect a queue:* pick queue → Metrics tab (throughput, wait/run times, Redis server info) → Jobs tab by state.
- *Inspect a job:* open row → options, data, return value, logs, error stack trace, failure reason; copy buttons for error message and stack trace. (High)
- *Retry / promote / remove:* per-job or on a selection; Retry only when Failed, Promote only when Delayed, Remove for completed/failed/waiting/waiting-children/delayed. (High)
- *Edit job data:* Edit icon on jobs in compatible states (Waiting, Delayed, Failed) → JSON dialog → Update. (High)
- *Add job:* dialog with job name, optional delay and max attempts, JSON editor for data. (High)
- *Schedulers:* every repeatable/cron job with next run and last run; manage without code. (High)
- *Groups (Pro):* four state tabs with group counts; table of group ID + job count; click group → its jobs, expandable to full job detail. (High)

**Notable UI patterns**
- Queue metrics header with job counts by state + Redis server info + throughput and processing-time charts. (High)
- Expandable job rows in a table with timings and attempts. (High)
- Bulk selection actions (retry/promote/clean). (High)
- Role model worth studying: Guest (read), Operator (retry/promote only), Regular, Manager (connections, monitors, alerts), Admin; custom roles built from **12 granular queue permissions**; actions recorded in an audit log. (High)
- Alerts on failed jobs, missing workers, backlog, Redis memory, connection; delivered to email/Slack/PagerDuty. (High)
- JSON editor for job payloads; flow diagram as an interactive graph. (High)

**Borrow for Cadelora**
- The **queue tab set** (Metrics / Jobs / Schedulers / Workers / Flows-equivalent) is a proven IA for `/queues/:id` — Cadelora's queue detail should feel like this, plus DRR deficit and QuotaGuard panels.
- **Permission granularity** (12 queue-level permissions, Guest/Operator tiers) maps directly to Cadelora's RBAC and break-glass read-only: "Operator = retry/promote/cancel only" is a natural built-in role.
- **Action-specific availability** (Retry only on Failed, Promote only on Delayed) — encode allowed actions per state in the UI, don't show dead buttons.
- **Copy buttons on error message and stack trace** — cheap, high-value for incident response.
- **Shareable flow URL** (`?flow=...`) — apply the same URL-state discipline to job/queue filters.
- **Edit-before-retry** with a JSON editor is the right shape for dead-letter redrive payload fixes.

**Avoid / gaps**
- Docs explicitly state the jobs tables are **not auto-updated** — you must press refresh. For Cadelora's live `/jobs` SSE watch, the opposite must be true: obvious live state + last-updated timestamp + manual refresh, never a silent static table.
- Data lives in Redis: jobs with `removeOnComplete`/`removeOnFail` **disappear** and the failed-jobs monitor needs at least one retained failed job. Cadelora is durable/PostgreSQL-backed — lean into "history is always here," and never let a dead-letter view depend on retention config.
- Some features require the connector version or direct Redis (Add job). Don't create feature-availability cliffs in the core console.
- Metrics history is short (up to 2 weeks at 1-minute resolution) and some capabilities are Pro/paid — Cadelora's never-paywall rule (billing transparency, exports, cancellation) must not inherit this pattern.

**Sources**
- https://taskforce.sh
- https://docs.taskforce.sh/connections/queues
- https://docs.taskforce.sh/connections/jobs
- https://docs.taskforce.sh/connections/flows
- https://docs.taskforce.sh/connections/groups
- https://docs.taskforce.sh/monitoring/failed-jobs-monitor
- https://bullmq.io/articles/guides/bull-board-vs-taskforce

---

### 2. Bull Board (felixmosh/bull-board) — https://felixmosh.github.io/bull-board

**What the dashboard is**
The free, embeddable, open-source dashboard for Bull/BullMQ/BullMQ Pro. Mounts into Express/Fastify/Koa/Nest/Hono/etc. or runs via CLI/Docker. `readOnlyMode` hides all mutating actions. (High)

**Key screens & IA**
- **Overview:** queue cards (flat grid) or **grouped view** when queue names contain a delimiter (`Emails.Transactional.Welcome` → `Emails › Transactional › Welcome`), category headers roll up job counts and can pause/resume a whole category. Toggle in Settings → Queues → Group queues by category, or `UIConfig.overview.groupByDelimiter`. (High)
- **Sidebar:** queue tree, collapsible (state saved to browser), queue filter box (⌘K / Ctrl K focuses it; drives sidebar + overview). (High)
- **Status filter row** above cards: counts per status across the whole board; clicking filters the overview to queues holding jobs in that state; status is in the URL (`?status=`) so it's a shareable link; **All** clears. (High)
- **Queue page:** status tabs with counts, header info icon → queue info panel, no-workers badge beside tabs. (High)
- **Schedulers page** (global): every scheduler across queues, sorted soonest-first or by any column, shows cron/interval, next run, last run, run count. (High)
- **Job detail:** tabs (data, options, logs, error, etc.) next to a **timeline** of the job. (High)
- **Settings modal:** General (polling interval, language, dark mode), Queues (grouping, sort order), Jobs (default tab, JSON collapse depth, page size). Per-browser, optionally locked/hidden via `UIConfig`. (High)

**Key flows**
- *Diagnose a stuck queue:* filter overview by `failed`/`waiting` → open queue → read tabs → info panel.
- *Queue info panel:* type, paused state, global concurrency, rate limit, connected-worker count, default job options (attempts, backoff, retention). Global concurrency and rate limit have **pencil icons** that open an inline editor over the panel and return focus to it. Hidden in read-only mode or on legacy Bull queues. (High)
- *Connected workers:* list from Redis `CLIENT LIST`, worker name or address + address + connected duration; badge only appears when a queue has **no workers and is not paused** (and stays silent if the provider blocks `CLIENT LIST`, e.g., Memorystore). (High)
- *Reschedule delayed job:* Reschedule action beside Promote, prefilled with current run time; a past time resolves to "run ASAP". (High)
- *Change priority:* on prioritized jobs, lower runs first, 0 clears, max 2097151. (High)
- *Schedulers:* remove (stops schedule + pending run), edit (cron/interval/timezone/run limit/end date), **Run now** (adds one ordinary job from the template; asks for confirmation; does not move the schedule or counter). Confirmation copy explicitly warns the change lasts "until the application registers the scheduler again." (High)
- *Failed list:* "Retry all" for the whole failed list; error + stack trace in the job's Error tab. (High)

**Notable UI patterns**
- **Job pills only when notable:** `stalled N`, `N started`, `will fail`, `dedup <id>` (with full id tooltip), `priority N`. "The only thing the board spends space on is the case worth acting on." Healthy jobs get no pills. (High)
- **No-workers badge as a conditional warning**, never a permanent decoration. (High)
- **Linkable filter state** via query string (`?status=`); sorting and preferences persisted in browser. (High)
- **Grouped overview with rollups** and category-level pause/resume. (High)
- **Mobile (<768px):** sidebar becomes a header dropdown, cards go single-column, status filters stay horizontally scrollable rather than wrapping. (High)
- **"Operational changes, not configuration"** caveat copy on schedulers — honest about ephemerality. (High)
- Settings modal with collapsible sections; per-browser prefs separate from server config. (High)

**Borrow for Cadelora**
- **Conditional pills** are exactly the pattern for Cadelora job rows: show `fenced`, `stalled`, `will-fail`, `dedup`, `quota-held`, `priority`, `deficit` only when non-default; never render a wall of grey badges.
- **Grouped queues with rollups** fits multi-tenant Cadelora (group by tenant/project prefix) and gives a natural home for per-tenant DRR deficit summary.
- **The info panel with pencil-to-edit** is the right pattern for `/queues` config (concurrency, rate limit, DRR weights, QuotaGuard caps): read view first, inline edit second, focus returns to the panel.
- **No-workers badge gating** (only when unhealthy and not paused) is the exact rule for `/workers` liveness and queue cards; a paused queue is meant to have no consumers.
- **Schedulers confirmation honesty**: tell users whether a change survives redeploy. Cadelora schedules have versions — show "this edits version N; workers on version N-1 will keep old timing."
- **URL-carried filter state** and **browser-persisted density/sort** for the SRE audience.
- **Honest "no data" fallback** when the underlying command is blocked (Bull Board says nothing rather than "0 workers") — maps to Cadelora's *unknown* state after timeout.

**Avoid / gaps**
- No built-in auth; `readOnlyMode` is all-or-nothing, not RBAC. Cadelora needs per-action permission checks and a visible read-only/break-glass banner.
- Polling-based updates (configurable interval) — no push/SSE, so "stale" is implicit. Cadelora must make freshness explicit (live / reconnecting / stale-since).
- "Retry all" on the failed list is a one-click bulk mutation with no scoped preview — Cadelora's typed-confirm redrive is the corrective.
- Legacy Bull queues silently lack features (reschedule, priority, edit scheduler); don't let capability differences be invisible.

**Sources**
- https://felixmosh.github.io/bull-board/guide/exploring-the-dashboard.md
- https://github.com/felixmosh/bull-board
- https://bullmq.io/articles/guides/bull-board-vs-taskforce
- https://bullmq.io/articles/guides/monitoring-bullmq-queues

---

### 3. Sidekiq Web UI (+ Pro/Enterprise) — https://sidekiq.org / https://github.com/sidekiq/sidekiq/wiki/Monitoring

**What the dashboard is**
The built-in Rack app shipped with Sidekiq (mount at `/sidekiq`); Pro/Enterprise add commercial tabs and sharding. Historically the reference implementation of the category: minimal, table-driven, fast, and deliberately unopinionated about auth. (High)

**Key screens & IA**
- Tabs: **Overview, Busy, Queues, Retries, Scheduled, Dead, Metrics** (since 7.0), **Profiles** (8.0, Vernier job profiling). Pro/Enterprise add commercial surfaces (batches, periodic jobs, rate-limit visibility) and sharded multi-mount setups. (High)
- **Overview:** processed / failed / busy / enqueued / scheduled / retries counts, queue latency, Redis info (connected clients, uptime, memory used/peak). JSON at `/stats` and `/stats/queues`. (High)
- **Metrics:** chart + table focused on **Total Execution Time per Job Class** ("lower is better"); only successful jobs are timed; table columns Name / Success / Failure / Total Execution Time (s) / Avg Execution Time (s); failure counts still shown; click a job class name → per-job detail; **deploy marks** annotated on the chart; period selector 24/48/72h in 8.0 (was 8h retention in 7.x); top-5 classes charted by default with checkbox swatches in the table to toggle series. (High)
- **Dead:** jobs that exhausted retries; default retention ~180 days. **Retries:** next retry time per job. **Scheduled:** when the job will run. (High)
- **Profiles:** list of recorded profiles with View (opens Firefox Profiler) and Data (raw JSON). (High)

**Key flows**
- *Retry/delete a failed or dead job:* row-level action in Retries/Dead lists.
- *Inspect a busy job:* Busy tab lists currently executing jobs with arguments and run time.
- *Queue management:* Queues page lists all queues with sizes; pause/resume is a Pro feature.
- *Metrics drill-down:* Metrics home → click job class → per-class graph.
- *Profiling:* tag a job with `profile: "token"` → Profile tab → View in Firefox Profiler.

**Notable UI patterns**
- **8.0 rewrite:** CSS rewritten from scratch (Bootstrap removed, 165KB → 16KB, OKLCH color variables, explicit attention to contrast), flash messages for actions, i18n language picker showing native language names, Accept-Language parsing, page render 1–3ms. A strong "small, fast, accessible, dependency-light" reference. (High)
- **Deploy annotations on metric charts** — ties performance changes to releases. (High)
- **Info-circle "?" links to docs** next to headings (Metrics, etc.). (High)
- **Server-rendered tables + form POST actions**, minimal JS; charts via Chart.js.
- **Success-only timing** in metrics is a deliberate, documented choice (failures have unpredictable runtime).

**Borrow for Cadelora**
- **Deploy/version marks on throughput & latency charts** — Cadelora already has schedule versions and worker versions; annotate charts with "worker fleet upgraded to vN" / "schedule version published".
- **Metrics table that doubles as the chart legend** (checkbox swatches, top-N shown, click name to drill) is compact and accessible — good model for queue/tenant metrics.
- **The "lower is better" plain-language framing** and "not meant to replace an APM" honesty; Cadelora should similarly scope `/status` and queue metrics and link out to Prometheus/Grafana.
- **"Success-only" timing caveat** — surface the denominator next to any average.
- **8.0's contrast-aware CSS rewrite** is a useful precedent for Cadelora's WCAG 2.1 AA requirement with a small token set.

**Avoid / gaps**
- **No built-in auth**: anyone who can reach the mount can read args and delete/retry jobs; docs tell you to wrap it in Devise/constraints or HTTP Basic. Cadelora's forbidden state and RBAC must be first-class, not delegated.
- Job arguments are shown raw; no PII masking (unlike Kafka consoles or GoodJob's `[FILTERED]`).
- Retries/Dead are flat lists with no grouping by error class, no bulk "retry all matching filter", no typed confirm.
- Metrics retention is short and not a substitute for real observability; there is no SLA/health page.
- Pro/Enterprise feature split (pause/resume, batches, periodic jobs) creates paywalls for operational safety — opposite of Cadelora's never-paywall rule for cancellation and security.

**Sources**
- https://github.com/sidekiq/sidekiq/wiki/Monitoring
- https://github.com/sidekiq/sidekiq/wiki/Pro-Web-UI
- https://sidekiq.org/wiki/Metrics
- https://github.com/sidekiq/sidekiq/blob/main/docs/8.0-Upgrade.md
- https://www.mikeperham.com/2025/04/01/sidekiq-8.0-improvements-to-the-web-ui
- https://www.mikeperham.com/2025/03/05/introducing-sidekiq-8.0
- https://github.com/sidekiq/sidekiq/blob/main/web/views/metrics.html.erb
- https://betterstack.com/community/guides/scaling-ruby/sidekiq-background-job

---

### 4. Oban Web (Dashbit / Oban Pro) — https://oban.pro/web

**What the dashboard is**
Phoenix LiveView dashboard hosted inside the Phoenix app; fully realtime via Phoenix channels; distributed charts powered by Oban Metrics; admin vs read-only access control; multiple dashboards from one mount. Free/open-source tier exists alongside Pro features. (High)

**Key screens & IA**
- Sidebar: **nodes, states, queues** (and crons/workflows pages added in recent releases, with empty states). (High)
- Jobs list with live updates, composable filters (queue, state, node, worker, args, tags, metadata), auto-completed filter suggestions, customizable refresh rate, auto-pause when tab loses focus. (High)
- Job detail: when/where/how it ran or failed; args, meta, errors; live diagnostics (Pro) for what a running job is doing right now. (High)
- Queue detail: throughput + execution-history chart alongside stats; per-node stats; status badges **paused / partial / terminating**; header actions **pause/resume, stop, edit**; global limiters, rate limiting, partitioning, burst mode (Pro). (High)
- Realtime charts filterable by node, queue, state, worker; compacted time-series store for "hours" of history. (High)

**Key flows**
- *Filter to failures:* pick state=failed + queue/worker → live list → select rows → bulk cancel/delete/retry.
- *Bulk actions:* "Cancel, delete and retry selected jobs **or all jobs matching the current filters**." (High)
- *Queue control:* pause, resume, scale concurrency, stop across all running nodes without deploy; edit limits in a queue edit form.
- *Read-only access:* admins can control queues and interact with jobs while other users get read-only use. (High)
- *Action logging:* telemetry events record every dashboard action for audit/reporting. (High)

**Notable UI patterns**
- **Live-by-default** (LiveView) with refresh-rate control and pause-on-blur — a balanced answer to "live tables burn CPU when nobody is looking." Cadelora's SSE watch should do the same: pause when hidden, show paused/live state, resume on focus.
- **Filter-driven bulk actions** with explicit scope ("selected" vs "all matching current filters"). (High)
- **Queue state badges**: paused, partial, terminating — partial/terminating are states most UIs hide; worth copying for Cadelora queues in mixed/paused states.
- **Icon-coded queue modifiers** in the sidebar/list (line-down = rate-limited; globe = global limit). (Medium)
- **Multiple dashboards / isolated controls** per mount; exclusion controls. (High)
- **Telemetry-backed action log** rather than a separate bolted-on audit table.

**Borrow for Cadelora**
- **Explicit bulk scope** ("3 selected" vs "all 12,480 matching this filter") is exactly the two-step pattern needed for dead-letter redrive and cancel.
- **Queue state vocabulary** (paused / partial / terminating) — Cadelora's queue pause should distinguish "pausing (draining in-flight)" from "paused", and surface it as a badge on every list where the queue appears.
- **Refresh-rate control + auto-pause on blur** for live views; make it keyboard accessible.
- **Composable filter chips with autocomplete** (queue, state, worker, tenant, tag) — build `/jobs` and `/attempts` filters as structured chips, not one search box.
- **Action logging via the same event stream** as audit (`/settings/audit`) so every UI mutation is auditable by construction.

**Avoid / gaps**
- Realtime charts and live diagnostics are Pro-gated; don't make core debugging (attempt history, errors) a paid tier.
- "Edit" forms combining pause/resume/limits/partitioning in one dialog can get dense; separate *operational toggles* (pause/resume, one click + confirm) from *configuration* (limits, weights) with version/conflict handling.
- Filters are powerful but numerous — provide saved views for the SRE audience.
- LiveView-style constant reflow can disrupt selection; Cadelora needs stable row keys and "pause live updates while I'm selecting."

**Sources**
- https://oban.pro/web
- https://oban.pro/docs/web/2.9.5/overview.html
- https://github.com/oban-bg/oban_web
- https://github.com/oban-bg/oban_web/releases
- https://sorentwo.com/2020/06/12/announcing-oban-pro
- https://milmazz.uno/article/2022/02/11/oban-job-processing-package-for-elixir

---

### 5. River UI (riverqueue/riverui) — https://github.com/riverqueue/riverui

**What the dashboard is**
Self-hosted, open-source UI for River (Go, PostgreSQL). Go backend + React/TypeScript frontend, shipped as Docker image, static binary, or embedded handler. Live demo at ui.riverqueue.com. Pro adds dead-letter, sequences, concurrency controls, workflows. (High)

**Key screens & IA**
- **Job list:** live-updating feed of enqueued, in-progress, and historical jobs; states filter; job args shown by default (can hide by default via env + per-user settings screen). (High)
- **Job detail:** timeline (wait step, attempts), args, structured JSON viewer, attempt logs with preserved line breaks, errors/stack traces; Pro sequence position ("up next / waiting on / halted by", link to halting job). (High)
- **Queue list/overview:** activity across queues, pause/resume per queue (and `*` for all), concurrency edit (Pro). Pause persists in DB across restarts and propagates via LISTEN/NOTIFY. (High)
- **Dead letter queue panel (Pro):** discarded jobs newest-first, filters by ID, kind, queue, priority, tag, dead-letter autocomplete, "More/Fewer" controls to inspect, retry as new jobs. (High)
- **Settings screen:** per-user preferences (e.g., hide job args in lists); theme/dark mode. (High)

**Key flows**
- *Inspect live job:* job list auto-updates as jobs progress through states → open job → timeline + attempts.
- *Cancel / retry / delete:* per-job actions. Retry that conflicts with another active unique job keeps you on the page and shows an **actionable error** (recent release). (High)
- *Pause a queue:* toggle in queue list → takes effect immediately across nodes, survives restarts.
- *Live updates control:* global live-update pause; does not auto-refetch on browser focus/reconnect when paused; in the Pro DLQ panel live updates **start paused** and can be enabled independently of the Jobs pane. (High)

**Notable UI patterns**
- **Independent live-update toggles per pane** (Jobs vs DLQ), defaulting to paused for destructive/decision-heavy panes. (High)
- **Actionable conflict errors** on retry (unique-job conflict) that preserve page state instead of a generic failure. (High)
- **Timeline as first-class job detail** (wait → run → snooze/retry) rather than just a log dump. (High)
- **Hide sensitive args by default** as a deployment-level default with per-user override. (High)
- Dark mode, mobile-friendly, responsive from day one. (High)
- "More/Fewer" progressive disclosure instead of pagination for inspecting DLQ entries. (High)

**Borrow for Cadelora**
- **Timeline-first job detail** is the direct model for `/jobs/:jobId`: wait → admitted → leased (fence token) → attempt → retry/snooze → terminal; add fence-token supersession markers on the same timeline (Cadelora's differentiator).
- **Conflict-aware actions**: a 409 (stale version / fencing token / unique job) must render inline, keep the user's context, and offer "reload job and re-apply". River's retry-conflict handling is the precedent.
- **Live updates start paused on high-stakes panes** (dead letters, bulk selection) — an elegant default that also reduces accidental mis-clicks.
- **Per-user "hide args by default"** setting fits Cadelora's privacy settings (`/settings/privacy`) and break-glass read-only.
- **Progressive More/Fewer** for DLQ inspection.
- **Pause queue with persisted `paused_at`** and clear "who/when" display — Cadelora should show pause actor and time.

**Avoid / gaps**
- Core operational features (dead-letter panel, concurrency edit) are Pro-only; Cadelora must keep dead-letter inspection/redrive and cancellation free.
- No RBAC in OSS beyond basic auth; embedding apps wrap the handler.
- Queue page is fairly thin on per-queue metrics compared with BullMQ dashboards — Cadelora needs DRR deficit, cost caps, and throughput here.
- Default job list exposes args; Cadelora should default to redacted/summary view with explicit reveal (PII, audit).

**Sources**
- https://riverqueue.com/blog/announcing-river-ui
- https://github.com/riverqueue/riverui
- https://github.com/riverqueue/riverui/releases
- https://riverqueue.com/docs/pausing-queues
- https://riverqueue.com

---

### 6. GoodJob (Rails) — https://github.com/bensheldon/good_job

**What the dashboard is**
Mountable Rails engine (`mount GoodJob::Engine => 'good_job'`) for the Postgres-backed Active Job backend. Free, built-in, Bootstrap-based; v4 added dark mode, performance dashboard, and improved UI. Live demo: goodjob-demo.herokuapp.com. (High)

**Key screens & IA** (from docs + live demo HTML)
- **Jobs:** filters for **Queue name** (with counts per queue), **Job name** (counts per job class), **Label**, **Search** (full-text), **Clear**. State tabs with counts: **All, Scheduled, Retried, Queued, Running, Succeeded, Discarded**. (High)
- **Cron / recurring jobs** and **Processes** (v3+ tracks execution processes) pages. (High)
- **Performance dashboard** (v4). (Medium–High)
- **Job detail** via per-job page and inline **Inspect** disclosure (`#params_job_<id>`). (High)

**Key flows**
- *Find a failure:* state tab `Discarded` or `Retried` → filter queue/job/label/search → row shows **Error:** class + message, queue, priority, labels (clickable → filter), attempts, relative time ("in 11 minutes", "less than a minute ago"), state.
- *Act on a job:* row actions **Reschedule, Discard, Force discard, Retry, Destroy, Inspect**.
- *Bulk action:* "Toggle all jobs" → choose Reschedule / Retry / Discard / Destroy → **"Apply to all 105311 jobs"** banner (bulk applies to the entire current filter, not just the page). (High)
- *Live updates:* "Live Poll" checkbox in the header or `?poll=10` (seconds; default 30). (High)
- *Privacy:* arguments are filtered like Rails `filter_parameters` (`[FILTERED]`) and all args are filtered for jobs with `log_arguments` disabled. (High)

**Notable UI patterns**
- **Filter counts inline in dropdowns** ("default (53,909) elephants (25,608)") — you can see where the volume is before filtering. (High)
- **Labels as clickable chips** that become filters. (High)
- **State tabs carry counts** and map to the job lifecycle (Scheduled → Retried → Queued → Running → Succeeded / Discarded). (High)
- **"Apply to all N jobs"** explicit scope for bulk actions. (High)
- **Relative + absolute time** on each card; next-run phrasing ("in 11 minutes") for retried jobs. (High)
- **Sensitive-argument filtering at display time**, aligned with Rails conventions. (High)
- Keyset pagination, i18n (Spanish, Dutch, Russian), live poll default 30s. (High)
- Dark mode and customizable templates (v4). (Medium–High)

**Borrow for Cadelora**
- **Inline counts in filter menus** for queue, job kind, tenant, state — lets an operator see concentration instantly.
- **Label/tag chips as filters** (Cadelora: tenant, schedule, batch, queue, priority class).
- **Bulk scope banner** ("Apply to all 12,480 jobs matching this filter") — Cadelora's typed-confirm redrive should show exactly this count and scope before enabling the confirm button.
- **"Force discard" vs "Discard"** distinction — mirrors graceful cancel vs hard cancel (CancelJob vs force-kill) and needs distinct labels/confirmations.
- **Display-time argument filtering** should be Cadelora's default, with a permissioned "reveal payload" action that is audited.

**Avoid / gaps**
- README calls the dashboard "a work in progress"; charts/metrics are thin compared with Sidekiq/Oban.
- Bootstrap-heavy, dense rows; error message sits inline above metadata which makes scanning long lists noisy.
- Bulk actions are immediate (no typed confirm, no preview of consequences) — dangerous at six-figure counts.
- No first-class per-queue pause/resume on the Jobs page (managed via Processes/Queues in Solid Queue world); Cadelora needs queue pause prominent.
- Live Poll is page-level, not pane-level; no explicit stale/unknown state.

**Sources**
- https://github.com/bensheldon/good_job
- https://goodjob-demo.herokuapp.com/good_job/jobs
- https://github.com/bensheldon/good_job/blob/main/CHANGELOG.md
- https://island94.org/2024/07/introducing-goodjob-v4
- https://github.com/bensheldon/good_job/discussions/644

---

### 7. Solid Queue (Rails 8) + Mission Control — Jobs — https://github.com/rails/mission_control-jobs

**What the dashboard is**
Rails 8's default DB-backed job backend (PostgreSQL/MySQL, `SKIP LOCKED`, `LISTEN/NOTIFY`) has no UI of its own; the official companion is the **Mission Control — Jobs** engine, mounted in the app. A community engine, `solid_queue_web`, shows what a richer community dashboard looks like. (High)

**Key screens & IA**
- Mission Control — Jobs: **Jobs** (filterable by status/queue/priority; failed jobs with retry/discard), **Queues** (pause/resume), **Processes** (workers/dispatchers/supervisors with heartbeats), **Recurring tasks** (cron schedule, next/last run, **Run now**). (High for recurring/queues/processes; Medium for exact tab labels)
- Community `solid_queue_web` (reference for richer IA): **Dashboard** stat cards for ready, scheduled, running, blocked, failed + queues/recurring/processes; "Done (1h)" and "Done (24h)" throughput cards; "Throughput — Last 12 Hours" bar chart; "Queue Depth — Last 12 Hours" bar chart; auto-refresh 5s. Jobs filterable by status/queue/priority, search by class name, period filter 1h/24h/7d, sortable columns with sort state preserved across filters, Turbo Frame updates so only the table re-renders. Processes show heartbeat health, auto-refresh 10s. (High — community project)
- Recurring tasks: schedule centralized in `config/recurring.yml`; dashboard shows configured tasks + next/last run + Run now. (High)

**Key flows**
- *Retry a failed job:* Jobs → failed → job → Retry; or discard.
- *Pause a queue:* Queues page → pause/resume (pause rows tracked in `solid_queue_pauses`).
- *Run a recurring task now:* Recurring tasks tab → Run now (enqueues immediately without waiting for schedule).
- *Check worker health:* Processes tab → heartbeat age; stale processes flagged.

**Notable UI patterns**
- **"Done (1h)" / "Done (24h)" throughput cards** next to backlog cards — pairs "how much is waiting" with "how much is finishing", which is what an operator actually needs to judge health.
- **Static period filters** (1h / 24h / 7d) instead of a custom date picker for common triage.
- **Sort state preserved across filter/period/tab changes** — small but important for SRE workflows.
- **Turbo Frame partial updates** so live refresh doesn't reset scroll/selection.
- **Heartbeat health status** on processes is explicit ("healthy / stale / dead"), not implied.
- **Run now** on recurring tasks with the schedule untouched.

**Borrow for Cadelora**
- **Throughput cards + backlog cards as a pair** on `/queues` overview and `/status` (e.g., "Completed (1h)" vs "Waiting now", "Dead-lettered (24h)").
- **Period presets** (1h / 24h / 7d / custom) rather than only a date-range picker.
- **"Run now" on `/schedules`** without disturbing the next fire time, with a clear note that the schedule and counters are unchanged (matches Bull Board's design).
- **Heartbeat health as a status column** on `/workers` and `/attempts` (fresh / stale / lost lease).
- **Partial-update live refresh** that preserves sort/filter/scroll state and selection.
- **Recurring task definition as code (schedule file) + console shows state** — Cadelora schedules have versions; the console should show which version is active and what's in the file/API.

**Avoid / gaps**
- If the scheduler process is down, the 2:00 run is **skipped and never caught up** — and dashboards show failed jobs, not the run that never happened. Cadelora's `/schedules` must show **misfire history** explicitly (already a requirement — this is the gap it closes).
- DB-polling means freshness lags; "stale" is invisible unless the UI says so.
- Mission Control is intentionally minimal; no per-tenant fairness, cost, or SLA views.
- `Run now` without confirmation can surprise; pair with a confirm and link to the resulting job.

**Sources**
- https://github.com/rails/mission_control-jobs
- https://github.com/eclectic-coding/solid_queue_web
- https://tech.stmn.co.jp/entry/2025/10/27/124125
- https://nsinenko.com/rails/background-jobs/performance/2025/10/07/solid-queue-rails-practical-guide.html
- https://hyperping.com/blog/how-to-monitor-rails-scheduled-jobs

---

### 8. Celery Flower — https://flower.readthedocs.io

**What the dashboard is**
Web-based monitor/admin for Celery clusters (Python). Tornado app; real-time via Celery events; HTTP API + Prometheus endpoint; auth via Basic, Google, GitHub, GitLab, Okta OAuth. (High)

**Key screens & IA**
- **Dashboard:** task/worker totals, charts.
- **Monitor:** real-time charts — tasks per second, active workers, task completion time. (Medium–High)
- **Broker:** queue names, message counts, queue-length graphs (RabbitMQ needs management API; Redis inferred). (Medium)
- **Tasks:** searchable/filterable task list — UUID, name, state (`PENDING`, `STARTED`, `SUCCESS`, `FAILURE`, `RETRY`, `REVOKED`), args/kwargs, result, runtime, timestamps, traceback. (High)
- **Workers:** online/offline, pool type, concurrency, processed count, active/reserved tasks, load average, registered tasks; per-worker detail. (High)

**Key flows**
- *Inspect a failed task:* Tasks tab → filter state=FAILURE → task row → args, traceback, result.
- *Remote control:* revoke or terminate a task, set time/rate limits, grow/shrink/autoscale pool, change consumed queues, shutdown/restart worker. (High)
- *Config viewer* for app config. (High)

**Notable UI patterns**
- **Worker-centric navigation** (Workers first) — reflects Celery's model where remote control targets workers.
- **State vocabulary** (`PENDING/STARTED/RETRY/REVOKED/FAILURE/SUCCESS`) shown as badges; `revoked` (revoked) state is first-class.
- **Queue-length graphs** per broker queue.
- Optional `purge_offline_workers` to stop dead workers from cluttering the dashboard (Kubernetes churn). (Medium)

**Borrow for Cadelora**
- **`revoked`/cancelled as a visible terminal state** with its own filter — Cadelora's CancelJob flow should show cancelled/revoked jobs distinctly from failed (cancel reason, actor, when).
- **Worker detail page** with pool/concurrency, registered task kinds, active and reserved lists, load — a good template for `/workers/:id` (Cadelora: capabilities, queue grants, in-flight leases, last heartbeat, version).
- **Broker/queue-length graph with consumers listed** — queue detail should answer "who is consuming this?" in the same view.
- **Config viewer** — Cadelora `/queues/:id` info panel (rate limits, DRR weights, quota caps, retry defaults) is the equivalent.

**Avoid / gaps**
- Visually dated; heavy reliance on dense tables and a worker-first mental model. (Medium)
- **Remote control (shutdown/restart/terminate) sits next to monitoring with weak confirmation UX** — dangerous pattern; Cadelora should gate destructive worker/queue actions behind typed confirm + permission + audit.
- Offline workers create noise unless manually purged.
- Celery-only; no cross-system view, no SLA, no cost.
- PENDING is ambiguous in Celery (unknown vs queued) — a good reminder to never overload a state name; Cadelora's *unknown* state must be distinct from *waiting*.

**Sources**
- https://flower.readthedocs.io/en/2.0/man.html
- https://flower.readthedocs.io/en/1.0/features.html
- https://www.pistack.xyz/posts/2026-05-22-self-hosted-task-queue-web-ui-flower-vs-rq-dashboard-vs-arena
- https://appliku.com/post/celery-flower
- https://micropyramid.com/blog/celery-flower-to-monitor-task-queue

---

### 9. RedisInsight — https://redis.io/insight

**What the dashboard is**
Official free Redis GUI (desktop + Docker). The "key-level microscope" for the data layer beneath Redis-backed queues; not a job console, but a source of strong data-inspection patterns. (High)

**Key screens & IA**
- **Browser:** keyspace tree/table, key-pattern filters, key detail panel with formatters (JSON / Hex / ASCII / etc.), TTL, encoding; bulk delete by filter. (High)
- **Workbench:** advanced CLI with schema-aware autocomplete (RedisJSON, RediSearch, TimeSeries), raw mode toggle, visual results, history. (High)
- **Analysis (Database Analysis):** memory usage by data type (donut), memory composition, **recommendations** that update as you interact. (High)
- **Slow Log:** slow commands with configurable threshold. (High)
- **Profiler:** real-time stream of every command sent to Redis (MONITOR-based; load warning). (High)
- **Pub/Sub**, **Streams consumer groups** (pending entries, throughput), cluster topology, connection manager (TLS/ACL/SSH tunnel). (Medium–High)

**Notable UI patterns**
- **Multi-format value viewer with format switcher** (JSON/Hex/ASCII) — essential for arbitrary payloads.
- **Recommendations tied to observed state** ("your memory is X because Y; do Z") with "why it matters + how to fix".
- **Analysis as a first-class nav item**, not buried in settings.
- **Bulk selection from filter results** with a count.
- Explicit warnings that Profiler/MONITOR adds server load. (Medium)

**Borrow for Cadelora**
- **Payload viewer with format tabs** (JSON tree / raw / copy / download) for job args, results, and artifacts — Cadelora's `/artifacts` and job detail data tab.
- **Recommendation cards** on `/queues` and `/billing` ("QuotaGuard is capping tenant X; 412 jobs are held; here's the cap and how to raise it").
- **Explicit load/impact warnings** before heavy operations (e.g., "this will scan N rows" on large batch exports or "live watch reconnects to a 10k batch stream").
- **Filter-then-bulk-delete** with a count for artifact cleanup / retention actions.

**Avoid / gaps**
- Key-level introspection doesn't map to job semantics; no workflow, no audit of who changed what.
- MONITOR/Profiler can hurt production; never put a similar unguarded "live firehose" in Cadelora without sampling and rate limits.
- Desktop-first mental model; no RBAC story for teams.

**Sources**
- https://github.com/redis/RedisInsight
- https://support.redislabs.com/hc/en-us/articles/29058488551826-Monitoring-Performance-with-Redis-Insight
- https://cubeapm.com/faqs/what-are-the-best-redis-monitoring-tools
- https://blog.csdn.net/gitblog_00782/article/details/164750311

---

### 10. RabbitMQ Management UI — https://www.rabbitmq.com/docs/management

**What the dashboard is**
The plugin bundled with RabbitMQ (port 15672). The canonical "broker admin" console: overview, connections, channels, exchanges, queues, admin (users, vhosts, policies, limits, cluster). (High)

**Key screens & IA**
- **Overview:** queued-messages chart (Ready vs Unacked), message-rate chart (Publish, Confirm, Deliver, Ack, etc.), global counts (connections, channels, exchanges, queues, consumers), node health, time-range tabs ("last minute" etc., clickable to change). (High)
- **Connections / Channels:** client connections, user, peer, prefetch, unacked/unconfirmed counts, consumer count; force-close connection. (High)
- **Exchanges:** list + detail; bindings; publish message.
- **Queues:** list with type (classic / quorum / stream), features (durable, TTL, auto-expire, max-length, max-length-bytes), state, **Ready / Unacked / Total** counts and rates; filter + pagination (page size); create queue. (High)
- **Queue detail:** messages/rates charts for that queue; **Consumers** (consumers + channels); **Bindings**; **Publish message**; **Get messages**; **Move messages**; **Purge**; **Delete**. (High)
- **Admin:** Users, Virtual Hosts, Policies, Limits, Cluster. (High)

**Key flows**
- *Inspect a backlog:* Overview → queued messages chart → Queues tab → sort by Ready → queue detail → Consumers/Bindings.
- *Get messages:* consumes N messages with optional requeue — **changes order and redelivery flags**; no search, handful at a time. (High)
- *Purge:* deletes every ready message; **no undo**; unacked messages stay until acked or disconnected. (High)
- *Move messages:* to another queue (redrive primitive) — one-shot form. (High)

**Notable UI patterns**
- **Ready / Unacked / Total three-way split** — the most useful queue-health decomposition in the category (what's waiting vs what's stuck in-flight).
- **Features column as compact chips** (durable, TTL, max-length…) — configuration summarized at list level.
- **"Move messages"** as the original redrive UX: source → destination → count → confirm.
- **Per-queue charts reuse the overview chart component** — consistent mental model.
- **Time-range selector on every chart**, info "?" tooltips explaining each series. (Medium–High)
- **Pagination with configurable page size** for thousands of queues. (Medium)

**Borrow for Cadelora**
- **The three-way queue decomposition** becomes Cadelora's: *Ready (admitted, waiting for a worker)* / *Leased (in-flight, with fence token)* / *Delayed (retry backoff)* / *Dead-lettered* — show all four on queue cards and tabs, never a single "pending" number.
- **Features chips on queue rows** (paused, DRR weight, QuotaGuard cap, retention) — glanceable config without opening the panel.
- **Move messages / Move jobs** is the right shape for redrive: pick destination queue, choose count or "all matching filter", preview, confirm.
- **Per-queue chart component identical to the overview chart** for consistency.
- **"?" help tooltips next to every metric series** — cheap, and directly serves the self-serve developer audience.

**Avoid / gaps**
- **"Get messages" is destructive-ish**: it consumes and requeues, changing order/redelivery. No safe browse, no search/filter, no selective replay. Cadelora's dead-letter viewer must be read-only by default, never consume.
- **Purge has no undo and no typed confirm** — Cadelora should require typed confirmation for purge/erase and offer export-before-purge (never paywalled).
- Slow and cluttered at thousands of queues; no bulk actions; no saved views; one broker at a time. (Medium)
- No job-level semantics (attempts, errors, retry policy) — only message counts.

**Sources**
- https://www.cloudamqp.com/blog/part3-rabbitmq-for-beginners-the-management-interface/
- https://rabbitgui.com/blog/rabbitmq-management-ui
- https://rabbitgui.com/compare/rabbitgui-vs-rabbitmq-management-ui
- https://www.compilenrun.com/docs/middleware/rabbitmq/rabbitmq-fundamentals/rabbitmq-management-ui
- https://dev.to/viktorbaumann/dead-letters-in-the-rabbitmq-management-ui-what-it-can-do-and-where-it-bites-2okn

---

### 11. Conduktor Console — https://conduktor.io / https://docs.conduktor.io/platform

**What the dashboard is**
Enterprise Kafka control plane ("management plane" = Console; Gateway/Schema Registry proxies = data plane). The governance-heavy end of the console spectrum: RBAC, masking, audit, policies, approvals, self-service. (High)

**Key screens & IA**
- Topics (create, browse, produce, consume), Consumer groups (lag & health), Schema Registry, Kafka Connect, Monitoring (brokers, partitions, lag), Alerts, RBAC, Data masking, Audit logs, Self-service / ownership, Policies, Gateway (encryption, masking on the wire), CLI/MCP/Terraform/GitOps. (High)
- Multi-cluster ("hundreds of clusters") across Confluent, MSK, Redpanda, Aiven, self-managed. (High)

**Key flows**
- *Browse/filter/replay messages* with auto-decode (Avro/Protobuf/JSON Schema); time-travel-style debugging. (Medium–High)
- *Track hot topics, fan-out, dead streams, consumer lag*; alerts to Slack, PagerDuty, Prometheus, webhooks. (Medium)
- *Guardrails:* CEL-based resource policies (naming, partitions, retention), topic-creation guardrails, **request/approve workflows with automatic validation**, cost attribution by team/application. (Medium–High)
- *RBAC:* "pick the operations per resource (topics, consumer groups, subjects, connectors, clusters, Console features) scoped by exact name, prefix or wildcard, on one cluster or all; assigned to users or IdP-mapped groups." (High)
- *Data masking:* mask PII/PHI for users without data-access rights **while still letting them debug**. (High)

**Notable UI patterns**
- **Masking instead of blocking**: users without data rights still see structure and can troubleshoot; sensitive fields are masked at display time. (High) — a direct model for Cadelora's payload privacy + break-glass read-only.
- **Operation × resource × scope RBAC** with prefixes/wildcards and IdP-group mapping. (High)
- **Audit trail as a product surface** ("full record of all actions"). (High)
- **Approval workflows** for risky changes; guardrails expressed as code (CEL policies). (Medium–High)
- **Cost attribution by team** in the same console as operations. (Medium)
- **One UI, many clusters** with consistent chrome. (High)

**Borrow for Cadelora**
- **The RBAC model** (action × resource × name/prefix scope, mapped to IdP groups) is exactly how `/settings/sso` and worker grants should be modeled: resources = queues, jobs, dead letters, schedules, workers, audit, billing; actions = view, retry, cancel, pause, redrive, grant, export, reveal-payload.
- **"Mask, don't block"** for break-glass read-only: a read-only operator still sees job structure, attempt timeline, and error class; payload fields and secrets are masked with a "why you can't see this" explanation.
- **Audit everything** and make `/settings/audit` filterable by actor, action, resource, result (including denied attempts).
- **Guardrail/validation before mutation**: e.g., a redrive that would exceed QuotaGuard cap shows a pre-flight validation, not a post-hoc error.
- **Cost visibility in the ops console** — Cadelora's worker-minute meter and QuotaGuard state belong beside queue health, not only in `/billing`.

**Avoid / gaps**
- Enterprise pricing and heavy setup (one container + PostgreSQL, Gateway proxies) — not a self-serve developer's first console.
- Breadth can overwhelm: dozens of nav items across Kafka ecosystem modules. Cadelora has 5 core job screens and should not sprawl.
- Masking at the proxy vs console display distinction can confuse; be explicit about where masking applies.
- Marketing claims about guardrails/approvals are hard to verify from docs; treat as directional.

**Sources**
- https://docs.conduktor.io/platform
- https://www.conduktor.io/architecture
- https://www.conduktor.io/kafka-ui.md
- https://conduktor.io/partners/confluent
- https://conduktor.io

---

### 12. Kafbat UI (formerly Kowl) — https://github.com/kafbat/kafka-ui

**What the dashboard is**
Open-source, community-maintained Kafka UI (the fork/continuation of Provectus's "UI for Apache Kafka" maintained by the same core community). Positioned as "a simple CLI replacement" — broad, fast, low-ceremony. (High)

**Key screens & IA**
- Multi-cluster switcher; **Brokers** (controller, KRaft active node, partition assignments), **Topics** (create/config/delete, partition count, replication, size), **Messages** (browse/produce, live view, CEL filter expressions with syntax highlighting/validation, JSON/plain/Avro/Protobuf/MessagePack serde, CSV export), **Consumer Groups** (state filter, per-partition lag, reset offsets to earliest/latest/timestamp, delete, **live lag updates** since 1.5.0), **Schema Registry**, **Kafka Connect**, **ACLs** (per topic), **ksqlDB**. (High)
- RBAC over resources: SCHEMA, CONSUMER, TOPIC, KSQL, AUDIT, CONNECT, ACL with per-resource actions (VIEW, EDIT, CREATE, DELETE, RESET_OFFSETS, EXECUTE, MODIFY_GLOBAL_COMPATIBILITY…). (High)
- Auth: OAuth, Google, GitHub, Cognito, LDAP/AD; server-side field masking by regex. (High)

**Key flows**
- *Inspect lag:* Consumer Groups → filter by state → group → per-partition current offset / log-end offset / lag → reset offsets (only inactive groups).
- *Filter messages:* Messages tab → CEL expression filter with validation → live view toggle.
- *RBAC:* roles bundle resource/action grants; assigned to users/groups. (High)

**Notable UI patterns**
- **Filter-expression language with live validation + syntax highlighting** for message search. (High)
- **Explicit "Live" toggle** on message viewing rather than always-on. (High)
- **Resource × action permission matrix** presented as a table (view/edit/create/delete/reset offsets per resource) — easy to audit visually. (High)
- **CSV export** on list views (topics) with selectable fields. (High)
- **Per-partition lag breakdown**, not just aggregate lag. (High)
- **Server-side masking by regex** with explicit config. (High)
- **Swagger UI over its own API** — console's own API is documented in-product. (High)

**Borrow for Cadelora**
- **Resource × action grant matrix** as the literal UI for `/workers` grants and `/settings/sso` role mapping: rows = queues/tenants/schedules/workers; columns = view, retry, cancel, pause, redrive, grant, export. Checkbox matrix with "scope: exact / prefix" is scannable and auditable.
- **Live toggle** for `/jobs` SSE watch and batch progress (default off for large lists? or default on with clear state).
- **Structured filter expressions with validation** — Cadelora's advanced search on `/jobs` and `/attempts` (e.g., `state:failed AND queue:billing AND attempt>3`) should validate inline before running.
- **Export on every list** (CSV/JSON) and keep it never-paywalled.
- **Document the console's own API in-product** (`/api/docs`) — supports the self-serve developer audience and automation.

**Avoid / gaps**
- Breadth over depth: lots of Kafka-specific modules; onboarding requires knowing Kafka vocabulary.
- No approval workflows, time-bound access, or expiring grants. (Medium — per Factor House comparison)
- RBAC is configuration-heavy; UI for it is functional rather than guided.
- No SLA/status or cost views.

**Sources**
- https://github.com/kafbat/kafka-ui
- https://factorhouse.io/articles/kafbat-ui
- https://factorhouse.io/resources/kafka/comparisons/cmak-vs-kafbat-ui
- https://deepwiki.com/kafbat/kafka-ui/4.3-security-and-authentication
- https://newreleases.io/project/github/kafbat/kafka-ui/release/v1.5.0

---

### 13. AKHQ — https://akhq.io

**What the dashboard is**
Open-source Kafka GUI (formerly KafkaHQ): topics, topic data with live tail, consumer groups with lag, Schema Registry, Kafka Connect, ksqlDB, ACLs, multi-cluster, RBAC with LDAP/OIDC. (High)

**Key screens & IA**
- Multi-cluster navigation: **Topics** (list with counts/size/partitions), **Topic detail tabs** — Data, Config, Partitions, ACLs, Consumer groups, Node leader/assignments; **Consumer Groups** (state, coordinator, members, topics, lag); **Schema Registry**; **Kafka Connect**; **ksqlDB**; **ACLs**; **Nodes**. (High)
- RBAC groups over resources `TOPIC`, `TOPIC_DATA`, `SCHEMA`, `CONSUMER_GROUP`, `NODE`, `ACL` with actions; example groups `read-only`, `schema-write`. (High)

**Key flows**
- *Browse data:* topic → Data tab → columns offset, key, timestamp, headers, value (auto-deserialized Avro/JSON/Protobuf) → search/filter → **Live Tail** toggle.
- *Manage topic:* create, configure, delete; partitions view; ACLs view; group assignments.
- *Inspect lag:* Consumer Groups list → group → lag per partition.

**Notable UI patterns**
- **Live Tail** as an explicit, named feature with a toggle — users know when data is streaming vs snapshot.
- **Headers/timestamp/offset/key/value as separate columns** in the message table — a good template for job event rows (event type, timestamp, actor, fence token, payload).
- **Topic tabs grouped by concern** (Data / Config / Partitions / ACLs / Groups / Nodes) — maps cleanly to Cadelora queue detail tabs.
- **Example role presets** (`read-only`, `schema-write`) as starting templates for RBAC. (High)
- Multi-cluster as a top-level concept with consistent per-cluster chrome.

**Borrow for Cadelora**
- **Named "Live tail" toggle with explicit on/off** for `/jobs` and batch progress — pair with a "paused because tab hidden" state.
- **Column model for event/attempt rows**: timestamp, event/state, actor/worker, fence token, attempt #, duration, error class.
- **Tab structure for `/queues/:id`**: Overview / Jobs / Attempts / Dead letters / Schedule / Workers / Settings(DRR, quota, retention) — grouped by concern, each tab deep-linkable.
- **Preset roles** (Viewer, Operator, Redriver, Admin) plus custom matrix — seed RBAC with sane presets.

**Avoid / gaps**
- Dense data tables with no saved views; large clusters need pagination tuning.
- Destructive actions (delete topic/group, reset offsets) sit in normal toolbar flow with modest confirmation. (Medium)
- No cost, SLA, or job-level semantics; Kafka concepts everywhere.
- RBAC is YAML-configured, not editable in-console.

**Sources**
- https://akhq.io
- https://github.com/hocinehacherouf/kafkahq
- https://www.cloudimg.co.uk/guides/akhq-aws
- https://medium.com/@naveenmittal.2015/building-kafka-confidence-how-akhq-turned-my-fear-into-a-dashboard-1410e388877a
- https://factorhouse.io/resources/kafka/comparisons/akhq-vs-cmak

---

### 14. UI for Apache Kafka (Provectus) — https://github.com/provectus/kafka-ui

**What the dashboard is**
Free, open-source, React + Spring Boot web UI for Kafka (the original project; development continues as Kafbat UI). Multi-cluster, metrics dashboard, topics, consumer groups, messages, schema registry, connect, ksql, RBAC, data masking. (High)

**Key screens & IA**
- Cluster → **Brokers**, **Topics** (list filterable/sortable, hide internal topics, pagination; create/update/delete/clone/recreate; increase partitions, change replication factor), **Consumers** (per-partition offsets, combined + per-partition lag, reset offsets to earliest/latest/timestamp, commit offsets, delete group), **Messages** (seek to offset/timestamp, filters + Smart Filters with validation and highlighting, produce with key/value/headers/serde), **Schema Registry**, **Kafka Connect**, **ksqlDB**. (High)
- Cross-links: connector ↔ topic ↔ consumer (jump back and forth). (High)
- RBAC + data masking (REMOVE / replace-style rules on JSON fields). (High)

**Key flows**
- *Triage a topic:* Topics → topic page with tabs Overview / Messages / Consumers / Settings / Statistics (after topic analysis). (High)
- *Filter messages:* choose seek offset/timestamp → Smart Filter expression → validated with syntax highlighting → results table.
- *Reset a consumer group:* Consumers → group → reset offsets (earliest/latest/timestamp) with confirmation.

**Notable UI patterns**
- **Bidirectional cross-links between related resources** (connector → topic → consumer) — Cadelora should cross-link job ↔ queue ↔ schedule ↔ batch ↔ worker ↔ attempt everywhere.
- **"Clone" and "Recreate" topic actions** — duplication as a first-class action (for Cadelora: clone a schedule or retry policy into a new version).
- **Topic Statistics/analysis** tab separate from raw messages.
- **Smart Filters** with inline validation and highlighting, supporting JSON/Avro/etc.
- **Data masking rules shown as configuration** with explicit remove/replace semantics. (High)
- **Clone/recreate/increase-partitions** are guided multi-step forms with preview. (Medium)

**Borrow for Cadelora**
- **Cross-linking everywhere** is the single biggest IA win: from an attempt → job → queue → worker → batch → schedule; from a dead letter → original job → attempts → audit entry. Use consistent "entity chip" components.
- **Guided mutation forms with preview** (e.g., redrive preview, quota cap change preview, schedule DST preview).
- **Analysis tab** on queue detail: throughput, wait-time distribution, failure rate by kind, DRR deficit history, cost per tenant.
- **Masking rules made visible** (in `/settings/privacy`) so users understand what is redacted and why.

**Avoid / gaps**
- Original repo has ceded momentum to Kafbat UI; feature set is broad but Kafka-only.
- Many forms are long and modal-heavy; error messages can be low-level Kafka errors surfaced raw.
- No job/retry semantics, no dead-letter workflow beyond offset reset.
- RBAC is role-file-based; not editable in the console.

**Sources**
- https://github.com/provectus/kafka-ui
- https://docs.kafka-ui.provectus.io/
- https://deepwiki.com/provectus/kafka-ui/4-feature-documentation
- https://www.instaclustr.com/blog/how-to-use-ui-for-apache-kafka-with-instaclustr-for-apache-kafka-part-2
- https://factorhouse.io/articles/kafka-ui/

---

### 15. Redpanda Console — https://github.com/redpanda-data/console

**What the dashboard is**
Developer-friendly Kafka/Redpanda UI: message viewer with JavaScript filter functions and time-travel debugging, consumer group offset editing, topic overview with embedded docs, Kafka Connect management, schema registry, ACLs, masking. Single binary, community + enterprise editions. (High)

**Key screens & IA**
- Cluster overview (brokers, ACLs, space usage, rack IDs), **Topics** (config, space, consumers, partitions: low/high watermarks, message count; embedded topic documentation from a git repo), **Topic detail** tabs: Messages, Consumers, Partitions, Configs, ACLs (per cnblogs screenshots), **Consumer Groups** (state, members, per-partition LEO/offset/lag; edit offsets by group/topic/partition — only for inactive groups; delete), **Schema Registry**, **Kafka Connect** (multiple clusters; patch configs, restart tasks, view state), **Transforms**, **ACLs / SASL-SCRAM users**. (High)

**Key flows**
- *Time-travel debug a message:* Messages → ad-hoc query (start/end offset or timestamp) → JS filter function → inspect decoded payload in JSON/Avro/Protobuf/CBOR/XML/MessagePack/Text/Binary hex (auto-detected). (High)
- *Reset a consumer group:* open group → set offsets to earliest/latest/timestamp (disabled for active groups). (High)
- *Restart a connector task:* Connect → connector → patch config / restart task.

**Notable UI patterns**
- **Filter with JavaScript functions** for arbitrary payload logic — powerful escape hatch beyond field filters (Kafbat uses CEL; Redpanda uses JS). Cadelora's advanced job filter could accept a small expression language with validation.
- **Auto-detected encoding + hex fallback view** for opaque payloads.
- **"Edit offsets" disabled for active groups with explanation** — state-dependent action disabling done right.
- **Soft-delete with explicit scope** (delete records before timestamp / partition / topic) with a warning that data may remain on disk. (Medium)
- **Embedded docs from git** next to the resource — Cadelora could surface schedule/queue descriptions from the app repo/API.
- **Dark, polished, single-pane-of-glass layout** (Medium, from screenshots/blogs).

**Borrow for Cadelora**
- **State-dependent action disabling with a reason** ("can't cancel: job already terminal"; "can't redrive: 2 selected jobs changed since you loaded this list — reload") — exactly the 409 conflict UX Cadelora needs.
- **Hex/raw fallback viewer** alongside JSON for artifact/payload inspection.
- **Time-range queries by timestamp or ID cursor** on job and attempt lists ("jump to job ID", "from 14:02").
- **Soft-delete semantics explained in the UI** for artifact/job purge: "marks for deletion; storage reclaimed asynchronously."
- **Embedded resource docs** (from schedule definitions) in `/schedules` and `/queues`.

**Avoid / gaps**
- Kafka-specific vocabulary; no job retry/dead-letter/attempt concepts.
- Destructive offset editing is a power tool; explanations exist but confirmation is modest. (Medium)
- Some of the richest features skew toward Redpanda/enterprise; plain Kafka support can be thinner.

**Sources**
- https://github.com/redpanda-data/console
- https://www.redpanda.com/redpanda-console-kafka-ui
- https://www.cnblogs.com/cyanty/p/18653619
- https://faun.dev/toolbox/conduktor-vs-redpanda-console

---

### 16. CloudAMQP Console — https://www.cloudamqp.com/docs/cloudamqp-intro

**What the dashboard is**
Managed RabbitMQ/LavinMQ control panel: instance lifecycle + monitoring + alarms + diagnostics, wrapping the RabbitMQ Management UI. The best "SaaS ops console" reference in this set for Cadelora's operator/SRE audience and `/status` page. (High)

**Key screens & IA**
- **Instance list** → **Overview** (connection details, hostname, credentials, AMQP URL).
- **RabbitMQ/LavinMQ:** Versions, Configuration (heartbeat, connection limits, memory watermark), Definitions (export/import exchanges/queues/bindings), Plugins (single-click toggle), Cluster (nodes, health).
- **Monitoring:** **Alarms**, **Diagnostics**, **Metrics**, **Logs**.
- **Metrics:** CPU (I/O wait, user, system, steal — each explained), Memory (used/available/swap), Disk, Network; Connections, Channels, Consumers, Queues, Messages (ready + unacked), Connection/Channel/Queue churn rates; Message rates (ack, publisher confirm, deliver manual/auto, disk read/write, drop, get, publish, redelivered, return). Time intervals 6h–14d; min/mean/max aggregation; chart size toggle. (High)
- **Alarms:** per-metric alarm with value threshold, **time threshold in 30-second increments**, reminder interval, recipients; queue/vhost **regex targeting**; message-type selection (Total, Unacked, Ready, Ack rate, Deliver rate, …); channels email, webhook, Slack, PagerDuty, Teams, VictorOps, Signl4, OpsGenie; status column shows whether issues reached recipients. Default alarms: memory >80% for 10 min, CPU >90% for 10 min, disk <5 GiB for 10 min. (High)
- **Diagnostics:** 24 automatic checks (version, unrouted messages, connection leaks, outdated clients…), each failed check explains **why it matters and how to fix it**. (High)

**Notable UI patterns**
- **Alarm builder with regex scope + "for N seconds" + reminder cadence** — precise and understandable. (High)
- **Diagnostics checklist** ("24 checks, each with why it matters + how to fix") — a strong pattern for Cadelora's `/status` and `/queues` health panel.
- **Every metric explained inline** (e.g., I/O wait means X, if high do Y). (High)
- **Aggregation choice (min/mean/max)** on charts and long time ranges. (High)
- **Export/import definitions** (JSON) for whole-config backup — a good "export" affordance that should be never-paywalled.
- **Console vs RabbitMQ UI separation:** management plane (console) vs data plane (RabbitMQ UI) — clear division of responsibilities.

**Borrow for Cadelora**
- **The `/status` page shape:** overall health banner → component checks with "why it matters + how to fix" → SLA/uptime tiles → incident history → subscribe/alert links. CloudAMQP Diagnostics is the closest ancestor.
- **Alarm configuration UX** for Cadelora notifications: metric, comparator, threshold, **for-duration**, scope (queue regex / tenant / all), reminder cadence, channel. Reuse in `/queues` and `/settings`.
- **Min/mean/max aggregation toggle + 6h–14d presets** on throughput and worker-minute charts.
- **Definitions export/import** — Cadelora should offer export of queue configs, schedules, and audit logs regardless of plan.
- **Inline metric explainers** ("Queue latency = age of oldest waiting job; rising latency with flat depth means workers are the bottleneck").
- **"Did the notification actually reach someone?" status column** on alert rules — honest delivery state.

**Avoid / gaps**
- Two UIs (CloudAMQP console + RabbitMQ Management UI) mean two mental models and duplicate surfaces; Cadelora should keep one console with role-based views.
- Alarm config is form-heavy with many fields and no preview of which queues match the regex. (Medium)
- Some metrics/alarms are dedicated-instance only; be explicit about availability.
- No job-level inspection at all.

**Sources**
- https://www.cloudamqp.com/docs/cloudamqp-intro
- https://www.cloudamqp.com/docs/cloudamqp-metrics
- https://www.cloudamqp.com/docs/cloudamqp-alarms
- https://www.cloudamqp.com/rabbitmq-monitoring/
- https://www.cloudamqp.com/docs/cloudamqp-diagnostics

---

### 17. Memphis (memphis.dev) — https://memphis.dev / https://docs.memphis.dev

**What the dashboard is**
Native GUI embedded in the Memphis broker (a simpler-than-Kafka streaming platform built on NATS JetStream). **Discontinued:** the docs state Memphis is no longer officially supported by Superstream and was released to the public — but its dead-letter and station UX are still the best small reference for Cadelora's `/dead-letters`. (High)

**Key screens & IA**
- **Stations** (≈ queues/topics): overview with message rates, consumer lag, message browsing/inspection, retention policy, replicas, partitions, storage tier.
- **Station detail tabs** including **Dead-letter** — tab name shows a **red warning notification icon** when the DLQ has messages; DLQ is split into **reason subtabs** (e.g., "Schema violation"). (High)
- **Poison message detection** flagged in the UI. (Medium–High)
- **Schemaverse** (schema attach), users & permissions, system health overview, notifications, cluster config/resources. (High)

**Key flows**
- *Inspect DLQ:* station → Dead-letter tab (red badge) → reason subtab → message list → view failure reason → **Resend to original station** or **Drop**. (High)
- *Attach schema:* Schemaverse → Attach to Station → pick stations → Attach Selected → failed messages appear in Dead-letter → Schema violation subtab. (High)
- *Poison message:* repeated consumer-crash messages are flagged and can be auto-routed to DLQ. (Medium–High)

**Notable UI patterns**
- **DLQ as a first-class tab on the source station/queue**, not a separate global page only. (High)
- **Red count/alert badge on the DLQ tab** so a silent DLQ failure becomes visible. (High)
- **Reason-based subtabs inside the DLQ** ("Schema violation", custom exceptions, unacked, etc.). (High)
- **Two DLQ actions only: Resend to original station, Drop** — crystal-clear verbs. (High)
- **Poison-message flag** as a distinct badge from "failed". (Medium–High)
- "Data-level observability" as a stated design goal — message-level inspection next to metrics. (High)

**Borrow for Cadelora**
- **Dead-letter reasons as filter tabs** on `/dead-letters`: exhausted-retries, cancelled, schema/validation, lease-expired, quota-rejected, worker-error — with counts; each is a one-click filter and shows as a subtab in queue detail too.
- **A persistent DLQ badge with count** in the sidebar and on `/queues` rows when dead letters exist — makes the silent failure visible.
- **Verb discipline on DLQ actions**: "Redrive to <queue>" and "Delete permanently" (never generic "Retry"/"Remove"); Cadelora's typed-confirm redrive adds a preview step.
- **Poison-job flag** — a job that has failed across N distinct workers/leases (not just N attempts) should be flagged distinctly; useful for Cadelora's attempt/fence timeline.
- **Show the DLQ inside the queue detail page** as a tab, filtered to that queue, in addition to the global `/dead-letters` view.

**Avoid / gaps**
- Product is discontinued and docs warn it is unsupported — don't copy architecture, only UX ideas.
- Very broker-specific concepts (stations, Schemaverse).
- DLQ resend appears to be one-click without typed confirmation or a dry-run preview. (Medium)
- Not a model for RBAC/audit depth or SLA/status pages.

**Sources**
- https://docs.memphis.dev/
- https://docs.memphis.dev/memphis/memphis-broker/concepts/station
- https://github.com/superstreamlabs/memphis
- https://cloudstreet-dev.github.io/Event-Driven-Architecture/ch21-memphis.html
- https://community.ops.io/memphis_dev/part-4-validating-cdc-messages-with-schemaverse-3mcd

---

## Cross-dashboard patterns (queues, job states, retries, dead letters, schedules, workers, metrics)

### A. Navigation & IA
1. **Two-level IA is universal:** sidebar/cluster switcher → resource list → resource detail with **tabs by concern** (Bull Board/Taskforce: Metrics, Jobs, Groups, Schedulers, Workers, Flows; AKHQ: Data, Config, Partitions, ACLs, Groups, Nodes; Oban: stats + history + edit). Cadelora should adopt tabs on `/queues/:id` and `/jobs/:jobId`, each deep-linkable.
2. **Global cross-resource pages exist for the things operators act on in bulk:** Schedulers (Bull Board, Taskforce), Retries/Dead (Sidekiq), Dead-letter panel (River Pro), Recurring tasks (Mission Control). Cadelora's `/dead-letters`, `/schedules`, `/attempts` are the right top-level pages — and the queue detail should embed filtered versions of each.
3. **Search is a first-class, keyboard-reachable control** (Bull Board ⌘K; Oban composable filters with autocomplete; GoodJob search + filters with counts; Kafbat/AKHQ filter expressions). Cadelora needs a global ⌘K (jump to job ID, queue, schedule, worker) plus per-list structured filters.
4. **Filter state belongs in the URL** (Bull Board `?status=`; Taskforce flow ID in URL). Copy-pasteable incident links are a recurring expectation; Cadelora should encode state/queue/tenant/filter/live-paused in the URL.
5. **Multi-tenant/multi-cluster switching is a top-level control** in every infrastructure console (Kafbat, AKHQ, Conduktor, CloudAMQP instance list). Cadelora's tenant/queue scope selector should be equally persistent and visible in breadcrumbs — and must never let a user confuse tenant A's data with tenant B's.

### B. Queue health & status presentation
6. **Decompose queue depth, never show one number:** RabbitMQ's *Ready / Unacked / Total*; SolidQueueWeb's *ready, scheduled, running, blocked, failed*; Taskforce job counts by state. Cadelora's canonical decomposition: **Ready · Leased (in-flight) · Delayed (retry backoff) · Dead-lettered · Completed (period)** plus **DRR deficit** and **QuotaGuard-held**.
7. **Conditional warnings beat permanent badges** (Bull Board: no-workers badge only when no workers *and* not paused; job pills only when notable). Rule: a badge must mean "act on this"; otherwise it's noise.
8. **Queue modifiers as compact chips/icons:** paused, rate-limited, global limit (Oban), durable/TTL/max-length (RabbitMQ), paused/partial/terminating (Oban). Cadelora: paused/draining, DRR weight, QuotaGuard cap, retention, version.
9. **Pair throughput with backlog** ("Done (1h)" + "Waiting now", queue depth + publish/deliver rates). Backlog without completion rate can't be judged.
10. **Pause/resume is a top-of-queue control, not buried in settings** (Taskforce queue bar, Oban header, River queue list, Mission Control Queues). Copy should state scope ("stops new leases; in-flight jobs finish") and persistence ("survives restarts; workers pick it up via NOTIFY").
11. **Queue info/config panel with inline edit pencils** (Bull Board) and **"operational change vs configuration" honesty** (Bull Board scheduler caveat). Cadelora: pause/resume and cancel are operational; concurrency/weights/caps/retention are versioned config and need optimistic-concurrency (409) handling.

### C. Job states, tables, and detail
12. **State vocabularies converge on:** scheduled/delayed → available/queued/waiting → running/busy/active/leased → retrying → succeeded/completed → failed/discarded/dead → cancelled/revoked. Cadelora should publish one canonical state model and use the same tokens everywhere (API, filters, badges, docs).
13. **State tabs carry counts** (GoodJob, Bull Board, Taskforce) and are the primary filter; secondary filters are queue, worker/kind, tags/labels, time.
14. **Job rows are compact summaries with expand-on-demand** (Taskforce expandable rows; GoodJob Inspect disclosure; River timeline detail). Inline error class+message on failed rows is high-value (GoodJob).
15. **Job detail = timeline + tabs + copyable errors** (Bull Board timeline + Error tab; River wait/run timeline; Taskforce options/data/result/logs/stack). Cadelora's attempt/fence timeline should be the spine of `/jobs/:jobId`, with tabs for Data, Options, Logs, Attempts, Events, Artifacts.
16. **Time is shown both absolutely and relatively** (GoodJob "in 11 minutes", "less than a minute ago"; Bull Board reschedule prefill). Use `<time>` with full ISO tooltip, Intl-formatted, timezone-aware.
17. **JSON payload viewing patterns:** collapsible JSON tree with configurable default depth (Bull Board settings), copy button, line-break-preserving logs (River), multi-format fallback (RedisInsight JSON/Hex/ASCII; Redpanda hex view), and display-time redaction (GoodJob `[FILTERED]`, Conduktor masking, Kafbat regex masking).
18. **Notable state pills:** `stalled N`, `N started`, `will fail`, `dedup <id>`, `priority N` (Bull Board) — Cadelora equivalents: `fenced ×N`, `lease expired`, `will fail`, `dedup`, `quota-held`, `poison`.

### D. Retry / cancel / redrive / destructive actions
19. **Action availability is state-dependent** (Taskforce: Retry only Failed, Promote only Delayed; Redpanda: edit offsets only for inactive groups). Disabled actions need a reason tooltip; Cadelora should also handle the 409 case ("state changed since load — reload").
20. **Bulk scope must be explicit** ("selected" vs "all matching current filter", GoodJob's "Apply to all 105311 jobs", Oban's "or all jobs matching the current filters"). Show the count in the button.
21. **Confirmation strength should scale with blast radius:** one-click for single retry (Sidekiq, Taskforce), confirmation dialog for scheduler "Run now" (Bull Board), typed confirmation for redrive/purge/erase (Cadelora requirement; RabbitMQ Purge has none — a cautionary gap).
22. **Preview before mutation** is rare in this set (a gap Cadelora can own): redrive preview (destination, count, attempts reset, rate limit, quota impact), quota cap change proration preview, schedule DST preview.
23. **The two DLQ verbs are "redrive/resend to queue" and "delete permanently"** (Memphis "Resend to original station" / "Drop"; RabbitMQ "Move messages"). Avoid generic "Retry" for dead letters.
24. **Conflict handling should be actionable and in-place** (River: retry conflicting with an active unique job keeps the page and explains). Cadelora's 409s (stale version, stale fencing token, changed selection) should render inline with "reload and re-apply" — never a toast-only failure.
25. **Every mutation needs a result receipt**: partial success (N succeeded, M skipped, K conflicted), with a link to the audit entry. None of the open-source UIs do this well; Cadelora's partial state should cover it.

### E. Schedules
26. **Schedulers are shown globally and per-queue** (Bull Board Schedulers page + queue link; Taskforce Schedulers tab; Mission Control Recurring tasks). Columns: name, cron/interval, timezone, next run, last run, run count, status.
27. **"Run now" must not move the schedule or counter** (Bull Board) — and should confirm and link to the resulting job.
28. **The "schedule defined in code/config" caveat is essential** (Bull Board: app re-registers on deploy; Solid Queue: `recurring.yml`). Cadelora has versions: show active version, effective next run, and whether the schedule source is code/API/console.
29. **The gap everyone shares: missed runs are invisible.** Solid Queue skips missed cron runs if the scheduler is down; GoodJob skips unless graceful-restart window is configured; dashboards show failed jobs, not never-enqueued ones. Cadelora's **misfire history** on `/schedules` is a genuine differentiator — make it a first-class tab with reason and recovery action.

### F. Workers / processes / consumers
30. **Worker/process inventory with heartbeat health** (Mission Control Processes, SolidQueueWeb heartbeat health, Flower Workers with pool/concurrency/active/reserved/registered tasks, Oban nodes, Bull Board connected workers via CLIENT LIST). Columns to copy: name/ID, address/host, queues consumed, concurrency, in-flight count, last heartbeat age, version/registered task kinds, status.
31. **Distinguish "no workers" from "paused" and "unknown"** (Bull Board: badge suppressed when paused; suppressed when CLIENT LIST blocked). Cadelora: `no workers` vs `queue paused` vs `heartbeat stale` vs `metrics unavailable (unknown)`.
32. **Grants/permissions as a resource × action matrix** (Kafbat RBAC table; Conduktor operation × resource × scope; AKHQ example role presets; Taskforce 12 queue permissions + Guest/Operator/Regular/Manager/Admin). Cadelora's `/workers` grants and `/settings/sso` role mapping should share one matrix component.
33. **Offline/stale workers must be collapsible or auto-hidden** (Flower `purge_offline_workers`) or they drown the live fleet in Kubernetes churn — Cadelora should group stale workers and sort live ones first.

### G. Metrics, health, and status
34. **Common metric set:** queue depth by state, throughput (completed/failed per interval), wait latency (oldest waiting job age), run duration (avg/p95), failure rate, retry rate, worker count/heartbeats, broker/database resource health. Sidekiq's rule — *latency, not just size* — should be on Cadelora's queue cards.
35. **Time-range presets with aggregation choice** (CloudAMQP 6h–14d, min/mean/max; Sidekiq 24/48/72h; SolidQueueWeb 1h/24h/7d; Bull Board chart ranges "last minute…"). Include deploy/version annotations on charts (Sidekiq).
36. **Chart tables double as legends** (Sidekiq Metrics checkboxes; top-N charted, click to drill).
37. **Metric explainers and "?" help** next to every series (RabbitMQ, CloudAMQP, Sidekiq info-circle).
38. **Health/diagnostics as a checklist with "why it matters + how to fix"** (CloudAMQP Diagnostics 24 checks; RedisInsight recommendations) — the model for Cadelora `/status` and queue health panels.
39. **Alert-rule builders** with threshold + for-duration + scope + reminder + channel + delivery status (CloudAMQP; Taskforce alerts to email/Slack/PagerDuty; Conduktor alerts). Cadelora's QuotaGuard and queue alerts should use this shape.

### H. Live data, freshness, and states
40. **Live-ness is handled inconsistently across the category** — Sidekiq/GoodJob: poll with checkbox; Bull Board: polling interval setting; Oban/River: push (LiveView / live updates) with **pause on blur**, **pause on reconnect/focus**, **per-pane toggles**, and **DLQ pane starting paused**. Cadelora's SSE watch should combine: explicit Live/Paused/Reconnecting/Stale indicator, last-updated timestamp, pause on hidden tab, no surprise refetch on focus when paused, and per-pane pause (especially `/dead-letters` and batch selection).
41. **"Stale" and "unknown" are almost never explicit in these UIs.** None of the 17 surfaces a distinct stale or timed-out-unknown state well (Flower's offline workers and Bull Board's blocked-CLIENT-LIST silence are the closest). This is a clear whitespace where Cadelora's 8-state requirement is a differentiator — design these states deliberately.
42. **Destructive-action safety is thin across the board** (RabbitMQ purge no undo; Flower shutdown/restart next to monitoring; GoodJob bulk immediate; Mission Control Run now; Memphis resend). Cadelora's typed-confirm redrive, export-before-purge, and audit receipts put it ahead — and they must be never-paywalled.
43. **Auth is frequently delegated or absent** (Sidekiq, Bull Board, River OSS, GoodJob/Mission Control mount-level). RBAC is deep only in the commercial/infra consoles (Conduktor, Kafbat, Taskforce). Cadelora's forbidden state, SSO, break-glass read-only, and audit are table stakes it can't defer to the embedding app.

### I. Visual & accessibility conventions worth keeping
44. **Compact, dense tables with sticky headers and right-aligned numerics** dominate; monospace for IDs, tokens, and payloads.
45. **Dark mode** is table stakes (River, Oban, GoodJob v4, Sidekiq CSS variables, Redpanda, Kafbat, RedisInsight, Bull Board settings).
46. **Sidekiq 8.0 is the accessibility precedent in this set:** CSS rewritten with OKLCH variables and explicit contrast attention, 16KB CSS, native-language language picker, flash messages, fast renders. Bull Board adds keyboard shortcut (⌘K), saved preferences, scrollable-not-wrapped status filters on mobile, and a mobile sidebar dropdown. Cadelora should meet WCAG 2.1 AA with the same discipline: semantic tables, focus-trapped dialogs returning focus to trigger (Bull Board's pencil editor), visible focus, reduced-motion, live-region announcements for state changes, keyboard-operable timelines.
47. **Responsive pattern:** sidebar → header dropdown at <768px; cards → single column; filter rows horizontally scrollable (Bull Board). Data tables on mobile need a card fallback or horizontal scroll with sticky first column.
48. **i18n/Intl:** Sidekiq's language picker and GoodJob's i18n prove it's feasible in small UIs; Cadelora should use `Intl.NumberFormat`/`Intl.DateTimeFormat`/`Intl.RelativeTimeFormat` with user timezone and locale persisted per user.

---

## Concrete recommendations for Cadelora's `/queues`, `/jobs`, `/attempts`, `/dead-letters`, `/workers` screens

### 0. Shared primitives (build once, use everywhere)
- **State tokens** (single source of truth): job states `scheduled | ready | leased | retry_wait | succeeded | failed | cancelled | dead_lettered`; queue modifiers `paused | draining | rate_limited | quota_capped | no_workers`; worker liveness `live | stale | lost`; view freshness `live | paused | reconnecting | stale | unknown`.
- **View-state wrapper** for every data view with the 8 explicit states:
  - *loading*: skeleton rows/cards with `aria-busy`, no layout shift.
  - *empty*: explains why it's empty and the next action ("No dead letters in this queue — redrive sends failures here after 5 attempts. View retry policy").
  - *partial*: banner "Showing 500 of 12,480 — some partitions timed out" + "Retry remaining"; partial data is never presented as complete (counts show `500+`).
  - *stale*: data shown dimmed with "Last updated 2m ago · live paused/reconnecting" and a Refresh action; stale data stays readable (don't blank the screen) but mutations from stale data require reload (see conflict).
  - *unknown*: after timeout, replace the value with "Unknown — timed out after 10s" + Retry; never render `0` for a failed count (Bull Board's blocked-CLIENT-LIST silence is the precedent).
  - *error*: plain-language message + request ID + Retry + link to `/status`; **402 quota hard cap** is its own variant — "QuotaGuard hard cap reached: new admissions paused for tenant X. In-flight jobs continue. [View usage] [Raise cap] [Export data]" — and never blocks cancel, export, billing, security, GDPR.
  - *conflict*: inline 409 panel with both versions ("You edited v7; v8 was saved by @ana 12s ago"), diff of changed fields, actions "Reload" / "Review & re-apply"; for fencing tokens: "Attempt 3 was fenced by token 9f2c (worker w-12); this action targets a superseded lease."
  - *forbidden*: distinct from 404; explains required role ("Requires Operator on queue billing"), who can grant it, and shows read-only structure where permitted (Conduktor "mask, don't block"); break-glass read-only gets a persistent top banner "Read-only break-glass session · expires 14:32 · all views audited".
- **Live region** (`aria-live="polite"`) announcing "Live updates resumed", "Connection lost — retrying", "3 new failures" (rate-limited), never announcing every tick.
- **Entity chips** (queue, tenant, worker, schedule, batch, attempt, fence token) — clickable cross-links everywhere (Provectus cross-link pattern).
- **Filter bar**: structured chips with autocomplete (Oban), inline counts in menus (GoodJob), URL-synced (Bull Board), "Clear all", saved views for SRE, advanced expression input with inline validation (Kafbat CEL / Redpanda JS filter precedent).
- **Time**: `<time datetime>` + `Intl.DateTimeFormat` absolute, `Intl.RelativeTimeFormat` relative, full timestamp on hover/focus; timezone label visible near ranges.
- **Density toggle** (comfortable / compact) persisted per user; monospace IDs/tokens; copy buttons on IDs, tokens, errors, stack traces (Taskforce).
- **Payload viewer**: JSON tree (collapse depth setting, Bull Board) with tabs JSON / Raw / Hex (RedisInsight, Redpanda), copy/download, redaction markers with "why masked" tooltip, permissioned reveal that writes an audit event.
- **Action availability map** per state with disabled reasons and 409-safe execution (Redpanda/River).

### 1. `/queues` — queue fleet overview
**Layout:** header (title, tenant/scope selector, "Live" indicator, refresh, density) → summary strip → status filter row → grouped queue cards or table → drill-in.

- **Summary strip** (4–6 KPI cards, period preset 1h/24h/7d + custom): Ready now, Leased now, Delayed, Dead-lettered (24h), Completed (1h) vs Failed (1h), p95 wait latency, **QuotaGuard holds** and **DRR max deficit** (worst tenant). Pair throughput with backlog (SolidQueueWeb, RabbitMQ).
- **Status filter row** with counts across all queues: All · Paused · Draining · No workers · Rate-limited · Quota-capped · Has dead letters · Failing. Clicking filters the board; status in URL (`?status=`). Counts come from the server, not derived from the visible page (so partial data is flagged).
- **Grouped view** by tenant/project prefix with rollups (Bull Board): category header shows aggregated counts, worst DRR deficit, and pause/resume-all control. Flat table toggle for SRE.
- **Queue row/card columns:** name (+ version chip), state badge (Running / Paused since 14:02 by @ana / Draining / No workers — suppressed when paused), counts **Ready · Leased · Delayed · Dead · Failed(24h)**, latency (oldest ready age), throughput sparkline (completed vs failed), DRR weight + current deficit bar, QuotaGuard cap usage (used/limit, amber ≥80%, red at cap), last activity. Empty queue shows "idle" not zeros everywhere.
- **Inline info panel** (Bull Board): open from info icon or card → type, paused state + actor, concurrency/rate limit (pencil → inline editor with optimistic concurrency), DRR config (weight, virtual-time, deficit), QuotaGuard cap, retention, default retry policy (attempts, backoff, max age), connected workers (name/address/connected-for). Edit pencil hidden in read-only/forbidden; conflicts surface as the 409 panel.
- **Key flows:**
  - *Pause queue:* header action → confirm dialog stating scope & effect ("Stop leasing new jobs from `billing`; 14 in-flight jobs finish; workers see pause within ~1s; persists across restarts") + optional reason → success toast with Undo (if safe) + audit link. Paused queues show a persistent banner on queue detail and a pause chip on every job row belonging to it.
  - *Pause category* (grouped view) → same dialog with count of queues.
  - *Inspect:* click card → `/queues/:id` with tabs: **Overview · Jobs · Attempts · Dead letters · Schedule(s) · Workers · Settings** (AKHQ tab-by-concern; Taskforce tab set).
  - *DRR deficit visibility:* a dedicated "Fairness" panel on the queue page — per-tenant rows: weight, virtual finish time, current deficit, jobs served last interval, held-by-QuotaGuard count; a small bar chart of deficit over time; explainer text ("Deficit = how far a tenant is behind its fair share; DRR picks the tenant with the largest deficit first"). Partial state if some tenants' counters time out.
  - *Queue detail Overview:* identical chart component to fleet sparkline (RabbitMQ consistency), tabs for Ready/Leased/Delayed/Dead/Failed series with a checkbox-legend table (Sidekiq), deploy/version annotations.

### 2. `/jobs` — job search & live watch
**Layout:** filter bar (chips + search + saved views) → state tabs with counts → bulk action bar → table → detail drawer or full page `/jobs/:jobId`.

- **State tabs:** All · Ready · Leased · Retry wait · Scheduled · Succeeded · Failed · Cancelled · Dead-lettered, each with server counts (GoodJob). Counts render as `—`/unknown when the count query times out, never 0.
- **Filters:** queue, tenant, kind/worker class, schedule, batch, attempt count (`>3`), tag, fence state (`fenced`, `lease expired`), time range (presets + custom + "from timestamp/ID"), plus advanced expression (`state:failed AND queue:billing AND attempt>3`) validated inline (Kafbat). Filter menus show counts (GoodJob). URL-synced.
- **Table columns:** select checkbox · Job ID (monospace, copy) · Kind · Queue chip · Tenant · State badge · Attempt `3/5` · **Notable pills only** (`fenced ×2`, `will fail`, `dedup <id>`, `quota-held`, `poison`, `priority 5`) · Age / next run (absolute + relative) · Duration · Worker chip (when leased) · overflow actions. Sortable columns preserve state across filter/period/tab changes (SolidQueueWeb).
- **Row expansion** (Taskforce): options, args summary (redacted), last error class + message, quick actions. Full detail on click/Enter → `/jobs/:jobId` (deep-linkable; drawer on wide screens, full page on narrow).
- **Live watch (SSE):** header control `● Live` / `Paused` / `Reconnecting…` / `Stale — last event 42s ago`. Auto-pause when the tab is hidden; resume on visible without a burst refetch (River/Oban); new rows insert with a subtle highlight and a "3 new jobs — click to apply" counter when the user is scrolled or selecting (never reorder rows under the cursor); explicit "Pause live updates" control; pause automatically while rows are selected (Oban/River lesson). If SSE drops, fall back to polling and mark data stale, not blank.
- **Bulk actions** (selected vs all matching filter): Retry (failed/dead only), Cancel (non-terminal only; graceful vs force), Reschedule (scheduled/retry-wait), Change priority (prioritized), Add tag, Export selection. Button states the scope and count: "Retry 3 selected" or "Retry all 12,480 matching filter…". Preview dialog lists what will be skipped and why; result receipt shows succeeded / skipped / conflicted (409) counts with links.
- **Job detail `/jobs/:jobId`:**
  - Header: ID, kind, state badge, queue/tenant chips, primary actions (Cancel job with confirm; Retry if terminal-failed; Reschedule if delayed; View batch/schedule).
  - **Attempt & fence timeline** (spine): vertical timeline of events — admitted → queued (DRR position, quota hold) → leased (worker, fence token, lease expiry) → attempt N start/heartbeat/end → fence superseded → retry scheduled (backoff) → terminal. Each attempt is a card with attempt #, worker, **fence token**, lease start/end, heartbeat gaps, outcome, error class, duration; link to full attempt `/attempts/:id`; failed fence attempts clearly marked "fenced — result discarded".
  - Tabs: **Data** (payload viewer with redaction, options/retry policy snapshot, result/artifacts), **Logs** (line-break preserving, download), **Events** (raw event log), **Cost** (worker-minutes, QuotaGuard accounting for this job).
  - Copy buttons for error, stack trace, IDs, fence tokens.
  - 409 handling: Cancel on an already-terminal job or a stale-version mutation → inline conflict card "Job moved to Succeeded 2s ago (version 12 → 13). No cancel was sent. [View current state]".

### 3. `/attempts` — execution attempts & leases
**Layout:** summary strip (attempts/min, success rate, p95 duration, fence conflicts (24h), lease expiries (24h)) → filter bar → table.

- **Columns:** Attempt ID · Job chip · Attempt `#n` · Worker chip · **Fence token** (mono, copy) · Lease issued → expires (with "expired 14s ago" in red if still open) · Heartbeat age · Status (`running`, `succeeded`, `failed`, `lease_expired`, `fenced`, `cancelled`, `timed_out`) · Duration · Error class. Status filters as tabs with counts.
- **Lease/fence semantics made visible:** filter "fenced attempts" → explainer banner "A fenced attempt was superseded by a newer lease (token N+1). Its result was (or will be) discarded; it does not affect job state." Each fenced row shows the superseding attempt link.
- **Stale/unknown:** attempts whose worker heartbeat is stale show `lease expiring in 8s` or `lease expired — awaiting reaper` rather than guessing; if the reaper's status can't be fetched, show `unknown (timed out)`.
- **Drill-in:** attempt detail with the same timeline component focused on one attempt (lease events, heartbeats, logs, fence compare-and-swap outcome), plus link to job.
- **Bulk:** none destructive here (read-only screen by default); export selection CSV/JSON never paywalled. Cancel is done from the job, not the attempt (avoid Flower's "terminate worker" footgun).

### 4. `/dead-letters` — inspect, redrive, purge
**Layout:** warning banner with count + "oldest dead letter 3d 4h" → reason tabs → filter bar → table → redrive drawer.

- **Reason tabs with counts** (Memphis DLQ reasons): All · Retries exhausted · Lease expired / fenced · Cancelled · Validation / schema · Quota rejected · Worker error · Other. Each tab explains the reason in one sentence and shows the default redrive guidance.
- **Sidebar/sidebar badge:** dead-letter count badge (Memphis red icon) visible from `/jobs`, `/queues`, `/dead-letters`; queue detail has a "Dead letters (n)" tab filtered to that queue.
- **Table columns:** checkbox · Job ID · Kind · Queue chip · Tenant · Reason · Attempts · Failed at (abs+rel) · Last error class/message (truncated, copy) · **Poison flag** (failed across ≥N distinct workers/leases) · Worker chain chips · actions: Inspect (drawer with timeline, payload, error, artifacts).
- **Read-only by default** — inspecting a dead letter never consumes/mutates it (RabbitMQ "Get messages" cautionary tale).
- **Redrive flow (typed confirm):**
  1. Select jobs (page or "all N matching filter" — explicit count) → **Redrive…**
  2. Drawer/step 1 **Preview**: destination queue (default original; changeable — RabbitMQ "Move messages"), count, which will be reset (attempts → 0? max attempts override), delay (now / stagger with rate limit e.g., 100/min), payload edit option (Taskforce JSON edit) with validation, QuotaGuard impact preview ("~120 worker-minutes, tenant cap at 78% → 91%"), and a list of skipped jobs with reasons (already redriven by @ana 1m ago → 409-class skip).
  3. Step 2 **Confirm**: type the queue name (or the number of jobs for bulk) to enable the primary button; button label repeats scope ("Redrive 412 jobs to `billing`"); requires `redrive` permission (disabled with reason + link to request access if forbidden).
  4. Step 3 **Result receipt**: succeeded / skipped / conflicted counts, link to the new jobs (filtered `/jobs?redrive_of=…`), link to audit entry. Partial success is a first-class state, not a toast.
- **Delete permanently / purge:** separate danger action with typed confirm (queue name + count), export-before-purge offered by default (never paywalled), explanation of soft-delete/reclaim semantics (Redpanda), and no undo promise.
- **Conflicts:** if a selected job was redriven/cancelled since load, show the inline conflict panel with changed rows and "Reload selection"; never silently skip.
- **Live:** this pane's live updates **start paused** (River Pro precedent); a "Live (paused)" toggle is available; new arrivals show "5 new dead letters" pill.

### 5. `/workers` — fleet, liveness, grants
**Layout:** summary strip (Live workers, Stale, Lost, Total concurrency vs leased, Worker-minutes this period) → tabs **Workers · Grants · Worker-minute usage** → table.

- **Workers table columns:** Worker name/ID · Status (`live` / `stale — heartbeat 42s ago` / `lost`) · Host/version · Queues consumed (chips, each links to queue) · Concurrency (busy/total) · Current leases (count, link to `/attempts?worker=…`) · Last heartbeat (rel + abs) · Started · Actions (Drain / Revoke — only with permission).
- **Liveness rules:** stale workers sorted after live and grouped under a collapsible "Stale & lost (7)" header (Flower offline-worker lesson); if heartbeat data is unavailable show `unknown (timed out)` not `0 live`; empty fleet state explains registration ("Start a worker with `taskbrae worker --queues billing`" + docs link).
- **Grants tab:** resource × action matrix (Kafbat/Conduktor/Taskforce): rows = worker identity or SSO group; columns = View, Retry, Cancel, Pause/Resume queue, Redrive, Edit schedule, Reveal payload, Grant, Export, Billing; scope column = exact / prefix / all; "break-glass read-only" as a preset; expiry for temporary grants (Kafbat gap to improve on); every change writes an audit entry and shows an inline "Grant saved · view in audit" receipt; 409 if two admins edit the same grant (stale version) with a diff.
- **Worker-minute usage tab:** meter per worker/queue/tenant for the billing period with `Intl.NumberFormat`, projected end-of-period, link to `/billing` (transparent, never paywalled), and QuotaGuard caps overlaid.
- **Actions:** Drain (stop new leases, finish in-flight — confirm with scope), Revoke (immediate: leases fenced on next heartbeat; typed confirm if worker holds leases), both permission-gated, both audited, both show result receipts. No "shutdown/restart process" buttons (Flower cautionary tale).

### 6. Cross-screen rules for Cadelora's eight states
| State | `/queues` | `/jobs` | `/attempts` | `/dead-letters` | `/workers` |
|---|---|---|---|---|---|
| Loading | card/row skeletons | table skeleton + tab count placeholders | table skeleton | table skeleton + reason-tab placeholders | table skeleton |
| Empty | "No queues yet — create one or connect a worker" + docs | "No jobs match these filters" + Clear filters | "No attempts yet" | "No dead letters — nice. Failures land here after retries are exhausted" + retry-policy link | "No workers registered" + CLI snippet |
| Partial | counts flagged `500+`, timed-out queues marked | "Showing 500 of 12,480; 2 shards timed out" + load remaining | same | partial selection + "some reasons unavailable" | heartbeat data for 3/5 workers |
| Stale | dimmed cards + "last updated 2m ago" | data stays, Live indicator shows Stale; mutations require reload | dimmed table | pane paused by default; explicit stale note | stale heartbeat column |
| Unknown | `—` with "timed out" tooltip | count `—`, state cell "Unknown" | lease state "Unknown (reaper unreachable)" | reason "Unknown" | status "Unknown" not "lost" |
| Error (402) | queue card badge "Quota cap"; banner with View usage / Raise cap / Export | 402 banner on admission actions; cancel/retry of existing jobs still allowed where policy permits | read-only still works | redrive blocked by cap → preview shows cap impact + link to raise; delete/export still work | usage tab shows cap, link to billing |
| Conflict (409) | inline version diff panel | job-moved conflict card, no silent action | lease/fence conflict explainer with superseding attempt | changed-selection panel + reload | grant edited elsewhere → diff |
| Forbidden | actions disabled with role reason; info panel visible | row masked by policy; reveal denied → request-access | attempt detail visible, payload masked | redrive disabled with "requires Redriver"; inspect + export allowed per role | Grants tab read-only matrix; break-glass banner |

- **Never-paywall invariants to enforce in these screens:** cancel job, inspect/export (CSV/JSON) on every list, dead-letter inspect/delete/export, billing/usage transparency (worker-minute meter), audit/security/SSO/privacy settings, GDPR erasure are always reachable regardless of quota state, plan, or read-only role (unless RBAC explicitly denies). QuotaGuard 402 messaging always includes the path to `/billing` and the path to cancellation/export.

### 7. Accessibility & responsiveness checklist (derived from the best of the set)
- Semantic `<table>` with `<caption>`, scope'd headers, sortable headers as buttons with `aria-sort`; state tabs as a real tablist with counts in accessible names ("Failed, 128 jobs").
- Dialogs/drawers: focus trap, Escape, return focus to trigger (Bull Board pencil editor), labelled title/description, typed-confirm input associated with its instruction and error via `aria-describedby`.
- Timelines as ordered lists with text equivalents (not color/position alone); state badges always pair color with text/icon.
- Live updates: `aria-live="polite"` summary region; pause when tab hidden and when a dialog/selection is active; respect `prefers-reduced-motion` for row-insert animations.
- Contrast: token set verified ≥4.5:1 text / ≥3:1 UI, following Sidekiq 8.0's OKLCH-variable approach; visible focus rings on dense rows.
- Keyboard: ⌘K/Ctrl-K command palette (jump to job ID, queue, schedule, worker), `/` focus search, `j/k` row navigation optional, `x` select row, Enter opens detail; all overflow menus reachable and labelled.
- Responsive: <768px sidebar → header dropdown; tables switch to stacked cards showing ID, state, queue, age, primary action; filter chips horizontally scrollable; sticky bottom bulk-action bar on mobile.
- Intl: locale-aware numbers (compact for 12.4k, exact in tooltips), durations ("1m 42s"), dates with timezone label, relative times via `Intl.RelativeTimeFormat`, RTL-safe layout.

---

*End of Category B research.*
