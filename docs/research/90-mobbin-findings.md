# Mobbin Screen & Flow Research — Cadelora Console

Research date: 2026-12-15. Source: Mobbin MCP (web + iOS). Curated collection: **"Cadelora Console Research"** (private) — https://mobbin.com/collections/b1b04414-6113-413d-a53b-8dda9edcb599/mobile/screens

Task intent used for all Mobbin calls: "Researching UI/UX patterns for Cadelora's job orchestration console design".

Method: natural-language screen/flow searches on `web` (primary — Cadelora is a web console) and `ios` (secondary — for onboarding, billing, settings mobile patterns). Each screen was visually inspected; ids saved into the collection for later Figma work.

---

## 1. Run history & job lists (core pattern for `/jobs`, `/attempts`, `/dead-letters`)

### 1.1 n8n — Executions tab ([screen](https://mobbin.com/screens/86bf5fb9-c8a5-4d08-9596-6c0eab82f378))
- Table columns: `Workflow | Status | Started | Run Time | Exec ID`; status = green check "Success" / red circle-x "Error"; failed rows get a **soft red row tint** (entire row), successful rows stay neutral.
- Tabs across top: Workflows · Credentials · Executions · Variables · Data tables — resource-family tabs.
- Footer text "No more executions to fetch" = explicit end-of-pagination state.
- Top bar: trial/quota pill `0/1000 Executions` + green **Upgrade Now** button; a plan-expiry line "14 days left".
- Row overflow menu (`⋮`) for per-row actions; checkbox selection on the left for bulk.
- **Borrow:** row-level error tint + status icon+text; explicit "end of list" message; quota pill in top bar; resource-family tabs.

### 1.2 Databricks — Jobs & Pipelines → Job runs ([screen](https://mobbin.com/screens/c2906fac-d2b5-461d-a72a-0d01d690e233))
- Three create-cards at top (Ingestion pipeline / ETL pipeline / Job) with icon + short description — template-style creation entry points.
- Filter row: `Job | Run as | Start datetime | End datetime | Run status | Error code` + primary **Create job** button.
- **Run-status histogram** (stacked bars by Failed/Skipped/Succeeded) with a y-axis count and legend, plus a **"Top 5 error codes"** horizontal bar panel next to it (ResourceNotFound 2, RunExecutionError 2) — error codes are clickable filters.
- Table columns: `Start time | Job | Run as | Launched | Duration | Status | Error code | Run parameters | ⋮`. "Launched" distinguishes `Manually` vs `By scheduler` (provenance!).
- **Borrow:** provenance column (manual vs scheduler vs retry), error-code facet + top error codes chart, status histogram above table, time-range + status + error-code filters.

### 1.3 Cursor — Automations → Run History ([screen](https://mobbin.com/screens/3e49c061-8dc4-4c1e-bb8e-3e4d3162e9fd))
- Header: automation name, Active toggle switch, owner avatar; tabs `Settings | Run History`.
- Stat strip: `Last 1h / Last 24h / Last 7d — N Successful` cards.
- Table: `Trigger | Triggered | Tools | Status | Duration | ⋮`; green `Succeeded` pill.
- **Borrow:** success-count stat strip by time window; trigger source column.

### 1.4 Twenty — Workflow Runs ([screen](https://mobbin.com/screens/6d881ec8-f065-40e0-a833-1699690f085a))
- CRM-style data table with view tabs (Runs), inline status chips (`Completed` green), `+` column add, `Filter / Sort / Options` top-right.
- **Borrow:** spreadsheet-grade table controls; inline status chip component.

### 1.5 incident.io — Workflows Activity ([screen](https://mobbin.com/screens/a42143a6-b342-4116-8541-845968594147))
- Left nav grouped: Your account / Platform (Automation, Forms, Integrations, Policies, Workflows) / On-call / Response — settings-like hierarchy inside a product.
- Activity table: `Run at | Workflow | Incident | Status`; relative time filter chip `Created within past 30 days`; green check `Succeeded` badge.
- **Borrow:** filter chips as first-class controls; grouped left nav with section headers.

### 1.6 LangChain — Tracing table ([screen](https://mobbin.com/screens/8e8dd404-868c-4de4-b990-86b1a8210f26))
- Dense observability table: `Name | Start Time | Latency | Dataset | Annotation | Tokens | Cost | First Token | Tags | Metadata`.
- **Latency as colored pill** (green `3.78s` vs red `3.83s` threshold) — inline metric threshold coloring.
- Multi-select checkboxes, `Add filter` chip with `()`, `Default View` dropdown, date range, search input, table/tree view toggle, "N runs added to Bugs" toast (bottom-right dark toast).
- **Borrow:** latency/duration threshold pills; saved views dropdown; toast pattern.

### 1.7 ClickUp — Automations Activity ([screen](https://mobbin.com/screens/bf20c520-4b18-4121-8ce2-c7e7f56108f8))
- Filter chips `Location × | Date run ∨ | Status ∨`; table: `Date run | Automation Rule | Automation Location | Task | Status (Success badge) | 5s duration | ⋮`.
- **Borrow:** removable filter chips; compact duration suffix next to status.

### 1.8 Jira Automation — Audit log ([screen](https://mobbin.com/screens/89e3c35c-e367-4413-a8aa-5ea5181df80a))
- Tabs: Rules · **Audit log** · Templates · Usage.
- Table: `Date & time | Audit log ID | Rule | Status | Total time`; status badge palette: `NO ACTIONS PERFORMED` (light green), `SUCCESS` (green), `CONFIG CHANGE` (purple) — **multi-variant outcome badges, not just success/failure**.
- Search rules + `Last 30 days` pill; pagination `1–38` with arrows; "View performance insights" popover on kebab menu.
- **Borrow:** audit log as sibling tab of the automation list; outcome badges with distinct labels (e.g. `NOOP`, `CANCELLED`, `STALE_FENCE`) and colors; ID column for support correlation.

### 1.9 Snowflake — Tasks ([screen](https://mobbin.com/screens/9c20b48a-7605-41fc-b000-c8ca4b18771e))
- Tabs `Task Graphs | Task Runs`; date-range dropdown; table `Root Task Name | Scheduled | Last Run Status (Succeeded green / Unknown gray) | Last Run... | Previous Runs (run-history dot strip: green/red/gray dots) | Duration Trend (inline sparkline) | Database | Schema`.
- **`Previous Runs` dot strip** and **duration sparkline** per row — brilliant compact history for a job/schedule row.
- **`Unknown`** rendered as a neutral gray badge (matches Cadelora `unknown` state).
- Trial usage widget pinned bottom-left: `$384 of $400 left` progress bar + "Trial ends in 23 days" + **Upgrade** button.
- **Borrow:** run-history dots + duration sparkline per schedule/job; neutral gray for `unknown`; persistent usage meter in sidebar footer.

### 1.10 n8n — Insights ([screen](https://mobbin.com/screens/be2f9b10-19d8-48d4-8a1a-ea0e9dae0a50))
- Stat cards: `Prod. executions 10`, `Failed prod. executions 0`, `Failure rate 0%`, `Time saved 2m`, `Run time (avg.) 1.47s`.
- Bar chart by date (Successful teal / Failed red), then **Breakdown by workflow** table: Name, Prod. Executions, Failed Prod. Executions, Failure Rate, Time Saved, Run Time (Avg.).
- **Borrow:** stat-card strip + failure-rate per queue/tenant breakdown table; success/failure two-color bar chart.

### 1.11 StackAI — Analytics ([screen](https://mobbin.com/screens/01b27240-2431-42a0-a99a-728a5a5a6966))
- 6 stat cards with mini bar sparklines (Runs, Users, Errors, Tokens, Input Tokens, Output Tokens) + Runs table: `Run ID | Conversation ID | Created | Status (Success pill) | Input(s) | Output(s) | Latency`.
- **Borrow:** mini-sparkline stat cards; run ID first column (monospace, copyable).

### 1.12 Zapier — Runs dashboard ([screen](https://mobbin.com/screens/55258d2d-4893-4aef-b096-b90da33897c7))
- Filter chips: `Date range | Zaps | Apps | Folders` + refresh icon.
- Stat cards: `Zaps that ran 1`, `Tasks automated 100`.
- Bar chart "Tasks — Past 30 days" with a **vertical "Billing Reset" marker line** on the date the billing period rolls over; bars colored per status.
- Below: `Zap details` list rows with status `On` toggle pill, "Last ran on Dec 02, 2024 11:00 am", task count `100`.
- **Borrow:** **billing-reset marker** on usage chart (ties usage directly to the quota period); usage chart + per-resource breakdown on `/billing`.

### 1.13 Jira Automation — Overview metrics ([screen](https://mobbin.com/screens/1e484066-5a62-4949-85ec-71554d6dc4ea))
- Execution-count line chart with legend `Total / Success / Some errors / Throttled` (4 outcome colors), time granularity toggle `1h | 1d | 1w | 1m`.
- Table of rules with per-rule counts and colored outcome badges: `SUCCESS`, `NO ACTION`, `SOME ERRORS`, `LOOP`, `THROTTLED`; "Showing top 20 rules".
- **Borrow:** outcome taxonomy in charts/legends: success, partial, throttled (→ Cadelora: `succeeded`, `retry_wait`, `quota_throttled`, `dead_lettered`), plus granularity toggle.

### 1.14 Braintrust — Project dashboard ([screen](https://mobbin.com/screens/976aa1bc-a6ed-47aa-aa04-0f225605dce6))
- Grid of metric cards: Spans, Latency (P50/P95), Total LLM cost, Token count, Traces linked to patterns, Topics (empty state with explanation + "Enable topics" CTA), Time to first token, Scores, Tool executions.
- `Add filter` chip + `Group` control + `Past 7 days` range + **Alerts** button → popover "No alerts configured / + Create alert / Manage alerts".
- Sidebar footer: **Starter plan usage** card with 3 progress bars (Model credits, Logs, Scores) + "Explore plans" link.
- **Borrow:** per-card empty states with explanatory copy + CTA; alerts popover from a header button; plan usage meter in sidebar footer.

### 1.15 OpenAI Platform — Usage ([screen](https://mobbin.com/screens/823e5612-9a3c-4730-b39c-406a66b583b8))
- Big `Total Spend $2.01` with bar chart; right rail **budget card**: "March budget $0.13 / $10 · Resets in 28 days · Edit budget" with progress bar.
- `Group by` control; category breakdown cards (Responses and Chat Completions, Images, Web Searches, File Searches) each with own mini chart; tabs `API capabilities | Spend categories`; right column `Users | Services | API Keys` tabs.
- **Borrow:** budget/quota card with reset date + edit; group-by; per-category spend/usage breakdown.

---

## 2. Empty states, onboarding & API keys / secrets

### 2.1 Render — Overview empty state ([screen](https://mobbin.com/screens/63958e19-2913-4d0e-85d9-39c9654e106b))
- Copy: "You haven't created any services yet. Deploy in just a few minutes. Spin up web services, static sites, cron jobs, and more."
- **2×2 action-card grid** (Deploy a Web Service →, Deploy a Static Site →, Create a Postgres database →, Explore all service types →) — icon, bold title, one-line description. Zero-state doubles as a launcher.
- Left nav grouped `INTEGRATIONS / NETWORKING / WORKSPACE (Billing, Settings)`; footer links: Changelog, Invite a friend, Contact support, Render Status.
- **Borrow:** Cadelora `/jobs` empty state = "Admit your first job" with action cards (Admit a job, Create a schedule, Connect a worker, Read the docs).

### 2.2 WorkOS — "Let's get started" onboarding ([screen](https://mobbin.com/screens/c749cd26-3c7c-4c16-a9c8-10a81fc60747))
- Dismissible banner ("Set up your shared Slack channel" + Create button).
- **4 setup cards** (Single Sign-On, Directory Sync, Audit Logs, User Management): icon tile, title, description, "Set up X" button — each an independent onboarding track with progress implied.
- **Quick start numbered steps 1-2-3** with inline code blocks + copy icons (`WORKOS_CLIENT_ID`, `npm install @workos-inc/node`), then "Finish the Quick Start guide" links.
- "Explore the platform" link columns (Documentation, API Reference, Third-party Integrations, SDKs).
- **Borrow:** Cadelora onboarding = 4 cards (Admit first job via API/SDK snippet, Create schedule, Enroll worker, Set up billing) + 3-step quick start with copyable curl + links to docs/SDKs.

### 2.3 Stripe — Apps overview empty state ([screen](https://mobbin.com/screens/8a43e4d4-3bdd-4e55-a0c0-d0632a602759))
- "Learn how to create an app" card with primary **Get started** + secondary "Read the docs"; tabs Installed / Created / Connect extensions.

### 2.4 Webflow — App Development empty state ([screen](https://mobbin.com/screens/610cc1e5-e875-4d3a-8418-0c2b0d44b888))
- Info banner + centered icon, title "Create an App to get started", description, primary button `+ Create an App`.

### 2.5 Braintrust — Playgrounds empty state ([screen](https://mobbin.com/screens/98f11083-abe9-424a-8ac8-6b1072c66abd))
- Centered icon + "Get started with playgrounds" + description + primary "Create empty playground" + **template cards** below ("Or explore the starter examples below to get started": Compare prompts / Compare models / Custom scorers) with title + one-line description.
- Sidebar footer persists: "Starter plan usage — Model credits 5 of 10 · Logs 0 GB of 1 GB · Scores 0 of 10,000 · Explore plans".
- **Borrow:** empty state = one primary CTA + 3 template/example cards; persistent sidebar usage meter.

### 2.6 Grok — Dashboard waiting state ([screen](https://mobbin.com/screens/8d063d6f-c0ef-4a38-931a-f6fd0c353397))
- Pill "Waiting for your first request", heading "Let's get you up and running", "You're all set! Pick a starting point below." + 4 capability chips (Chat, Imagine, Voice, Docs) + code-snippet card with Copy button / Open Docs.
- Left nav sections EXPLORE / API / PLATFORMS / MANAGE (Team members, Billing, Settings).

### 2.7 API keys & secrets patterns
- **Tailscale — Keys** ([screen](https://mobbin.com/screens/c297c1a1-5541-444d-98f2-0df39369d55f)): table `ID | CREATED | EXPIRY | TYPE | Revoke…` (red destructive link per row); **collapsed "2 recently invalidated auth keys"** section with INVALIDATION column + `(Revoked)` + green `SSH Console` pill; separate "API access tokens" section. → Cadelora: separate "Active" vs "Recently revoked" worker keys, show expiry, typed-confirm revoke.
- **Cohere — API Keys** ([screen](https://mobbin.com/screens/d0694742-a0b4-4b72-8b47-e44229a29c87)): separate **Production keys** and **Trial keys [FREE]** tables (Name, Key masked `••••••q4Mb`, Created, Creator, Rename / Delete). → separate live vs test/worker credentials; explain what each class is for.
- **Supabase — API Keys** ([screen](https://mobbin.com/screens/be92baa4-eee6-4ae2-90df-7583d21780a6)): tabs "Publishable and secret API keys | Legacy…"; sections with explanatory subtitle ("This key is safe to use in a browser…" vs "Secret keys allow privileged access…"); masked value + eye reveal + copy; `+ New publishable key` / `+ New secret key`.
- **Hex — API keys** ([screen](https://mobbin.com/screens/38c4b6f2-6fd6-408e-bb86-d186bc06823a)): **green one-time-reveal banner** "Make sure to copy your token now. You won't be able to see it again." with full token + `Copy token`; Personal access tokens section with inline empty state "API access is disabled for this workspace. Please visit Integrations…"; Workspace tokens table (Description, Expires "in 7 days"). Settings left nav: ACCOUNT / WORKSPACE / ACCESS & SECURITY (Users, Groups, Directory sync, Audit logs, SSO, Project security) / PLAN & BILLING (Manage plan).
- **WorkOS — API Keys** ([screen](https://mobbin.com/screens/15940c03-778f-4c3a-8f90-ca04a73a7739)): environment context card (workspace + Client ID + copy + "Staging is a fully-featured environment…"); Active keys table Name / Secret Key (masked + copy) / Created / Expiration; Create key.
- **ElevenLabs — API Keys** ([screen](https://mobbin.com/screens/6739c2c6-13ee-455c-b1a4-90933c2ffece)): table Name / Key masked / Created / **Enabled toggle** / ⋮; "Create Key" primary; header links API Pricing · Documentation.
- **Borrow:** Cadelora `/workers` & API keys → one-time-reveal banner on creation, masked values with copy/reveal, enable/revoke toggle, "recently revoked" disclosure, expiry column.

---

## 3. Pricing, billing, usage meters & payment failure states (for `/billing`)

### 3.1 Pricing tables & plan pickers
- **Coda — Pricing plans** ([screen](https://mobbin.com/screens/567ef516-bbfe-4cae-b5a5-0c2b6dded7e3)): 4 columns Free / Pro / Team / Enterprise with colored top accent strips, `Pay monthly ⇄ Pay annually 15% off` switch, price + unit ("$10/month per Doc Maker"), "Everything in X, plus:" check lists with ⓘ tooltips, "Packs in this tier" value rows, bottom actions Continue / Purchase / Let's chat; Free column tinted.
- **Arcade — Plans settings** ([screen](https://mobbin.com/screens/db2eec9e-5b2e-47fc-b9af-8d4bfa9ffd55)): left Settings nav (Workspace: General, Privacy, Brand Kits, Billing); Monthly/Annual toggle with `-15%` badge; plan cards labelled "For you / For your team / For your organization"; **current plan card highlighted with accent border + disabled "Current plan" button**.
- **Krea AI — Purchase a subscription** ([screen](https://mobbin.com/screens/1d9cfdf7-d17c-4bd9-ab2a-2103aeb27feb)): top bar shows `75% Daily Credits` + `Upgrade Now`; "20% off" pill on Yearly; dark gradient plan cards with tier color accents (Free gray `Active` badge, Basic green, Pro blue, Max purple); "Upgrade Plan" white buttons; usage-quota bullets per tier ("1,010 Flux images").
- **WeTransfer** ([screen](https://mobbin.com/screens/ad71c071-8061-417f-8431-23cdf5cc8e3c)) & **Whereby** ([screen](https://mobbin.com/screens/0972204d-2e2b-4dd8-8222-f306d2654f5b)) & **Superhuman Docs** ([screen](https://mobbin.com/screens/de655659-72b1-4269-b9d9-02cdafa3f08f)): segmented Monthly/Yearly toggles with savings tags, "Most popular"/"Best value" badges, "Everything in Pro, plus:" lists, `Current plan` disabled state, trial CTA.
- **Borrow:** 4-rung Cadelora ladder as 4 cards with monthly/annual segmented toggle (annual = "$39/mo billed $468/yr" savings tag), current-tier accent border + "Current plan", `Team` marked recommended, per-tier worker-minute & concurrency bullets, CTA labels: `Upgrade to Pro` / `Start free` / `Contact sales`.

### 3.2 Billing & usage pages
- **Browserbase — Usage & billing** ([screen](https://mobbin.com/screens/e53c8b1d-85e9-4bde-a820-97da8cbf0720)): header `Change plan` + orange `Upgrade`; plan card "Free [Current] — Your usage is shared across all projects and counts toward a single organization limit."; **metric tiles**: `Browser time 1 of 60 minute (1%)` + progress bar, `Proxy bandwidth`, `Concurrency 3 Total` + progress bar + per-project breakdown, `Plan resets August 29th, 2026`; "Past invoices" table (`Date | Invoice ID | Plan | Total | Status | Actions`) with empty state "No invoices found."
- **Braintrust — Settings/Billing** ([screen](https://mobbin.com/screens/dbdfbea8-9952-418a-ba6a-ce0c09e19d0c)): Current plan card (price, included quotas list, `Adjust plan` + `Legal documents`); `Model credits` progress bar + "Resets November 1, 2026 $2.01/$10"; `On-demand usage` card (Add card to enable); Invoices disclosure; data-retention upsell banner with `Upgrade to Pro`; **Usage analytics** with `Entire organization / Daily / Cumulative` toggles + `Export CSV` + `This month / Custom` + daily bar charts.
- **Seline — Billing & usage** ([screen](https://mobbin.com/screens/63d576de-38cd-4246-9971-a73d8cb57d71)): Settings tab bar (Billing & usage, General, Integrations, Team); `Current plan Free` card; `Usage` card "Monthly events 23 / 3,000" + progress bar + "Current period September 28 – October 27"; right `Plans` card with Monthly/Yearly toggle, usage slider + price, feature list, blue `Upgrade to Pro`, "Powered by Stripe".
- **Magnific — Plan & billing** ([screen](https://mobbin.com/screens/e76315e0-e935-479b-90c8-3b5984cc53b3)): Plan card with next payment date + `Upgrade plan / Create your team / Change to annual billing`; Credits progress bar + "Credits reset every month"; Billing information (Change billing information / Billing history); Payment details card + `Update payment details`; **Danger zone** red-outlined collapsible "Cancel a subscription"; top-right success toast "Billing information updated successfully".
- **Unify — Plans & Billing** ([screen](https://mobbin.com/screens/7fedbad4-1f20-4ca8-afae-84d1ed919275)): trial banner "Free trial ends Aug 18, 2026"; `$0 / month · 1 seats × $0/seat`; **Plan credits — all seats** bar `385 / 500 used` + "Ends Aug 18, 2026 · Breakdown by seat →"; `Extra credit balance [Shared]`; Redeem code + Upgrade plan; invoice history table with "No invoices yet."
- **Lindy — Billing** ([screen](https://mobbin.com/screens/9e89516f-ba3f-4093-b5d3-46900430b93f)): `Current plan Pro Monthly (5,000 credits / month) · Credits remaining 4,417/5,000` green bar + Upgrade / Manage / Cancel; Payment method card `VISA•••• 0561 Exp 6/2029 [Edit]`; `Enable overages` toggle card; Usage table with filters (Current billing period, All users) and Agent / Credits / Used by columns.
- **Borrow:** `/billing` = Current plan card (tier, state pill e.g. `ACTIVE`/`PAST_DUE_GRACE`, renewal date) + **worker-minute usage meter** (used / included, % + 70/85/95 threshold markers, period reset date, per-queue breakdown) + Plan picker with monthly/annual toggle + proration preview line + payment method + invoice table + danger zone (cancel via Portal).

### 3.3 Payment failure & error states
- **Proton Mail** ([screen](https://mobbin.com/screens/26ca8fec-8d59-45a9-a8ce-a5d485df172a)): checkout error modal "Payment failed — We couldn't process your payment." + primary "Use a different payment method"; red toast "The shopper canceled the payment while on their bank's website."; radio plan cards with savings ("Save $12"), order summary sticky right with total + pay button.
- **Pitch** ([screen](https://mobbin.com/screens/c3db6d97-b791-486b-b18e-483b37f65d14)): full-width red banner "Your card was declined. Check with your bank or try another payment method."; order summary card (plan + seats, next renewal, tax, discount, due today); billing cycle toggle; inline validation.
- **Netflix** ([screen](https://mobbin.com/screens/f95e2aea-8486-4bd6-b3f3-542fc76a42f5)): amber alert banner "There was an error processing your payment information…" above payment form + "Change payment method" back link.
- **Spotify** ([screen](https://mobbin.com/screens/692b8452-b1e3-49a3-b9f4-44dd01d179fe)): saved-card radio vs new card form; inline red field error "Enter a valid credit card number."; green primary button.
- **Quicken** ([screen](https://mobbin.com/screens/2788f010-ddb7-4420-83d1-5d55d48bf20d)) & **Duolingo** ([screen](https://mobbin.com/screens/e4c02e19-5af6-4002-af29-1e96193dc0c4)): payment-method modals with inline error banners, brand icons, Card/PayPal tabs.
- **Borrow:** Cadelora `/billing` banners for `PAST_DUE_GRACE` (amber, "Grace ends in N days — update payment") / `RESTRICTED_DOWNGRADED` (red-amber, "Execution dropped to Free limits; exports, portal and cancellation remain available") / `DISPUTE_HOLD` (red, "New work paused while dispute is reviewed"); checkout return page must show `UNKNOWN_RECONCILING` until webhook confirms, never fake success.

---

## 4. Run detail, attempt timelines, log viewers & public status pages

### 4.1 Run / job detail screens
- **Databricks — Job run detail** ([screen](https://mobbin.com/screens/7444dd7f-2985-442d-a68d-27566d343c01)): header `Retail Job run` + `Delete job run` + primary `Repair run`; view tabs **`Graph | Timeline | List`**; Gantt-style task bars colored by state on a time axis; right inspector: `Job run details` (Job ID, Run ID, Launched=Manually, Started, Ended, Duration, Queue duration, Status=Succeeded, Lineage, View run events), `Compute` (Serverless, Environment, **Logs** button), `Environments`. → Cadelora `/jobs/:jobId`: header actions (CancelJob / Redrive), view tabs (Timeline / Attempts / Events / Payload), right-hand inspector with fence token, lease expiry, control_epoch, queue wait, duration.
- **LangChain — Trace detail** ([screen](https://mobbin.com/screens/8ff4a744-6e6e-46ef-a671-90ff0201b0dc)): left tree of nested spans (Agent workflow → Caption Obvious → Span → Span Response, each with latency + token count), right detail pane with tabs `Feedback | Input | Output | Attributes`, collapsible JSON blocks with role chips (System / User / AI), "Add feedback", "Run Shared" popover with link + Copy + Unshare. → Cadelora attempt tree: job → attempt (fencing_token) → effect steps; payload viewer with copy; share/export.
- **Base44 — Workflow run detail** ([screen](https://mobbin.com/screens/e1f9a72a-c361-417a-a1f1-17361aeec142)): header name + Refresh / **Run Now** / edit; schedule line `Scheduled Fri at 4:00 PM (Asia/Jakarta)` with toggle; stat cards Total Runs / Success Rate / Avg. Runtime; `Back to runs`; Run log card: `Today, 1:29 PM` + blue `Running` pill, Description, Start time, End time, Runtime, **Cancel run** button; right canvas: TRIGGER → ACTION nodes with live spinner on active node. → live "running" state + in-place cancel.
- **Zoho CRM — Execution Preview modal** ([screen](https://mobbin.com/screens/a9dbcb21-1ffe-4270-9a7a-15948897ebcf)): table `Timeline | State | Event | Payload | Parameter | Response`; timeline rail with circular markers + timestamps; rows `Start / State Machine Triggered`, `Process Lead Data / State Entered / Input Processing / Result Processing / State Exited`, `Create Deal Record / State Entered`; truncated JSON payloads with `...` expand; header links `View Graph | View Code | View Logs`. → **Cadelora attempt/fence timeline table** (event type, state transition, payload, fence token).
- **Attio — Workflow run** ([screen](https://mobbin.com/screens/d8d6c229-4909-490c-83a1-a84958f82b83)): run header `Run #61 [Triggered]`; right sidebar `Overview`: **Credits consumed 177**, In progress 0, Avg. runtime 18 seconds, Completed 61, Failed 0; **Run history list** (#61 → #49, each with status icon, credits, relative time); canvas nodes with `Completed` badges; hover card (Completed, Runtime 21s, Triggered date, Credits used 3). → per-run credits/billable units + run history rail.
- **Laravel Cloud — Deployment details** ([screen](https://mobbin.com/screens/dd29535f-34aa-4279-82fc-76e11059f596)): header + `Redeploy` primary; meta line `Deployed · commit · Just now · 41s`; **grouped step sections** (`Build logs 21s`, `Deployment logs 18s`) each row: step name — `Finished` / **`Skipped`** — duration (`0s`, `20s`, `3s`) — expand chevron. → Cadelora attempt steps: queued → claimed → started → handler → completion with per-step duration & skipped states.

### 4.2 Log viewers
- **Render — Logs** ([screen](https://mobbin.com/screens/357f6633-63f2-452f-bfb7-2f814236a903)): dark monospace viewer; search box; **`Live tail` toggle**; timezone selector; fullscreen; footer hint "Try the CLI or set up a log stream integration →".
- **Modal — App Logs** ([screen](https://mobbin.com/screens/1f2f0cd1-eadb-435f-9632-116b03a1fc22)): **histogram above logs**, `Expand logs` toggle, `Search logs (⌘K)`, colored status (`200 OK`, `404 Not Found`) + durations inline; green **`Streaming`** indicator at bottom. Top banner for credits.
- **Better Stack — Live tail** ([screen](https://mobbin.com/screens/c41081f7-de83-4d48-a9be-5721b92872fa)): rich time-range dropdown (relative presets + custom From/To + **History** of prior ranges) + timezone selector; query builder helper text.
- **Cloudflare — Workers Observability** ([screen](https://mobbin.com/screens/db64bfde-eac6-4786-8c29-62b98eb1a149)): structured query bar (`$workers.scriptVersion.id="…"`), **`Live` toggle**, range buttons `15m | 1h | 24h | 7d`, success/error counts (`12 Success · 0 Errors`), histogram with brush selection, table `Timestamp | Fields | type | message` with type chips (`log`, `invocation log`). → Cadelora `/jobs` could expose structured event query + live toggle.
- **Railway — Logs** ([screen](https://mobbin.com/screens/5d9a18b8-0500-44cb-81fc-377da4307131)): project/env switcher; trial pill `24 days or $4.90 left` + Upgrade; filter/search bar + time range; histogram with error markers; rows `Time (GMT+7) | Service | Data`; **error rows tinted red**; **`View options` popover** with toggles (histogram, severity, data column, JSON view, wrap lines, columns). → Cadelora event/log viewer options popover.
- **Profound — Logs** ([screen](https://mobbin.com/screens/2d924422-bd8a-41d6-a3ee-e0bc1b2d810c)): `Last 7 Days | Live` toggle, filter chips (Bot type, Path, Platform) + Export, table with green `200` status pills.

### 4.3 Public status pages (`/status`)
- **Better Stack status page** ([screen](https://mobbin.com/screens/76e5528e-4f41-4c85-8f66-7f51d081c061), localized [German](https://mobbin.com/screens/0d34fbf2-e4c4-451c-ad5d-de3cdf409164)): top nav `Status | Maintenance | Previous incidents | Get in touch`; hero **"All services are online"** with green check + "Last updated on …"; incident note card; `Current status` card: service row `content-mobbin.com` + `100.000% uptime` + **uptime bar** (30 days → Today) + `Operational ▾` pill; language switcher. → Cadelora `/status`: public, localized, uptime bars per component, incident history, maintenance.
- **incident.io status page** ([screen](https://mobbin.com/screens/a83f9726-92a8-41d1-8135-63c5cb740e18)): incident card with **Summary / Impact / Resolution** sections + "In progress · Ongoing for 2 days"; `System status — May 2026 - Aug 2026` uptime bars with yellow incident segments; **Calendar month grid** with colored day circles + hover tooltip.
- **Wix — Uptime & Security** ([screen](https://mobbin.com/screens/91c5458c-8d1c-4813-b0e6-8032777d4e9d)): `Site status` card with green area chart, `ACTIVE` dot, `100%`, `Yearly uptime 99.98%`, `Last 90 days 99.92%`; "Global availability test" map + Run test.
- **AWS Health Dashboard** ([screen](https://mobbin.com/screens/96380f2e-3dfb-43b0-9601-996e0b1fef30)): `Service history` table `Event | Region | Start time | Last update time`; tabs `List of services / List of events`; search/filter; timezone selector; left nav `Service health` / `Your account health` (Open and recent issues, Scheduled changes, Other notifications, Event log) / `Your organization health`.
- **OpenAI Platform — Service health** ([screen](https://mobbin.com/screens/d605f83d-3869-4ecc-8874-b913e09e2930)): `All systems operational` green pill; `uptime 100.00%` green area chart with `1m | 1h` toggle; component rows (Chat Completions, Responses, Embeddings, Moderations) with green checks + expand; right `API incident history` (timestamped incidents + "This incident has been resolved."); left org settings nav (General, API keys, Admin keys, People, Projects, Billing, Limits, Usage, Service health, Data controls, Security).

---

## Saved to collection (batches 1–4)
n8n Executions, Databricks Job runs, Cursor Run History, Snowflake Tasks, n8n Insights, Zapier Runs, Jira Audit log, Jira Automation metrics, Braintrust Dashboard, OpenAI Usage, StackAI Analytics, incident.io Workflows Activity, LangChain Tracing, ClickUp Automations Activity, Twenty Workflow Runs; Render empty state, WorkOS Getting started, Supabase/Hex/Tailscale/Cohere/WorkOS/ElevenLabs API keys, Grok dashboard, Braintrust Playgrounds, Stripe Apps overview, Webflow App Dev; Coda/Arcade/Krea pricing, Browserbase/Braintrust/Seline/Magnific/Unify/Lindy billing, Proton/Pitch/Spotify payment failures.
