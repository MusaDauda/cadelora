-- Batch membership and schedule execution support
ALTER TABLE cadelora.jobs
  ADD COLUMN IF NOT EXISTS batch_id UUID REFERENCES cadelora.batches(batch_id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_jobs_batch ON cadelora.jobs(batch_id);
CREATE INDEX IF NOT EXISTS idx_schedules_due ON cadelora.schedules(enabled, next_run_at)
  WHERE enabled = true;
CREATE INDEX IF NOT EXISTS idx_batches_org_created ON cadelora.batches(org_id, created_at DESC);
