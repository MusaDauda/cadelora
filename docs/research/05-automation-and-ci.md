# Categories E+F — Workflow Automation/iPaaS & CI/CD Consoles

Research notes for Cadelora console/UI/UX. Category E: 12 workflow-automation / iPaaS products.
Category F: 12 CI/CD and batch-compute consoles. Emphasis on run history, step-by-step execution
views, retries, log viewers, flow builders, and batch/pipeline progress.

## Method & source notes

- Desktop research only (websearch + webfetch) on 2026-12-15. Sources are first-party docs/help
  centers, changelogs, product pages, GitHub PRs/issues (Argo UI, Spinnaker Deck, n8n, Activepieces),
  and a few third-party teardowns/reviews. No accounts were logged into; no Mobbin used.
- Every teardown cites the URLs actually read. Where a detail comes from a third-party review or a
  vendor comparison page rather than first-party docs, it is marked "(third-party)".
- Product-state caveats discovered during research (important for "what is current best practice"):
  - **Relay.app shut down in September 2026**; accounts, workflows and run history were deleted.
    Treated below as a historical/archived reference and as a cautionary tale on export/retention.
  - **Parabola rebranded to Prowork** (late 2025/2026); docs now live at prowork.ai.
  - **Jenkins Blue Ocean was deprecated in July 2026**; Jenkins now points users at the maintained
    **Pipeline Graph View** plugin and **Pipeline: Stage View**.
  - **Buildkite's "new build page"** (GA April 2025) replaced the classic build page; the notes below
    describe the new page (sidebar + step drawer + Canvas/Table/Waterfall views).
  - **GitHub Actions** re-run/attempt behaviour and **Zapier's "Next Gen" Workflow Manager runs** are
    described from current docs (late 2026).
- Depth was weighted toward GitHub Actions, GitLab CI, n8n, Zapier, Make, Buildkite, CircleCI,
  Argo Workflows and AWS Batch, per assignment.

---

## Category E — Per-company teardowns

### 1. Zapier — https://zapier.com

- **Console summary**
  - Two run-history surfaces: the account-level **Zap history** (`zapier.com/app/history`) and the
    in-editor **Zap runs** sidebar (Classic editor) / **Runs** tab in the Next Gen Workflow Manager.
  - Classic Zaps and Next Gen workflows coexist with different run-detail layouts; Next Gen runs are
    versioned (V3, Test tags) and task-metered.
- **Navigation & IA**
  - Left sidebar: Automations → Zaps (second sidebar) → Next Gen tab → workflow → Workflow Manager
    with a center menu bar containing **Runs**; run list opens as a left sidebar beside the canvas.
  - Zap history page splits into **Zap runs** (list, 10 per page) and **Task usage** (summary metrics,
    daily bar chart, per-Zap table).
  - Filters: date, Zap name, apps used, folder, owner, status; active filters render as removable
    chips/buttons below the filter fields. Free-text search also matches version number/name ("v3").
- **Key screens**
  - **Run list row**: status icon, Zap name, started time; in Next Gen a version tag (`V3`), `Test`
    tag for draft runs, and a task-count icon for ended live runs.
  - **Run detail (Next Gen)**: title = run start time; version/draft tag; right-side action is
    **Cancel run** while in progress/held, otherwise **Re-run**; four summary cards — Status, Tasks,
    Run duration (shows a dash until the run ends), Run type (Live/Test).
  - **Metadata** disclosure: run ID, status, created, last updated, duration.
  - **Conditional sections** that only appear when relevant: *Error* (summary line, expand for full
    error, **Explain error** opens a right sidebar with plain-language cause/fix), *Run cancelled*
    (names the step where it stopped, noting that step may not have finished), *Held run* (why it was
    held and how to release it).
  - **Input** section (trigger payload); **Operations** section (ordered steps with app, name, status,
    attempt count such as `5/5 attempts`); **Output** section (final returned data).
  - **Classic run detail**: Data In / Data Out tabs per step, red "hand" icon on the stopped step,
    error message, *Edit This Step* deep link into the editor, *Documentation* link, *Replay Zap run*.
- **Key flows**
  - **Triage a failure**: Zap history → filter status = errored → open run → failed step is
    auto-expanded → read Result/Error or *Explain error* → *Edit This Step* or replay.
  - **Replay (Classic)**: single run via *Replay*; bulk via row checkboxes → *Play X* button top-left →
    confirm dialog → toast/notification window tracks the replay job and shows a result summary.
    Bulk select menu offers **Select shown** and **Select all (5,000 at a time)**.
  - **Autoreplay**: account-wide toggle on the Zap Runs tab (super admin/owner only) plus per-Zap
    override (Use account setting / Always replay / Never replay).
  - **Review in editor**: left sidebar "Zap runs" icon → pick run → canvas shows per-step status for
    that run; replay icon appears on replayed runs and the outline links to related replays;
    *Exit run view* clears the overlay.
- **Notable UI patterns**
  - Explicit **step-level status vocabulary**: Pending, Completed, Failed (may still retry),
    Exhausted (all retries used), Expired (callback never arrived) — distinct from run statuses
    Initialized, Running, Success, Failed, Canceled, Held.
  - **Attempt counter on the step** (`5/5 attempts`) instead of only a generic "retrying" badge.
  - Run-level **task/cost counter** surfaced in both list and detail (usage is a first-class field).
  - Conditional "why it stopped" sections: Error vs Run cancelled (with stopping step) vs Held.
  - Replay runs keep a visible link back to the original and show a replay badge.
  - *Open all* button to expand every step in the Operations list.
- **Borrow for Cadelora**
  - Run header cards (status, cost/units, duration with em-dash until terminal, run type) map cleanly
    to `/jobs/:jobId`: status, quota cost, duration, admission type.
  - "Run cancelled at step X" and "Held/held reason" panels are exactly the kind of reason strings
    Cadelora has for cancel/lease-fence/dead-letter.
  - Attempt counter per attempt (`3/5 attempts`) and distinct `Exhausted` vs `Failed` states.
  - Bulk select semantics with an explicit count on the action button ("Play 12"), a confirmation
    dialog, and a progress→summary notification for long bulk actions (redrive).
  - Explain-error side panel is a good home for "what to do next" links (requeue, redrive, edit).
- **Avoid / gaps**
  - Two divergent run-detail designs (Classic vs Next Gen) is confusing; Cadelora should have one.
  - Replay limitations are numerous and rule-shaped (can't replay if steps were added/moved/deleted,
    filter/path steps never replayed, 60-day window, task balance). Keep Cadelora's replay eligibility
    rules explicit and show the reason inline when an action is disabled.
  - Task usage page is paginated at 10 rows; fine for a human, weak for operators.
- **Sources**: https://docs.zapier.com/zaps/review-the-run-history-of-a-zap ;
  https://help.zapier.com/hc/en-us/articles/8496291148685-View-and-manage-your-Zap-history ;
  https://help.zapier.com/hc/en-us/articles/8496241726989-Replay-Classic-Zap-runs ;
  https://help.zapier.com/hc/en-us/articles/19220226086797-What-is-replay ;
  https://zapier.com/blog/how-to-troubleshoot-zaps/ ; https://zapier.com/app/history/

### 2. Make (Make.com) — https://www.make.com

- **Console summary**
  - Scenario canvas (the "Scenario Builder") is the primary object; the **History** tab and
    **Incomplete executions** tab are per-scenario sub-views.
  - Strong separation of *run log* (what happened, for every run) from *incomplete execution*
    (a saved, replayable snapshot of a failed run: data + blueprint).
- **Navigation & IA**
  - Scenario list → select scenario → tabs: **Diagram** (builder), **History**, **Incomplete
    executions**.
  - History mixes **run entries** and **change-log entries** (scheduling changes, edits, activation);
    toggles to hide check runs and/or change log.
  - Column chooser (filter icon) to hide/show run fields; three-dot menu for hide toggles and
    **Export to CSV**; **Fulltext search** (Pro+) searches inside module outputs and jumps to the
    module/bundle containing the term.
- **Key screens**
  - **History row**: run date/time, run name, trigger or activity type, status (Success, Warning,
    Error), duration, operations completed, credits consumed, size of transferred data, source run,
    replay link, Details button.
  - **Details (run detail)**: module-by-module outputs; general run info; toggle between **simple log**
    and **advanced log**; bubbles per module show input/output bundles, exportable as JSON.
  - **Incomplete executions table**: row checkbox, incomplete execution ID, Created, Size (blueprint +
    data), Status, Scheduled in, Attempts, per-row retry icon, and a row menu (Open in new tab,
    Copy run ID, Copy run URL). Selecting rows reveals **Retry** and **Delete** buttons at the bottom
    of the screen.
  - **Incomplete execution preview**: clicking the row opens a preview of the scenario; clicking the
    preview opens the Scenario Builder with the warning sign on the failing module.
- **Key flows**
  - **Investigate a run**: History → click row → Details → hover/click module → see bundles → error
    helpers (**Explain error**, **Resolve error with Maia**, **Get help**).
  - **Resolve an incomplete execution**: warning icon on module → *Resolve* → edit module → Save →
    **Run once** → re-runs from the failed module with the original input; success marks it Resolved.
  - **Retry incomplete executions**: activate scenario → select rows (or header checkbox) → Retry →
    status moves to *Scheduled in* → *In progress* → *Resolved*/*Unresolved*. Automatic retries for
    transient errors (ConnectionError, RateLimitError, timeout) at set intervals.
  - **Bulk**: multi-select retry or delete from the incomplete-executions table.
- **Notable UI patterns**
  - **Warning** as a middle severity distinct from Error: a warning creates an incomplete execution
    but does not deactivate the scenario. Useful for Cadelora "partial" outcomes.
  - Per-row status vocabulary for recoverable failures: Unresolved → Pending/Scheduled in → In
    progress → Resolved (auto-deleted after 30 days).
  - **"Attempts" column** next to status, and a **Scheduled in** countdown for retries — operators can
    see *when* the next attempt will happen without opening the row.
  - Run row carries cost units (operations, credits) and data size alongside status/duration.
  - Blueprint-at-failure-time is saved with the incomplete execution so retries run on the original
    configuration (contrast with Workato/Tray "rerun uses latest version").
  - Run-log details are explicitly two-tier: simple log vs advanced log.
- **Borrow for Cadelora**
  - Separate `/attempts` from dead-letter: Make's "incomplete executions" (recoverable, retryable,
    scheduled) vs Cadelora's `/dead-letters` (exhausted, requires redrive) is a clean mental model.
  - Columns: Status · Attempts · Next retry in · Cost units · Data size — all useful on `/attempts`.
  - Bulk-action bar that appears at the bottom on selection with a live count.
  - Countdown ("Scheduled in") with Intl.RelativeTimeFormat is a better retry signal than a timestamp
    alone.
- **Avoid / gaps**
  - Incomplete executions are off by default and limited by org storage; when full, behaviour depends
    on an "Enable data loss" setting. Cadelora should make dead-letter retention explicit and never
    silently drop.
  - Errors require opening the scenario canvas to truly fix; the run log alone is read-only.
- **Sources**: https://help.make.com/scenario-history ; https://help.make.com/manage-incomplete-executions ;
  https://help.make.com/incomplete-executions ; https://academy-content.make.com/courses/make-intermediate-errors/03-incomplete-executions/ ;
  https://academy-content.make.com/courses/make-foundation-operations-credits/05-using-credits-effectively-in-scenarios/

### 3. n8n — https://n8n.io

- **Console summary**
  - Open-source, self-hostable workflow editor + execution store. Canvas (Editor) and **Executions**
    are two tabs of the same workflow; **Overview → Executions** is the instance-wide list.
  - Execution view re-uses the canvas: "the canvas as it ran", nodes colored by status, failed node
    outlined red, and a node-detail (NDV) panel for input/output.
- **Navigation & IA**
  - Workflow editor top bar: workflow name, **[Editor | Executions]** switch, Save, Publish,
    *Execute workflow*. Canvas center; `+` / `N` opens the node panel (searchable).
  - Per-workflow Executions tab: list on the left, execution canvas on the right. Filters: status
    (Failed, Running, Success, Waiting), execution start time, and custom execution data key/value
    (set in a Code node).
  - Instance Overview → Executions for all workflows; Execution IDs are shown per row.
  - **Workflow history** (versions of the definition) is separate from **Executions** (runs) — docs
    explicitly warn not to confuse them.
- **Key screens**
  - **Executions list row**: status, Started, Run time, Mode (Trigger/Manual/…), Exec ID; row menu
    offers retry.
  - **Execution detail**: the canvas at run time with per-node status; clicking a node opens NDV with
    three columns **INPUT | PARAMETERS | OUTPUT** (Input/Output switchable between Table, JSON,
    Schema); failed node's error message is shown.
  - **NDV Settings tab**: Execute Once, Always Output Data, Retry On Fail, On Error (stop / continue /
    continue via error output), Notes.
  - **Output panel header** shows item count ("5 items") and a pin icon; pinned output turns purple.
  - **Executions tab in NDV**: when a node ran multiple times (loops), a run-index selector lets you
    step through runs.
- **Key flows**
  - **Debug a failed execution**: Executions tab → click execution → click red node → Input panel to
    see what arrived → *Debug in editor* (failed runs) or *Copy to editor* (successful runs) which
    copies data and pins it on the first node → edit → re-run.
  - **Retry**: row menu → *Retry with currently saved workflow* (re-run old input against fixed
    workflow) or *Retry with original workflow* (re-runs the broken version with previous data).
  - **Build**: add trigger first → `+` on node's right edge auto-connects → double-click node to
    configure → drag field from Schema into a parameter to generate `{{ $json.email }}`.
  - **Pin data**: run node once, click pin (or `P`) → later manual tests reuse frozen data and skip
    the node; production runs ignore pins.
- **Notable UI patterns**
  - **Input | Parameters | Output** three-pane node inspector is the single best debugging layout in
    this category: you see what came in, what the config is, and what went out side by side.
  - **Pinned data** (frozen test fixtures, visually distinct purple) — a strong pattern for
    deterministic re-runs; Cadelora analogue: replay with original payload vs latest payload.
  - "Retry with current vs original workflow" makes **version pinning on retry** an explicit choice
    rather than a hidden default.
  - Execution view is literally the definition graph overlaid with status — operators recognize the
    shape instantly.
  - Schema view supports drag-to-expression; error output ports (continue via error output) show
    branch-level failure handling.
- **Borrow for Cadelora**
  - `/jobs/:jobId` should be a **topology-aware view** (attempt graph/DAG if jobs have steps), with a
    side inspector using the Input | Config | Output triad for each step/attempt.
  - Explicit retry choice: "retry with original version" vs "retry with current version" — directly
    applicable to Cadelora's versioned job definitions/schedules.
  - Run-index / attempt-index navigator for repeated items (batch members, loops) — see `/batches`.
  - Pinned/snapshot data concept for replay and redrive preview.
- **Avoid / gaps**
  - Deleting a workflow deletes its execution history — bad for auditability; Cadelora must keep
    run history independent of definition deletion.
  - Retry eligibility ("Copy to editor" vs "Debug in editor") differs by run outcome, which is
    confusing; keep one consistent retry entry point.
  - No bulk retry in the per-workflow list (row-menu only).
- **Sources**: https://docs.n8n.io/build/understand-workflows/understand-executions/view-executions-for-a-single-workflow ;
  https://docs.n8n.io/build/understand-workflows/understand-executions/debug-executions ;
  https://codingkit.com/n8n/interface/ ; https://thirdygayares.com/n8n/n8n-editor-tour ;
  https://github.com/n8n-io/n8n/blob/3f7258b1/packages/frontend/editor-ui/src/features/ndv/runData/components/RunData.vue

### 4. IFTTT — https://ifttt.com

- **Console summary**
  - Consumer-grade automation with an **Activity feed** (`ifttt.com/activity`) as the only run history:
    a chronological timeline of applet and service events, max 100 most recent items, last few days.
- **Navigation & IA**
  - Top nav: Explore, My Applets, Create. Account menu → Activity, My Services, billing, support.
  - Activity slices: all activity, per-applet (`/activity/applet/<id>`), per-service
    (`/activity/service/<slug>`); per-applet activity reachable from the applet page ("View activity").
- **Key screens**
  - **Activity item** (expandable): Applet ran, Applet updated/created/turned on/off, Applet skipped
    (filter code condition not met, five failed attempts, timeout, paused action service), Applet
    failed (filter-code JS error, usage limit hit, service paused, API timeout/error), service
    connected/disconnected/edited, service offline/online, usage limit exceeded.
  - Expanded item shows details of what IFTTT did; error items show the error message.
- **Key flows**
  - Troubleshoot: open Activity → find failed/skipped item → expand for error → reconnect service or
    check status page → retry happens automatically on next trigger (no manual replay).
- **Notable UI patterns**
  - **Event feed mixes operational and configuration events** (applet turned off, service
    disconnected) in one timeline — helps correlate "why did it stop" with "what changed".
  - "Skipped" is a first-class outcome separate from "failed".
  - Service-health / paused-service state is surfaced inside the run feed, not just on a status page.
  - Clear, human error taxonomy (E1 connect error, E2 timeout, E3 invalid JSON, E4 service error,
    E5 action skipped, E7 rate limit, E0 uncaught) used consistently in service health and request
    search.
- **Borrow for Cadelora**
  - `/jobs/:jobId` timeline should interleave **state changes and operator actions** (cancelled by X,
    paused by QuotaGuard, worker lost, lease reaped) with execution events — the IFTTT feed is a
    consumer-simple version of this.
  - Treat "skipped" (filter/condition not met, quota-denied admission) as its own outcome, not a
    failure.
  - Reason-code taxonomy with stable codes + localized human strings.
- **Avoid / gaps**
  - Feed is capped (100 items, a few days), not filterable, not exportable — unusable for operators.
  - No run detail page, no step data, no manual replay. Cadelora needs all three.
- **Sources**: https://help.ifttt.ai/hc/en-us/articles/115004914234-How-to-use-the-IFTTT-Activity-feed ;
  https://help.ifttt.ai/hc/en-us/articles/115010194547-Common-errors-and-troubleshooting-tips ;
  https://ifttt.ai/docs/applets ; https://help.ifttt.ai/hc/en-us/articles/34293367205403-Account-Security-at-IFTTT

### 5. Activepieces — https://www.activepieces.com

- **Console summary**
  - Open-source (MIT core) flow builder with a Runs page; self-hosted on PostgreSQL + Redis + optional
    S3. Strong "durable execution" story: every run has a **run log** (checkpoint of each finished
    step: input, output, status, duration, error) persisted to Postgres/S3.
- **Navigation & IA**
  - Dashboard → **Runs** (all flows) → click run → builder opens in **view-only mode** with each
    step marked succeeded/failed; **Run Details** panel on the side shows input/output for the
    selected step.
  - Runs table supports multi-select for bulk retry.
- **Key screens**
  - **Run detail**: flow canvas with per-step status; step click → Run Details (input, output, error);
    *Download File* button for file outputs; *Download output* for outputs too large to display.
  - **Runs table**: status, flow, failed step, error; select rows → **Retry**.
- **Key flows**
  - **Retry**: hover run → retry icon → choose **From failed step** (same flow version the run started
    on; prior steps keep outputs and do not re-run) or **On latest version** (new run, same trigger
    data, every step runs). "From failed step" only shows for failed runs; needs edit-runs permission;
    not available past execution-data retention.
  - **Bulk retry**: select many runs in the Runs table → Retry.
- **Notable UI patterns**
  - Two explicit retry modes with clear labels: *From failed step* vs *On latest version*, each with a
    one-line explanation of what re-runs.
  - Retry preserves the **flow version the run started on** for resume-style retry (consistent with
    Make's blueprint and Workato's paused jobs, unlike Workato's rerun).
  - Large outputs are offloaded and referenced, with a download affordance; log-size limits are
    visible as a named terminal status (`LOG_SIZE_EXCEEDED`).
  - Retention (30 days default) is stated in the UI-facing docs and gates retry availability.
- **Borrow for Cadelora**
  - The "resume from failed step on original version" vs "fresh run on latest version" distinction is
    a direct fit for `/dead-letters` redrive: redrive as new attempt on current definition vs replay
    exact original attempt.
  - Show disabled-action reasons inline (retention expired, viewer role, flow inactive).
  - Output truncation with an explicit "download full output" affordance instead of silently cutting.
- **Avoid / gaps**
  - Retry permission is "edit runs"; viewers can't retry — Cadelora should use explicit capabilities
    (jobs:retry, deadletters:redrive) and show forbidden state rather than hiding buttons.
  - No saved filters on Runs.
- **Sources**: https://www.activepieces.com/docs/flows/debugging-runs ;
  https://www.activepieces.com/docs/install/architecture/durable-execution ;
  https://www.activepieces.com/product/workflow-builder ; https://www.activepieces.com/docs/install/reference/limits

### 6. Relay.app — https://www.relay.app (shut down September 2026)

- **Console summary**
  - Human-in-the-loop-first automation tool. Archived/defunct as of Sept 2026; included because its
    run-detail patterns (waiting states, reassignment, manual advance) are directly relevant to
    Cadelora's paused/held states and because its shutdown is a lesson in data portability.
- **Navigation & IA** (as documented pre-shutdown)
  - Top-level **Runs** list → run detail; per-workflow Runs; a personal **inbox** for tasks and
    approvals assigned to the user; Settings → Run History for retention.
- **Key screens**
  - **Run detail**: step list with status; HITL step shows "Waiting for response", assignee (email or
    Slack user), **Reassign**, **Retry step**, **Manually advance** (plan-dependent).
  - Run statuses via public API: `running`, `completed`, `failed`, `paused`, `cancelled`.
- **Key flows**
  - Stuck HITL run: open Runs → run detail → click HITL step → verify assignee → Reassign or Retry
    step; if next step failed, inspect its input for a shape mismatch; manually advance as last resort.
  - API: `POST /runs/{runId}/cancel`, `POST /runs/{runId}/approve` (with optional comment + inputs).
- **Notable UI patterns**
  - **Waiting/held states are shown with the assignee and the action needed**, not just a spinner.
  - Approval action can carry structured inputs forward into the next step.
  - Separate inbox for "needs a human" items — Cadelora could surface held/dead-letter approvals in a
    single "needs attention" tray.
- **Borrow for Cadelora**
  - For paused/held jobs, show *who/what* the job is waiting on, since when, timeout, and the
    available actions (resume/cancel/reassign) in the run header.
  - Shutdown export bundled workflow JSON + prompts + per-run JSON + run-history CSV — a good model
    for Cadelora's own export/portability story (not in scope but worth noting for `/settings/privacy`).
- **Avoid / gaps**
  - Shutdown deleted all run history after short export windows; run-list CSV held metadata only and
    was capped at 100,000 rows, detailed history needed one JSON per run. Cautionary tale for
    Cadelora's `/settings/privacy` export: make full-history export a single, documented, tested flow.
  - HITL notification failures were silent (assignee not in workspace, Slack bot revoked) and the
    run waited indefinitely — Cadelora should show "waiting since X, timeout at Y" and raise an
    attention event.
- **Sources**: https://agentbrisk.com/blog/relay-app-step-failed-fix/ (third-party) ;
  https://apis.io/apis/relay-app/relay-app-runs-api/ (OpenAPI mirror) ;
  https://boringaico.com/guides/when-your-automation-vendor-shuts-down (third-party) ;
  https://servflow.io/alternatives/relay-app (third-party)

### 7. Workato — https://www.workato.com

- **Console summary**
  - Enterprise iPaaS. Each recipe has a **Jobs** tab (job report) and a **Job details** page showing
    input/output per step, with strong support for loops, conditional steps, and error-handling
    blocks.
- **Navigation & IA**
  - Recipe → **Jobs** tab → job report table (customizable columns, up to 10 extra) → click a job →
    Job details.
  - Job details metadata: Job ID, start time, recipe version, status, description, runtime user
    connection, duration, tasks used, rerun #.
  - Job report: filter, customize columns via header ellipsis, export CSV (latest 1,000 rows under
    current filter).
- **Key screens**
  - **Job statuses**: Completed, Failed, Processing, Paused (long action, recipe stopped; resumes on
    restart on its original version), Aborted (rare).
  - **Step detail**: input, output, error; conditional steps show *Condition not met* when not
    executed.
  - **Repeat/loop steps**: an **iteration navigator** ("5 of 5 iterations") with prev/next arrows and
    typed iteration number; nested loops have their own selectors and stay in sync.
  - **Handle errors steps**: a **try navigator** ("3 of 3 tries") to inspect each retry attempt.
  - **Top-level error dropdown**: lists every error across all iterations with Timestamp (locale
    formatted), Adapter, Action, Path (e.g. `3[4] > 5[2] > 6` = loop iteration/try/step), and first
    line of the error; selecting an entry jumps to that step/iteration. Opens on the most recent error.
- **Key flows**
  - **Rerun**: select job checkbox in job report → *Repeat job*; or from job details → *Repeat this
    job*. Uses cached trigger event data, runs the **latest recipe version**, and the rerun keeps
    its **original position** in the job report; job details shows a rerun history and disables
    Repeat when not the latest version.
  - **Debug a loop failure**: open job → error dropdown → jump to failing iteration → Debug tab.
- **Notable UI patterns**
  - **Error dropdown as an index of all failures** in a job with a compact structural path
    (`step[iteration] > step[try] > step`) — excellent for deeply nested/batched work.
  - **Iteration navigator** ("X of N") is exactly the control Cadelora needs for batch member
    drill-down.
  - Locale-formatted timestamps in error list; explicit "recipe version" and "rerun #" in metadata.
  - "A completed job can still be wrong" — docs explicitly encourage checking completed jobs;
    Cadelora's "partial" state should be easy to spot even on success.
- **Borrow for Cadelora**
  - Structural path notation for errors (`attempt[2] > member[1042] > step[3]`) with jump-to links.
  - "X of N" navigator for batch members and retry attempts.
  - Show "Rerun #" / attempt number in the header and keep a rerun history list.
  - Make explicit in redrive UI whether trigger data is the cached original (it is, in Workato) and
    whether the latest definition version will be used.
- **Avoid / gaps**
  - Rerun always uses latest version and may create duplicates — no "replay exact original" option.
  - Rerun keeping the original list position hides recency; Cadelora's `/attempts` should order by
    latest attempt time with a link back to the job.
- **Sources**: https://docs.workato.com/en/recipes/jobs ; https://docs.workato.com/en/recipes/rerun-job ;
  https://docs.workato.com/en/recipes/viewing-jobs-faqs ; https://docs.workato.com/en/recipes/job-debug-tracing.md ;
  https://docs.workato.com/en/recipes/read-only-mode

### 8. Tray.io (Tray.ai) — https://tray.ai

- **Console summary**
  - Enterprise automation platform with a three-pane **Logs** interface for workflow runs, step-level
    replay, and an Insights Hub for org-wide failure counts.
- **Navigation & IA**
  - Workflow → Logs: panel 1 = runs (success/failed), panel 2 = steps for the selected run, panel 3 =
    input/output record for the selected step.
  - Run and step search boxes offer **filters** (e.g. only runs where step "Add customer to sheet"
    failed); search inside JSON payloads. Saved searches are just bookmarked URLs.
  - **LIVE / PAUSED** "logs status button" at the bottom of panels 1–2 freezes incoming runs/steps so
    the view doesn't jump while you read.
- **Key screens**
  - Run log row: success/failure; hover reveals replay and stop (cancel) buttons.
  - Step panel: status, input/output in a code editor (clickable URLs, JSON search, bracket matching,
    code folding, right-click command palette).
  - "Use output" button to update a trigger's output schema from a real run.
- **Key flows**
  - **Replay**: replay an entire run (left column) or an individual step (right column — re-executes
    the failed step and those below it). Replay creates a **new run listed directly beneath** the
    original; the original stays.
  - **Shift-click** a connector step in the logs to jump straight to that step in the builder with
    its properties panel open.
- **Notable UI patterns**
  - **LIVE/PAUSED toggle** for live-updating logs — directly relevant to Cadelora's SSE watch on
    `/jobs/:jobId`: let operators freeze the stream without leaving the page.
  - **Filter runs by "step X failed"** — a cross-cutting filter Cadelora should support on `/attempts`
    (filter by failing step/queue/worker).
  - Step-level replay (only failed step and downstream) vs run-level replay.
  - Ghost processing / log masking: admins can mask step input/output in logs, reveals are
    admin-only, temporary, and audit-logged.
- **Borrow for Cadelora**
  - Pause/resume live stream control on the run detail (and show "paused — N new events" pill).
  - "Step X failed" filter, and "jump to definition/config" from a failed attempt.
  - Log masking + reveal-with-audit fits `/settings/privacy` and `/settings/audit`.
- **Avoid / gaps**
  - Log retention varies by plan (7–30 days) and replay is impossible after retention; Cadelora's
    retention should be configurable and visible in the UI where it matters.
  - Deep-link state is hashed out of the URL for security — makes sharing filtered views awkward.
- **Sources**: https://tray.ai/documentation/platform/enterprise-core/logs-debugging/debug-logs ;
  https://tray.ai/documentation/platform/automation-integration/building-workflows/development-tips ;
  https://tray.ai/documentation/platform/enterprise-core/insights ;
  https://tray.ai/documentation/platform/enterprise-core/security-compliance/building-securely

### 9. Boomi — https://boomi.com

- **Console summary**
  - Enterprise integration platform. **Process Reporting** (Manage → Process Reporting) is the
    execution browser: filters, result tabs, a right-side slide-over execution detail, per-document
    success/error counts, and document-level rerun.
- **Navigation & IA**
  - Filters: date/time range (past hour/24h/week/custom, archived), runtime, process, execution ID,
    execution mode (Listener, Manual, Manual Retry, Scheduled, Scheduled Retry, Sub Process, Test),
    execution worker ID, cluster node ID, hide successes with 0 inbound docs.
  - Result tabs: **Errors**, **Pending**, **Successes** (or All); export CSV; execute a deployed
    process from the same page.
  - Detail view **slides over from the right**, overlapping the results table, resizable, with
    previous/next execution navigation.
- **Key screens**
  - **Execution detail**: process name + status icon (starting, enqueued, pending, completed with
    warnings/errors); Time (locale timezone), Elapsed Time (mm:ss), Documents In/Out, Runtime,
    Execution Type, truncated error description on pink background.
  - **Connection documents list** per connection/step: Name, Connection, Operation, Successes count,
    Errors count (each a filter link), document metadata.
  - **Documents with errors** table: ID, red status icon, Actions menu (View Logs, View Document,
    Re-run Document, Run in Test Mode, View Linked Documents), truncated error message link, size.
  - **Document error detail**: Error Details tab (Execution ID, Process+revision, Step Type, Step,
    Doc References, Stack Trace) and **Resolve Agent** tab (up to 10 ranked solutions from community
    articles).
- **Key flows**
  - **Rerun documents**: open execution → click connection's Successes/Errors → select docs (up to
    25 per page) or none → *Re-run documents* → choose **All Errors**, **All Successes**, or
    **Selected** → OK. Or Actions → Re-run Document from a single error row.
  - **Aborted processes**: runtime restart recovers documents from the Start step; status changes
    from "Recovering documents…" to "Process aborted…" then rerunnable.
- **Notable UI patterns**
  - **Two-level success/failure**: process execution status *and* per-document (per-item) counts with
    drill-down links. This is exactly the mental model for Cadelora batches (10k members).
  - **Slide-over detail with prev/next** lets an operator triage a queue of failures without losing
    list position or filters.
  - **Resolve Agent** (ranked fixes per error) + stack trace with doc references.
  - Explicit queueing reasons in the status tooltip ("Enqueued — simultaneous executions per node
    exceeded; you can cancel a queued execution").
- **Borrow for Cadelora**
  - `/batches` and `/jobs/:jobId` should show aggregate counts (succeeded / failed / pending) with
    drill-down links to filtered member lists, not just a percent bar.
  - Slide-over or split-pane detail with prev/next across the filtered list for `/dead-letters` and
    `/attempts`.
  - Status tooltips that explain *why* something is queued/held (DRR waiting, quota, capacity).
- **Avoid / gaps**
  - Only first 10,000 documents reported per execution; 30-day default retention; filters reset when
    searching by Execution ID. Limits should be visible in Cadelora's partial-state banners.
- **Sources**: https://help.boomi.com/docs/Atomsphere/Integration/Integration%20management/c-atm-Process_reporting_c49a74c4-026d-4c0d-a69e-4fca30ed34a3 ;
  https://help.boomi.com/docs/Atomsphere/Integration/Integration%20management/r-atm-Process_execution_detail_view_e48ac4f2-36ed-49f3-9ea0-7fb562a05da4 ;
  https://help.boomi.com/docs/Atomsphere/Integration/Integration%20management/c-atm-Rerunning_documents_in_Process_Reporting_bc807a70-0433-4770-9f91-779e573fb816 ;
  https://help.boomi.com/docs/Atomsphere/Integration/Integration%20management/c-atm-Process_execution_document_viewing_6f00f633-7472-4a85-8f37-c8e91042baa7

### 10. Parabola (now Prowork) — https://parabola.io / https://prowork.ai

- **Console summary**
  - Spreadsheet-like data workflow builder (CSV/Excel/Sheets in → transform steps → out). Rebranded
    to **Prowork**; the Flow run history panel and canvas-top schedule/trigger/history controls are
    the relevant parts.
- **Navigation & IA**
  - Canvas top-right pill: **Canvas | Dashboard**, plus dedicated **Schedules**, **Triggers**, and
    **History** buttons (restored to the top-level pill in Aug 2026); schedule/trigger icon turns
    green when active.
  - **Run History panel** in the flow; a published-flow dashboard combines run history, schedules,
    and in-progress statuses.
- **Key screens**
  - **Run history**: "Load more" loads 20 more runs per click (all past runs); expanded run shows
    email/webhook details and downloadable links for ingested files; **credits used** per run
    (older runs show "Credits unavailable", with a refresh icon if not ready); log text reorganized
    for readability.
  - Failed run rows expand with "+" to show error messages logged at the time (even if the flow has
    since been fixed).
- **Key flows**
  - Inspect a failed historical run: Live/History → expand "+" on the failed run → error message;
    fix flow → rerun.
  - Pause new runs, pause queued runs, or clear the queue from run history; a scheduled flow pauses
    by default after **10 consecutive failures** (configurable in Flow settings).
- **Notable UI patterns**
  - Per-run **credits used** as an inline column in run history (cost observability at run level).
  - **Consecutive-failure auto-pause** with the count and rule visible.
  - Queue controls (pause new / pause queued / clear queue) living next to run history.
  - Published-mode dashboard distinct from build mode to avoid editing-while-live confusion.
- **Borrow for Cadelora**
  - `/batches` and `/jobs` could show consecutive-failure state and "auto-paused after N failures"
    for schedules/queues (relevant to `/schedules` misfire history and `/queues`).
  - "Load more" cursor pagination with a visible count; per-row cost units.
  - Queue pause/resume/clear actions belong on `/queues` with confirmation and audit entries.
- **Avoid / gaps**
  - Older runs lack credits ("Credits unavailable") — Cadelora should persist cost data with the
    attempt from the start.
  - Hourly trigger offsets historically required support (community answer) — Cadelora's schedule
    editor should support explicit minute offsets and timezone.
- **Sources**: https://parabola.io/updates/understand-what-data-flows-through-your-flows ;
  https://parabola.io/updates/view-all-past-flow-runs ; https://prowork.ai/updates ;
  https://community.parabola.io/t/see-log-details-for-intermittent-errors-hourly-triggers-at-other-than-00/2206 ;
  https://www.16idc.com/en-us/provider-detail/parabola (third-party)

### 11. Gumloop — https://www.gumloop.com

- **Console summary**
  - AI-native workflow builder (workbooks hold multiple workflows as tabs). Run history is the
    **Previous Runs** tab plus a per-run **Run Log** with per-node status, timing, credit cost,
    inputs/outputs and loop-iteration visibility.
- **Navigation & IA**
  - Workbook → workflow tab → **Previous Runs** tab; a run report is also reachable from the
    top-right during/after a run; run_id-scoped URLs.
  - Run log: per-node execution status, duration, credit cost, inputs/outputs, subflow drill-down,
    per-iteration view for Loop Mode nodes, and workflow summary (total time, total credits).
- **Key screens**
  - **Error panel** on failed node: plain-language message, run details ("Failed in 1.30s, 1 Credit
    used"), buttons **View Inputs/Outputs**, **Fix with Gummie**, **Report to Gumloop Team**.
  - Live logs visible while the flow executes; per-node live status indicators.
- **Key flows**
  - Run → watch live logs → on failure read error panel → Fix with Gummie (pre-filled chat) or edit
    node → re-run; Resume/run-from-node to test a change without re-running the whole sequence.
  - Loop Mode on a node processes a list item-by-item (often in parallel) with a batch indicator on
    the node; per-iteration visibility in the run log.
- **Notable UI patterns**
  - **Credit cost and duration shown per node and per run** — strong precedent for showing QuotaGuard
    cost on every attempt/step.
  - Error panel pairs a plain-language message with action buttons (view data / fix / report).
  - Per-iteration visibility for loops in the run log (see Workato's iteration navigator too).
  - Failure email includes workflow name, run link, and error details; can be scoped to trigger-based
    failures only.
- **Borrow for Cadelora**
  - Put cost units on every step row and in the run summary; show "Failed in Xs · N units" in the
    error header.
  - "Run from this step" affordance (where semantics allow) with explicit note that prior steps'
    outputs are reused.
  - Notify-on-failure with a link straight to the run; filter noise by trigger type.
- **Avoid / gaps**
  - No automatic workflow-level retries (third-party reviews); failed runs still bill nodes that ran.
    Cadelora should state billing on failed/partial attempts clearly.
  - Forum reports of logs missing for some nodes when branches reconverge — show "waiting on
    upstream" explicitly for unexecuted nodes.
- **Sources**: https://www.datacamp.com/tutorial/gumloop-tutorial ;
  https://hostadvice.com/blog/ai/automation/n8n-vs-gumloop/ (third-party) ;
  https://zoen.space/comparisons/gumloop (third-party, secondary) ; https://forum.gumloop.com/t/cannot-not-see-log-files-for-all-components/2420

### 12. Lindy — https://www.lindy.ai

- **Console summary**
  - AI agent/assistant builder ("Lindy") with agents, Skills, Memory, Routines (schedules) and event
    triggers. Run history lives in each agent's **Tasks** tab; execution is orchestrated on Temporal
    Cloud (per Lindy case study).
- **Navigation & IA**
  - Agent → **Tasks** tab → filter by status (Completed, Failed, In Progress) → click a task to see
    which step failed and why; task detail view with duration, steps, red failed steps.
  - Workspace-level: Home (chat + activity), Routines, Skills, Memory, Integrations, Usage/credits,
    audit logs (Enterprise).
- **Key screens**
  - Task list filtered by status; task detail showing step-level status and errors.
  - Builder: conversational ("Build an agent or perform a task") plus visual node graph
    (trigger → steps → output) that can be edited node-by-node; Test run before Deploy/Turn On.
  - Usage/credits page: estimate cost per task, what it used, and why work paused.
- **Key flows**
  - Create via prompt → clarify → visual workflow auto-generated → click nodes to edit/replace →
    Test → Deploy. Review runs: Tasks tab → failed filter → open task → failing step → fix.
  - Dry runs: ask for a dry run to see what a routine would do on real data without doing it.
- **Notable UI patterns**
  - **Dry run** as a first-class request for routines (preview effects without side effects).
  - Task status filter trio (Completed / Failed / In Progress) and "red steps" failure marking.
  - Agent-level task history rather than a single global run list — Cadelora could allow
    per-queue/per-schedule run scoping.
  - "Why work paused" surfaced on the usage page (credits exhaustion pauses work) — mirrors
    QuotaGuard holds.
- **Borrow for Cadelora**
  - Paused-for-quota state should explain itself on both the job and `/billing` (cost cap reached,
    when the window resets, how to raise the cap).
  - Dry-run/preview for redrive (show which members would be re-enqueued) before committing.
  - Per-queue/per-schedule scoped run views in addition to global `/attempts`.
- **Avoid / gaps**
  - Run logs alone are described as basic fleet observability (third-party); no cross-run metrics
    dashboard. Cadelora's `/status` and `/queues` should carry the aggregate health view.
  - Multi-agent coordination/approvals were limited (third-party).
- **Sources**: https://docs.lindy.ai/llms.txt ; https://www.lindy.ai/product ;
  https://temporal.io/resources/case-studies/lindy-reliability-observability-ai-agents-temporal-cloud ;
  https://claudeatlas.com/skills/jeremylongshore/lindy-observability/ (third-party) ;
  https://www.simplifyingcomplexity.tech/p/lindy-ai-agent-builder (third-party)

---

## Category F — Per-company teardowns

### 1. GitHub Actions — https://github.com/features/actions

- **Console summary**
  - Repository → **Actions** tab. Left sidebar lists workflows; main pane is the run list; clicking a
    run opens the run summary with a live **job graph**, a Jobs sidebar, and per-job step logs.
  - Internally Actions uses the Checks API: one check suite per workflow run, one check run per job,
    steps inside each job.
- **Navigation & IA**
  - Run list (per workflow): status icon (green check / red X / yellow dot in progress), commit
    message, branch, duration, relative time. Filter by status/branch/actor/event/date (standard
    GitHub run-list filters).
  - Run summary page: top = title/commit/actor/artifacts; annotations banner; **graph** of jobs with
    edges for dependencies; **Jobs** list in the left sidebar; right side = selected job's steps and
    logs; top-right actions: **Re-run jobs** dropdown, Cancel workflow (while running), `…` menu
    (download log archive).
  - Attempt switcher: "Latest" dropdown next to the run name to view a previous run attempt.
- **Key screens**
  - **Job step list**: steps top-to-bottom with status icon and exact duration; GitHub adds "Set up
    job" and "Complete job" bookkeeping steps; failed steps are **auto-expanded and highlighted red**
    with the failing line easy to spot.
  - **Log viewer**: monospace console, line numbers are permalinks (click line number → URL to that
    line); **Search logs** box (only searches expanded steps); `…` → download log archive; step
    groups are collapsible.
  - **Summary tab** per job: markdown job summary alongside step logs (richer than raw log lines).
  - **Annotations**: warnings/errors surfaced above the log near the top of the run page (e.g.
    deprecated action version).
- **Key flows**
  - **Re-run**: run summary → *Re-run jobs* → **Re-run all jobs** or **Re-run failed jobs**; optional
    **Enable debug logging** checkbox; confirmation dialog **lists every job that will be re-run,
    including downstream dependents**. Limit: 30 days, max 50 re-runs.
  - **Re-run a single job**: hover a job in the Jobs sidebar → re-run icon; or from the logs view.
  - **Partial re-run behaviour**: re-run jobs + their dependents; untouched jobs keep previous outputs
    for the new jobs to consume; new jobs appear **alongside** previous jobs in the same run view;
    only re-run minutes count toward usage.
  - **Review previous attempts**: Latest dropdown → earlier attempt; download archive for a partially
    re-run workflow only includes re-run jobs.
- **Notable UI patterns**
  - **Confirmation dialog enumerates downstream jobs** before a partial re-run — essential trust
    pattern for Cadelora dead-letter redrive.
  - **Attempts as a dropdown on the run**, with jobs from all attempts visible together in one run
    view (color/label per attempt).
  - Failed step auto-expanded; durations on every step; "why it failed" visible before opening logs.
  - Debug-logging toggle scoped to the re-run (not a global setting change).
  - Permalink per log line; log search scoped to expanded steps with an explicit note.
  - Job Summary tab separates human-readable result from raw logs.
  - Job graph shows dependencies; clicking a node selects the job.
- **Borrow for Cadelora**
  - `/jobs/:jobId`: header actions *Cancel* (while active) / *Re-run* (after terminal) with dropdown;
    attempt switcher; attempt badges on attempt rows; "Re-run failed" confirmation listing affected
    downstream jobs/steps.
  - Attempt timeline: each attempt as a collapsible section with steps, duration, status, and
    auto-expanded failure; previous attempts reachable without losing the current one.
  - Debug/verbose logging toggle on re-run or redrive.
  - Log line permalinks (`?attempt=2&step=3#line-118`) for sharing; job summary/notes tab.
  - Annotations strip at top of run page for cross-cutting warnings (e.g. "lease fenced at attempt
    3", "quota cap reached").
- **Avoid / gaps**
  - Partial re-runs merge jobs from different attempts into one list; without care it becomes
    ambiguous which attempt produced what. Cadelora has first-class attempts + fence tokens — make
    attempt ownership visually unambiguous.
  - Log search ignores collapsed steps (explicitly documented limitation).
  - Run list is paginated and filter set is GitHub-specific; Cadelora needs queue/worker/tenant
    filters too.
- **Sources**: https://docs.github.com/en/actions/how-tos/manage-workflow-runs/re-run-workflows-and-jobs ;
  https://docs.github.com/en/actions/how-tos/monitor-workflows/use-workflow-run-logs ;
  https://docs.github.com/en/actions/how-tos/monitor-workflows/use-the-visualization-graph ;
  https://docs.github.com/en/actions/how-tos/monitor-workflows/view-workflow-run-history ;
  https://blog.github.com/news-insights/product-news/save-time-with-partial-re-runs-github-actions/ ;
  https://www.devstuffs.com/github-actions/core-building-blocks/run-logs-and-job-summaries/ (third-party)

### 2. GitLab CI/CD — https://gitlab.com

- **Console summary**
  - Project → Build → **Pipelines** (list) → pipeline detail (stage columns of jobs, mini pipeline
    graph) → **job page** with trace log and a right sidebar of metadata. Also **Jobs** list and
    **Schedules**.
  - Long design history (public epics/MRs) on making job logs a self-scrolling terminal while keeping
    Retry reachable and moving metadata into the sidebar.
- **Navigation & IA**
  - Pipelines list: status, pipeline ID, commit/branch, triggerer, stages mini-graph; filter by
    status, branch, tag, source, user; "Failed jobs" / "Jobs" tabs.
  - Pipeline detail: stage columns (or graph) with jobs as nodes; grouped jobs; child pipelines via
    bridge jobs; tabs for Pipeline editor, Code quality, Security, etc.
  - Job page (restructured 2023): title + actions (Retry, Cancel, Erase log, New issue for failed
    job) in the page header; scrollable **job log**; sidebar with stage, jobs list, artifacts,
    commit, tags, runner.
- **Key screens**
  - **Job log (trace)**: monospace, collapsible sections, colored output, "scroll to bottom" control,
    raw log link, erase log, auto-scroll (newer versions), log sections highlighted; mobile layout
    keeps titlebar/meta scrolling out of view.
  - **Job sidebar**: retry/cancel, erase job log, artifacts, "New issue" pre-filling error.
  - **Retry with updated variables**: manual jobs now show side-by-side **Run again** and **Edit**
    buttons instead of a dropdown.
  - **Retry button** on pipeline detail and jobs list; filter retried jobs toggle on job page.
- **Key flows**
  - **Retry a job**: job page → Retry (creates a new job in the same stage, keeping prior attempt
    visible/linked). Retry failed jobs from pipeline detail; cancel pipeline/job while running.
  - **Debug**: failed job auto-opens? (job log shows failing section) → read trace → Retry or
    Retry with updated variables / Run again.
  - **CLI parity**: `glab ci view` renders pipeline stages, toggles job trace with Enter, Ctrl+R run/
    retry, Ctrl+D cancel, arrow-key navigation.
- **Notable UI patterns**
  - **Terminal-like log that scrolls internally** with auto-scroll; header/sidebar stay put.
  - **Retried jobs remain visible and linked** ("retried" badge), with a filter to hide them.
  - **"New issue" from a failed job** — turns a failure into a tracked follow-up.
  - Erase log is a separate, explicit action from delete job.
  - **Mini pipeline graph** in the sidebar for jumping across stages/jobs.
  - Design docs propose a future **slide-out panel** with collapsible log sections and the failed
    section highlighted as a shell script — a good target for Cadelora attempt logs.
  - Retry-with-edited-variables as two explicit buttons.
- **Borrow for Cadelora**
  - Attempt rows in `/jobs/:jobId` mirror GitLab's job retries: never overwrite; badge "retry of
    attempt 1"; filter "hide superseded attempts".
  - Self-scrolling log pane with "jump to latest" / "auto-scroll on" toggle (pairs with SSE watch).
  - "Open issue / copy diagnostic" from a failed attempt (Cadelora: copy run ID, fence, worker,
    error into clipboard / new audit note).
  - Log sections collapsible with failed section auto-expanded and highlighted.
  - Clear separation: Retry (same inputs/version) vs Run again with edited inputs/variables.
- **Avoid / gaps**
  - Historically Retry could be scrolled out of view when the log auto-scrolled — keep actions in a
    sticky header. Cadelora must keep Cancel/Retry always visible on mobile.
  - Sidebar metadata sprawl (runner, tags, commit, etc.) — Cadelora should show only job-relevant
    metadata (queue, worker, lease, fence, quota).
- **Sources**: https://gitlab.com/gitlab-org/gitlab-foss/-/work_items/24339 ;
  https://gitlab.com/gitlab-org/gitlab-foss/-/merge_requests/11848 ;
  https://gitlab.com/gitlab-org/gitlab/-/merge_requests/130317 ;
  https://gitlab.com/gitlab-org/gitlab/-/merge_requests/176368 ;
  https://gitlab.com/groups/gitlab-org/-/work_items/5022 ; https://docs.gitlab.com/cli/ci/view/

### 3. Buildkite — https://buildkite.com

- **Console summary**
  - Pipeline builds with the redesigned **build page** (GA 2025): collapsible **sidebar** of steps,
    main content tabs **Summary | Steps | Annotations** (plus Canvas, Table, Waterfall, Tests views),
    and a resizable **step panel** (logs, artifacts, environment) that docks right, bottom or center.
  - Engineered explicitly for very large builds (thousands of steps; Waterfall supports beyond the
    classic 5,000-job limit).
- **Navigation & IA**
  - Sidebar: hierarchical steps; **pipeline order** or **group by state** (failed/waiting pinned to
    top) — remembered per user; expand/collapse groups; step search (`s`); jump to next failure
    (`f`); follow mode (`j`) for in-progress builds; `esc` clears selection.
  - Tabs: Summary (commit, creator, trigger, overview), Steps, Annotations, Canvas (dependency
    graph), Table (all jobs, sortable columns, state filter), Waterfall (timeline), Tests.
  - Mobile: full build page works; Canvas/Table/Waterfall hidden on phones.
- **Key screens**
  - **Step panel**: tabs Logs, Artifacts, Environment variables; drag-to-resize; layout toggle;
    retries selector to switch attempts; skipped steps show the reason inline (tooltip in list/canvas,
    reason in panel for command/trigger steps).
  - **Waterfall**: Gantt-style rows; job bar segments = waiting for agent (light gray), dispatching
    (orange), running (green/red/orange/dark gray for pass/fail/running/canceled); dashed line before
    bar = time **limited** (concurrency group / platform limit); hover shows phase durations and
    dependencies; wait steps as diamonds; block/input steps as bars showing wait time and who
    unblocked; trigger steps show active time; group/parallel/matrix parent rows with nested
    children; zoom controls, drag-to-zoom, Fit whole build, Follow mode (`J`).
  - **Table view**: every individual job (not collapsed by parallel step), sortable, state filter.
  - **Retry indicators**: sidebar shows retry indicator on steps; expand chevron shows previous
    attempts directly in build list (opt-out "Show past retry attempts").
  - **Job footer**: exit status / signal reason (e.g. agent stopped, canceled).
- **Key flows**
  - **Triage**: open build → sidebar grouped by state → failed steps on top → `f` cycles failures →
    step panel logs → retry selector across attempts → exit status in footer.
  - **Retry**: primary action adapts to state — **Retry failures** (failed build with retry-eligible
    jobs), else **Rebuild**, else **New build**; other actions in dropdown with explanations when
    disabled. Rebuild creates a new build copying commit/branch/message/env; Retry failures retries
    all eligible failed command jobs.
  - **Unblock**: block/input steps can be unblocked directly from Waterfall (permission-gated).
  - **Search steps**: type keyword, first matching label portion underlined, top 10 matches + "Show
    all".
- **Notable UI patterns**
  - **Group-by-state sidebar** with failed/waiting pinned to the top — the single most useful
    "large run" navigation pattern found.
  - **Waterfall phase breakdown** (waiting vs dispatching vs running vs limited) — maps directly to
    Cadelora attempt lifecycle (admitted → leased → running → fenced), and the dashed "limited" line
    maps to DRR/QuotaGuard waiting.
  - **Primary action button changes with state** and disabled options explain why.
  - Keyboard shortcuts for failure cycling/search/follow; persisted user view preferences
    (grouping, default view, panel docking).
  - Skipped steps state their reason without opening logs.
  - Retried steps preserve immutable history; previous attempts expandable in place.
- **Borrow for Cadelora**
  - `/jobs/:jobId` (and `/batches` member view): sidebar step/attempt list with a "group by state"
    toggle that pins failed/held/blocked items; `f` to jump to next failure.
  - Waterfall/Gantt for attempt timeline: segments for queued (DRR), admitted, leased, running,
    fenced, retry backoff; hover for durations; dependency hints (retry → previous attempt).
  - Adaptive primary action (Cancel while running; Retry/Redrive when failed; Re-run when done) with
    disabled reasons surfaced.
  - Step search + "show all" and match highlighting.
  - Sticky "skip/why not executed" reasons (e.g. "not admitted — quota cap", "fenced by attempt 4").
- **Avoid / gaps**
  - Three parallel views (Canvas/Table/Waterfall) is a lot of surface; Cadelora should ship one
    strong timeline + one list, not five.
  - Docs admit search "isn't built in yet" for browser-level step finding in large builds in one
    place (contradicts newer sidebar search) — search quality matters at 1k+ steps.
- **Sources**: https://buildkite.com/docs/pipelines/build-page ; https://buildkite.com/docs/pipelines/dashboard-walkthrough ;
  https://buildkite.com/docs/pipelines/insights/waterfall ; https://buildkite.com/docs/pipelines/configure/retry ;
  https://buildkite.com/resources/changelog/266-introducing-the-new-build-page-engineered-for-scale-and-flexibility ;
  https://buildkite.com/resources/changelog/290-the-next-phase-of-the-build-page-experience ;
  https://buildkite.com/resources/changelog/372-view-previous-job-attempts-in-the-build-list ;
  https://buildkite.com/resources/changelog/449-a-redesigned-waterfall-view/

### 4. CircleCI — https://circleci.com

- **Console summary**
  - Web app with sidebar: Home, **Pipelines**, Projects, Deploys, **Insights**, org/project settings.
    Pipelines dashboard → expandable pipeline rows → workflow graph → job page with tabs.
  - Hierarchy: pipeline run → workflows → jobs → steps.
- **Navigation & IA**
  - Pipelines dashboard filters: All / Just your pipelines / project / branch / date range ("Greater
    than 90 days") / status multi-select (e.g. Failed + Needs Approval); filter icon.
  - Expand a pipeline row to see workflow status; multi-workflow pipelines show a grey bar on the
    left; workflows open into a graph; breadcrumbs (job → workflow → pipeline → branch → project).
  - Insights: org → project → workflow → jobs/tests; time range 24h/7/30/60/90 days; success rate,
    duration p50/p95, credit usage; explicitly not real-time (up to 24h delay) and not billing-grade.
- **Key screens**
  - **Workflow graph**: jobs as nodes, dependencies as edges; status-colored.
  - **Job page tabs**: **Steps** (steps beside selected step's output, streamed while running),
    **Tests** (failures first, filter by outcome/name, sort, select to see message), **Artifacts**
    (file tree, open/download), **Timing**, **Resource usage** (CPU/memory vs limits, hover chart,
    min/mean/max/peak; suggests smaller resource class).
  - **Step output**: failed step auto-expanded and marked with error; **Explain error** button for a
    plain-language summary; search, share, download output.
  - **Rerun dropdown**: Rerun job, Rerun from failed, Rerun workflow, **Rerun job with SSH** (adds
    "Enable SSH" / "Wait for SSH" steps; new job in same pipeline).
- **Key flows**
  - Debug: Pipelines → project filter → workflow → job → failed step auto-expanded → Explain error →
    Rerun from failed or Rerun job with SSH.
  - Approve a hold job / cancel running job from hover actions on the job.
  - Insights drilldown from workflow or pipeline page via breadcrumbs.
- **Notable UI patterns**
  - **Hover actions on jobs** (Approve if on hold, Cancel if running, Rerun with SSH, open details).
  - **"Rerun from failed"** as a distinct option from "Rerun job" and "Rerun workflow".
  - Job page tabs keep logs, tests, artifacts, timing, resource usage one click apart.
  - "Explain error" inline next to the failed step (AI-assisted but scoped to the failure).
  - Insights explicitly labeled as not billing-grade, with a link to Plan Overview for money.
  - CLI parity: arrow keys/Enter/Esc to move run → workflows → jobs → steps.
- **Borrow for Cadelora**
  - `/jobs/:jobId` tab set: Attempts/Steps · Logs · Artifacts · Cost/Quota · Timing (and Attempt
    history). Artifacts route already exists — deep-link from job to filtered `/artifacts`.
  - "Rerun from failed" semantics for multi-step jobs; keep "Rerun job" (fresh) distinct.
  - Hold/approval states with Approve/Cancel hover actions.
  - Insights-style `/status` dashboard with explicit freshness labels ("data up to 24h delayed" →
    Cadelora: "as of 10:42:01, 3s ago") and a link to `/billing` for authoritative money numbers.
- **Avoid / gaps**
  - Resource usage/timing charts are per-job only; no combined "why is this slow" view.
  - Insights vs billing discrepancy is documented — don't mix derived cost metrics with invoice data.
- **Sources**: https://circleci.com/docs/guides/getting-started/quickstart/ ;
  https://circleci.com/docs/guides/about-circleci/introduction-to-the-circleci-web-app/ ;
  https://circleci.com/docs/guides/insights/insights/ ; https://circleci.com/docs/guides/execute/ssh-access-jobs/ ;
  https://marketplace.visualstudio.com/items?itemName=circleci.circleci

### 5. Argo Workflows (UI) — https://argo-workflows.readthedocs.io

- **Console summary**
  - Kubernetes-native workflow engine with a React UI: workflow list, workflow detail with tabs
    **Summary | Events | Timeline | Workflow (graph)**, and a resizable side panel for the selected
    node (Logs, Events, YAML, Artifacts).
  - Open-source: the UI code shows the exact interaction model (node selection drives a side panel,
    retry/resubmit are side-panel "middle" panels).
- **Navigation & IA**
  - Left nav (workflows, workflow templates, cron workflows, archived workflows); namespace-scoped.
  - Workflow detail tabs: Summary (parameters, artifacts, cost optimisations, warnings), Events,
    Timeline, Workflow graph; URL query params persist `tab`, `uid`, `nodeId`, `sidePanel`.
  - Workflow list filters: phase/status, labels, date; cron workflows are a separate list.
- **Key screens**
  - **DAG graph**: nodes for pods/steps/DAG tasks, status-colored, edges for dependencies; artifacts
    appear as clickable elements in the DAG.
  - **Node side panel — Summary**: NAME, ID, TYPE, PHASE, MESSAGE, START TIME, END TIME, DURATION,
    PROGRESS, MEMOIZATION (key/cache/hit), POD NAME, HOST NODE NAME, FAIL HOSTS (for Retry nodes),
    RESOURCES DURATION.
  - **Node actions**: LOGS (per container), EVENTS, MANIFEST (YAML), **RESUME** (Suspend nodes, with
    optional output parameters in a confirm popup), **RETRY NODE** (only for Succeeded/Failed nodes),
    artifact download.
  - **Logs side panel**: streams from cluster (`follow=true`) with grep filter; falls back to archived
    logs artifact after completion; pooled tasks explain "no live logs; archived when finished".
- **Key flows**
  - Run → watch graph update live → click a node → logs stream in side panel (grep) → on failure
    RETRY NODE (opens retry panel) or fix template and RESUBMIT.
  - Suspend/approval: RESUME popup optionally sets output parameters before resuming.
  - Artifacts: click artifact in DAG → side panel previews images/text/HTML/JSON in sandboxed iframe
    (CSP disables JS) or directory listing.
- **Notable UI patterns**
  - **Deep-linkable node selection** (`nodeId`, `sidePanel` in URL) — shareable links to a node's
    logs.
  - **Retry is a node-level action** with eligibility gated to terminal nodes (Succeeded/Failed);
    workflow-level Resubmit and Retry are separate panels.
  - **MEMOIZATION hit/miss** shown in node summary — useful for cached steps.
  - **Suspend node** with resume-time parameter entry — a clean approval-gate pattern.
  - Archived-log fallback with explicit messaging when live logs no longer exist.
  - DAG "Workflow" tab vs linear "Timeline" tab — graph for structure, timeline for order.
- **Borrow for Cadelora**
  - URL-addressable selection on `/jobs/:jobId`: `?attempt=3&step=logs` so links open the exact
    attempt/step/log.
  - Side panel (not full page) for step/attempt details with tabs Logs · Events · Config (YAML/JSON)
    · Artifacts.
  - Retry/Resume actions live in the selected node/attempt panel with eligibility rules.
  - Explicit "logs archived / no live logs" messaging for finished jobs and workers lost.
  - Timeline tab + graph/attempt-chain tab.
- **Avoid / gaps**
  - Node summary is dense with Kubernetes jargon (pod, host node, memoization) — Cadelora should use
    its own vocabulary (queue, worker, lease, fence, attempt).
  - No bulk retry of nodes; per-node only.
- **Sources**: https://github.com/argoproj/argo-workflows/blob/main/ui/src/workflows/components/workflow-details/workflow-details.tsx ;
  https://github.com/argoproj/argo-workflows/blob/f016ad89/ui/src/workflows/components/workflow-node-info/workflow-node-info.tsx ;
  https://argo-workflows.readthedocs.io/en/stable/artifact-visualization/ ;
  https://github.com/argoproj/argo-workflows/blob/main/ui/src/shared/services/workflows-service.ts ;
  https://github.com/argoproj/argo-workflows/tree/main/ui

### 6. Spinnaker (Deck UI) — https://spinnaker.io

- **Console summary**
  - Multi-cloud continuous-delivery platform. Deck UI: application → Pipelines → **Executions**;
    execution details is a horizontal pipeline graph of stages with a details pane for the selected
    stage.
- **Navigation & IA**
  - Application tabs: Clusters, Load Balancers, Firewalls, Pipelines, **Executions**, Tasks,
    Configuration.
  - Executions list filters: status (running, succeeded, failed, …), pipeline name, trigger type,
    time window; execution details lazy-loaded.
  - Execution detail: pipeline graph (stages as nodes) + per-stage details; polling refresh with
    incremental updates.
- **Key screens**
  - **Stage nodes**: status color, duration shown by default, completed time in stage details.
  - **Stage details pane**: per-stage context — e.g. Webhook stage shows URL, payload, status URL and
    final status; Manual Judgment shows instructions and configured input options; stage
    expressions/context available.
  - **Manual Judgment stage**: pauses execution, shows instructions, Continue button plus optional
    radio inputs that downstream stages can reference.
  - **Pipeline graph minimization**: graphs with many stages (>500 default threshold) render a
    minimized view with **Expand** to load the full graph.
- **Key flows**
  - Start manual execution → watch stage graph fill in → open a failed stage → read context → retry
    failed stage or whole execution; pause/resume/cancel execution from execution actions.
  - Manual judgment: click Continue, choose input options, downstream stages branch on choice.
- **Notable UI patterns**
  - **Stage durations by default** and completed timestamps in stage details.
  - **Stage-context inspector** (webhook URL/status, judgment inputs) — every stage exposes its
    inputs/outcomes in one pane.
  - **Graph minimization for huge pipelines** to keep first paint fast.
  - Manual judgment with structured input options (not just approve/deny).
- **Borrow for Cadelora**
  - For large jobs/batches, render an aggregate/placeholder node and load detail lazily (same idea
    as Spinnaker's graph minimize) — needed for 10k-member batches.
  - Approval/held states with optional input fields (Cadelora resume could accept a note/override).
  - Execution actions: pause, resume, cancel — Spinnaker exposes all three; Cadelora currently only
    CancelJob per requirements.
- **Avoid / gaps**
  - Polling-based refresh (no SSE); details can be slow on big pipelines.
  - Heavy app-centric IA (clusters, firewalls) is irrelevant to Cadelora.
- **Sources**: https://github.com/spinnaker/deck/pull/6215 ; https://github.com/spinnaker/deck/pull/9126 ;
  https://github.com/spinnaker/deck/pull/8818 ; https://github.com/spinnaker/deck/issues/9562 ;
  https://spinnaker.io/docs/reference/pipeline/stages/ ; https://deepwiki.com/spinnaker/deck/4.1-pipeline-execution-system

### 7. Codefresh — https://codefresh.io

- **Console summary**
  - Container-native CI/CD (now part of Octopus). **Builds** tab with global and per-project views,
    build detail with step boxes, logs, YAML, annotations, restart from failed step, build tree, and
    an interactive pipeline debugger.
- **Navigation & IA**
  - Sidebar: Pipelines, **Builds**, Environments, etc. Builds view has global (all pipelines) and
    project views; filter bar with multi-select filters (pipeline, branch, committer, environment,
    status, trigger type, git event, annotations) and date range; active filters shown at top;
    **Save as View** for reusable filters.
  - Build detail: step view with columns per pipeline stage; tabs YAML, Output, Build Tree; bottom
    Output pane for full-build logs.
- **Key screens**
  - **Builds list row**: status icon, git hash, committer, pipeline, duration; child-build icon and
    Parent Build link/tooltip; 3-dot menu (View logs, View YAML, View/add annotations, images, test
    reports).
  - **Step view**: one box per step (including built-in Initializing Process, Cloning Main
    Repository); step status icons (running, running in debug, pending approval, approved, denied,
    terminating, terminated, error).
  - **Logs**: per step or whole build; Filter Logs by step(s); search; share selected lines as a URL
    that opens to the exact highlighted location; download HTML/text; size limits 100 MB build /
    20 MB step.
  - **Build Tree**: pan/zoom canvas of parent/sibling/child builds; selected build tagged "Current";
    builds with error or action-needed status always shown; collapse-all hides healthy builds.
- **Key flows**
  - **Restart**: from beginning (same state/commit) or **from failed step** (right-click failed step
    → Restart from this step; or Restart dropdown in Builds row); must be permitted by pipeline
    policy.
  - **Debug mode**: toggle Debug on run, or bug icon on a running pipeline, or "Restart in debug
    mode" → place breakpoints (Before / Override / After) → execution pauses → terminal in step →
    inspect → Continue.
- **Notable UI patterns**
  - **Share a log segment via URL** with the exact lines highlighted.
  - **Breakpoints + embedded terminal** for live debugging of a paused step (advanced; Cadelora
    doesn't need it but the "paused state with attached operator console" is conceptually similar
    to lease inspection).
  - **Build Tree** for fan-out/fan-in runs.
  - **Saved filter views** ("Save as View").
  - Annotations as filterable key=value metadata on builds.
- **Borrow for Cadelora**
  - Saved filter views on `/attempts` and `/jobs` (per operator/team), with active-filter chips.
  - Log segment sharing (line range → URL with highlight).
  - "Restart from failed step" only when policy permits; explain disabled state.
  - Parent/child job relationships if Cadelora supports parent-child or batches spawning jobs.
- **Avoid / gaps**
  - Log size limits silently stop generating logs; Cadelora should show "log truncated at N MB" in
    the viewer.
  - Debug terminal requires paid tier features — feature-gating core triage actions is bad.
- **Sources**: https://codefresh.io/docs/docs/pipelines/monitoring-pipelines/ ;
  https://codefresh.io/docs/docs/pipelines/debugging-pipelines/ ; https://codefresh.io/docs/docs/pipelines/configuration/pipeline-settings/ ;
  https://codefresh.io/docs/docs/pipelines/run-pipeline/

### 8. Jenkins (Blue Ocean / Pipeline Graph View) — https://jenkins.io

- **Console summary**
  - Blue Ocean was the 2017-era rethink of Jenkins pipeline visualization; **deprecated July 2026**.
    Current Jenkins guidance: **Pipeline Graph View** plugin (graph + stage view + inline logs +
    restart from stage) and **Pipeline: Stage View** (matrix of builds × stages). Notes cover both
    because Blue Ocean's visual language (colored header, stage circles) still influences CI UX.
- **Navigation & IA**
  - Blue Ocean: Dashboard → Pipeline → **Activity** (branches/PRs, run history) → **Run Details**
    with tabs Pipeline, Changes, Tests, Artifacts.
  - Pipeline Graph View: build page → "Pipeline Overview" graph; collapsible stage list; real-time
    logs without leaving the page; toggle graph vs stage view; resizable panes.
  - Stage View: job page table with stages as columns and builds as rows.
- **Key screens**
  - **Blue Ocean Run Details**: top nav bar color = status (blue in progress, green passed, yellow
    unstable, red failed, gray aborted); run status icon, pipeline name, run number; header actions
    Re-run Pipeline, Edit Pipeline, Configure, Go to Classic, Close; metadata branch/PR, commit,
    duration, completed time, change authors.
  - **Pipeline tab**: stages and parallel branches with step circles; **failed step's console log
    shown automatically**.
  - **Stage View**: cells per stage with hover **Logs** button, progress bars estimating remaining
    time from historical averages; input steps allow Proceed/Abort inline; artifact download.
  - **Collapsible console sections**: `##[group]` / `::group::` markers create sections, >25 lines
    start collapsed, nesting supported.
- **Key flows**
  - Triage: open failed run → failed stage auto-shows its console → read log → **Replay** (edit
    Jenkinsfile in-browser then run) or **Restart from Stage** (classic side panel or Graph View
    stage details → Restart; new build number; earlier stages skipped).
  - Restart-from-stage lists top-level executed stages in order; stages skipped by earlier failure
    aren't offered.
- **Notable UI patterns**
  - **Header color as status** (Blue Ocean) — bold, but color-only encoding fails accessibility;
    pair with icon/text.
  - **Failed step log shown by default** (no extra click).
  - **Progress bars with ETA from historical stage durations** (Stage View).
  - **Collapsible console sections** with a size threshold (>25 lines collapsed).
  - Restart from stage as a first-class action with a clear "new build number" model.
  - Hide steps from view (`hideFromView`) to reduce noise; hidden steps toggleable via filter.
- **Borrow for Cadelora**
  - Auto-open the failing step's log/error and scroll to first error line.
  - Collapsible log sections (Cadelora log format can emit section markers) with >N lines collapsed.
  - ETA from historical attempt durations on running jobs (p50/p95 from recent attempts) — label as
    estimate.
  - "Restart from step" only for step-based jobs; otherwise "retry" is the only action.
- **Avoid / gaps**
  - Color-only status (Blue Ocean) is an accessibility fail; Cadelora must use icon + text + color.
  - Blue Ocean's decline shows the cost of a parallel UI that drifts from the main product — don't
    fork the console experience.
- **Sources**: https://www.jenkins.io/doc/book/blueocean/pipeline-run-details/ ;
  https://www.jenkins.io/doc/book/blueocean/ ; https://plugins.jenkins.io/pipeline-graph-view ;
  https://plugins.jenkins.io/pipeline-stage-view ; https://www.jenkins.io/doc/book/pipeline/running-pipelines/ ;
  https://www.compilenrun.com/docs/devops/jenkins/jenkins-installation/jenkins-ui-tour/ (third-party)

### 9. AWS Batch console — https://aws.amazon.com/batch/

- **Console summary**
  - AWS console service with Dashboard, **Jobs**, **Job queues**, **Compute environments**,
    Scheduling policies. Job-centric: a queue-filtered jobs table → job detail → CloudWatch log
    stream link. Queue detail exposes fair-share visibility and a runnable snapshot.
- **Navigation & IA**
  - Left nav: Dashboard, Jobs, Job queues, Compute environments, Scheduling policies, Permissions.
  - Jobs: pick **one job queue** (dropdown), then **Status** filter; "Search and filter" toggle;
    `Filter results` field supports operators (`=`, `:`) on Job name / Status / Job ID. Jobs are
    searchable for up to 7 days after terminal state.
  - Job queue detail tabs: **Details**, **Active shares** (only for fair-share queues), **Job queue
    snapshot**, **Job state limits**, **Environment order**, **Tags**, **JSON**.
- **Key screens**
  - **Job detail**: status, job definition/revision, container info, **attempts** list (each attempt:
    container instance ARN, task ARN, exit code, reason, log stream name, startedAt, stoppedAt,
    statusReason), **statusReason** codes, log stream name link (opens CloudWatch Logs; first time
    requires authorizing CloudWatch charges), parameters, tags.
  - **Job states**: SUBMITTED → PENDING → RUNNABLE → STARTING → RUNNING → SUCCEEDED / FAILED; retryable
    attempts return to RUNNABLE; STARTING not counted in timeout.
  - **Status reason codes**: `CAPACITY:INSUFFICIENT_INSTANCE_CAPACITY`,
    `MISCONFIGURATION:COMPUTE_ENVIRONMENT_MAX_RESOURCE`,
    `MISCONFIGURATION:JOB_RESOURCE_REQUIREMENT`, `MISCONFIGURATION:SERVICE_ROLE_PERMISSIONS`.
  - **Active shares** (fair-share queues): top 20 share identifiers with capacity utilization
    (instances/cpu/vCPU), "View jobs" action per share, **List view** (table) and **Chart view** (bar
    chart of relative utilization).
  - **Job queue snapshot**: static list of first 100 RUNNABLE jobs sorted per run strategy (FIFO by
    submit time; fair-share by priority and share usage), Capacity required column, search, **manual
    refresh** (does not auto-update).
- **Key flows**
  - Find a failed job: Jobs → queue → status FAILED → open job → read statusReason + attempts →
    open log stream link.
  - Monitor fairness: Job queues → queue → Active shares (list/chart) → View jobs for a share.
  - Check backlog ordering: Job queue snapshot → refresh → inspect capacity required per job.
- **Notable UI patterns**
  - **Attempts array on the job with per-attempt exit code, reason, timestamps, log stream** — the
    closest existing analogue to Cadelora's attempt + fence timeline.
  - **Machine-readable reason codes** (`CAPACITY:*`, `MISCONFIGURATION:*`) paired with human text.
  - **Fair-share Active shares view** (top-N consumers, list vs chart) — directly relevant to
    Cadelora's DRR multi-tenant fairness on `/queues`.
  - **Runnable snapshot with explicit manual refresh** and "this is a point-in-time snapshot" framing
    — good precedent for "stale" state labelling.
  - Separate queue detail tabs for limits and environment order.
- **Borrow for Cadelora**
  - `/queues`: DRR "active shares" table (top tenants by weighted share usage) with list/chart
    toggle and "view jobs" link per tenant; runnable snapshot with explicit refresh + "as of" time.
  - `/jobs/:jobId` attempts list: attempt #, worker, lease ID, fence token, exit code/reason, started,
    stopped, log link.
  - Reason-code taxonomy for non-execution outcomes (capacity, quota, misconfiguration, lease lost,
    fenced).
  - Don't auto-refresh snapshots; label them as snapshots and offer refresh (cleanly maps to the
    "stale" state requirement).
- **Avoid / gaps**
  - Logs leave the console to CloudWatch — Cadelora should keep logs in-console with streaming.
  - Job history disappears after 7 days; Cadelora's durable history is an advantage to surface
    (retention label).
  - Queue must be selected one at a time; no cross-queue job search in console.
- **Sources**: https://docs.aws.amazon.com/batch/latest/userguide/view-jobs.html ;
  https://docs.aws.amazon.com/batch/latest/userguide/job_states.html ;
  https://docs.aws.amazon.com/batch/latest/userguide/job_queue_viewing_status.html ;
  https://docs.aws.amazon.com/batch/latest/userguide/review-job-info.html ;
  https://docs.aws.amazon.com/batch/latest/userguide/review-job-logs.html ;
  https://docs.aws.amazon.com/cli/latest/reference/batch/describe-jobs.html ;
  https://catalog.workshops.aws/aws-batch-deep-dive/en-US/05-run-batch-jobs/51-single

### 10. Google Cloud Batch — https://cloud.google.com/batch

- **Console summary**
  - GCP console: **Job list** → **Job details** (tabs Details, Events, Logs) with a Task details
    section summarizing tasks in `group0`; tasks indexed from 0. Logs go to Cloud Logging with a
    "View in Logs Explorer" escape hatch.
- **Navigation & IA**
  - Job list: paginated; **Filter** by property/value (`Status:FAILED`); note (2024 release notes)
    the list no longer summarizes statuses — filter by state instead.
  - Job details tabs: **Details**, **Events** (job-level status events), **Logs** (filter field,
    severity dropdown, View in Logs Explorer).
- **Key screens**
  - **Task details** section in job details: summary of tasks; per-task detail via `gcloud batch
    tasks describe` (task index, group0).
  - **Status events**: auto-created per state change at job and task level with reason and
    human-readable description; optional **custom status events** emitted by runnables describe
    progress (runnable start/end, barrier reached).
  - **Logs**: agent logs (`batch_agent_logs`) + task logs (`batch_task_logs`), severity filtering.
- **Key flows**
  - Inspect a failure: Job list → filter Status:FAILED → job → Events tab for state-change reasons →
    Logs tab with severity filter → Logs Explorer for per-task filtering (task_id label).
  - Write custom status events from a runnable to expose progress in the task history.
- **Notable UI patterns**
  - **Status events as a first-class timeline** with automatic + custom progress events.
  - **Severity filter** on job logs; explicit "View in Logs Explorer" for advanced queries.
  - Explicit trade-off: console lists job-level events only; task-level events via gcloud/API.
- **Borrow for Cadelora**
  - Allow jobs/workers to emit custom progress events into the attempt timeline (Cadelora "events"
    alongside state changes) — useful for long-running user jobs.
  - Severity filter in log viewer (error/warn/info) alongside text search.
  - Task/member index starting at 0 with a stable ID format for batch members.
- **Avoid / gaps**
  - Console lacks per-task log drill-down (community complaint: all task logs dumped together);
    Cadelora `/batches` must offer per-member logs, not a merged stream only.
  - No task list filtering in console (gcloud only).
- **Sources**: https://cloud.google.com/batch/docs/view-jobs-tasks ;
  https://docs.cloud.google.com/batch/docs/view-status-events ;
  https://docs.cloud.google.com/batch/docs/analyze-job-using-logs ;
  https://docs.cloud.google.com/batch/docs/create-run-job-custom-status-events ;
  https://www.googlecloudcommunity.com/gc/Infrastructure-Compute-Storage/GCP-Batch-view-per-task-log/m-p/636599

### 11. Azure Pipelines — https://azure.microsoft.com/products/devops/pipelines

- **Console summary**
  - Azure DevOps → Pipelines → pipeline → **Runs** → run summary: stage panels across the top,
    stage/job/task tree with live durations, logs pane, **Environments** tab, and checks/approvals on
    environments.
- **Navigation & IA**
  - Run summary: run number + status label (SUCCESS / FAILED / IN PROGRESS); repository/commit/PR
    links; started/elapsed and agent-wait time; stage columns; "+" opens a **stages panel** for quick
    actions (rerun failed jobs, rerun entire stage) when stages overflow.
  - Task tree: stage → job → task with live durations; reruns show an **Attempt #n** node with the
    latest marked "(latest)".
  - Environments tab lists environments targeted by deployment jobs; Environments → Deployments
    shows deployment history across pipelines with Changes and Work items tabs.
- **Key screens**
  - **Logs**: select a job/task → log view; **View raw log**; **Find** search; download all logs
    (`…` → Download logs); agent/worker diagnostic logs.
  - **Live console**: agent streams output lines as steps run; full step output uploaded at step end.
  - **Task outcome**: "succeeded with issues" (warnings/errors reported), "failed"; job reflects worst
    step outcome.
  - **Approvals & checks**: on environment/resource → Approvals and checks tab; approval prompt with
    Approve/Reject + instructions; **Defer approval** sets an effective time (shows as pre-approval
    in the Checks panel); check categories run in order (static, pre-approval, dynamic, post, lock).
  - **Run pipeline**: *Enable system diagnostics* checkbox for verbose logs on a single run.
- **Key flows**
  - Triage: run summary → click error message or task → logs → View raw log / Find → fix → **Rerun
    failed jobs** (confirm Yes) or rerun stage from stages panel.
  - Cancel running pipeline: Cancel button shows "Cancelling…" until the server stops it; cancel
    timeout grace period; heartbeat every minute, 5 missed → job marked failed.
- **Notable UI patterns**
  - **Attempt #n nodes in the run tree** with "(latest)" marker — attempts as siblings of jobs.
  - **Stage quick-actions panel** when stage columns overflow.
  - **Deferred approval** (approve now, effective at a set time) — nice for change windows.
  - **"Cancelling…" intermediate state** between running and canceled.
  - "Succeeded with issues" outcome distinct from success and failure.
  - Stages panel only appears when needed — progressive disclosure.
- **Borrow for Cadelora**
  - Cancel must show an explicit `cancelling` state (fenced/lease revoke in flight) until the worker
    acknowledges or lease expiry — not instant "canceled".
  - `succeeded_with_warnings` / partial outcome distinct from success.
  - Attempts as nodes inside the job tree, with "(latest)" and a click-through to previous attempts.
  - Deferred actions: e.g. "resume at 02:00" / schedule redrive for later (optional).
  - Diagnostics/verbose flag toggle at re-run time.
- **Avoid / gaps**
  - Logs paginated in some clients ("Earlier/Later Lines", "Jump to End"); Cadelora's SSE log stream
    should avoid pagination for live logs and virtualize for history.
  - Approvals are configured on environments, not in YAML — split mental model; Cadelora settings
    should keep policy in one place.
- **Sources**: https://learn.microsoft.com/en-us/azure/devops/pipelines/troubleshooting/review-logs ;
  https://learn.microsoft.com/en-us/azure/devops/pipelines/process/approvals ;
  https://learn.microsoft.com/en-us/azure/devops/pipelines/process/runs ;
  https://learn.microsoft.com/en-us/azure/devops/pipelines/process/environments ;
  https://learn.microsoft.com/en-us/azure/devops/release-notes/2023/pipelines/sprint-220-update ;
  https://learn.microsoft.com/en-us/azure/devops/pipelines/troubleshooting/troubleshooting ;
  https://dorkag.com/azure-devops-pipelines.html (third-party)

### 12. Harness CI — https://www.harness.io

- **Console summary**
  - Project-level **Executions** and pipeline-level Executions tab; execution detail view with a
    graph, a default **Console view** (stage/step tree + log panel), and many execution-level tabs.
- **Navigation & IA**
  - Executions list: search, My Executions, Status, Timeframe, Add Filter, sort; default 30 days; 8 of
    15 columns shown, Columns picker; row shows pipeline name + execution ID, status (failed shows the
    failing stage), "Passed with warning", trigger summary, update summary, start time, duration.
  - Execution detail header: pipeline name + execution number, Status, Started, Finished, Duration,
    Trigger (Manual/Webhook/Schedule/Artifact), Triggered by; buttons **Re-run**, **View Pipeline**.
  - Tabs: Pipeline, Inputs, Policies, Artifacts, Supply Chain, Tests, Annotations, Vulnerabilities,
    Coverage.
- **Key screens**
  - **Console view**: stage/step tree left (status + duration, collapsible step groups, resizable
    divider) and log panel right with tabs **Logs | Input | Output | Delegate | Task logs**.
  - **Log panel search**: Ctrl/Cmd+F, Up/Down/Enter to navigate matches, Esc to exit; settings for log
    level filter and timestamp display; saved per user session.
  - Looping strategies (matrix) show each iteration's duration next to its name.
  - Failed executions show the failing stage in the list row.
- **Key flows**
  - Triage: Executions → failed execution → Console view → select failed step → read Logs/Input/Output
    → search within logs → Edit Pipeline or Re-run.
  - **Retry vs Rerun**: Retry runs the pipeline/stage exactly as before (no parameter changes);
    Rerun starts fresh and lets you change runtime inputs; Retry from a chosen stage; for parallel
    stages choose to retry only the failed parallel stage or all.
- **Notable UI patterns**
  - **Input / Output / Delegate / Task logs** tabs beside raw Logs — inputs/outputs at runtime are
    first-class, not buried in log text.
  - **Retry vs Rerun distinction** spelled out in UI copy.
  - Inline **log level + timestamp** display settings persisted for the session.
  - "Passed with warning" status and failure stage shown in the list.
  - Customizable columns on the executions table.
- **Borrow for Cadelora**
  - On `/jobs/:jobId` attempt panel: tabs `Logs · Input · Output · Worker/Lease · Events` — Cadelora
    can show the worker ID, lease ID, fence token in a "Lease" tab next to logs.
  - Log settings (level filter, show/hide timestamps, wrap) persisted per user.
  - Retry (identical) vs Re-run (fresh, editable inputs) naming; same for redrive.
  - Configurable columns on `/attempts` and `/jobs`.
- **Avoid / gaps**
  - Known support issues with logs not loading in real time / truncated logs — Cadelora's SSE watch
    needs explicit reconnect/stale/unknown states.
  - Many execution tabs (Vulnerabilities, Supply Chain, Coverage) are module-specific noise for a
    job runner; keep Cadelora's tab set tight.
- **Sources**: https://developer.harness.io/harness-platform/new-experience/harness-pipelines/overview/overview-2 ;
  https://developer.harness.io/continuous-integration/use-harness-ci/use-harness-ci/viewing-builds ;
  https://developer.harness.io/harness-platform/use-harness-platform/pipelines/executions-and-logs/view-and-compare-pipeline-executions ;
  https://developer.harness.io/harness-ai/use-harness-platform/pipelines/executions-and-logs/searching-the-console-view ;
  https://developer.harness.io/harness-platform/use-harness-platform/pipelines/failure-handling/resume-pipeline-deployments

---

## Cross-console patterns

### Run history lists (what the best lists show)
- **Row anatomy**: status (icon + label, never color alone), run/job name or ID, trigger/actor, target
  (branch/queue), started-at (relative + absolute on hover), duration, and **cost units** (Zapier
  tasks, Make operations/credits, Gumloop credits, Parabola credits, CircleCI credits).
- **Status vocabularies** converge on: queued/pending → running → succeeded / failed / canceled, plus
  richer states: **held/waiting/paused** (Zapier Held, Workato Paused, Relay paused, CircleCI on hold,
  Azure approval waiting), **skipped** (IFTTT, Buildkite skipped with reason), **warning/partial**
  (Make Warning, Azure succeeded with issues, Harness Passed with warning), **exhausted** (Zapier),
  **cancelling** (Azure), **delayed** (Codefresh), **aborted** (Workato, Jenkins).
- **Filters**: status multi-select, project/workflow/queue, trigger type, actor, time range; plus
  cross-cutting ones worth copying: "step X failed" (Tray), annotation key=value (Codefresh), "hide
  check runs / change log" (Make), version search "v3" (Zapier). Active filters render as removable
  chips. Codefresh adds **Save as View** for reusable filters.
- **Grouping/ordering**: Buildkite remembers sidebar grouping by state vs pipeline order; Zapier's
  Next Gen list is newest-first with a Refresh button; AWS Batch's runnable snapshot is explicitly
  static with manual refresh (a "stale" affordance).
- **Pagination**: Make "Load more" (+20, Parabola), Zapier 10/page (too small for operators), Harness
  30-day default window, AWS Batch 7-day job visibility, Boomi 10k docs/execution. Cadelora should
  use cursor pagination with a visible result window ("showing last 24h") and virtualization.

### Run detail headers
- Recurring fields: name + run/execution number (Harness "Hello World Pipeline #1"), status, started,
  finished, duration, trigger, triggered-by, version (Workato recipe version, Zapier V3, n8n
  workflow version on retry), rerun/attempt number (Workato "Rerun #", Azure "Attempt #n").
- Action slot is state-dependent: **Cancel** while running/held (Zapier, GitHub, Azure "Cancelling…"),
  **Retry/Rerun** when terminal (GitHub dropdown, Harness Re-run, Zapier Cancel vs Re-run swap),
  **Resume** for suspended (Argo Suspend, Spinnaker Manual Judgment, Azure approval), **Re-run with
  options** (debug logging checkbox, Rerun with SSH, Edit + Run again).
- Reason panels: Zapier's conditional Error / Run cancelled (naming stopping step) / Held run sections
  is the best template for explaining non-success outcomes.

### Step / job / attempt representation
- **Ordered list with status + duration** is the baseline (GitHub jobs sidebar, Harness console tree,
  GitLab job sidebar).
- **Graph/DAG** for structure and dependencies (GitHub job graph, CircleCI workflow graph, Argo DAG,
  Spinnaker stages, Codefresh Build Tree, n8n canvas overlay). Edges = dependencies; nodes clickable
  to open detail.
- **Timeline / waterfall** for duration analysis (Buildkite Waterfall, Argo Timeline tab, Spinnaker
  stage durations, Jenkins Stage View progress bars). Buildkite's phase-segmented bars (waiting /
  dispatching / running / limited) are the richest and map directly onto queue → lease → run → fence.
- **Attempts are preserved, never overwritten**: GitLab retried jobs stay linked; Buildkite shows
  retry indicators and expandable previous attempts; GitHub attempt dropdown; Azure Attempt #n nodes;
  Activepieces keeps run logs per checkpoint; n8n NDV has a run-index selector for repeated nodes.
- **Iteration/member navigators**: Workato's "X of N iterations" with typed jump + nested loop sync;
  Gumloop per-iteration loop view; Azure/Harness matrix iteration durations; Argo per-container logs.
- **State grouping**: Buildkite group-by-state pins failed/waiting/blocked to top; Codefresh Build Tree
  collapses healthy builds; Buildkite shows skipped reasons inline.

### Log viewers
- Monospace console with line numbers as **permalinks** (GitHub), in-log **search** (GitHub, Codefresh,
  Harness, Azure "Find"), **download raw/archive** (GitHub zip, GitLab raw, Codefresh HTML/text,
  Azure all logs), **share a line range as URL** (Codefresh), **copy raw log**.
- **Failed output first**: failed step auto-expanded (GitHub, GitLab, CircleCI, Jenkins Blue Ocean,
  Zapier's Operations list, Azure error message link).
- **Collapsible sections** (GitHub step groups, Jenkins `##[group]` >25 lines collapsed, GitLab log
  sections, Harness step groups) and **filters** (Codefresh Filter Logs by step, GCP severity filter,
  Harness log level + timestamp settings, Tray JSON search/fold, Argo grep).
- **Live vs historical**: live log streaming is universal (GitHub, GitLab, CircleCI, Harness, Azure
  live feed, Argo follow=true, Gumloop live logs, n8n execution view). Controls worth copying: Tray's
  LIVE/PAUSED button; GitLab auto-scroll toggle; Buildkite follow mode (`j`/`J`); Codefresh/Argo
  archived-log fallback with an explicit "no live logs / archived" message; Harness per-session log
  display settings.
- **Truncation and limits** are always present in these products (Activepieces 25/50 MB run log with
  `LOG_SIZE_EXCEED`, Codefresh 100 MB/20 MB, Boomi 10k docs, Tray retention 7–30 days, n8n/GitLab
  erase log). Cadelora must show truncation/retention inline, not silently.

### Retry / re-run semantics (a taxonomy worth encoding in Cadelora)
1. **Retry identical** — same inputs, same version, same attempt data (Harness Retry, GitHub Re-run
   failed jobs, Buildkite Retry failures, GitLab Retry). Re-run count limits apply (GitHub 50/30 days,
   Harness 30 days).
2. **Re-run fresh** — new run with editable inputs (Harness Rerun, CircleCI Rerun job, Azure Run
   pipeline, Codefresh Run from editor).
3. **Resume from failed step** — continue from the failure, prior steps' outputs reused (Activepieces
   "From failed step", Make incomplete execution, Tray step replay, Jenkins Restart from Stage,
   Codefresh Restart from failed step, Harness retry from stage, Workato/Relay paused job resume).
4. **Replay original vs latest version** — n8n "Retry with original workflow" vs "with currently saved
   workflow"; Activepieces "From failed step (original version)" vs "On latest version"; Workato rerun
   always latest; Make incomplete execution uses blueprint-at-failure-time; Zapier replays with
   cached original data.
5. **Partial retry with dependents** — GitHub re-runs failed jobs **and downstream dependents**,
   confirmation dialog lists them; Buildkite retry failures includes triggered pipeline jobs.
6. **Retry with extras** — debug logging (GitHub, Azure system diagnostics), updated variables
   (GitLab "Edit" beside "Run again"), SSH (CircleCI), debug mode (Codefresh).
7. **Bulk retry/replay** — Zapier bulk replay (5,000 at a time, progress → summary), Activepieces
   bulk retry in table, Make multi-select retry, Boomi rerun all errors/successes/selected.
- **Disabled reasons are always stated** somewhere in the best products (GitHub 30-day/50-re-run,
  Activepieces retention/permission, Buildkite "dropdown explains why Rebuild is unavailable",
  Harness retry >30 days, Codefresh "Disabled From Failed Steps" when policy off, Zapier replay
  limitations).

### Cancel semantics
- Running → **cancelling** → canceled (Azure shows "Cancelling…"; Codefresh has "gracefully
  terminating"; GitLab has cancel button on job/pipeline; GitHub Cancel workflow).
- Zapier reports the **step where the run stopped** and warns that step may not have finished.
- Buildkite treats canceled jobs as only manually retryable, and cancel is never auto-retried.
- Argo/Spinnaker expose pause/resume/cancel on executions; Spinnaker Manual Judgment and Argo Suspend
  are explicit gates.

### Schedules / triggers
- Surfaces: n8n trigger node + Schedule Trigger; Activepieces Schedule/Webhook/Event triggers on the
  canvas; Zapier trigger step; Make scheduling toggle + change-log entries; Parabola canvas pill
  buttons for Schedules / Triggers / History (green when active), per-run timezone + 5-minute
  increments + 10-minute minimum intervals, auto-pause after 10 consecutive failures; Workato
  trigger step in recipe; Lindy Routines; IFTTT "turned on/off" feed entries; GitHub `on: schedule`
  (cron) and workflow_dispatch; GitLab pipeline schedules; Argo Cron Workflows as a separate list;
  Azure scheduled triggers; Harness trigger types Manual/Webhook/Schedule/Artifact shown in the
  header.
- **Cron description helpers** are not prominent in these consoles (GitHub/GitLab rely on docs);
  the closest UX is Harness's Trigger field and Parabola's explicit schedule controls. This is an
  opening for Cadelora to do better (human-readable cron, next-5-runs preview, DST preview).

### Batch / array / loop progress
- **Aggregate + drill-down**: Boomi per-connection Successes/Errors counts linking to filtered
  document lists; AWS Batch array parents stay PENDING while children run and are filtered by status;
  GCP Batch tasks indexed from 0 in group0 with task details section; Workato iteration navigator
  "5 of 5 iterations" (N can be less than configured if stopped early); Gumloop Loop Mode per-iteration
  visibility; Buildkite matrix/parallel parent rows summarizing child jobs; GitHub matrix jobs in the
  run graph; Harness matrix iteration durations next to names; Azure stages panel.
- **Large-scale handling**: Spinnaker minimizes graphs >500 stages with Expand; Buildkite offers
  Table/Waterfall beyond 5,000 jobs and hides Canvas/Table/Waterfall on mobile; Boomi caps reported
  documents at 10k; GCP removed job-list status summarization to cut latency above 10k jobs; AWS
  Batch snapshot is first 100 RUNNABLE only; Zapier bulk selects 5,000 at a time.
- **Fairness visibility**: AWS Batch Active shares (top 20 share IDs, capacity utilization, list vs
  chart, view jobs per share) is the only direct "DRR fairness" console precedent found.

### Failure explanation, annotations, notifications
- **Annotations** at run top (GitHub annotations; Buildkite Annotations tab; Codefresh filterable
  annotations; Harness Annotations tab).
- **AI/plain-language error help**: Zapier Explain error, CircleCI Explain error, Make Explain error
  / Resolve with Maia, Gumloop Fix with Gummie, Harness AI, Boomi Resolve Agent, Azure error analysis.
  Cadelora doesn't need AI, but the **"plain-language reason + suggested next action"** slot is
  valuable (e.g. "Fenced by attempt 4 — worker lease expired; retry or redrive").
- **Notifications**: Zapier error email per failed published run; Gumloop failure email scoped to
  trigger-based runs; GitHub failure emails; Tray alerting payloads with step log URL; Parabola
  summary emails; Lindy pauses on credits and says why.
- **Data masking / retention / audit**: Tray log masking (admin-only temporary reveal, audit-logged),
  ghost processing (no logs), n8n end-user credential redaction (only the connected user sees that
  node's data), Activepieces retention gating retry, Workato data-retention policy, IFTTT 7/30-day
  logs. Directly relevant to `/settings/privacy` and `/settings/audit`.

---

## Concrete recommendations for Cadelora

### A. `/jobs` (run history list)
- Columns: status (icon + text), Job ID (monospace, copyable), queue, tenant/share, worker (if
  leased), trigger (schedule / API / batch / redrive), attempt count (`2/5`), created (relative,
  absolute in title), duration (em-dash until terminal), cost units/QuotaGuard spend, and a
  **held/dead-letter marker** when relevant.
- Status vocabulary: `queued` · `admitted` · `leased/running` · `cancelling` · `succeeded` ·
  `succeeded_with_warnings` (partial) · `failed` · `canceled` · `held (quota)` · `held (approval)` ·
  `dead_lettered` · `skipped (condition)`. Map every state to icon + label + color (never color only).
- Filters: status (multi), queue, tenant, worker, schedule/batch origin, trigger type, time range,
  "step failed" (if steps exist), text search on ID. Active filters as removable chips; **Save view**
  per user; URL-encoded filter state.
- Default window label ("last 24 h") + cursor pagination + virtualized rows; keep row density
  comfortable and make the whole row a link with a visible focus ring.
- Bulk actions: select → action bar shows count ("Retry 12", "Cancel 3") → confirmation → progress →
  summary (Zapier pattern). Cancel and retry are capability-gated.
- Live list: optional auto-refresh toggle (default off) with "N new since you paused" pill; explicit
  "as of HH:mm:ss" timestamp when auto-refresh is off (= **stale** state).

### B. `/jobs/:jobId` — header, watch, timeline, cancel
- **Header**: Job ID, status, queue, tenant, current attempt (`Attempt 3 of 5`), created, started,
  finished, duration, trigger/source (link to schedule/batch), cost units, definition version.
- **Action slot (state-dependent, always visible, sticky on mobile)**:
  - running/leased → **Cancel job** (danger, opens confirm with typed reason optional) → shows
    `cancelling` with "lease revoke requested at HH:mm:ss; worker acknowledged / awaiting lease
    expiry at HH:mm:ss".
  - terminal failed → **Retry** (identical inputs, new attempt) with dropdown **Retry with current
    version** / **Replay original version** (n8n/Activepieces pattern); disabled reasons inline.
  - dead-lettered → **Redrive** deep-link to `/dead-letters?job=…`.
  - held → **Release hold / Raise quota** link to `/billing` or approval control.
- **Live watch (SSE)**: connection pill `Live · connected` / `Reconnecting…` / `Paused` (Tray
  LIVE/PAUSED) / `Stale — last event 32 s ago` / `Unknown — timed out, retrying`. On disconnect keep
  last-known data visible with a dimmed "stale" banner and a manual Refresh; never blank the page.
  Auto-scroll log toggle with "jump to latest" button when scrolled up.
- **Attempt / fence timeline** (the signature screen):
  - Vertical timeline of attempts (newest first or top-down — pick one and keep it), each attempt
    card: attempt #, worker, lease ID, fence token (short monospace + copy), state transitions with
    timestamps and durations (queued → admitted → leased → running → completed / fenced / lease
    expired / canceled), exit code/reason code, and a collapsible log section.
  - Waterfall bar per attempt (Buildkite-style): segments for queue wait (DRR), admission wait
    (quota), lease/dispatch, run, backoff before next attempt; dashed line for "limited" (DRR
    throttled / QuotaGuard hold). Hover/focus shows durations; keyboard-navigable.
  - Fence events are first-class: "attempt 2 fenced by attempt 3 at 10:42:07" with a link to attempt
    3; late writes from fenced attempts shown as annotations, not as errors.
  - Previous attempts stay visible and linked (GitLab/Buildkite); "hide superseded attempts" filter;
    URL `?attempt=2&tab=logs` deep-links.
  - Step list (if jobs have steps): status + duration per step, failed step auto-expanded and
    highlighted; group-by-state toggle pinning failed steps to top (Buildkite); `f` jumps to next
    failure.
- **Attempt detail tabs**: `Logs · Input · Output · Lease/Worker · Events · Artifacts`. Logs: search
  with match count + prev/next, copy raw, download, line permalinks, collapsible sections, level
  filter, show/hide timestamps, wrap toggle (persisted per user). Truncation/retention banner when
  applicable. Artifacts tab links to `/artifacts?job=…`.
- **Annotations strip** at top for cross-cutting facts: "QuotaGuard cap reached at 10:40 — held 2 m
  10 s", "Lease expired; worker w-17 marked lost", "Definition v4 differs from attempt 1 (v3)".
- **Reason panels** (Zapier-style): on failure show `Error` (code + message + retryable?); on cancel
  show `Canceled at <step> by <actor> at <time>`; on hold show `Held because <quota/approval>, since,
  until/window reset`; on fence show `Fenced by attempt N`.
- **Keyboard**: `f` next failure, `j`/`k` move between attempts, `l` focus log, `c` cancel (with
  confirm), `r` retry (with confirm), `?` shortcut help. All dialogs trap focus and restore it.

### C. `/attempts` (cross-job attempt explorer)
- Row: attempt #, job (link), status (incl. `fenced`, `lease_expired`, `backoff_scheduled`,
  `exhausted`), worker, lease age, fence token short, started, duration, next retry in (Make
  "Scheduled in" countdown), exit reason code.
- Filters: status, queue, worker, tenant, job, "will retry" (scheduled), "fenced", time range; saved
  views. Group by job toggle to see attempt chains inline (n8n run-index style).
- Actions: open job at attempt, retry (capability-gated), cancel if live. No bulk retry here unless
  the job is dead-lettered (that's `/dead-letters`).
- Detail opens as slide-over (Boomi) with prev/next across the filtered set so triage doesn't lose
  place; deep-link to `/jobs/:jobId?attempt=N`.

### D. `/dead-letters` — typed-confirm redrive
- List columns: job/attempt, queue, tenant, failure reason code + short message, attempts used
  (`5/5`), dead-lettered at, payload size, redrive count, last redrive outcome, selectable rows.
- Row detail (slide-over or detail pane): full error chain across attempts, original input, target
  version, and a **redrive preview** ("dry run"): which version will run, whether input is the cached
  original, which members/steps will re-execute, estimated cost against QuotaGuard cap.
- **Typed-confirm redrive dialog** (the requirement): title names the exact object(s); summary of
  consequences (new attempt(s) on version X, cost estimate, whether original will remain in history);
  a text input requiring the operator to type the job ID or the word `REDRIVE` (or `REDRIVE 12` for
  bulk); confirm button disabled until exact match (case-sensitive, trim whitespace, paste allowed);
  Enter submits only when valid; Esc cancels; focus starts in the dialog heading/description, error
  announced via `aria-describedby` + live region. For bulk: show count, require typing the count
  (`REDRIVE 12`), and list the first few IDs with "+N more".
- After confirm: optimistic `redrive_requested` state, progress toast → summary (Zapier replay
  pattern), audit entry written and linked (`/settings/audit?event=deadletter.redrive`).
- **Forbidden** (no `deadletters:redrive` capability): page/list visible read-only, action button
  disabled with tooltip + inline explanation "Requires the Redrive role — ask an admin", and a
  `forbidden` state panel if the route itself is denied (403) with request ID.
- **Conflict** (already redriven / state changed since load): dialog returns 409 → show "This job was
  redriven 12 s ago by alex@… — open new attempt" with no silent retry; keep user's input, offer
  refresh.

### E. `/schedules` — versions, DST preview, misfire history
- Schedule row: name, cron expression + **human-readable description** (Intl/own helper, localized),
  timezone (IANA), status (active/paused/auto-paused after N consecutive failures — Parabola), next
  run (relative + absolute), last run status, version (`v4`), owner.
- Schedule detail tabs: `Overview · Versions · Upcoming · Misfires · Runs`.
  - **Versions**: version list with diff (changed cron/timezone/payload/definition version), "run
    with version" selector on manual trigger, active version badge, version pinned on in-flight runs
    (Workato/Zapier version tags).
  - **DST preview**: for the selected timezone, show next occurrences across the next DST transition
    (spring-forward gap: "02:30 does not exist on 2026-03-08 → will run at 03:00 (or skipped —
    policy)"; fall-back overlap: "01:30 occurs twice → runs once at first/second occurrence per
    policy"). Show a 12-month mini timeline of transitions with affected occurrences flagged; allow
    the user to switch timezone and see effect before saving. Use Intl.DateTimeFormat with the zone
    and `timeZoneName: 'short'`; never compute offsets manually.
  - **Upcoming**: next N runs with local time + UTC + relative; "preview next 5 runs" after editing
    cron, before saving.
  - **Misfire history**: table of missed/late fires — scheduled for, detected at, lateness, policy
    applied (fire once / skip / catch-up / coalesce), resulting job link, reason (scheduler
    downtime, overlap policy, quota hold). Misfires are a distinct outcome from failures.
  - **Runs**: filtered `/jobs` view scoped to this schedule (status counts, success rate).
- Editing cron: inline validation, description, next-run preview, DST warnings, explicit save →
  new version; unsaved-changes guard.

### F. `/batches` — 10k-member progress
- Header: batch name/ID, total members, status rollup (e.g. 9,412 succeeded · 510 running · 62
  queued · 16 failed), percent complete, elapsed, ETA from throughput, cost units, cancel batch /
  retry failed members (typed confirm for destructive/bulk).
- **Never render 10k rows**: aggregate first — stacked progress bar by state + counters as drill-down
  links; status filter chips with counts; **virtualized member table** (only visible rows in DOM),
  server-side cursor pagination, optional subgroup-by-state (Buildkite group-by-state idea).
- Member row: index (0-based, stable), member key, state, attempt `2/3`, worker, duration, error code,
  cost; row click → slide-over with member detail (Input/Output/Logs/Attempts) and prev/next
  navigation across the filtered member list (Boomi) — no full-page navigation needed.
- **Iteration navigator** for a member ("member 1042 of 10,000", typed jump) like Workato's loop
  navigator; per-member logs, not a merged stream (GCP Batch gap).
- **Partial state**: when some members' data hasn't arrived or an aggregate is incomplete, show the
  counts you have with a "partial — N members not yet reported" label, not a fake 100%.
- **Stale / unknown**: batch aggregate SSE snapshot with `as of` timestamp; if the progress feed
  times out, keep last numbers, mark the panel `stale`, and show `unknown` for members whose state
  can't be confirmed (with a Refresh).
- Retry failed members: preview count + cost, typed confirm (`RETRY 16`), progress → summary; retried
  members create new attempts linked from the original (never overwrite).
- Large-batch graph view (if any) collapses beyond a threshold with an "Expand" affordance
  (Spinnaker) and is never the default for >500 members.

### G. The eight explicit states — how to render them consistently
- **loading**: skeletons matching final layout (not spinners that shift layout); preserve filter
  chips and header; `aria-busy="true"`; announce "Loading attempts…".
- **empty**: true-zero state with explanation + primary action (e.g. "No dead letters — failed jobs
  appear here after their final attempt"), link to docs/filters; distinguish "no data" from "no
  matches for filters" (offer Clear filters).
- **partial**: show what loaded with a count of what didn't ("Showing 48 of 50 attempts — 2
  unavailable"), per-section error, retry-in-place; never hide loaded data.
- **stale**: last-known data kept, visibly dimmed/age-labelled ("Last updated 10:42:01 · 2 min ago"),
  auto-refresh paused indicator, manual Refresh; SSE `reconnecting` pill.
- **unknown**: after timeout, show `Unknown` status chips with tooltip "No response from server after
  10 s" and a Retry; don't guess a status from last-known.
- **error**: route/section error panel with request ID, what failed, Retry, and "copy diagnostics";
  toast for action failures with the server's reason; keep form state.
- **conflict**: 409/412 responses (version mismatch, already redriven, schedule changed by someone
  else, lease already revoked) → explain both versions, offer Reload / compare; never blind-retry a
  mutation. Optimistic-concurrency tokens on schedule version edits and redrive.
- **forbidden**: 403 → explain required capability/role, who to ask, request ID; keep navigation and
  read-only data if any; for inline actions, disabled control with reason + tooltip (not hidden).
- Implement as one shared `<AsyncState>`/state-machine wrapper so every data view (all routes) renders
  all eight identically; add a dev-only "state switcher" story/toggle for QA and a11y review.

### H. Accessibility & Intl (WCAG 2.1 AA) specifics from these patterns
- Status is always icon + text + color; contrast-check badge palettes in both themes (Blue Ocean's
  color-only header is the anti-pattern).
- Live regions: SSE updates and state changes announced politely (`aria-live="polite"`), errors
  assertively; don't announce every log line — announce status transitions and completion.
- Keyboard: roving tabindex on lists/trees (steps, attempts, members), `f` next failure, `/` focus
  search, Esc closes dialogs/slide-overs, focus returns to trigger; dialogs trap focus; typed-confirm
  input has visible label, `aria-describedby` for the required token, error text tied via
  `aria-errormessage`.
- Log viewer: `role="log"` for live stream with `aria-live="off"` (or polite only for errors), search
  results count announced, line permalinks as real links with discernible names.
- Reduced motion: no auto-scrolling animations or pulsing bars when `prefers-reduced-motion`.
- Responsive: build page collapses sidebar to a drawer (Buildkite mobile hides Canvas/Table/Waterfall);
  cancel/retry stay in a sticky header; tables become cards at narrow widths; timeline scrolls
  horizontally with sticky labels.
- Intl: `Intl.DateTimeFormat` with user/schedule timezone + explicit zone abbreviation and UTC in
  tooltips; `Intl.RelativeTimeFormat` for "2 min ago" and "in 3 min" (retry countdowns); `Intl.NumberFormat`
  for counts/cost with currency from billing; duration formatting as `1m 42s` / `1h 02m` localized;
  plural rules via `Intl.PluralRules`/ICU for "1 attempt / 3 attempts"; never hardcode `MM/DD` or
  12/24h; DST handled via IANA zone + Intl, not manual offsets.

### I. What to avoid (synthesized from gaps above)
- Don't hide or overwrite prior attempts; don't merge attempts ambiguously in one list (GitHub partial
  re-run confusion).
- Don't put retry/cancel in places that scroll out of view; don't paginate live logs.
- Don't let logs leave the console or disappear silently (AWS Batch → CloudWatch, Activepieces log
  limit, Tray retention).
- Don't delete run history with the definition (n8n) or delete everything on shutdown (Relay).
- Don't make destructive/bulk actions one-click; always preview consequences and require typed
  confirmation for redrive/bulk retry/batch cancel.
- Don't rely on polling snapshots without freshness labels (AWS Batch snapshot, CircleCI Insights
  24h delay) — label freshness or use SSE with stale/unknown handling.
- Don't fork a separate "new UI" with divergent semantics (Zapier Classic vs Next Gen, Blue Ocean vs
  Graph View); one run-detail design, evolved in place.
- Don't show raw internal jargon (Kubernetes pod names, memoization keys) where Cadelora has its own
  concepts (queue, tenant, worker, lease, fence, attempt, quota).
