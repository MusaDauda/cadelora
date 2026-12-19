# Project Build Log

`Current Status`
=================
**Last Updated:** 2026-12-19
**Tasks Completed:** 6 of 6
**Current Task:** TASK-6 complete

----------------------------------------------

## Session Log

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
