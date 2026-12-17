# Cadelora Console Design Research — Index

Goal: deep, evidence-backed research on how to design Cadelora's console screens, flows, and UI — derived from studying 140+ company sites/apps and Mobbin screens, with extra depth on companies closest to Cadelora (durable execution, job orchestration, scheduling, queue dashboards, developer infrastructure consoles).

## Why this research exists

Cadelora's console (blueprint chapters 50–51) must serve two audiences in one app (`apps/console`, React 19, `:5174`):

- **Self-serve SaaS customers** — onboarding, jobs, schedules, batches, artifacts, usage/billing, audit logs, GDPR erasure
- **Operational triage** — dead-letter redrive, lease fencing inspection, worker pool grants, queue pause, DRR fairness visibility

Hard requirements from the blueprint:
- Explicit **8-state UI matrix** on every data view: `loading`, `empty`, `partial`, `stale`, `unknown`, `error`, `conflict`, `forbidden`
- **Never-Paywall** screens always reachable: security, export, billing transparency/portal, cancellation, GDPR erasure
- **WCAG 2.1 AA**, keyboard traps in typed-confirm modals, live regions, zero `localStorage` auth tokens
- **Responsive** 3-breakpoint layout (desktop ≥1280, tablet 768–1279, mobile <768)
- **i18n/Intl** currency/timezone formatting, exact `int64` display
- Routes: `/login`, `/signup`, `/jobs`, `/jobs/:jobId`, `/attempts`, `/dead-letters`, `/queues`, `/workers`, `/schedules`, `/batches`, `/artifacts`, `/billing`, `/settings/audit`, `/settings/sso`, `/settings/privacy`, `/status`

## Document map

| File | Scope |
|---|---|
| `README.md` | This index + company universe |
| `01-orchestration-platforms.md` | Category A — durable execution / workflow orchestration (closest competitors) |
| `02-queue-dashboards.md` | Category B — job/queue libraries & their dashboards |
| `03-dev-platform-consoles.md` | Category C — modern dev-platform consoles (UX gold standard) |
| `04-observability-incident.md` | Category D — observability, monitoring, incident tooling |
| `05-automation-and-ci.md` | Categories E+F — workflow automation/iPaaS and CI/CD consoles |
| `06-billing-auth-admin.md` | Categories G+H — billing/entitlement UX and auth/RBAC/multi-tenant admin |
| `90-mobbin-findings.md` | Mobbin screen/flow studies (patterns, notable apps, saved collections) — Part 1 |
| `91-mobbin-findings-part2.md` | Mobbin Part 2: research-folder audit + net-new screens (workers/fleet, schedules/timezones, errors, webhooks, SSO/audit, usage/credits, data retention, DB consoles, command palettes, auth) + first flows (workspace create, plan upgrade, seats/credits, activity log) |
| `92-extracted-site-colors.md` | Real CSS color tokens extracted from 20 competitor/reference sites (method + per-site dumps + cross-industry findings); validates/extends `../design/COLOR-SYSTEM.md` |
| `99-master-design-synthesis.md` | Final synthesis: Cadelora screen inventory, flows, UI system, component specs, anti-patterns |

Also see `../design/COLOR-SYSTEM.md` ("Ledger & Switchroom" palette, OKLCH tokens, WCAG-verified) and its live preview `../design/color-system-preview.html`.

## Company universe (140)

### A. Durable execution & orchestration (direct competitors — deepest study)
Temporal (+ Temporal Cloud UI), Inngest, Trigger.dev, Hatchet, Windmill, Prefect Cloud, Dagster+, Astronomer (Airflow), Apache Airflow UI, Camunda 8 (Operate/Optimize/Tasklist), Orkes Conductor, Restate, LittleHorse, Golem Cloud, DBOS, Azure Durable Functions, AWS Step Functions console, Google Cloud Workflows, Google Cloud Tasks, Cloudflare Workflows/Queues dashboard, Upstash QStash, Zeplo, Defer, Svix, Hookdeck, Convoy

### B. Job/queue libraries & dashboards
BullMQ / Taskforce.sh, Sidekiq Web UI, Oban Web (Dashbit), River UI, GoodJob, Solid Queue, Celery Flower, RedisInsight, RabbitMQ Management, Conduktor, Kafbat UI, AKHQ, UI for Apache Kafka (Provectus), Redpanda Console, CloudAMQP console, Memphis

### C. Modern dev-platform consoles
Vercel, Netlify, Cloudflare dashboard, Railway, Render, Fly.io, Heroku, Supabase, Neon, PlanetScale, MongoDB Atlas, Upstash, Convex, Turso, Appwrite, Firebase console, AWS Amplify, SST console, Pulumi Cloud, Terraform Cloud (HCP), Doppler, Clerk dashboard, Retool, Appsmith, Northflank, Koyeb

### D. Observability, monitoring & incident management
Datadog, Grafana, New Relic, Dynatrace, Honeycomb, Axiom, Better Stack, Sumo Logic, Splunk, Elastic Kibana, Sentry, Bugsnag, Rollbar, GlitchTip, Checkly, Pingdom, Statuspage, Instatus, Uptime Kuma, Cronitor, Healthchecks.io, StatusCake

### E. Workflow automation / iPaaS
Zapier, Make, n8n, IFTTT, Activepieces, Relay.app, Workato, Tray.io, Boomi, Parabola, Gumloop, Lindy

### F. CI/CD & batch compute
GitHub Actions, GitLab CI, Buildkite, CircleCI, Argo Workflows, Spinnaker, Codefresh, Jenkins (Blue Ocean), AWS Batch, Google Batch, Azure Pipelines, Harness CI

### G. Billing, entitlements & customer-facing billing UX
Stripe Dashboard, Stripe Customer Portal, Paddle, Chargebee, Recurly, Zuora, Lago, Metronome, Orb, Maxio, FastSpring, Lemon Squeezy

### H. Auth / RBAC / multi-tenant admin consoles
Auth0, Okta Admin, WorkOS, Keycloak Admin, Microsoft Entra, Stytch, Frontegg, Descope, Corbado, Passage

## Method

1. **Blueprint grounding** — extract screen/flow/state requirements from chapters 50–51 and API contracts (ch. 60–66).
2. **Mobbin studies** — search screens/flows for relevant app patterns and direct-competitor apps; curate collections; record recurring patterns.
3. **Company site/app teardowns** — for each company: what the console does, screen inventory, key flows, distinctive UI patterns, what Cadelora should borrow/avoid.
4. **Synthesis** — consolidate into Cadelora-specific screen inventory, navigation model, flows, state UX, component patterns, and design system direction, mapped to the 8-state matrix and route map.

Research date: 2026-12-15.
