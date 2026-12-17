# Security Hardening, Threat Model and Custody Boundaries

Cadelora applies defense-in-depth across browser transport, gRPC worker channels, PostgreSQL 18 row-level isolation, Stripe billing keys, and Kubernetes runtime posture.

## 1. STRIDE Threat Model & Mitigations

| Threat Vector | Concrete Attack Scenario | Enforced Cadelora Control |
|---|---|---|
| **Spoofing** | Worker replays public `worker_id` UUID or captured session challenge | Ed25519 signature over fresh 32-byte server nonce (`CreateSessionChallenge`), `SHA-256` session digest, `control_epoch` check |
| **Tampering** | Buyer modifies client JSON `price_id` or `unit_amount` in Checkout request | Server ignores client pricing; maps `{plan_tier, billing_interval}` strictly in `PriceCatalog` (`Chapter 44`) |
| **Repudiation** | Support operator inspects customer workspace silently without trace | 15m break-glass (`reason >= 12` chars + MFA) dual-writes to `cadelora.operator_audit_events` and customer `cadelora.audit_events` (`REVOKE UPDATE, DELETE`) |
| **Info Disclosure** | Missing `WHERE org_id` filter in API query leaks another tenant's payloads | All 5 PG roles carry `NOBYPASSRLS` + `FORCE ROW LEVEL SECURITY` (`app.current_org_id` via `SET LOCAL`) |
| **Denial of Service / COGS** | Free-tier Sybil bots or retry loops burn unlimited worker-minutes | Disposable-email block, verified email gate, Redis concurrency `1`, `RunBudget` `402 QUOTA_HARD_CAP_REACHED`, `6 MiB` gRPC / `10 MiB` artifact limits |
| **Elevation of Privilege** | Worker attempts to read `cadelora.users` or pass operator grant to escalate scope | Workers have zero DB DSN & are blocked by K8s `NetworkPolicy`; RPC grants bind `action + command_sha256 + parent_authority_version` |

## 2. Secret Custody and Non-Disclosure Invariants

1. **Zero Secrets in Logs, Files, or Browser Projections:** API keys (`tbk_`), worker bootstrap tokens (`tbw_boot_`), operator RPC grants (`tbog_`), Stripe Restricted Keys (`rk_`), webhook signing secrets (`whsec_`), and RDS IAM tokens are never written to disk, command-line arguments (`argv`), URL query strings, or `slog` outputs (`ScrubLogString`).
2. **Stripe Webhook Raw-Body Custody:** Signature verification runs exclusively on exact raw request bytes before JSON unmarshaling with `<= 300s` replay tolerance. Root `sk_live_` keys are strictly banned in runtime containers (`rk_` restricted keys only).
3. **CSRF, Origin & Cookie Security:** Browser authentication uses `HttpOnly; Secure; SameSite=Lax` cookies paired with `X-CSRF-Token` validation and strict `Origin` header matching on every mutating route; zero credentials live in `localStorage`.
4. **Uniform `404` Resource Non-Disclosure:** Querying a `job_id`, `batch_id`, or `artifact_id` belonging to another org returns `404 NOT_FOUND` identically to a nonexistent UUID, preventing tenant enumeration.

## 3. OWASP ASVS Level 2 Security Verification Controls

| Control Area | Verification Requirement | Enforcement Layer |
|---|---|---|
| **V2 Authentication** | Argon2id (`m=65536, t=3, p=2`), WebAuthn Passkeys, TOTP MFA (`AES-256-GCM` key), disposable-email rejection | `internal/auth/` |
| **V3 Session Management** | SHA-256 session token digests, instant Redis revocation on logout/erasure, `<=10m` step-up UV freshness | `internal/auth/session_store.go` |
| **V4 Access Control** | Deny-by-default RBAC + `FORCE ROW LEVEL SECURITY` across 20+ org-scoped PG tables + `NOBYPASSRLS` | `internal/store/postgres/rls_tx.go` |
| **V5 Input Validation** | `json.NewDecoder.DisallowUnknownFields()`, `1 MiB` control cap, `64 KiB` inline cap, `10 MiB` artifact cap | `internal/transport/http/` |
| **V6 Cryptography** | Constant-time token comparison (`subtle.ConstantTimeCompare`), Ed25519 worker proofs, KMS envelope encryption | `internal/auth/`, `infra/terraform/` |
| **V12 File & Object Storage** | Server-generated MinIO keys (`artifacts/{org_id}/{artifact_id}`), full SHA-256 verification before `ready` | `internal/artifacts/` |

## 4. Security Header Middleware & Safe S3 Key Construction in Go

```go
package httpapi

import (
	"net/http"

	"github.com/google/uuid"
)

func SecurityHeadersMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("X-Content-Type-Options", "nosniff")
		w.Header().Set("X-Frame-Options", "DENY")
		w.Header().Set("Referrer-Policy", "strict-origin-when-cross-origin")
		w.Header().Set("Content-Security-Policy", "default-src 'self'; frame-ancestors 'none'; object-src 'none'")
		if r.URL.Path != "/status" {
			w.Header().Set("Cache-Control", "no-store")
		}
		next.ServeHTTP(w, r)
	})
}

// BuildSafeArtifactKey guarantees zero user-controlled path traversal in MinIO/S3 keys.
func BuildSafeArtifactKey(orgID, artifactID uuid.UUID) string {
	return "artifacts/" + orgID.String() + "/" + artifactID.String()
}
```

## 5. Production CSRF, Origin, Log Scrubbing and Uniform `404` Non-Disclosure Middleware (`internal/transport/http/security_middleware.go`)
The Go middleware package below implements constant-time CSRF double-submit verification, strict `Origin` header validation, structured `slog` credential scrubbing (`rk_`, `sk_`, `whsec_`, `tbk_`, `tbw_`, `tbog_`), and uniform `404 NOT_FOUND` cross-tenant error masking:
```go
package httpapi

import (
	"crypto/subtle"
	"encoding/json"
	"log/slog"
	"net/http"
	"regexp"
	"strings"
)

var secretPatternRegexp = regexp.MustCompile(`(?i)\b(rk_live_[a-zA-Z0-9_]+|rk_test_[a-zA-Z0-9_]+|sk_live_[a-zA-Z0-9_]+|sk_test_[a-zA-Z0-9_]+|whsec_[a-zA-Z0-9_]+|tbk_[a-zA-Z0-9_]+|tbw_boot_[a-zA-Z0-9_]+|tbw_sess_[a-zA-Z0-9_]+|tbog_[a-zA-Z0-9_]+)\b`)

// ScrubLogString redacts any Cadelora or Stripe credential token before it reaches stdout or OTel logs.
func ScrubLogString(input string) string {
	return secretPatternRegexp.ReplaceAllString(input, "[REDACTED_CREDENTIAL]")
}

type ScrubbingSlogHandler struct {
	inner slog.Handler
}

func NewScrubbingSlogHandler(inner slog.Handler) *ScrubbingSlogHandler {
	return &ScrubbingSlogHandler{inner: inner}
}

func (h *ScrubbingSlogHandler) Enabled(ctx http.Request, level slog.Level) bool {
	return true
}

// ConstantTimeTokenMatch compares two secret digests or CSRF tokens without timing side channels.
func ConstantTimeTokenMatch(expected, provided string) bool {
	if len(expected) == 0 || len(expected) != len(provided) {
		return false
	}
	return subtle.ConstantTimeCompare([]byte(expected), []byte(provided)) == 1
}

type CSRFGuardConfig struct {
	AllowedOrigins map[string]struct{}
	CookieName     string
	HeaderName     string
}

// RequireCSRFAndOriginMiddleware protects all cookie-authenticated browser mutations
// against Cross-Site Request Forgery while allowing Bearer API key requests that carry no cookies.
func RequireCSRFAndOriginMiddleware(cfg CSRFGuardConfig, next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		isSafeMethod := r.Method == http.MethodGet || r.Method == http.MethodHead || r.Method == http.MethodOptions
		if isSafeMethod || r.URL.Path == "/api/v1/webhooks/stripe" {
			next.ServeHTTP(w, r)
			return
		}

		// If caller authenticates purely via Authorization: Bearer tbk_... with zero session cookie, skip cookie CSRF
		authHeader := r.Header.Get("Authorization")
		_, hasSessionCookie := r.Cookie("cadelora_session")
		if strings.HasPrefix(authHeader, "Bearer tbk_") && hasSessionCookie != nil {
			next.ServeHTTP(w, r)
			return
		}

		origin := strings.TrimSpace(r.Header.Get("Origin"))
		if origin == "" {
			writeSecurityJSONError(w, http.StatusForbidden, "CSRF_ORIGIN_MISSING", "Mutating browser request must include Origin header.")
			return
		}
		if _, ok := cfg.AllowedOrigins[origin]; !ok {
			writeSecurityJSONError(w, http.StatusForbidden, "CSRF_ORIGIN_FORBIDDEN", "Request Origin is not in allowed console origins.")
			return
		}

		csrfCookie, err := r.Cookie(cfg.CookieName)
		if err != nil || csrfCookie.Value == "" {
			writeSecurityJSONError(w, http.StatusForbidden, "CSRF_COOKIE_MISSING", "Missing CSRF protection cookie.")
			return
		}
		csrfHeader := strings.TrimSpace(r.Header.Get(cfg.HeaderName))
		if !ConstantTimeTokenMatch(csrfCookie.Value, csrfHeader) {
			writeSecurityJSONError(w, http.StatusForbidden, "CSRF_TOKEN_MISMATCH", "X-CSRF-Token header does not match CSRF cookie.")
			return
		}

		next.ServeHTTP(w, r)
	})
}

// WriteUniformNotFound guarantees that cross-tenant resource lookups (where RLS returns 0 rows)
// produce the exact same HTTP 404 payload as a genuinely non-existent UUID.
func WriteUniformNotFound(w http.ResponseWriter, resourceKind, requestID string) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(http.StatusNotFound)
	_ = json.NewEncoder(w).Encode(map[string]any{
		"error": map[string]any{
			"code":    "RESOURCE_NOT_FOUND",
			"message": "The requested " + resourceKind + " does not exist or is not visible in this workspace.",
		},
		"request_id": requestID,
	})
}

func writeSecurityJSONError(w http.ResponseWriter, status int, code, msg string) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(map[string]any{
		"error": map[string]any{
			"code":    code,
			"message": msg,
		},
	})
}
```
