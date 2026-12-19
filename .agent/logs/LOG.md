# Project Build Log

`Current Status`
=================
**Last Updated:** 2026-12-19
**Tasks Completed:** 2 of 4
**Current Task:** TASK-2 complete

----------------------------------------------

## Session Log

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
