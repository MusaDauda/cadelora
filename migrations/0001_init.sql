-- Cadelora core schema (initial production schema)
CREATE SCHEMA IF NOT EXISTS cadelora;
SET search_path TO cadelora, public;

CREATE TABLE IF NOT EXISTS orgs (
  org_id UUID PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  region TEXT NOT NULL DEFAULT 'us-east-1',
  plan TEXT NOT NULL DEFAULT 'pro',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS users (
  user_id TEXT PRIMARY KEY, -- Clerk user id
  email TEXT NOT NULL,
  name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS org_members (
  org_id UUID NOT NULL REFERENCES orgs(org_id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('owner','admin','developer','operator','billing','viewer')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (org_id, user_id)
);

CREATE TABLE IF NOT EXISTS queues (
  queue_id UUID PRIMARY KEY,
  org_id UUID NOT NULL REFERENCES orgs(org_id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  paused BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (org_id, name)
);

CREATE TABLE IF NOT EXISTS jobs (
  job_id UUID PRIMARY KEY,
  org_id UUID NOT NULL REFERENCES orgs(org_id) ON DELETE CASCADE,
  queue_id UUID NOT NULL REFERENCES queues(queue_id),
  task TEXT NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL CHECK (status IN ('scheduled','ready','leased','retry_wait','succeeded','failed','cancelled','dead_lettered','held')),
  attempt_count INT NOT NULL DEFAULT 0,
  max_attempts INT NOT NULL DEFAULT 5,
  idempotency_key TEXT,
  business_key TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (org_id, idempotency_key)
);

CREATE TABLE IF NOT EXISTS attempts (
  attempt_id UUID PRIMARY KEY,
  job_id UUID NOT NULL REFERENCES jobs(job_id) ON DELETE CASCADE,
  attempt_no INT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('leased','running','succeeded','failed','lease_expired','cancelled')),
  worker_id TEXT,
  fencing_token BIGINT NOT NULL,
  control_epoch BIGINT NOT NULL DEFAULT 1,
  lease_expires_at TIMESTAMPTZ,
  started_at TIMESTAMPTZ,
  finished_at TIMESTAMPTZ,
  error_class TEXT,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (job_id, attempt_no)
);

CREATE TABLE IF NOT EXISTS events (
  event_id BIGSERIAL PRIMARY KEY,
  org_id UUID NOT NULL REFERENCES orgs(org_id) ON DELETE CASCADE,
  job_id UUID REFERENCES jobs(job_id) ON DELETE CASCADE,
  attempt_id UUID REFERENCES attempts(attempt_id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_events_job ON events(job_id, created_at);

CREATE TABLE IF NOT EXISTS actions (
  action_id UUID PRIMARY KEY,
  org_id UUID NOT NULL REFERENCES orgs(org_id) ON DELETE CASCADE,
  job_id UUID NOT NULL REFERENCES jobs(job_id) ON DELETE CASCADE,
  attempt_id UUID REFERENCES attempts(attempt_id),
  action_key TEXT NOT NULL,
  kind TEXT NOT NULL,
  summary TEXT,
  status TEXT NOT NULL CHECK (status IN ('pending','applied','absent','replayed','failed')),
  evidence JSONB NOT NULL DEFAULT '{}'::jsonb,
  resolved_by TEXT,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (org_id, action_key)
);

CREATE TABLE IF NOT EXISTS audit_log (
  audit_id BIGSERIAL PRIMARY KEY,
  org_id UUID REFERENCES orgs(org_id) ON DELETE CASCADE,
  actor_type TEXT NOT NULL,
  actor_id TEXT,
  action TEXT NOT NULL,
  target_type TEXT,
  target_id TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS schedules (
  schedule_id UUID PRIMARY KEY,
  org_id UUID NOT NULL REFERENCES orgs(org_id) ON DELETE CASCADE,
  queue_id UUID NOT NULL REFERENCES queues(queue_id),
  name TEXT NOT NULL,
  task TEXT NOT NULL,
  cron TEXT NOT NULL,
  timezone TEXT NOT NULL DEFAULT 'UTC',
  enabled BOOLEAN NOT NULL DEFAULT true,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  next_run_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS batches (
  batch_id UUID PRIMARY KEY,
  org_id UUID NOT NULL REFERENCES orgs(org_id) ON DELETE CASCADE,
  queue_id UUID NOT NULL REFERENCES queues(queue_id),
  name TEXT NOT NULL,
  task TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'running',
  total INT NOT NULL DEFAULT 0,
  succeeded INT NOT NULL DEFAULT 0,
  failed INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sandboxes (
  sandbox_id UUID PRIMARY KEY,
  org_id UUID NOT NULL REFERENCES orgs(org_id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('short','full')),
  provider TEXT NOT NULL DEFAULT 'archil',
  status TEXT NOT NULL DEFAULT 'running',
  runtime TEXT,
  cost_micros BIGINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  stopped_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS ai_connections (
  connection_id UUID PRIMARY KEY,
  org_id UUID NOT NULL REFERENCES orgs(org_id) ON DELETE CASCADE,
  provider TEXT NOT NULL,
  name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'connected',
  policy_mode TEXT NOT NULL DEFAULT 'standard',
  last_used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
