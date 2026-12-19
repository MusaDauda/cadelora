ALTER TABLE cadelora.api_keys ADD COLUMN IF NOT EXISTS scopes TEXT[] NOT NULL DEFAULT ARRAY['mcp:read','mcp:write'];
ALTER TABLE cadelora.api_keys ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ;
