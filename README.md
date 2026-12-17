# Cadelora

> Design blueprint, research, and documentation live in [`docs/`](docs/). The application code lives at the repository root.

Cadelora runs background jobs and AI agent work safely. It keeps queues fair, isolates risky runs in sandboxes, and lets you ask an AI assistant what happened when something failed — and how to fix it.

Built with Go, React 19, PostgreSQL 18, Clerk, Fireworks Nexus, and provider-neutral storage/sandbox adapters.

## Local development

```bash
cp .env.example .env
docker compose -f infra/compose.yaml up -d
go run ./cmd/cadelora-admin migrate up
go run ./cmd/cadelora-api
npm --prefix apps/console install
npm --prefix apps/console run dev -- --port 5174
```

## Architecture

- **RunBudget** — pre-dispatch usage and spend gate (formerly QuotaGuard); user-facing copy says **Usage limits / Spend limits**

- `cmd/cadelora-api` — HTTP `:8090`, gRPC `:18090`, MCP `/mcp`, OAuth, SSE
- `cmd/cadelora-scheduler` — schedules, reaper, dunning, outbox loops
- `cmd/cadelora-worker` — executes jobs; zero database credentials
- `cmd/cadelora-admin` — migrations, epoch rotation, ops CLI
- `apps/console` — React 19 + TypeScript operator console
