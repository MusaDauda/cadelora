CREATE INDEX IF NOT EXISTS idx_audit_org_created ON cadelora.audit_log(org_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_org_action ON cadelora.audit_log(org_id, action, created_at DESC);
