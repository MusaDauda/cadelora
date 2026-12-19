ALTER TABLE cadelora.worker_tokens
  ADD COLUMN IF NOT EXISTS queue_id UUID REFERENCES cadelora.queues(queue_id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_worker_tokens_queue ON cadelora.worker_tokens(queue_id);

CREATE TABLE IF NOT EXISTS cadelora.workers (
  org_id UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE CASCADE,
  worker_id TEXT NOT NULL,
  queue_id UUID REFERENCES cadelora.queues(queue_id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','draining','stopped')),
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (org_id, worker_id)
);

CREATE INDEX IF NOT EXISTS idx_workers_org_seen ON cadelora.workers(org_id, last_seen_at DESC);
