ALTER TABLE cadelora.usage_rollups ADD COLUMN IF NOT EXISTS overage_seconds BIGINT NOT NULL DEFAULT 0;
ALTER TABLE cadelora.usage_rollups ADD COLUMN IF NOT EXISTS overage_cost_cents BIGINT NOT NULL DEFAULT 0;
