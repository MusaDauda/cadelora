CREATE SEQUENCE IF NOT EXISTS cadelora.fencing_token_seq AS BIGINT START 1;

CREATE INDEX IF NOT EXISTS idx_jobs_claim
  ON cadelora.jobs (queue_id, created_at)
  WHERE status IN ('ready', 'retry_wait');

CREATE INDEX IF NOT EXISTS idx_attempts_lease
  ON cadelora.attempts (lease_expires_at)
  WHERE status IN ('leased', 'running');
