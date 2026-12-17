# RunBudget (formerly QuotaGuard)

**RunBudget** is Cadelora's pre-dispatch usage and spend gate. The old internal name `QuotaGuard` was confusing — it sounded like a security firewall, but it actually answers one question:

> Is this workspace allowed to run more work right now?

## What it checks

Before a run is admitted or claimed by a worker, RunBudget checks:

1. **Workspace billing state** — active, past due, dispute hold, restricted, cancelled.
2. **Monthly included usage** — has the workspace used its included worker-minutes?
3. **Concurrency** — are there free worker slots right now?
4. **Spend cap / budget** — would starting this run exceed the workspace or org limit?

## Where it runs

- **At admission** (`AdmitJob` / `AdmitBatch`) — reject immediately with a clear “monthly limit reached” response.
- **Before dispatch** (`ClaimWork` / `StartAttempt`) — even jobs queued earlier do not run if the workspace is over its limit.

## How it works

- **Redis** holds atomic fast-path counters for monthly usage and concurrency (Lua script).
- **PostgreSQL** is the durable source of truth; if Redis restarts, counters hydrate from usage rollups.
- **Usage events** record whether usage is billable or free (`cancelled_free`, `idempotent_replay_free`, `system_error_free`, etc.).
- **Alerts** fire at 70%, 85%, 95% of allowance and on 3× hourly spikes.

## User-facing language

In the UI, never say “RunBudget” or “QuotaGuard”. Say:

- **Usage limits**
- **Spend limits**
- **Monthly limit reached**
- **New runs are paused**
