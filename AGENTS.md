# Cadelora Agent Rules

## Required quality gates before any code is considered complete

Every code change must pass these checks before replying to the user or pushing:

1. **Tests + verification**
   - `go test ./...` against the real test PostgreSQL when DB code changed
   - `go vet ./...`
   - `go build ./...`
   - Console: `npm --prefix apps/console run build`
2. **ponytail review**
   - smallest complete change, no dead code or speculative abstractions
   - check callers, tests, fixtures, config, API contracts
3. **thermo-nuclear code quality review**
   - structural simplification, no file sprawl, no spaghetti branching, clean boundaries and types
4. **pstack blast-radius**
   - trace what the change could break elsewhere and prove it with tests/commands
5. **verification-before-completion**
   - only claim done with actual command output evidence
6. **UI copy** (when UI text changes): humanizer / antislop + `docs/design/UI-COPY-GUIDE.md`
7. **Design screens** (when UI design changes): Mobbin research where useful

## Subagent rule

All subagents must run with the highest reasoning level available (`--thinking max` or the model's highest supported level).

## Commits

- Small, focused commits as each increment is built and verified.
- Plain commit messages. Do not push unfinished work.
