# Phase 1 — Core Run Lifecycle and RunBudget

Goal: prove the heart of Cadelora works end to end with real PostgreSQL, real fencing, real API calls, and tests. Every increment is a separate commit, verified before moving on.

## Increment 1 — Admit, claim, start, heartbeat, complete (fenced)

**Scope**
- Add `0002_core_claim.sql`: fencing token sequence, queue/job claim indexes.
- Store methods in `internal/store/postgres`:
  - `AdmitJob` — idempotent admission into `ready`.
  - `ClaimWork` — `FOR UPDATE SKIP LOCKED`, allocates monotonic `fencing_token`, creates attempt, moves job to `leased`, emits event.
  - `StartAttempt` — only leased attempt can start; sets running/started_at.
  - `Heartbeat` — extends lease for the current fenced attempt.
  - `CompleteAttempt` — rejects stale/wrong fencing token; completes/fails/retries job; emits event.
- HTTP endpoints for the worker gateway flow.
- Unit tests for domain transitions + integration tests against PostgreSQL 19 (`TEST_DATABASE_URL`).

**Verify**
- `go test ./...` with real PostgreSQL test database.
- Manual curl flow: admit → claim → start → heartbeat → complete.
- Stale fence completion returns conflict and does not change job state.

**Commit**
- `Add fenced run lifecycle: admit, claim, start, heartbeat, complete`

## Increment 2 — RunBudget pre-dispatch usage gate

**Scope**
- Add durable tables: org entitlements, usage events, usage rollups, run budget state.
- Implement `internal/billing/runbudget.go` behind an interface; PostgreSQL implementation first, Redis fast-path adapter next.
- Enforce at admission and claim:
  - entitlement state check
  - monthly included usage / hard cap
  - max concurrency
  - spend cap
- Emit zero-charge/billable usage events on completion.
- API errors: 402 with plain-English code `RUN_BUDGET_LIMIT_REACHED`; worker claim returns empty when blocked.
- Tests: allowance exhaustion, concurrency limit, entitlement hold, zero-charge cancel/replay, hydration.

**Verify**
- `go test ./...`; manual curl returns 402 at limit and allows again after reset/upgrade.

**Commit**
- `Add RunBudget pre-dispatch usage and concurrency gate`

## Increment 3 — Actions (unknown external action) and safe resolution

**Scope**
- Action creation/recording from worker evidence.
- Mark unknown when worker dies mid-action.
- `POST /api/v1/actions/{id}/resolve` with `applied` / `absent` + reason; replay only after absent.
- Proof/evidence stored in action row + audit event.
- Tests for unknown → applied and unknown → absent → replay.

**Commit**
- `Add unknown action resolution and safe replay`

## Increment 4 — Fireworks Ask Cadelora tool loop

**Scope**
- Fireworks client (OpenAI-compatible chat completions) with tool calling.
- Tool registry: `get_run`, `get_logs`, `get_events`, `get_queue_state`, `preview_replay`, `suggest_fix`.
- `POST /api/v1/runs/{id}/ask` SSE/JSON answer grounded in evidence with citations.
- Tests with deterministic fake Fireworks transport; live smoke test with `FIREWORKS_API_KEY`.

**Commit**
- `Add Fireworks-powered Ask Cadelora investigation loop`

## Increment 5 — Console wiring

**Scope**
- Runs list + Run detail from real API.
- Ask Cadelora drawer with evidence and suggested actions.
- Actions / Needs a check screen wired to resolve endpoint.
- Keep Clerk auth; no demo auth.

**Commit**
- `Wire console Runs, Actions, and Ask Cadelora to the API`
