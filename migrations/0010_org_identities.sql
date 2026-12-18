-- Map external identity-provider organization IDs (for example Clerk org_... IDs) to internal org UUIDs.
CREATE TABLE IF NOT EXISTS cadelora.org_identities (
  provider TEXT NOT NULL DEFAULT 'clerk',
  external_id TEXT NOT NULL,
  org_id UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (provider, external_id)
);
CREATE INDEX IF NOT EXISTS idx_org_identities_org ON cadelora.org_identities(org_id);
