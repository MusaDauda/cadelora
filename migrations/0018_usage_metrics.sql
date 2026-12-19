ALTER TABLE cadelora.sandboxes ADD COLUMN IF NOT EXISTS metered_vcpu_seconds BIGINT NOT NULL DEFAULT 0;
ALTER TABLE cadelora.sandboxes ADD COLUMN IF NOT EXISTS metered_cost_cents BIGINT NOT NULL DEFAULT 0;

ALTER TABLE cadelora.usage_events ADD COLUMN IF NOT EXISTS metric_code TEXT NOT NULL DEFAULT 'worker_seconds';
ALTER TABLE cadelora.usage_events ADD COLUMN IF NOT EXISTS sandbox_id UUID REFERENCES cadelora.sandboxes(sandbox_id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_usage_events_org_metric ON cadelora.usage_events(org_id, metric_code, created_at);

ALTER TABLE cadelora.usage_rollups ADD COLUMN IF NOT EXISTS sandbox_seconds BIGINT NOT NULL DEFAULT 0;
ALTER TABLE cadelora.usage_rollups ADD COLUMN IF NOT EXISTS sandbox_cost_cents BIGINT NOT NULL DEFAULT 0;
