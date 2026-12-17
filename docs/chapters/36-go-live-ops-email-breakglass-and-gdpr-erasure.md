# Go-Live Operations: Email Outbox, 15m Break-Glass, Status & GDPR Erasure

Cadelora standardizes all customer-facing go-live operations under `internal/ops/` and PostgreSQL 18 (`tb` schema): transactional email delivery (`Outbox -> JetStream -> Postmark/AWS SES` in prod, `Mailpit` `:4025` locally), 15-minute dual-logged read-only support break-glass, public `/status` telemetry, clickwrap ToS/DPA acceptance, and verifiable multi-store GDPR erasure.

## 1. Transactional Email Outbox, Dual-Logged Audit and Break-Glass DDL

```sql
CREATE TABLE cadelora.outbox_events (
  outbox_id           UUID PRIMARY KEY,
  org_id              UUID NULL,
  aggregate_type      TEXT NOT NULL,
  aggregate_id        UUID NOT NULL,
  event_type          TEXT NOT NULL, -- email.verify | email.dunning_day1 | email.quota_85 | email.erasure_receipt
  dedupe_key          TEXT UNIQUE NOT NULL,
  payload_json        JSONB NOT NULL,
  state               TEXT NOT NULL DEFAULT 'pending' CHECK (state IN ('pending', 'published', 'failed')),
  attempt_count       INT NOT NULL DEFAULT 0,
  next_attempt_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  published_at        TIMESTAMPTZ NULL,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_cadelora_outbox_pending
  ON cadelora.outbox_events (next_attempt_at)
  WHERE state = 'pending';

-- Append-only customer-visible audit log (REVOKE UPDATE, DELETE enforced)
CREATE TABLE cadelora.audit_events (
  audit_id            UUID PRIMARY KEY,
  org_id              UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE RESTRICT,
  actor_kind          TEXT NOT NULL CHECK (actor_kind IN ('user', 'api_key', 'system', 'support_breakglass')),
  actor_id            TEXT NOT NULL,
  action              TEXT NOT NULL,
  target_kind         TEXT NOT NULL,
  target_id           TEXT NOT NULL,
  metadata_json       JSONB NOT NULL DEFAULT '{}'::jsonb,
  occurred_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_cadelora_audit_org_time
  ON cadelora.audit_events (org_id, occurred_at DESC);

-- Internal operator audit log + 15-minute support break-glass sessions
CREATE TABLE cadelora.operator_audit_events (
  op_audit_id         UUID PRIMARY KEY,
  operator_id         UUID NOT NULL,
  org_id              UUID NOT NULL,
  action              TEXT NOT NULL,
  reason              TEXT NOT NULL CHECK (length(reason) >= 12),
  occurred_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE cadelora.support_breakglass_sessions (
  breakglass_id       UUID PRIMARY KEY,
  operator_id         UUID NOT NULL,
  org_id              UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE RESTRICT,
  reason              TEXT NOT NULL CHECK (length(reason) >= 12),
  token_sha256        BYTEA NOT NULL UNIQUE CHECK (octet_length(token_sha256) = 32),
  read_only           BOOLEAN NOT NULL DEFAULT TRUE CHECK (read_only = TRUE),
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at          TIMESTAMPTZ NOT NULL,
  revoked_at          TIMESTAMPTZ NULL,
  CHECK (expires_at <= created_at + INTERVAL '15 minutes')
);

CREATE TABLE cadelora.erasure_requests (
  erasure_id          UUID PRIMARY KEY,
  org_id              UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE RESTRICT,
  requested_by        UUID NOT NULL,
  status              TEXT NOT NULL CHECK (status IN (
                        'accepted',
                        'redis_revoked',
                        'minio_purged',
                        'pg_purged',
                        'completed'
                      )),
  receipt_sha256      CHAR(64) NULL,
  requested_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at        TIMESTAMPTZ NULL
);

REVOKE UPDATE, DELETE, TRUNCATE ON cadelora.audit_events, cadelora.operator_audit_events FROM cadelora_api, cadelora_scheduler, cadelora_billing, cadelora_audit_ro;
```

## 2. Transactional Email Outbox Dispatcher (`Postmark` / `AWS SES` / `Mailpit`)

1. **Same-Transaction Guarantee:** Every email-triggering state change—signup verification, 70/85/95% + 3x spike quota warnings, Day 1/3/5/7 `PAST_DUE_GRACE` dunning notices, and GDPR deletion receipts—writes into `cadelora.outbox_events` inside the **same PostgreSQL ACID transaction** as the domain mutation.
2. **Never Return Secrets in HTTP Bodies:** Verification codes, password-reset tokens, and OTPs flow strictly through `cadelora.outbox_events` -> NATS JetStream (`cadelora.email.outbox`) -> adapter (`Postmark` / `AWS SES` in production, `Mailpit` SMTP `:4025` locally). HTTP APIs return `202 Accepted` with zero token echo.

```go
package ops

import (
	"context"
	"encoding/json"
	"time"
)

type EmailMessage struct {
	OutboxID    string            `json:"outbox_id"`
	ToAddress   string            `json:"to_address"`
	TemplateKey string            `json:"template_key"`
	Subject     string            `json:"subject"`
	Variables   map[string]string `json:"variables"`
}

type EmailAdapter interface {
	Send(ctx context.Context, msg EmailMessage) error
}

type OutboxRow struct {
	OutboxID    string
	EventType   string
	DedupeKey   string
	PayloadJSON json.RawMessage
	CreatedAt   time.Time
}

type OutboxPublisher interface {
	ClaimPendingOutbox(ctx context.Context, limit int) ([]OutboxRow, error)
	MarkPublished(ctx context.Context, outboxID string) error
	ScheduleRetry(ctx context.Context, outboxID string, nextAttemptAt time.Time) error
}
```

## 3. 15-Minute Dual-Logged Support Break-Glass Protocol

When diagnosing a customer ticket, an internal support operator CANNOT mutate jobs, trigger payouts, read decrypted user secrets, or impersonate indefinitely:
1. Operator authenticates with hardware/TOTP MFA and submits `POST /api/v1/admin/breakglass` with `{ org_id, reason }` (`len(reason) >= 12`).
2. Control plane mints a read-only token (`expires_at <= now() + 15 minutes`) using the `cadelora_audit_ro` PostgreSQL role.
3. **Dual Logging in One Transaction:** Inserts simultaneously into `cadelora.operator_audit_events` AND the customer's own `cadelora.audit_events` (`action = 'support.breakglass.started'`, visible immediately on `/settings/audit`).

```sql
-- Atomic dual-log transaction executed when minting 15-minute break-glass token
INSERT INTO cadelora.support_breakglass_sessions (
  breakglass_id, operator_id, org_id, reason, token_sha256, read_only, expires_at
) VALUES ($1, $2, $3, $4, $5, TRUE, now() + INTERVAL '15 minutes');

INSERT INTO cadelora.operator_audit_events (op_audit_id, operator_id, org_id, action, reason)
VALUES ($6, $2, $3, 'support.breakglass.started', $4);

INSERT INTO cadelora.audit_events (audit_id, org_id, actor_kind, actor_id, action, target_kind, target_id, metadata_json)
VALUES ($7, $3, 'support_breakglass', $2::text, 'support.breakglass.started', 'org', $3::text,
        jsonb_build_object('reason', $4, 'ttl_minutes', 15));
```

## 4. Public `GET /status` SLA Telemetry & Clickwrap Legal Consent

- **`GET /status`:** Unauthenticated endpoint returning component health (`api`, `grpc`, `postgres`, `redis`, `nats`, `minio`, `scheduler_heartbeat_lag_ms`, `stripe_webhook_queue_depth`), 30-day rolling uptime SLA, and incident feed without leaking tenant data.
- **Clickwrap Consent:** Registration requires `accept_tos: true` (`tos_version = "2026-11-01"`) and optional/Team+ `accept_dpa: true`, persisted atomically in `cadelora.orgs.tos_version`, `tos_accepted_at`, and `dpa_accepted_at`.

## 5. Multi-Store GDPR Erasure Cascade (`POST /api/v1/orgs/me/erasure-request`)

Never-paywalled self-serve org erasure executes across **all four stores** synchronously/idempotently:

```go
package application

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"fmt"
	"time"
)

type ErasureCascade interface {
	ExecuteOrgErasure(ctx context.Context, orgID, requestedBy string) (DeletionReceipt, error)
}

type DeletionReceipt struct {
	ErasureID      string    `json:"erasure_id"`
	OrgID          string    `json:"org_id"`
	RedisRevoked   bool      `json:"redis_revoked"`
	MinioObjects   int       `json:"minio_objects_deleted"`
	PgRowsPurged   int64     `json:"pg_rows_purged"`
	TaxRefRetained bool      `json:"tax_ref_retained"`
	ReceiptSHA256  string    `json:"receipt_sha256"`
	CompletedAt    time.Time `json:"completed_at"`
}

func ComputeErasureReceiptHash(orgID, erasureID string, completedAt time.Time) string {
	sum := sha256.Sum256([]byte(fmt.Sprintf("%s:%s:%s", orgID, erasureID, completedAt.UTC().Format(time.RFC3339Nano))))
	return hex.EncodeToString(sum[:])
}
```

1. **Redis (`:4379`):** Immediately revokes all active org sessions, API keys, worker instance tokens, and RPC grants, and clears cached quota counters.
2. **MinIO / S3 (`:4900`):** Lists and hard-deletes every object key under `artifacts/{org_id}/` and marks `cadelora.artifacts.state = 'purged'`.
3. **PostgreSQL (`:55004`):** Purges `cadelora.job_payloads.inline_bytes`, `cadelora.attempt_results.inline_output`, user emails/passkeys/TOTP secrets, and cancels active Stripe subscriptions via API (`cancel_at_period_end=false`).
4. **7-Year Tax Ledger Retention:** Anonymizes `cadelora.billing_customers.billing_email = 'erased-' || org_id || '@redacted.invalid'` and preserves opaque Stripe customer/invoice/tax IDs and `cadelora.usage_events` integer counts for statutory 7-year financial auditability.
