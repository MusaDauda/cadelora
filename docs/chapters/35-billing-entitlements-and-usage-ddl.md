# Sovereign 5-Table Stripe Billing, Entitlements and Usage DDL

Cadelora implements the canonical commercial billing schema from `SOVEREIGN_BILLING_PATTERN.md` directly inside PostgreSQL 18 (`tb` schema). All monetary quantities use integer minor units (`BIGINT`) paired with `CHAR(3)` ISO-4217 currency codes. Every org-scoped billing table enforces `FORCE ROW LEVEL SECURITY` and is accessed exclusively by the `cadelora_billing` role (or read-only projections via `cadelora_api`/`cadelora_audit_ro`).

## 1. Canonical Five Billing Tables + Webhook Inbox

```sql
CREATE TABLE cadelora.billing_customers (
  org_id               UUID PRIMARY KEY REFERENCES cadelora.orgs(org_id) ON DELETE RESTRICT,
  stripe_customer_id   TEXT UNIQUE NOT NULL,
  billing_email        TEXT NOT NULL,
  billing_country      CHAR(2) NULL,
  currency             CHAR(3) NOT NULL DEFAULT 'USD',
  tax_exempt_status    TEXT NOT NULL DEFAULT 'none'
                         CHECK (tax_exempt_status IN ('none', 'exempt', 'reverse')),
  tax_id_type          TEXT NULL,
  tax_id_value         TEXT NULL,
  tax_id_verified      BOOLEAN NOT NULL DEFAULT FALSE,
  default_txcd         TEXT NOT NULL DEFAULT 'txcd_10103001',
  last_stripe_event_ts TIMESTAMPTZ NOT NULL DEFAULT '1970-01-01T00:00:00Z',
  anonymized_at        TIMESTAMPTZ NULL,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE cadelora.subscriptions (
  subscription_id        UUID PRIMARY KEY,
  org_id                 UUID UNIQUE NOT NULL REFERENCES cadelora.billing_customers(org_id) ON DELETE CASCADE,
  stripe_subscription_id TEXT UNIQUE NULL,
  plan_tier              TEXT NOT NULL CHECK (plan_tier IN ('free', 'pro', 'team', 'enterprise')),
  entitlement_state      TEXT NOT NULL CHECK (entitlement_state IN (
                           'FREE',
                           'TRIALING',
                           'ACTIVE',
                           'PAST_DUE_GRACE',
                           'RESTRICTED_DOWNGRADED',
                           'DISPUTE_HOLD',
                           'CANCELED_END_OF_PERIOD',
                           'CANCELED_TERMINATED',
                           'UNKNOWN_RECONCILING'
                         )),
  billing_interval       TEXT NOT NULL CHECK (billing_interval IN ('month', 'year')),
  currency               CHAR(3) NOT NULL DEFAULT 'USD',
  unit_amount_minor      BIGINT NOT NULL DEFAULT 0 CHECK (unit_amount_minor >= 0),
  seat_count             INT NOT NULL DEFAULT 1 CHECK (seat_count >= 1),
  current_period_start   TIMESTAMPTZ NOT NULL,
  current_period_end     TIMESTAMPTZ NOT NULL,
  trial_ends_at          TIMESTAMPTZ NULL,
  grace_ends_at          TIMESTAMPTZ NULL,
  dunning_stage_sent     INT NOT NULL DEFAULT 0 CHECK (dunning_stage_sent BETWEEN 0 AND 4),
  cancel_at_period_end   BOOLEAN NOT NULL DEFAULT FALSE,
  last_stripe_event_ts   TIMESTAMPTZ NOT NULL DEFAULT '1970-01-01T00:00:00Z',
  version                INT NOT NULL DEFAULT 1,
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_cadelora_subs_state_grace
  ON cadelora.subscriptions (entitlement_state, grace_ends_at);

CREATE TABLE cadelora.entitlement_quotas (
  org_id                 UUID PRIMARY KEY REFERENCES cadelora.billing_customers(org_id) ON DELETE CASCADE,
  max_seats              INT NOT NULL CHECK (max_seats >= 1),
  max_concurrency        INT NOT NULL CHECK (max_concurrency >= 1),
  included_units_month   BIGINT NOT NULL CHECK (included_units_month >= 0), -- worker-seconds (e.g. 2500 min = 150000 sec)
  overage_unit_minor     BIGINT NOT NULL DEFAULT 0 CHECK (overage_unit_minor >= 0),
  cap_mode               TEXT NOT NULL CHECK (cap_mode IN ('hard_cap', 'soft_cap')),
  soft_cap_minor         BIGINT NULL CHECK (soft_cap_minor IS NULL OR soft_cap_minor >= 0),
  retention_days         INT NOT NULL CHECK (retention_days >= 1),
  sso_enabled            BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Immutable metered usage events (unit = worker-seconds; 60 worker-seconds = 1 worker-minute)
CREATE TABLE cadelora.usage_events (
  usage_event_id         UUID PRIMARY KEY,
  org_id                 UUID NOT NULL REFERENCES cadelora.billing_customers(org_id) ON DELETE RESTRICT,
  idempotency_key        TEXT NOT NULL,
  metric_code            TEXT NOT NULL DEFAULT 'worker_seconds',
  period_month           CHAR(7) NOT NULL, -- YYYY-MM
  billable_units         BIGINT NOT NULL CHECK (billable_units >= 0),
  billed_reason          TEXT NOT NULL CHECK (billed_reason IN (
                           'metered_usage',
                           'included_allowance',
                           'idempotent_replay_free',
                           'cancelled_free',
                           'cached_free',
                           'system_error_free'
                         )),
  cogs_micros            BIGINT NOT NULL DEFAULT 0 CHECK (cogs_micros >= 0),
  currency               CHAR(3) NOT NULL DEFAULT 'USD',
  unit_price_minor       BIGINT NOT NULL DEFAULT 0 CHECK (unit_price_minor >= 0),
  stripe_meter_event_id  TEXT NULL,
  created_at             TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (org_id, metric_code, idempotency_key)
);
CREATE INDEX idx_cadelora_usage_org_month
  ON cadelora.usage_events (org_id, metric_code, period_month);

CREATE TABLE cadelora.usage_rollups (
  org_id                 UUID NOT NULL REFERENCES cadelora.billing_customers(org_id) ON DELETE RESTRICT,
  metric_code            TEXT NOT NULL DEFAULT 'worker_seconds',
  period_month           CHAR(7) NOT NULL,
  total_billable_units   BIGINT NOT NULL DEFAULT 0 CHECK (total_billable_units >= 0),
  total_free_units       BIGINT NOT NULL DEFAULT 0 CHECK (total_free_units >= 0),
  total_cogs_micros      BIGINT NOT NULL DEFAULT 0 CHECK (total_cogs_micros >= 0),
  alert_70_sent_at       TIMESTAMPTZ NULL,
  alert_85_sent_at       TIMESTAMPTZ NULL,
  alert_95_sent_at       TIMESTAMPTZ NULL,
  spike_alert_sent_at    TIMESTAMPTZ NULL,
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (org_id, metric_code, period_month)
);

-- Cluster-wide webhook inbox (no browser/tenant role access; owned by cadelora_billing)
CREATE TABLE cadelora.billing_webhook_events (
  stripe_event_id        TEXT PRIMARY KEY,
  event_type             TEXT NOT NULL,
  stripe_created_at      TIMESTAMPTZ NOT NULL,
  payload_sha256         CHAR(64) NOT NULL,
  outcome                TEXT NOT NULL CHECK (outcome IN ('APPLIED', 'IGNORED_STALE', 'IGNORED_DUPLICATE', 'FAILED')),
  error_detail           TEXT NULL,
  processed_at           TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

## 2. Mandatory Billing `FORCE ROW LEVEL SECURITY` Policies

```sql
ALTER TABLE cadelora.billing_customers  ENABLE ROW LEVEL SECURITY;
ALTER TABLE cadelora.billing_customers  FORCE ROW LEVEL SECURITY;
ALTER TABLE cadelora.subscriptions      ENABLE ROW LEVEL SECURITY;
ALTER TABLE cadelora.subscriptions      FORCE ROW LEVEL SECURITY;
ALTER TABLE cadelora.entitlement_quotas ENABLE ROW LEVEL SECURITY;
ALTER TABLE cadelora.entitlement_quotas FORCE ROW LEVEL SECURITY;
ALTER TABLE cadelora.usage_events       ENABLE ROW LEVEL SECURITY;
ALTER TABLE cadelora.usage_events       FORCE ROW LEVEL SECURITY;
ALTER TABLE cadelora.usage_rollups      ENABLE ROW LEVEL SECURITY;
ALTER TABLE cadelora.usage_rollups      FORCE ROW LEVEL SECURITY;

CREATE POLICY org_isolation_billing_customers ON cadelora.billing_customers
  USING (org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid)
  WITH CHECK (org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid);

CREATE POLICY org_isolation_subscriptions ON cadelora.subscriptions
  USING (org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid)
  WITH CHECK (org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid);

CREATE POLICY org_isolation_entitlement_quotas ON cadelora.entitlement_quotas
  USING (org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid)
  WITH CHECK (org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid);

CREATE POLICY org_isolation_usage_events ON cadelora.usage_events
  USING (org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid)
  WITH CHECK (org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid);

CREATE POLICY org_isolation_usage_rollups ON cadelora.usage_rollups
  USING (org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid)
  WITH CHECK (org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid);
```

## 3. Worker-Second Accounting Precision, Tax Retention & Role Privileges

1. **Worker-Second Granularity (`metric_code = 'worker_seconds'`):** Storing `billable_units` in integer worker-seconds (`2,500` worker-minutes = `150,000` worker-seconds; `25,000` worker-minutes = `1,500,000` worker-seconds) eliminates fractional rounding drift on sub-minute tasks while computing Stripe Billing Meter rollups cleanly via integer division.
2. **Seven-Year Tax Reference Retention:** On GDPR account erasure (`cadelora.orgs.erasure_state = 'erased'`), `cadelora.billing_customers` strips `billing_email`, `tax_id_value`, and name while retaining `org_id`, opaque `stripe_customer_id`, `billing_country`, `currency`, and anonymized `cadelora.usage_events` for statutory 7-year accounting audits.
3. **Strict Role Privileges:** `cadelora_worker` has zero PG credentials; `cadelora_api` holds `SELECT` only on `cadelora.subscriptions` and `cadelora.entitlement_quotas`; `cadelora_billing` exclusively writes `cadelora.billing_customers`, `cadelora.subscriptions`, `cadelora.entitlement_quotas`, `cadelora.usage_events`, `cadelora.usage_rollups`, and `cadelora.billing_webhook_events`.

## 4. Atomic Usage Rollup & Threshold Alert SQL (`internal/store/postgres/usage_repo.go`)

```go
package postgres

import (
	"context"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
)

type UsageInsertCmd struct {
	UsageEventID   uuid.UUID
	OrgID          uuid.UUID
	IdempotencyKey string
	PeriodMonth    string
	BillableUnits  int64
	BilledReason   string
	COGSMicros     int64
	UnitPriceMinor int64
}

// RecordUsageAndRollup inserts an immutable usage event idempotently and updates
// cadelora.usage_rollups only if the event was not already recorded.
func RecordUsageAndRollup(ctx context.Context, tx pgx.Tx, cmd UsageInsertCmd) (int64, bool, error) {
	const insertEvent = `
		INSERT INTO cadelora.usage_events (
			usage_event_id, org_id, idempotency_key, metric_code,
			period_month, billable_units, billed_reason, cogs_micros,
			currency, unit_price_minor
		)
		VALUES ($1, $2, $3, 'worker_seconds', $4, $5, $6, $7, 'USD', $8)
		ON CONFLICT (org_id, metric_code, idempotency_key) DO NOTHING
		RETURNING usage_event_id`

	var insertedID uuid.UUID
	err := tx.QueryRow(ctx, insertEvent,
		cmd.UsageEventID, cmd.OrgID, cmd.IdempotencyKey, cmd.PeriodMonth,
		cmd.BillableUnits, cmd.BilledReason, cmd.COGSMicros, cmd.UnitPriceMinor,
	).Scan(&insertedID)
	if err == pgx.ErrNoRows {
		return 0, false, nil // idempotent replay: do not double-count rollup!
	}
	if err != nil {
		return 0, false, err
	}

	var freeUnits int64
	if cmd.BilledReason == "system_error_free" || cmd.BilledReason == "cancelled_free" || cmd.BilledReason == "idempotent_replay_free" {
		freeUnits = cmd.BillableUnits
	}

	const upsertRollup = `
		INSERT INTO cadelora.usage_rollups (
			org_id, metric_code, period_month, total_billable_units, total_free_units, total_cogs_micros
		)
		VALUES ($1, 'worker_seconds', $2, $3, $4, $5)
		ON CONFLICT (org_id, metric_code, period_month) DO UPDATE
		SET total_billable_units = cadelora.usage_rollups.total_billable_units + EXCLUDED.total_billable_units,
		    total_free_units     = cadelora.usage_rollups.total_free_units + EXCLUDED.total_free_units,
		    total_cogs_micros    = cadelora.usage_rollups.total_cogs_micros + EXCLUDED.total_cogs_micros,
		    updated_at           = now()
		RETURNING total_billable_units`

	var newTotal int64
	err = tx.QueryRow(ctx, upsertRollup,
		cmd.OrgID, cmd.PeriodMonth, cmd.BillableUnits, freeUnits, cmd.COGSMicros,
	).Scan(&newTotal)
	return newTotal, true, err
}
```
