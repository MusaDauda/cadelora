# Cadelora

Cadelora is a durable job orchestration service and console for running background work reliably. It has a Go control plane (API, scheduler, worker, admin CLI), PostgreSQL storage, and a React 19 console served from the same origin.

## Main features

- Durable runs with fenced leases, retries, cancellation, replay, budgets and audit history.
- Queues, workers, schedules, batches, external actions, files (artifacts), sandboxes, usage and billing.
- Workspace access control, API keys, worker tokens, OAuth for MCP, share links and compliance export/erasure.
- Notifications over signed webhooks and email with retries and a delivery log.
- MCP server with scoped tools and OAuth 2.1.

## Key user flows

- Admit a run, watch attempts/logs, resolve an action, replay or cancel a run.
- Connect a workspace-scoped worker, observe its health, drain or stop it.
- Create and manage schedules, batches and queues.
- Inspect usage, spend limits and notification deliveries.
- Operate sandboxes from the console (terminal, files, preview ports).

## Key requirements

- Everything is real: no demo auth, no mocks, no reduced standards.
- Every code change passes Go vet/build/tests against the real test Postgres and the console build.
- Multi-tenant isolation is enforced on every read and write.
- UI copy is plain English; design follows the Obsidian/Paper token system and the console icon system.
- Small focused commits; push only finished work.
