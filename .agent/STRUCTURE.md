# Project Structure

```
apps/console/         React 19 + Vite console
  src/                Console source
    components/       Shared UI, shell, icons, brand marks
    features/         Runs, tasks, queues, workers, sandboxes, settings, billing, audit
    lib/              API client and role helpers
  public/             Static assets (favicon)
cmd/                  Go binaries: API, scheduler, worker, admin CLI
internal/             Go packages: httpapi, mcp, store/postgres, worker, sandbox, billing, notify, auth, config
migrations/           PostgreSQL schema migrations
docs/                 Design and research docs
scripts/              Ralph Loop helper scripts
.agent/               Ralph Loop task list, PRD, logs, steering and decisions
infra/                Container entrypoint and deployment helpers
```
