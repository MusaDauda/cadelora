# Prerequisites

| ID | Item | Why needed | Tier | Owner | How to verify | Status | Approved |
|----|------|------------|------|-------|---------------|--------|----------|
| P-1 | Go toolchain | Build, vet and test the API | required | user | `go version` | provided | 2026-12-19 |
| P-2 | Node + npm | Build the console | required | user | `node --version && npm --version` | provided | 2026-12-19 |
| P-3 | Local test PostgreSQL `cadelora_test` | Store and HTTP tests | required | user | `TEST_DATABASE_URL="postgres://postgres:postgres@localhost:5432/cadelora_test?sslmode=disable" go test ./internal/config` | provided | 2026-12-19 |
| P-4 | Live Archil / Clerk / Stripe / Fireworks credentials | Live deployment smoke tests | required | user | not needed for local task gates | approved-gap | 2026-12-19 |
| P-5 | Docker Sandboxes (`sbx`) and agent login | Unattended `./ralph.sh` loop | required | user | `sbx version` after `winget install -h Docker.sbx` and `sbx login` | approved-gap | 2026-12-19 |

## Gaps

- P-4: Tasks run and are verified locally against the test database; live deploy verification is handled by CI and the maintainer after push.
- P-5: Ralph's task artifacts and prompt are installed; the unattended Docker Sandbox loop needs `sbx` installed and `./ralph.sh --login` once. Until then, tasks can be executed in the active agent session using `.agent/PROMPT.md`.
