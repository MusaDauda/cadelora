# Cadelora Enterprise Hardening PRD

## Summary

Cadelora is already a working durable job orchestration product. This PRD covers the next enterprise-completeness slices: worker lifecycle control, notification delivery recovery, and queue settings. Each slice must ship through schema, API, console and tests with real data.

## Flows

### FLOW-1 Worker presence and lifecycle

1. An admin creates a worker token for the workspace, optionally bound to one queue.
2. A worker starts, sends heartbeats, and appears in the Workers page with status, queue, attempts and last seen.
3. A scoped token claims only its queue; a cross-queue claim is rejected.
4. An operator drains a worker: it finishes its current run, then stops claiming.
5. An operator stops a worker: it finishes its current run and exits; resume lets it claim again.
6. A worker with no recent heartbeat shows as offline.

### FLOW-2 Notification delivery recovery

1. An admin opens Notifications and sees failed or dead deliveries in the delivery log.
2. They retry one delivery; it becomes pending and is picked up by the dispatcher again.
3. The retry is audit-logged and org-scoped; non-admins cannot retry.

### FLOW-3 Queue settings

1. An operator renames a queue and sets its maximum attempts.
2. New runs and batch items admitted to that queue inherit the queue's max attempts.
3. Queue settings are editable from the Queues page and via API/MCP.

### FLOW-4 Billing self-service

1. A workspace owner, admin, or billing user opens Usage & billing.
2. They cancel at period end; Stripe is updated and the plan stays active until the period ends.
3. They can resume before the period ends; Stripe and local state clear the cancellation.

## Milestones

- M1: Worker presence, heartbeat, drain/stop and queue-scoped tokens.
- M2: Notification delivery retry.
- M3: Queue rename and per-queue max attempts.
- M4: In-app billing cancel and resume.

## Non-goals / Backlog

- Queue-level rate limits and custom backoff curves.
- In-app Stripe plan downgrade/cancel and invoices.
- Postgres RLS and least-privilege database roles.
- Artifact retention/GC.
- Playwright browser E2E suite against Clerk-authenticated pages.

## Data and security

- All new tables/queries are org-scoped; cross-org reads/writes return 404.
- No secrets in logs, task files, or responses.
- Existing quality gates in `AGENTS.md` apply to every task.
