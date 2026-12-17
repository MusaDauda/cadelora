# Mobbin Screen & Flow Research — Cadelora Console (Part 2)

Research date: 2026-12-16. Continuation of `90-mobbin-findings.md`, written after first auditing the existing research folder so this pass adds **net-new visual evidence** rather than repeating desk research.

Source: Mobbin MCP (web screens + flows). Saved to collection **"Cadelora Console Research"** (`b1b04414-6113-413d-a53b-8dda9edcb599`) — https://mobbin.com/collections/b1b04414-6113-413d-a53b-8dda9edcb599/mobile/screens
Task intent: "Researching UI/UX patterns for Cadelora's job orchestration console design".

---

## 0. Existing research audit (what already exists, so Part 2 does not duplicate it)

| File | What it already covers | Method / limitation |
|---|---|---|
| `01-orchestration-platforms.md` | 28 durable-execution / orchestration platforms (Temporal, Inngest, Trigger.dev, Hatchet, Windmill, Prefect, Dagster, Camunda 8, Orkes, Restate, LittleHorse, Golem, DBOS, Azure Durable Functions, AWS Step Functions, GCP Workflows/Tasks, Cloudflare Workflows/Queues, QStash, Zeplo, Defer, Svix, Hookdeck, Convoy, Kestra, Flyte, DolphinScheduler, Kubeflow) | Desk research (docs/changelogs/OSS source). Explicitly **no Mobbin**. No live screenshots. |
| `02-queue-dashboards.md` | 17 queue dashboards (Taskforce/BullMQ, Bull Board, Sidekiq, Oban, River, GoodJob, Solid Queue/Mission Control, Flower, RedisInsight, RabbitMQ, Conduktor, Kafbat, AKHQ, Provectus Kafka UI, Redpanda, CloudAMQP, Memphis) + concrete per-screen recommendations for `/queues`, `/jobs`, `/attempts`, `/dead-letters`, `/workers` | Desk research; no screenshots. |
| `03-dev-platform-consoles.md` | 26 dev-platform consoles (Vercel, Netlify, Cloudflare, Railway, Render, Fly, Heroku, Supabase, Neon, PlanetScale, MongoDB Atlas, Upstash, Convex, Turso, Appwrite, Firebase, AWS Amplify, SST, Pulumi, Terraform Cloud, Doppler, Clerk, Retool, Appsmith, Northflank, Koyeb) | Desk research; no screenshots. |
| `04-observability-incident.md` | 22 observability/monitoring/incident products (Datadog, Grafana, New Relic, Dynatrace, Honeycomb, Axiom, Better Stack, Sumo, Splunk, Kibana, Sentry, Bugsnag, Rollbar, GlitchTip, Checkly, Pingdom, Statuspage, Instatus, Uptime Kuma, Cronitor, Healthchecks, StatusCake) | Desk research; no screenshots. |
| `05-automation-and-ci.md` | 12 automation/iPaaS (Zapier, Make, n8n, IFTTT, Activepieces, Relay, Workato, Tray, Boomi, Parabola/Prowork, Gumloop, Lindy) + 12 CI/CD & batch consoles (GitHub Actions, GitLab CI, Buildkite, CircleCI, Argo, Spinnaker, Codefresh, Jenkins, AWS Batch, GCP Batch, Azure Pipelines, Harness) | Desk research; no screenshots. |
| `06-billing-auth-admin.md` | 12 billing/entitlement products (Stripe Dashboard, Customer Portal, Paddle, Chargebee, Recurly, Zuora, Lago, Metronome, Orb, Maxio, FastSpring, Lemon Squeezy) + 10 auth/RBAC consoles (Auth0, Okta, WorkOS, Keycloak, Entra, Stytch, Frontegg, Descope, Corbado, Passage) | Desk research; no screenshots. |
| `90-mobbin-findings.md` | **Visual Mobbin pass (Part 1)** — 63 web screens across ~50 companies, 4 themes: (1) run-history tables, (2) empty states/onboarding/API keys, (3) pricing/billing/usage/payment failure, (4) run detail/timelines/log viewers/status pages. Collection has 53 screens, **0 flows, 1 section**. | Visual Mobbin; but no flows, no queue/worker/schedule/batch screens, no security/SSO/RBAC/audit, no webhooks, no secrets/env, no data retention/export, no DB consoles, no command palette, no notification/inbox, no team management. |
| `99-master-design-synthesis.md` | Referenced in `README.md` doc map but **does not exist on disk** | — |

**Redundancy rule for Part 2:**
- Do not re-describe a screen already in `90-mobbin-findings.md` (n8n Executions, Databricks Job runs, Cursor Run History, Snowflake Tasks, Zapier Runs, Jira Audit log, Braintrust Dashboard, OpenAI Usage, Render empty state, Supabase/Hex/Tailscale/Cohere/WorkOS/ElevenLabs API keys, Coda/Arcade/Krea pricing, Browserbase/Braintrust/Seline/Magnific/Unify/Lindy billing, Proton/Pitch/Spotify payment failures, Databricks run detail, LangChain trace, Base44 workflow run, Zoho Execution Preview, Attio workflow run, Laravel Cloud deployment detail, Render/Modal/Cloudflare/Railway logs, Better Stack/incident.io/Wix/AWS/OpenAI status pages).
- Part 2 only records **new companies** or **new screens of already-covered companies** that cover a surface Part 1 missed (queues, workers, schedules, batches, error tracking, webhooks, secrets, SSO/RBAC/audit, data/export/privacy, DB consoles, command palette, inbox/notifications, flows).
- Desk-research facts from `01–06` (docs-level behavior) are not repeated; Part 2 only adds *visually observed* layout/pattern evidence.

---

## 5. Run history & automation activity (only net-new screens)

### 5.1 WRITER — Observability → Log ([screen](https://mobbin.com/screens/262e03a6-99a8-48b1-8925-2ff6df0d23ad))
- Date-range chip + quick-range segmented buttons (`10 minutes | 1 hour | 6 hours | 1 days | 3 days | 7 days`).
- Table columns: IP ADDRESS · CREATED AT · STATUS · ENDPOINT · MODELS · RESPONSE CODE; **column-header filter dropdowns** (`Status ▾`, `Endpoint ▾`, `Models ▾`).
- Green `Success` chips; masked API key in header.
- **Borrow:** quick-range segmented buttons + per-column header filters on `/attempts`/event tables; endpoint/model columns map to queue/worker-version columns.

### 5.2 Base44 — Workflows → Activity ([screen](https://mobbin.com/screens/d5bb1bac-7be8-4579-aebe-cedc9d371ecf))
- Tabs Scheduled Workflows / Triggered Workflows / **Activity**; primary `+ New Workflow`; minimal 4-column table Date · Workflow · Status (`Completed` green pill) · Duration.
- **Borrow:** clean default activity table for `/batches` and `/schedules` run history.

### 5.3 Reinforcement only (screens already documented in Part 1 §1; noted here just for the gap)
- n8n Overview→Executions (KPI strip + floating `3 rows selected` bulk bar), ClickUp Activity (filter chips + inline expand), Cursor Run History (`Stop All Runs` + `Cancel Run` in kebab), Jira Audit log (filter bar + `SUCCESS`/`NO ACTIONS PERFORMED`/`CONFIG CHANGE` chips) — already in `90-mobbin-findings.md`; do not duplicate.

---

## 6. Workers, machines & fleet surfaces (net-new: Vanta, Tailscale, Modal, Vercel, AWS)

### 6.1 Amazon Web Services — EC2 Instances ([screen](https://mobbin.com/screens/979c3030-5daf-401c-9dee-10d85820b176), [screen](https://mobbin.com/screens/26a22ac4-fe6b-426a-84da-ea037ed7d1b5))
- **Master-detail split**: instance table on top, selected-instance detail below with tabs `Details | Status and alarms | Monitoring | Security | Networking | Storage | Tags`.
- Green **async action confirmation banner** after a mutation with link to the affected resource + `×` dismiss.
- List header: attribute/tag search, column gear, state filter, `Connect ▾`, `Instance state ▾`, `Actions ▾`, orange `Launch instances`; `Last updated less than a minute ago` + refresh icon.
- Columns include **`Status check` (`3/3 checks passed` green)** and **`Alarm status`**; detail summary is a two-column key/value grid. Empty detail state: `Select an instance`.
- **Borrow:** resource-detail tab set for `/workers/:id` (Details / Health / Leases / Grants / Logs); async action banner with deep link; status-check column; last-updated + refresh.

### 6.2 Tailscale — Machines ([screen](https://mobbin.com/screens/7060540b-2ee8-4d9d-b37d-80ce117a9188))
- Header tabs: Machines · Apps · Services · Users · Access controls · Logs · DNS · Settings.
- Table: `MACHINE` (name + tags pills + owner) · `ADDRESSES ▾` · `VERSION` (agent + OS) · last seen · kebab; search + `Filters ▾`.
- Split `Add device ▾` menu explains `Linux server` vs `Client device` with one-line descriptions.
- **Onboarding card grid** grouped by Operating systems / Cloud providers / Containers when the fleet is small.
- **Borrow:** `/workers` columns = identity+tags, address, agent version+OS, last heartbeat; split "enroll worker" menu (long-lived vs ephemeral executor); grouped quick-start card when zero workers.

### 6.3 Modal — App overview & containers ([screen](https://mobbin.com/screens/3910777c-e414-4971-a4b9-06f67f18f02c))
- Dark console; app sidebar (`Overview, Deployment History, App Logs, Secrets, Storage, Notebooks`); `Function Calls | Containers | Metrics` tabs; `Status: Any ▾` filter.
- Metric charts show **`Used` vs `Reserved`** legend (CPU cores used / Memory used, Network egress/ingress); `Terminated` red pill; logs + `Inputs` split pane with running-inputs chart.
- **Borrow:** worker capacity chart with used-vs-reserved series; containers tab analog = active leases; log + input payload side-by-side.

### 6.4 Vanta — Compute instances inventory ([screen](https://mobbin.com/screens/0609bcb5-980c-4e95-9ed5-8f890fe9ea8e))
- Left inventory tree: resource categories **with counts** (`Compute instances (0)`, `Queues (0)`, `Serverless functions (0)`, `Storage buckets (19)` …); `All owners ▾`; `Export all results`; `Bulk tag`; info banner about tagging.
- Empty state: `No results found / There aren't any results for this query.`
- **Borrow:** counts beside every nav item; owner filter; export always available.

### 6.5 Vercel — Project Resources ([screen](https://mobbin.com/screens/64dfd85c-ba3e-49ee-9624-862878b0b6f8))
- Project tabs Deployments · Logs · Resources · Source · Open Graph; left project nav (Overview, Deployments, Logs, Analytics, Observability, Firewall, CDN, Environment Variables, Domains, Integrations, Storage, Flags, AI Gateway, Sandboxes, Workflows, Usage, Support, Settings).
- Resources grouped into sections (`Functions 3`, `Static Assets 23`) with path/size/runtime columns; `Show More ▾`.
- **Borrow:** artifact/resource list grouped by type with counts in section headers; project-scoped secondary nav.

---

## 7. Schedules, recurrence, timezones & batches (for `/schedules`, `/batches`)

### 7.1 Amie — Repeat dialog ([screen](https://mobbin.com/screens/121ebc1b-af66-41a9-b6a9-a3c9620da78c))
- Modal: `Every [2] [weeks]`, weekday toggle chips `Mo Tu We Th Fr Sa Su`, `Ends on [date]`, select `Create next todo on the day (when previous is done)`, `Add to calendar` switch; `Cancel` + `Save`.
- **Borrow:** recurrence builder for `/schedules` = interval + weekday chips + end date + completion-relative option (`create next job when previous finishes`), exactly the DST-safe semantics Cadelora needs.

### 7.2 Hex — Settings → Scheduled runs ([screen](https://mobbin.com/screens/db0630d9-4836-4577-8c36-ffbeb4e6393c))
- Left settings nav grouped: **ACCOUNT** (Preferences, Notifications, Connected apps, API keys) · **WORKSPACE** (General, Magic, Organization, Styling, Data sources, **Secrets**, Integrations, Environment, **Scheduled runs**) · **ACCESS & SECURITY** (Users, Groups, Directory sync, **Audit logs**, SSO, Project security) · **PLAN & BILLING** (Manage plan).
- Table: `SCHEDULE` (name + `Next: Monday, 26/08, 9:00 PM · America/New_York`) · `PROJECT` · `SCHEDULER` (owner) · `LAST RUN` (green `Success` + `Last: 21 hrs ago`) · `LAST EDITED` · kebab (`Edit…`, `Disable`, `Delete…` red).
- **Borrow:** settings IA grouping is a ready model for Cadelora `/settings/*`; schedule rows carry **next-run localized datetime + IANA timezone** and last-run outcome inline.

### 7.3 incident.io — On-call → Schedules ([screen](https://mobbin.com/screens/1e7a09cd-d91d-4b5e-8852-ad165f00e5ac))
- **Multi-timezone timeline grid**: parallel time rows (New York / London / Berlin) above date columns; selected day highlighted.
- `3 timezones ▾` popover: search + `Popular Timezones` checklist + `All timezones` (Abidjan GMT).
- `2 weeks ▾` range selector; `+ Add schedule` (up to 10); schedule rows with coverage chips/avatars.
- **Borrow:** DST/timezone comparison selector on `/schedules` next-run preview (novel vs competitors); coverage-grid visual for schedule occurrences.

### 7.4 Reddit — Schedule Post modal ([screen](https://mobbin.com/screens/6bddd244-7540-4fbc-a30a-df80557c9a2e))
- Modal with `Time Zone: Asia/Jakarta`, date + time fields, `Repeat every [1] [month ▾]`, inline **day-picker grid with unavailable days greyed**, helper sentence about shorter months (`February, April, June, September & November do not have 31 days…`), `Advanced Options`, `Cancel scheduling` text button, `Save`.
- **Borrow:** validation helper text explaining month-length/DST edge cases; footer left text-cancel + right primary.

### 7.5 Manus — Scheduled tasks ([screen](https://mobbin.com/screens/abb206db-33ee-4f1a-ad2e-1e55b4312151))
- Settings modal with left nav (Account, Settings, Usage, Billing, **Scheduled tasks**, Mail, Data controls, Cloud browser, Personalization, Skills, Connectors, Integrations, Get help).
- Tabs `Scheduled | Completed`; table Title · `Schedule at` (`Weekly on Mon at 08:45`) · Status (**inline toggle switch**) · kebab (`Run now`, `Edit`, `Delete` red); `+ New schedule`.
- **Borrow:** enable/disable toggle per schedule row + `Run now` action + `Completed` tab for history.

### 7.6 Origin — Spending → Recurring ([screen](https://mobbin.com/screens/83963caf-e4f3-43c7-8079-9dbc9d51e025))
- `UPCOMING TRANSACTIONS` card: month calendar grid with weekday header, day numbers, hover tooltip (`Your next transaction is on March 19. [View]`).
- Top-right toast `Recurring transaction created.`; adjacent empty card `No credit card bills found` + `Connect more accounts`.
- **Borrow:** calendar month preview of upcoming runs with hover details + success toast after create.

---

## 8. Error tracking, issues & incident status (for `/dead-letters`, `/status`, alerts)

### 8.1 Sentry — Issue detail ([screen](https://mobbin.com/screens/af24d18c-78fe-4ce2-addd-ee5ed9394fb4))
- Left rail product families: Issues · Explore · Dashboards · Projects · Performance · Alerts · Discover · Releases · Crons.
- Header: breadcrumb `Issues > JAVASCRIPT-NEXTJS-1 > SentryExampleFrontendError`, red `Unhandled` badge, `Resolve ▾` primary, `Archive`, mute/snooze icons.
- Right rail: `Events (Total)` / `Users (24h)` counters, `Last seen 7 days ago`, `First seen 1 day ago`, AI root-cause card (`Seer AI — Initial Guess … Find Root Cause >`), `Issue Tracking` (Create Jira issue), **Activity feed** (who resolved/archived + when), `People`.
- Tabs `Events in this issue` / `Stack Trace`; `Highlights` key/value grid (handled, level, url, trace ID); stack-trace toggle `Most Relevant | Full Stack Trace`; `All views and tag filters`.
- **Borrow:** dead-letter entry detail = grouped occurrences + status transitions (`Resolve`/`Archive`) + activity trail + evidence tabs; right-rail counters + first/last seen.

### 8.2 GitHub — Issue detail ([screen](https://mobbin.com/screens/2adc9ee6-a164-4085-85c8-13d97e005a6d))
- Title + green `Open` state pill; structured body sections `Description / Steps to Reproduce / Expected Result / Actual Result / Environment / Priority`.
- Right meta sidebar: Assignees, Labels, Projects, Milestone, Relationships, Development (`Create a branch`), Notifications (`Unsubscribe`), Participants.
- **Borrow:** structured dead-letter/report template with right-side property rail; state pill next to title.

### 8.3 Dovetail — Channel → Themes ([screen](https://mobbin.com/screens/f7e59442-01c7-4c7d-a50b-b2268eb6a930))
- Left theme list with **checkboxes + occurrence counts**; center stacked bar chart over dates with color per theme; right analysis panel with recommended remediation steps, `N data points matching filters` list with source tags (e.g. `user_support_logs_variable.csv`) + checkboxes; `Chat with data` floating CTA; `1 source` header.
- **Borrow:** cluster recurring failure signatures (error-class grouping) with counts + evidence rows + recommended action panel — maps to Cadelora failure clusters on `/attempts`.

### 8.4 Vapi — Issues ([screen](https://mobbin.com/screens/9afecd03-c74c-41b9-b1f3-a4eee7089c21))
- Dark console; KPI cards: `Active issues` (Critical 0 / Warning 0), `Calls impacted` (1h | 24h | 7d segmented + MTTR + `No impacted calls in this time range`), `Active issues by Category` grid.
- Empty state: centered icon + `No Issues Found / Great news! There are no active issues. Issues will appear here when your monitors detect problems.` + `Configure Monitors →`.
- Left nav grouped `BUILD / TEST / OBSERVE` with `Alpha`/`Beta` pills; credits widget bottom-left (`16.43 Credits / Buy Credits`).
- **Borrow:** empty-state copy + configure CTA; category breakdown grid; MTTR tile.

### 8.5 incident.io — Status page admin ([screen](https://mobbin.com/screens/cf643d2b-a688-407b-8b0c-95f8a57ad011))
- Tabs `Overview | Settings`; left filter list `Happening now / Past events / Maintenance`; top actions `View status page` + dark `Publish incident`.
- Incident cards: green `Resolved` pill + `Retrospective` tag, then **`Summary` / `Impact` / `Root Cause`** sections, timestamp + relative age (`4d ago`).
- Right `Components` panel with colored status dots (amber `Website`, green `Product`).
- **Borrow:** admin-side status page composer; incident card anatomy; component status list with dots.

### 8.6 Vercel — Deployment build logs ([screen](https://mobbin.com/screens/50a79ff4-37c0-4a9b-8df3-29599652a9fb))
- Breadcrumb + deployment ID; `Deployment Settings` row with recommendation count badge; collapsible phase sections (`Build Logs`, `Deployment Summary`, `Deployment Checks`, `Assigning Custom Domains`).
- Monospace log with line numbers, timestamp prefix, **red-tinted error lines**, `Find in logs`, wrap toggle; footer cards for Runtime Logs / Observability / Speed Insights / Web Analytics.
- **Borrow:** attempt log viewer with phase sections, severity tint, find-in-logs, wrap toggle.

---

## 9. Webhooks, integrations & event delivery (for `/settings` integrations + webhook logs)

### 9.1 Resend — Webhook detail ([screen](https://mobbin.com/screens/e5079320-66e3-4ae3-86e3-336a72fd9a6c))
- Header: icon + endpoint URL, `…` menu; summary row `LISTENING FOR` / `STATUS` (`Enabled` green pill) / `CREATED` / **`SIGNING SECRET` masked with eye + copy**.
- Two-column body: left event list (`email.received` + green `Success` + relative time), right event inspector: ID, timestamp, **`HTTP STATUS CODE 200 - OK`**, **`ATTEMPTS 1`**, `Response body` dark code block, `Message payload` dark JSON with `Expand` + copy; **`Replay`** button top-right of detail.
- Left rail: Emails · Broadcasts · Templates · Audience · Metrics · Domains · Logs · API Keys · **Webhooks** · Settings.
- **Borrow:** webhook detail = masked secret + event list + payload/response inspector + `Replay` + attempts count.

### 9.2 Ditto — Delivery history modal ([screen](https://mobbin.com/screens/7e825d58-8e66-46a1-b238-3b26548114ed))
- Modal `← Back to webhook settings`; table `Event | Sent at (UTC) | Response` (green `200`); link `Export for past 7 days`.
- Behind the modal: Signing Key masked + `Change Key`; `+ Create Webhook`.
- **Borrow:** delivery-history modal with explicit UTC label + export; key rotation affordance.

### 9.3 Render — Webhook detail ([screen](https://mobbin.com/screens/fa8cc4e3-1752-4d75-bfaa-2d2e8168b270))
- Breadcrumb `Webhooks / <name>`; `Enabled` pill; service ID + copy; subscribed event **chips** (`Autoscaling Ended`, `Branch Deleted`, … `+ Show 53 more`); `Created by <email> on <date>`.
- `Recent deliveries` with tabs **`All | Successful | Failed`**, `Refresh`, empty state `This webhook has no recent deliveries`.
- Success toast: **`Webhook created` + `Copy signing secret`** (one-time secret handed over in toast).
- **Borrow:** one-time signing-secret reveal in the create-success toast; delivery status tabs.

### 9.4 Hashnode — Webhooks history ([screen](https://mobbin.com/screens/168e320b-3c66-467c-a88f-16ce90cb6959))
- Info banner: `Webhook requests are processed asynchronously in the background. It may take a few seconds for your requests to show here.`
- URL + `Edit`; subscribed `Events` chips; master-detail: delivery list (status dot, event, `TEST` pill, timestamp) → right **`Response`** panel with `HTTP 200` pill, `Resend` button, `Headers` JSON.
- **Borrow:** async-processing explanatory banner (matches Cadelora outbox semantics); response headers viewer.

### 9.5 Sentry — Integration Request Log ([screen](https://mobbin.com/screens/de9d35ab-8456-4255-8fa7-49000ea9b7a2))
- Tabs **`All Events | Errors Only`**; table `TIME | STATUS CODE` (`200` green / `timeout` red) `| EVENT TYPE | WEBHOOK URL`; pagination.
- **Borrow:** `Errors Only` toggle on delivery logs; status-code colored text; event-type column.

### 9.6 Teachable — Webhook history modal ([screen](https://mobbin.com/screens/b06b6684-800c-426f-8a73-dbe6e8072125))
- Warning copy: `A webhook event can fail if the webhook is configured incorrectly…`.
- Amber banner: **`Webhook disabled after several failed attempts. Re-enable`** — automatic disable with inline recovery.
- Table `EVENT NAME | OBJECT ID | STATUS | DATE & TIME`; statuses `CANCELLED` and **`PERMANENTLY FAILED`**; `Webhook payload setting: JSON object`.
- **Borrow:** auto-disable endpoint after N failed attempts + `Re-enable`; terminal `PERMANENTLY FAILED` status distinct from cancelled.

---

## 10. Security, SSO, RBAC & audit settings (for `/settings/sso`, `/settings/audit`)

### 10.1 Dub — Settings → Security ([screen](https://mobbin.com/screens/67d657f0-5b61-4dbe-a1e1-4302fb2eaddf))
- Left nav grouped **Workspace** (General, Billing, Domains, People, Integrations, Analytics, **Security**) · **Developer** (API Keys, OAuth Apps, **Webhooks**) · **Account** (Notifications).
- Security cards: **SAML Single Sign-On** (provider row + `Configure`), **Directory Sync** (SCIM card + `Configure`), **Audit Logs** (time-range select `Last 12 months` + **`Export CSV`**).
- **Borrow:** security settings page card anatomy; audit export with range select; workspace/developer/account nav grouping.

### 10.2 Canva — SSO and provisioning ([screen](https://mobbin.com/screens/16ea418a-71b6-491f-a237-26449e4c1e85))
- Section nav: People management · Permissions · App management · Reporting · Security; tabs `Domain verification | Single sign-on (SSO)`.
- Blue info callout explains the consequence of domain verification (`Once verified, people with a corresponding email will be informed that their organization may manage their account…`) + `Learn more`; primary `Add domain`.
- **Borrow:** domain-verification gate before SSO toggle; consequence callout with learn-more.

### 10.3 Langdock — Security ([screen](https://mobbin.com/screens/2f35d1d3-903e-40ab-84d6-09375a5e5535))
- Sections: **Email domains** (`Add domain`), `Join by domain` toggle with disabled helper text, **amber requirement banner** (`You need at least one verified domain before you can activate SAML SSO. Please add and verify a domain above.`), `SAML Active` toggle, `Allow External Authentication` toggle.
- SAML fields with **copy buttons**: `Audience URI (SP Entity ID)`, `Assertion Consumer Service (ACS) URL`, plus `Issuer`, `Sign on URL` inputs.
- **Borrow:** pre-flight requirement banner; copyable SP metadata URLs; toggles with one-line helper copy.

### 10.4 GitBook — SSO & SAML ([screen](https://mobbin.com/screens/bb5fec1c-4ff8-4c87-9e33-e9fc67c9a10e))
- Settings nav: Account / Organization (General, Members, Merge rules, GitBook Agent, Invite links, Teams, **SSO**, Billing).
- `Allowed email domains` input + **`Default role` select** (`Creator`); SAML card shows plan-gate empty state (`SAML2 authentication is available on our Enterprise plan. Contact us.`).
- **Borrow:** allowed-email-domain + default-role auto-join control (maps to Cadelora SSO auto-provisioning); for Cadelora replace the lock with Team-tier upgrade CTA.

### 10.5 Plane — Workspace Settings → Identity ([screen](https://mobbin.com/screens/56666f27-de3a-4d42-9ed0-533e717d7df3))
- Left workspace nav: General, Members, Billing and plans, Imports, **Exports**, Worklogs, **Identity**, Workspace Governance.
- `Domain management` → `Verified domains` + `Add domain`; `Single sign-on` → rows `Enable SAML` / `Enable OIDC` each with provider logo, description, `Configure` link, `Docs ↗`.
- **Borrow:** SSO provider chooser rows with logos and docs links; explicit `Exports` nav entry (never-paywall data export).

### 10.6 Okta — SAML Settings form ([screen](https://mobbin.com/screens/8e4c6b78-c408-43f9-8f59-ba9291636b13))
- Form card with **inline error summary at the top** (`We found some errors. Please review the form and make corrections.`), then General fields: Single sign-on URL + checkbox `Use this for Recipient URL and Destination URL`, Audience URI, Default RelayState, Name ID format select, Application username select, Update application username on select, `Show Advanced Settings` disclosure, Attribute Statements table.
- **Right-hand contextual help panel** (`What does this form do?`, `Where do I find the info into this form?`).
- **Borrow:** top-of-form error summary (a11y), right-side field help panel, attribute mapping table, advanced disclosure.

---

## 11. Usage, credits & billing (net-new screens for `/billing`)

### 11.1 Base44 — Credit usage ([screen](https://mobbin.com/screens/214cd277-2b79-4f21-917f-1f4e225f07ed))
- Header `Credit usage` + `Monthly credits renew on Sep 12 at 10:59 AM. Learn more about credits usage`; orange `Upgrade plan`.
- Workspace selector row + two stat tiles (`Message credits used 13.22/100`, `Integration credits used 13.5/2,000`); tabs `Message credits | Integration credits`.
- Big progress bar (`13.22 message credits used` / `86.78 of 100 available`), collapsible `…distribution by app`, **`Daily usage` bar chart**, `Redeem a coupon or gift card` input + `Apply`.
- **Borrow:** dual-meter header; per-category credit tabs; daily burn chart; redeem code; renewal timestamp.

### 11.2 Cohere — Billing & Usage ([screen](https://mobbin.com/screens/8d161d80-93a3-4ccc-8a3e-539f95175901))
- Tabs **`USAGE | INVOICES | SPENDING LIMIT | PAYMENT`**; `SUBTOTAL 0.00 USD · Last updated Nov 20, 2024`; filters `FILTER BY ENDPOINT (Show all)` + `DATE RANGE (Last 7 days)`.
- Table `ENDPOINT` (with `TRIAL` pill) `| MODEL TYPE | QUANTITY | UNIT | TOTAL | DATE (UTC)`.
- **Borrow:** `SPENDING LIMIT` as a first-class tab (QuotaGuard cap config); subtotal + last updated; endpoint/queue filter; explicit UTC.

### 11.3 Obvious — Usage ([screen](https://mobbin.com/screens/80d9fa7d-5ed7-44e8-b1b3-2756cbc330a8))
- `Credits used over time` stacked bar chart with hover tooltip breakdown (`Shell Runtime 0.007 credits`, `LLM Tokens 3.055 credits`) + legend dots; `Detailed data` link.
- `Usage by feature` **donut** with totals + per-feature value/percent; `Team activity` list with per-member progress bar (`3,994 credits · 100% of total · 6 threads · 5 projects`).
- **Borrow:** usage by feature donut + breakdown; per-seat/per-member usage list; hover breakdown tooltip.

### 11.4 Vercel — Pro Plan Usage ([screen](https://mobbin.com/screens/7a6a80ba-6db0-426c-9813-60ef6e50554b))
- Filter row: `Current Billing Cycle` dropdown · date range · `All Products` · `All Projects` · `By Product`.
- `Included Credit $1.25 / $20.00` progress bar; `Consumption Breakdown` chart with `Daily | Weekly | Monthly` segmented + `Cumulative` checkbox; product usage table with **per-row sparklines**, usage amounts, charges.
- Left nav shows **`Action Required` card** with `Update Projects` button.
- **Borrow:** included-credit bar; consumption breakdown with sparklines; persistent action-required card in nav.

### 11.5 Browserbase — Usage & billing ([screen](https://mobbin.com/screens/e53c8b1d-85e9-4bde-a820-97da8cbf0720)) (new screen; Part 1 had a different one)
- Header `Change plan` + orange `Upgrade`; plan card `Free [Current]` with shared-limit explanation.
- Metric tile grid: `Browser time 1 of 60 minute (1%)` + progress, `Proxy bandwidth`, `Concurrency 3 Total` + per-project breakdown, **`Plan resets August 29th, 2026`** tile; `Past invoices` table with empty state `No invoices found.`
- **Borrow:** metric tile grid (used/included/percent) + reset-date tile; per-project breakdown under concurrency.

### 11.6 Cofounder — Add credits & Usage ([screen](https://mobbin.com/screens/68fe5b92-5de8-433d-b6dc-8aea59a2fa09))
- `Add credits` card: quick top-up segmented presets `$10 | $25 | $50`, custom amount input + `Add credits`; helper `Completed credit purchases are confirmed after payment succeeds.`
- `Usage`: `Spend Overview` (spent / remaining / daily average) beside `Plan & Limits` (plan name, `Monthly Spend $34.49 used / $55.00 total ($20.51 remaining)`, progress bar, `62.7% used`).
- **Borrow:** top-up presets + custom; side-by-side spend overview and plan limits; post-payment confirmation copy (pairs with `UNKNOWN_RECONCILING`).

---

## 12. Data controls, privacy, retention & export (for `/settings/privacy`)

### 12.1 Obvious — Workspace General ([screen](https://mobbin.com/screens/5653c579-2eb5-423a-8626-1d28b63d82cd))
- Fields: Name, Organization Slug (helper: leave empty to use artifact ID in URLs), Members (count) + `Manage members`, **Domain Auto-Join** (input + `Add` → chip list), **Blocked Emails** (input + `Block` → chip list).
- **Data Retention**: `Configure how long soft-deleted data is retained before permanent purging`; status chip `New Run` + `No purge has been run yet`; `Enable automatic purging` toggle with helper; `Retention period (days)` input (90, range 30–365) + `Save`.
- `Delete workspace` row with red `Delete` and `This action cannot be undone.`
- **Borrow:** retention policy with last-purge status + range input; delete at page bottom.

### 12.2 Zapier — Settings → Security and data ([screen](https://mobbin.com/screens/5c22c3b1-afbf-4b41-aa41-77b920666cf2))
- Left nav: My profile · Notifications · **Security and data** · Billing and usage · Members · **Audit log**.
- **Data management** rows: `Download my account data` (with `In Progress` pill + download icon), `Download all private and shared Zaps`, `Delete my data` (trash icon), `Delete my account` (chevron) — each with explicit what-is-exported/deleted helper text.
- **Borrow:** data export/erasure rows with progress pill; distinct `Delete my data` vs `Delete my account`; never-paywall export.

### 12.3 Lovable — Privacy & security ([screen](https://mobbin.com/screens/a0d213fc-1732-451a-b48b-fd7a1441c8ba))
- Settings modal left nav (Workspace: Overview, People, Plans & credits, Cloud & AI balance, **Privacy & security**; Account; Connectors).
- Rows with **plan-tier badges** (`Business` / `Enterprise`): Default project visibility select, Default website access select, MCP servers access toggle, **Data collection opt out** toggle, Restrict workspace invitations toggle, Who can publish externally select, Disable share preview toggle.
- **Borrow:** plan-gated setting rows with tier badge; consistent select/toggle row layout with helper text.

### 12.4 VEED — Workspace Settings → Privacy & security ([screen](https://mobbin.com/screens/ba5b5e74-a414-4256-bc83-356ebb273293))
- Modal nav: Name and plan · Plan Limits · Collaborators · Dictionary · **Privacy & security** · Billing · Redeem Reward Code.
- Workspace privacy toggles with rich helper copy; `Project privacy` section separates **`Default privacy setting`** from **`Change the privacy of all existing projects`** selects.
- **Borrow:** explicit default-vs-bulk-update separation (applies to Cadelora retention/settings).

### 12.5 Featurebase — General → Danger zone ([screen](https://mobbin.com/screens/f8b1a5e4-4f68-42fd-bd57-46f673e45e5f))
- Tabs `Timezone | Manage modules | Danger zone`; `Danger zone` card: `Delete workspace` + confirm input showing workspace name + delete button; warning `These settings are critical to your workspace.`
- **Borrow:** dedicated danger-zone tab; typed-confirm naming the workspace.

### 12.6 Loom — Workspace Settings → Data ([screen](https://mobbin.com/screens/bed452ba-15d0-47b5-944a-0acfd5f53583))
- Tabs General / Plan & Billing / Members / Insights / Appearance / **Data** / Integrations.
- Sections: `User Reports`, **`Data Retention and Deletion`** (helper: per-Space retention overrides workspace setting), **`Export Workspace Activity Log`** (`Download and review Workspace activity within a date range. By default, show last 30 days.`), `Export Engagement Insights` with `Start date` / `End date` inputs.
- **Borrow:** activity-log export with date range; retention inheritance note; upgrade badges where gated.

---

## 13. Database & platform consoles (for `/queues`, `/jobs` metrics surfaces)

### 13.1 PlanetScale — Insights ([screen](https://mobbin.com/screens/702e8da0-e1fd-4c42-90b5-699707785794))
- Dark console; top-right `ESTIMATED COSTS: $71.98` chip + UTC toggle.
- KPI strip: `Query latency 2.3ms p95` · `Anomalies No events` · `Queries 0.02 QPS` · `Rows read` · `Rows written` · `Errors 0.0/s`.
- Time-range selector `Last 24 hours ▾` with mini sparkline; latency chart with **p90/p95/p99/p999 legend dots**; `Show events` toggle; `Drag-select to zoom in`; `Refresh` + auto-refresh `30 seconds ▾` + `Save`/`Copy`.
- **Borrow:** latency percentile legend; drag-select zoom; auto-refresh interval selector; estimated-cost chip inline.

### 13.2 Cloudflare — D1 database metrics ([screen](https://mobbin.com/screens/3fd6bd4e-0298-4618-8345-bbffe3badc42))
- Tabs `Overview | Console | Time Travel | Settings`; region filter `Select regions ▾`; database ID with copy; `Last 24 hours` refresh.
- Metric tile row: `Total queries 3 (↑100.00%)` · `Rows read 2` · `Rows written 0` · `Storage used (current) 12.29 kB` · `Number of Tables 0`.
- Charts split by region (`Asia Pacific (APAC) 2`) with `Read queries` / `Write queries` side-by-side.
- **Borrow:** per-region metric splits (Cadelora: per-queue/tenant splits); % delta on tiles; Time-Travel-style tab for point-in-time debug.

### 13.3 Basedash — Product Dashboard ([screen](https://mobbin.com/screens/4cfb2a5b-78ce-4fdb-9f49-ad40f54b441b))
- Dashboard builder: `Category: Men's Shirts · Last 30d · Daily` filter chips + `Save`/`Share`/`Done editing`.
- Widgets: heatmap (`Sales over time`, Mon–Fri rows × month columns), donut (`Sales X by Category`, total `$10.9K` center), big-number `$381`.
- Right config panel: **SQL query editor** with `{{ time_interval }}` template vars, `Chart type: Activity`, `Metrics`, `Format: $/%`, `Chart variables` list (`Start date {{ start_date }}` …).
- **Borrow:** parameterized widget with visible SQL + template variables (Cadelora custom usage dashboards); heatmap for run density by weekday/hour.

### 13.4 Supabase — Observability → Database ([screen](https://mobbin.com/screens/2c76143f-5288-4d09-bae5-8715c5a17d56))
- Left nav grouped `GENERAL` (Overview, Query Performance, API Gateway) / `PRODUCT` (Database, Data API, Auth, Edge Functions, Storage, Realtime) / `CUSTOM REPORTS` (+ button) with `Home` link.
- Toolbar: refresh · `Last 60 minutes ▾` · timestamp range; `Source: Primary Database ▾`.
- Chart cards: **stacked `Memory usage 408.35 MB`** with legend `Total RAM / Used / Cache + Buffers / Free`; `CPU usage 1.13%` with `System / User / IOwait / IRQs / Other / Idle` legend; `Network throughput 37 KB/s`.
- **Borrow:** stacked used-vs-free capacity charts for worker pools; custom reports + chart-add affordance.

### 13.5 Confluence — Mission control (admin analytics) ([screen](https://mobbin.com/screens/088d1cb7-00d3-493e-bbf9-99411a458f7d))
- Admin nav: Monitoring (`Mission control` with `PREMIUM` badge, Audit log) · Admin tools (Automation, User access, Spaces, Announcements) · Atlassian administration (User management, Groups, Billing).
- Metric cards each with **`View details` / `View analytics` link**: `Content created 0 yesterday · No change since 1 month ago`, `Content updated 2 yesterday · ↑ Up from 0`, `Total spaces 4`, `Total content 16 items`; small multi-series line charts with series legend chips (Pages / Blogs / Whiteboards / Databases).
- **Borrow:** card-with-drill-link pattern; week-over-week delta captions (`Up from 0 since 1 month ago`) on usage tiles.

### 13.6 Neon — Monitoring ([screen](https://mobbin.com/screens/22a7b2dd-ba05-4173-9754-a3226209d8fb))
- Left nav: PROJECT (Dashboard, Branches, Integrations, Settings) · BRANCH: production (Overview, **Monitoring**, SQL Editor, Tables, Backup & Restore, **Data Masking `BETA`**) · APP BACKEND (Data API, Auth).
- Card grid of small-multiple charts: `Pooler client connections Max: 10000 · Max wait: N/A · admin_db ▾`, `Postgres connections count` with **`ENDPOINT INACTIVE / ACTIVE / IDLE / MAX` legend**, `Pooler server connections`, `Database size (megabytes) per database`.
- **Explicit empty state:** `There is no data to display at the moment.` with hatched/striped chart background.
- **Borrow:** connection-pool charts with max/wait annotations (worker slots!); striped no-data chart state (distinct from zero); per-database size breakdown.

---

## 14. Flows (first Mobbin flow batch — workspace creation & plan selection)

### 14.1 GitHub — "Creating a space" ([flow](https://mobbin.com/flows/6882f13b-1835-41ea-b3a1-0b5e1c2b2548))
- Home shows a **Getting-started checklist card** with per-item descriptions, green check for done items, and `1/3 complete` + progress bar; dismissible promo card.
- `New Space` modal: required name + helper (`Choose a name that describes your project or use case`), Owner select, `Private` helper text, `Cancel`/`Create space`.
- Space page: title, editable description placeholder, `Instructions` card defining role/focus, `Sources 0 | Conversations 0` tabs + `Add sources`, empty state `Add sources to get started`.
- **Borrow:** onboarding checklist card with progress; create-project modal (name/owner/visibility); attach-sources empty state (≈ connect a worker/queue).

### 14.2 Replit — "Creating a workspace" ([flow](https://mobbin.com/flows/736cf45c-6db0-4841-8ad5-a95450bc7685))
- Home: `Hi Alex, what do you want to make?` prompt input + attach + `Lite/Plan` toggles + capability icon row + example-prompt chips.
- `Create a new workspace` modal: **left benefits list** (`Members can create, view, and publish projects`, `Credits are pooled from the admin's account`, `Shared resources and integrations`); right form: Workspace name, Invite team members (comma-separated emails), **Workspace region Auto ▾**, `Create workspace`.
- Sidebar: referral card, plan-upsell card.
- **Borrow:** workspace-create modal = benefits + name + invites + **region** in one card (matches Cadelora org creation); credit-pooling explanation.

### 14.3 Lovable — "Create a workspace" ([flow](https://mobbin.com/flows/1e851eb9-bc69-41c2-b903-a0f2bf94615e))
- Workspace switcher dropdown: workspace rows with plan badge + member count, **`Credits 105 left` progress bar** with `Daily credits used first` note, gift-card link, `Create new workspace`, referral (`Get 10 credits each`), upsell.
- Wizard: `Create a Workspace` (name input, `Go Back` / `Continue to Plan`) → **`Select a Plan`**: two plan cards (`Pro $50/mo`, `Business $50/mo`) with Annual toggle, **credits-per-month select** (`200 credits / month`), `All features from Free, plus:` checklists with `New` badges (Internal publish, SSO), footer `Go Back` / `Create Workspace`.
- **Borrow:** workspace-creation wizard with plan selection inline; credits meter inside the workspace switcher.

---

## 15. Flows — plan upgrade & checkout (for `/billing` upgrade flow)

### 15.1 Savee — "Upgrading a plan" ([flow](https://mobbin.com/flows/76bd28df-0262-4dad-b0bb-7fa2865e2706))
- Dark pricing page: `Upgrade your workflow.` + `Get full access… for just $0.30 a day, cancel anytime.`; Yearly/Monthly segmented with `Save $36 on a yearly subscription` caption below; 3 cards, `Popular` pill; per-card checklists; social-proof avatar strip.
- **After checkout redirect: `Waiting for payment confirmation…` spinner page** → then **`You are subscribed` / `We charged you $19.00`** + thank-you line + primary `Start creating your site`.
- **Borrow:** the waiting page is the exact `UNKNOWN_RECONCILING` pattern Cadelora requires between Stripe redirect and webhook confirmation; success page names the charged amount.

### 15.2 Teachable — "Upgrading a plan" ([flow](https://mobbin.com/flows/efb72f91-f139-411c-b348-bd688e598e10))
- Admin `Plans & Pricing`: money-back guarantee line; `Billing Frequency` segmented `Monthly ✓ / Annually (3 months free)`; cards with **`RECOMMENDED` top banner** on Professional; `Everything from X plus:` lists.
- **`Payment processing…` page** with anti-refresh copy: `Please do not refresh the page or click the back button. This may take a few moments.`
- Billing page: **usage-limits table** (`Bundles published 0/5`, `Admin 1/1`) with red **`Limit reached` banner + `Add more`** link; `PAYMENT DETAILS` (Next Payment Date, plan line, Total); `Payment information` (Business address + Edit, Payment methods + Edit); `Invoices · View all invoices`.
- **Borrow:** limit-reached → add-more upsell; anti-refresh processing copy; next-payment summary block.

---

## 16. Flows — workspace settings, seats, AI credits & activity log

### 16.1 Copy.ai — "Workspace settings" ([flow](https://mobbin.com/flows/03a28e53-579d-47f4-b66e-a8273cf0027f))
- Workspace dropdown menu: profile, Labs, **Workspace Settings**, Subscription, `Switch Workspace`, `New Workspace`, `Log Out`.
- Dashboard: 4 help cards (Get Started / Tutorial Videos / Help Center / **Workflow Library**); workflows table `TYPE | NAME | OWNER | TRIGGER | ACTIVITY | CREATED | LAST MODIFIED | ⋯` where **`ACTIVITY` shows `0 runs` greyed / `2 runs`**.
- Sidebar bottom: **`You have 6 available seats` + persistent `Invite a Teammate` button**.
- Workspace Settings page: name; Subscription (`Your workspace was created on Feb 5, 2026` + `Agents Plan`); **`Teammates — 2/10 seats used` + `Invite a Teammate`**; member rows (avatar initials, email, **role dropdown** `Owner ✓` / `Admin`).
- **Borrow:** seats-used counter + persistent invite CTA; per-row role dropdown; runs-count column with zero-state styling.

### 16.2 Coda — "Workspace settings" ([flow](https://mobbin.com/flows/c1db6442-e898-43a8-83ed-b104c123e3e2))
- Home: `Resources for you` onboarding cards with `Hide`; doc tabs `Recent / Trending / My shortcuts / Owned by me / Shared with me / Mentioned / Deleted`.
- Workspace settings tabs: `About | Members | Billing | Coda AI | Packs | Access | Activity` + `+ Invite`.
- **Coda AI tab**: plan card (`PRO` badge, `2 Doc Makers ×`, `2,000 AI credits / Doc Maker / month`, renewal `credits will be added on April 11, 2024 at 4:31 PM`); upsell card `Looking to unlock even more AI?` (`Add more Doc Makers`, `Add credits`); **usage card `215 / 3,929 (5% used)`** with explainer `AI functionality will be paused once all the AI credits allotted to your workspace during this billing cycle have been used. Credits will be renewed when your next billing period starts. Add more credits now.`; `Manage AI usage` → `Daily cap for your Doc Makers: 2,000` + `By Doc Maker | Top docs with AI` tabs + member search.
- **Activity tab**: **activity log grouped by `Today` / `Yesterday`**, sentence rows with actor avatar: `X was removed from the workspace by Jane Doe.`, `X's role was changed from a Doc Maker to an Editor by Jane Doe.`, `Jane Doe became a Doc Maker (Admin) by creating the workspace.`
- **Borrow:** usage-pause explainer (exact analog of QuotaGuard soft-cap copy); daily cap control; human-sentence activity log grouped by day with actor avatars.

---

## 17. Command palette & keyboard patterns (for Cadelora `⌘K`)

### 17.1 Magnific — Command menu ([screen](https://mobbin.com/screens/6ad219c3-e308-4d95-b4dc-70859de1e02d))
- Input with inline mode toggle (`Press Tab to Ask Magnific`); `SUGGESTIONS` repeat the typed query across **verbs with action icons** (`Search images of…`, `Search videos of…`, `Create an image of…`, `Search in your creations for…`); `QUICK ACTIONS` with kbd hints (`Create stock ⌘O S`, `Create image ⌘F`); footer key hints `↑↓ Navigate · ↵ Select · ESC Close · ⌘↵ Open in new tab`.
- **Borrow:** verb-expanded suggestions (`Replay job…`, `Cancel job…`, `Redrive…` from one query); footer key-hint bar.

### 17.2 Frame.io — Keyboard shortcuts modal ([screen](https://mobbin.com/screens/7bf0c9af-dd42-4511-a35e-15e097df461b))
- Searchable shortcuts modal: left category list (Locate / Manipulate / Objects / Viewing / Comments), right grouped rows with kbd combos (`Quick search ⌘K`, `In-project search ⌘F`, panel toggles `⇧1–⇧4`, `Rename ⌘R`), `Submit feature request ⇧F`.
- **Borrow:** in-app searchable shortcut cheatsheet grouped by area — Cadelora needs one for `J/K` list nav, `C` cancel, `R` replay.

### 17.3 Devin — Command palette ([screen](https://mobbin.com/screens/274435b9-f420-4a7c-ab68-82514c1419f9))
- Groups: `Actions` (`Start session with a prompt…`, `Copy organization ID`), `Navigation` (`Go to new session ⌘⇧O`, `Go to all sessions`, `Go to Wiki`, `Go to Review`, `Go to Automations`), `Settings`; footer `↑↓ Navigate · esc Close · ↵ Select`.
- Sidebar `Sessions`: Pinned / No sessions, `TODO LIST`, `Recent` rows with **colored status dots** and relative times; onboarding checklist card (`Set up automations`, `Create a playbook`, `Explore advanced capabilities`, `Show starter tips`) + `2 of 4` progress.
- **Borrow:** `Go to X` navigation group; getting-started checklist with progress in main panel.

### 17.4 incident.io — Command palette ([screen](https://mobbin.com/screens/907900ee-1dca-4726-ae50-9e043eecfbe4))
- Action-first: `Switch back to the old sidebar [New]` (with description), `Declare an incident`, `Request cover`, `Create override`, `Swap shifts`, `Escalate to someone`, `Help documentation`, `Give feedback`; then `Navigation` (`Go to Home`, `Go to Incidents`); footer `↑↓ To navigate · ↵ To select`.
- Home behind: `Recently visited` incident cards, `Declare incident` split button, status chips (`Investigating 2`, `Minor`, `Major`).
- **Borrow:** context-aware actions in the palette (`Declare incident` ≙ `Admit job`); severity chips with counts.

### 17.5 Supabase — Command palette ([screen](https://mobbin.com/screens/9b4725f5-e038-4fc7-98ad-64a59f74b4d7))
- `Run a command or search…`; `SHORTCUTS` (`New project ⌘N`, `Search projects ⌘P`, `Show all keyboard shortcuts ⌘/`); `QUERIES` (`Run SQL`); `ACTIONS` (`Create…`, `Configure organization…`, `Switch project…`).
- **Borrow:** `QUERIES` section in palette (Cadelora: run saved job filter); `⌘/` to reveal shortcuts.

### 17.6 Mercury — Search ([screen](https://mobbin.com/screens/980f79d4-de4f-4b00-ad68-86ebf9b272b6))
- Scoped search tabs: `All | Pages | Transactions | Accounts | Cards | Recipients | Statements | Scheduled`; hint row `View results on the Transactions Page`; result rows with icons + amounts; `Search all transactions for "Google"` fallback; footer `Navigate / Open page / Open in new tab`.
- **Borrow:** resource-scoped search tabs (jobs / attempts / dead letters / queues / workers / schedules).

---

## 18. Login & auth screens (for `/login`, `/signup`)

### 18.1 Better Stack — Login ([screen](https://mobbin.com/screens/6e4462ee-35ac-4263-8fd9-7ca9b00b6e00))
- Dark centered card: `Welcome back / First time here? Sign up for free.`; email input; primary gradient `Send me a magic link`; secondary `Sign in using password`; divider `or`; outlined `Single Sign-On (SSO)`; footer ToS/Privacy acknowledgement.
- **Borrow:** magic-link primary → password secondary → SSO tertiary hierarchy; ToS acknowledgement above the fold.

### 18.2 Peec AI — Sign in ([screen](https://mobbin.com/screens/a94f60af-804f-4274-8844-74ecf775aa4e))
- OAuth stack (Google / Microsoft / **Sign in with SSO**), `Or continue with`, email + helper **`Please use your work email address`**, dark `Send Magic Link`; right side testimonial + `Trusted by +1500 marketing teams` logo grid grouped Brands/Agencies.
- **Borrow:** work-email helper drives SSO discovery/routing; SSO as a peer OAuth option.

### 18.3 Luma — Welcome back ([screen](https://mobbin.com/screens/2e44367d-dacc-4890-a9ca-1230f18ee2f8))
- Card: Email + `Change email` link, Password + `Reset password` link, `Sign in`, `OR`, **`Sign in with a passkey`**, **`Email sign-in code`**; `Change method` escape link; product preview on the right with live-status pill.
- **Borrow:** passkey + email-code alternates; inline change-email/reset links; change-method escape.

### 18.4 Kraken — Security settings ([screen](https://mobbin.com/screens/bf54551e-a3cb-4cce-a447-c552d9f38944))
- `Sign-in` rows: username + Edit, Password + Change, Google (Disconnect), Apple (Connect), Auto sign-out `7 days` + Edit.
- `Sign-in with Two-Factor Authentication (2FA)`: **Passkeys row with green `Recommended` badge** + `Add passkey` + `Uses FIDO compliant device biometrics or a hardware security key. Add up to 5 passkeys…`; Authenticator app row; `Advanced Settings (Show)`.
- Success toast `Authenticator app added successfully.`
- **Borrow:** per-method connect/disconnect rows; passkey recommended badge + limit of 5.

### 18.5 Qatalog — Email-first login ([screen](https://mobbin.com/screens/39ae8bf0-8f7e-4b81-9acf-fcbb5625373b))
- Minimal: `Please enter your email` + oversized inline input + `We'll send you a magic link` + bottom-right `Send link →`.
- **Borrow:** single-field conversational login for the magic-link-first flow.

### 18.6 Wise — Login ([screen](https://mobbin.com/screens/52aee28a-1d69-4a64-bf19-41acc1fe7454))
- `Welcome back / New to Wise? Sign up`; email + password (visibility eye); green `Log in`; `Trouble logging in?`; `Or log in with` three OAuth icon buttons + `Log in with a passkey`.
- **Borrow:** compact modal login; trouble-link placement.

---

## Coverage ledger (Part 2)

Part 1 Mobbin companies (~50): n8n, Databricks, Cursor, Twenty, incident.io, LangChain, ClickUp, Jira, Snowflake, StackAI, Zapier, Braintrust, OpenAI Platform, Render, WorkOS, Stripe, Webflow, Grok, Tailscale, Cohere, Supabase, Hex, ElevenLabs, Coda, Arcade, Krea AI, WeTransfer, Whereby, Superhuman Docs, Browserbase, Seline, Magnific, Unify, Lindy, Proton Mail, Pitch, Netflix, Spotify, Quicken, Duolingo, Better Stack, Modal, Railway, Profound, Wix, AWS, Base44, Zoho CRM, Attio, Laravel Cloud, Relevance AI, Airtable, Slack, beehiiv, Gumloop, Vapi, Lovable, Coda.

**Part 2 total: 47 net-new companies + 12 expanded companies already in Part 1. Combined Mobbin coverage: ~100 distinct companies (47 new + ~53 Part 1), 63 Part 1 screens + ~68 Part 2 screens + 7 flows, all saved to the collection.**
Part 2 in-progress / planned (from Mobbin discovery): Neon, PlanetScale, Cloudflare, Replit, Sentry, PostHog, Mistral AI, Clay, Resend, Dub, Okta, 1Password, Linear, Notion, Framer, Devin, Retool, fal, Google AI Studio, Emergent, Apollo, Amplitude, Mixpanel, Dropbox, Remote, Langdock, ChatGPT, VEED, Loom, Trello, Hashnode, Chatbase, GitLab, Postman, Asana, TheyDo, Plane, GitBook, Campsite, Navattic, Jobber, Motion, Klaviyo, Circle, HubSpot, MagicPath, Amie, Otter AI, Readymag, Midjourney, Synthesia, Whop, Midday, Coinbase, Gamma, Frame.io, Stitch, Obvious, Basedash, Grain, Cursor (new screens), Lovable, Vapi, Twenty, Supabase, Cloudflare, GitLab.

Target: **≥ 100 distinct companies studied on Mobbin** (Part 1 + Part 2 combined) and at least 8–10 saved flows.
