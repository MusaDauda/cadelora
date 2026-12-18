-- Artifact upload intents and metadata (bytes live in the configured artifact store)
CREATE TABLE IF NOT EXISTS cadelora.artifacts (
  artifact_id UUID PRIMARY KEY,
  org_id UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE CASCADE,
  job_id UUID REFERENCES cadelora.jobs(job_id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  media_type TEXT NOT NULL DEFAULT 'application/octet-stream',
  byte_count BIGINT NOT NULL CHECK (byte_count >= 0 AND byte_count <= 10485760),
  declared_sha256 TEXT NOT NULL CHECK (declared_sha256 ~ '^[0-9a-f]{64}$'),
  verified_sha256 TEXT,
  provider TEXT NOT NULL DEFAULT 'local',
  state TEXT NOT NULL DEFAULT 'staging' CHECK (state IN ('staging','ready','deleted')),
  created_by TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ready_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_artifacts_org_created ON cadelora.artifacts(org_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_artifacts_job ON cadelora.artifacts(job_id);
