-- Notification endpoints and delivery outbox
CREATE TABLE IF NOT EXISTS cadelora.notification_endpoints (
  endpoint_id UUID PRIMARY KEY,
  org_id UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('webhook','email')),
  name TEXT NOT NULL,
  target TEXT NOT NULL,
  events TEXT[] NOT NULL DEFAULT ARRAY['run.succeeded','run.dead_lettered','action.pending'],
  secret_ciphertext BYTEA,
  enabled BOOLEAN NOT NULL DEFAULT true,
  created_by TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_notification_endpoints_org ON cadelora.notification_endpoints(org_id, created_at DESC);

CREATE TABLE IF NOT EXISTS cadelora.notification_deliveries (
  delivery_id UUID PRIMARY KEY,
  org_id UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE CASCADE,
  endpoint_id UUID NOT NULL REFERENCES cadelora.notification_endpoints(endpoint_id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  payload JSONB NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','sending','delivered','failed','dead')),
  attempts INT NOT NULL DEFAULT 0,
  next_attempt_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  locked_until TIMESTAMPTZ,
  last_error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  delivered_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_notification_deliveries_due ON cadelora.notification_deliveries(status, next_attempt_at);
CREATE INDEX IF NOT EXISTS idx_notification_deliveries_org ON cadelora.notification_deliveries(org_id, created_at DESC);
