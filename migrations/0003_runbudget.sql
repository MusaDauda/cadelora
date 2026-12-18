CREATE TABLE IF NOT EXISTS cadelora.org_entitlements (
  org_id UUID PRIMARY KEY REFERENCES cadelora.orgs(org_id) ON DELETE CASCADE,
  plan TEXT NOT NULL DEFAULT 'pro',
  state TEXT NOT NULL DEFAULT 'active',
  included_worker_seconds BIGINT NOT NULL DEFAULT 7200,
  cap_mode TEXT NOT NULL DEFAULT 'soft_cap' CHECK (cap_mode IN ('hard_cap', 'soft_cap')),
  max_concurrency INT NOT NULL DEFAULT 5,
  spend_cap_cents BIGINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS cadelora.usage_events (
  usage_event_id BIGSERIAL PRIMARY KEY,
  org_id UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE CASCADE,
  job_id UUID REFERENCES cadelora.jobs(job_id) ON DELETE SET NULL,
  attempt_id UUID REFERENCES cadelora.attempts(attempt_id) ON DELETE SET NULL,
  billed_reason TEXT NOT NULL,
  billable_seconds BIGINT NOT NULL DEFAULT 0,
  cost_cents BIGINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_usage_events_org_time ON cadelora.usage_events(org_id, created_at);

CREATE TABLE IF NOT EXISTS cadelora.usage_rollups (
  org_id UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE CASCADE,
  period_month DATE NOT NULL,
  used_worker_seconds BIGINT NOT NULL DEFAULT 0,
  billed_cents BIGINT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (org_id, period_month)
);

CREATE TABLE IF NOT EXISTS cadelora.run_budget_reservations (
  reservation_id UUID PRIMARY KEY,
  org_id UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE CASCADE,
  job_id UUID NOT NULL REFERENCES cadelora.jobs(job_id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (org_id, job_id)
);
CREATE INDEX IF NOT EXISTS idx_run_budget_reservations_active
  ON cadelora.run_budget_reservations (org_id, expires_at);

INSERT INTO cadelora.org_entitlements (org_id)
SELECT org_id FROM cadelora.orgs
ON CONFLICT (org_id) DO NOTHING;
