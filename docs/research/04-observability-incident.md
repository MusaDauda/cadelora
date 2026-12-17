# Category D — Observability, Monitoring & Incident Consoles

Research on console / UI / UX patterns from 22 observability, monitoring, and incident-management products, aimed at Cadelora's React 19 console (`/jobs/:jobId` live watch + attempt/fence timeline + CancelJob, alert thresholds at 70/85/95% and 3× spike, `/status` public health/SLA page, and 8 explicit render states for every data view).

---

## Method & source notes

- **Sources used:** vendor documentation, help centers, product pages, changelogs, and a small number of third-party reviews/walkthroughs. Each teardown ends with the URLs actually consulted. Where a statement comes from product knowledge rather than a fetched page, it is phrased as an observation about the shipped UI and is kept to well-known, stable patterns (e.g. "Sentry's issue stream shows event counts and first/last seen").
- **What was fetched vs. skimmed:** deep reads for Cronitor, Healthchecks.io, Checkly, Sentry, Datadog, Better Stack, Statuspage, Instatus, Uptime Kuma, Grafana, Honeycomb, Axiom, New Relic, Dynatrace, Bugsnag, Rollbar, Sumo Logic, Splunk, Kibana. Lighter coverage (product page + docs snippets) for Pingdom, StatusCake, GlitchTip.
- **Date:** research conducted December 2026. Pricing/plan gating is intentionally ignored except where it shapes UX (e.g. features hidden behind plans).
- **Lens:** for every product I asked four questions: (1) how is *live, in-flight* work shown? (2) how is *history/timeline* shown? (3) how are *thresholds and state transitions* configured and explained? (4) how are *unknown / no-data / stale* states represented? Question (4) turned out to be the single most differentiating design decision across vendors and maps directly to Cadelora's required 8 render states.
- **No Mobbin used** (main session handles that). One caveat: I did not have authenticated access to consoles, so "screens" below are reconstructed from docs, screenshots referenced in docs, and changelogs rather than from clicking through live accounts.

---

## Per-company teardowns

### 1. Datadog — https://docs.datadoghq.com/

- **Console summary:** A sprawling "all monitors + explorers" console: Log Explorer, Live Tail, Monitors, Dashboards, Watchdog. The design language is dense, facet-driven, with a persistent left nav of product modules and a global time-range picker in the top right. Every explorer (logs, traces, RUM, events) shares the same skeleton: search bar → facet sidebar → histogram/timeseries → result list → side panel.
- **Navigation & IA:** Left rail lists product families; within Log Explorer the layout is search bar + saved views (top), facets (left), time series/list toggle, and a right-hand **side panel** that shows one selected log's "context" (host, service, tags, related traces) above its full content. Saved Views are first-class and can be opened from monitor notifications or dashboard widgets — a deep-link pattern ("land here from any other context").
- **Key screens:**
  - **Log Explorer:** query bar with search syntax, saved views, facet list, log list with columns, side panel for a single log.
  - **Live Tail:** selected from the time-range dropdown rather than a separate page; streams all ingested logs (indexed and non-indexed) in near real time; output is *sampled uniformly at random* when throughput is too high, with the explicit guidance to narrow the query for every-log visibility.
  - **Monitor configuration:** query → **preview graph** that updates live as you type → alert conditions (thresholds, evaluation window, evaluation frequency) → notifications → permissions. Two preview tabs: **Evaluated Data** (shows historical state transitions like `OK → ALERT`, who would be notified, "quickly spot misconfigurations before saving") and **Source Data** (raw series without threshold logic, "identify anomalies, gaps, or unexpected patterns").
  - **Threshold editor:** changing a threshold draws a marker/cutoff line on the preview graph. Alert threshold, warning threshold, optional alert/warning *recovery* thresholds. Relative thresholds (1.5× historical average, recover at ≤1.2×) with a lookback window of 1 week to 6 months.
  - **No-data policy:** an explicit dropdown when data is missing for N minutes: *Evaluate as zero / Show last known status / Show NO DATA / Show NO DATA and notify / Show OK*. Also **Auto-resolve** (Never, after 1h, 2h…) and **group retention time** (how long a non-reporting group stays in monitor status before aging out, default 24h, 1–72h configurable).
- **Key flows:** (a) Log troubleshooting: saved view → filter/facet → histogram brush → log list → side panel → jump to related trace/service. (b) Monitor creation: query → preview with thresholds → choose no-data behavior → notification message with template variables → permission scoping. (c) Live tail: time-range dropdown → Live Tail → watch stream → pause to read.
- **Notable UI patterns:**
  - **Evaluated vs. Source preview** is a genuinely great idea: the alert editor shows both the raw signal and the *state machine replay* of how the rule would have fired historically, including would-be notifications. This is the gold standard for "explain your alert before you save it".
  - **No-data is a first-class policy**, not an error. Five named behaviors, each with a different status consequence.
  - **Recovery thresholds** decouple "when to fire" from "when to stop firing" (hysteresis), preventing flapping.
  - **Sampling disclosure** in Live Tail: the UI tells you when the stream is sampled and why.
  - **Permissions as a section of the monitor form** (Viewer / Muter / Editor), with "Muter" as a distinct role for on-call who need to silence but not edit.
- **Borrow for Cadelora:**
  - Alert threshold editor should preview both the raw signal (cost % over time, jobs/min) and a *replay* of the 70/85/95% and 3× spike rules over the last 7–30 days, showing when each would have fired and to whom.
  - Copy the five-way "when data is missing" policy into Cadelora's **unknown** state: e.g. `Evaluate as zero` / `Keep last known` / `Unknown` / `Unknown + alert` / `Treat as OK`. For cost/usage metrics, `Keep last known` with a visible "as of HH:MM" timestamp is the right default; for worker heartbeats, `Unknown + alert` is.
  - Separate *fire* and *clear* thresholds for QuotaGuard caps (e.g. warn at 70, clear at 65) to stop notification flap around the boundary.
- **Avoid / gaps:** Datadog's density is a warning, not a model: facet sidebars, saved-view sprawl, and 5-level nesting make the first 10 minutes overwhelming. Don't copy the 5-tab monitor form. Also, thresholds hidden behind a "relative threshold (Preview)" shows how quickly this gets complicated — Cadelora should ship fixed percent + spike-multiple rules first.
- **Sources:** https://docs.datadoghq.com/logs/explorer/ · https://docs.datadoghq.com/logs/explorer/live_tail/ · https://docs.datadoghq.com/monitors/configuration/ · https://docs.datadoghq.com/logs/explorer/saved_views/ · https://docs.datadoghq.com/monitors/status/

---

### 2. Grafana (Cloud / OSS) — https://grafana.com/docs/grafana/latest/alerting/

- **Console summary:** Dashboard-first console with a separate Alerting section that has become the clearest public documentation of alert *state machines* anywhere. Alerting IA: Alert rules → Alert instances (grouped by rule) → Contact points → Notification policies → Silences → Active notifications → History.
- **Navigation & IA:** Left nav: Dashboards, Explore, Alerting (with sub-items), Connections, Admin. Alerting rule list shows each rule's **state** (Normal / Pending / Firing), **health** (Ok / Error / No Data / `{status}, KeepLast`), and summary stats across instances.
- **Key screens:**
  - **Alert rule list + rule detail:** each rule fans out into *alert instances* (one per series/dimension), each with its own state; a rule can be Normal for one instance and Alerting for another. The rule's own state is derived: Normal = none pending/alerting, Pending = ≥1 pending, Firing = ≥1 alerting.
  - **Alert rule health** is displayed *separately* from state: Ok (evaluated cleanly), Error (evaluation failed), No Data (query returned nothing), or `{status}, KeepLast` (the rule would have changed but was configured to keep last state). This state-vs-health split is the cleanest model I found for "unknown after timeouts" and "partial data".
  - **Rule editor:** query + condition + "For" pending period ("condition met, waiting") + evaluation interval + labels/annotations + notification routing.
  - **Silences:** time-boxed mute with matchers; **Active notifications** view shows which alerts are currently routed where.
- **Key flows:** create rule → preview evaluation → set pending period → choose no-data handling (`OK`, `NoData`, `Alerting`, `KeepLast`) and error handling (`Alerting` or `OK`/`KeepLast`) → route by labels → observe Pending → Firing → Resolved transitions in the rule list. Silence during maintenance.
- **Notable UI patterns:**
  - **State ≠ health.** "Firing" answers *what is the signal doing*; "No Data"/"Error" answers *can we even evaluate the signal*. Surfacing both avoids the classic bug where a broken evaluator silently looks "Normal".
  - **Pending state as a visible, named intermediate**: "condition met, waiting" — the pending period is drawn as a distinct state rather than hidden inside the rule.
  - **KeepLast** as an explicit, labelled configuration rather than an implicit fallback.
- **Borrow for Cadelora:**
  - Model each threshold rule as a rule with per-instance state (per tenant / per quota / per queue), and render **rule state** and **rule health** as two separate badges. Example: rule state `Firing`, health `Ok`; or state `Unknown`, health `No Data`; or state `Unknown`, health `Evaluator timeout`.
  - Adopt `Pending` for the 3× spike rule (e.g. "spike detected, waiting 2 of 3 evaluation windows") so users see why nothing has paged yet.
  - For Cadelora's **stale** and **unknown** states: stale = data present but older than expected (show age + "last evaluated HH:MM"); unknown = evaluator/API timed out, no fresh evaluation. Render these as a *health* problem alongside whatever last state was.
- **Avoid / gaps:** Grafana's notification-policy tree (label matchers, nested routes, continue flag) is powerful but opaque; Cadelora's alerting is per-tenant thresholds + notifications, so do not build a routing tree. Also the UI's proliferation of tabs (Query, Reduce, Threshold, Options, Annotations, Notification) is heavy; a single side panel is enough for Cadelora.
- **Sources:** https://grafana.com/docs/grafana/latest/alerting/fundamentals/alert-rule-evaluation/alert-rule-state-and-health/ · https://grafana.com/docs/grafana/latest/alerting/alerting-rules/create-grafana-managed-rule/ · https://grafana.com/docs/grafana/latest/alerting/fundamentals/alert-rule-evaluation/nodata-and-error-states/ · https://grafana.com/docs/learning-paths/infrastructure-alerting/monitor-your-rule/

---

### 3. New Relic — https://docs.newrelic.com/docs/new-relic-solutions/new-relic-one/core-concepts/new-relic-explorer-view-performance-across-apps-services-hosts

- **Console summary:** Entity-centric. You land on **All entities** (the "entity explorer"), a list view grouped by entity type, prioritizing entities with active issues. Two alternate "at a glance" views: **Navigator** (a dense honeycomb of entities colored by alert status — "traffic light colors based on alerts") and **Lookout** (unusual trends).
- **Navigation & IA:** Left-hand entity category menu + top **Quick Find** (searches entities and capabilities; entity results carry an alert severity icon). Alerts submenu: Issues & activity, Policies, Conditions, Workflows, Destinations.
- **Key screens:**
  - **Entity explorer list:** categories with a few entities each; if there are many, the list "may only show you a few entities per category, highlighting those where we detect issues."
  - **Navigator:** dense grid of entities colored by health; hover for detail; click for mini-overview of activity, metrics, metadata.
  - **Issues feed:** statuses, correlations, priority; bulk actions (Acknowledge issues / Close issues) from the list. Free-text search across issue name, ID, policy name, condition name, entity name/ID, priority. Filters for issue state (created/active/closed), acknowledged, muted, correlated, priority (low/medium/high/critical), source, entity, policy, condition, tags; sorting by duration or created time.
  - **Issue page:** payload, destinations, duration, incident number, activity list, graph, entity list; **Impacted entities** list or map when ≥2 entities are involved (entity map shows affected entities and directly related services/resources).
  - **Issue state machine:** CREATED → ACTIVATED → ACKNOWLEDGED → INVESTIGATING → CLOSED, with workflow triggers per state (Activated, Acknowledged, Investigating…) each with default destination sets.
- **Key flows:** issue appears in feed → open issue → view activity/graph/impacted entities → acknowledge → investigate → close. Workflows: filter issues by attributes/tags → choose trigger events → choose destinations → enrich.
- **Notable UI patterns:**
  - **Health color on entity icons everywhere** (search results, lists, Navigator) so the same entity reads as the same status across surfaces.
  - **Workflow triggers are state transitions, not conditions** ("when an issue changes from ACKNOWLEDGED to INVESTIGATING"). This is a clean mental model for "notify on X" that maps to Cadelora job states.
  - **Bulk acknowledge/close** from the issues list — list-level triage without opening each item.
  - **Filter values auto-populate from past issues** ("the workflows filter auto populates with data from past issues… type and select Enter new"), with a warning when a filter matches no past issue. Good for preventing typos in filters.
- **Borrow for Cadelora:**
  - A compact "health strip" of queues/workers/tenants on the home or `/queues` view using worst-status color, with hover detail, mirroring Navigator.
  - Issues/detail pages should show **impacted entities as a map/list**: for Cadelora, "affected: tenant X, queue Y, 3 workers, 412 jobs" — a blast-radius card on the job or incident detail.
  - Use state-transition triggers for Cadelora notifications: `queued→running`, `running→retrying`, `→dead_letter`, `lease lost / fence rejected`, `quota threshold crossed`.
- **Avoid / gaps:** New Relic's issue lifecycle (CREATED/ACTIVATED/ACKNOWLEDGED/INVESTIGATING/CLOSED) is heavier than Cadelora needs for *jobs* (jobs already have their own states); don't duplicate it. The Navigator honeycomb is visually impressive but poor for screen readers and keyboard users unless each cell is a focusable button with an accessible name — treat as progressive enhancement.
- **Sources:** https://docs.newrelic.com/docs/new-relic-solutions/new-relic-one/core-concepts/new-relic-explorer-view-performance-across-apps-services-hosts · https://docs.newrelic.com/docs/alerts/alert-event-management/issues-and-alert-event-management-and-response · https://docs.newrelic.com/docs/alerts/get-notified/alert-event-workflows · https://docs.newrelic.com/docs/alerts/incident-management/issues-and-incident-management-and-response

---

### 4. Dynatrace — https://docs.dynatrace.com/docs/dynatrace-intelligence/davis-problems-app

- **Console summary:** App-based (Grail) platform; the incident console is the **Problems** app: a feed of problems with a problem chart on top, plus a problem detail page structured around root cause, impact, and affected entities.
- **Navigation & IA:** Problems app (feed + detail). Platform-wide **Segments** replace Management Zones for filtering; segments carry over between apps via "Open with" drill-downs (preserving investigation context).
- **Key screens:**
  - **Problems feed:** "a feed of all problems in the last 2 hours. To help operation teams spot open problems regardless of which filter is set, **open problems remain on top of the feed no matter how long they are open**." A problem chart at the top visualizes abnormal problem volume; clicking a peak drills into it. User-defined columns (reorder, hide, search), custom fields, CSV download.
  - **Problem detail:** header carries name, status, unique problem number (e.g. `P-25032996`), category, start time, duration. Root-cause entity highlighted with a red mark; "Affected entities" table with entity type and event counts; abnormal-metric chart; drill-down options (Analyze failures, View related logs, View failed traces, View app). Overview tab = executive summary; Troubleshooting tab = editable runbook with template sections (Initial Response & Detection, Troubleshooting, Remediation steps). "Explain problem" AI summary.
  - **Compare multiple problems:** checkboxes in the table → "Show details" → preloads all selected problems with controls to switch between them in the detail view.
  - **Problem lifecycle:** problems open on first indicator, are updated in real time with incoming events, stay active while any affected entity is unhealthy, and close automatically. Multiple correlated events collapse into one problem to prevent over-alerting. Problems carry multiple immutable **snapshots** over their lifecycle (each update = new snapshot).
- **Key flows:** feed → sort/filter by segment → open problem → root cause highlighted → affected entity → drill to logs/traces with filters auto-applied → compare problems → markdown troubleshooting notes.
- **Notable UI patterns:**
  - **"Open items stay pinned on top regardless of filter"** — a superb rule for Cadelora's `/jobs` list: running/failing/needs-attention jobs should stay visible above the fold even when the list is sorted by recency.
  - **Root cause gets a red mark, not just a label** — one visual accent on the single most important entity.
  - **Snapshot history**: a problem's state is a series of point-in-time snapshots, which is exactly the mental model for a job's attempt/fence timeline (each attempt = snapshot with its own evidence).
  - **Investigation context persists across drill-downs** (filters auto-apply when jumping to logs/traces).
  - **Editable troubleshooting/runbook section** attached to the incident itself.
- **Borrow for Cadelora:**
  - Pin active/blocked jobs (running, retrying, dead-lettered, quota-blocked) at the top of `/jobs` with a divider before history, independent of sort/filter.
  - On `/jobs/:jobId`, give the **current attempt** a clear accent (not color alone — an icon + "Current attempt" label) and show prior attempts as dimmed snapshots.
  - Make the attempt timeline "the evidence": each attempt row carries fence token, worker, lease start/expiry, outcome, duration, error class.
  - Persist filter context when drilling from a queue or tenant into `/jobs` (e.g. `/jobs?queue=billing&state=dead_letter`).
- **Avoid / gaps:** Dynatrace's causal-AI framing ("Davis") sets expectations of automatic root cause that Cadelora should not imitate unless it can actually deliver. The "Compare problems" multi-select is nice but secondary; skip for v1. Grail/segments vocabulary is enterprise-heavy.
- **Sources:** https://docs.dynatrace.com/docs/dynatrace-intelligence/davis-problems-app · https://docs.dynatrace.com/latest/intelligence/introduction-problems-app · https://docs.dynatrace.com/docs/dynatrace-intelligence/problems-app/problem-mode-overview · https://docs.dynatrace.com/docs/platform/davis-ai/root-cause-analysis/problem-lifecycle · https://www.dynatrace.com/hub/detail/problems

---

### 5. Honeycomb — https://docs.honeycomb.io/reference/honeycomb-ui/query/

- **Console summary:** A query-builder-first investigation tool. One primary surface — the Query page — with a six-clause builder and results rendered as chart + rows, where any row expands into all of its fields.
- **Navigation & IA:** Query Builder (SELECT / WHERE / GROUP BY / ORDER BY / LIMIT / HAVING) → Run Query → Query Results. Boards, SLOs, Triggers, and datasets in the surrounding nav. Time picker + Compare-To combined in the bottom-right of the builder.
- **Key screens:**
  - **Query Builder:** clause-based builder with dropdowns that include a **Frequently Queried Values** section (top five values used in the last three weeks, scoped to dataset + environment).
  - **Query Results:** chart (line by default, `HEATMAP(field)` for distribution over time) above a result table; expanding a row shows all fields/values of that event.
  - **Triggers / SLOs:** threshold and budget-burn style alerts (vendor-standard; not fetched in depth here).
- **Key flows:** pick dataset + time range → build SELECT/WHERE/GROUP BY → run → inspect heatmap/outliers → expand event rows → save query to a board → promote to trigger.
- **Notable UI patterns:**
  - **Heatmaps for distributions** (latency, queue wait) rather than only averages — outliers become visible as stripes.
  - **Frequently queried values** in filter dropdowns: a lightweight, non-magical personalization that speeds up repeated queries.
  - **Row expansion in place** keeps the list as the primary object and avoids a full page navigation for details.
  - **Time + Compare-To co-located** in the builder corner so "compare to last week" is one click from any query.
- **Borrow for Cadelora:**
  - On `/queues` and `/jobs`, offer a compact **heatmap** of job duration or queue wait over time (bucketed) next to the stat cards — catches stragglers that p50/p95 hide.
  - Filter dropdowns (queues, workers, tenants, error classes) should surface recently used / most frequent values first.
  - Attempt rows in the timeline should expand in place to show the full structured event (fence token, error, log excerpt) without leaving the page.
- **Avoid / gaps:** Honeycomb's raw power is in ad-hoc querying; Cadelora is not a general query tool. Don't expose SELECT/GROUP BY syntax — keep to facet filters and saved views. Compare-To is useful but can confuse; label it plainly ("vs. previous period").
- **Sources:** https://docs.honeycomb.io/reference/honeycomb-ui/query/ · https://docs.honeycomb.io/investigate/query/build/ · https://docs.honeycomb.io/investigate/analyze/visualize-events · https://docs.honeycomb.io/investigate/analyze/identify-outliers

---

### 6. Axiom — https://axiom.co/docs/monitor-data/monitors

- **Console summary:** Event-dataset console with a query tab, dashboards built from queries, and a **Monitors** tab (threshold, anomaly, match, new-values monitors). Changelog entries are unusually revealing about the timeline UX.
- **Navigation & IA:** Datasets → Query → Dashboards → Monitors (list + monitor detail with Overview/Recent activity/Run history).
- **Key screens:**
  - **Monitor detail:** status ("Alert | 15m"), next run, type, query, config/threshold (≥ 1,000,000, range 5 mins, frequency 5 mins, alert-no-data false, notify-by-group false), notifiers, metadata. **Recent activity** chart of events matched over the last 3 hours. **Run history** table: timestamp, Status (`Alert` / `Normal`), range-from, range-to, Notifications (Slack, Email or None).
  - **Threshold monitor creation:** threshold + comparison operator (above / above-or-equal / below / below-or-equal), frequency, range, "Alert on no data", group-by, "Notify by group", notifiers. If the query returns a chart, the monitor alerts if any point crosses; if a table, if any numeric value crosses. Warning when `bin_auto` is used ("use bin to ensure the preview gives an accurate picture of future performance").
  - **Time series threshold lines:** dashed horizontal line in a chosen color; optional shading **Above/Below** the threshold; tooltip gains a "Threshold" row and marks crossing values. "Thresholds on dashboard charts are visual only. They don't send notifications." Threshold section shows "Run the query to set a threshold" before results exist. Supports units (time, data size, percent, currency).
  - **Query timeline (changelog):** annotations from the dataset render directly on the timeline (deploys/incidents line up with events); the timeline is linked to the results table — a violet band marks the time span of rows in view and tracks scrolling; a hatched region shows where the query match limit truncated results (with hover explanation); drag the band to scrub the table.
  - **Dataset fields:** fields not seen in 30 days show a **STALE** badge.
  - **Disabled monitors:** show a banner with one-click re-enable. Monitor limit reached: editor offers upgrade/contact instead of a dead end.
- **Key flows:** query → save as dashboard tile → convert to threshold/anomaly/match monitor → preview against history → set notifiers → monitor detail shows run history + status.
- **Notable UI patterns:**
  - **Run history table with explicit Status column and notification recipients** is exactly the "why didn't I get paged?" debugger. Also mirrors "alert timeline" for Cadelora's alert history.
  - **Truncation is visible** (hatched band with hover explanation) rather than silently dropping results — critical for Cadelora's **partial** state on lists/logs.
  - **STALE badge on fields** — a lightweight precedent for "no recent data" tagging.
  - **Shading where the series crosses a threshold**, plus threshold row in tooltips.
  - **One-click re-enable banner** for disabled monitors; **no dead ends** at limits.
- **Borrow for Cadelora:**
  - The threshold chart for QuotaGuard should draw dashed lines at 70/85/95% with shaded "above threshold" regions and tooltip rows showing the threshold, and a **3× baseline band** (e.g. shaded band = mean × 3) for the spike rule.
  - Add an **Alert history** tab on the alert rule page: each evaluation run with timestamp, observed value, status (Normal / Warn / Alert / No data / Unknown), and channels notified.
  - Show truncation explicitly in `/jobs` and log viewers: "Showing first 500 of 12,480 matches — refine filters" plus a hatched histogram region.
  - Render lifecycle **annotations** (cancellations, dead-letter redrives, deploy/version markers, quota blocks) on any job/queue timeline.
- **Avoid / gaps:** Axiom's `bin_auto` warning and APL specifics are not relevant. The "visual-only thresholds" distinction must be made loudly in Cadelora too — label chart threshold lines "visual guide only — no alerts from this chart" so users don't assume a drawn line fires anything.
- **Sources:** https://axiom.co/docs/monitor-data/threshold-monitors · https://axiom.co/docs/monitor-data/anomaly-monitors · https://axiom.co/docs/monitor-data/monitors · https://axiom.co/docs/dashboard-elements/time-series · https://axiom.co/docs/query-data/datasets · https://axiom.co/changelog · https://axiom.co/platform/dashboard-alerts

---

### 7. Better Stack (logs, uptime, status pages) — https://betterstack.com/docs/uptime/getting-started-with-status-pages/

- **Console summary:** Suitesque product (logs, uptime/incidents, on-call, status pages, errors, RUM) with a common "monitors → incidents → status pages" spine. The uptime/incident product is the closest to Cadelora's `/status`.
- **Navigation & IA:** Docs IA reveals the product IA: On-call & alerting → Incident management → Monitoring (monitor types incl. Heartbeats) → Status pages (Structure / Look & feel / Subscriptions) → Incidents API. Status page editor is tabbed (**Structure**, **Look & feel**, etc.).
- **Key screens:**
  - **Heartbeat monitor setup:** Name → "Expect a heartbeat every" → grace period → on-call escalation settings → Create → copy secret URL on the heartbeat detail page. **"The heartbeat remains in a 'Pending' state until the first request is received"**; the monitoring period starts from the first heartbeat. Failure reporting via `/fail` suffix, and exit code + output can be posted to the URL.
  - **Status page Structure tab:** "Displayed components" list of resource cards (monitors, heartbeats, third-party services) added via a **Search to add resources** dropdown; drag cards to reorder; expand a card to edit **Public name**, description, **Widget type**; **Add section** to group; Save changes.
  - **Widgets:** `response_times` chart widget available for monitors and log-based charts; status history; chart widgets.
  - **Status page subscriptions:** E-mail, Webhook, RSS, JSON API status, Slack, Teams.
  - **Public page:** logo/company name top-left, website URL, dark mode, interactive charts, announcements embedded into your own site, embeddable status badge.
  - **Incidents:** incident detail with timeline, comments, grouping; severities; escalation policies.
- **Key flows:** create monitors/heartbeats → Status pages → Create status page → subdomain → personalization → Structure tab (add resources, reorder, rename, pick widgets) → publish → post incident updates → subscribe.
- **Notable UI patterns:**
  - **"Pending" for never-yet-reported resources** is a distinct state from "up" and from "down" — directly maps to Cadelora's **unknown** for workers/schedules that have never checked in or jobs with no attempts yet (vs. **empty**, which is "no items").
  - **Public name ≠ internal name** on status page components (alias per component). Essential for customer-facing `/status` where internal job/queue names are jargon.
  - **Resource-card list with drag-to-reorder and inline expand** for editing the public page structure — much more legible than a modal per component.
  - **Widget type per component** (uptime bar vs. response-time chart vs. manual status).
  - **Heartbeat detail shows the secret URL prominently** with copy affordance.
- **Borrow for Cadelora:**
  - `/status` should be composed from **components** mapped to internal signals (queue, worker pool, scheduler, billing, API) with separate **public name** and optional description; support sections (e.g. "Execution", "Scheduling", "Billing") and drag-reorder.
  - For each component let the admin choose a widget: **uptime bars** (SLA history) and/or a **job duration / queue wait chart**.
  - Use `Pending` (never reported) distinctly from `Unknown` (no data after timeout) and `Operational`.
  - On `/schedules` and `/workers`, show a one-click copy for the heartbeat/worker token and a "Waiting for first check-in" state.
- **Avoid / gaps:** Better Stack's incident-management layer (on-call rotations, escalation policies) is broader than Cadelora; don't import on-call scheduling. The status page editor's tab split (Structure vs Look & feel) is good but the docs page is huge — in Cadelora keep the editor to one page with two tabs.
- **Sources:** https://betterstack.com/docs/uptime/getting-started-with-status-pages · https://betterstack.com/docs/uptime/cron-and-heartbeat-monitor/ · https://betterstack.com/docs/uptime/working-with-status-pages/widget-types · https://betterstack.com/docs/uptime/incident-details/ · https://betterstack.com/docs/uptime/working-with-incidents/ · https://betterstack.com/status-page

---

### 8. Sumo Logic — https://help.sumologic.com/docs/search/get-started-with-search/search-page

- **Console summary:** Log-search console with a pipeline query language (keyword | operator | operator…), a histogram on top of results, and tabs for Messages / Aggregates / Summarize.
- **Navigation & IA:** Logs → Log Search; dashboards; monitors. The search page is lettered A–R in docs: search text box (with recent searches clock icon), time range, start, histogram, search details, messages, aggregates, export, chart options, display options, add-to-dashboard, expand/hide.
- **Key screens:**
  - **Search page:** query box with auto-saved previously run searches and a "Query detected" hint when you've edited but not pressed Enter; histogram with **stacked bars colored by log level** (FATAL/ERROR/WARN/INFO/DEBUG/OTHERS) and an interactive legend (click to isolate a level, shift-click for multiple); Messages tab; Aggregates tab; chart view.
  - **Histogram brush:** select a contiguous set of bars to filter the Messages tab only; X clears; Shift-click opens a new search tab for that range; "Hide histogram" toggle.
  - **Log Message Inspector** and **Field Browser** for showing/hiding parsed fields.
  - **Search Details:** session, status, elapsed time, results, raw count, search expression, and a **search load indicator**; estimated vs actual data scanned for infrequent partitions.
- **Key flows:** type keyword or `*` → Enter/Start → results stream in newest-first → inspect histogram log-level distribution → click legend to isolate ERROR → brush a time range → inspect messages → chart aggregates → Add to Dashboard.
- **Notable UI patterns:**
  - **Log-level distribution as stacked histogram + clickable legend** is a compact way to show severity mix over time without a separate chart.
  - **Explicit "Query detected" state** (edited but not run) prevents the classic "why didn't results change?" confusion.
  - **Search details panel** (elapsed, raw count, load, scanned bytes) gives feedback during long queries — a natural home for Cadelora's **loading** and **partial** feedback.
  - **Brush-to-filter results without rerunning the query**; shift-click to open in a new tab.
- **Borrow for Cadelora:**
  - In the job log viewer, color-code severity and offer a clickable level legend; let users brush a time range on the timeline to filter log lines to that window (client-side, no requery).
  - Show a live query status strip for log/search fetches: "scanning… 12,000 rows examined, 340 matched, 50 returned" → then settle into "complete" or "timed out at 10s — partial results shown".
  - Show an explicit **"Filters changed — press Apply"** affordance if `/jobs` filters are staged rather than instant.
- **Avoid / gaps:** the lettered A–R toolbar is feature-dense; Cadelora's log viewer needs at most: level legend, search-in-logs, time-range brush, wrap toggle, download. The pipe-language is out of scope.
- **Sources:** https://help.sumologic.com/docs/search/get-started-with-search/search-page · https://help.sumologic.com/docs/search/get-started-with-search/search-page/log-level · https://help.sumologic.com/docs/search/get-started-with-search/search-page/change-time-range-in-histogram · https://help.sumologic.com/docs/search/get-started-with-search/search-basics/about-search-basics

---

### 9. Splunk — https://help.splunk.com/en/splunk-cloud-platform/search/search-manual

- **Console summary:** Search-app console: Search bar + time-range picker + **Timeline** histogram + Fields sidebar (Selected / Interesting fields) + Events viewer, with tabs Events / Patterns / Statistics / Visualization. "Save As" promotes a search to Report, Dashboard panel, Alert, or Event type.
- **Navigation & IA:** Apps bar: Search, Datasets, Reports, Alerts, Dashboards. Search Summary page on login shows How to Search, What to Search (data you're authorized to see), and Search History panels.
- **Key screens:**
  - **New Search view:** timeline (counts per time bucket; hover shows count; click drills down into that range; double-click reruns the search over that range; zoom to selection; linear vs log scale; compact vs full; legend says "1 hour per column"), Fields sidebar, Events viewer (matching terms highlighted; List / Table / Format views; default newest first).
  - **_time accelerator:** click an event's timestamp to get Before this time / After this time / At this time / ±N surrounding-events search shortcuts.
  - **Job status bar** and Save As menu.
  - **Alerts:** saved searches on schedules with trigger conditions, actions, throttling (standard Splunk alerting).
- **Key flows:** search → timeline reveals spike → click/double-click bar to narrow time → expand event → inspect fields → _time accelerator for nearby events → Save As alert/report/dashboard.
- **Notable UI patterns:**
  - **Timeline as both overview and filter control** — clicking filters existing results; double-clicking re-runs the search over that window. The legend states the bucket size in human terms ("1 hour per column"), which is essential for interpreting a spike.
  - **Before/After/At/nearby accelerators** on timestamps — a great pattern for "what else happened around this job failure?"
  - **Fields sidebar split into Selected vs Interesting** (fields Splunk thinks are worth looking at vs. fields the user pinned).
  - **What to Search panel** on the landing page: tells new users what data they can actually see. Maps to a good empty state on `/jobs` ("No jobs yet — here's how jobs arrive: API, schedule, batch").
- **Borrow for Cadelora:**
  - On `/jobs/:jobId`, show a compact event histogram across the job's lifetime and attempts; clicking an attempt bar filters the log view to that attempt's window; label bucket size ("1 bar = 10s").
  - Offer "nearby events" on every timeline timestamp: other jobs in the same queue, same worker, same tenant, same batch within ±N seconds. This is one of the highest-value debugging affordances for a job runner (e.g. "did the whole worker die at 10:42:03?").
  - Always label the histogram's time-per-bar.
- **Avoid / gaps:** Splunk's SPL-first UX and the Search Summary page are legacy-heavy; Cadelora should not have a search-language surface. The "Events / Patterns / Statistics / Visualization" tab quartet is overkill.
- **Sources:** https://help.splunk.com/en/splunk-cloud-platform/search/search-manual · https://help.splunk.com/en/splunk-cloud-platform/search/search-tutorial/10.5.2605/part-4-searching-the-tutorial-data/basic-searches-and-search-results · https://help.splunk.com/en?resourceId=Splunk_Search_Usethetimeline · https://help.splunk.com/en?resourceId=SplunkCloud_Search_Usetimeaccelerators · https://help.splunk.com/en/splunk-style-guide/splunk-terminology-and-trademarks/splunk-web-terminology

---

### 10. Elastic Kibana — https://www.elastic.co/docs/explore-analyze/discover

- **Console summary:** **Discover** is the log/event exploration app: data view + time range + query bar (KQL or ES|QL) + filter pills + field list + results table, with a chart when the data allows.
- **Navigation & IA:** Data view selector (top-left), search bar, filter bar, field list (left), chart + results table (center), document flyout, time picker + refresh (top-right). Tabs for multiple Discover sessions (newer versions).
- **Key screens:**
  - **Discover:** as-you-type KQL suggestions (fields, values, operators); **Add filter** dialog that builds filter **pills** (disable/edit/delete/pin); fields list with **Recommended fields** for logs (`log.level`, `service.name`, `host.name`); click a field to see top 10 values and "Add breakdown" to split the chart; expand a document to see all fields and add/remove filters from values.
  - **Surrounding documents:** "View surrounding documents" for documents before/after a given event; "View single document" for a bookmarkable page.
  - **Time picker:** quick ranges, relative/absolute/now, **recently used ranges**, **refresh every** (auto-refresh frequency); click a bar or drag on the histogram to zoom.
  - **Saved searches / sessions:** Save stores query, filters, columns, sort order, data view, chart breakdown field, and interval; tags optional.
- **Key flows:** select data view + time range → KQL or Add filter → inspect histogram → expand doc → surrounding docs → save session.
- **Notable UI patterns:**
  - **Filter pills** are the most legible filter UI of any tool surveyed: each active filter is a removable chip, visually distinct from the free-text query. Maps directly to Cadelora's `/jobs?state=failed&queue=billing` filters.
  - **Surrounding documents** ("what happened just before/after this log line") — directly reusable in Cadelora's log viewer.
  - **Refresh-every** control with an explicit interval — the manual cousin of live SSE; useful when users don't want a streaming list.
  - **Recently used date ranges** and relative ranges.
  - **Recommended fields** group for first-time use.
- **Borrow for Cadelora:**
  - Use filter pills for all list filters (`/jobs`, `/attempts`, `/dead-letters`, `/settings/audit`), each removable, with a "Clear all" and a URL-synced query string.
  - Log viewer gets "Show surrounding lines" / "Jump to ±5s" from any selected line, and a "Live tail / Pause / Refresh every Ns" control trio.
  - `/settings/audit` should persist column + filter configuration as saved views the way Discover sessions do.
- **Avoid / gaps:** KQL/ES|QL dual modes and index-pattern concepts are irrelevant. Kibana's density (hundreds of fields) is a warning: Cadelora should curate a short field list per view rather than dumping every job attribute.
- **Sources:** https://www.elastic.co/docs/explore-analyze/discover · https://www.elastic.co/docs/explore-analyze/discover/search-and-filter-classic · https://www.elastic.co/docs/explore-analyze/discover/explore-fields · https://www.elastic.co/guide/en/kibana/8.16/discover-get-started.html

---

### 11. Sentry — https://docs.sentry.io/product/issues/issue-details/

- **Console summary:** Issue-stream → Issue-details console. The best reference for *one item with a long life and many occurrences*: header, event graph, sidebar activity, main event evidence. Cadelora's `/jobs/:jobId` (one job, many attempts) is structurally the same shape.
- **Navigation & IA:** Org → Project → Issues (stream with saved **Views** in the sidebar) → Issue Details. Issue Details layout: **header** (title, event/user counts, workflow actions: assign, priority, resolve/archive, subscribe, share) → **event graph** with search/env/time filters and tag previews → **sidebar** (first/last seen, first/last release, activity log, comments, participants/viewers, similar/merged issues) → **main event** (highlights, stack trace, breadcrumbs, logs, trace preview, request, tags, contexts, attachments, grouping info).
- **Key screens:**
  - **Issue stream + Issue Views:** a view is defined by search query + sort + project/environment/time filters. Changing filters without saving shows a **purple dot** next to the view; buttons **Save**, **Save as new view**, **Reset**. Views are org-visible, starrable, reorderable by drag, renameable, shareable by link.
  - **Issue Details:** **Event Navigation** picks a "Recommended" event by Recency (≤7 days old), Relevance (matches your search), Content (has replay/profile/trace); skip to first/latest; **View More Events**; chronological next/prev respecting current filters. Trends & aggregates graph with event/user count toggle and release/feature-flag overlays; tags summary next to the graph. Activities sidebar is a **chronological lifetime of the issue**: assignments, regressions, escalations, comments, plus viewers.
  - **Alerts:** org-level; each alert = issue sources + event triggers + filters + actions + **throttling**. Alert detail page shows "a high level chart of how often the Alert has run, a list of the most recent runs, the configuration, and connected monitors." Toggle on/off from the list.
- **Key flows:** triage from view → open issue → filter event graph by env/time/search → step through events chronologically → inspect event evidence → resolve/assign/subscribe; activity sidebar records the whole story. Alerts: create → configure triggers/filters/actions/throttle → detail page with run chart + recent runs.
- **Notable UI patterns:**
  - **"Recommended event" with explicit criteria** — when there are many attempts/occurrences, don't default to the first or last; pick the most *informative* one (e.g. latest failed attempt with logs, else latest attempt) and say so ("Showing attempt 3 of 5 — latest with logs").
  - **Unsaved-view indicator (purple dot) + Save / Save as new / Reset** is the cleanest solution to "my filters diverged from the saved view".
  - **Activity sidebar = chronological lifetime** of the item (state changes, assignments, comments) — Cadelora's job timeline should be this, interleaved with attempts.
  - **Event graph respects all filters** and previews tags alongside.
  - **Alert detail includes run chart + recent runs** (not just config).
  - **Subscribe (bell) per issue** with separate personal notification preferences.
- **Borrow for Cadelora:**
  - `/jobs/:jobId` layout: header (job type/ID, state badge, key actions incl. CancelJob) → **attempt graph / lifetime histogram** (bars colored by attempt outcome, overlay markers for retries, fence rejections, cancellations, redrives) → sidebar with first/last seen, queue, tenant, schedule/batch provenance, **activity log** (state transitions, who cancelled, redrive events, comments/notes) → main area = selected attempt evidence (fence token, worker, lease window, error, logs).
  - Adopt **"Recommended attempt"** selection: prefer the latest attempt that has logs/error evidence; expose first / prev / next / latest buttons and an attempt picker; all navigation respects filters.
  - Saved views on `/jobs` and `/attempts` with the purple-dot unsaved indicator and Save / Save as new / Reset.
  - Alert rule detail page = run-frequency chart + recent runs table + config + connected thresholds/targets.
- **Avoid / gaps:** Sentry's stack-trace/grouping machinery and "similar issues / merged issues" are not needed. The "Seer" AI section and viewer presence ("who viewed this") are nice-to-have and easy to cut. Don't replicate the 10+ collapsible sections of event evidence; Cadelora needs ~5 (summary, fence/lease, error, logs, payload/result).
- **Sources:** https://docs.sentry.io/product/issues/issue-details/ · https://docs.sentry.io/product/issues/issue-views/ · https://docs.sentry.io/product/monitors-and-alerts/alerts/ · https://docs.sentry.io/product/issues/issue-details/breadcrumbs/

---

### 12. Bugsnag — https://docs.bugsnag.com/product/error-status-and-actions

- **Console summary:** Inbox / Timeline console for errors. The Inbox is a triage list; the **Timeline** is a time-series pivot of error volume; the error detail page shows events with breadcrumbs and metadata tabs.
- **Navigation & IA:** Inbox, Timeline (with a `Errors` pivot), Releases, Performance; error detail has a left sidebar of actions + event details.
- **Key screens:**
  - **Error statuses as filters:** *Introduced today* (new in last 24h), *Open* (not fixed/snoozed/ignored), *For review* (open awaiting triage), *Assigned to me*, *Assigned to anyone*, *Issue created* (linked to tracker), *Fixed* (events still collected), *Snoozed* (temporarily ignored until a condition), *Ignored* (indefinite, reopen manually). Each has a query equivalent (`status:new`, `status:open`, `assigned to:me`, `has linked issue:true`…).
  - **Floating error actions bar** appears when one or more errors are selected in the Inbox/Timeline; error actions also live in the detail sidebar. Keyboard shortcuts: `?` opens the shortcut sheet; `@` assign, `!` create issue, `shift+d` discard, `#` delete.
  - **Search bar elements:** release-stage filter, release/version filter, severity filter, search box (`/` focuses), date & time filter with quick filters 1h/3h/1d/7d/30d, **saved filtersets**. Search builder tabs: Stacktrace, Workflow, User, Environment, Custom filters. Free text understands class names, filenames, emails.
  - **Error detail:** event details with breadcrumbs (timeline leading up to the error), metadata tabs, custom metadata sections shown as tabs.
- **Key flows:** Inbox → filter/status view → select one or many → floating action bar (assign, snooze, ignore, link issue) → open error → step through events → breadcrumbs → custom metadata tabs.
- **Notable UI patterns:**
  - **Snoozed vs. Ignored vs. Fixed vs. For review** — four different "not now" states with precise semantics; "Fixed" and "Snoozed" keep collecting events, "Ignored" is indefinite. For Cadelora, the analogue is on alerts/rules (mute vs. disable) and on dead letters (park vs. discard), not on jobs.
  - **Floating bulk-action bar** on selection — much better than a persistent toolbar for list triage.
  - **`?` shortcut sheet** and single-key shortcuts on a list — great for power users, provided the same actions are reachable via a visible menu.
  - **Breadcrumbs as a pre-error timeline** — Cadelora's attempt timeline is exactly a "breadcrumbs" sequence; render it as a compact vertical list with icons, timestamps, and expandable detail.
  - **Search builder tabs** as an alternative to free-text syntax: pick category → field → value.
- **Borrow for Cadelora:**
  - Add a `?` keyboard-shortcut overlay and list shortcuts (e.g. `c` cancel selected job, `/` focus filter, `j/k` move, `Enter` open).
  - Bulk-action bar on `/dead-letters` and `/jobs` selection (redrive selected with typed confirm, cancel selected, export).
  - For the attempt timeline, order events **chronologically with relative offsets** (`+0ms`, `+1.2s`) and icons per event type; expandable detail.
  - Offer a simple **filter builder** (field / operator / value) alongside pills for `/attempts` and `/settings/audit`.
- **Avoid / gaps:** Bugsnag's "release stage" and "saved filtersets" pluralism is fine, but don't let saved views multiply without an "All views" management page. Email commands (`@issue`, `@delete`) are out of scope.
- **Sources:** https://docs.bugsnag.com/product/error-status-and-actions · https://docs.bugsnag.com/product/searching-dashboard · https://docs.bugsnag.com/product/pivot-table/ · https://docs.bugsnag.com/platforms/javascript/customizing-error-reports/

---

### 13. Rollbar — https://docs.rollbar.com/docs/the-item-detail-page-video

- **Console summary:** Project/item-centric error console: Dashboard (cards) → Items list → **Item Detail** (context graphs, stack trace, Summary, Occurrences tabs). Rollbar's docs are unusually explicit about the item/occurrence relationship, which is the same as Cadelora's job/attempt relationship.
- **Navigation & IA:** Dashboard cards (Welcome, Occurrences, Projects, Integrations, Team, Users; card visibility toggled in top menu or per-card ⋮) → Project dashboard → Items → Item Detail (Detail / Summary / Occurrences tabs) → Occurrence detail (JSON).
- **Key screens:**
  - **Item Detail:** full-width **context graphs** at the top (occurrences, affected IPs, affected users over time; timeframe filter), then stack trace; header carries breadcrumbs (project + item #), SDK, editable title, and an **action bar** (mute/unmute notifications, assign owner, create/link ticket, Root Cause & History, copy link); **context statistics displayed horizontally** beneath the header. Tabs: **Detail**, **Summary** (summarized info across occurrences), **Occurrences** (table; click timestamp to open occurrence; Params table; JSON button for raw payload with dot-notation).
  - **Occurrence navigation:** first opened shows the latest occurrence; a **Latest** button reloads it; **Previous / Next** cycle occurrences.
  - **Root Cause & History panel:** comments + change history; typing `@` mentions users and adds them to **Watchers** (second tab in the panel). Permanently visible on desktop, accessible via button on mobile/tablet.
  - **Slide-overs** for Occurrences list, Affected IPs, Affected People.
  - **Status model:** Active (on dashboard, notifies on first occurrence and threshold crossings), Resolved (notify if re-appears), Muted (hidden from dashboard, still searchable/indexed). Severity levels: Critical, Error, Warning, Info, Debug.
  - **RQL** for ad-hoc SQL-like queries over `item_occurrence` and `deploy` (Analyze add-on).
- **Key flows:** Items list → filter by level/owner/status/environment/date/activated → Item Detail → context graph → occurrence → prev/next/latest → JSON → Root Cause & History.
- **Notable UI patterns:**
  - **"Latest / Previous / Next" occurrence stepper** — for Cadelora attempts: jump to latest attempt, step through attempts, always show which one is displayed.
  - **Context stats laid out horizontally** under the header to reduce vertical scrolling so graphs + evidence are visible above the fold (the changelog explicitly says they reduced page height for this reason).
  - **`@` mentions create watchers** — cheap subscription model on a specific job.
  - **Raw JSON button** as "ultimate source of truth" with dot-notation for field paths.
  - **Deploy markers** on context graphs ("activations and deploys").
- **Borrow for Cadelora:**
  - On `/jobs/:jobId`: a compact horizontal stat row (created, started, duration, attempts, fence epoch, next retry) directly under the header; then attempt/occurrence graph; then selected attempt with **Latest / Prev / Next** and a raw-JSON toggle.
  - Add watchers/notes with `@` mentions on a job for incident coordination ("I'm looking at this").
  - Mark redrives/deploys/cancellations on the attempt graph as annotations.
- **Avoid / gaps:** Rollbar's RQL and Summary tab are extra; the JSON toggle is enough for "raw". The slide-over for occurrences is less discoverable than an inline tab — Sentry's tab approach is better for Cadelora.
- **Sources:** https://rollbar.com/blog/item-detail-updates · https://rollbar.com/blog/item-detail-page-update-details · https://docs.rollbar.com/docs/viewing-rollbar-occurrence-data · https://docs.rollbar.com/docs/rollbar-terminology · https://docs.rollbar.com/docs/search-items · https://docs.rollbar.com/docs/dashboard · https://docs.rollbar.com/docs/rql

---

### 14. GlitchTip — https://glitchtip.com/

- **Console summary:** Open-source, Sentry-API-compatible error tracker (Django + PostgreSQL, Angular frontend). Deliberately simpler than Sentry: issues list with event counts, issue detail with stack trace + context, uptime checks, basic performance, OTLP logs.
- **Navigation & IA:** Org → Projects → Issues (filterable by project and other parameters) → Issue detail. Also Uptime, Performance, Logs, Settings. It reuses Sentry SDKs, so the DSN lives in project settings and the onboarding page mirrors Sentry's "set up your project" flow.
- **Key screens:**
  - **Issues list:** rows with error title, event count, environment; filters by project.
  - **Issue detail:** stack trace with source context, breadcrumbs/context, environment; resolve/ignore/merge.
  - **Project settings:** DSN, teams/members.
  - **Empty states:** a brand-new org goes Create organization → Create project → project setup/DSN page; issues list shows a setup tutorial for the chosen platform.
- **Key flows:** create org → create project → copy DSN → send event → Issues list → Issue detail → resolve/ignore/merge.
- **Notable UI patterns:**
  - **Self-hosted simplicity as a design value:** one app + one PostgreSQL database; this is the closest philosophical cousin to Cadelora (self-hosted, PostgreSQL-backed). Its UI demonstrates that a credible monitoring console does not need 40 screens.
  - **First-run onboarding is a linear wizard** (org → project → DSN → wait for first event), and the empty issues list doubles as setup guidance.
  - **Sentry-compatible where it matters** (API, SDK protocol, UI vocabulary), so users can transfer mental models.
- **Borrow for Cadelora:**
  - Adopt the "empty state = setup guidance" rule: an empty `/jobs` on a fresh install should show the three ways to create work (API call snippet, schedule, batch) and a "waiting for first job" indicator, not just "No data".
  - Keep the console lean: Cadelora's 12 routes are already more than GlitchTip's; resist adding more top-level nav.
  - Publish a "waiting for first check-in / first job" state that auto-updates when data arrives (the GlitchTip test flow is "run script → issue is there").
- **Avoid / gaps:** GlitchTip's grouping is weaker than Sentry's and its release/regression views are thin (third-party comparison). The lesson is that *any* grouping or aggregation Cadelora does (e.g. "error class rollups", "dead-letter reasons") needs explicit identity rules, or it will split/merge wrongly. GlitchTip lacks issue activity history — Cadelora's job timeline must be richer than this.
- **Sources:** https://glitchtip.com/ · https://glitchtip.com/documentation/integrations · https://glitchtip.com/sdkdocs/all-sdks · https://betterstack.com/community/comparisons/sentry-vs-glitchtip · https://gitlab.com/glitchtip/glitchtip-frontend

---

### 15. Checkly — https://www.checklyhq.com/docs/concepts/results/

- **Console summary:** Synthetic monitoring console organized around **checks → results (per run, per location) → alerts → incidents**. The check overview page and the result page are the two screens Cadelora's `/schedules/:id`-style views should study.
- **Navigation & IA:** Checks list (dashboard) → Check overview (Summary, **Monitoring results chart**, **Monitoring results sidebar**, Performance) → individual Check result (with a location switcher sidebar and, when retries exist, a run dropdown). Alerts table on the check overview; alert channels under Account settings; **Retries & Alerting** tab per check; alert notification log.
- **Key screens:**
  - **Check overview:** Summary section (metrics update with the selected timeframe and locations; **retried runs do not influence the summary — only final results**). **Monitoring results chart:** each bar is a slice of the selected period; hover a bar to see all runs in that slice; **click a bar to filter the result list in the right sidebar**. **Monitoring results sidebar:** results broken down per check run and location; when retries are enabled an extra icon marks results with multiple runs. **Performance** charts (duration, load timings, error-type breakdown, response-time breakdown per step/location).
  - **Check result page:** results from multiple locations when using parallel scheduling; navigate locations via the sidebar. With retries, a **dropdown** lists the runs in that result: the initial failed attempt and the final result (which may have failed or succeeded) — selecting a run shows all data/assets for that attempt.
  - **Retries & Alerting tab:** alert channels subscribed, alert settings override; **Alerts table** lists every alert generated for the check (Failed / Recovered) with a **Notifications** count column; clicking opens the **alert notification log** with per-notification **Delivery status** and **Notification result** (receiver's response or error). **Test alert channel** button (rate-limited, shows wait time).
  - **Alert states & transitions:** passing ✅, degraded ⚠️, failing ❌. Threshold alerting ("alert after 2 failures" or "after 5 minutes of failures", reminders). Transitions have named codes (`ALERT_FAILURE`, `ALERT_DEGRADED_REMAIN`, `ALERT_DEGRADED_FAILURE` as escalation, `ALERT_FAILURE_DEGRADED` as de-escalation, `ALERT_RECOVERY`, `ALERT_DEGRADED_RECOVERY`). Recovery is only sent if a failure/degraded alert was previously sent (or channel was muted/unsubscribed — then recovery-only). Alert settings inheritance: account → group → check.
- **Key flows:** check fails → result contains multiple runs → open result → pick run from dropdown → inspect assets → Alerts table shows generated alert + notification count → notification log shows delivery status/result. Configure threshold: "alert on 2nd failure" or "after 5 min of failures"; test channel; mute check/group; maintenance window.
- **Notable UI patterns:**
  - **Retry-as-sub-attempts:** one result contains N runs (initial failure + retry) and the UI lets you switch between them *within* the result. This is the exact structure Cadelora needs: a job attempt may have multiple lease/fence epochs (worker A lease expires → worker B picks it up). Model "attempt → lease epochs" and expose an epoch dropdown.
  - **Click a bar in the results chart to filter the sidebar** — chart and list are linked both ways.
  - **Summary uses final results only, retries excluded** — Cadelora's SLA/uptime math must state whether retries count (they shouldn't for "job success rate" on `/status`; they should for "attempt failure rate").
  - **Alerts table + Notifications column + notification log with delivery result** is the best "why didn't the alert arrive" UX surveyed.
  - **Degraded is a first-class state** between passing and failing (with explicit escalation/de-escalation alerts).
  - **Thresholds are phrased in human terms** ("alert after 2 failures", "after 5 minutes of failures").
  - **Test alert channel** with visible rate limit.
  - **Mute is separate from threshold**: "if the check is muted, no alerts are sent at all."
- **Borrow for Cadelora:**
  - `/jobs/:jobId`: group attempts by **attempt → fence epoch**; render epochs in a dropdown/segmented control inside the attempt detail; show which epoch is "current lease holder", which were fenced out (superseded), and why (lease expired, heartbeat lost, fence rejected).
  - Attempt timeline chart: bars per time slice colored by outcome; **clicking a bar filters the attempt list** to that slice; hovering shows all attempts in the slice.
  - Alert rule UI phrased plainly: "Alert after **3 consecutive** window breaches" / "Alert when spend is **above 85%**" / "Alert when job starts exceed **3× the 7-day median** for 2 consecutive windows". Show the resulting sentence live as the user edits.
  - Alert rule detail: Alerts table (when fired, which channels, delivery status + receiver response), recent runs, and a "Send test notification" button with cooldown.
  - Add **Degraded** semantics for Cadelora: 70% = informational, 85% = degraded/warning, 95% = critical; and show degraded as a distinct badge on `/status` ("Partially degraded service") when a quota is at 85%.
  - Show whether the SLA metric includes retries ("Success rate excludes retried attempts that later succeeded").
- **Avoid / gaps:** Checkly's multi-location results and "location-based escalation" are irrelevant. The alert-transition matrix is complex — Cadelora needs only a small subset: normal → pending → firing → resolved, plus muted.
- **Sources:** https://www.checklyhq.com/docs/concepts/results/ · https://www.checklyhq.com/docs/communicate/alerts/overview/ · https://www.checklyhq.com/docs/communicate/alerts/configuration/ · https://www.checklyhq.com/docs/communicate/alerts/notification-log/ · https://www.checklyhq.com/changelog/

---

### 16. Pingdom — https://www.pingdom.com/

- **Console summary:** Classic uptime/transaction/page-speed console (SolarWinds). Check list with current status, last response time, uptime % and downtime windows; check detail with reports (uptime %, outage log, response-time graph, location breakdown).
- **Navigation & IA:** Uptime → Add new → Uptime check; check detail tabs incl. Reports; Reports → Uptime. Alert contacts/policies under settings; public status pages.
- **Key screens:**
  - **Uptime list:** each check shows current status, last test time, response time (ms), last downtime window, resolution (minutes). Check states visible to consumers: **Up, Down, Unconfirmed down, Unknown, Paused**.
  - **Uptime report:** uptime percentage for the period; **outage log** (each downtime event with start time, duration, response time at detection); response-time graph; location breakdown.
  - **Public status page** (e.g. status.pingdom.com): grouped components with per-component status, "All systems are go" headline, "Previous Incidents / Past notices" with a 7-day lookback, support link.
- **Key flows:** create check → runs → "Checking" status for the first few minutes → reports → outage log → public status page.
- **Notable UI patterns:**
  - **"Unconfirmed down"** is a great named state: a probe failure that hasn't been confirmed by a second location/retry. Cadelora analogue: **Suspect** / **Unconfirmed** when a worker stops heartbeating but the lease hasn't expired yet (i.e. the job may still be running) — distinct from `Unknown` (we truly can't tell) and from `Failed`.
  - **"Checking" (initial) state** while a new check has no results yet.
  - **Outage log as a first-class table** (start, duration, response at detection) — Cadelora's `/status` history should list incidents with start, duration, affected component, and impact.
  - **Response time at detection** — the metric value at the moment of failure. For Cadelora: the cost % or queue depth at the moment a threshold fired.
- **Borrow for Cadelora:**
  - Name and render a **"Pending confirmation"** job state when a lease is expired-but-not-yet-reclaimed or when a worker is missing heartbeats but the fence has not yet been verified; show "last heartbeat 42s ago — confirming" with the countdown to lease expiry.
  - `/status` incident history rows: start, resolved, duration, affected components, current status (Investigating/Identified/Monitoring/Resolved), and a stable permalink per incident.
  - Store and show "value at detection" on every threshold alert ("fired at 96.2% spend, cap $500").
- **Avoid / gaps:** Pingdom's UI is widely described as dated and the public status page is basic (one page per org, no password protection per third-party reviews). Don't copy the visual style; copy the state vocabulary.
- **Sources:** https://www.pingdom.com/ · https://status.pingdom.com/ · https://helpmetest.com/blog/pingdom-getting-started · https://bootstrap.build/articles/pingdom-alternatives/ · https://danceparty.ai/integrations/pingdom (status vocabulary)

---

### 17. Statuspage (Atlassian) — https://support.atlassian.com/statuspage/docs/display-historical-uptime-of-components/

- **Console summary:** The reference implementation of public status pages. Admin side: Pages → Components → Incidents (create/manage/backfill) → Templates → Subscribers → Metrics → Embed. Public side: headline status, active incidents, component groups, uptime showcase, incident history, subscribe, `/uptime` page.
- **Navigation & IA:** Admin left sidebar: Incidents, Components, Templates, Subscribers, Metrics, Page settings (incl. Customize page and emails → Colors). Public page: active incidents on top, components in groups, incident history, `/history`, `/uptime`.
- **Key screens:**
  - **Public status page:** headline ("All Systems Operational" style) + active incidents prominently at top with easy subscribe; component groups with per-component statuses; **uptime showcase**: 90 days of colored bars per component (and rolled-up averages for collapsed groups) with a 90-day uptime percentage underneath. Hovering a bar links to the related incident/maintenance that day.
  - **`/uptime` page:** full historical uptime per component, month by month; select component → monthly percentages + daily bars.
  - **Incident create/edit:** incident statuses (Investigating → Identified → Monitoring → Resolved), affected components and their statuses, message, **incident templates** (library, template groups), schedule maintenance, backfill incident, postmortem.
  - **Component edit:** uptime-enabled checkbox ("Display the historical status of this component on my status page"), start date, uptime correction via pencil on the bar or clicking a day → edit hours/minutes of major outage and degraded performance with keyboard up/down arrows.
  - **Top-level status calculation:** derived from component statuses and incident impact.
- **Key flows:** create components → set start date → uptime-enable → create incident with status + affected components → post updates → resolve → history/uptime update automatically. Corrections: edit a day's downtime on the bar.
- **Notable UI patterns (the uptime bar algorithm is worth copying):**
  - **Uptime bars are driven by component states**, not by incidents per se: minutes in **major outage** or **partial outage** only; degraded performance and maintenance are excluded. If you have incidents but don't move components into an outage state, nothing appears on the timeline.
  - **Partial outages are discounted to 30% of major outages** ("partial outage minutes × 0.3"), fixed and not configurable.
  - **Day color ramp:** green → yellow → orange → red by downtime minutes; **any downtime immediately jumps halfway between green and yellow** so a day with any downtime is distinguishable from a clean day; **days with no data are gray**; 1–20 min → toward yellow; 20–40 → toward orange; 40–60 → toward red; ≥60 min fully red.
  - **Editable historical uptime** (click a bar/day → adjust hours/minutes) — acknowledges that status-page state is often wrong and needs correction.
  - **Group roll-up** when collapsed: rolled-up colored bar; hover shows how many components were impacted; click expands.
- **Borrow for Cadelora:**
  - Build `/status` uptime bars on the **exact Statuspage model**: 90 daily bars per component, green→yellow→orange→red ramp, gray for no data, "any downtime ≠ green" rule, 90-day uptime percentage underneath, hover tooltip linking to the incident(s) that day.
  - Compute SLA from Cadelora component states: e.g. "execution" component is in *major outage* when admission or dispatch is failing, *partial outage* when only some queues/tenants are affected, *degraded* when latency/SLO is breached but jobs still complete. Weight partial at 0.3 if following Statuspage; document the formula on the page ("How uptime is calculated").
  - Allow admin **correction** of historical downtime per day (with audit log entry) — necessary because scheduled maintenance or mislabeled incidents otherwise poison the SLA number.
  - **Days with no data must be gray**, never green — this is the honest "unknown" for `/status` history.
- **Avoid / gaps:** Statuspage's paid gating and audience-specific pages are not needed. Custom CSS/JS snippets that reorder the components section above active incidents are a known hack; Cadelora should simply put active incidents at the very top (they're the most urgent thing on the page). Note the docs' caveat that component subscriptions are lost if a component is deleted and recreated — Cadelora should soft-archive components instead.
- **Sources:** https://support.atlassian.com/statuspage/docs/display-historical-uptime-of-components/ · https://support.atlassian.com/statuspage/docs/show-service-status-with-components · https://support.atlassian.com/statuspage/docs/what-is-statuspage · https://support.atlassian.com/statuspage/docs/create-an-incident/ · https://atlassian.com/software/statuspage/features/core

---

### 18. Instatus — https://instatus.com/help/status-page

- **Console summary:** Modern, design-forward status page product with a dashboard (Incidents, Monitors, Status pages, Subscribers) and a polished public page. Minimal vocabulary, strong defaults.
- **Navigation & IA:** Dashboard → project → Incidents / Monitors / Pages; public page types: **Public**, **Private**, **Select audience** (teammates assigned to components they care about). Help IA: status page (components, customize, custom domain, subscribers), incident response (incidents, maintenance, general notices).
- **Key screens:**
  - **Public page:** headline status, components grouped, active incidents, incident history, subscribe (email, SMS, Slack, Teams, webhook, X, RSS…), 90-day uptime bars per component with `showUptime`.
  - **Incident creation:** status (Investigating / Identified / Monitoring / Resolved), title, detailed description, affected components, "started in the past" checkbox, "publish to status page" checkbox. **Add update:** change status, description, affected components, date, and optionally notify subscribers. **Postmortem:** Markdown, dated after the last update, optional notify, appears as the final entry in the incident timeline.
  - **Monitors (built-in):** Website, API, Cron/Heartbeat, Ping, TCP, UDP, DNS, every 30s; assertions; "When a monitor fails: create an incident, publish to status page, or notify page subscribers"; "When a monitor recovers: resolve incident, publish, notify". Monitor detail page with availability/performance over time.
  - **Main status calculation (published):** single component → "Major System Outage"/"Partial System Outage"/"Partially Degraded Service"/"Under Maintenance"/"All Systems Operational"; all same status → "Experiencing Major Outage"/…; 2+ components sharing a non-operational status → most severe shared status wins but is **softened** ("2+ Major Outage" → "Experiencing Partial Outage", "2+ Partial Outage" → "Experiencing Minor Outage"); exactly one component affected → headline **names the component** ("Website Experiencing Major Outage").
- **Key flows:** Add incident (status, title, description, components, publish) → Add update (status change + notify) → Resolve → optional postmortem. Or monitor fails → auto-create incident/publish/notify → recovers → auto-resolve.
- **Notable UI patterns:**
  - **Headline that names the affected component when exactly one is down** ("Billing Experiencing Major Outage") and generalizes when several are — much more informative than a generic "Partial System Outage".
  - **Notify subscribers is a per-update checkbox**, not implicit; you can post an update silently.
  - **Postmortem as the final timeline entry** in the incident's public timeline.
  - **Three page audiences** (public / private / select-audience by component) — a nice model for Cadelora's `/status` if some tenants should see only their components.
  - **"When a monitor fails / recovers" as explicit action pickers** ("create an incident", "publish", "notify") — makes automation legible instead of hidden.
  - **Published formula for the main status** — users can predict what the headline will say.
- **Borrow for Cadelora:**
  - Implement Instatus's headline rules for `/status` (name the single affected component; soften when 2+ share a status), and publish the rule in a "How this page works" footnote.
  - Incident composer: status select (Investigating/Identified/Monitoring/Resolved) + message + affected components + optional postmortem; each update has its own "Notify subscribers" checkbox; incident updates appear as a vertical timeline with status chips, timestamps, and durations between updates.
  - For auto-incidents from thresholds (QuotaGuard 95%, worker pool down), show the automation mapping explicitly in settings: "When a rule fires: create incident / publish to /status / notify subscribers".
- **Avoid / gaps:** Instatus's aesthetic minimalism is worth admiring but the public page still needs an accessible, high-contrast version of the status colors and non-color cues (icons/text) since red/green bars alone fail WCAG 1.4.1. Instatus's own help notes archived components only appear when affected or non-operational — decide explicitly whether Cadelora hides archived components or shows them as "retired".
- **Sources:** https://instatus.com/help/status-page · https://instatus.com/help/status-page.md · https://instatus.com/help/incident-response/incidents · https://instatus.com/help/api · https://instatus.com/help/status-page/main-status · https://instatus.com/help/monitoring

---

### 19. Uptime Kuma — https://uptime.kuma.pet/docs/Status-Page

- **Console summary:** The leading self-hosted (MIT) uptime monitor. Vue dashboard of monitor cards with live status, ping, and a heartbeat bar; status pages with groups, incidents, and maintenance; ~90 notification integrations. The closest OSS cousin to Cadelora's self-hosted ethos.
- **Navigation & IA:** `/dashboard` (monitor list, groups, aggregate status), `/dashboard/:id` (monitor detail), `/status/:slug` (status pages), Maintenance, Status Pages, Settings. Dashboard supports tags/groups, filters (all / not OK / down), and a "compact" cert-expiry toggle (per third-party widget docs mirroring Kuma).
- **Key screens:**
  - **Dashboard:** monitor rows/cards showing status icon, name, ping/response time, uptime %, certificate expiry, and a **heartbeat bar** (last ~100 beats, colored: up green, down red, pending orange, maintenance blue, grey = no data). Clicking a monitor opens detail with response-time chart, uptime stats (24h/7d/30d), and event log.
  - **Monitor states:** `New/Unknown` (added, no heartbeat yet), `Up`, `Down`, `Pending`, `Maintenance`. Group shows a red triangle if any monitor is down.
  - **Status page:** overall status (All Up / Partial Down / All Down / Maintenance), pinned/active incidents at top, groups of monitors with heartbeat bars, **Past Incidents** grouped by date, maintenance boxes with title/description/time window, theme (light/dark/auto), footer, custom CSS, "show tags", "show certificate expiry".
  - **Incident posting:** Create Incident → title, content (Markdown), style (info / warning / danger / primary…), pin to top, active; Edit / Resolve; incident history is cursor-paginated, grouped by date.
  - **Maintenance:** Title + Markdown description shown atop selected status pages; affected monitors displayed in **blue** on dashboard and pages; schedule strategies: single window, recurring day-of-week / day-of-month / interval / cron, manual toggle; timezone picker (defaults to server timezone); Pause/Clone/Edit/Delete.
  - **Status page caching:** public page results cached and refreshed every 5 minutes; "updates won't be as responsive as the dashboard"; newest heartbeat bucket can't serve as "current status" — overall status uses the real latest heartbeat separately.
- **Key flows:** add monitor → wait for first heartbeat (Unknown→Up) → dashboard shows beats → create status page (title, slug, groups, monitors) → post incident (pinned, style) → resolve → appears in Past Incidents. Maintenance: schedule → monitors turn blue → notice on status pages.
- **Notable UI patterns:**
  - **Heartbeat bar** (fixed-width row of colored ticks under each monitor) is the single most copied pattern in uptime UIs — Cadelora's `/schedules`, `/workers`, and `/status` components should all use a beat bar.
  - **Grey beat = "no data recorded"** is explicitly distinguished from red (down). This is the honest representation of **stale/unknown** on a bar.
  - **Status colors are named and finite**: Up/Down/Pending/Maintenance/Unknown. Maintenance is blue and does **not** count as down.
  - **Cache honesty:** the status page is cached 5 minutes and the product says so; "latest bucket ≠ current status". Cadelora's `/status` should state its data freshness ("updated 42s ago; refreshes every 60s").
  - **Incident style is chosen by the admin** (info/warning/danger), separate from the incident lifecycle.
  - **"Past incidents grouped by date"** with cursor pagination — clean, scalable history.
  - **Maintenance has its own entity and color**, and silences notifications.
- **Borrow for Cadelora:**
  - Use the **beat bar** (last 50–100 beats, fixed width, color + tooltip + `aria-label` per beat) on `/schedules`, `/workers`, `/queues`, and `/status` components.
  - Define the finite state palette now: Up=green, Degraded=amber, Down=red, Pending=blue/grey, Maintenance=blue, Unknown/stale=grey with hatch or dashed outline. Never rely on hue alone: pair with icon + text label.
  - `/status` should display "Data freshness: updated 12s ago · refreshes every 60s" and never present cached data as live.
  - Treat **maintenance windows** as first-class (per queue/schedule), showing blue "Under maintenance" and suppressing alerts.
  - Incidents: title + Markdown body + style + pin; resolved incidents in a date-grouped "Past incidents" list.
- **Avoid / gaps:** Uptime Kuma's status page is fully public by default with no built-in password protection (per its own docs), and the 5-minute cache makes incident updates laggy. Cadelora should do auth-scoped status pages properly and push incident updates faster (SSE or short poll). Its dashboard heartbeat bar can get noisy with many monitors — collapse/group by default.
- **Sources:** https://uptime.kuma.pet/docs/Status-Page · https://uptime.kuma.pet/docs/Maintenance · https://uptime.kuma.pet/docs/Internal-API · https://github.com/louislam/uptime-kuma/wiki/Status-Page · https://github.com/louislam/uptime-kuma/pull/7620 · https://deepwiki.com/louislam/uptime-kuma/5-status-pages · https://deepwiki.com/louislam/uptime-kuma/5.2-incident-management · https://uptimekuma.co/wiki/create-a-status-page · https://www.ucartz.com/clients/knowledgebase/1571/Uptime-Kuma-Status-Page-on-Your-Own-Domain-with-Maintenance-Windows.html

---

### 20. Cronitor — https://cronitor.io/docs/cron-job-monitoring (canonical content now served from monitor.io/docs)

> Note: during research, cronitor.io docs pages served canonical content from **monitor.io** (same product/docs, rebranded). URLs below cite both the cronitor.io and monitor.io paths.

- **Console summary:** The closest direct analogue to Cadelora: cron/background-job monitoring with a run-complete-fail state machine, tolerances, performance assertions, alerting, issues, and hosted status pages. Left nav (per the status-pages guide): **Home, Jobs, Checks, Beats, Sites, Status Pages, Issues, Logs, Timeline, Maintenance, Get Started, Settings, Docs, Help**.
- **Navigation & IA:** Product groups in left nav: Jobs (cron), Checks (uptime), Beats (heartbeats), Sites, Status Pages, Issues, Logs, Timeline, Maintenance. Settings → Integrations, Settings → Alerts (notification lists). Each job has a detail page with status, metrics, latest activity (run output + exit code), logs, and alerts.
- **Key screens:**
  - **Job detail / dashboard:** "See the status, metrics, and logs for every run"; "Latest Activity" shows each run's command output and exit code; a **live full-screen dashboard** shows every cron job, queue worker, and scheduled task on a single screen with live updates.
  - **Schedule config UI:** cron syntax / interval ("every 2 hours") / time-of-day ("at 13:37") + timezone; visual schedule editor.
  - **Tolerances & grace:** **Failure Tolerance** (consecutive failures before alerting), **Schedule Tolerance** (missed scheduled runs before alerting), **Grace Period** (allow late starts without alerting).
  - **Performance assertions:** natural-language expressions like `metric.duration < 30 minutes` (catch hangs) and `metric.duration > 5 seconds` (catch instant failures).
  - **Alert configuration:** create integrations (Slack, Teams, PagerDuty, webhooks…) → create a **Notification List** → attach the list to monitors; alert on fail/late/missed.
  - **Issues:** when jobs fail or miss schedule, Cronitor **automatically opens an Issue** and sends alerts; issues are persistent records, can be published to status pages or kept private, and **show all sent alerts and timing**. Issue detail: State menu (Unresolved, Investigating, Identified, Monitoring, Resolved), Update button, **Add Update** in the Issue Timeline, duration, "opened by Cronitor Alert", Issue Details.
  - **Status pages:** list of page cards (hosted subdomain, custom domain, component count, access, Operational badge); detail screen = status + active incidents at top, Components list (drag to reorder, pencil to rename), Incidents, sidebar (details, subscribers, badges). Add component from checks/jobs/beats/sites/groups or **"Create your own component"** (manual). Per-component **Automatically publish incidents** checkbox (default on). **Edit component:** display name, description (shown via info icon on hover), auto-publish.
  - **Public status page:** header "All Systems Operational", **Uptime / Performance toggle**, **24h / 7d / 30d / 90d range** selector, uptime bars per component (groups roll up), 90-day uptime %. **Performance** view swaps bars for charts (checks = response time, jobs = duration, heartbeats included; groups show "No data available"). Header links: Incident History, Get updates (E-mail/RSS/Webhook/Slack tabs), Support. Incident History at `/history`, grouped by day, rows show Outage, incident name, opened time, Resolved badge.
- **Key flows:**
  - Alerting: create integration → notification list → attach to job → failure opens Issue + alerts.
  - Status page: Status Pages → Create Page (Basics / Customization / Deployment sections) → detail screen → Add components → drag order → Open Incident (pre-selects page, name, severity, affected components, timeline update state + customer-facing message) → Add Update as investigation progresses → Resolved (offers "Reset failing monitors" dialog) → stays in Incident History.
  - Empty state: new account without pages shows a short inline form (name, subdomain, Create Status Page, Full Configuration) instead of a "Create Page" button.
- **Notable UI patterns:**
  - **Three-event state machine** (run → complete → fail) with tolerances layered on top — simple, legible.
  - **Natural-language assertions on duration** ("duration < 30 minutes", "duration > 5 seconds") — user-readable rules, not threshold tables.
  - **Notification Lists** as named, reusable bundles attached to monitors — a clean indirection between "who gets alerted" and "what is monitored".
  - **Issue = persistent failure record with all sent alerts and timing** — the alert log is embedded in the incident.
  - **"Reset failing monitors" dialog on resolve** — resolving an incident asks whether to also reset the failing monitors' state. Very relevant to Cadelora dead-letter redrive/acknowledgement flows: resolving should not silently flip underlying job state.
  - **Stable incident URLs** ("a link you send during the outage still works after you resolve it").
  - **Performance view for jobs = duration chart** on the public page.
  - **Per-component auto-publish toggle** so some components auto-open public incidents while others stay private.
  - **Uptime/Performance toggle + 24h/7d/30d/90d range** — two simple controls cover most public-page needs.
- **Borrow for Cadelora (highest-priority borrows):**
  - Adopt the **Unresolved → Investigating → Identified → Monitoring → Resolved** incident lifecycle for `/status` and alert-driven incidents; each update is a timeline entry with a state chip, timestamp, and message, plus a **per-update notify checkbox**.
  - Adopt the **"Reset failing X" confirmation dialog** pattern for resolve: "Also clear the dead-letter state for 3 jobs in queue `billing`?" with explicit checkboxes.
  - Notification targets as reusable **named lists** (e.g. "On-call email", "Slack #billing") attached to alert rules; alert rule page shows the resolved list and a test button.
  - Job/schedule health rules in plain language: grace period, consecutive failures before alerting, consecutive missed runs before alerting, and duration assertions (`> 5s` and `< 30m`).
  - Status page components: `Automatically publish incidents` per component; a manual "custom component" option; per-component description shown via info icon; drag-to-reorder.
  - Status page public controls: Uptime | Performance toggle, 24h/7d/30d/90d range, header links (Incident history, Get updates, Support), and `/history` grouped by day with a Resolved badge.
- **Avoid / gaps:** Cronitor's performance view shows "No data available" for groups (a known rough edge) — Cadelora should either roll up group performance or hide the toggle for groups. Its free plan gates logo/custom domain/password/IP allowlist, and the public page's empty state shows an empty component list until components are added — Cadelora should show a sensible empty state ("No components configured yet") rather than a blank page.
- **Sources:** https://cronitor.io/docs/cron-job-monitoring · https://cronitor.io/guides/status-pages-guide · https://cronitor.io/status-pages · https://cronitor.io/cron-job-monitoring · https://cronitor.io/guides/check-if-a-cron-job-is-running · https://cronitor.io/docs/alerts

---

### 21. Healthchecks.io — https://healthchecks.io/docs/

- **Console summary:** Dead-man's-switch cron monitoring: you create a **Check** with a ping URL and schedule; the service stays silent while pings arrive on time and alerts when they don't. Extremely clear state model and configuration vocabulary. Self-hostable.
- **Navigation & IA:** Docs: Introduction, Configuring checks, Configuring notifications, Projects & teams, Badges, API, Guides (monitoring cron jobs, measuring run time, attaching logs, signaling failures), Self-hosted. App: project → checks list (with tags) → check detail (status, ping URL, schedule, integrations, event log); Project settings (name, API keys, team).
- **Key screens:**
  - **Check list / detail:** each check has a status icon, name, tags, schedule summary, last ping, and a **status icon** among: **New** (never pinged), **Up**, **Late** (success signal due but within grace), **Down** (grace elapsed → alerts sent), **Paused**. If the most recent signal is "start", the icon shows **three animated dots** (running).
  - **Check configuration:** Name, slug, tags, description ("describe the cron job's role, who set it up, what to do in case of failures, where to look"); schedule type **Simple** (Period + Grace Time), **Cron** (expression + server timezone + grace), **OnCalendar**; **Filtering Rules** (allowed HTTP methods, content filtering keywords for start/success/failure, behaviour for pings to paused checks, "Ignored" label for unmatched pings).
  - **Check detail / event log:** chronological list of pings with type (start/success/failure/ignored), timestamps, duration (when start+success used), attached logs (from `POST` body, up to 100 kB in content filtering).
  - **Badges:** embeddable SVG status badges per check.
- **Key flows:** create check → copy ping URL (`/start`, `/fail`, `/<exitcode>`, or slug URL with auto-provisioning) → job pings → status Up/Late/Down → alert via integrations on transition to Down → pause/resume. Measuring run time: `start` signal then success within grace, else failed.
- **Notable UI patterns:**
  - **Late vs. Down** is a first-class distinction: *Late* = the expected signal is overdue but still within the grace period (no alert yet); *Down* = grace elapsed and alerts have been sent. This is a precise, honest two-stage "not yet / definitely" model.
  - **Animated dots under the status icon when a start signal has been seen and no completion yet** — a tiny, elegant "in progress" indicator that doesn't require a new color.
  - **New (never pinged) vs. Paused (deliberately muted)** are separate states, both distinct from Down.
  - **"Ignored" pings are shown in the event log with an Ignored label** but do not affect status — the event log shows *everything*, including signals that didn't count.
  - **Tags** for grouping (environment, role), and **description field explicitly for the on-call human** ("what to do in case of failures").
  - **Content filtering order** is documented: failure keywords → success keywords → start keywords → default (ignore or fail).
  - **Slug URLs with auto-provisioning** — checks can create themselves on first ping.
- **Borrow for Cadelora:**
  - Use **Late** semantics for schedules: "next run was due at 02:00, grace 5m → Late at 02:00, Down at 02:05" — show a countdown ("Down in 3m 12s") on the schedule row.
  - Show the **started-but-not-finished** marker (animated dots or a pulsing ring + "running for 4m 12s") on jobs/schedules with an open attempt, distinct from queued.
  - Every schedule/job should have a **"What to do if this fails" description** field surfaced at the top of the job detail and in alert notifications.
  - Event log shows **ignored / superseded signals** too (e.g. a completion from a fenced-out worker) with a clear "Ignored — stale fence token (epoch 3 < 4)" label and no status effect. This is a direct match for Cadelora's lease fencing: rejected heartbeats/completions must be visible but visibly non-authoritative.
  - Keep a **Paused** state separate from disabled/archived and show who paused and why.
- **Avoid / gaps:** Healthchecks.io is intentionally minimal (no logs UI beyond attached ping body, no rich timeline); Cadelora's log viewer and attempt timeline should go further. Its docs explicitly say it is not for uptime probing or log aggregation — good scope discipline to emulate.
- **Sources:** https://healthchecks.io/docs/ · https://healthchecks.io/docs/configuring_checks/ · https://healthchecks.io/docs/monitoring_cron_jobs/ · https://healthchecks.io/docs/measuring_script_run_time/ · https://healthchecks.io/docs/attaching_logs/ · https://healthchecks.io/docs/signaling_failures/ · https://healthchecks.io/docs/badges/

---

### 22. StatusCake — https://statuscake.com/ (docs: https://developers.statuscake.com/)

- **Console summary:** Long-running uptime/SSL/domain/page-speed/server monitoring console. Dated but functional; check list with status, uptime %, and a 24h/7d/30d bar; per-check detail with uptime graph, outage log, and alert contacts.
- **Navigation & IA:** Uptime (checks), Page Speed, SSL, Domain, Server, Status Pages, Maintenance, Alert Contacts; check detail tabs for history/reporting; StatusCake API / `cakectl` CLI for checks.
- **Key screens:**
  - **Uptime list:** each check row shows name, URL, status (Up/Down), last checked, uptime percentage, and a **segmented history bar** (green/red ticks over 24h/7d/30d). Filters by status (`--status down`) and tags (`production,payments`) in the CLI/API mirror UI filters.
  - **Check detail:** uptime graph, response-time graph, outage/downtime log with start/end/duration, alert contacts, check rate, locations/regions.
  - **Status pages:** component-based public page (paid plans per third-party reviews); maintenance windows; alert contacts with confirmation servers (re-check from another location to cut false alarms).
- **Key flows:** create check (name, type, URL, check rate) → runs → status/uptime bars → alert contacts → status page.
- **Notable UI patterns:**
  - **Segmented history bar per row** (24h/7d/30d) in the list itself — the list is the monitoring dashboard; you don't need to click in to see if something flapped.
  - **"Confirmation" before alerting** (re-check from a second server) — the operational counterpart to Healthchecks' grace period and Checkly's retry-before-alert. Cadelora's "3× spike" rule should similarly require N consecutive windows (confirmation) before firing.
  - **Tags on checks** drive both filtering and grouping.
  - **Check rate shown in the row** (resolution) so users know how stale "last checked" can be before it's a problem.
- **Borrow for Cadelora:**
  - Every queue/worker/schedule row in `/queues`, `/workers`, `/schedules` should carry its own compact history bar (24h/7d) so the list itself is a health dashboard.
  - Show the **evaluation cadence** next to status ("checked every 30s · last 12s ago") so "stale" is computable by the user (stale = older than 2× cadence).
  - Confirmation before firing: for spike alerts require 2 consecutive evaluation windows above 3× baseline; display "1 of 2 confirmations" in the pending state.
- **Avoid / gaps:** StatusCake's UI is widely called dated and its plan/free-tier details are inconsistent across its own pages (third-party review). Don't copy the density or the mixed visual language; copy the row-level history bar and confirmation concept.
- **Sources:** https://developers.statuscake.com/guides/cli/uptime-checks · https://statuscake.com/ · https://rigcheck.dev/guides/uptime-monitoring-tools-compared · https://bootstrap.build/articles/pingdom-alternatives/ · https://www.flozic.ai/blog/best-uptime-monitoring-tools

---

## Cross-console patterns

### 1. Timelines & event bars

- **The histogram is a control, not decoration.** Splunk (click to filter existing results, double-click to rerun), Checkly (click a bar to filter the result sidebar), Sumo Logic (brush to filter messages), Kibana (click/drag to zoom), Axiom (violet band linked to visible rows, drag to scrub). Cadelora's attempt histogram and `/jobs` time chart should filter the list on click, not just show volume.
- **Always label bucket size** ("1 bar = 10s", "1 hour per column" — Splunk) and **surface truncation** (Axiom's hatched match-limit band).
- **Vertical event timelines** (Sentry breadcrumbs, Bugsnag breadcrumbs, Healthchecks event log, Cronitor Issue Timeline, Instatus incident updates) share a grammar: icon per event type → bold short label → timestamp (absolute + relative offset) → expandable detail. Group by day for long histories (Cronitor `/history`, Uptime Kuma past incidents).
- **Lifetime + current focus:** Sentry (event graph + selected event + activity sidebar), Rollbar (context graphs + selected occurrence + Root Cause & History), Datadog (evaluated preview + side panel). One item's history has three layers: *aggregate over time* (graph), *the list of occurrences/attempts*, and *the one selected occurrence's evidence*. Cadelora's `/jobs/:jobId` needs all three.
- **Annotations on timelines** (Axiom dataset annotations; Sentry release/feature-flag markers; Rollbar deploy markers) — Cadelora: cancellations, redrives, quota blocks, deploy/version changes, maintenance windows.
- **"Surrounding events"** (Splunk `_time` accelerators, Kibana "View surrounding documents") is the most underused idea for job debugging.

### 2. Log viewers with live tail

- **Common skeleton:** toolbar (query, time range, level filter, live/pause) → optional histogram with severity colors → monospace line list with expandable structured detail → side panel or inline expansion for a single line.
- **Live tail is a mode, not a page** (Datadog puts Live Tail in the time-range dropdown). When streaming, show a **Paused / Live** state, a count of new lines buffered while paused ("42 new lines — resume"), and a sampling disclosure if applicable.
- **Severity is visualized in the histogram** (Sumo Logic stacked bars + clickable legend) and in the line gutter (colored level chips), with text labels — never color alone.
- **Query feedback matters:** Sumo's "Query detected" (edited-not-run), Datadog's sampling note, Axiom's "rows examined / matched / returned" status bar. Cadelora's log panel should distinguish *loading first page* → *streaming* → *stale (no events for 60s)* → *stream disconnected, reconnecting* → *unknown (timed out)*.
- **Context tools:** search-in-logs, wrap toggle, "surrounding lines", download, copy line link.

### 3. Status / severity color systems

- **Finite, named state vocabularies** beat ad-hoc colors. Surveyed vocabularies:
  - Checkly: passing ✅ / degraded ⚠️ / failing ❌ (+ muted).
  - Healthchecks: New / Up / Late / Down / Paused (+ running dots, Ignored events).
  - Pingdom: Up / Down / Unconfirmed down / Unknown / Paused (+ Checking).
  - Uptime Kuma: Up / Down / Pending / Maintenance / Unknown (grey = no data).
  - Better Stack: Pending (never reported) / Up / Down / Maintenance.
  - Instatus components: Operational / Under Maintenance / Degraded Performance / Partial Outage / Major Outage; incidents: Investigating / Identified / Monitoring / Resolved.
  - Statuspage day ramp: green → yellow → orange → red; gray = no data; any downtime ≠ green; 0–20 min → yellow, 20–40 → orange, 40–60+ → red.
  - Grafana: Normal / Pending / Firing × health Ok / Error / No Data / KeepLast.
  - Datadog no-data: Evaluate as zero / Last known / NO DATA / NO DATA+notify / OK.
- **Two orthogonal axes** recur: *signal state* (is it healthy?) vs. *evaluation health* (do we know?). Grafana is the clearest; Datadog's NO DATA and Uptime Kuma's grey beat are the same idea. Cadelora's 8 render states are essentially this second axis applied to every view.
- **Never color alone (WCAG 1.4.1):** every status chip needs icon + text; bars need accessible names/tooltips ("Day 12: partial outage, 34 min, 97.1% uptime"); color pairs must hit 3:1 against adjacent colors (1.4.11) and text labels 4.5:1. Statuspage's continuous green→yellow→red ramp is a contrast hazard — Cadelora should use discrete steps (4–5 buckets) with patterns or labels, not a continuous blend.
- **Degraded/warning is worth keeping** (Checkly degraded, Instatus degraded performance, Datadog warning threshold, Axiom above-threshold shading). For Cadelora: 70% info, 85% degraded, 95% critical.

### 4. Alert configuration & threshold visualization

- **Two-panel editor:** configuration on the left, live preview on the right/top that redraws as you type (Datadog preview graph with threshold cutoff markers, Axiom "Run the query to set a threshold", Sentry alert run chart after save). Threshold lines are dashed, colored, optionally shade "above/below" crossings, and appear in tooltips (Axiom).
- **Replay before save:** Datadog's *Evaluated Data* preview shows historical state transitions and would-be notifications. This is the single best way to make threshold rules trustworthy. Cadelora should replay 70/85/95% and 3× spike rules over recent history and show "would have fired 3 times in the last 30 days, to: on-call list".
- **Plain-language rule summaries** (Checkly "alert after 2 failures" / "after 5 minutes"; Cronitor "`metric.duration < 30 minutes`"; Healthchecks "Period + Grace Time") beat raw field matrices. Show the sentence live.
- **Pending / confirmation / "For" period** is universally present: Grafana Pending, Checkly thresholds, StatusCake confirmation servers, Pingdom unconfirmed-down, Healthchecks Late-before-Down, Datadog consecutive-failure counts, Axiom run history. Cadelora's 3× spike must have a pending window ("Spike detected — 1 of 2 confirmations") and the 70/85/95% rules a short `for` duration to avoid single-scrape blips.
- **No-data policy is explicit** (Datadog five options, Grafana NoData handling + KeepLast, Axiom "Alert on no data"). Cadelora must decide and display: if the cost meter stops reporting, does the 85% rule stay at last-known, go Unknown, or alert?
- **Recovery/hysteresis:** Datadog recovery thresholds; Checkly recovery alerts only after a prior failure alert; Axiom enters/exits alert state with a notification on each. Cadelora: clear at 70−ε / 85−ε / 95−ε or after N normal windows, and send a "Recovered" notification.
- **Alert rule detail = run history + notification log + config** (Sentry alert detail, Axiom run history, Checkly Alerts table + notification log with delivery status and receiver response). Every alert rule page in Cadelora needs: recent evaluations table (time, observed value, state, channels, delivery status), the "why didn't it notify" answer, and a test-send button with cooldown.
- **Scope & inheritance:** Checkly account → group → check with explicit override; Datadog simple vs. multi-alert with per-group state; Grafana rule → instances. Cadelora: alert rules at org level, optional per-tenant/per-queue overrides, and per-instance state shown as a small table ("tenant A: 92% warning · tenant B: 71% ok").
- **Mute ≠ disable ≠ maintenance:** Checkly mute, Uptime Kuma maintenance (blue, notifications silenced), Bugsnag snooze/ignore, Datadog downtime, Grafana silence. All show a visible marker while muted, with who/until.

### 5. Public status pages

- **Anatomy (nearly universal):** headline status → active incidents at top (title, status chip, latest update, timeline of updates, affected components, permalink) → components in named sections with per-component status chip + description info icon → 90-day uptime bars + uptime % (or beat bars) → performance/duration chart toggle → incident history (`/history`, grouped by day, Resolved badge) → subscribe (email/RSS/webhook/Slack) → support link → "last updated / refreshes every N" freshness note.
- **Headline rules:** all-clear message; when exactly one component is affected, **name it** (Instatus); when several share a status, generalize and soften (Instatus); maintenance takes precedence (Uptime Kuma returns Maintenance if any affected monitor is in maintenance; blue, not red).
- **Incident update lifecycle:** Investigating → Identified → Monitoring → Resolved (Statuspage, Instatus, Cronitor adds Unresolved as initial). Each update: timestamp, status chip, message, optional notify checkbox, affected component statuses. Postmortem optional final entry (Instatus).
- **Auto vs. manual:** per-component "automatically publish incidents" toggle (Cronitor); monitor fail/recover action pickers (Instatus); manual "custom component" with hand-set status (Cronitor, Better Stack).
- **History honesty:** days with no data are gray, not green (Statuspage, Uptime Kuma); maintenance excluded or shown separately; degraded performance excluded from uptime % on Statuspage — Cadelora must publish its formula and keep it consistent with the SLA shown in `/billing` and `/status`.
- **Access & freshness:** public/private/password/IP allowlist/SSO (Better Stack, Cronitor, Statuspage, Instatus); cached pages must state their refresh cadence (Uptime Kuma: 5 minutes, page refreshes every 5 min).
- **Stable URLs** for incidents and history (Cronitor); subscriptions survive component edits (Statuspage warns deleting a component loses subscribers).

### 6. Stale / unknown / partial / empty states

- **Unknown vs. no data vs. never reported:** "Pending" (never received a signal — Better Stack, Uptime Kuma's `New`, Healthchecks' `New`, Pingdom's `Checking`) is different from "Unknown" (expected signal missing after timeout) and from "No data" (query returned nothing — Grafana, Axiom, Datadog). Cadelora should keep all three distinct in copy and iconography.
- **Stale is an age, not a color:** "last updated 4m ago", "as of 10:42:03", STALE badge on fields unseen for 30 days (Axiom), "keep last known status" (Datadog), "refresh every N" (Kibana). Stale data should stay visible but visibly de-emphasized (dimmed values, hatched bar ticks, "stale — last known value shown" caption) — never silently green.
- **Partial is shown as partial:** Axiom's hatched truncation region with hover explanation; Sumo's "estimated vs actual data scanned"; streaming tail with "sampled" notice (Datadog); a banner is better than an error page when some panels loaded. Cadelora: "Loaded 3 of 4 sections — worker metrics timed out at 10s" with per-section retry.
- **Empty states double as onboarding:** GlitchTip's issues list is a setup tutorial until the first event; Splunk's "What to search" panel says what data you can see; Cronitor's new-account status-page screen is an inline mini-form instead of a button leading to a modal. Cadelora: empty `/jobs` shows the three ways to create work; empty `/workers` shows the worker registration snippet; empty `/status` shows "no components yet — add one".
- **Error is per-widget, not per-page:** keep last good data visible with an inline error and Retry rather than blanking the screen (Grafana panel errors, Datadog widget errors). Unknown after timeout should be its own state with the timeout duration and a Retry, not a generic error.
- **Live-stream disconnect** is its own state: show "Live updates paused — reconnecting (attempt 2) · last event 00:41 ago" and a manual "Reconnect" while keeping the last data on screen.

---

## Concrete recommendations for Cadelora

### A. `/jobs/:jobId` — live watch, attempt/fence timeline, CancelJob

**Header (sticky, compact)**
- Left: back link to filtered `/jobs`, job type + short ID (monospace, copy button), tenant + queue chips (links to filtered views).
- Center: **state badge** with icon + text (Queued, Running, Pending confirmation, Retrying, Succeeded, Failed, Dead-lettered, Cancelled, Unknown/Stale). For Running: elapsed timer + "lease held by worker-7 · expires in 2m 10s".
- Right: primary actions — **CancelJob** (destructive styling; for running jobs a confirm dialog that explains "The worker will be fenced at its next heartbeat; current attempt will be marked cancelled"), plus secondary "Redrive" (dead letters only), "Open logs", "Copy link".
- Second row: horizontal stat strip (Rollbar pattern): Created · Started · Duration · Attempts (n) · Current fence epoch · Next retry in · Quota impact. Uses `<time>` with `dateTime` + `Intl.DateTimeFormat`/`RelativeTimeFormat`; absolute timestamp in title/tooltip, relative in text.

**Live watch (SSE)**
- Connection pill in the header: `Live` (pulsing dot + text), `Paused`, `Reconnecting (attempt 2)`, `Offline — showing last known data as of 10:42:03`, `Live updates unsupported — refresh`.
- Pause/Resume and "N new events while paused" (jump-to-latest). Do not auto-scroll the timeline when the user is reading; instead show "3 new events ↓".
- `aria-live="polite"` region announcing state changes only ("Job state changed to Retrying — attempt 2 of 5"), never every log line.
- `prefers-reduced-motion`: no pulsing, no animated dots; use static "Live" text.
- On SSE timeout (no heartbeat for N seconds) → `unknown` state: keep last snapshot, overlay a subtle hatched top border, caption "Connection lost 12s ago — data may be stale", Retry + auto-reconnect.
- After terminal state (Succeeded/Failed/Cancelled/Dead-lettered) stop streaming and show "Final state — live watch ended" with "Refresh".

**Attempt & fence timeline (main column)**
- **Lifetime histogram** on top: bars per time bucket colored by attempt outcome (succeeded green, failed red, retrying amber, fenced-out/lease-expired hatched amber, cancelled grey), annotations for cancel request, redrive, quota block, maintenance; legend states bucket size ("1 bar = 5s"). Clicking a bar filters the attempt list below (Checkly/Splunk). Truncation/partial marker if events were sampled (Axiom).
- **Attempt list** (vertical timeline, newest first, one row per attempt): attempt # · fence epoch · worker · started → ended · duration · outcome chip · exit/error class. Each row expands in place (Honeycomb) to the full structured event. The **current** attempt is accented with icon + "Current" label, not color alone; fenced-out epochs are grouped under their attempt (Checkly "retries dropdown" → Cadelora "lease epochs" segmented control).
- **Lease/fence epoch detail** inside the selected attempt: a mini horizontal bar showing `lease acquired → heartbeats (ticks) → lease expiry → fence reject / completion`, with explicit labels for `fence token (epoch 4)`, `lease expires 10:44:10`, `worker-7 heartbeat 10:43:58`, `completion accepted (epoch 4 ≥ 4)` or `completion rejected — stale epoch 3 < 4 (ignored, no status change)` (Healthchecks "Ignored" pings). This is the core Cadelora-specific UX: fencing must be *visible*.
- **"Recommended attempt" selection** (Sentry): default to the latest attempt with logs/error; show "Showing attempt 3 of 5 — latest with logs"; Prev / Next / First / Latest buttons; selection respects filters (errors only, worker, epoch).

**Sidebar**
- Provenance: queue, tenant, schedule or batch (link), idempotency key, priority, max attempts, created via (API/dashboard/schedule/batch), redrive lineage ("redriven from job …" / "redriven 1×").
- **Activity** (Sentry/Rollbar style chronological lifetime): state transitions, retries scheduled (with backoff reason), fence rejections, cancel requested by user X, dead-lettered, redriven by user Y (with typed-confirm reference), notes/comments with `@` mentions → watchers.
- Alert/threshold context if relevant: "Tenant at 96% of monthly cap — QuotaGuard blocked attempt 3" with link to alert rule.

**Evidence tabs (main area under timeline)**
- `Summary` (error class/message, last error, exit code, result summary) · `Logs` (live-tail viewer, below) · `Payload/Result` (redacted JSON with copy + raw toggle) · `Related` (other jobs in same queue/worker/tenant/batch within ±N seconds — Splunk `_time` accelerator pattern).

**Log viewer**
- Toolbar: level legend (clickable to filter, stacked histogram colored by level — Sumo Logic), search-in-logs, Live/Pause, "surrounding lines" on any selected line, wrap toggle, download. Each line: timestamp (relative + absolute tooltip), level chip with text, message, expandable structured fields. New-line buffering while paused with "jump to latest". Explicit states: loading skeleton, streaming, "no log lines yet — waiting for worker output", stale ("no new output for 60s — job may be hung"), disconnected/reconnecting, timed-out/partial ("showing first 2,000 lines of ~14,000"), error with retry.

**CancelJob flow**
- Button → dialog restating consequences ("Cancel job `job_…`? A running attempt will be fenced at the next heartbeat; if it finishes first, its result will be rejected. This cannot be undone."), optional reason (required for audit? at least recommended), confirm button labelled with the verb ("Cancel job"). While request in flight: button busy + `aria-busy`; on success show optimistic "Cancellation requested" chip and update from SSE; on **conflict** (job already terminal) show inline conflict notice with the actual current state and a "Refresh" action, not a generic error; on **forbidden** show "You don't have permission to cancel jobs in tenant X — ask an admin or view roles" with no dead end; on **unknown/timeout** say "We couldn't confirm the cancellation — refreshing job state…" and re-fetch rather than claiming success.

### B. Alerts & threshold config (70 / 85 / 95% + 3× spike)

- **Two-column rule editor:** left = form, right (or top) = **live preview chart** of the metric with dashed threshold lines at 70/85/95% and a shaded "above" region, plus a baseline band showing `3× median` for the spike rule. Tooltip rows: Value, 70% line, 85% line, 95% line, 3× baseline, Threshold status.
- **Replay strip ("Evaluated Data"):** over the last 30 days, show when each rule would have entered Pending, Firing, and Resolved, and which notification list would have been hit (Datadog). Label chart lines "visual guide — alerts come from the rule below" if any chart is not wired to alerting (Axiom).
- **Plain-language summary** generated live from the form: "Warn when tenant spend ≥ 70% of cap; degrade at 85%; alert at 95%; alert when job starts in 5 min > 3× the 7-day median for 2 consecutive windows. Clear when spend < 90% for 10 min. If the meter stops reporting for 5 min: keep last known value, mark Unknown, do not alert." Each clause editable inline.
- **Rule state model:** Normal → Pending (with "1 of 2 confirmations" or "for 2m") → Firing → Resolved; plus Muted (until time, by user), Disabled, Unknown (evaluator error/no data/keep-last per explicit policy). Show **rule state** and **rule health** (Ok / No data / Evaluator error / Timeout / KeepLast) as two separate badges (Grafana).
- **No-data policy control** per rule: Keep last known (default for cost) · Unknown (default for heartbeat-derived spikes) · Treat as zero · Treat as OK · Unknown + notify. State it in the plain-language summary.
- **Rule detail page:** config summary, thresholds table, connected notification lists, recent evaluations table (time · observed value · state · duration in state · notifications sent · delivery status + receiver response), run-frequency chart, "Send test notification" with cooldown, mute/disable controls. The "why didn't I get alerted?" answer must be derivable here: was it Pending? muted? no-data? channel delivery failed (show response)?
- **Notification lists:** named reusable bundles (e.g. "On-call email + Slack #ops"); rules reference lists; delivery log per list with per-channel status and last error (Checkly notification log).
- **Per-instance view** for multi-tenant rules: table of tenants/queues with current value, state chip, and last change; bulk mute for a tenant during maintenance.
- **Test-send** uses a clearly marked test payload ("[TEST]") and shows rate-limit countdown.
- **Alert history** (Axiom run history): filterable by rule, state, tenant, channel; export.

### C. `/status` — public health / SLA page

**Public page layout**
1. **Header:** logo, page title, `All Systems Operational` / `Partial System Outage` / `Degraded Performance` / `Under Maintenance` headline following Instatus's naming rules (name the single affected component; generalize/soften when several), computed from component states and published in a footnote.
2. **Active incidents** directly under the headline (not below components): title, current status chip (Investigating / Identified / Monitoring / Resolved), latest update message, affected components, "Updated 4m ago", permalink. Updates render as a vertical timeline with state chips and durations; postmortem (optional) as the final entry.
3. **Components** in named sections (Execution, Scheduling, Workers, Billing, API), each row: public name (aliased, not internal jargon), status chip with icon + text, description info button, and a **90-day uptime bar** (discrete 4–5 color steps + pattern/label for a11y, gray for no-data days, never green if any downtime) with uptime % underneath. Hover/focus a bar → tooltip: date, uptime %, downtime minutes, linked incident(s). Clicking a bar opens incident(s) for that day. Collapsed sections show a rolled-up bar.
4. **View toggle:** `Uptime | Performance` and `24h · 7d · 30d · 90d` range; Performance shows job duration / queue wait / admission latency charts (Cronitor). Hide the toggle for groups without data.
5. **Maintenance banner** (blue, title + Markdown description + time window) when a window is active or upcoming.
6. **Incident history** (`/status/history` or `/status#history`): date-grouped rows — status (Outage/Degraded/Maintenance), incident title, opened time, duration, Resolved badge, stable permalink.
7. **Footer:** "How uptime is calculated" (formula: major outage = 100%, partial = 30%, degraded/maintenance excluded, no-data = gray excluded from denominator), data freshness ("Status updated 14s ago · refreshes every 60s"), subscribe (email/RSS/webhook/JSON), support link, "Subscribe to updates" dialog with tabs.

**States on `/status`**
- Fresh vs. cached: always show "last updated" and the refresh cadence; if the public status API is unreachable from the browser, show last server-rendered snapshot with "Live updates unavailable — data as of 10:42 UTC".
- Component `Unknown`: "Status unavailable — last known Operational at 10:38 UTC" (grey with dashed border), never silently Operational.
- No components configured: "No status components configured yet" (not a blank page).
- `Degraded` vs `Partial outage`: degraded = SLO/latency/quota ≥85% but jobs complete; partial outage = some queues/tenants failing; major outage = admission/dispatch/execution broadly failing.

**SLA consistency**
- The same uptime numbers shown on `/status` must be the ones used for SLA credits on `/billing` — one calculator, one formula, one timezone (UTC) and one rounding rule. Show the formula link next to both.

**A11y & i18n for `/status`**
- Uptime bars as a list/grid with `role="img"` + `aria-label` per day or a `<table>` fallback; status never by color alone (icon + text); focusable bars with visible tooltips on focus; skip-link to incidents; `lang` attribute; all dates via `Intl.DateTimeFormat` with explicit timezone label; time ranges via `Intl.RelativeTimeFormat`; `Intl.NumberFormat` percent with 2–3 fraction digits; reduced-motion for any live indicator; contrast ≥4.5:1 text, ≥3:1 UI/graphical objects.

### D. The 8 render states — a shared state model for every data view

Implement one `<DataView>` wrapper with a discriminated union so every route renders the same eight states consistently:

| State | Trigger | Visual | Copy pattern | Actions |
|---|---|---|---|---|
| **Loading** | first fetch in flight | skeleton matching final layout (not spinner-only); `aria-busy="true"` | "Loading jobs…" | Cancel (if >1s) |
| **Empty** | success, 0 items, no filters | illustration + 3 next steps / setup snippet | "No jobs yet. Jobs arrive via API, schedule, or batch." | Primary action(s) + docs link |
| **Partial** | some sections succeeded, some failed/timed out, or results truncated/sampled | loaded sections render normally; failed section shows inline notice; banner "Showing partial data — worker metrics unavailable (timed out after 10s)"; hatched truncation marker | "Loaded 3 of 4 sections · showing first 500 of 12,480 matches" | Retry failed section · refine filters |
| **Stale** | data present but older than 2× expected cadence / SSE silent / last evaluation old | values dimmed + age chip "Stale · as of 10:42:03 (4m ago)"; hatched ticks on bars; live pill says "Reconnecting" | "Last updated 4m ago — may be out of date" | Refresh · reconnect · view alert history |
| **Unknown** | request timed out, evaluator error, no data after previously having data, never-reported (`Pending` variant) | grey dashed chip "Unknown" + reason; keep last-known values with explicit "last known" label; never show green | "Status unknown — evaluator timed out at 10:42:10. Last known: 86% at 10:41." / "Waiting for first check-in" | Retry · check alert rule health · copy diagnostics |
| **Error** | request failed (5xx/network) | error panel with what failed + correlation/request ID | "Couldn't load attempts. Request ID `req_…`." | Retry · copy ID · status page link |
| **Conflict** | 409/412 — state changed under you (job already terminal, fence epoch advanced, dead letter already redriven, alert rule edited elsewhere) | inline amber notice showing server's current state + diff ("Job is already Succeeded; cancellation not applied") | "This job changed while you were viewing it." | Refresh / view latest · dismiss |
| **Forbidden** | 403 — role lacks permission | lock icon, explain which role/permission is needed, show current role; do not hide the nav item entirely (or hide but explain) | "You need the Operator role in tenant `billing` to redrive jobs." | Request access · view roles · back |

Rules for applying the 8 states:
- **Per-section, not per-page:** a page can be simultaneously Partial + Stale + Error in different widgets; the page-level banner summarizes.
- **Unknown ≠ Error:** Error = the request failed; Unknown = the request succeeded but the answer is "we don't know" (no data / timeout after last-known / evaluator error). Copy must never blur them.
- **Stale ≠ Unknown:** Stale = we have data, it's old (show it, dimmed). Unknown = we have no current answer (show last-known explicitly labelled, or nothing).
- **Never blank a screen that had data:** keep last good render under a notice with Retry (Grafana/Datadog widget behaviour).
- **Every state is announced** to assistive tech (`role="status"` for loading/stale/partial updates; `role="alert"` for error/conflict), and every state has a keyboard-reachable action.

### E. Cross-cutting console rules for Cadelora

- **Saved views everywhere** (`/jobs`, `/attempts`, `/dead-letters`, `/settings/audit`): filters as removable pills + URL-synced query; starred views in a sidebar; unsaved-changes purple dot with Save / Save as new / Reset (Sentry); an "All views" management page so they don't sprawl.
- **Open items pinned on top** (Dynatrace): running/retrying/blocked/dead-lettered jobs stay above the fold regardless of sort/filter, separated by a labelled divider.
- **Bulk-action bar on selection** (Bugsnag/New Relic): `/dead-letters` multi-select → "Redrive N selected" → **typed confirmation** dialog that restates the count, queue, tenant, and consequence, requires typing the queue name or `REDRIVE`, and shows progress per item with per-item conflict results ("3 redriven · 1 skipped: already redriven · 1 failed: queue paused"). Never a single unqualified "Are you sure?".
- **Keyboard:** `?` shortcut sheet; `/` focuses filter; list navigation `j/k`; `Enter` opens; `Esc` closes dialogs; visible focus rings on all custom controls (tabs, segmented controls, chart bars, timeline rows); dialogs trap focus and restore it; sortable table headers are buttons with `aria-sort`; no keyboard traps in log viewer.
- **Charts & bars:** every chart has a text/table equivalent or accessible summary; no information only in hover tooltips (tooltips must also appear on focus and be dismissible with Esc — WCAG 1.4.13); status conveyed by icon + label + color.
- **Intl:** all timestamps stored/rendered UTC with explicit timezone label in detail views, local time in lists with timezone in tooltip/header; relative times via `Intl.RelativeTimeFormat` and re-rendered on an interval; numbers/percent/currency via `Intl.NumberFormat`; durations via a custom `Intl.DurationFormat` with fallback; no hard-coded "AM/PM", "MM/DD", or comma decimal separators; pluralization via `Intl.PluralRules`.
- **Density & hierarchy:** one primary action per screen; destructive actions (CancelJob, redrive, disable alert rule) always visually separated from primary and always confirmed with consequences; avoid Datadog-style facet sprawl — curate ≤6 filters per list.
- **Empty/onboarding:** fresh install `/jobs` = setup snippets for API/schedule/batch; `/workers` = registration snippet + "waiting for first worker check-in"; `/status` = "add components".
- **Live-stream honesty:** everywhere SSE is used, show Live / Paused / Reconnecting / Offline-as-of state and a freshness note; on terminal states stop the stream and say so.

---

### Appendix — Quick reference: best-in-class pattern per need

| Cadelora need | Best reference | Pattern to copy |
|---|---|---|
| `/jobs/:jobId` overall layout | Sentry Issue Details | Header + lifetime graph + activity sidebar + selected-event evidence + Recommended event |
| Attempt → lease/fence epochs | Checkly Results with retries | One result containing N runs; run dropdown; per-run assets |
| Rejected/stale signals visible | Healthchecks.io | "Ignored" pings shown in event log, no status effect |
| Started-not-finished indicator | Healthchecks.io | Animated dots under status icon (static for reduced motion) |
| Grace period / Late vs Down | Healthchecks.io | Two-stage "not yet / definitely" with countdown |
| Timeline as filter control | Splunk / Checkly | Click bar → filter list; label bucket size |
| Threshold editor + replay | Datadog Monitors | Evaluated vs Source preview, threshold markers, no-data policy |
| Rule state vs health | Grafana Alerting | Normal/Pending/Firing × Ok/No Data/Error/KeepLast |
| Alert run history + notification log | Axiom + Checkly | Status column + channels + delivery status/response |
| Plain-language alert rule | Checkly / Cronitor | "Alert after 3 consecutive breaches" live summary sentence |
| Confirmation before firing | StatusCake / Checkly | "1 of 2 confirmations" pending state |
| Public status page structure | Cronitor / Better Stack | Headline → incidents → components (alias, description) → bars → history |
| Public headline naming | Instatus | Name single affected component; soften when 2+ |
| Uptime bars & color ramp | Statuspage | 90 days, green→yellow→orange→red, gray no-data, any-downtime ≠ green, editable corrections |
| Beat bars in lists | Uptime Kuma | Fixed-width colored ticks with grey = no data |
| Incident update lifecycle | Cronitor / Instatus / Statuspage | Investigating → Identified → Monitoring → Resolved; per-update notify; postmortem |
| Maintenance | Uptime Kuma | First-class window, blue "Under maintenance", silences alerts |
| Saved views | Sentry Issue Views | Purple unsaved dot, Save / Save as new / Reset, star, reorder |
| Filter UI | Kibana Discover | Removable filter pills + URL sync |
| Bulk triage | Bugsnag | Floating action bar on selection; `?` shortcut sheet |
| "What happened nearby" | Splunk `_time` accelerator | Before/After/At/±N seconds |
| Empty state as onboarding | GlitchTip / Splunk | Setup snippet + "waiting for first event" |

---

*End of Category D research. File: `research/04-observability-incident.md`.*
