-- Replace the unused placeholder table from 0001 with the provider-backed sandbox schema.
DROP TABLE IF EXISTS cadelora.sandboxes;

CREATE TABLE cadelora.sandboxes (
  sandbox_id UUID PRIMARY KEY,
  org_id UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE CASCADE,
  provider TEXT NOT NULL DEFAULT 'archil',
  provider_ref TEXT NOT NULL,
  name TEXT NOT NULL,
  base_image TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending',
  vcpu_count INT NOT NULL,
  mem_size_mib INT NOT NULL,
  region TEXT NOT NULL DEFAULT '',
  created_by TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_active_at TIMESTAMPTZ,
  deleted_at TIMESTAMPTZ,
  UNIQUE (org_id, name)
);
CREATE INDEX idx_sandboxes_org ON cadelora.sandboxes(org_id, created_at DESC);
