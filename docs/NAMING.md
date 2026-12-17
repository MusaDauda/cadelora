# Cadelora Naming Standard

This is the canonical naming for all new application code, APIs, UI copy, docs, and infrastructure. The historical blueprint under `docs/chapters/` has been cleaned to match where practical; new work must follow this file.

## Product and services

| Thing | Canonical name | Avoid |
|---|---|---|
| Product | **Cadelora** | Taskbrae |
| HTTP/gRPC/MCP API | `cadelora-api` | `il-api`, `taskbrae-api` |
| Scheduler/reaper | `cadelora-scheduler` | `il-scheduler` |
| Worker runtime | `cadelora-worker` | `il-worker` |
| Admin/migrations CLI | `cadelora-admin` | `il-admin` |
| Console | `apps/console` | — |

## Code and data

| Thing | Canonical name | Notes |
|---|---|---|
| Go module | `github.com/MusaDauda/cadelora-` | Match the GitHub repository URL |
| PostgreSQL schema | `cadelora` | Roles: `cadelora_api`, `cadelora_scheduler`, `cadelora_billing`, `cadelora_audit_ro`, `cadelora_migrator` |
| Env prefix | `CADELORA_*` | No `TASKBRAE_*` in new code |
| API keys | `cdlr_live_...`, `cdlr_test_...`, `cdlr_ai_...` | Legacy `tb_live_` / `tbk_ai_` only in migration notes |
| Usage gate | **RunBudget** | Replaces the old internal name `QuotaGuard` |
| External action record | **Actions** in UI/API; `actions` table in new code | Historical docs may say “effect ledger” when explaining the concept |
| User-facing run | **Runs** | Internal durable model may use `jobs`; map explicitly at the API/domain boundary |
| User-facing customer | **Customers** | Internal schema may use `tenant_id`; do not expose “tenant” in UI copy |

## UI vocabulary

- **Usage limits** / **Spend limits** — never “QuotaGuard” or “RunBudget” in user-facing UI.
- **Actions → Needs a check** — not “Effect Ledger” in customer-facing copy.
- **Runs**, **Schedules**, **Batches**, **Queues**, **Workers**, **Sandboxes**, **Files**, **Settings**.
- **Ask Cadelora** — in-app assistant.
- **AI connections** — external Claude/ChatGPT/Codex/Cursor/Gemini connections.

## Naming rules

1. One concept gets one name in a given layer. If the UI and internal model differ, document the mapping once.
2. Service and binary names use `cadelora-` prefix.
3. Internal identifiers never use legacy `il-`, `tb_`, or `tbk_` prefixes in new code.
4. User-facing copy uses plain English and never exposes internal mechanism names.
5. Rename through an explicit compatibility alias only when an external contract requires it; otherwise do a clean rename.
