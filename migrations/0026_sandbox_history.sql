ALTER TABLE cadelora.sandboxes ADD COLUMN IF NOT EXISTS stopped_at TIMESTAMPTZ;
ALTER TABLE cadelora.sandboxes ADD COLUMN IF NOT EXISTS deleted_by TEXT;
