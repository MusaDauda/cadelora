# Authentication, WebAuthn Passkeys, TOTP MFA and OIDC/SAML SSO

Cadelora owns its complete identity, session, RBAC, and SSO control plane inside Go (`internal/auth/`) and PostgreSQL 18 (`tb` schema)—with **zero third-party BaaS auth lock-in** and **zero `sso.tax`** (`Team` and `Enterprise` include OIDC/SAML SSO out of the box). Every session token and API key is stored exclusively as a cryptographic SHA-256 or Argon2id digest.

## 1. Identity, Passkey, Session and API Key DDL

```sql
CREATE TABLE cadelora.users (
  user_id             UUID PRIMARY KEY,
  email               TEXT UNIQUE NOT NULL,
  email_verified_at   TIMESTAMPTZ NULL,
  password_hash       TEXT NULL, -- Argon2id ($argon2id$v=19$m=65536,t=3,p=2$...)
  display_name        TEXT NOT NULL,
  totp_secret_enc     BYTEA NULL, -- AES-256-GCM envelope encrypted
  totp_enabled        BOOLEAN NOT NULL DEFAULT FALSE,
  state               TEXT NOT NULL DEFAULT 'active' CHECK (state IN ('active', 'locked', 'erased')),
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE cadelora.org_memberships (
  membership_id       UUID PRIMARY KEY,
  org_id              UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE CASCADE,
  user_id             UUID NOT NULL REFERENCES cadelora.users(user_id) ON DELETE CASCADE,
  role                TEXT NOT NULL CHECK (role IN ('owner', 'admin', 'operator', 'developer', 'viewer')),
  authority_version   BIGINT NOT NULL DEFAULT 1,
  state               TEXT NOT NULL DEFAULT 'active' CHECK (state IN ('active', 'suspended', 'removed')),
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (org_id, user_id)
);

CREATE TABLE cadelora.webauthn_credentials (
  credential_id       BYTEA PRIMARY KEY,
  user_id             UUID NOT NULL REFERENCES cadelora.users(user_id) ON DELETE CASCADE,
  public_key_cose     BYTEA NOT NULL,
  sign_count          BIGINT NOT NULL DEFAULT 0,
  aaguid              UUID NOT NULL,
  label               TEXT NOT NULL,
  last_used_at        TIMESTAMPTZ NULL,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE cadelora.user_sessions (
  session_id          UUID PRIMARY KEY,
  user_id             UUID NOT NULL REFERENCES cadelora.users(user_id) ON DELETE CASCADE,
  org_id              UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE CASCADE,
  token_sha256        BYTEA NOT NULL UNIQUE CHECK (octet_length(token_sha256) = 32),
  csrf_secret_sha256  BYTEA NOT NULL CHECK (octet_length(csrf_secret_sha256) = 32),
  last_uv_verified_at TIMESTAMPTZ NULL, -- WebAuthn UV / TOTP step-up freshness
  auth_method         TEXT NOT NULL CHECK (auth_method IN ('passkey', 'password_mfa', 'oidc', 'saml')),
  expires_at          TIMESTAMPTZ NOT NULL,
  revoked_at          TIMESTAMPTZ NULL,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE cadelora.api_keys (
  key_id              UUID PRIMARY KEY,
  org_id              UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE CASCADE,
  tenant_id           UUID NULL REFERENCES cadelora.tenants(tenant_id) ON DELETE CASCADE,
  key_prefix          TEXT NOT NULL, -- tbk_live_abc123
  token_sha256        BYTEA NOT NULL UNIQUE CHECK (octet_length(token_sha256) = 32),
  scopes              TEXT[] NOT NULL CHECK (cardinality(scopes) >= 1),
  created_by          UUID NOT NULL,
  expires_at          TIMESTAMPTZ NULL,
  revoked_at          TIMESTAMPTZ NULL,
  last_used_at        TIMESTAMPTZ NULL,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE cadelora.sso_connections (
  sso_id              UUID PRIMARY KEY,
  org_id              UUID NOT NULL REFERENCES cadelora.orgs(org_id) ON DELETE CASCADE,
  protocol            TEXT NOT NULL CHECK (protocol IN ('oidc', 'saml')),
  issuer_url          TEXT NOT NULL,
  client_id           TEXT NOT NULL,
  client_secret_enc   BYTEA NULL,
  metadata_xml        TEXT NULL,
  verified_domains    TEXT[] NOT NULL CHECK (cardinality(verified_domains) >= 1),
  default_role        TEXT NOT NULL DEFAULT 'developer' CHECK (default_role IN ('developer', 'viewer', 'operator')),
  enabled             BOOLEAN NOT NULL DEFAULT FALSE,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

## 2. RBAC Permission Matrix and Last-Administrator Invariant

| Action | `viewer` | `developer` | `operator` | `admin` | `owner` |
|---|---|---|---|---|---|
| Read jobs, attempts, `/status`, exports | Yes | Yes | Yes | Yes | Yes |
| Admit/Cancel jobs, trigger schedules/batches | No | Yes | Yes | Yes | Yes |
| Redrive dead letters, rotate `control_epoch`, manage workers | No | No | Yes | Yes | Yes |
| Manage API keys, SSO, RBAC roles, Billing Checkout/Portal | No | No | No | Yes | Yes |
| Trigger GDPR org erasure (`POST /orgs/me/erasure-request`) | No | No | No | No | Yes (with step-up MFA) |

**Last-Administrator Serialization Lock:** Whenever an API call attempts to demote or remove an `owner` or `admin` in `cadelora.org_memberships`, the transaction locks the org's admin rows and rejects the mutation with `409 LAST_ADMIN_REQUIRED` if fewer than `1` active `owner` would remain:

```sql
-- Serializes concurrent role demotions cleanly inside WithOrgTx
SELECT membership_id, role
FROM cadelora.org_memberships
WHERE org_id = $1 AND role = 'owner' AND state = 'active'
FOR UPDATE;

-- Application asserts remaining active owners >= 1 before executing UPDATE cadelora.org_memberships
```

## 3. Browser-Bound Passkey Enrollment and Step-Up Freshness

1. **HttpOnly + SameSite=Lax Cookies:** Browser sessions never reside in `localStorage` or `sessionStorage`. Cookies use `HttpOnly; Secure; SameSite=Lax` plus a per-session CSRF token (`X-CSRF-Token`) validated on every unsafe HTTP method (`POST`, `PUT`, `PATCH`, `DELETE`).
2. **Browser-Bound Intent:** Passkey registration and sensitive step-up (`WebAuthn UV` or `TOTP`) bind the challenge nonce to a `SHA-256` hash of the browser session ID (`rpID` origin verified strictly), preventing an unverified intent ID or cross-origin replay from elevating privileges.
3. **Consequential Action Freshness:** Deleting an org, rotating `control_epoch`, issuing worker bootstrap tokens, or opening Checkout/Portal requires `last_uv_verified_at >= now() - INTERVAL '10 minutes'`.

## 4. Worker Possession Activation and Ed25519 Challenge-Response

Workers never store raw long-lived passwords in config files or browser projections. Registration follows a strict two-step challenge:
1. Operator generates a single-use bootstrap token (`tbw_boot_...`, hashed into `cadelora.worker_bootstrap_tokens` with 15-minute TTL). Raw token displays once in CLI/UI and is immediately invalidated upon exchange.
2. `cadelora-worker` calls `CompleteRegistration` with its freshly generated Ed25519 public key and a signature over the server nonce (`ctx || worker_id || nonce`).
3. On each process start, `cadelora-worker` calls `CreateSessionChallenge` -> `CreateInstanceSession`, proving live private-key possession over a fresh `32`-byte nonce to obtain an ephemeral `instance_id` session bound to the current `control_epoch`. Restarting the worker binary allocates a new `instance_id` and **never** inherits old leases.

## 5. Free-Tier Sybil Guard, Argon2id & Ed25519 Verification in Go

```go
package auth

import (
	"crypto/ed25519"
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/base64"
	"errors"
	"fmt"
	"strings"

	"golang.org/x/crypto/argon2"
)

var disposableDomains = map[string]bool{
	"mailinator.com": true, "guerrillamail.com": true,
	"tempmail.com": true, "10minutemail.com": true, "yopmail.com": true,
}

func IsDisposableEmail(email string) bool {
	parts := strings.Split(strings.ToLower(strings.TrimSpace(email)), "@")
	if len(parts) != 2 {
		return true
	}
	return disposableDomains[parts[1]]
}

func HashPasswordArgon2id(password string) (string, error) {
	if len(password) < 12 {
		return "", errors.New("PASSWORD_MIN_12_CHARS")
	}
	salt := make([]byte, 16)
	if _, err := rand.Read(salt); err != nil {
		return "", err
	}
	hash := argon2.IDKey([]byte(password), salt, 3, 65536, 2, 32)
	return fmt.Sprintf("$argon2id$v=19$m=65536,t=3,p=2$%s$%s",
		base64.RawStdEncoding.EncodeToString(salt),
		base64.RawStdEncoding.EncodeToString(hash)), nil
}

func VerifyConstantTime(a, b []byte) bool {
	return subtle.ConstantTimeCompare(a, b) == 1
}

func VerifyWorkerSessionProof(pubKey []byte, workerID, challengeID string, nonce, sig []byte) bool {
	if len(pubKey) != ed25519.PublicKeySize || len(nonce) != 32 {
		return false
	}
	msg := sha256.Sum256([]byte(fmt.Sprintf("cadelora-worker-session-v1:%s:%s:%x", workerID, challengeID, nonce)))
	return ed25519.Verify(ed25519.PublicKey(pubKey), msg[:], sig)
}
```
