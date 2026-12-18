-- Tenant/action identity and indexes
ALTER TABLE cadelora.actions DROP CONSTRAINT IF EXISTS actions_org_id_action_key_key;
CREATE UNIQUE INDEX IF NOT EXISTS idx_actions_job_key ON cadelora.actions(org_id, job_id, action_key);
CREATE INDEX IF NOT EXISTS idx_jobs_org_created ON cadelora.jobs(org_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_jobs_queue_status ON cadelora.jobs(queue_id, status);
CREATE INDEX IF NOT EXISTS idx_actions_org_created ON cadelora.actions(org_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_actions_job_status ON cadelora.actions(job_id, status);
CREATE INDEX IF NOT EXISTS idx_attempts_job_no ON cadelora.attempts(job_id, attempt_no DESC);

-- Every new org gets a default entitlement immediately.
CREATE OR REPLACE FUNCTION cadelora.create_default_entitlement()
RETURNS trigger AS $$
BEGIN
  INSERT INTO cadelora.org_entitlements (org_id)
  VALUES (NEW.org_id)
  ON CONFLICT (org_id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_org_default_entitlement ON cadelora.orgs;
CREATE TRIGGER trg_org_default_entitlement
AFTER INSERT ON cadelora.orgs
FOR EACH ROW EXECUTE FUNCTION cadelora.create_default_entitlement();

INSERT INTO cadelora.org_entitlements (org_id) SELECT org_id FROM cadelora.orgs ON CONFLICT (org_id) DO NOTHING;
