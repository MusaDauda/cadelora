# Billing, Stripe Webhook, Break-Glass, Status and GDPR HTTP API

This chapter defines the HTTP endpoints under `:8090` for Cadelora's sovereign monetization engine (`SOVEREIGN_BILLING_PATTERN.md`), public SLA telemetry, dual-logged 15-minute support break-glass, and verifiable multi-store GDPR erasure. All billing endpoints bypass `RunBudget` so customers can always inspect usage, upgrade, or cancel.

## 1. Billing, Checkout, Proration and Webhook Endpoints

| Method & Path | Role / Auth | Purpose |
|---|---|---|
| `GET /api/v1/billing/summary` | `admin` / `owner` | Current `plan_tier`, `entitlement_state`, `cap_mode`, worker-second usage, `grace_ends_at`, invoices |
| `POST /api/v1/billing/checkout-session` | `admin` / `owner` + CSRF | Creates Stripe Checkout (`automatic_tax`, `tax_id_collection`, server-mapped `price_id`, `Idempotency-Key`) |
| `POST /api/v1/billing/preview-change` | `admin` / `owner` | Calls `stripe.Invoices.CreatePreview` to return exact prorated minor units + tax before upgrade |
| `POST /api/v1/billing/portal-session` | `admin` / `owner` + CSRF | Generates short-lived Stripe Customer Portal URL for payment method, Tax ID, and self-cancel |
| `PATCH /api/v1/billing/quota-policy` | `admin` / `owner` + CSRF | Toggles `Pro`/`Team` `cap_mode` (`hard_cap` vs `soft_cap`) and `soft_cap_minor` spend ceiling |
| `POST /api/v1/webhooks/stripe` | Raw `Stripe-Signature` (`<=300s`) | Idempotent webhook receiver (`cadelora.billing_webhook_events` + `last_stripe_event_ts` guard) |

### `GET /api/v1/billing/summary` & `POST /checkout-session` DTOs

```json
{
  "org_id": "01933a10-7b2c-7000-8000-000000000042",
  "plan_tier": "pro",
  "entitlement_state": "ACTIVE",
  "billing_interval": "month",
  "currency": "USD",
  "unit_amount_minor": 4900,
  "seat_count": 3,
  "max_seats": 5,
  "max_concurrency": 10,
  "cap_mode": "hard_cap",
  "period_month": "2026-11",
  "included_worker_seconds": 1500000,
  "used_billable_worker_seconds": 842100,
  "used_free_worker_seconds": 1240,
  "grace_ends_at": null,
  "cancel_at_period_end": false,
  "current_period_end": "2026-12-01T00:00:00Z"
}
```

```json
{
  "plan_tier": "team",
  "billing_interval": "year",
  "seat_count": 15,
  "success_url": "https://console.cadelora.example/billing",
  "cancel_url": "https://console.cadelora.example/billing?cancelled=true"
}
```

### `POST /api/v1/billing/preview-change` Response DTO

```json
{
  "currency": "USD",
  "proration_date": "2026-11-18T17:45:00Z",
  "amount_due_now_minor": 14120,
  "tax_minor": 1120,
  "subtotal_minor": 13000,
  "next_renewal_minor": 19900,
  "lines": [
    {"description": "Unused time on Pro Monthly", "amount_minor": -2450},
    {"description": "Remaining time on Team Monthly", "amount_minor": 15450}
  ]
}
```

## 2. Go-Live Operations Endpoints (`/status`, Audit, Break-Glass, GDPR)

| Method & Path | Auth & Guard | Purpose |
|---|---|---|
| `GET /status` | Public (unauthenticated) | Live component SLA telemetry (`api`, `grpc`, `postgres`, `redis`, `nats`, `minio`, `scheduler_lag_ms`) |
| `GET /api/v1/orgs/me/audit` | `admin` / `owner` | Keyset-paginated customer audit trail including `support.breakglass.started` entries |
| `GET /api/v1/orgs/me/exports/{kind}` | `viewer`+ (**Never-Paywall**) | Streams JSON/CSV export of `jobs`, `dead_letters`, `usage_events`, or `audit` |
| `POST /api/v1/orgs/me/erasure-request` | `owner` + step-up MFA (`<=10m`) | Executes synchronous multi-store GDPR erasure (`Redis -> MinIO -> PG -> 7yr tax anonymize`) |
| `POST /api/v1/admin/breakglass` | Internal Operator MFA + `reason >= 12` | Issues `<= 15m` read-only `cadelora_audit_ro` token and dual-logs to operator + customer audit |

### `GET /status` Public Telemetry Payload

```json
{
  "service": "cadelora",
  "overall_status": "operational",
  "observed_at": "2026-11-18T17:45:00Z",
  "uptime_30d_pct": 99.98,
  "components": {
    "api_http_8090": {"status": "operational", "p95_ms": 14},
    "api_grpc_18090": {"status": "operational", "p95_ms": 9},
    "postgres_55004": {"status": "operational", "connections_pct": 22},
    "redis_4379": {"status": "operational", "latency_ms": 1},
    "nats_jetstream_4422": {"status": "operational", "outbox_pending": 0},
    "minio_4900": {"status": "operational"},
    "scheduler_reaper": {"status": "operational", "lag_ms": 180},
    "stripe_webhooks": {"status": "operational", "last_applied_age_s": 12}
  }
}
```

### `POST /api/v1/orgs/me/erasure-request` Response DTO

```json
{
  "erasure_id": "01933a19-0001-7000-8000-000000000777",
  "org_id": "01933a10-7b2c-7000-8000-000000000042",
  "status": "completed",
  "redis_revoked": true,
  "minio_objects_deleted": 42,
  "pg_rows_purged": 1850,
  "tax_ref_retained": true,
  "receipt_sha256": "a4f3b9810c2e41d0f8e12a98b6c4a0d2f5a91e84c2b3a7f6d1e0c9b8a7f6e5d4",
  "completed_at": "2026-11-18T17:46:12.004120Z"
}
```

### `POST /api/v1/admin/breakglass` Request & `403` Read-Only Enforcement

```go
package ops

import (
	"errors"
	"net/http"
	"strings"
)

var ErrBreakglassReasonTooShort = errors.New("BREAKGLASS_REASON_MIN_12_CHARS")

type BreakglassRequest struct {
	OrgID  string `json:"org_id"`
	Reason string `json:"reason"`
}

func ValidateBreakglassReason(reason string) error {
	if len(strings.TrimSpace(reason)) < 12 {
		return ErrBreakglassReasonTooShort
	}
	return nil
}

// EnforceBreakglassReadOnly blocks any non-GET/HEAD request authenticated with a break-glass token.
func EnforceBreakglassReadOnly(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		isBreakglass, _ := r.Context().Value("is_breakglass").(bool)
		if isBreakglass && r.Method != http.MethodGet && r.Method != http.MethodHead {
			w.Header().Set("Content-Type", "application/json")
			w.WriteHeader(http.StatusForbidden)
			_, _ = w.Write([]byte(`{"error":{"code":"BREAKGLASS_READ_ONLY","message":"15-minute support break-glass sessions are strictly read-only."}}`))
			return
		}
		next.ServeHTTP(w, r)
	})
}
```

## 3. Production HTTP Handlers for Checkout, Webhook, Proration Preview, Break-Glass & GDPR Erasure (`internal/transport/http/billing_ops_handlers.go`)
The Go HTTP handler package below enforces raw-body Stripe webhook reading (`io.LimitReader(r.Body, 256*1024)`), strict server-side `price_id` catalog lookup, dual-logged 15-minute break-glass token issuance, and synchronous 4-store GDPR erasure (`D04-G10`, `D04-G11`):
```go
package httpapi

import (
	"context"
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/google/uuid"
)

type CheckoutSessionInput struct {
	PlanTier        string `json:"plan_tier"`        // "pro" | "team"
	BillingInterval string `json:"billing_interval"` // "month" | "year"
	SeatCount       int32  `json:"seat_count"`
	SuccessURL      string `json:"success_url"`
	CancelURL       string `json:"cancel_url"`
}

type CheckoutSessionOutput struct {
	CheckoutSessionID string `json:"checkout_session_id"`
	CheckoutURL       string `json:"checkout_url"`
	ResolvedPriceID   string `json:"resolved_price_id"`
	TaxCode           string `json:"tax_code"`
}

type ErasureExecutionOutput struct {
	ErasureID           string `json:"erasure_id"`
	OrgID               string `json:"org_id"`
	Status              string `json:"status"`
	RedisRevoked        bool   `json:"redis_revoked"`
	MinIOObjectsDeleted int    `json:"minio_objects_deleted"`
	PGRowsPurged        int    `json:"pg_rows_purged"`
	TaxRefRetained      bool   `json:"tax_ref_retained"`
	ReceiptSHA256       string `json:"receipt_sha256"`
	CompletedAt         string `json:"completed_at"`
}

type BillingOpsService interface {
	CreateCheckoutSession(ctx context.Context, orgID uuid.UUID, idemKey string, in CheckoutSessionInput) (*CheckoutSessionOutput, error)
	ProcessStripeWebhookEvent(ctx context.Context, eventID, eventType string, createdUnix int64, rawPayload []byte) (outcome string, err error)
	ExecuteSynchronousGDPRErasure(ctx context.Context, orgID, ownerUserID uuid.UUID) (*ErasureExecutionOutput, error)
}

var ServerAllowedPriceCatalog = map[string]string{
	"pro:month":  "price_cadelora_pro_monthly_4900",
	"pro:year":   "price_cadelora_pro_annual_46800",
	"team:month": "price_cadelora_team_monthly_19900",
	"team:year":  "price_cadelora_team_annual_190800",
}

// ResolveServerCatalogPriceID rejects any attempt to supply client-side price_id or arbitrary amounts.
func ResolveServerCatalogPriceID(planTier, billingInterval string) (string, error) {
	key := strings.ToLower(strings.TrimSpace(planTier)) + ":" + strings.ToLower(strings.TrimSpace(billingInterval))
	priceID, ok := ServerAllowedPriceCatalog[key]
	if !ok {
		return "", fmt.Errorf("UNSUPPORTED_PLAN_OR_INTERVAL: %s", key)
	}
	return priceID, nil
}

// VerifyStripeSignatureRaw validates the Stripe-Signature header over exact unparsed raw HTTP body bytes
// and rejects timestamps outside the 300-second replay window.
func VerifyStripeSignatureRaw(rawBody []byte, sigHeader, webhookSecret string, now time.Time) (int64, error) {
	if sigHeader == "" || webhookSecret == "" {
		return 0, errors.New("MISSING_STRIPE_SIGNATURE")
	}
	var tsStr, v1Sig string
	for _, part := range strings.Split(sigHeader, ",") {
		kv := strings.SplitN(strings.TrimSpace(part), "=", 2)
		if len(kv) != 2 {
			continue
		}
		if kv[0] == "t" {
			tsStr = kv[1]
		} else if kv[0] == "v1" && v1Sig == "" {
			v1Sig = kv[1]
		}
	}
	tsUnix, err := strconv.ParseInt(tsStr, 10, 64)
	if err != nil || v1Sig == "" {
		return 0, errors.New("MALFORMED_STRIPE_SIGNATURE")
	}
	skew := now.Unix() - tsUnix
	if skew > 300 || skew < -300 {
		return 0, errors.New("STRIPE_SIGNATURE_TIMESTAMP_OUT_OF_WINDOW")
	}

	mac := hmac.New(sha256.New, []byte(webhookSecret))
	_, _ = mac.Write([]byte(tsStr))
	_, _ = mac.Write([]byte("."))
	_, _ = mac.Write(rawBody)
	expectedHex := hex.EncodeToString(mac.Sum(nil))

	if !hmac.Equal([]byte(expectedHex), []byte(strings.ToLower(v1Sig))) {
		return 0, errors.New("STRIPE_SIGNATURE_HMAC_MISMATCH")
	}
	return tsUnix, nil
}

type StripeWebhookEnvelope struct {
	ID      string `json:"id"`
	Type    string `json:"type"`
	Created int64  `json:"created"`
}

func MakeStripeWebhookHTTPHandler(svc BillingOpsService, webhookSecret string) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodPost {
			w.WriteHeader(http.StatusMethodNotAllowed)
			return
		}
		// Read raw body bytes strictly BEFORE any JSON parsing
		rawBody, err := io.ReadAll(io.LimitReader(r.Body, 256*1024))
		if err != nil {
			w.WriteHeader(http.StatusBadRequest)
			return
		}
		if _, err := VerifyStripeSignatureRaw(rawBody, r.Header.Get("Stripe-Signature"), webhookSecret, time.Now().UTC()); err != nil {
			w.Header().Set("Content-Type", "application/json")
			w.WriteHeader(http.StatusUnauthorized)
			_ = json.NewEncoder(w).Encode(map[string]any{
				"error": map[string]any{
					"code":    "INVALID_WEBHOOK_SIGNATURE",
					"message": err.Error(),
				},
			})
			return
		}

		var env StripeWebhookEnvelope
		if err := json.Unmarshal(rawBody, &env); err != nil || env.ID == "" || env.Type == "" {
			w.WriteHeader(http.StatusBadRequest)
			return
		}

		outcome, err := svc.ProcessStripeWebhookEvent(r.Context(), env.ID, env.Type, env.Created, rawBody)
		if err != nil {
			w.WriteHeader(http.StatusInternalServerError)
			return
		}
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusOK)
		_ = json.NewEncoder(w).Encode(map[string]any{
			"event_id": env.ID,
			"outcome":  outcome, // "APPLIED" | "DUPLICATE" | "IGNORED_STALE"
		})
	}
}
```
