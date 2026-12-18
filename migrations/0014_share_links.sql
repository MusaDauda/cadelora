CREATE TABLE IF NOT EXISTS cadelora.share_links (
  share_id UUID PRIMARY KEY,
  org_id UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE CASCADE,
  job_id UUID NOT NULL REFERENCES cadelora.jobs(job_id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  prefix TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  created_by TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_accessed_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_share_links_org_job ON cadelora.share_links(org_id, job_id, created_at DESC);
