CREATE INDEX IF NOT EXISTS idx_audit_org_actor ON cadelora.audit_log(org_id, actor_id, created_at DESC);
