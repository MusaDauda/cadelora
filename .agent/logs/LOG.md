# Project Build Log

`Current Status`
=================
**Last Updated:** 2026-12-20
**Tasks Completed:** 7 of 7
**Current Task:** TASK-7 complete

----------------------------------------------

## Session Log

### 2026-12-20 — TASK-7: Redesign the operator console and daily usage chart

- Added phone navigation, run lists, search, keyboard controls, a new mark and labeled Lucide status icons. Added 10 mobile and 5 desktop frames to the [Figma file](https://www.figma.com/design/xmKy8npbg2D2zKTY3TxlHh?node-id=133-2).
- The usage endpoint now reports daily worker seconds for the past 14 UTC days independently of the recent event limit. Tests cover organization isolation, date boundaries and sandbox exclusion.
- Passed go vet ./..., go build ./..., go test -count=1 ./... against local PostgreSQL and npm --prefix apps/console run build. Vite warned about a 607.56 kB JavaScript chunk.
- Chromium checks covered 14 destinations and run detail at six widths from 320 to 1440 px with a local test identity. Checked navigation, search, menus, queue editing, chart interaction, viewer permissions and status contrast in both themes. No production deployment or live sign-in test.

### 2026-12-20 — TASK-8..TASK-11: Console redesign completion and verification

- TASK-8: lazy-loaded all routes with Suspense fallbacks; main bundle reduced to 453 kB (136 kB gzip), no chunk warning; persisted desktop sidebar state.
- TASK-9: shared navigation model and accessible command palette (Ctrl/Cmd+K, mobile search button, pages, theme toggle, live run search, keyboard/focus/mobile sheet); fixed search aria state, Tab close and 44px close target.
- TASK-10: shared ErrorCallout with retry, TableSkeleton loading states across data pages, usage chart tick formatting and aria-live output.
- TASK-11: temporary browser harness rendered real routes with mocked Clerk/API; audit at 320–1920px dark/light found zero overflow, unnamed controls or console errors; fixed Tasks key warning; verified palette and mobile drawer keyboard/focus; saved screenshots in docs/design/redesign; wrote docs/plans/future-roadmap.md.
- Gates: go vet/build, full go test against cadelora_test, console build pass; subagent review PASS with four minor findings fixed.

### 2026-12-19 — TASK-6: Verify deployed build end to end

- CI deploy succeeded for d51de02.
- /healthz and /api/v1/status return the deployed SHA; /readyz reports database ok, artifacts ok, sandboxes configured.
- /openapi.yaml includes workers heartbeat, delivery retry, queue update, billing cancel/resume.
- Protected /api/v1/jobs returns 401; console shell, favicon and security headers (CSP frame-ancestors, HSTS, nosniff, DENY) served on the public origin.

### 2026-12-19 — TASK-5: In-app billing cancel and resume

- Added Stripe SetSubscriptionCancelAtPeriodEnd and store SetBillingCancelAtEnd with row lock, DB updated_at, audit and provider-first ordering.
- Added POST /api/v1/billing/cancel and /resume with billing-role guard, unconfigured/no-subscription/provider error mapping, idempotent behavior, OpenAPI.
- Added Cancel at period end / Resume subscription controls in Usage & billing with confirm and toast errors.
- Review fixes: always audit after provider success (webhook race), no stale idempotent response, clearer cancel copy, DB updated_at.
- Evidence: go vet/build, full go test against cadelora_test, console build.

### 2026-12-19 — TASK-4: Queue rename and per-queue max attempts

- Added migration 0024 (queues.max_attempts default 5, check 1..50).
- QueueSummary exposes maxAttempts; UpdateQueue validates/audits/conflicts; AdmitJob, CreateBatch, due schedules and schedule run-now inherit queue max attempts.
- PUT /api/v1/queues/{id} (operator), MCP update_queue, OpenAPI, Queues page Edit modal + max attempts display.
- Tests cover bounds, duplicate names, cross-org 404, audit, and inheritance across runs, batches and schedules.
- Evidence: go vet/build, full go test against cadelora_test, console build, subagent review PASS.

### 2026-12-19 — TASK-3: Retry failed or dead notification deliveries

- Added store RetryNotificationDelivery with row lock, failed/dead guard, fresh retry budget and audit notification_delivery.retried.
- Added POST /api/v1/notifications/deliveries/{id}/retry (admin session only), MCP retry_notification_delivery, OpenAPI path.
- Added Retry action in the Notifications delivery log with confirm dialog, busy state, in-page error and refresh.
- Tests cover pending/delivered conflicts, dead retry, dispatcher due pickup, cross-org 404, developer/API key 403 and audit.
- Evidence: go vet/build, full go test against cadelora_test, console build, subagent review PASS (no findings).

### 2026-12-19 — TASK-2: Worker presence, drain/stop and queue-scoped tokens

- Added migration 0023 (workers presence table + worker_tokens.queue_id).
- Worker heartbeat/drain/resume/stop APIs, queue-scoped token enforcement, worker binary heartbeat loop, MCP worker controls, Workers page status/queue/actions.
- Review fixes: legacy stale workers offline + controllable, claim/drain race via conditional upsert, queue ownership validation, worker-specific aria-labels, heartbeat/claim copy.
- Evidence: go vet/build, full go test against cadelora_test, console build, subagent review + recheck PASS.

### 2026-12-19 — TASK-1: Verify local toolchain and repository gates

- Go 1.27.1 windows/amd64, Node v26.15.1, npm 11.21.3.
- `go vet ./...` and `go build ./...` pass.
- `TEST_DATABASE_URL=... go test -count=1 ./internal/config ./internal/httpapi` passes.
- `npm --prefix apps/console run build` passes.
- `.agent/STRUCTURE.md` updated; `.agent/prd/PREREQUISITES.md` has no `needed` rows.
