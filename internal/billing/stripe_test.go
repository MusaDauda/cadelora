package billing

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"
)

func sign(payload []byte, secret string, ts int64) string {
	mac := hmac.New(sha256.New, []byte(secret))
	fmt.Fprintf(mac, "%d.", ts)
	mac.Write(payload)
	return fmt.Sprintf("t=%d,v1=%s", ts, hex.EncodeToString(mac.Sum(nil)))
}

func TestVerifyStripeSignature(t *testing.T) {
	payload := []byte(`{"id":"evt_1"}`)
	now := time.Unix(1_700_000_000, 0)
	header := sign(payload, "whsec_test", now.Unix())
	if err := VerifyStripeSignature(header, payload, "whsec_test", now); err != nil {
		t.Fatalf("valid signature: %v", err)
	}
	if err := VerifyStripeSignature(header, []byte(`{"id":"evt_2"}`), "whsec_test", now); err == nil {
		t.Fatal("tampered payload accepted")
	}
	if err := VerifyStripeSignature(sign(payload, "wrong", now.Unix()), payload, "whsec_test", now); err == nil {
		t.Fatal("wrong secret accepted")
	}
	if err := VerifyStripeSignature(header, payload, "whsec_test", now.Add(6*time.Minute)); err == nil {
		t.Fatal("stale signature accepted")
	}
	if err := VerifyStripeSignature("garbage", payload, "whsec_test", now); err == nil {
		t.Fatal("garbage header accepted")
	}
}

func TestStripeClientCheckoutAndPortal(t *testing.T) {
	var gotPath, gotAuth, gotBody string
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		gotPath = r.URL.Path
		gotAuth = r.Header.Get("Authorization")
		b, _ := io.ReadAll(r.Body)
		gotBody = string(b)
		switch r.URL.Path {
		case "/v1/checkout/sessions":
			_ = json.NewEncoder(w).Encode(map[string]any{"url": "https://checkout.stripe.test/session"})
		case "/v1/billing_portal/sessions":
			_ = json.NewEncoder(w).Encode(map[string]any{"url": "https://billing.stripe.test/portal"})
		default:
			http.Error(w, `{"error":{"message":"not found"}}`, 404)
		}
	}))
	defer srv.Close()
	c := NewStripeClient("sk_test_123", srv.URL)
	url, err := c.CreateCheckoutSession(t.Context(), "org-1", "team", "price_team", "https://app/success", "https://app/cancel", "cus_1")
	if err != nil {
		t.Fatal(err)
	}
	if url != "https://checkout.stripe.test/session" || gotPath != "/v1/checkout/sessions" || gotAuth != "Bearer sk_test_123" {
		t.Fatalf("url=%s path=%s auth=%s", url, gotPath, gotAuth)
	}
	for _, want := range []string{"line_items%5B0%5D%5Bprice%5D=price_team", "metadata%5Borg_id%5D=org-1", "subscription_data%5Bmetadata%5D%5Bplan%5D=team", "customer=cus_1"} {
		if !strings.Contains(gotBody, want) {
			t.Fatalf("checkout body missing %q: %s", want, gotBody)
		}
	}
	portal, err := c.CreatePortalSession(t.Context(), "cus_1", "https://app/billing")
	if err != nil {
		t.Fatal(err)
	}
	if portal != "https://billing.stripe.test/portal" || !strings.Contains(gotBody, "customer=cus_1") {
		t.Fatalf("portal=%s body=%s", portal, gotBody)
	}
}

func TestStripeClientCancelSubscription(t *testing.T) {
	var gotPath, gotMethod, gotBody string
	fail := false
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		gotPath = r.URL.Path
		gotMethod = r.Method
		b, _ := io.ReadAll(r.Body)
		gotBody = string(b)
		if fail {
			http.Error(w, `{"error":{"message":"subscription cannot be updated"}}`, 400)
			return
		}
		_ = json.NewEncoder(w).Encode(map[string]any{"id": "sub_123", "cancel_at_period_end": true})
	}))
	defer srv.Close()
	c := NewStripeClient("sk_test_123", srv.URL)
	if err := c.SetSubscriptionCancelAtPeriodEnd(t.Context(), "sub_123", true); err != nil {
		t.Fatal(err)
	}
	if gotPath != "/v1/subscriptions/sub_123" || gotMethod != http.MethodPost || gotBody != "cancel_at_period_end=true" {
		t.Fatalf("path=%s method=%s body=%s", gotPath, gotMethod, gotBody)
	}
	if err := c.SetSubscriptionCancelAtPeriodEnd(t.Context(), "sub_123", false); err != nil {
		t.Fatal(err)
	}
	if gotBody != "cancel_at_period_end=false" {
		t.Fatalf("resume body = %q", gotBody)
	}
	fail = true
	if err := c.SetSubscriptionCancelAtPeriodEnd(t.Context(), "sub_123", true); err == nil || !strings.Contains(err.Error(), "subscription cannot be updated") {
		t.Fatalf("provider failure err = %v", err)
	}
	if err := c.SetSubscriptionCancelAtPeriodEnd(t.Context(), "", true); err == nil {
		t.Fatal("empty subscription id accepted")
	}
}

func TestParseSubscriptionEvents(t *testing.T) {
	evt := StripeEvent{ID: "evt_1", Type: "checkout.session.completed"}
	evt.Data.Object = map[string]any{
		"client_reference_id": "org_1", "customer": "cus_1", "subscription": "sub_1", "payment_status": "paid",
		"metadata": map[string]any{"plan": "team"},
	}
	u, ok := ParseSubscriptionEvent(evt)
	if !ok || u.OrgID != "org_1" || u.Plan != "team" || u.State != "active" || u.SubscriptionID != "sub_1" {
		t.Fatalf("checkout update = %+v ok=%v", u, ok)
	}
	evt.Data.Object["payment_status"] = "unpaid"
	if _, ok := ParseSubscriptionEvent(evt); ok {
		t.Fatal("unpaid checkout activated a subscription")
	}
	evt.Type = "checkout.session.async_payment_succeeded"
	evt.Data.Object["payment_status"] = "paid"
	if u, ok = ParseSubscriptionEvent(evt); !ok || u.State != "active" {
		t.Fatalf("async payment succeeded = %+v ok=%v", u, ok)
	}
	evt.Type = "checkout.session.async_payment_failed"
	if u, ok = ParseSubscriptionEvent(evt); !ok || u.State != "cancelled" {
		t.Fatalf("async payment failed = %+v ok=%v", u, ok)
	}
	evt.Type = "checkout.session.completed"
	evt.Data.Object["payment_status"] = "paid"
	evt = StripeEvent{ID: "evt_2", Type: "customer.subscription.updated"}
	evt.Data.Object = map[string]any{
		"id": "sub_1", "customer": "cus_1", "status": "past_due", "cancel_at_period_end": true,
		"current_period_end": float64(1_800_000_000), "metadata": map[string]any{"org_id": "org_1", "plan": "pro"},
	}
	u, ok = ParseSubscriptionEvent(evt)
	if !ok || u.State != "past_due_grace" || u.CancelAtEnd == nil || !*u.CancelAtEnd || u.PeriodEnd == nil || u.Plan != "pro" {
		t.Fatalf("updated = %+v ok=%v", u, ok)
	}
	evt.Data.Object["cancel_at_period_end"] = false
	u, ok = ParseSubscriptionEvent(evt)
	if !ok || u.CancelAtEnd == nil || *u.CancelAtEnd {
		t.Fatalf("resume update = %+v ok=%v", u, ok)
	}
	// The subscription price is authoritative for plan changes made in the Billing Portal.
	evt.Data.Object["items"] = map[string]any{"data": []any{map[string]any{"price": map[string]any{"id": "price_team"}}}}
	u, ok = ParseSubscriptionEventWithPrices(evt, "price_pro", "price_team")
	if !ok || u.Plan != "team" {
		t.Fatalf("price mapped update = %+v ok=%v", u, ok)
	}
	delete(evt.Data.Object, "items")
	evt.Data.Object["metadata"] = map[string]any{"org_id": "org_1"}
	evt.Type = "customer.subscription.deleted"
	u, ok = ParseSubscriptionEvent(evt)
	if !ok || u.State != "cancelled" {
		t.Fatalf("deleted = %+v ok=%v", u, ok)
	}
	evt = StripeEvent{ID: "evt_3", Type: "invoice.payment_failed"}
	evt.Data.Object = map[string]any{"customer": "cus_1", "subscription": "sub_1"}
	u, ok = ParseSubscriptionEvent(evt)
	if !ok || u.State != "past_due_grace" || u.CustomerID != "cus_1" || u.SubscriptionID != "sub_1" || u.EventType != "invoice.payment_failed" {
		t.Fatalf("invoice failed = %+v ok=%v", u, ok)
	}
	// A subscription updated without metadata can still resolve by customer id.
	evtNoMeta := StripeEvent{ID: "evt_meta", Type: "customer.subscription.updated"}
	evtNoMeta.Data.Object = map[string]any{"id": "sub_1", "customer": "cus_1", "status": "active", "metadata": map[string]any{}}
	u, ok = ParseSubscriptionEvent(evtNoMeta)
	if !ok || u.CustomerID != "cus_1" || u.OrgID != "" || u.SubscriptionID != "sub_1" {
		t.Fatalf("no-metadata update = %+v ok=%v", u, ok)
	}
	evt = StripeEvent{ID: "evt_4", Type: "invoice.paid"}
	evt.Data.Object = map[string]any{"customer": "cus_1", "subscription": "sub_1"}
	u, ok = ParseSubscriptionEvent(evt)
	if !ok || u.State != "active" || u.SubscriptionID != "sub_1" || u.EventType != "invoice.paid" {
		t.Fatalf("invoice paid = %+v ok=%v", u, ok)
	}
}
