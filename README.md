# Cadelora

Cadelora is a job queue for background work and AI agents. Jobs run through fenced attempts, retries are safe, and external side effects can be checked before a run is replayed. When a run fails, Ask Cadelora reads the run's logs, events, and attempts and explains what happened.

It is built with Go, PostgreSQL, React 19, Clerk, Fireworks, and Stripe.

## Features

- Runs move through admit, claim, lease, heartbeat, complete, retry, dead-letter, and held states. Fencing tokens stop stale workers from finishing a job, and failed or dead-lettered runs can be replayed with a reason.
- Usage limits check monthly worker-seconds, concurrency, and spend caps before work is dispatched.
- If a worker dies while a started webhook is in flight, the run is held and an action asks a person whether it was delivered. Marking it applied completes the run. Marking it absent makes the run safe to replay.
- Workers send logs through the API, and run detail shows attempts, logs, events, and actions.
- Ask Cadelora explains any run using Fireworks with tools for run details, logs, events, queue state, replay preview, and fix suggestions, in a compact docked side panel that keeps the run visible. The dashboard Assistant is a general workspace agent that can inspect runs, admit tasks, manage schedules/batches/queues/workers, set up notification endpoints, and work with sandboxes in plain English. It accepts up to 3 file attachments (512 KB each, text files are read by the model), can generate downloadable output files with inline previews, and surfaces files downloaded from sandboxes as preview cards in chat.
- Queues can be paused or resumed, and the Workers page shows which workers hold leases.
- Schedules run cron expressions with timezones, can be paused or resumed, and are fired by the scheduler process.
- Batches admit a group of jobs, show per-run progress and payloads, and cancel the whole batch, including active attempts and reservations.
- Artifacts store files up to 10 MiB with SHA-256 verification, org-scoped downloads, and deletion. Storage is provider-neutral: local filesystem by default or any S3-compatible store (Archil S3, Cloudflare R2, MinIO, AWS S3).
- Notifications send signed webhook or email alerts when runs succeed, fail permanently, or need an action check, with retries, a delivery log, endpoint editing, test sends, and manual retry for failed or dead deliveries.
- Audit log records workspace changes such as replays, queue pauses, API keys, billing actions, and notification endpoints. Only owners and admins can view it.
- Tasks are real: built-in `echo`, `sleep`, `webhook.deliver`, `http.request` (call any HTTPS API with method, headers and JSON body), `email.send` (plain-text email through Resend), `ai.generate` (Fireworks text generation with the result logged as text, model, token usage and finish reason), `notify` (Slack or Discord incoming webhooks, holding uncertain deliveries for review), `ai.embed` (Fireworks embeddings for one string or batches of up to 32), `sandbox.run` (shell command in a running or ephemeral sandbox, cleaned up after the run), and `file.transform` (CSV to JSON or JSON to CSV from inline content or a ready artifact, 1 MiB limit), plus custom HTTP tasks (URL, method, headers, timeout) with practical presets for API calls, health checks, Slack/Discord alerts and OpenAI. Runs, schedules and batches only admit known, enabled tasks.
- Workspace worker tokens (`cdlr_worker_…`) let admins connect workers scoped to one workspace and optionally one queue. Workers send heartbeats, appear with live presence (active, idle, draining, stopped, offline), and operators can drain, stop or resume them. Drained or stopped workers stop claiming new runs, and revoked tokens cut access immediately.
- Operators can create, rename, edit, and delete empty queues, and set a per-queue max attempts that new runs, batch items, and scheduled runs inherit. Schedules can be created, edited, paused, resumed, test-run immediately, deleted, and previewed for their next five run times.
- Runs can be cancelled while waiting or running (attempts stop and budget reservations release; runs with pending actions must be resolved first) from the run page, REST, or MCP.
- Ops endpoints: `/readyz` checks Postgres and artifact storage, `/metrics` exposes Prometheus counters and DB gauges (optional `CADELORA_METRICS_TOKEN`), and `/openapi.yaml` serves the OpenAPI 3.1 contract.
- Share links give customers a read-only status page for one run with an expiry and revocation; tokens are stored hashed and the public view omits internal fields.
- OAuth access is rechecked against current workspace membership and role on every request and refresh, so removing or demoting a member cuts off connected apps; users can disconnect apps from Settings or via `POST /oauth/revoke`.
- Sensitive endpoints have per-IP or per-workspace rate limits, responses carry standard security headers, direct-TLS Postgres connections verify certificates, and production startup requires a public URL and strong worker token.
- API keys can be read-only or read/write and optionally expire; read-only keys cannot run writes through MCP.
- Admins can export a workspace JSON copy and erase a workspace with a typed confirmation. Erasure deletes tenant rows through database cascades.
- Sandboxes run isolated Linux VMs through Archil's control plane: create from use-case presets, run shell commands, upload/download/list/delete files in `/workspace`, expose public HTTPS preview ports, pause, resume, stop, delete, and track usage. Start long-lived servers with `setsid` so they keep running after the command returns (the console has a Start demo server shortcut). Each workspace can keep up to 3 active sandboxes (up to 4 vCPU and 8 GiB each), every action is audited, and the console and MCP tools show an hourly cost estimate. Deleting requires an operator.
- First sign-in creates the workspace, its default queue, and the member row from the Clerk organization. Settings shows members, Clerk roles, and hashed `cdlr_live_` API keys.
- `POST /mcp` supports MCP OAuth 2.1 for Claude/ChatGPT web connectors: protected-resource and authorization-server discovery, dynamic client registration, authorization-code + PKCE (S256), rotating refresh tokens, and a console consent page. API keys and Clerk sessions still work with a bearer header.
- `POST /mcp` exposes 56 tools to MCP clients using an API key or a signed-in workspace member: reads (runs, queues, workers, actions, tasks, schedules, batches, files, sandboxes, sandbox files and ports, usage, `wait_for_run`, `preview_schedule`), operate tools (`run_task`, `cancel_run`, `create_batch`, `create_schedule`, pause/resume queue and schedule, `cancel_batch`, sandbox create/pause/resume/stop and `run_in_sandbox`, notification endpoint create/update/delete/test and delivery retry), operator tools (`replay_run`, `resolve_action`, share links, `delete_sandbox`), and admin-only reads (audit log). Tool permissions mirror the REST API; notification tools are available to developers, operators, admins and write-scoped API keys, and read-only keys can list endpoints and deliveries.
- `tools/list` only returns tools the caller can actually invoke. Read-only API keys see read tools (including notification endpoints and deliveries), read/write keys also see write tools (including creating, updating, testing and deleting notification endpoints), and neither sees session-only queue/usage tools or operator/admin tools; scoped OAuth tokens only see tools inside their granted scopes. Direct calls still enforce the same permission and scope checks.
- Stripe Checkout, Billing Portal, signed webhooks, and in-app cancel/resume keep plans and limits in sync.
- The console covers Runs, run detail, Actions, Queues, Workers, Schedules, Batches, Artifacts, Notifications, Usage & billing, Settings, and Audit log.

## Local setup

You need Go 1.25+, Node 20+, PostgreSQL 16+, and a Clerk application. Docker is optional. `infra/compose.yaml` includes PostgreSQL.

```bash
cp .env.example .env
docker compose -f infra/compose.yaml up -d postgres

go run ./cmd/cadelora-admin migrate up
go run ./cmd/cadelora-admin storage check

# Production image: API, scheduler, worker, console on one origin
docker build -t cadelora .
docker run --env-file .env -p 8090:8090 cadelora
go run ./cmd/cadelora-api
```

In separate terminals:

```bash
go run ./cmd/cadelora-scheduler

CADELORA_WORKER_QUEUE_ID=<queue-uuid> go run ./cmd/cadelora-worker

npm --prefix apps/console install
npm --prefix apps/console run dev
```

The console runs at `http://localhost:5174` and proxies `/api`, `/healthz`, and `/mcp` to the API on `:8090`. After signing in, copy the default queue UUID from the Queues page for `CADELORA_WORKER_QUEUE_ID`.

### Clerk

Set `CLERK_JWKS_URL` in the root `.env` for the API, and put `VITE_CLERK_PUBLISHABLE_KEY` in `apps/console/.env.local` for the console. Users must belong to a Clerk organization; organization selection is forced by default, and the console has an organization switcher. The API reads `org_id` and `org_role` from the default Clerk session token. Add these claims to the default session token in Clerk (not only a named template, because the console calls `getToken()` without a template name):

```json
{
  "org_id": "{{org.id}}",
  "org_role": "{{org.role}}"
}
```

Workspace roles:

- `owner` and `admin` can manage everything, including API keys.
- `billing` can use checkout and the billing portal.
- `operator` can pause queues, resolve actions, and also create runs, schedules, batches, and artifacts.
- `developer` can create runs, schedules, batches, and artifacts, and use Ask Cadelora.
- `viewer` is read-only.

API keys use the developer role. They cannot read billing, members, or other API keys, and cannot resolve actions or pause queues.

### Environment

Copy `.env.example` to `.env` and fill in what you use. The main variables:

- `DATABASE_URL` is the PostgreSQL connection string.
- `CLERK_JWKS_URL` is the Clerk JWKS endpoint.
- `FIREWORKS_API_KEY` enables Ask Cadelora.
- `WORKER_API_TOKEN` is the shared secret between the worker and API.
- `CADELORA_WORKER_QUEUE_ID` is the queue the worker polls. Set it to `all` (or leave empty) to claim work from every queue in the workspace database.
- `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_PRO`, and `STRIPE_PRICE_TEAM` enable billing.
- `ARTIFACT_PROVIDER` is `local` or `s3`.
- `ARTIFACT_STORAGE_DIR` is the local directory for artifact bytes when using `local`.
- `S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET`, `S3_ACCESS_KEY`, `S3_SECRET_KEY` configure S3-compatible artifact storage. Keep `S3_FORCE_PATH_STYLE=true` for Archil, R2, and MinIO.
- `CADELORA_ENCRYPTION_KEY` is a 32-byte hex/base64 key used to encrypt webhook signing secrets.
- `RESEND_API_KEY` and `NOTIFICATION_FROM_EMAIL` enable email notifications.
- Hosted Postgres providers that require direct TLS (for example Archil) can use `?sslnegotiation=direct&sslmode=verify-full` in `DATABASE_URL`; Cadelora handles that TLS mode.
- `CADELORA_CONSOLE_ORIGIN` is the allowed console origin for CORS and Stripe redirects.

## SDK, quickstart and MCP

- **Node SDK:** `sdk/node` (`@cadelora/sdk`) with `runTask`, `waitForRun`, queues, schedules, batches, usage and sandboxes. Install locally with `npm install ./sdk/node`.
- **Quickstart demo:** `examples/quickstart` installs the SDK, admits a real `http.request` run to `https://example.com` and waits for the worker result; `examples/quickstart/ai-generate.js` queues an `ai.generate` task and prints the model result. See `examples/quickstart/README.md`.
- **MCP server:** deployed with the API at `<public-origin>/mcp` (same service as the console). OAuth discovery lives at `/.well-known/oauth-protected-resource` and `/.well-known/oauth-authorization-server`; API keys also work as `Authorization: Bearer cdlr_live_...`.
- **Test MCP:** `CADELORA_API_KEY=cdlr_live_... node scripts/mcp-smoke.mjs https://<public-origin>` checks initialize, tools/list and list_queues.
- **Connect ChatGPT or Claude:** open Settings → Connected apps → **Copy setup instructions**, or fetch `<public-origin>/llms.txt`. Add `<public-origin>/mcp` as a custom connector and approve OAuth access.

## Tests

Tests use a real PostgreSQL database.

Create the test database once (for example `docker compose -f infra/compose.yaml exec postgres createdb -U cadelora cadelora_test`), then run:

```bash
TEST_DATABASE_URL="postgres://cadelora:cadelora@localhost:55004/cadelora_test?sslmode=disable" go test ./...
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
  artifacts/           local artifact storage and SHA-256 helpers
  assistant/           Ask Cadelora tool loop
  auth/                Clerk JWT verification
  billing/             usage limits and Stripe
  fireworks/           Fireworks client
  httpapi/             HTTP handlers and auth middleware
  mcp/                 MCP JSON-RPC tools
  netguard/            outbound HTTP client with private-IP blocking
  notify/              notification encryption and webhook/email delivery
  scheduling/          cron parser and next-run calculation
  store/postgres/      PostgreSQL queries and transactions
  worker/              task handler registry
migrations/            SQL migrations
apps/console/          React console
infra/                 local compose file
```

The worker has no database credentials. It claims work, heartbeats leases, and reports results through the API with `X-Worker-Token`.

Built-in worker tasks include `echo`, `sleep`, `webhook.deliver`, `http.request`, `email.send`, `ai.generate`, `notify`, `ai.embed`, `sandbox.run`, and `file.transform`. Webhooks require HTTPS, reject private, loopback, link-local, and metadata addresses, and do not follow redirects. `ai.generate` reads `FIREWORKS_API_KEY` from the environment, never from the run payload, and writes the text, model, token usage and finish reason to the run log as `result: {...}`. `notify` supports Slack and Discord incoming webhooks; Telegram is not shipped yet because its bot token needs stored secret configuration rather than a run payload. `ai.embed` reads `FIREWORKS_API_KEY` from the environment, uses `FIREWORKS_EMBED_MODEL` (default `nomic-ai/nomic-embed-text-v1.5`) unless a model is supplied, and logs the vectors, model and token usage as `result: {...}`. `sandbox.run` reuses a running workspace sandbox or creates an ephemeral one (subject to the 3-active-sandbox limit), logs stdout, stderr and exit code as `result: {...}`, deletes ephemeral sandboxes after the command, and fails the run on a non-zero exit code. `file.transform` converts CSV to JSON or JSON to CSV from inline `content` or a ready `artifact_id`, caps input and output at 1 MiB, and logs the output, byte count and row count as `result: {...}`.
