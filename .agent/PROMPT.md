> ⛔ **ONE TASK PER INVOCATION** — Complete one task from @.agent/tasks.json, commit, output `<promise>TASK-{ID}:DONE</promise>`, and STOP. Do NOT start the next task. Do NOT use parallel agents for multiple tasks.

## Overview

You are implementing the next slice of Cadelora, a Go + React durable job orchestration console. Read @.agent/prd/SUMMARY.md and the task spec before touching code.

Project root: the repository root. Console source: `apps/console` (Vite dev server on http://localhost:5174). API: Go service on http://localhost:8090.

## Required Setup

- Do not start long-lived servers unless the task's smoke test needs one.
- Console dev server: `npm --prefix apps/console run dev` (http://localhost:5174).
- API dev server: `go run ./cmd/cadelora-api` (http://localhost:8090) when needed.
- Test PostgreSQL: `TEST_DATABASE_URL="postgres://postgres:postgres@localhost:5432/cadelora_test?sslmode=disable"`.

## Before Starting

Check @.agent/STEERING.md for critical work. Complete items in sequence, remove when done. Only proceed to implement tasks if no critical work pending.

## Task Flow

Tasks are listed in @.agent/tasks.json.

1. Pick the first task in `tasks.json` with `passes: false` whose `dependencies` all pass. None eligible but some still `passes: false` → `<promise>BLOCKED:dependency deadlock</promise>`
2. Read full spec: `.agent/tasks/TASK-${ID}.json`
3. Check the task's `prerequisites` rows in @.agent/prd/PREREQUISITES.md. User-owned required row missing or failing its check → BLOCKED.
4. Check existing directory structure in @.agent/STRUCTURE.md.
5. Implement step by step according to the spec and write tests.
6. Follow every quality gate in @AGENTS.md:
   - `go vet ./...`
   - `go build ./...`
   - `TEST_DATABASE_URL="postgres://postgres:postgres@localhost:5432/cadelora_test?sslmode=disable" go test -count=1 ./...`
   - `npm --prefix apps/console run build`
   - Keep the change minimal; trace callers, tests, fixtures, config and API contracts.
7. Smoke test the touched surface:
   - UI: render the touched page or a focused component/screenshot if browser tooling is available; otherwise build + unit tests + component review.
   - API/CLI: run the endpoint/CLI and check the real response.
   - Database: exercise the migration and store tests against the test database.
8. All tests must pass. Broke an unrelated test? Fix it before proceeding.
9. When tests and smoke test pass, set `passes: true` in `tasks.json` for the task you completed.
10. Log entry → `.agent/logs/LOG.md` (date, brief summary, evidence, newest at the top).
11. If directories changed, update `.agent/STRUCTURE.md` (one short line per directory, no task history).
12. If you made a judgment call, append it to `.agent/DECISIONS.md` under `## Open`.
13. Commit changes with a plain Conventional Commit message. Stage files by path, never `git add -A` or `git add .`.

## Rules

- **CRITICAL**: Only work on **ONE task per invocation**. After committing the task, output `<promise>TASK-{ID}:DONE</promise>` and **STOP immediately**. Do NOT read the next task.
- **Stopping processes:** stop only processes you started, by PID. Never use `pkill -f` or broad process kills.
- **Git safety:** never `git stash`, `git reset`, `git checkout -- <file>`, `git restore` or `git clean` files you didn't change in this task; the working tree may hold the user's uncommitted work. Stage only your own files by path. No git init/remote changes. **No git push**.
- Check the last 5 tasks in `.agent/logs/LOG.md` for past work.
- Follow @AGENTS.md and @.agent/RALPH-AGENTS.md code style: minimal comments, no workaround/TODO comments, small focused commits, no mocks or demo-only paths.
- **CRITICAL**: When **ALL** tasks pass → output `<promise>COMPLETE</promise>` and **nothing else**.

## Help Tags

When stuck after all possible solutions exhausted, output one of the following tags as the last line of your response:

1. **BLOCKED** — environment issues you cannot fix from inside the sandbox:

```
<promise>BLOCKED:brief description</promise>
```

Exit immediately on first failure for missing credentials, unavailable services, or smoke tests that cannot reach the app for environmental reasons.

2. **DECIDE** — only for choices that change the course of the project and are hard to undo:

```
<promise>DECIDE:question (Option A vs B)</promise>
```

## Decisions

Decide yourself first: pick the option most consistent with the PRD, existing code and `.agent/DECISIONS.md`, log it, and continue. Use DECIDE only for scope/product direction, breaking data/API changes, security/privacy/cost exposure, or contradictory requirements.
