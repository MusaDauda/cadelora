# Cadelora

Cadelora is a job queue for background work and AI agents. Jobs run through fenced attempts, retries are safe, and external side effects can be checked before a run is replayed. When a run fails, Ask Cadelora reads the run's logs, events, and attempts and explains what happened.

It is built with Go, PostgreSQL, React 19, Clerk, Fireworks, and Stripe.

## What works today

- **Runs** — admit, claim, lease, heartbeat, complete, retry, and dead-letter jobs. Stale workers are rejected by fencing tokens.
- **Usage limits** — monthly worker-seconds, concurrency caps, and spend caps checked before work is dispatched.
- **Actions** — when a worker dies mid-side-effect, the run stops and asks a person whether the action happened. Marking it applied completes the run; marking it absent makes the run safe to replay.
- **Ask Cadelora** — asks Fireworks with tools for run details, logs, events, queue state, replay preview, and fix suggestions.
- **Queues and workers** — pause or resume queues, and see which workers hold leases.
- **Schedules** — cron schedules with timezones, pause/resume, and a scheduler loop.
- **Batches** — admit a group of jobs and cancel the whole batch, including active attempts and reservations.
- **Workspace settings** — members, roles from Clerk, and hashed `cdlr_live_` API keys.
- **MCP** — `POST /mcp` exposes runs, queues, actions, schedules, batches, and `run_task` to MCP clients using an API key.
- **Billing** — Stripe Checkout, Billing Portal, and signed webhooks that keep plans and limits in sync.
- **Console** — Runs, run detail, Actions, Queues, Workers, Schedules, Batches, Usage & billing, and Settings.

## Local setup

You need Go 1.24+, Node 20+, PostgreSQL 16+, and a Clerk application. Docker is optional; `infra/compose.yaml` includes PostgreSQL and local service containers.

```bash
cp .env.example .env
docker compose -f infra/compose.yaml up -d postgres

go run ./cmd/cadelora-admin migrate up
go run ./cmd/cadelora-api
```

In separate terminals:

```bash
go run ./cmd/cadelora-scheduler

CADELORA_WORKER_QUEUE_ID=<queue-uuid> go run ./cmd/cadelora-worker

npm --prefix apps/console install
npm --prefix apps/console run dev
```

The console runs at `http://localhost:5174` and proxies `/api` and `/healthz` to the API on `:8090`.

### Clerk

Set `CLERK_JWKS_URL` for the API and `VITE_CLERK_PUBLISHABLE_KEY` for the console. The API reads `org_id` and `org_role` from the Clerk session token. Add a token template in Clerk with:

```json
{
  "org_id": "{{org.id}}",
  "org_role": "{{org.role}}"
}
```

Roles map to the usual workspace permissions:

- `owner`, `admin` — everything, including API keys
- `billing` — checkout and billing portal
- `operator` — queues and action resolution
- `developer` — runs, schedules, batches, and Ask Cadelora
- `viewer` — read-only

API keys use the developer role. They cannot read billing, members, or other API keys, and cannot resolve actions or pause queues.

### Environment

Copy `.env.example` to `.env` and fill in what you use. The main groups are:

- `DATABASE_URL` — PostgreSQL connection string
- `CLERK_JWKS_URL` — Clerk JWKS endpoint
- `FIREWORKS_API_KEY` — Ask Cadelora
- `WORKER_API_TOKEN` — shared secret between the worker and API
- `CADELORA_WORKER_QUEUE_ID` — queue the worker polls
- `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_PRO`, `STRIPE_PRICE_TEAM` — billing
- `CADELORA_CONSOLE_ORIGIN` — allowed console origin for CORS and Stripe redirects

## Tests

Tests use a real PostgreSQL database.

```bash
TEST_DATABASE_URL="postgres://postgres:postgres@localhost:5432/cadelora_test?sslmode=disable" go test ./...
go vet ./...
go build ./...
npm --prefix apps/console run build
```

## Repository layout

```text
cmd/
  cadelora-api/        HTTP API
  cadelora-scheduler/  lease reaper and due schedules
  cadelora-worker/     claims and executes jobs over HTTP
  cadelora-admin/      migrations
internal/
  assistant/           Ask Cadelora tool loop
  auth/                Clerk JWT verification
  billing/             usage limits and Stripe
  fireworks/           Fireworks client
  httpapi/             HTTP handlers and auth middleware
  mcp/                 MCP JSON-RPC tools
  scheduling/          cron parser and next-run calculation
  store/postgres/      PostgreSQL queries and transactions
  worker/              task handler registry
migrations/            SQL migrations
apps/console/          React console
infra/                 local compose file
```

The worker has no database credentials. It claims work, heartbeats leases, and reports results through the API with `X-Worker-Token`.

Built-in worker tasks are `echo`, `sleep`, and `webhook.deliver`. Webhooks require HTTPS and reject private, loopback, link-local, and metadata addresses, and do not follow redirects.
