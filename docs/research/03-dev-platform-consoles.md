# Category C — Modern Developer-Platform Consoles

Research on how 26 developer-platform companies design their web consoles, read as a design reference for Cadelora's React 19 console (durable jobs, lease fencing, DRR fairness, QuotaGuard, Stripe billing, dead-letter redrive, schedules/batches, workers, audit, SSO, privacy, public status).

## Method & source notes

- **Question set per console**: console overview → navigation/IA (left nav, org/project/env switchers) → key screens → key flows (signup→onboarding, create resource, resource detail/logs/metrics, usage & billing, team/RBAC, audit log, settings) → notable UI patterns (themes, sidebar, command palette, breadcrumbs, tabs, cards vs tables, status dots, activity feeds, log viewers, usage meters, upgrade prompts, empty states, checklists, docs links, role badges).
- **Sources**: official docs, help centers, changelogs, engineering/design blogs, product pages, plus a few third-party UI teardown sites (SaaSFrame, Nicelydone, grayn, withfudge, DeepWiki code walkthroughs) where official screenshots were not fetchable. Every claim below is tied to a URL in that company's **Sources** block. Where evidence is thin or inferred, the section says so explicitly ("thin evidence", "inferred").
- **Depth bias**: Vercel, Railway, Render, Fly.io, Supabase, Neon, PlanetScale, Clerk, Doppler are covered in more depth; the rest are lighter teardowns focused on the patterns that transfer to Cadelora.
- **Not used**: Mobbin (handled by the main session). No live logins to any console; this is a desk study of public material.
- **Date of research**: December 2026. Consoles change fast — Vercel, Clerk, Pulumi, Render, Railway, Neon and Cloudflare all shipped navigation changes in 2025–2026, which is itself a finding (see Cross-console patterns).

---

## Per-company teardowns

### 1. Vercel — https://vercel.com/docs

- **Console summary**: Dark-first, high-density dashboard for teams (billing + members) and projects (one deployed app). A persistent 256px left rail with a team/project switcher at top, scrollable sections, and a top bar with breadcrumbs, universal search (top right, `⌘K`-style, searches teams, projects, deployments by branch, pages, settings) and an AI "Navigation Assistant" that can jump to pages and apply filters. New (Jan 2026) opt-in nav moved horizontal tabs into a resizable, hideable sidebar; "Projects as filters" lets you switch between team-level and project-level versions of the same page in one click; mobile gets a floating bottom bar.
- **Navigation & IA**: Two-level model — Team settings (2FA, SAML SSO, audit logs, RBAC, activity log, spend management, usage) vs Project settings (env vars, deployment protection, firewall, observability, logs, analytics). Settings live at both levels, so "knowing which level you're on is half of finding any setting" (Vercel Academy). New order prioritises common developer workflows; Firewall and Observability are top-level project sections.
- **Key screens**:
  - **Team overview**: activity sorted to "your activity only", projects filterable by git repo, usage card surfaced directly on overview.
  - **All Projects**: dense grid/list toggle with project cards (icon, name, production domain, last deploy, branch, status tick, time since deploy), skeleton loading states for cards.
  - **Project overview**: live deployment card leads (preview thumbnail, URL, status dot, commit metadata, action buttons) with usage/alerts/recent previews alongside.
  - **Usage**: three scopes (team / project / org), time-range presets or custom dates, Add Filter, Group By (Product / Project / Team / Region), expandable metric rows, "Optimize" column linking each metric to cost-reduction guidance, CSV download that respects filters.
  - **Observability**: logs, traces, metrics for the project; Observability Plus toggle lives in Billing settings.
  - **Billing**: plan, payment, invoices, spend management, per-product add-on toggles (e.g. Observability Plus with a confirm-charges step).
  - **Team members/RBAC**: roles shown as named personas (Owner, Member, Billing, Pro Viewer, Enterprise Viewer, Security) with permission-group compatibility.
  - **Audit Logs**: under Team Settings → Security & Privacy → Audit Log; owner/security roles only; timeframe picker → Export CSV → email with 24h link; also streamable to S3, Splunk, Datadog, GCS, generic HTTP.
- **Key flows**:
  - Signup → team → "Connect Git Repository" prompt rendered as a reusable empty data slot on the project card (free-plan dashboards show paid features as empty panels rather than a banner).
  - Create deployment → watch build → open deployment → promote/rollback.
  - Upgrade/add-on: toggle → review charges → confirm → enable.
  - Audit export: pick timeframe → export → emailed secure link (not an immediate download).
- **Notable UI patterns**:
  - Strict dark palette: canvas `#000`, surface `#0A0A0A`, hairline borders `#1A1A1A`, one blue accent (`#006EFE`) for links/active states, red quarantined to destructive/errors, green only for status dots/pills. Surfaces lighten as they elevate; borders, not shadows, create depth; 6px radii; monospace for commit hashes and labels.
  - Sidebar collapses to an icon rail below 1024px; cards go 3→2→1 columns; 44px minimum touch targets.
  - Status: 6px colour dots and 4px-radius pills, miniature scale.
  - Usage allotment indicators with projected cost per line item; spend management can notify, call a webhook, or **pause projects** at a set amount.
  - Roles are described by responsibilities and exclusions (e.g. "Pro Viewer cannot view sensitive team data, observability/logs, usage/billing"), which doubles as in-product documentation.
- **Borrow for Cadelora**:
  - Two-level IA: **Workspace/Org** (usage, billing, members, audit, SSO) vs **Project/Environment** (jobs, queues, workers, schedules, batches, artifacts, dead-letters) with the same page name at both scopes and a one-click scope switch ("Jobs" at org vs project).
  - Usage page anatomy: scope tabs → time range → filter → group-by (queue / job type / worker pool / tenant) → expandable rows → "Optimize" links → CSV export. For Cadelora: group worker-minutes by queue, tenant, job type.
  - QuotaGuard visual language: allotment bar + projected overage + an explicit "what happens at the cap" panel (notify / throttle / pause admission) that mirrors Vercel spend management.
  - Audit export via emailed, expiring, signed link; SIEM streaming options listed with the same names (S3, Splunk, Datadog, HTTP endpoint).
  - Role descriptions written as "can / cannot" pairs; show them inline in the role picker and on the forbidden (403) state.
  - Monospace metadata (job IDs, fence tokens, attempt numbers, commit-like hashes) against a restrained single-accent palette.
- **Avoid / gaps**:
  - Long left nav listing every product area creates a "long scan" for small accounts; free-plan empty/upsell panels can outnumber the one real project on the page.
  - Audit logs gated to Enterprise and export only (no in-UI searchable event log for lower tiers) — Cadelora should keep audit readable and exportable for everyone (never-paywall).
  - Activity defaulting to "your activity only" can hide team-wide incidents; offer a clear "Everyone / Just me" toggle with the scope visible.
- **Sources**:
  - https://vercel.com/changelog/new-dashboard-navigation-available
  - https://vercel.com/changelog/improved-team-overview-page
  - https://vercel.com/changelog/dashboard-universal-search
  - https://vercel.com/academy/optimize-your-vercel-account/tour-the-dashboard
  - https://withfudge.com/share/vercel.com-design
  - https://www.grayn.app/products/vercel
  - https://vercel.com/docs/pricing/manage-and-optimize-usage
  - https://vercel.com/docs/platform/usage
  - https://vercel.com/docs/organizations
  - https://vercel.com/docs/audit-log
  - https://vercel.com/docs/rbac/access-roles

---

### 2. Netlify — https://docs.netlify.com

- **Console summary**: Team-centric console with a team overview (build statuses, team usage, audit log digest) and site/project-level pages. The 2025 navigation update made team and site scopes visible simultaneously: at site level the team nav collapses to a compact rail instead of disappearing, so billing, team settings and audit log stay one click away. Breadcrumb to a specific site was reworked; users can minimise the team rail or keep it open.
- **Navigation & IA**: Team → Sites/Projects → Site pages; Team settings → Audit log; Organization (multi-team) → Organization overview → Audit log (all teams in one place); Member insights across teams. Three audit log scopes: team, project, and identity.
- **Key screens**:
  - **Team Overview**: members count, build capacity and bandwidth usage, real-time build status for every site (including in-progress), latest audit-log entries.
  - **Team audit log**: table with filters (All events / Site events / Team events) and sort (Newest / Oldest); retention varies by plan. Project audit log lives under the project's Analytics & metrics → Audit log.
  - **Organization overview**: org-level audit log (pick a team), member insights.
- **Key flows**: create/invite team → create site from Git → deploy → rollback; org owner reviews cross-team audit; project-level config change shows in both project and team audit logs.
- **Notable UI patterns**:
  - **Dual-scope rail**: team navigation stays visible as a compact icon rail while inside a site — strong "you are here, and here's the way up" signal.
  - Zones of focus: layout explicitly separates navigation and content, user-adjustable.
  - Plan-dependent audit retention surfaced in the UI copy ("oldest events tracked will vary depending on your plan").
- **Borrow for Cadelora**:
  - Dual-scope rail: while inside `/jobs/:jobId`, keep the workspace rail (Billing, Audit, Members) visible in compact form so an operator can jump to billing transparency or audit mid-incident without losing the job context.
  - Audit log filter chips "All events / Workspace events / Resource events" + Newest/Oldest sort, mirrored at workspace and job/queue level.
  - Team overview as an operations digest: in-progress work + usage + latest audit lines in one screen.
- **Avoid / gaps**: pre-2025 team vs site nav looked "nearly identical", causing lost context — Cadelora must make the scope visually unmistakable (labels, colour of rail, breadcrumbs, page-title prefix).
- **Sources**:
  - https://www.netlify.com/blog/contextual-improvements-to-netlify-navigation
  - https://www.netlify.com/blog/2020/10/22/announcing-team-overview-collaborate-easier-develop-faster
  - https://docs.netlify.com/manage/workspaces-and-account/audit-log
  - https://docs.netlify.com/manage/workspaces-and-account/organization/overview
  - https://docs.netlify.com/manage/monitoring/logs

---

### 3. Cloudflare dashboard — https://dash.cloudflare.com

- **Console summary**: Very large multi-account, multi-zone console. After login the first decision is **account**, then **zone** (domain); the sidebar shows account-level products before a zone is chosen and zone-level products once inside one. Switching zone from a product page keeps you on the same product page for the new zone. Dec 2025 refresh: updated sidebar, updated navigation header, account switcher, `⌘K` command-bar improvements.
- **Navigation & IA**: Account ↔ zone switchers in the sidebar/nav; "Accounts" option in the sidebar to reach account settings from inside a zone; zones list per account; Zero Trust got its own nav with account switch at the top of the sidebar and docs/support/community links at the top of the bar.
- **Key screens**: account home (list of zones, account-level products), zone home, product pages (DNS, etc.) with zone selector, Zero Trust dashboard, account members/roles (Administrator, Billing, etc.).
- **Key flows**: login → pick account → pick zone → product; switch zone while staying in product; switch to account-level settings.
- **Notable UI patterns**:
  - **Searchable switchers** rather than long scroll lists — Cloudflare explicitly notes some accounts have 50k+ zones, so search is the primary selection mechanism.
  - Product page context survives a zone switch (same page, new zone).
  - Command-K treated as a first-class navigation surface.
  - Rewritten from Backbone to React to scale front-end contribution; mobile experience overhauled.
- **Borrow for Cadelora**:
  - **Scope switcher pattern**: workspace → project/environment switcher at the top of the sidebar, searchable, with "sticky route" — switching environment on `/jobs` keeps you on `/jobs` for the new environment. This is exactly the multi-tenant operator need.
  - Sidebar product list changes with scope: account-level items (Billing, Members, Audit, SSO) vs environment-level items (Jobs, Queues, Workers).
  - Command palette indexes resources (job IDs, queue names, worker IDs) as well as pages.
- **Avoid / gaps**: two-level account/zone selection is a known source of confusion (community threads about multi-site menu usability) — Cadelora should show current scope in the header at all times and never rely on the switcher alone.
- **Sources**:
  - https://developers.cloudflare.com/fundamentals/concepts/accounts-and-zones
  - https://blog.cloudflare.com/expanding-multi-user-access
  - https://blog.cloudflare.com/zero-trust-navigation
  - https://x.com/BraydenWilmoth/status/2001396784707318136
  - https://community.cloudflare.com/t/new-dashboard-layout-make-the-menu-easier-for-multi-site-owners/368134

---

### 4. Railway — https://railway.com / https://docs.railway.com

- **Console summary**: "Dashboard → Project canvas → Service" model. Dashboard lists projects in last-opened order. A project is a capsule of services + environments; the **canvas** is a visual graph of services (drag-and-drop service creation, real-time health, dependency lines, service groups). Every service has tabs: Deployments, Variables, Metrics, Settings; volumes have Metrics and Settings; project settings hold Transfer, Environments, Members, Danger.
- **Navigation & IA**: Account/workspace selector top-left (shows current plan); project top bar tabs (Canvas, Deployments, Variables, Metrics, Settings, Observability); **environment selector** in the project top bar (production/staging/PR envs); workspace settings → Usage, Plans, Members. Each environment has one shared Observability dashboard and its own usage scope.
- **Key screens**:
  - **Dashboard (projects)**: recent projects, New Project → "Empty project" or templates / GitHub / Docker image → land on canvas with "Add a Service" panel.
  - **Project canvas**: service cards with live status; click a service to open a side panel with its tabs (Deployments, Variables, Metrics, Settings, Backups).
  - **Service Metrics**: CPU, memory, network, disk graphs.
  - **Observability dashboard**: starts empty, prompts "Start with a simple dashboard" (autogenerates spend, service metrics, error logs) or "Add new item"; drag/resize panels (RailQL queries, classic usage blocks, logs); monitors on usage blocks email/in-app when thresholds are crossed (Pro).
  - **Workspace Usage**: daily spend chart over the billing period split by service/sandbox/agent, drill-down by resource, billing-period history + invoices, current vs estimated cost; **usage limits** (soft email alert vs hard cap) and per-service replica limits.
  - **Plans**: current plan and upgrade options.
- **Key flows**:
  - New project → empty canvas → Add a Service → source → auto-build/deploy → generate domain.
  - Set usage limit: Workspace → Usage → custom email alert (soft) and/or hard limit.
  - Dashboard first-run: "Start with a simple dashboard" to avoid a blank observability page.
  - CLI parity: `railway usage`, `railway usage projects`, `railway usage limit` mirror the UI's numbers.
- **Notable UI patterns**:
  - **Canvas as primary object** with side-panel detail — a spatial IA alternative to left-nav-only.
  - **Empty dashboard with a "starter" action** ("Start with a simple dashboard") instead of a dead blank state.
  - **Current vs estimated bill** and "Estimated Usage" after a week of data; explicit explanation of what is metered and at what per-minute rate.
  - **Two-tier cost controls**: soft alert (email, nothing stops) vs hard cap (stops spend) — plus per-service limits that bound the tail without lowering the baseline.
  - Usage page lives under Workspace settings; plan name visible in the account selector.
  - Status colours on service cards; deployment highlighted on the canvas.
- **Borrow for Cadelora**:
  - **Two-tier QuotaGuard UX**: clearly label "Alert only — nothing is throttled" vs "Hard cap — new admissions are rejected with 402"; show both on `/billing` and surface the active mode as a chip on `/jobs`.
  - Current / projected / cap triple for the worker-minute meter, with the formula and unit price written next to the number (transparency = never-paywall).
  - Empty observability/dead-letter/schedules pages should offer a "Start with a simple view" preset plus "Add item".
  - Environment/scope selector in the top bar of the project area; switching environment preserves the current page.
  - CLI/API parity for numbers shown in billing (the same breakdown and limits exposed in API responses) — useful for SRE operators.
- **Avoid / gaps**: canvas doesn't map to Cadelora's list-centric domain; do not copy it. Usage under "Workspace settings" is easy to miss — Cadelora should give Billing a first-class top-level nav item. Railway's own FAQ notes they cannot explain *why* a bill is high; Cadelora can do better by attributing worker-minutes to queue/tenant/job type.
- **Sources**:
  - https://docs.railway.com/overview/the-basics
  - https://docs.railway.com/guides/observability
  - https://docs.railway.com/observability/explorer-and-dashboards
  - https://docs.railway.com/projects/project-usage
  - https://docs.railway.com/pricing/faqs
  - https://docs.railway.com/guides/right-size-cpu-memory
  - https://docs.railway.com/platform/express-release

---

### 5. Render — https://render.com / https://docs.render.com

- **Console summary**: Dec 2024 refresh built on three IA principles — "keep everyday tools closest", "understand your surroundings" (contextual visibility), "minimize steps". A **context-aware left menu** that changes with what you're looking at: viewing a web service shows Logs, Metrics, Settings directly in the left menu. A navigation header shows exactly where you are (workspace → project → service → environment) and has breadcrumbs to jump between resources without going home. Global search jumps to any service, database or Blueprint.
- **Navigation & IA**: Workspace-level nav + context-aware rail for the selected resource; header = breadcrumbs + environment badge (production vs staging called out explicitly because "you never want to mix them up").
- **Key screens**: workspace dashboard, service detail (Logs, Metrics, Settings, Events, Env), database detail, Blueprint detail, global search results.
- **Key flows**: global search → resource; breadcrumb jump between sibling resources; environment change from the header.
- **Notable UI patterns**:
  - **Context-aware sidebar** rather than a static mega-menu — the rail re-renders for the resource type you're in.
  - **Navigation header as a place-label**: project + service + environment always visible.
  - **Breadcrumbs as a switcher** (not just history): jump to sibling resources directly.
  - Environment is elevated to a first-class visual token.
  - CLI design mirrors the dashboard's namespacing (e.g. `psql` as a top-level command).
- **Borrow for Cadelora**:
  - **Context-aware rail for `/jobs/:jobId`**: when inside a job, the rail swaps to Job sections (Overview, Attempts, Timeline, Logs, Artifacts, Actions) and keeps a "Back to Jobs" breadcrumb.
  - **Place header**: `Workspace / Project / Environment` + an environment badge; for Cadelora also a tenant badge on job and queue pages (DRR multi-tenancy makes tenant a "don't mix it up" dimension).
  - Breadcrumb-as-switcher between jobs in the same queue, or between queues in the same environment.
  - Global search reaching job IDs, attempt IDs, worker IDs, queue names and pages.
- **Avoid / gaps**: source is a principles blog, not a full screen-by-screen spec; details of billing/RBAC screens were not documented in the material reviewed (treat as unverified).
- **Sources**:
  - https://docs.render.com/blog/introducing-renders-new-cli-and-refreshed-dashboard
  - https://render.com/changelog/enhanced-navigation-in-the-render-dashboard

---

### 6. Fly.io — https://fly.io / https://fly.io/docs

- **Console summary**: Deliberately CLI-first platform; the web dashboard is a lighter companion to `flyctl` and the Machines API. Dashboard covers apps, machines, volumes, secrets, certificates, and launching an app from GitHub. 2026 changes: redesigned "Launch an App from the dashboard" flow (cleaner config, fewer steps) and machine-scaling UI that uses **leases** so two people can't scale the same machine concurrently, shows scaling progress in real time, and runs scaling in the background so you can close the tab. Community threads ask for app grouping and a richer dashboard, implying the current dashboard is minimal.
- **Navigation & IA**: App list → app detail (machines, volumes, secrets, releases, scaling, monitoring). No project grouping in the official UI (apps are flat); an org/account boundary exists for billing and access.
- **Key screens**: app list, app overview (machines with state and region), machine detail, scale page (plan of what will change, live progress), volumes, secrets, billing.
- **Key flows**:
  - Launch app from GitHub in the dashboard → config review → deploy.
  - Scale machines: propose new counts → see a **scaling plan** → apply → watch progress in real time, backgrounded.
  - `fly dashboard` opens the web UI for the current app from the terminal.
- **Notable UI patterns**:
  - **Optimistic concurrency made visible**: the scaling UI takes a lease and tells you someone else is already changing this — a direct parallel to Cadelora's lease fencing and 409 conflict state.
  - **Backgroundable long-running operations** with live progress you can leave and come back to.
  - **Plan preview before apply** (what will change, not just what you clicked).
  - Dashboard as a thin layer over the API, not a separate source of truth.
- **Borrow for Cadelora**:
  - The **409 conflict** state should borrow Fly's scaling-lease copy: "Someone else (or another tab) changed this queue 4s ago — here is the current version; reload to continue." Show the version/fence token and who holds it.
  - Long-running operator actions (bulk dead-letter redrive, pause queue, drain worker) → show a plan, run in background, live progress, resumable from the activity feed.
  - "Open in dashboard" deep links from CLI/API output into the same job/queue screen.
- **Avoid / gaps**: minimal dashboard, flat app list with no grouping (a known community complaint), limited native fleet visibility — Cadelora's list/table views should carry more operational signal than Fly's UI does.
- **Sources**:
  - https://fly.io/changelog/dashboard-app-launch-redesign
  - https://fly.io/changelog/dashboard-machine-scaling
  - https://community.fly.io/t/is-it-possible-to-group-apps-on-the-dashboard/25170
  - https://docs.fly.io/flyctl/cmd/fly_dashboard
  - https://kylemclaren.com/posts/machines-ui

---

### 7. Heroku dashboard — https://dashboard.heroku.com / https://devcenter.heroku.com

- **Console summary**: Classic, stable PaaS console. Default view = list of apps and pipelines for your personal account; a **context switcher top-left** switches to a Heroku Team's apps/pipelines. App overview is a control panel: resources (dynos + add-ons), metrics, collaborator activity, deployment activity; a `More` menu top-right for "view recent logs", "open web console". Favourite (star) apps and pipelines to pin them to the top; favourited apps show 24h summary metrics and sparklines on the app list.
- **Navigation & IA**: Account/team switcher (top-left) → app list (favourites first) → app with horizontal tabs (Overview, Resources, Deploy, Activity, Access/Collaborators, Settings, Metrics, More). Pipelines group apps across stages and show production app metrics on the list.
- **Key screens**:
  - **App list**: name, technology, stack, region; status icon (not running, sleeping); sparklines for favourited web apps (errors, p95 response time, throughput).
  - **App overview**: resources, metrics (memory quota/usage, CPU load, events), activity, collaborators; events chart overlays deploy, scaling and restart markers on metrics plots.
  - **Activity**: releases with who/when, rollback to a previous release.
  - **Resources**: scale dynos in place, add/manage add-ons.
- **Key flows**: pick team → star app → open app → scale dynos or roll back release → check metrics with deploy markers.
- **Notable UI patterns**:
  - **Favourites with sparklines** — pinning an app turns the list into a mini status board.
  - **Event markers on metric charts** (deploys, restarts, scaling shown directly on the time series).
  - **Release history as rollback UI** — every release is a row with actor and timestamp and a rollback action.
  - **Context switcher top-left** as the only account/team decision.
  - `More` overflow for secondary actions (logs, console) to keep the top bar clean.
- **Borrow for Cadelora**:
  - **Pinned queues/workers** at the top of `/queues` and `/workers` with sparklines (throughput, backlog, failure rate) — an operator's at-a-glance board.
  - **Overlay events on job/queue charts**: deploys, quota cap hits, redrives, pauses, lease fences as vertical markers.
  - **Attempt/release history as the primary timeline** on `/jobs/:jobId` — each attempt a row with actor (worker), timestamp, outcome, and actions; rollback analogue = retry/redrive.
  - Keep the top bar to one primary action + overflow `More`.
- **Avoid / gaps**: metrics gated to paid dynos; look is dated and table-heavy; "sleeping" state is only an icon on the app list (weak discoverability) — Cadelora should use explicit status pills with text, not icon-only states.
- **Sources**:
  - https://devcenter.heroku.com/articles/heroku-dashboard
  - https://www.heroku.com/blog/heroku-dashboard-tour
  - https://devcenter.heroku.com/articles/metrics
  - https://dev.to/heroku/observability-on-heroku-how-to-monitor-apps-on-a-managed-infrastructure-4i36

---

### 8. Supabase — https://supabase.com/dashboard

- **Console summary**: Multi-product studio (Database/Table Editor, SQL Editor, Auth, Storage, Edge Functions, Realtime, Reports, Logs, Advisors, Settings) behind one persistent left sidebar of product icons. Organization → Project → product. Changelog shows a steady stream of workspace ergonomics: tabs in Table Editor and SQL Editor, resizable main tabs, collapsible main sidebar, inline SQL editor available anywhere, Logs Explorer with inspect panel and "add property to filter" from a log row, custom reports built from SQL blocks, feature previews behind the avatar menu.
- **Navigation & IA**: Org level: projects grid, organization settings, usage, billing, team. Project level: left icon rail with products, project switcher at top showing project name + region, Settings nested at the bottom (Project Settings, Auth, Database, Storage, etc.). Mental model from community docs: "settings live in three places" — org, project, and product.
- **Key screens**:
  - **Project overview**: health indicators, usage metrics, connection/endpoint info.
  - **Organization Usage**: "Usage Summary" with per-metric sections (Compute Hours, Egress, Cached Egress, Disk, Storage Size, MAU, SSO MAU, image transformations), each with a description, docs links ("How billing works", "Usage-billing for Compute"), project selector and time-period selector, hover-for-daily-breakdown; banner explaining "if exceeded you may experience restrictions — you are currently not billed for overages" and "may take up to 1 hour to refresh".
  - **Organization Billing**: Subscription Plan (upgrade/downgrade modals that state costs/implications), Payment Methods, Invoices, Credit balance, **Cost Control → Spend Cap** toggle, Upcoming Invoice estimate.
  - **Logs Explorer**: query builder over logs with schema sidebar, detail inspect panel, filter chips added from values.
  - **SQL Editor / Table Editor**: multi-tab, saved snippets, quickstart templates.
- **Key flows**:
  - Create org (choose plan, optionally set Spend Cap on Pro) → create project (region, plan/compute option) → project overview.
  - Upgrade/downgrade plan → modal explains immediate effect, costs, and credits for unused time.
  - Spend cap on = usage beyond quota is **disallowed** until next cycle (no charge, service restricted); off = pay-as-you-go.
- **Notable UI patterns**:
  - **Usage page as documentation**: every metric has a plain-language definition + "More information" doc links + billing basis. Extremely aligned with Cadelora's never-paywall billing transparency.
  - **Spend Cap as an explicit binary with stated consequences** on both sides, on by default.
  - **Freshness disclaimer** ("may take up to 1 hour to refresh") — honest staleness label. Direct input for Cadelora's *stale* state.
  - Org-based billing with per-project add-ons; project selector + period selector at the top of the usage page.
  - Feature previews toggle under the avatar; collapsible sidebar.
  - Log inspect panel with "add to filter" chips.
- **Borrow for Cadelora**:
  - **Billing page = definitions + consequences**: each meter (worker-minutes, admissions, storage) gets a definition, the price per unit, a "how this is billed" link, and a plain statement of what happens at the cap.
  - **Stale state copy**: "Usage is aggregated hourly — last updated 14:05 UTC (next refresh in 22 min)" with a manual refresh button, rather than silently showing old numbers.
  - **Spend-cap / QuotaGuard toggle with consequences spelled out on both sides**, default-protective; changing it is an audit-logged, confirm-dialog action.
  - **Plan change modals that state proration/credits** — pairs with Cadelora's Stripe proration preview.
  - Log detail panel with "add value as filter" chips (job ID, tenant, worker ID, error class).
  - Credit-balance display on billing (Stripe customer balance).
- **Avoid / gaps**: settings scattered across org/project/product levels is explicitly called out as confusing; the usage page admits inactive/deleted projects' usage can look odd mid-cycle. Cadelora should state clearly how cancelled jobs and deleted queues are accounted for.
- **Sources**:
  - https://supabase.com/dashboard/org/undefined/usage (Usage Summary copy)
  - https://supabase.com/docs/guides/platform/spend-cap
  - https://supabase.com/docs/guides/platform/manage-your-subscription
  - https://supabase.com/docs/guides/platform/billing-on-supabase
  - https://supabase.com/docs/guides/platform/manage-your-usage/compute
  - https://supabase.com/kb/troubleshooting/understanding-the-usage-summary-on-the-dashboard-D7Gnle
  - https://supabase.com/blog/tabs-dashboard-updates
  - https://supabase.com/changelog/34794-dashboard-updates-240225-070425
  - https://grasp.study/modules/3b35d51e-d550-4c7b-a08f-816d47fcd400/lessons/f719efee-6cde-442d-9d7b-42e0755f4a4e

---

### 9. Neon — https://console.neon.tech

- **Console summary**: Light, grey-and-white console (Inter + Geist Mono; black primary buttons; Neon green reserved for status and toggles — opposite of Vercel's dark console). Project rail keeps Overview, Branches, Monitoring, Integrations, Settings above the services. 2025 console-navigation redesign explicitly attacked "which branch am I on?" confusion: persistent branch context in the side panel, clear branch switcher and "create branch" entry points, project structure mirroring developer workflow rather than backend architecture.
- **Navigation & IA**: Org → Projects → Project (rail: Overview, Branches, Monitoring, Integrations, Settings; plus Tables, SQL Editor, Functions, Auth, Storage etc. as services) → **Branch context** persistent in the side panel; branch-level workflows in context panels.
- **Key screens**:
  - **Branches list**: breadcrumb "All projects", title "1 Branch", black "Create branch +" button top-right, full-width search above the table, columns Branch / Storage / Compute / Primary compute / Compute last active / Created by / Expires, grey "Default" pill, green "Active" status, sort arrow, column picker.
  - **Create branch**: parent branch selector; Head / Time / LSN options; option to create an endpoint on the same screen.
  - **Branch overview**: More menu → Set as default / Set as protected (confirmation dialogs).
  - **Monitoring**: per-branch/per-endpoint charts.
- **Key flows**: select project → select branch (persistent context) → work; create branch from a point in time; protect/default a branch; switch branch without losing your place.
- **Notable UI patterns**:
  - **Persistent branch context in the side panel** — the environment/branch is always visible and switchable, not buried in a dropdown in the header.
  - **Empty-ish tables still teach**: table chrome (search, sort, column picker, creator avatar, expiry) is present even with one row, so the page scales without redesign.
  - **Status as restrained colour**: grey "Default", green "Active"; brand colour kept for status and toggles only.
  - **Destructive/consequential actions behind a `More` menu with confirm dialogs** (Set as default, Set as protected).
  - **In-context panels** for branch-level workflows rather than separate pages.
- **Borrow for Cadelora**:
  - **Persistent environment/tenant context in the sidebar** (not just the top bar) so an operator always knows which environment and tenant they're viewing; combine with Render's place header.
  - **Table chrome as a design system primitive**: every data view gets search, sort, column picker, and a primary action top-right, even when near-empty — this gives all 8 states a consistent skeleton.
  - **`More` overflow + confirm dialogs** for consequential actions (set queue as default, protect queue, pause).
  - **Restrained colour**: reserve the brand accent for status and toggles; use neutrals for everything else so red/amber/green status pills stay legible.
  - Creator avatar + relative time + expiry columns → Cadelora "created by / expires / last active" for schedules and API keys.
- **Avoid / gaps**: branch context was historically the biggest confusion point (the designer's own problem statement) — proof that "which scope am I in" is the #1 console failure mode for multi-environment platforms. Cadelora must over-invest here.
- **Sources**:
  - https://www.carlthomasiv.com/work/console-navigation
  - https://www.saasframe.io/examples/neon-branches
  - https://www.saasframe.io/saas/neon
  - https://neon.tech/docs/manage/branches
  - https://semaphore.io/blog/neon-database

---

### 10. PlanetScale — https://app.planetscale.com

- **Console summary**: Database console with a strong **branch → deploy request** safety model. Database-level tabs: Branches, Console (SQL), Insights, Anomalies, Backups, Settings. Production branches disable web-console SQL access by default; schema changes go through a branch and a **deploy request** (a migration pull request) with gated deployments, online schema changes, and revert.
- **Navigation & IA**: Org → Databases → Database (tabs: Branches, Console, Insights, Anomalies, Backups, Settings) → Branch → schema / console. Insights has a branch selector and server selector (primary/replicas) at top-left.
- **Key screens**:
  - **Branches**: production branch badge, schema view per branch, create branch (schema-only, optional data branching from last backup).
  - **Deploy requests**: diff, gated deployment, deploy, revert.
  - **Insights**: time-series graph (latency, queries, rows read, rows written, any metric) with a scrollable timeline that annotates **which deploy request affected the metric**; queries overview table sortable by rows read, time per query, errors; "Anomalies" page flags unusually slow queries; schema recommendations; "Fix with agent" action.
  - **Console**: SQL editor scoped to a selected branch with tabular results, syntax highlighting.
  - **Settings**: toggles like "Allow web console access to production branches" (off by default).
- **Key flows**:
  - Create branch → change schema → open deploy request → review → deploy (or revert).
  - Investigate: Insights → pick branch → scroll graph → find deploy request marker → drill into slow query.
  - Enable production console access explicitly in settings (safety gate).
- **Notable UI patterns**:
  - **Safety by default for production** with an explicit opt-in toggle — read/write access to prod-like scopes is gated and visibly off.
  - **Deploy markers on metrics** correlating performance changes to a specific change request.
  - **Branch/server scope selectors at the top-left of the analytics screen** (not hidden in a global menu).
  - **Recommendations attached to data rows** (action in the same table where the problem appears).
  - Anomalies as a separate, named view rather than only a filter.
- **Borrow for Cadelora**:
  - **Break-glass read-only (RBAC)** is Cadelora's equivalent of "production console access off by default": show a persistent banner ("Read-only break-glass session — expires in 42 min, all access audited") and require an explicit, logged elevation to act.
  - **Redrive as a "deploy request"-style review**: typed-confirm plus a diff-like preview (N jobs, target queue, max attempts, risk notes) before executing; record the request in an activity feed; allow revert/undo where safe.
  - **Change markers on queue metrics**: redrives, quota cap hits, config changes annotated on the chart.
  - **Anomalies** as a first-class screen/filter for dead-letter spikes and failure-rate outliers.
- **Avoid / gaps**: no visual table browser in the classic Console (SQL-only) — Cadelora should always render structured records as tables, not raw JSON blobs. Production console access is a global toggle rather than per-session elevation.
- **Sources**:
  - https://planetscale.com/docs/vitess/monitoring/query-insights
  - https://planetscale.com/docs/vitess/tutorials/planetscale-quick-start-guide
  - https://dbeverywhere.com/blog/planetscale-mysql-gui
  - https://www.youtube.com/watch?v=34q2W8hiRVA (dashboard walkthrough chapters)

---

### 11. MongoDB Atlas — https://cloud.mongodb.com

- **Console summary**: Organization → Project → Cluster hierarchy with a redesigned top "resource navigator" that always shows which resource (org, project, cluster, collection) you're in and lets you switch without backtracking. A centralised **utilities hub** top-right holds Support, Billing, Organization & Project Access, Alerts, User Settings, and the product menu (University, Docs, Community, Support). Org-level sidebar is grouped into three categories: identity & access, billing, security.
- **Navigation & IA**: Org sidebar (Identity & Access / Billing / Security), project sidebar (clusters, database, search, data services), resource navigator top bar, utilities hub top-right, Alerts bell.
- **Key screens**:
  - **Organization Billing**: costs at org or project level, hourly/daily tabulation, current monthly cost, billing alerts (bill exceeded USD limit, card expiring), payment methods, invoices.
  - **Alerts**: org alerts and project alerts; configurable conditions and notification channels; alert bell top-right.
  - **Access Manager**: org/project roles (Organization Owner, Organization Billing Admin, Project Owner, Project Alerts Manager, etc.) with explicit "Required Access" notes on each settings page.
- **Key flows**: switch org/project/cluster via navigator; set a billing alert; grant role; review activity feed at org level.
- **Notable UI patterns**:
  - **Resource navigator as always-visible context** plus one-click switching between deep resources (e.g. search indexes across collections) without going "home".
  - **Utilities hub**: billing, access, alerts, support in one consistent top-right place — not scattered in the sidebar.
  - **Role names are self-describing** ("Organization Billing Viewer", "Project Alerts Manager") and docs state which role is required for each action.
  - Billing alerts as quota guardrails (threshold notifications).
  - Org sidebar grouped into 3 named categories instead of a flat list.
- **Borrow for Cadelora**:
  - **Utilities hub top-right**: Billing, Access, Alerts, Support, Account — always in the same place on every page, which also helps the never-paywall rule (billing transparency is always one click away).
  - **Grouped sidebar categories** for Cadelora: *Operate* (Jobs, Attempts, Dead letters, Workers), *Automate* (Queues, Schedules, Batches), *Observe* (Artifacts, Activity), *Govern* (Billing, Members, Audit, SSO, Privacy).
  - **Alerts as a first-class surface** with threshold config (dead-letter count, quota utilisation, worker offline) and channels.
  - **Required-access hints on every settings panel** ("You need Queue Admin to change this").
- **Avoid / gaps**: org/project two-tier model with per-project roles is powerful but heavy; a Cadelora workspace can own projects and keep roles workspace-level plus optional project scoping. Alert setup is spread across org and project pages.
- **Sources**:
  - https://www.mongodb.com/blog/post/introducing-new-navigation-for-mongodb-atlas-cloud-manager
  - https://www.mongodb.com/company/blog/product-release-announcements/introducing-new-navigation-for-mongodb-atlas-cloud-manager
  - https://dochub.mongodb.org/docs/atlas/billing
  - https://www.mongodb.com/docs/atlas/configure-alerts

---

### 12. Upstash — https://console.upstash.com

- **Console summary**: Product-tabbed console (Redis / Vector / QStash / Workflow / Search; Kafka historically) where each resource (a Redis database, a QStash app) has its own detail page with tabs: Details, Usage, CLI/Data Browser, Backups, Quickstarts, Logs.
- **Navigation & IA**: Top-level product tabs (Redis, QStash, …) → resource list → resource detail tabs. QStash: region picker, token in Quickstart, **Logs tab** shows message status. Redis: Details (region, endpoint, password, port, TLS), Usage (requests, bandwidth, daily requests, total cost), CLI, Data Browser, Backup, Quickstarts (framework snippets).
- **Key screens**: database list, database detail (Details / Usage / CLI / Data Browser / Backups / Quickstarts), QStash message logs, usage charts.
- **Key flows**: create database (name, region, TLS, eviction) → copy REST URL + token → run a command in the in-browser CLI → check Usage; QStash publish → check Logs for status.
- **Notable UI patterns**:
  - **Credentials front-and-centre** on the detail page with copy buttons.
  - **Quickstarts as a tab** inside the resource, per framework.
  - **In-browser CLI** next to the Data Browser for power users.
  - Usage shows "total cost" alongside request counts directly in the resource's Usage tab.
- **Borrow for Cadelora**:
  - **Resource-scoped Usage tab**: a queue's detail page should have its own Usage tab (worker-minutes, admissions, failures, cost attribution) not just the global `/billing` page.
  - **Quickstart tab** with copy-paste snippets for enqueuing a first job via SDK/curl/CLI, tailored to the selected queue — great for the empty state of `/jobs`.
  - Copyable IDs/tokens everywhere (job ID, queue ID, API key) with one-click copy and keyboard-accessible buttons.
- **Avoid / gaps**: product-tab IA splits related resources; usage numbers lack projection/forecast; thin public material on RBAC/audit (not verified here).
- **Sources**:
  - https://dev.to/maful/getting-started-upstash-redis-with-rails-13ah
  - https://freetier.wiki/services/upstash
  - https://upstash.com/blog/next-chatapp-with-kafka

---

### 13. Convex — https://dashboard.convex.dev

- **Console summary**: Deployment-scoped dashboard for a backend-as-a-service. Sidebar groups into *Explore* (Health, Data, Schema, Functions, Files, Schedules, Logs) and *Configure* (History, Settings). A **persistent function-runner button (`fn`)** sits bottom-right of every deployment page with shortcut `Ctrl + \``; History (audit logs) shows a muted item with tooltip "Deployment history is only available on the Pro plan."
- **Navigation & IA**: Team → Project → Deployment (dev/prod) → Explore pages + Configure pages. Embedded-dashboard mode can hide pages via a `visiblePages` list (useful for embedding).
- **Key screens**:
  - **Data**: table list on the left, spreadsheet-like grid with filters, column reorder by drag, inline cell edit (double-click or Enter), right-click context menu (copy value, filter by value, delete), "Add Documents" side panel with JS-syntax editor, custom query runner.
  - **Functions**: function list left, "Run Function" with argument form, live-updating query results, metrics charts per function (invocations, errors, cache hit rate, execution time p50/p90/p95/p99).
  - **Logs**: real-time log stream showing time, request ID, outcome (success/failure), function name, output/console lines/exception, duration; filters for text, function include/exclude, status, severity; **clicking a log filters to the same Request ID**; deployment/config-change events appear inline in the log stream.
  - **History**: audit log of deployment/config changes (Pro).
- **Key flows**: pick table → filter/edit inline; run function with args → see logs + return value; click a log line → see every log for that request; find a failing request by pasting request ID from an error into log search.
- **Notable UI patterns**:
  - **Request-ID grouping**: one click on a log entry pivots to the full trace of that invocation — exactly the mental model for a job attempt.
  - **Config-change events interleaved with runtime logs** in one stream.
  - **Side panels for create/edit** rather than navigating away from the table.
  - **Keyboard-first grid** (arrows, Enter, Ctrl+C, right-click).
  - **Persistent global tool button** (function runner) on every page.
  - **Muted, disabled nav items with tooltips explaining the plan gate** instead of hiding the feature.
- **Borrow for Cadelora**:
  - **Job/attempt log viewer grouped by attempt ID**: click any log line → pivot to all logs for that attempt/fence token; "paste a job or attempt ID to jump" search box. Deployment/config events (queue pause, quota cap, redrive) inline in the stream.
  - **Bottom-right persistent action** for operators (e.g. "Run ad-hoc job" or "Open command palette") with a keyboard shortcut.
  - **Side-panel create/edit** for schedules and batch submissions, keeping the list in view.
  - **Locked feature treatment**: show why something is unavailable (role, plan, quota) in a tooltip next to a muted item, but never hide billing/cancel/export/GDPR items.
- **Avoid / gaps**: Data page editing is powerful but risky for a jobs console — Cadelora should keep job records read-only and only allow safe actions (cancel, retry, redrive). Plan-gated History is an anti-pattern for Cadelora's never-paywall rule.
- **Sources**:
  - https://docs.convex.dev/dashboard/deployments/logs
  - https://docs.convex.dev/dashboard/deployments/data
  - https://docs.convex.dev/dashboard/deployments/functions
  - https://docs.convex.dev/platform-apis/embedded-dashboard
  - https://github.com/convex/convex-backend/blob/main/npm-packages/dashboard-common/src/layouts/DeploymentDashboardLayout.tsx
  - https://stack.convex.dev/5-dashboard-tricks

---

### 14. Turso — https://app.turso.tech

- **Console summary**: Rewritten web dashboard with a strong **database switcher** (organizations → groups → databases), redesigned billing section, and clearer database management (schema databases shown with a distinct icon, per-database settings like block reads/writes, ATTACH permissions, max file size).
- **Navigation & IA**: Organization switcher → group → database switcher; database detail with settings/tokens/replicas; billing section at org level.
- **Key screens**:
  - **Database list/overview**: distinguishes schema databases (parent of multi-DB schema) from regular databases via icon.
  - **Billing management**: plan details, current billing cycle, **enable overages** toggle, change plan, add/remove/default payment method, all in-dashboard.
  - **Tokens**: create token with ATTACH permissions and per-database scope.
- **Key flows**: switch org → group → database quickly; manage plan/payment in-app; create scoped token.
- **Notable UI patterns**:
  - **Three-level switcher** (org → group → database) designed after users said "switching between databases could be better".
  - **In-app billing** treated as a first-class redesign item ("manage your plan, payment methods, and update your billing information" without leaving the dashboard).
  - **Overages as an explicit opt-in toggle** in the billing screen.
  - **Iconography that encodes resource type** in lists (schema DB vs regular DB).
  - Roadmap transparency in the launch post (light mode, analytics, anomalies listed as not-yet-done).
- **Borrow for Cadelora**:
  - **Resource-type iconography** in `/jobs` and `/queues`: one-shot job vs scheduled vs batch child; system queue vs user queue.
  - **Overages opt-in** wording for Cadelora's QuotaGuard "allow overage" mode, placed next to the cap, with the consequence sentence beside it.
  - **Billing in-app, self-serve**: plan, cycle, payment method, invoices, overage toggle, and portal link all on `/billing` — no redirect-only billing.
- **Avoid / gaps**: light mode arrived late; analytics/AI insights were still roadmap. Start Cadelora with both themes and core analytics.
- **Sources**:
  - https://turso.tech/blog/we-built-a-brand-new-turso-web-app

---

### 15. Appwrite — https://cloud.appwrite.io

- **Console summary**: Multi-product console with organization → project → service workspace. Project sidebar groups services by user work: **Connect** (agents, applications, API keys, playground), **Build** (Auth, Databases, Storage, Functions, Sandboxes, Messaging, Videos), **Deploy** (Sites), **Observe** (Analytics, activity, usage, Monitors), **Protect** (Firewall, Reviews). Global header holds scope selector, create, search, support, feedback, account, theme/language, notifications. Command Center (`⌘K`) for keyboard navigation.
- **Navigation & IA**: Org overview (project search, paging, grid/list toggle, pinned projects, access scope, activity, members, billing, compliance, domains) → project workspace (grouped sidebar above) → service pages with tabs (e.g. database: tables, backups, export-import, security, settings, visualizer, monitor, browser). Collapsible desktop nav + mobile nav.
- **Key screens**:
  - **Project overview (new)**: usage charts; **"Your resources" grid** of up to six service cards (Databases, Sites, Functions, Storage, Auth, Messaging), each listing its 3 latest items with status + relative time, count, quick-create `+`, "View all" footer; empty services show a get-started card with quickstarts that open the create flow one step in; failed lists show a retry inside the card; cards respect RBAC. Below, **Connect** cards: Apps and API keys side by side with equal row heights.
  - **TablesDB UI**: inline cell edit, drag-to-reorder columns, spreadsheet keyboard nav (arrows, copy/paste, undo/redo), bulk row selection, single responsive view.
  - **Analytics dashboard**: metric tabs (Unique visitors, Visits, Pageviews, Events, Users, Views per visit, Bounce rate, Visit duration, Engagement time) with total + change vs previous period; **Notes** on the chart so "a change in traffic has its reason next to it"; hover chart → Add note.
  - **Organization billing**: active plan, payment state, current-cycle usage, credits, costs by project and resource; plan changes use payment confirmation, **downgrade impact checks**, cleanup, and a fresh billing read before the page updates.
- **Key flows**: sign in (MFA, magic URL, org SSO) → org overview → project → service; create resource from overview card quickstart; plan change with downgrade-impact check; add a chart note after a release.
- **Notable UI patterns**:
  - **Overview cards that teach**: each service card either lists recent items or becomes a get-started card with a one-step-in quickstart; failure = in-card retry, distinct from empty; RBAC hides/disables create.
  - **Loading / refresh / unavailable / add-on / error states kept distinct** on usage charts (per source docs).
  - **Chart annotations ("Notes")** visible to everyone in the project.
  - **Side-by-side equal-height list cards** (Apps + API keys) so rows align.
  - **Grouped sidebar by verb** (Connect / Build / Deploy / Observe / Protect).
  - **Downgrade-impact check** before confirming a plan change.
- **Borrow for Cadelora**:
  - **Grouped sidebar by verb** — adopt *Operate / Automate / Observe / Govern* (see Atlas) or Appwrite's verb grouping; it scales better than a flat list of 15 items.
  - **Overview "Your resources" grid** for a Cadelora home: Queues, Workers, Schedules, Batches, Dead letters, Artifacts — each with 3 latest items, count, quick-create, and a get-started card when empty; in-card retry on error; RBAC-aware.
  - **Distinct chart states** (loading, refreshing, stale/unavailable, quota-limited, error) — maps 1:1 to Cadelora's 8 states.
  - **Notes on charts** for operators: "Redrive executed by @sre at 14:02" pinned to the backlog chart.
  - **Downgrade-impact check** before plan downgrade: list which queues/features will be limited, require confirm.
- **Avoid / gaps**: historically a read-only database view requiring many clicks per edit (they fixed it); terminology churn (collections → tables) shows the cost of renaming core concepts — Cadelora should fix its vocabulary early (job, attempt, lease/fence, queue, worker, dead letter, batch, schedule, artifact).
- **Sources**:
  - https://github.com/appwrite/appwrite/pull/15333
  - https://www.greptile.com/grepository/appwrite/appwrite/docs/console-authentication-and-project-experience
  - https://www.greptile.com/grepository/appwrite/appwrite/docs/console-application
  - https://appwrite.io/blog/post/announcing-appwrite-databases-new-ui
  - https://appwrite.io/docs/products/analytics/dashboard
  - https://appwrite.io/products/databases

---

### 16. Firebase console — https://console.firebase.google.com

- **Console summary**: Project-centric console where a Firebase project is also a Google Cloud project. Left panel lists Firebase products grouped by top-level categories; project settings at the top of the panel (integrations, access permissions/IAM, billing). A brand-new project's main area shows buttons to register apps (iOS, Android, Web); once products are in use it becomes a dashboard of stats for the products you use. Mobile browsers not fully supported.
- **Navigation & IA**: Project picker → product categories in the left panel → product pages; settings top of panel; top-right notifications bell (Firebase alerts). Many deep tasks hand off to the Google Cloud console.
- **Key screens**:
  - **Usage and billing** (project level): monthly usage vs allocated no-cost quota; click into any product for a daily summary vs quota.
  - **Product usage dashboards**: Auth, Firestore, Realtime Database, Cloud Functions, Storage, Hosting — each with its own Usage tab (date ranges, current billing period / last 30 days / last 24 hours).
  - **Budget alerts / spend caps** (set in Firebase or GCP): alerts-only budgets vs **spend cap budgets** that pause the service for the rest of the month at 100% (only some products).
- **Key flows**: create project → register app → add SDK → product usage; set a budget or spend cap.
- **Notable UI patterns**:
  - **Usage vs quota framing** ("how your usage measures up to the allocated no-cost quota") rather than raw counts.
  - **Alerts bell top-right** with per-product alert preferences.
  - **Spend cap = pause the service at 100% of budget** — a precedent for QuotaGuard's hard cap, and a warning that users need to know which resources are covered and which are not.
  - **Explicit honesty about estimate vs billed usage** (usage dashboards are estimates; billing report takes precedence; lists operations that cause discrepancies).
- **Borrow for Cadelora**:
  - **Usage-vs-quota framing** on every meter: "412 of 1,000 worker-minutes (41%) — resets 1 Jan".
  - **"Estimate vs invoice" disclosure** on `/billing`: state that live meters are estimates and Stripe invoice is authoritative, and list what is excluded (e.g. in-flight attempts settled after close).
  - **QuotaGuard coverage matrix**: show which limits are hard-enforced (admission rejected with 402) vs alert-only, like Firebase's "spend caps only apply to these products".
- **Avoid / gaps**: product sprawl and split between Firebase and GCP consoles; deep links land in a different console; heavy, dated UI; mobile unsupported. Cadelora: keep every Cadelora concern in one console, one URL space.
- **Sources**:
  - https://firebase.google.com/docs/projects/learn-more
  - https://firebase.google.com/docs/projects/billing/avoid-surprise-bills
  - https://firebase.google.com/docs/database/usage/monitor-usage
  - https://firebase.google.com/support/faq

---

### 17. AWS Amplify — https://console.aws.amazon.com/amplify

- **Console summary**: AWS-console-hosted app console. "All apps" page → app home with tabs (Hosting environments / Branch settings, Backend environments, deploy history). New Gen 3 Amplify: "Create and Deploy" creates the app and deploys it immediately; app has production and preview environments by default, plus custom pre-production environments; each environment has its own resources, env vars/secrets, domains, deployment history, backend data.
- **Navigation & IA**: AWS console chrome (region selector, account menu) wraps Amplify; All apps → app → environments/branches → build details; breadcrumbs one level up to environment lists.
- **Key screens**: All apps; app home with branch/environment list and status; build details page with "Redeploy this version"; branch settings; environment variables/secrets; backend/data/auth/storage/functions tabs in the unified console.
- **Key flows**: New app → Host web app → pick Git provider → pick repo + branch → build settings (framework auto-detected) → Save and deploy → live URL; redeploy a previous version; connect a branch to a backend environment.
- **Notable UI patterns**:
  - **Environment = branch = URL**, with immutable deployments each getting a unique URL.
  - **Redeploy this version** as the rollback primitive.
  - **One-click create-and-deploy** for the first app (no separate deploy step).
  - **Hand-off links** to underlying AWS consoles ("access deployed resources directly in other AWS service consoles").
- **Borrow for Cadelora**:
  - **Redeploy/retry a previous version** → "Replay this job with the same payload" on a failed attempt, and "Re-run batch" on a completed batch.
  - **Immutable attempt/deployment snapshots with their own URL** (`/jobs/:jobId/attempts/:n`) that can be linked in audit logs and Slack.
  - **Environment-aware create flow**: creating a schedule or queue always shows which environment/tenant it lands in before confirm.
- **Avoid / gaps**: embedded in a heavy AWS console with region/account chrome and occasional hand-offs to other consoles; dated tables. Cadelora should keep its own chrome consistent and never bounce users to a different console for core work.
- **Sources**:
  - https://docs.aws.amazon.com/amplify/latest/userguide/deploy-your-app-app.html
  - https://docs.aws.amazon.com/amplify/latest/userguide/multi-environments.html
  - https://docs.aws.amazon.com/amplify/latest/userguide/build-backend-Gen1.html
  - https://docs.amplify.aws/react/how-amplify-works/concepts

---

### 18. SST Console — https://console.sst.dev / https://sst.dev/docs/console

- **Console summary**: Lightweight hosted console for SST apps on AWS. Sign in with GitHub/email → create a **workspace** → connect an AWS account (CloudFormation stack, read/write role) → apps are auto-discovered. IA: **App → Stage → (Resources, Logs, Issues, Updates)** plus Settings → Autodeploy (branch and PR environments), Secrets, team members.
- **Navigation & IA**: Workspace switcher → apps list → app → stages (production, personal dev stages, PR stages) → stage tabs: Resources, Logs, Issues, Updates, Secrets. Settings → Autodeploy → repo → environments (branch env, PR env).
- **Key screens**:
  - **Resources**: every resource in the app, relations between them, outputs/props; resource detail.
  - **Logs**: recent / live / time-interval modes; search string; **log streams** — from interleaved results jump to a single stream for one invocation/request; **local logs** from `sst dev` shown alongside deployed logs.
  - **Issues**: real-time error detection for Node.js Lambdas and containers, source maps automatic, stack trace + function context + related logs + timestamp; Slack/email alerts.
  - **Updates**: every update to the app, which resources were added/removed/modified, with **permalinks** to a specific update.
- **Key flows**: signup → workspace → connect AWS → app auto-appears → open stage → inspect logs/issues/resources; connect GitHub → create branch/PR environments → push to deploy.
- **Notable UI patterns**:
  - **Update permalinks** — every change has a stable URL to share ("look at update X").
  - **Log-stream pivot** from interleaved logs to one invocation.
  - **Local + deployed logs unified** in one viewer.
  - **Free-tier boundary with a soft landing**: over the free resource count you lose *production* stages until billing details are added but keep **personal stages** accessible — restrictions are scoped, not a full lockout.
  - **Light and dark screenshots maintained side-by-side in docs** (both themes are first-class).
- **Borrow for Cadelora**:
  - **Permalinks for every state change**: each attempt, redrive, cancel, pause, and config change gets a shareable URL that opens the exact record in the audit log/timeline.
  - **Attempt-scoped log stream pivot** (same as Convex request-ID idea, reinforced).
  - **Scoped restriction on quota hard cap (402)**: when the cap is hit, block *new admissions* and say exactly what still works (read, cancel, export, billing, audit, erasure, dead-letter inspection) — never a full lockout.
  - **"Updates" tab** on `/jobs/:jobId` or `/queues/:id`: every change to the queue config with who/when and what changed.
- **Avoid / gaps**: AWS-only, personal-stage detection depends on local `sst dev`; free-tier gating of production access is a reminder of what not to do for core operator functions.
- **Sources**:
  - https://sst.dev/docs/console
  - https://sst.dev/blog/new-console-logs-ui
  - https://sst.dev/blog/new-sst-console
  - https://sst.dev/blog/sst-v3
  - https://guide.sst.dev/chapters/setting-up-the-sst-console.html

---

### 19. Pulumi Cloud — https://app.pulumi.com

- **Console summary**: 2026 refresh: new colours, consistent inputs/selects/buttons, **collapsible sidebar with condensed hierarchical navigation**, new tabular layouts, new resource graph. Left nav regrouped (Sep 2025) into four categories: **Platform** (IDP services, components, templates), **Management** (accounts, policies, deployments, approvals, **audit logs**), **Settings** (billing & usage, access management, integrations); Stacks, Environments, Resources top-level. Dashboard leads with a prompt for the AI assistant (Neo), then a **setup checklist**, then key numbers with trend lines, stack activity, and new members.
- **Navigation & IA**: Org → (Platform / Management / Settings groups) → Stacks / Resources / Deployments / Policy Findings / Audit Logs; personal account under avatar top-right; Copilot sparkle bottom-right.
- **Key screens**:
  - **Stacks page**: grouping by repository, project and tags simultaneously (up to 3 levels), sorting by last update/group name, **shareable URL query params**, remembers last grouping/sorting, virtualised loading, "Classic View" shortcut.
  - **Resources page**: facets folded into the table itself — sortable, filterable columns, drag-to-group, column chooser/resize, copy cell, CSV export, **pinned views** saved in the sidebar and encoded in the URL, AI Assist translating natural language into query syntax, "Go to definition" link to source code.
  - **Billing & usage**: credits used lead the page, broken down by product; day-by-day usage history chart; a single control switches the billing dimension; guidance on getting more from the plan beside the totals; editions, payment method and history below.
  - **Stack update pages**: resources and outputs as they were **at that update**, going back to the first update; list of resources created/modified/deleted per update.
- **Key flows**: sign in → dashboard (prompt → setup checklist → numbers → activity) → Stacks → update page → resource history; save a resource view as a pinned sidebar view.
- **Notable UI patterns**:
  - **Onboarding checklist on the dashboard** as a retention/conversion surface.
  - **Shareable, bookmarkable table state** via URL params; pinned views in the sidebar.
  - **Point-in-time history**: every update shows the full resource set and outputs at that moment, not just current state.
  - **Billing page order matches how people look**: credits → usage by product → history chart → dimension switch → plan guidance → payment method → invoices.
  - **Facets folded into table columns** (they removed a distracting left facet column).
- **Borrow for Cadelora**:
  - **Point-in-time job/queue snapshot**: on a job timeline, clicking an attempt shows the queue config, quota state, and tenant fairness weights *as they were at that attempt* — invaluable for "why did this retry?" forensics.
  - **Pinned views in the sidebar + URL-encoded table state** for `/jobs`, `/dead-letters`, `/attempts` (e.g. "Failed, last 1h, tenant=acme" as a pinned view with a shareable link).
  - **Billing page ordering**: quota/credits → usage by queue/tenant → history chart → dimension switch (minutes / cost / jobs) → plan guidance → payment method → invoices.
  - **Setup checklist** on first login: create queue → enqueue a job → start a worker → set quota cap → configure alert/SSO.
- **Avoid / gaps**: AI prompt as the first thing on the dashboard can overshadow the actual state for SRE users; keep an "operator mode" default for platform-operator roles. Deep nav still long despite grouping.
- **Sources**:
  - https://www.pulumi.com/releases/changelog/2026-05-13-pulumi-cloud-console-refresh
  - https://www.pulumi.com/blog/cloud-left-nav
  - https://www.pulumi.com/blog/new-stacks-page-launch
  - https://www.pulumi.com/blog/insights-resources-v2
  - https://www.pulumi.com/blog/pulumi-insights-2
  - https://www.pulumi.com/blog/update-page-improvements
  - https://www.beneficialmedia.com/work/pulumi-ui-refresh
  - https://www.pulumi.com/docs/pulumi-cloud/get-started/onboarding-guide

---

### 20. Terraform Cloud / HCP Terraform — https://app.terraform.io

- **Console summary**: Organization → Project → Workspace model. Each workspace owns configuration, variables, state versions, **runs**, and settings; projects group workspaces and scope access. Workspace tabs: Runs, States, Variables, Settings. Runs list shows current/pending/historical runs with trigger source (CLI, UI, VCS, API) and final status.
- **Navigation & IA**: Org → Projects → Workspaces → Workspace tabs; workspace search/filter; workspace tags; "lock workspace" to prevent new runs.
- **Key screens**:
  - **Workspace overview**: what the stack owns + last known state; **+ New run** button.
  - **Runs list**: one row per run — trigger source, who/what started it, statuses like Planned, Applied, Errored, Pending (queued behind the current run in a per-workspace queue).
  - **Run detail**: phases (plan → policy checks → apply), plan output, comments, **Confirm & Apply** / **Discard Plan** at the bottom of the run page; "View Plan" for detail.
  - **States**: state file versions, view/download any version.
- **Key flows**: push/trigger → run queued (Pending) → plan completes → human confirms or discards → apply → history row; lock workspace while investigating.
- **Notable UI patterns**:
  - **Serial queue per workspace with visible Pending state** — only one apply at a time, others wait; status labels mirror the engine's real state machine.
  - **Human-in-the-loop gate at the bottom of the run page** (Confirm & Apply / Discard Plan) with comments.
  - **Trigger source badge** on every run (who/what: UI, CLI, API, VCS).
  - **Lock** as an explicit first-class action.
  - State/run history versioned and downloadable.
- **Borrow for Cadelora**:
  - **Attempt state labels mirror the engine's state machine exactly** (queued, leased, running, fencing, succeeded, failed, dead-lettered, cancelled) with no invented synonyms; show trigger source on every job/attempt (API, schedule, batch, retry, manual).
  - **Confirm gate for consequential batch operations** (redrive N dead letters) placed at the end of a review page, with an optional comment that lands in the audit log.
  - **Queue lock / pause** with a banner and reason, like workspace lock.
  - **"Pending because…"** explanations: a job waiting on concurrency or quota should say which limit it is waiting on.
- **Avoid / gaps**: run detail is dense and log-heavy; run list lacks rich filtering in older versions. Cadelora can do better with filters and facets.
- **Sources**:
  - https://developer.hashicorp.com/terraform/cloud-docs/workspaces/run/manage
  - https://developer.hashicorp.com/terraform/cloud-docs/workspaces/run/ui
  - https://www.golinuxcloud.com/hcp-terraform-workspaces-projects
  - https://www.firefly.ai/academy/terraform-cloud

---

### 21. Doppler — https://dashboard.doppler.com

- **Console summary**: Secrets console organised **Project → Config (environment) → Secrets**. Each secret row has hover actions (Generate, reveal, copy, `...` → Secret History, which slides out an access-log pane). The dashboard tracks all secret operations in a **git-log-style** view and visually highlights configuration drift between environments. **Compare** view lines up any number of configs across projects, groups secrets that share the same value, lets you pick one config as reference, and can start a **change request** directly from Compare with the selected secrets preloaded.
- **Navigation & IA**: Workspace → Projects → Configs (dev/staging/prod, branch configs, personal configs) → Secrets / Access / Change Requests / Integrations; **global search bar** finds which projects and configs contain a given secret (expand project to see configs); Activity/audit at workspace level; Settings.
- **Key screens**:
  - **Secrets table**: per-config secret list with value visibility modes, value type validation (JSON, string, etc.), inline generation, version history slide-over, access log.
  - **Compare**: multi-config matrix, grouping by equal value, reference config, drift highlighting, "create change request from selection".
  - **Change requests**: propose secret changes, approval workflow, apply.
  - **Audit log / activity**: who accessed or changed which secret, when; rollback from the audit log; git-log-style activity feed.
- **Key flows**: find a secret across projects via global search → open config → view history slide-over → roll back; compare dev vs prod → spot drift → open change request.
- **Notable UI patterns**:
  - **Git-log-style activity feed** for config changes with rollback from the log.
  - **Slide-over history/access pane** from a row's `...` menu — keeps list context.
  - **Drift made visible** by grouping equal values and highlighting differences against a reference config.
  - **Change request initiated from the diff view** with selections preloaded (no re-selecting).
  - **Global search that answers "where is X used?"** across projects/configs.
  - Secret visibility modes (masked, restricted, etc.) as a per-row control.
- **Borrow for Cadelora**:
  - **Global search answering "where is this tenant/queue/idempotency key used?"** across jobs, schedules, batches, workers.
  - **Drift comparison view for environments**: compare quota config / queue settings across staging vs production, group equal values, highlight differences against a reference environment — "Promote config" as a change request.
  - **Slide-over for attempt/version history** from a row's `...` menu, with an inline access/audit list.
  - **Activity feed as git-log**: each config change as a line with actor, time, old→new, and a rollback action where safe.
  - **Change-request flow for risky config edits** (quota caps, fairness weights) with a diff and approval.
- **Avoid / gaps**: secrets management is a narrow domain; the compare view is one of the best ideas to port. Free plan limits activity history to 3 days — Cadelora should keep a baseline audit window for everyone.
- **Sources**:
  - https://doppler.com/blog/compare-secrets-across-environments
  - https://docs.doppler.com/docs/secrets.md
  - https://www.doppler.com/blog/doppler-vs-hashicorp-vault
  - https://doppler.com/guides/managing-secrets-at-scale/managing-secrets
  - https://oneuptime.com/blog/post/2026-03-02-how-to-set-up-doppler-for-secret-management-on-ubuntu/view

---

### 22. Clerk dashboard — https://dashboard.clerk.com

- **Console summary**: Workspace → Application → Instance (development / production) → pages. **Nov 2026 sidebar reorg** dissolved the growing "Configure" tab: settings now live under the feature they control (Users, Organizations, Protect, Features, Billing, Developer). Application switcher at the top of the sidebar; workspace/invitations/account menu at the bottom; **instance switcher top-right**. Command menu via `⌘K` / `Ctrl+K`. Dashboard URLs unchanged so bookmarks keep working. "Back" shows all top-level items without leaving the page.
- **Navigation & IA**: Workspace-level: Applications, Create application, Team (invite/manage workspace members). Application-level (`/~/…` resolves to last-active app+instance): Overview (Users/Organizations/Waitlist views), Users (+ Waitlist), Organizations, Billing, Sessions, JWT templates, Features, Protect, Developer (domains, API keys, etc.), Settings. Entity pages use tabs via query param (`?user_tab=profile|settings|organizations|subscriptions|payments`, `?org_tab=…`).
- **Key screens**:
  - **Overview analytics**: Users/Organizations toggle top-right (preference persisted), date range presets or custom, daily/weekly/monthly interval, "Show incomplete period" to include a projection for the in-progress period; reports for sign-ups, sign-ins, active users, retention; methodology table explains how each metric is counted.
  - **Users list/detail**: search, create user, user profile tabs, Devices → Revoke device / Revoke all devices.
  - **Logs**: three log types (Application Logs, etc.); Application Logs filter by event type (wildcards `sign_in.*`), user ID, identifier, actor, subject, IP, trace ID, device, session ID, group, status, date range.
  - **Team/RBAC**: workspace roles Owner, Admin, Developer, Support, Viewer; permissions matrix per resource (Read / Create / Manage / Delete) plus feature permissions like Impersonate.
- **Key flows**: switch workspace/app/instance → page; change a setting where the feature lives; invite teammate and pick role; revoke a user's sessions; inspect logs by event type/user/trace.
- **Notable UI patterns**:
  - **Settings co-located with the feature they control** (rather than a giant Configure tab).
  - **Three switchers with distinct jobs**: app (sidebar top), workspace/account (sidebar bottom), instance (top-right) — dev vs prod instance is its own control.
  - **Projection toggle on analytics** ("show incomplete period").
  - **Saved preferences** (analytics toggle, interval) persist across sessions.
  - **Metric methodology table** on the analytics page — states exactly how each number is counted.
  - **Query-param tabs on entity pages** so tabs are deep-linkable.
  - **URL stability across IA reorgs**.
  - **Role-permission matrix with feature-level permissions** (e.g. Impersonate, Configuration).
- **Borrow for Cadelora**:
  - **Co-locate settings**: SSO under `/settings/sso` but link it from Members; privacy/erasure next to the data it affects; audit retention under Audit. Avoid one giant Settings tab.
  - **Projection toggle** on usage charts ("include projected end-of-cycle worker-minutes") — pairs naturally with proration preview.
  - **Methodology disclosure** for each metric (what counts as a worker-minute, how retries are counted, when in-flight attempts settle) — transparency.
  - **Deep-linkable tabs via query param** on `/jobs/:jobId?tab=attempts` and `/billing?tab=usage`.
  - **Three-switcher pattern**: workspace (bottom), project (top of sidebar), environment (top-right) — each with one job.
  - **Role matrix** with feature-level permissions (e.g. `redrive:execute`, `break_glass:read`, `billing:manage`, `audit:export`), shown in the invite dialog.
- **Avoid / gaps**: Configure-tab growth is the cautionary tale of feature settings piling up away from features. Three switchers can be confusing if labels are weak — Cadelora should label them "Workspace / Project / Environment" with visible values.
- **Sources**:
  - https://clerk.com/changelog/2026-11-23-dashboard-sidebar
  - https://clerk.com/docs/guides/dashboard/overview
  - https://clerk.com/docs/guides/dashboard/analytics
  - https://clerk.com/docs/guides/dashboard/logs/overview
  - https://clerk.com/docs/guides/dashboard/manage-team-access
  - https://clerk.com/docs/guides/secure/session-options
  - https://dashboard.clerk.com/llms.txt

---

### 23. Retool — https://retool.com / https://docs.retool.com

- **Console summary**: Organization → apps/resources; the product is an app builder rather than an ops console, so the transferable part is its builder chrome. **App builder** areas: preview canvas (with preview URL and controls), left panel with three tabs (**Chat**, **Data**, **Code**), navbar to configure/preview/share/manage the app. Selection mode (`Mod+E`), org-level themes with light/dark preview toggle ("Preview as"), and "apps always have a light and dark mode; published apps follow the user's browser setting."
- **Navigation & IA**: Home → Create (App, etc.) → builder; organization-level theming; left panel tabs separate AI chat, data connections, and code.
- **Key screens**: Home (create, starter prompts), app builder (canvas, Chat/Data/Code), theme modal, resource/data configuration.
- **Key flows**: Create → App → prompt or blank → build on canvas → preview → publish; configure model options per prompt (org admin sets defaults).
- **Notable UI patterns**:
  - **Three-pane builder** with AI chat as the primary left tab and deterministic panels (Data, Code) alongside.
  - **Org-level theme definitions** with per-mode preview that does not change the published app.
  - **Prompt box with a "model options" control** next to it (org defaults, user override).
  - **Starter prompts** to explore functionality.
- **Borrow for Cadelora**:
  - **Org-level theme/branding** for self-hosted operators (logo, accent) with light/dark preview — low effort, high perceived fit for self-hosted.
  - **Keyboard shortcut hints surfaced on hover** (`Mod+E` style) — Cadelora should show `⌘K`, `G then J`, etc. in tooltips.
  - If Cadelora adds an AI assistant, put it in a **side panel** with Data/Code-equivalent tabs, not as a takeover of the main canvas.
- **Avoid / gaps**: builder UI is heavy; the console is not the focus. Limited direct relevance to job operations.
- **Sources**:
  - https://docs.retool.com/build/apps/concepts/app-builder
  - https://docs.retool.com/build/apps/quickstart

---

### 24. Appsmith — https://app.appsmith.com / https://docs.appsmith.com

- **Console summary**: Workspaces hold applications; Admin Settings (instance admins only) holds Profile & Organisation, User Management, Instance Settings, Audit Logs, License & Plans. Roles are granular: Organization Administrator, Workspace Administrator, Workspace Developer, App Viewer; custom roles can grant View on Audit Logs without admin.
- **Navigation & IA**: Home (workspaces + applications grid) → app editor; Admin Settings (top-right settings icon) → categories; Workspace settings → Members, Roles, Audit logs.
- **Key screens**:
  - **Audit Logs** (Business edition): event list filtered by Events, Users, Resource ID, Date Range; **click an event to expand full JSON** (event, timestamp, user{id,email,name}, resource{id,type,name}, app, workspace, metadata); Download from top-right.
  - **Roles & permissions**: matrices per role across Groups, Roles, Workspace, Audit Logs; assignees tab; implicit "All users" roles.
- **Key flows**: admin grants custom role with audit-log View → auditor reads filtered audit log → downloads export.
- **Notable UI patterns**:
  - **Expandable audit event row revealing structured JSON** with consistent field names.
  - **Audit filters by event, user, resource ID, date range** — resource ID filter lets you pivot to one app's history (requested as a deeplink with `?resourceId=APP_ID`).
  - **Custom roles built from resource × action permissions**.
  - **Explicit admin/instance boundary** (Admin Settings separate from workspace).
- **Borrow for Cadelora**:
  - **Audit row anatomy** for Cadelora events: `event` (e.g. `dead_letter.redriven`, `quota.cap_hit`, `queue.paused`, `sso.configured`), `timestamp` (ISO + localised), `actor{id,email,name,type:user|api_key|system}`, `resource{type,id,name}`, `workspace`, `environment`, `metadata` (fence token, counts, IP, request ID). Expandable JSON.
  - **Audit filters**: event type, actor, resource ID, date range, outcome (allowed/denied). Denied attempts (403/break-glass) should be logged and filterable too.
  - **Custom role with audit-view-only** for compliance readers.
  - **Deep link to audit filtered by resource** from every job/queue page ("View history for this queue").
- **Avoid / gaps**: audit logs gated to Business edition; only config/admin events logged (not reads) and audit collection can grow huge. Cadelora should log both mutations and sensitive reads (break-glass) and make retention configurable.
- **Sources**:
  - https://docs.appsmith.com/advanced-concepts/audit-logs
  - https://docs.appsmith.com/getting-started/setup/instance-configuration/profile
  - https://docs.appsmith.com/advanced-concepts/granular-access-control/reference/default-roles
  - https://www.appsmith.com/blog/introducing-audit-logs-on-appsmith-business
  - https://github.com/appsmithorg/appsmith/issues/39018

---

### 25. Northflank — https://app.northflank.com / https://northflank.com

- **Console summary**: Team → Project → Environment → resources (services, jobs, addons, workflows). 2026 project-dashboard redesign **around environments**: clearer per-environment view, improved navigation, validation, responsive layouts, cleaner empty states. New projects open with **one-click example deployments** (databases, Docker images, cron jobs, template repos) to get to a healthy deployment in seconds. Real-time web console (no page refreshes; changes appear instantly), bi-directional GitOps, live logs with regex/text search over live-tail and time ranges.
- **Navigation & IA**: Team switcher → projects → **environment selector at top of project dashboard** (All / Default views) → resources; persistent URLs and keyboard shortcuts; search across all resources; project/team/org scopes for CLI sessions. Resource templates have a visual editor (pan/zoom, parallel vs sequential workflow nodes).
- **Key screens**:
  - **Project dashboard (by environment)**: per-environment resources, validation, empty states.
  - **Service/job detail**: live logs (include/exclude regex, text search, live-tail + time period), metrics, shell access button on the container list, secret file permissions, network policies.
  - **Audit logs**: history of changes to infrastructure, deployments, config — who, when, and **from which interface (UI, API, CLI, or Git)**.
  - **Billing**: project billing dashboard.
- **Key flows**: create project → pick one-click starter or blank → deploy → view live logs → open shell (permission-gated `Command Exec`); create cron-scheduled workflow.
- **Notable UI patterns**:
  - **Environment-first project dashboard** (selector at top, All vs single environment).
  - **Starter templates as the empty state** — "successful blueprint for healthy deployment in seconds."
  - **Live logs with regex include/exclude + live-tail toggle + time range**.
  - **Audit log records the interface** (UI / API / CLI / Git) as well as the actor.
  - **Real-time updates without page refresh** across the console.
  - **Permissions named as resource > action > sub-action** (`Services / Jobs > Deployment > Command Exec`).
- **Borrow for Cadelora**:
  - **Environment-first project home** with selector at top; "All environments" view for platform operators, single environment for developers.
  - **Empty-state starter templates**: "Start with a sample queue + worker", "Import a cron schedule", "Replay a sample batch" — one click to a working durable job.
  - **Audit `interface` field**: `ui | api | cli | sdk | schedule | system` alongside actor — important for Cadelora where jobs are created by many surfaces.
  - **Permission strings** like `queues:redrive:execute`, `jobs:cancel:own`, `workers:drain:execute` shown verbatim in the role editor and 403 states.
  - **Log viewer controls**: include/exclude filters, live-tail pause/resume, jump to time.
- **Avoid / gaps**: visual workflow template editor is out of scope for Cadelora; audit and RBAC depth come with a learning curve.
- **Sources**:
  - https://x.com/northflank/status/2080210115982918119
  - https://northflank.com/features/platform
  - https://northflank.com/changelog/new-ui-logs-and-metrics
  - https://northflank.com/changelog/one-click-deployment-and-new-project-starter-ux
  - https://northflank.com/changelog/introducing-exec-and-terminal-via-ui-cli-and-api
  - https://northflank.com/docs/v1/application/getting-started/set-up-environments

---

### 26. Koyeb — https://app.koyeb.com / https://www.koyeb.com

- **Console summary**: Organizations → Apps → Services (Web, Worker, Database) → Instances. Sidebar: org switcher, Services, Domains, Secrets, Volumes, Activity, Team, costs. Overview page shows all resources with health, URL, regions, source, recent activity, and cost at a glance. **Command Palette** `⌘K`/`Ctrl+K`. The home page shows the **service-creation flow as the empty state** when the org has no apps; otherwise the Overview.
- **Navigation & IA**: Sidebar (org switcher + Services / Domains / Secrets / Volumes / Activity / Team / cost) → Overview / Services list with filters → Service (Overview, Deployments, Instances, Logs, Metrics, Settings).
- **Key screens**:
  - **3-step create service**: pick type (Web / Private / Worker / Database) → deployment method (GitHub / Docker) → instance type + regions (map with latency to your location) → **summary page** with estimated cost, optional env vars, autoscaling, health checks → deploy.
  - **Initial deployment page**: key service info, deployment stage (Building / Deploying / Running), **next steps** for success and tips for failure.
  - **Service list**: search (debounced), type filter (WEB / WORKER / DATABASE), status filter with automatic expansion (PAUSED includes PAUSING; DELETED includes DELETING); rows adapt via container queries from stacked mobile to 5-column desktop.
  - **Metrics tab**: instance selector; CPU, memory; service-level response time percentiles p50/p90/p99/max, request throughput by status class.
- **Key flows**: sign up → create service wizard with cost estimate → watch staged deployment with next steps → service overview; filter services by type/status.
- **Notable UI patterns**:
  - **Wizard with a summary step that shows estimated cost** before deploy.
  - **Deployment stage tracker** (Building → Deploying → Running) plus "what to do next / if it fails."
  - **Status filters that expand to related transitional states** (paused includes pausing) — avoids "where did my paused worker go?" confusion.
  - **Empty home = creation flow**.
  - **Activity panel** on the overview.
  - **Container-query responsive rows** rather than breakpoint-only tables.
- **Borrow for Cadelora**:
  - **Create-queue / create-schedule wizard with a summary step** showing estimated cost (worker-minutes/month) and fairness settings before confirm.
  - **Status filter grouping** for Cadelora's many job states: "Failed" should include retrying? No — but "In progress" includes queued/leased/running; "Cancelling" includes cancel-requested; "Dead-lettered" distinct. Make the expansion visible ("includes: queued, leased, running").
  - **Empty `/jobs` or `/queues` shows the create flow** with a starter template.
  - **Deployment/attempt stage tracker** with per-stage durations and next steps on failure.
  - **Cost visible at a glance in the sidebar/overview** for operators.
- **Avoid / gaps**: services list lacks bulk actions in older versions; metrics are per-service not cross-service. Cadelora's operator view should aggregate across queues/workers.
- **Sources**:
  - https://www.koyeb.com/blog/new-dashboard-build-run-and-scale-apps-in-minutes-with-a-simple-and-elegant-interface
  - https://www.koyeb.com/docs/run-and-scale/metrics
  - https://www.koyeb.com/docs/reference/services
  - https://deepwiki.com/koyeb/control-panel/5.1-dashboard-and-service-lists

---

## Cross-console patterns

### Navigation & information architecture

- **Scope stack is universal, labels vary**: Workspace/Org → Project/App → Environment/Branch → Resource. Every mature console (Vercel, Cloudflare, Neon, Clerk, Render, Railway, Northflank, Koyeb) puts one switcher at the top of the sidebar, one for the environment/branch near the header or side panel, and breadcrumbs that act as sibling switchers. The #1 documented confusion in every redesign is **"which scope am I in?"** (Neon's branch context, Netlify's team vs site nav, Render's environment header, Cloudflare's account/zone split, Clerk's three switchers).
- **Persistent context in more than one place**: Neon puts branch context in the side panel; Render puts place in a header + breadcrumbs; Cloudflare shows scope in the nav header; MongoDB Atlas has a resource navigator. Best-in-class shows scope *twice* (sidebar + header) and encodes it in the URL.
- **Context-aware rails beat static mega-menus**: Render swaps the left menu to the resource type (Logs, Metrics, Settings for a service); Northflank is environment-first; Convex's deployment pages share a layout with a persistent runner.
- **Grouped sidebars by verb or category**: Pulumi (Platform / Management / Settings), Atlas (Identity & Access / Billing / Security), Appwrite (Connect / Build / Deploy / Observe / Protect). All three moved *away* from flat lists.
- **Utilities hub top-right**: Atlas consolidates Support, Billing, Access, Alerts, Settings, Docs into one place on every page; Clerk puts instance switcher top-right and workspace/account at sidebar bottom. Billing/access/support must be reachable from anywhere (also a never-paywall requirement).
- **Command palette is table stakes** in 2025–26: Vercel universal search + navigation assistant, Cloudflare ⌘K, Clerk command menu, Koyeb command palette, Render global search, Appwrite Command Center. It must index **resources** (job IDs, queues, workers, tenants), not just pages.
- **URL as state**: Pulumi encodes table grouping/sorting/pinned views in URL query params and keeps the URL stable across reorgs (Clerk). Tabs are query params (Clerk `?user_tab=`), enabling deep links from Slack, audit logs and alerts.
- **Context switchers are searchable, not scrollable**: Cloudflare (50k+ zones), Vercel, Render, Northflank all treat search as the primary way to pick a scope.

### Onboarding

- **Checklist on the dashboard**: Pulumi's refreshed dashboard is prompt → setup checklist → numbers with trend lines → activity → new members; Vercel's free dashboard uses empty panels with "Connect Git Repository" as the fill action.
- **Starter templates as empty state**: Northflank's one-click examples (databases, cron jobs, template repos); Railway's "Start with a simple dashboard"; Koyeb's empty home = creation flow; Appwrite's overview cards open quickstarts one step in; Upstash's Quickstarts tab per resource; SST's connect-AWS wizard.
- **Empty states are typed**: Appwrite explicitly separates "failed list → in-card retry" from "empty → get-started card"; Convex mutes plan-gated items with a tooltip instead of hiding them.
- **Wizards end in a summary with cost**: Koyeb's 3-step service creation ends in a configuration summary with estimated cost; Appwrite's plan change shows a downgrade-impact check; Railway's first-week "Estimated Usage".

### Usage, billing & cost controls

- **Usage page anatomy** (Vercel, Supabase, Railway, Pulumi, Appwrite, Firebase): scope tabs → period selector → filter → group-by (project / product / queue / tenant / region) → chart → expandable table rows → CSV export. Pulumi orders the billing page credits → usage by product → history chart → dimension switch → plan guidance → payment method → invoices.
- **Every meter is documented in place**: Supabase's Usage Summary gives each metric a definition, a "how this is billed" link and a billing basis; Clerk publishes a methodology table for each metric; Firebase states that usage dashboards are estimates and the invoice prevails. This is the single strongest pattern for Cadelora's never-paywall billing transparency.
- **Projection is expected**: Railway shows Current and Estimated cost and recommends waiting a week for a reliable estimate; Clerk has "Show incomplete period"; Vercel shows projected cost per line item; Cadelora's proration preview is the same idea for plan changes.
- **Cost-control controls come in two tiers**: soft alert (email, webhook — Railway "custom email alert", Vercel usage notifications) vs hard cap (Vercel spend management can pause projects; Railway usage limit; Supabase Spend Cap disallows usage beyond quota; Firebase spend cap pauses the service at 100%). All of them surface **what is covered and what is not** and what happens at the boundary. QuotaGuard should copy this: alert-only vs hard cap, coverage list, consequence sentence, default-protective.
- **Freshness/staleness is stated**: Supabase "may take up to 1 hour to refresh"; Firebase "estimate vs billed". Cadelora should show "last aggregated at", "next refresh", and a manual refresh.
- **In-app billing is a feature**: Turso rebuilt billing in-app (plan, cycle, overages toggle, payment methods, default card); Supabase does upgrades/downgrades with modals explaining costs/credits; Railway shows plan in the account selector. Stripe Customer Portal can be linked, but plan/usage/invoices/proration must also be visible in Cadelora itself.
- **CLI/API parity**: Railway's `railway usage` mirrors the Usage page (workspace summary, top projects, service breakdown, limits, JSON output); Vercel's `vercel billing usage`; Fly's `fly dashboard`. Operators want the same numbers from the terminal and from alerts.

### Team, roles & RBAC

- **Named personas over raw bitmasks**: Vercel (Owner, Member, Billing, Pro Viewer, Enterprise Viewer, Security), Clerk (Owner, Admin, Developer, Support, Viewer), Atlas (Organization Billing Viewer, Project Alerts Manager), Appsmith (Org Admin, Workspace Admin, Developer, App Viewer).
- **Permission matrices** (Clerk, Appsmith) list resource × action (Read/Create/Manage/Delete) and **feature-level permissions** (Clerk "Impersonate", "Configuration"; Northflank `Services / Jobs > Deployment > Command Exec`). Cadelora should name permissions like `dead_letters:redrive:execute`, `billing:manage`, `audit:export`, `break_glass:read`, `gdpr:erase`.
- **In-context access hints**: Atlas docs state "Required Access" per settings page; Appwrite disables create actions when the role disallows and hides nav the role cannot use; Convex shows muted items with a reason tooltip. For Cadelora's **forbidden** state: explain which role/permission is missing, who can grant it, and offer "Request access" without hiding billing/cancel/export/erasure.
- **Break-glass is a product surface**: PlanetScale's "web console access to production branches" is off by default and toggled explicitly; Cadelora's read-only break-glass session should look like a first-class mode (banner, expiry countdown, read-only lock icons, "elevate" action with reason + audit event).
- **Roles should be describable in "can / cannot" prose** (Vercel) and shown in the invite dialog before the invite is sent.

### Audit logs

- **Every serious console has one, usually gated**: Vercel (Enterprise, export via emailed link, SIEM streaming), Netlify (team/project/identity logs, plan-dependent retention, filters + sort), Clerk (Application Logs with rich filters: event type wildcards, actor, subject, IP, trace ID, session ID, status, date range), Convex (History, Pro), Northflank (audit with interface field), Appsmith (event list + JSON expand + filters by event/user/resource/date; custom audit-viewer role), Appwrite/Atlas activity feeds.
- **Row anatomy converges** (Appsmith): `event`, `timestamp`, `actor{id,email,name,type}`, `resource{id,type,name}`, `scope/workspace/app`, `metadata` (version, IP, request ID, interface). Expandable JSON for details, human-readable summary as the row label.
- **Filters that matter**: event type (with wildcard), actor, resource ID, outcome (allowed/denied), interface (UI/API/CLI/schedule/system), date range, free-text search. Deep link from every resource ("view history for this queue").
- **Export is expected**: CSV download (Appsmith, Netlify), emailed expiring link (Vercel), SIEM streaming to S3/Splunk/Datadog/GCS/HTTP (Vercel). Never-paywall: exports and audit must remain available to every plan and to read-only/break-glass sessions.
- **Rollback from the log** where safe: Doppler rolls back config from the audit log; Heroku rolls back a release from Activity. Cadelora could offer "restore this queue config" from an audit entry.

### Activity & event feeds

- **Git-log-style activity** (Doppler) for config changes with old→new and rollback; **release/revision list** (Heroku Activity, Terraform runs) with actor, trigger source and status; **Updates tab** (SST) with resource diffs and permalinks; **Activity panel** on overviews (Koyeb, Heroku, Vercel team overview).
- **Trigger source is always shown**: Terraform (CLI/UI/VCS/API), Northflank (UI/API/CLI/Git), Vercel deployments (branch/commit/author). Cadelora: API, schedule, batch, retry, redrive, manual, system.
- **Markers on charts** tie events to metrics: Heroku (deploys, scaling, restarts), PlanetScale (deploy requests on query graphs), Appwrite Notes on analytics, Railway monitors on usage blocks.
- **Permalinks for every event** (SST Updates) and **request-ID pivot** (Convex logs, click a line → all logs for that request; paste a request ID into search).

### Settings

- **Co-locate settings with the feature** (Clerk's 2026 reorg) and avoid a single giant Configure tab; group org settings into categories (Atlas: Identity & Access, Billing, Security; Pulumi: Platform, Management, Settings).
- **Danger zones are standard**: Vercel delete-project card in red; Clerk "Danger zone → Transfer ownership" with modal; Railway project settings "Danger – remove services or delete the project". Cadelora needs explicit, typed-confirm danger zones for queue deletion, workspace deletion, and GDPR erasure.
- **SSO setup**: surfaced as a named org setting (Vercel SAML SSO, Appwrite org SSO); Cadelora `/settings/sso` should show connection status, domain verification, enforcement toggle, and a test-login step.
- **Privacy**: no console in this study made GDPR/erasure a first-class nav item; Cadelora's `/settings/privacy` can be a differentiator: data map, retention windows, export button, erasure request with typed confirm and audit trail, sub-processor list.

### State handling (the 8 states)

No single console renders all eight states explicitly, but the building blocks are scattered across the set:

- **Loading**: Vercel skeleton cards; Appwrite distinct chart loading/refresh; Koyeb `<Loading />` on home.
- **Empty**: Appwrite get-started cards; Koyeb empty home = creation flow; Railway "Start with a simple dashboard"; Upstash Quickstarts; Northflank one-click starters.
- **Partial**: Appwrite "failed lists show retry inside the card"; Convex "logs page provides a short history of recent function logs" (not a complete historical view); Vercel per-metric availability; Firebase quota dashboards per product. Pattern: render what loaded, mark the gaps inline with per-section retry, never blank the whole page.
- **Stale**: Supabase "may take up to 1 hour to refresh"; Firebase estimate-vs-invoice; Railway "Estimated Usage" based on limited history. Pattern: timestamp + age + next refresh + manual refresh, and a visual "stale" treatment on the affected values.
- **Unknown (after timeouts)**: no console names this explicitly; nearest precedents are Firebase's estimate-vs-billed disclaimer, Cloudflare's zone-search fallback, Koyeb's error component, and Fly's backgrounded scaling with live progress. Pattern for Cadelora: "We couldn't confirm X within 10s" + what is known + retry + link to status page, never a spinner forever.
- **Error (incl. 402 quota hard cap)**: Appwrite `QueryError`; SST's scoped restriction (lose production stages, keep personal stages); Supabase Spend Cap disallows usage beyond quota while the dashboard stays usable; Vercel spend management pausing projects; Firebase spend cap pausing the service. Pattern: 402 is a *state of the product*, not a crash — show the cap, current usage, what still works (read, cancel, export, billing, audit, erasure), and the two ways forward (raise cap / upgrade).
- **Conflict (409)**: Fly.io's scaling leases ("someone else is already scaling this; progress shown in real time") and Terraform's workspace lock / Pending queue are the clearest precedents. Pattern: name who/what changed it, show the version/fence, offer reload-and-reapply or discard.
- **Forbidden (RBAC / break-glass read-only)**: Appwrite RBAC-aware nav/create; Convex muted items with tooltip; PlanetScale production-console off-by-default; Vercel role "cannot" lists. Pattern: explain missing permission, offer request-access, and in break-glass mode show a persistent read-only banner with expiry.

---

## Concrete recommendations for Cadelora

### 1. Shell & navigation

- **Sidebar (240–256px, collapsible to icon rail, hidden on mobile with bottom nav)** with:
  - Top: **Project switcher** (searchable) and below it the **Environment selector** (or persistent environment/tenant context block, Neon-style) — plus a small "All environments" mode for platform operators.
  - Groups by verb: **Operate** — Jobs, Attempts, Dead letters, Workers; **Automate** — Queues, Schedules, Batches; **Observe** — Artifacts, Activity; **Govern** — Billing, Members, Audit, SSO, Privacy. Keep Status as a footer link.
  - Bottom: workspace switcher + account menu.
- **Header**: breadcrumbs as sibling switchers (`acme-prod / orders / job_01H…`), a **place chip** showing environment (and tenant on job/queue pages), a **quota chip** (worker-minutes used / cap, colour-coded, links to `/billing`), and universal search `⌘K` indexing pages, jobs, attempts, queues, workers, tenants, schedules, batches and audit events.
- **Utilities cluster top-right**: Billing, Alerts/notifications, Docs, Support, Account — always present, even in read-only/break-glass/402 states (never-paywall).
- **Sticky route**: changing environment or project keeps the current page (e.g. `/jobs` → `/jobs` for the new scope) and updates the URL.
- **URL as state**: `?tab=attempts`, `?status=failed&tenant=acme&range=1h`; tabs as query params so alerts, audit rows and Slack unfurls can deep link.

### 2. Design system & visual language

- **Dark and light themes first-class from day one** (SST maintains both in docs; Retool ships both; Neon shows a light console can still feel premium). Use CSS custom properties with semantic tokens: canvas, surface, surface-raised, border, border-strong, text, text-muted, text-dim, accent, success, warning, danger, info.
- **Restrained palette**: neutral surfaces, one accent for links/active states, status colours only on dots/pills/banners (Vercel + Neon). Red quarantined to destructive actions and errors.
- **Status pills with text + icon + colour** (never colour alone, never icon-only like Heroku's sleeping icon) for job/attempt/worker/quota states. Define a closed vocabulary that mirrors the engine: `queued`, `leased`, `running`, `succeeded`, `failed`, `retrying`, `dead-lettered`, `cancelled`, `cancelling`, `paused`, `stale`.
- **Monospace for identifiers and tokens** (job ID, attempt ID, fence token, idempotency key, worker ID, commit-like hashes) with copy buttons everywhere (Upstash).
- **Tables are the primary data view** with chrome present even when nearly empty (Neon): search, sort, filter chips, column picker, density toggle, bulk-select bar, pagination with total count, CSV export. Use container queries for responsive rows (Koyeb).
- **Side panels for create/edit** (Convex) so lists keep context; full pages only for multi-step wizards (Koyeb summary step).
- **Empty states are typed components**: `EmptyState` (icon, one-line explanation, primary action, starter template, docs link), `FilteredEmpty` (clear filters), `PartialState` (per-section retry), `StaleBadge`, `UnknownState`, `ErrorState`, `QuotaCapState`, `ConflictState`, `ForbiddenState`, `BreakGlassBanner`. Build these as first-class components in the design system and use them on every data view.

### 3. Route-by-route notes

- **`/login`, `/signup`**: single-column, product proof on the side (a live-looking job timeline illustration), SSO button first for operator domains, passkey/email options, no marketing clutter after submit. Post-signup lands on the **workspace setup checklist** (create queue → enqueue a sample job → start a worker → set a quota cap → invite teammate → configure SSO/audit export). Show the checklist on the dashboard until complete or dismissed (Pulumi).
- **`/jobs`**: filter bar (status multi-select with grouped states, queue, tenant, job type, time range, text/ID search), saved/pinned views in the sidebar ("Failed last 1h", "My tenant") encoded in the URL (Pulumi), table with job ID, type, queue, tenant, status pill, attempts `n/max`, age/queued-for, duration, created-by source badge. Bulk actions: cancel selected (confirm with count + preview). Empty state: Quickstart tab (curl/SDK snippet) + "Enqueue sample job".
- **`/jobs/:jobId`**: header with job ID (copy), status pill, queue/tenant/environment chips, primary actions (CancelJob with confirm; Replay payload; Copy ID), overflow `More` (Heroku). Live SSE watch indicator: `Live` (green pulsing dot) / `Paused` / `Reconnecting` / `Stale — last event 2m ago` with a manual "Resync" button. Layout: left = **attempt/fence timeline** (vertical list: attempt #, worker, lease acquired/expires, fence token, heartbeat sparkline, outcome, duration; expandable to logs); right = context panel (payload summary with redaction, idempotency key, retry policy, next run, quota state at enqueue). Tabs as query params: `?tab=attempts|logs|artifacts|events|config-snapshot`. Log viewer grouped by attempt, click a line to filter to that attempt/fence; paste attempt ID to jump (Convex/SST). CancelJob → optimistic state `cancelling` with spinner, then `cancelled` + fence token incremented event on the timeline; if 409, show conflict banner.
- **`/attempts`**: flat cross-job table (attempt ID, job, queue, worker, fence, started, duration, outcome, error class). Filters + group-by worker/queue/tenant. Useful for SRE: "which worker has the most lease expiries?" Row click → side panel with attempt detail (no navigation away).
- **`/dead-letters`**: table with failure reason/error class, attempts, first/last failed, queue, tenant, payload preview. **Redrive flow** = review page, not a bare modal: step 1 select jobs (filters: queue, tenant, error class, time), step 2 options (target queue, max attempts, delay, idempotency handling) with a **diff-like summary** ("42 jobs → queue `orders-retry`, attempts reset to 0 of 3, original payloads preserved"), step 3 **typed confirmation** (`redrive 42 jobs`) with optional reason/comment, step 4 background execution with live progress + permalink in activity feed. Record a redrive record with its own ID and allow "undo" (cancel re-enqueued jobs not yet leased) where safe. RBAC: `dead_letters:redrive:execute`; forbidden state explains the missing permission.
- **`/queues`**: cards or table with queue name, type, paused/locked badge, backlog sparkline, oldest-job age, throughput, failure rate, tenant weights summary, quota usage bar, worker count. Pinned queues at top with sparklines (Heroku). Row → queue detail with tabs Overview / Jobs / Attempts / Metrics / Settings / Usage / Audit. Queue detail includes **Updates** (config change history with who/when/diff, SST-style) and a pause/resume with reason. Create queue wizard ends with summary + estimated worker-minutes cost (Koyeb).
- **`/workers`**: fleet table (worker ID, pool, version, status, current job, leases held, heartbeats, last seen, region), grouped by pool; offline/lease-expired highlighted at top. Worker detail: active leases with fence tokens, recent attempts, drain action (backgroundable with progress, Fly-style). Live SSE updates for heartbeat/status; stale/unknown states when the heartbeat feed lags.
- **`/schedules`**: table (name, cron expression + human description in local time, timezone, next N runs preview, target queue, last run outcome, paused toggle, owner). Create/edit in a side panel with a **next-5-runs preview** and validation. Paused state clearly labelled; "Run now" with confirm.
- **`/batches`**: table (batch ID, name, total/completed/failed/pending counts with a progress bar, created by/source, started, duration). Detail: per-item table with virtualised rows and status filter, cancel-batch with confirm showing remaining count, "retry failed items" → redrive-style review. Large batches show partial state (counts loaded, item page loading) and stale badge.
- **`/artifacts`**: table with name, job, attempt, size, content type, created, retention/expiry, checksum; preview side panel for text/JSON; download always available (never-paywall: exports). Erasure/privacy link if artifacts contain personal data.
- **`/billing`**: the most important "trust" screen. Sections in order: (1) **Plan & cycle** (current plan, renewal date, Stripe portal button, upgrade/downgrade); (2) **QuotaGuard** — worker-minute meter with current / projected / cap, unit price, "how this is billed" disclosure, **cap mode** (Alert only vs Hard cap; default-protective) with consequence sentence on both sides, overage toggle if applicable; (3) **Usage breakdown** — chart + table grouped by queue / tenant / job type, dimension switch (minutes / cost / jobs), period selector, CSV export; (4) **Proration preview** for plan changes (Stripe upcoming invoice line items, credit for unused time, what changes immediately vs at renewal); (5) **Payment methods & invoices**; (6) **Credit balance**; (7) "What still works at the cap" list linking to cancel/export/audit/erasure. State staleness explicitly ("usage aggregated hourly; last updated 14:05 UTC").
- **`/settings/audit`**: filter bar (event type with wildcard, actor, resource, outcome allowed/denied, interface, date range, text search); table with expandable JSON rows (Appsmith anatomy); CSV/JSON export; retention notice; SIEM/webhook forwarding config; "view history for this queue/job" deep links; denied attempts (403/break-glass) included.
- **`/settings/sso`**: connection status card (configured / not configured / verified), domain verification, IdP metadata (SAML/OIDC), enforcement toggle with consequence text ("members will be required to sign in via SSO; break-glass local admin remains"), test login, audit of SSO changes. Readable by everyone; editable by Owner only; forbidden state names the required role.
- **`/settings/privacy`**: data map (what Cadelora stores: job payloads, logs, artifacts, audit, usage), retention windows per data type, **export** (workspace data export, always available), **GDPR erasure** (typed confirm, scope selection, async progress, completion record in audit, certificate download), sub-processors list, DPA link. Accessible to authorised roles on every plan; erasure request is logged and cannot be disabled by plan.
- **`/status`**: public, unauthenticated, lightweight page: overall status, component list (API, scheduler, workers, dashboard, Stripe billing sync), active incidents with timeline, 90-day uptime bars per component, SLA summary, subscribe-to-updates (email/webhook/RSS), links to docs. The same component data feeds the in-app status link and the "unknown" state.

### 4. The 8 states — implementation rules for every data view

| State | Trigger | UI rule |
|---|---|---|
| Loading | First fetch | Skeleton matching final layout (table rows, chart shape), not a full-page spinner. Keep chrome (filters, header) interactive where possible. |
| Empty | 200, zero records, no filters | `EmptyState` with one primary action + starter/quickstart + docs link. Different copy for "no jobs yet" vs "queue has never received a job". |
| Partial | Some sections/rows failed or truncated | Render what loaded; each failed section shows its own inline error + Retry (Appwrite card pattern); banner "Some data couldn't be loaded" with count. |
| Stale | Data older than freshness threshold / SSE disconnected | Amber `Stale` badge on affected values + "last updated X ago" + next refresh + Resync button; charts get a subtle hatch or muted style; never silently show old numbers. |
| Unknown | Request timed out, no definitive answer | Neutral (not red) state: "We couldn't confirm the status of this job within 10s." Show last known state with timestamp, Retry, and status-page link. Distinct from error and from stale. |
| Error | 5xx / network failure | `ErrorState` with what failed, request ID, Retry, docs/support link; keep safe actions (export, cancel, audit) reachable. |
| Quota hard cap (402) | QuotaGuard hard cap reached | Dedicated `QuotaCapState` (not a toast): "New job admissions are paused — worker-minute cap reached (1,000 / 1,000)." Shows current usage, reset time, what still works (read, cancel, export, billing, audit, erasure, dead-letter inspection), and actions: raise cap (billing permission) / upgrade / talk to admin. History remains visible. |
| Conflict (409) | Stale version / fence / lease | `ConflictState` banner naming who/what changed it and when, with version/fence token, "Reload latest" and "Reapply my change" (if safe). Inline on the field for forms, top banner for actions. |
| Forbidden (403) | RBAC or break-glass read-only | `ForbiddenState` naming the missing permission/role and who can grant it, "Request access", and in break-glass a persistent top banner "Read-only break-glass session — expires in 42 min — all access audited" with an Elevate action (reason required, logged). Never hide billing/cancel/export/erasure links; show them disabled with the reason. |

### 5. Onboarding & empty-product experience

- First-run checklist (dismissible, progress persisted): **Create your first queue** → **Enqueue a sample job** (curl / SDK / CLI tabs, copyable) → **Start a worker** (docker one-liner) → **Watch it run** (deep link to the job) → **Set a QuotaGuard cap** → **Invite a teammate / configure SSO** → **Download an audit export**. Each step deep links and marks itself done on completion.
- Provide **starter templates** on empty `/queues`, `/schedules`, `/batches`: "Order processing queue with retries + dead-letter", "Nightly cron schedule", "Batch fan-out of 1,000 items", "Failing job to explore dead-letter redrive".
- Operator role sees a different checklist: **Connect SSO**, **Configure audit export/SIEM**, **Set workspace quota caps**, **Create alert rules**, **Review break-glass policy**.

### 6. Accessibility & internationalisation (WCAG 2.1 AA)

- **Keyboard**: `⌘K` palette, `G then J/A/D/Q/W` go-to shortcuts, `/` to focus search, `Esc` closes side panels, arrow-key navigation in tables and tabs, visible focus rings using `:focus-visible`, skip-to-content link, no keyboard traps in side panels/modals. Show shortcut hints in tooltips and a `?` shortcuts sheet.
- **Semantics**: real `<table>` with `<th scope>` and captions; tabs with `role="tablist"` and arrow keys; `aria-live="polite"` for SSE updates (announce new attempts/status changes, not every heartbeat) and `role="alert"` for 402/409 errors; status pills with text + icon (not colour alone); 4.5:1 contrast for text in both themes; 44px touch targets; reduced-motion media query for pulsing live dots and chart animations.
- **Forms**: labels always visible, errors linked via `aria-describedby`, typed-confirm inputs announce mismatch, destructive buttons not auto-focused.
- **Intl**: all dates/times via `Intl.DateTimeFormat` with explicit timezone shown (relative time + absolute on hover/focus), numbers via `Intl.NumberFormat` (compact for large counts, explicit unit labels), plural rules via `Intl.PluralRules`, cron descriptions localised with timezone label, no hard-coded currency symbols (Stripe amounts formatted with `Intl.NumberFormat` in the invoice currency), user-selectable timezone preference (default browser) persisted per user. Avoid string concatenation for sentences — use ICU-style messages.

### 7. Things to explicitly not copy

- Paywalling audit, exports, billing visibility, cancellation, or security features (Vercel Enterprise audit logs, Convex Pro History, Appsmith Business audit logs). Cadelora: these are always available.
- Hiding core features behind plan-gated muted nav without a clear path (Convex). Show the reason, never hide billing/export/cancel/erasure.
- Flat, long sidebars listing every product area regardless of role/plan (Vercel critique). Group by verb and let role hide only what is truly irrelevant, with a "you don't have access to X" explanation if reached by URL.
- Static mega-menus that don't adapt to the resource you're viewing (pre-Render). Use context-aware rails for `/jobs/:jobId` and queue detail.
- Silent staleness or unexplained usage numbers (Supabase's mid-cycle inactive-project oddity, Railway's "we can't tell you why the bill is high"). Cadelora should attribute worker-minutes to queue/tenant/job type and state how cancelled/deleted work is counted.
- Full-page lockouts at quota limits (SST production-stage gating). A 402 must leave read, cancel, export, billing, audit and erasure fully usable.
- Icon-only state indicators (Heroku sleeping icon) and colour-only status.
- Console fragmentation across products (Firebase ↔ GCP; AWS Amplify ↔ AWS console). Every Cadelora surface — including status, billing portal, SSO, privacy — lives in one coherent console and one URL space.
