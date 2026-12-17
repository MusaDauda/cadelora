# Verbatim Required Observations (`D04-G01` through `D04-G15`)
Every bullet under each `D04-Gxx` heading below matches the `required_observations` entries in `gate.json` **character-for-character** so automated blueprint checks verify 100% traceability between executable acceptance gates and documented engineering invariants. Each gate section also lists the deterministic verification command and expected synthetic evidence path (`evidence/day-04/d04-gxx/result.json`).

## `D04-G01` — Standalone Bootstrap & Zero Cross-Day Dependencies
- D04-G01: Docker Compose starts PostgreSQL 18 on 55004, Redis 7 on 4379, NATS on 4422, MinIO on 4900, stripe-mock on 4111, Mailpit on 4025, OTLP on 4317, and synthetic effect-sink on 19094 without any sibling Day service.
- D04-G01: cadelora-api (HTTP 8090, gRPC 18090), cadelora-scheduler, cadelora-worker, and apps/console (5174) pass readiness probes with requires_days empty.
- **Verification Harness:** `tests/integration/bootstrap_standalone_test.go` (`evidence/day-04/d04-g01/result.json`).

## `D04-G02` — Forward Migration & Checksum Refusal
- D04-G02: cadelora-admin migrate up installs migrations 0001 through 0008 cleanly as cadelora_migrator and records SHA-256 checksums in cadelora.schema_migrations.
- D04-G02: Modifying any applied migration SQL file causes startup to abort with MIGRATION_CHECKSUM_MISMATCH before executing runtime queries.
- **Verification Harness:** `tests/integration/migration_checksum_test.go` (`evidence/day-04/d04-g02/result.json`).

## `D04-G03` — Five-Role PostgreSQL Isolation & `FORCE ROW LEVEL SECURITY`
- D04-G03: Runtime roles cadelora_api, cadelora_scheduler, cadelora_billing, and cadelora_audit_ro all carry NOBYPASSRLS and fail DDL statements with permission denied.
- D04-G03: Querying org-scoped tables without SET LOCAL app.current_org_id returns 0 rows under FORCE ROW LEVEL SECURITY, and cadelora-worker possesses zero PostgreSQL credentials.
- **Verification Harness:** `tests/integration/rls_five_role_isolation_test.go` (`evidence/day-04/d04-g03/result.json`).

## `D04-G04` — Browser Passkeys, Last-Admin Lock & Worker Ed25519 Possession
- D04-G04: Concurrent demotions of the final active org owner serialize via FOR UPDATE and reject the second request with 409 LAST_ADMIN_REQUIRED.
- D04-G04: Restarting cadelora-worker allocates a new ephemeral instance_id via Ed25519 challenge-response and cannot heartbeat or complete leases from the terminated process.
- **Verification Harness:** `tests/integration/auth_worker_ed25519_test.go` (`evidence/day-04/d04-g04/result.json`).

## `D04-G05` — Narrowed Worker Grants, Tenant Hold & Queue Pause
- D04-G05: A worker with empty cadelora.worker_grants claims zero jobs across all tenants; revoking an active grant halts subsequent claims immediately.
- D04-G05: Pausing a queue permits durable AdmitJob while halting ClaimWork dispatch; placing a tenant on hold rejects new admissions with 409 TENANT_HELD.
- **Verification Harness:** `tests/integration/worker_grants_queue_pause_test.go` (`evidence/day-04/d04-g05/result.json`).

## `D04-G06` — Idempotent Admission, Claim Recovery & Capacity Conservation
- D04-G06: Replaying AdmitJob with identical Idempotency-Key and canonical command returns the original receipt; altering payload bytes returns 409 IDEMPOTENCY_KEY_CONFLICT.
- D04-G06: Retrying ClaimWork with the same claim_request_id recovers the original Assignment without allocating a second attempt or leaking cadelora.tenant_capacity slots.
- **Verification Harness:** `tests/integration/admission_claim_conservation_test.go` (`evidence/day-04/d04-g06/result.json`).

## `D04-G07` — Monotonic Lease Fencing, Reaper & Synthetic Effect Sink (`:19094`)
- D04-G07: After a 30s lease expires and successor attempt F+1 commits to effect-sink :19094, stale worker F receives 409 STALE_FENCING_TOKEN from sink and ABORTED from CompleteAttempt.
- D04-G07: Handler failures under non_idempotent_block_unknown with dropped reply transition job to dead_lettered (effect_status=unknown) until explicit operator resolution.
- **Verification Harness:** `tests/integration/fencing_reaper_effect_sink_test.go` (`evidence/day-04/d04-g07/result.json`).

## `D04-G08` — Cancellation Race Arbitration & Weighted DRR Fairness
- D04-G08: CancelJob racing CompleteAttempt resolves deterministically with either succeeded (already_succeeded=true) or cancelled without corrupting cadelora.batches counters.
- D04-G08: Under a 50,000-job backlog from Tenant A, Tenant B receives bounded ClaimWork dispatch within 2 claim cycles via cadelora.tenant_dispatch_deficits DRR weights.
- **Verification Harness:** `tests/integration/cancel_race_drr_fairness_test.go` (`evidence/day-04/d04-g08/result.json`).

## `D04-G09` — `RunBudget` `402` Hard Cap, Zero-Charge & 70/85/95% Alerts
- D04-G09: Exceeding Free-tier 150,000 worker-seconds triggers 402 QUOTA_HARD_CAP_REACHED on AdmitJob and throttles ClaimWork while CancelJob, billing portal, and exports return 200 OK.
- D04-G09: Crashed/reaped attempts record billable_units=0 (system_error_free) in cadelora.usage_events, and 70/85/95% + 3x spike alerts deliver idempotently into Mailpit 4025.
- **Verification Harness:** `tests/integration/runbudget_402_zero_charge_test.go` (`evidence/day-04/d04-g09/result.json`).

## `D04-G10` — Stripe Checkout/Tax/Portal, Monotonic Webhooks & 7-Day Dunning
- D04-G10: Checkout creates a stripe-mock 4111 session using server-mapped price_id, automatic_tax=true, tax_id_collection=true, and txcd_10103001; success_url alone never upgrades plan_tier.
- D04-G10: Out-of-order stale webhook (event.created < last_stripe_event_ts) records outcome=IGNORED_STALE; 7-day PAST_DUE_GRACE emits Day 1/3/5/7 dunning emails then downgrades to RESTRICTED_DOWNGRADED.
- **Verification Harness:** `tests/integration/stripe_webhooks_dunning_test.go` (`evidence/day-04/d04-g10/result.json`).

## `D04-G11` — Go-Live Ops: Email Outbox, 15m Break-Glass, `/status` & GDPR Erasure
- D04-G11: Verification and dunning emails dispatch strictly via cadelora.outbox_events to NATS/Mailpit with zero OTP echo in HTTP responses; GET /status returns live component health.
- D04-G11: 15-minute break-glass (reason >= 12 chars + MFA) enforces 403 BREAKGLASS_READ_ONLY on writes and writes dual logs to customer /settings/audit; GDPR erasure purges Redis/MinIO/PG while keeping 7-year anonymized tax refs.
- **Verification Harness:** `tests/integration/golive_ops_breakglass_erasure_test.go` (`evidence/day-04/d04-g11/result.json`).

## `D04-G12` — DST Schedules, 10k Batches, MinIO Artifacts & HTTP/gRPC/SDK Parity
- D04-G12: Calendar cron skips spring-forward DST gaps (skipped_dst_gap), 10,000-member batch cancellation finishes cleanly in 250-row sweeps, and 10 MiB MinIO artifacts verify SHA-256.
- D04-G12: Equivalent HTTP and gRPC AdmitJob commands yield identical canonical_cmd_sha256, and Go/Python/TS SDKs preserve int64 fencing_token > Number.MAX_SAFE_INTEGER cleanly.
- **Verification Harness:** `tests/integration/schedules_batches_artifacts_sdk_test.go` (`evidence/day-04/d04-g12/result.json`).

## `D04-G13` — EKS `restricted` PSS, `NetworkPolicy`, ALB gRPC Readiness & `90s` Drain
- D04-G13: EKS pods pass PodSecurityStandards restricted enforcement, NetworkPolicy blocks worker pods from reaching RDS 5432 or Redis 6379, and pgxpool BeforeConnect refreshes RDS IAM tokens.
- D04-G13: OperationsService.Ready flips to UNAVAILABLE/NOT_SERVING during preStop so ALB drains active RPCs within the 90-second termination budget.
- **Verification Harness:** `tests/cloud/eks_pss_networkpolicy_drain_test.go` (`evidence/day-04/d04-g13/result.json`).

## `D04-G14` — Populated WAL PITR Restore, `control_epoch` Quarantine & Reconciliation
- D04-G14: Restoring populated PG 18 WAL backup and rotating control_epoch invalidates all pre-restore worker sessions and marks restored in-flight external effects unknown.
- D04-G14: Reconciliation reconciles missing S3 artifacts and live Stripe subscription states without automatic blind replay of post-backup effects.
- **Verification Harness:** `tests/cloud/pitr_control_epoch_reconcile_test.go` (`evidence/day-04/d04-g14/result.json`).

## `D04-G15` — Temporal Functional Comparison & Console Playwright WCAG/8-State E2E
- D04-G15: Independent Temporal comparison benchmark runs identically sized synthetic workloads and produces non-equivalent feature and COGS tables without wrapping Temporal inside Cadelora.
- D04-G15: Playwright E2E verifies all 8 UI states (loading, empty, partial, stale, unknown, error, conflict, forbidden), WCAG keyboard focus traps, and zero localStorage auth tokens.
- **Verification Harness:** `experiments/temporal-comparison/compare_test.go` & `apps/console/e2e/matrix.spec.ts` (`evidence/day-04/d04-g15/result.json`).
