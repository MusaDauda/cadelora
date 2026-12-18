CREATE TABLE IF NOT EXISTS cadelora.attempt_logs (
  log_id BIGSERIAL PRIMARY KEY,
  org_id UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE CASCADE,
  job_id UUID NOT NULL REFERENCES cadelora.jobs(job_id) ON DELETE CASCADE,
  attempt_id UUID REFERENCES cadelora.attempts(attempt_id) ON DELETE SET NULL,
  level TEXT NOT NULL DEFAULT 'info',
  line TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_attempt_logs_job_time ON cadelora.attempt_logs(job_id, created_at);
