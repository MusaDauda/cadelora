# Cadelora Official Technical Resources & Verification Exercises
Use these primary specifications alongside the owning Cadelora blueprint chapters. External tutorials never override Cadelora's least-privilege SQL roles, `FORCE ROW LEVEL SECURITY`, zero-DB-credential worker rules, or Stripe webhook/COGS hard-cap invariants. Record completed exercise artifacts under `docs/learning/` in the future application repository using synthetic test data only.

## 1. Go 1.24+ Concurrency, Contexts & Database Pools
- **Official References:** [Effective Go](https://go.dev/doc/effective_go), [Go Modules Dependency Management](https://go.dev/doc/modules/managing-dependencies), and [jackc/pgxpool v5 API](https://pkg.go.dev/github.com/jackc/pgx/v5/pgxpool) (verified reference baseline 2026-11).
- **Cadelora Application:** Governs worker goroutine ownership, graceful drain budgets (`Chapter 71`), and `BeforeConnect` IAM/TLS rotation (`Chapter 81`).
- **Hands-On Exercise:** Diagram the two goroutines owning a claimed attempt—the handler execution goroutine and the lease-heartbeat goroutine—showing exact channel close ownership and `context.WithDeadline` propagation when `Heartbeat` returns `should_cancel = true`. Identify one blocking I/O syscall that cannot be preempted solely by cancelling a Go `context.Context`.
- **Expected Artifact:** `docs/learning/worker-goroutine-lifecycle.md` with shutdown sequence proof.

## 2. PostgreSQL 18 Explicit Locking, RLS & Five-Role Isolation
- **Official References:** [PostgreSQL 18 Explicit Locking](https://www.postgresql.org/docs/18/explicit-locking.html) and [PostgreSQL 18 Row Security Policies](https://www.postgresql.org/docs/18/ddl-rowsecurity.html).
- **Cadelora Application:** Governs global lock ranking in `ClaimWork` / `CompleteAttempt` / `Reaper` (`Chapters 33, 40, 41`) and `NOBYPASSRLS` tenant isolation (`SET LOCAL app.current_org_id`).
- **Hands-On Exercise:** Trace a concurrent race between `CompleteAttempt` (valid fence) and `ReaperSweep` (expired lease check) on the same `cadelora.attempts` row. List the exact `SELECT ... FOR UPDATE` lock order, what `ReaperSweep` re-reads after lock acquisition, and why `SKIP LOCKED` cannot guarantee global cross-tenant fairness without Deficit Round-Robin (`cadelora.tenant_dispatch_deficits`).
- **Expected Artifact:** Two-column transaction timeline proving zero double-completion and zero capacity leak.

## 3. gRPC Deadlines, Protobuf Presence & Cross-Language SDKs
- **Official References:** [gRPC Deadlines](https://grpc.io/docs/guides/deadlines/), [gRPC Status Codes](https://grpc.io/docs/guides/status-codes/), [Proto3 Field Presence](https://protobuf.dev/programming-guides/field_presence/), [ProtoJSON Mapping](https://protobuf.dev/programming-guides/json/), and [Buf v2 Configuration](https://buf.build/docs/configuration/v2/buf-gen-yaml/).
- **Cadelora Application:** Governs `cadelora.v1` contracts (`Chapters 64–65`) on `:18090`, separating transport `DEADLINE_EXCEEDED` from durable `job.deadline_at`.
- **Hands-On Exercise:** Inject a `10ms` client transport timeout on `AdmitJob` after the PostgreSQL commit succeeds. Verify the Go, Python, and TypeScript SDKs surface `acceptance_unknown`, retry with the **exact same** `idempotency_key` + `business_key`, and recover the original `CommandReceipt` and `int64` `fencing_token` (`> Number.MAX_SAFE_INTEGER` in TypeScript as a decimal string).
- **Expected Artifact:** Cross-language precision and retry test vector log.

## 4. Stripe Checkout, Tax, Restricted Keys & Webhook Idempotency
- **Official References:** [Stripe Checkout Sessions API](https://docs.stripe.com/api/checkout/sessions/create), [Stripe Billing Meter Events](https://docs.stripe.com/api/billing/meter-event), [Stripe Webhook Signature Verification](https://docs.stripe.com/webhooks/signature), and [Stripe Restricted API Keys](https://docs.stripe.com/keys#limit-access).
- **Cadelora Application:** Governs `SOVEREIGN_BILLING_PATTERN.md` implementation in `Chapters 10, 35, 42, 44, 62` using `StripeClient` (`2026-10-28.endive`), `automatic_tax: { enabled: true }`, `txcd_10103001`, and `invoices.createPreview`.
- **Hands-On Exercise:** Replay out-of-order `invoice.paid` (`t=200`) followed by stale `invoice.payment_failed` (`t=100`) against `POST /api/v1/webhooks/stripe` using `stripe-mock` (`:4111`). Verify `cadelora.billing_webhook_events` records `outcome = 'IGNORED_STALE'` and `cadelora.subscriptions` remains `ACTIVE` because `event.created < last_stripe_event_ts`.
- **Expected Artifact:** Webhook idempotency and monotonic timestamp test report.

## 5. NATS JetStream Outbox, OpenTelemetry & Kubernetes Disruption
- **Official References:** [NATS JetStream Documentation](https://docs.nats.io/nats-concepts/jetstream), [OpenTelemetry Go SDK](https://opentelemetry.io/docs/languages/go/), [Kubernetes Pod Lifecycle](https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/), and [Kubernetes Pod Security Standards](https://kubernetes.io/docs/concepts/security/pod-security-standards/).
- **Cadelora Application:** Governs transactional email outbox (`Chapter 36`), OTel scrubbing (`Chapter 83`), and EKS `restricted` PSS + `90s` termination grace (`Chapter 81`).
- **Hands-On Exercise:** Trace a `SIGTERM` pod eviction during an active attempt (`15s` `preStop`, `60s` worker drain, `15s` safety margin). Explain the difference between graceful worker `DrainInstance` vs. abrupt node power-off (`SIGKILL`) recovered solely by lease expiration and downstream `fencing_token` rejection.
- **Expected Artifact:** Termination budget timeline and `NetworkPolicy` allow/deny matrix.

## 6. Temporal Functional Comparison & Buy-vs-Build Analysis
- **Official References:** [Temporal CLI Server Reference](https://docs.temporal.io/cli/command-reference/server), [Temporal Go Activity Timeouts](https://docs.temporal.io/develop/go/activities/timeouts), and [Temporal Workflow Cancellation](https://docs.temporal.io/develop/go/workflows/cancellation).
- **Cadelora Application:** Governs the independent functional comparison harness (`Chapter 80`).
- **Hands-On Exercise:** Map a Cadelora fenced job attempt + `RunBudget` budget check + DRR weighted queue into Temporal constructs and document exactly where deterministic workflow replay vs. PostgreSQL ACID lease tables diverge operationally.
- **Expected Artifact:** Non-equivalent features matrix with concrete operational TCO notes.

## 7. WebAuthn Passkeys, WCAG 2.1 AA Accessibility & Intl Precision
- **Official References:** [W3C Web Authentication Level 2](https://www.w3.org/TR/webauthn-2/), [W3C WCAG 2.1 Quick Reference](https://www.w3.org/WAI/WCAG21/quickref/), and [MDN Intl.NumberFormat](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat).
- **Cadelora Application:** Governs step-up User Verification (`Chapter 34`), 8-state console accessibility (`Chapters 50–51`), and zero-decimal/three-decimal minor currency formatting.
- **Hands-On Exercise:** Verify keyboard focus trapping inside `ConfirmTypedModal` during an unknown-effect redrive, confirm `formatMinorCurrency` across `USD`, `JPY`, and `KWD`, and prove that zero auth tokens exist in `window.localStorage` or `window.sessionStorage`.
- **Expected Artifact:** Accessibility audit checklist and `Intl` formatting test vector output.

## 8. Teach-Back Verification Prompts
Before certifying an implementation slice, an engineer should be able to answer each prompt by pointing to implemented SQL predicates, Go handlers, and test observations:
1. Why can one accepted `CompleteAttempt` result coexist with two physical downstream effect calls, and how does `fencing_token` + `effect_key` mitigate duplicate mutation?
2. Why does `RunBudget` reserve concurrency slots in Redis **and** reconcile billable worker-minutes in PostgreSQL `cadelora.usage_events`?
3. Why must `cadelora_worker` processes possess zero PostgreSQL credentials while `cadelora_api` enforces `NOBYPASSRLS` + `SET LOCAL app.current_org_id`?
4. Why does a stale `invoice.payment_failed` webhook delivered after `invoice.paid` fail to regress `entitlement_state` back to `PAST_DUE_GRACE`?
5. Why does `POST /api/v1/orgs/me/erasure-request` delete payloads/artifacts across PG, MinIO, and Redis while retaining anonymized `cadelora.usage_events` / invoice tax pointers for 7 years?
6. Why must `CancelJob`, billing visibility, Stripe Customer Portal, MFA, and data exports remain functional even in `RESTRICTED_DOWNGRADED` or `DISPUTE_HOLD`?
7. Why does rotating `cadelora.installation_control.control_epoch` during a PostgreSQL WAL PITR restore protect downstream systems even if `cadelora.fencing_seq` rolled backward to a pre-crash number?
8. Why does `ClaimWork` store `cadelora.claim_requests` keyed by `claim_request_id` instead of treating gRPC transport retries as fresh work requests?
9. Why does `AdmitJob` hash a canonical normalized struct (`CanonicalAdmitInput`) with explicit field presence bits rather than raw JSON or raw Protobuf bytes?
10. Why does `CompleteAttempt` acquire row locks in strict `tenant_capacity -> queue_capacity -> jobs -> attempts` order?
11. Why does `invoices.createPreview` execute server-side with `subscription_details.items` before rendering proration differences in the React billing dialog?
12. Why does `OperationsService.Ready` transition to `NOT_SERVING` for 15 seconds during `preStop` before `cadelora-api` closes active gRPC streams?
13. Why are `artifacts/{org_id}/{artifact_id}` keys constructed strictly from server-validated UUIDs without incorporating client-supplied filenames?
14. Why does `cadelora.rpc_operator_grants` bind `canonical_command_sha256` and `parent_authority_version` with a 2-minute TTL instead of passing browser session cookies to CLI tools?
