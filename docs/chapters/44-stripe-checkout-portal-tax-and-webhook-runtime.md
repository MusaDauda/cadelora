# Stripe Checkout, Tax, Customer Portal and Webhook Runtime

Cadelora's billing runtime (`internal/billing/`) implements real-money SaaS subscription management against Stripe (`StripeClient` pinned to `2026-10-28.endive` in production and `stripe-mock` `:4111` locally). All Stripe API calls authenticate using Restricted API Keys (`rk_live_...` / `rk_test_...`) and preserve **PCI SAQ-A** scope.

## 1. Server-Mapped Checkout Session, Tax & Portal Proration

Clients NEVER supply raw Stripe `price_id` strings, unit amounts, or discount percentages. The browser posts only `{ plan_tier, billing_interval, seat_count }` with an `Idempotency-Key` header:

```go
package billing

import (
	"context"
	"errors"

	"github.com/stripe/stripe-go/v81"
	"github.com/stripe/stripe-go/v81/client"
)

const PinnedStripeAPIVersion = "2026-10-28.endive"
const DefaultSaaSTaxCode = "txcd_10103001"

var ErrInvalidPlanSelection = errors.New("INVALID_PLAN_SELECTION")

type CheckoutRequest struct {
	OrgID           string
	StripeCustID    string
	PlanTier        string // "pro" | "team"
	BillingInterval string // "month" | "year"
	SeatCount       int64
	SuccessURL      string
	CancelURL       string
	IdempotencyKey  string
}

type PriceCatalog map[string]string // key: "<tier>:<interval>" -> server-configured price_id

func CreateSubscriptionCheckout(ctx context.Context, sc *client.API, catalog PriceCatalog, req CheckoutRequest) (*stripe.CheckoutSession, error) {
	priceID, ok := catalog[req.PlanTier+":"+req.BillingInterval]
	if !ok || req.SeatCount < 1 {
		return nil, ErrInvalidPlanSelection
	}
	params := &stripe.CheckoutSessionParams{
		Mode:                stripe.String(string(stripe.CheckoutSessionModeSubscription)),
		Customer:            stripe.String(req.StripeCustID),
		SuccessURL:          stripe.String(req.SuccessURL + "?session_id={CHECKOUT_SESSION_ID}"),
		CancelURL:           stripe.String(req.CancelURL),
		AutomaticTax:        &stripe.CheckoutSessionAutomaticTaxParams{Enabled: stripe.Bool(true)},
		TaxIDCollection:     &stripe.CheckoutSessionTaxIDCollectionParams{Enabled: stripe.Bool(true)},
		CustomerUpdate:      &stripe.CheckoutSessionCustomerUpdateParams{Address: stripe.String("auto"), Name: stripe.String("auto")},
		AllowPromotionCodes: stripe.Bool(true),
		LineItems: []*stripe.CheckoutSessionLineItemParams{
			{Price: stripe.String(priceID), Quantity: stripe.Int64(1)},
		},
	}
	// PaymentMethodTypes is intentionally omitted so Stripe dynamically renders region-appropriate methods.
	params.SetIdempotencyKey(req.IdempotencyKey)
	return sc.CheckoutSessions.New(params)
}

func PreviewSubscriptionProration(ctx context.Context, sc *client.API, customerID, subID, itemID, newPriceID string, seatQty int64) (*stripe.Invoice, error) {
	params := &stripe.InvoiceCreatePreviewParams{
		Customer:     stripe.String(customerID),
		Subscription: stripe.String(subID),
		SubscriptionDetails: &stripe.InvoiceCreatePreviewSubscriptionDetailsParams{
			ProrationBehavior: stripe.String("always_invoice"),
			Items: []*stripe.InvoiceCreatePreviewSubscriptionDetailsItemParams{
				{ID: stripe.String(itemID), Price: stripe.String(newPriceID), Quantity: stripe.Int64(seatQty)},
			},
		},
	}
	return sc.Invoices.CreatePreview(params)
}

func CreateCustomerPortalSession(ctx context.Context, sc *client.API, customerID, returnURL string) (*stripe.BillingPortalSession, error) {
	params := &stripe.BillingPortalSessionParams{
		Customer:  stripe.String(customerID),
		ReturnURL: stripe.String(returnURL),
	}
	return sc.BillingPortalSessions.New(params)
}
```

### Mandatory Checkout & Portal Rules

1. **Never Trust `success_url` Alone:** Returning to `/billing?session_id=...` does NOT upgrade `cadelora.subscriptions.plan_tier`. If the signed webhook has not yet landed, `/billing` shows `UNKNOWN_RECONCILING` and polls `GET /api/v1/billing/summary` while the background reconciler verifies `GET /v1/subscriptions/{id}`.
2. **Proration Preview (`invoices.createPreview`):** Before executing a mid-cycle upgrade (`pro -> team`) or adding `Team` seats, `POST /api/v1/billing/preview-change` calls `PreviewSubscriptionProration` so buyers review exact prorated tax and minor-unit amounts. Upgrades execute with `proration_behavior = "always_invoice"`.
3. **Graceful Downgrades & Portal Self-Cancellation:** Mid-cycle downgrades (`team -> pro`) and cancellations schedule at `current_period_end` via Stripe Customer Portal or Subscription Schedules (`cancel_at_period_end = true`), keeping workspaces, exports, and audit trails intact.

## 2. Raw-Body Webhook Verification and Monotonic Deduplication

```go
package billing

import (
	"crypto/sha256"
	"encoding/hex"
	"io"
	"net/http"
	"time"

	"github.com/stripe/stripe-go/v81/webhook"
)

const MaxWebhookBodyBytes = 1048576 // 1 MiB
const MaxSignatureAge = 300 * time.Second

func VerifyStripeWebhookRaw(r *http.Request, signingSecret string) (webhook.Event, string, error) {
	rawBody, err := io.ReadAll(io.LimitReader(r.Body, MaxWebhookBodyBytes))
	if err != nil {
		return webhook.Event{}, "", err
	}
	sigHeader := r.Header.Get("Stripe-Signature")
	evt, err := webhook.ConstructEventWithTolerance(rawBody, sigHeader, signingSecret, MaxSignatureAge)
	if err != nil {
		return webhook.Event{}, "", err
	}
	sum := sha256.Sum256(rawBody)
	return evt, hex.EncodeToString(sum[:]), nil
}
```

### Webhook Processing Transaction (`cadelora_billing` Role)

1. Verify raw bytes against `Stripe-Signature` (`<= 300s` tolerance). Invalid signature returns `401 Unauthorized` immediately.
2. Atomic inbox insert: `INSERT INTO cadelora.billing_webhook_events (...) VALUES (...) ON CONFLICT (stripe_event_id) DO NOTHING RETURNING stripe_event_id`. If `0` rows insert, return `200 OK` (`IGNORED_DUPLICATE`).
3. Lock `cadelora.subscriptions` (`SELECT ... FROM cadelora.subscriptions WHERE org_id = $1 FOR UPDATE`).
4. **Monotonic Timestamp Guard:** If `event.Created < sub.LastStripeEventTS`, record `outcome = 'IGNORED_STALE'` and exit `200 OK` without regressing state.
5. Apply state transition (`ACTIVE`, `PAST_DUE_GRACE` with `grace_ends_at = now() + 7 days`, `RESTRICTED_DOWNGRADED`, `DISPUTE_HOLD`, `CANCELED_END_OF_PERIOD`, `CANCELED_TERMINATED`) + update `cadelora.entitlement_quotas` + sync Redis `tb:entitlement:{org_id}` + enqueue dunning/receipt Outbox event inside the same transaction.

```sql
-- Atomic webhook state update guarded by monotonic last_stripe_event_ts
UPDATE cadelora.subscriptions
SET entitlement_state    = $2,
    plan_tier            = $3,
    grace_ends_at        = $4,
    last_stripe_event_ts = GREATEST(last_stripe_event_ts, $5),
    version              = version + 1,
    updated_at           = now()
WHERE org_id = $1
  AND last_stripe_event_ts <= $5
RETURNING subscription_id, version;
```

## 3. Dunning Escalation Schedule (`PAST_DUE_GRACE`)

`cadelora-scheduler` runs an hourly dunning sweep over `cadelora.subscriptions WHERE entitlement_state = 'PAST_DUE_GRACE'`:
- **Day 0 (`invoice.payment_failed`):** Sets `grace_ends_at = now() + 7 days`, `dunning_stage_sent = 1`, emits `email.dunning_day1` via `cadelora.outbox_events` with Customer Portal payment-update link.
- **Day 3 & Day 5:** Increments `dunning_stage_sent` (`2`, `3`) and emits `email.dunning_day3` / `email.dunning_day5`.
- **Day 7 (`now() >= grace_ends_at`):** Emits `email.dunning_day7`, transitions `entitlement_state` to `RESTRICTED_DOWNGRADED`, resets `cadelora.entitlement_quotas` to `FREE` (`2,500` worker-min/mo, `1` concurrency slot, `hard_cap`), and keeps exports, portal access, and GDPR erasure unlocked.
