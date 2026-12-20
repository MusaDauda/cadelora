# Decisions

Judgment calls the agent made instead of stopping to ask. Review them now and then:
tick `[x]` once you agree (or change course and note why). Ralph stops when too many
unticked `high` decisions pile up (`--max-open-decisions`, default 3).

Format: `- [ ] high|low | TASK-ID | decision — why (alternative: …)`

## Open
- [ ] low | TASK-7 | Group worker time by UTC day so operators in different time zones see the same 14-day chart. Keep recent events separate.
- [ ] low | TASK-2 | Legacy attempt-only workers derive offline after 90s and can be controlled via presence upsert — keeps existing workers visible and actionable (alternative: hide legacy rows until next claim)
