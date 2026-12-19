package billing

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
	"net/url"
	"strconv"
	"strings"
	"time"
)

type StripeClient struct {
	secretKey string
	apiBase   string
	client    *http.Client
}

func NewStripeClient(secretKey, apiBase string) *StripeClient {
	if apiBase == "" {
		apiBase = "https://api.stripe.com"
	}
	return &StripeClient{
		secretKey: secretKey,
		apiBase:   strings.TrimRight(apiBase, "/"),
		client:    &http.Client{Timeout: 15 * time.Second},
	}
}

func (c *StripeClient) Configured() bool { return c.secretKey != "" }

func (c *StripeClient) post(ctx context.Context, path string, form url.Values) (map[string]any, error) {
	if !c.Configured() {
		return nil, errors.New("stripe is not configured")
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, c.apiBase+path, strings.NewReader(form.Encode()))
	if err != nil {
		return nil, err
	}
	req.Header.Set("Authorization", "Bearer "+c.secretKey)
	req.Header.Set("Content-Type", "application/x-www-form-urlencoded")
	resp, err := c.client.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()
	body, err := io.ReadAll(io.LimitReader(resp.Body, 1<<20))
	if err != nil {
		return nil, err
	}
	var out map[string]any
	if err := json.Unmarshal(body, &out); err != nil {
		return nil, fmt.Errorf("stripe response: HTTP %d", resp.StatusCode)
	}
	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		msg := "stripe request failed"
		if e, ok := out["error"].(map[string]any); ok {
			if m, ok := e["message"].(string); ok && m != "" {
				msg = m
			}
		}
		return nil, fmt.Errorf("stripe: %s", msg)
	}
	return out, nil
}

func (c *StripeClient) CreateCheckoutSession(ctx context.Context, orgID, plan, priceID, successURL, cancelURL, customerID string) (string, error) {
	form := url.Values{}
	form.Set("mode", "subscription")
	form.Set("line_items[0][price]", priceID)
	form.Set("line_items[0][quantity]", "1")
	form.Set("success_url", successURL)
	form.Set("cancel_url", cancelURL)
	form.Set("client_reference_id", orgID)
	form.Set("metadata[org_id]", orgID)
	form.Set("metadata[plan]", plan)
	form.Set("subscription_data[metadata][org_id]", orgID)
	form.Set("subscription_data[metadata][plan]", plan)
	if customerID != "" {
		form.Set("customer", customerID)
	}
	out, err := c.post(ctx, "/v1/checkout/sessions", form)
	if err != nil {
		return "", err
	}
	u, _ := out["url"].(string)
	if u == "" {
		return "", errors.New("stripe checkout session has no url")
	}
	return u, nil
}

func (c *StripeClient) CreatePortalSession(ctx context.Context, customerID, returnURL string) (string, error) {
	form := url.Values{}
	form.Set("customer", customerID)
	form.Set("return_url", returnURL)
	out, err := c.post(ctx, "/v1/billing_portal/sessions", form)
	if err != nil {
		return "", err
	}
	u, _ := out["url"].(string)
	if u == "" {
		return "", errors.New("stripe portal session has no url")
	}
	return u, nil
}

// SetSubscriptionCancelAtPeriodEnd schedules or clears cancellation at the end of the current period.
func (c *StripeClient) SetSubscriptionCancelAtPeriodEnd(ctx context.Context, subscriptionID string, cancel bool) error {
	subscriptionID = strings.TrimSpace(subscriptionID)
	if subscriptionID == "" {
		return errors.New("subscription id is required")
	}
	form := url.Values{}
	form.Set("cancel_at_period_end", strconv.FormatBool(cancel))
	_, err := c.post(ctx, "/v1/subscriptions/"+url.PathEscape(subscriptionID), form)
	return err
}

// VerifyStripeSignature validates the Stripe-Signature header against the raw
// request body and rejects timestamps older than five minutes.
func VerifyStripeSignature(header string, payload []byte, secret string, now time.Time) error {
	if secret == "" {
		return errors.New("stripe webhook secret is not configured")
	}
	var timestamp string
	var signatures []string
	for _, part := range strings.Split(header, ",") {
		kv := strings.SplitN(strings.TrimSpace(part), "=", 2)
		if len(kv) != 2 {
			continue
		}
		switch kv[0] {
		case "t":
			timestamp = kv[1]
		case "v1":
			signatures = append(signatures, kv[1])
		}
	}
	if timestamp == "" || len(signatures) == 0 {
		return errors.New("invalid stripe signature header")
	}
	ts, err := strconv.ParseInt(timestamp, 10, 64)
	if err != nil {
		return errors.New("invalid stripe signature timestamp")
	}
	if d := now.Sub(time.Unix(ts, 0)); d > 5*time.Minute || d < -5*time.Minute {
		return errors.New("stripe signature timestamp outside tolerance")
	}
	mac := hmac.New(sha256.New, []byte(secret))
	mac.Write([]byte(timestamp))
	mac.Write([]byte("."))
	mac.Write(payload)
	expected := hex.EncodeToString(mac.Sum(nil))
	for _, sig := range signatures {
		if hmac.Equal([]byte(expected), []byte(sig)) {
			return nil
		}
	}
	return errors.New("stripe signature mismatch")
}

type StripeEvent struct {
	ID   string `json:"id"`
	Type string `json:"type"`
	Data struct {
		Object map[string]any `json:"object"`
	} `json:"data"`
}

type SubscriptionUpdate struct {
	EventType      string
	OrgID          string
	CustomerID     string
	SubscriptionID string
	Plan           string
	State          string
	PeriodEnd      *time.Time
	CancelAtEnd    *bool
}

func ParseSubscriptionEvent(evt StripeEvent) (*SubscriptionUpdate, bool) {
	return ParseSubscriptionEventWithPrices(evt, "", "")
}

func ParseSubscriptionEventWithPrices(evt StripeEvent, pricePro, priceTeam string) (*SubscriptionUpdate, bool) {
	obj := evt.Data.Object
	meta, _ := obj["metadata"].(map[string]any)
	orgID, _ := meta["org_id"].(string)
	customer, _ := obj["customer"].(string)
	subID, _ := obj["id"].(string)
	plan, _ := meta["plan"].(string)
	switch evt.Type {
	case "checkout.session.completed", "checkout.session.async_payment_succeeded", "checkout.session.async_payment_failed":
		if evt.Type == "checkout.session.completed" {
			paymentStatus, _ := obj["payment_status"].(string)
			if paymentStatus != "paid" && paymentStatus != "no_payment_required" {
				return nil, false
			}
		}
		orgID, _ = obj["client_reference_id"].(string)
		if m, ok := obj["metadata"].(map[string]any); ok {
			if v, ok := m["org_id"].(string); ok && v != "" {
				orgID = v
			}
			if v, ok := m["plan"].(string); ok && v != "" {
				plan = v
			}
		}
		customer, _ = obj["customer"].(string)
		subID, _ = obj["subscription"].(string)
		if orgID == "" || subID == "" {
			return nil, false
		}
		state := "active"
		if evt.Type == "checkout.session.async_payment_failed" {
			state = "cancelled"
		}
		return &SubscriptionUpdate{EventType: evt.Type, OrgID: orgID, CustomerID: customer, SubscriptionID: subID, Plan: plan, State: state}, true
	case "customer.subscription.updated", "customer.subscription.created":
		if subID == "" || (orgID == "" && customer == "") {
			return nil, false
		}
		status, _ := obj["status"].(string)
		state := mapSubscriptionStatus(status)
		cancelAtEnd, hasCancelAtEnd := obj["cancel_at_period_end"].(bool)
		var cancelPtr *bool
		if hasCancelAtEnd {
			cancelPtr = &cancelAtEnd
		}
		var periodEnd *time.Time
		if v, ok := obj["current_period_end"].(float64); ok && v > 0 {
			t := time.Unix(int64(v), 0).UTC()
			periodEnd = &t
		} else if items, ok := obj["items"].(map[string]any); ok {
			if data, ok := items["data"].([]any); ok && len(data) > 0 {
				if item, ok := data[0].(map[string]any); ok {
					if v, ok := item["current_period_end"].(float64); ok && v > 0 {
						t := time.Unix(int64(v), 0).UTC()
						periodEnd = &t
					}
				}
			}
		}
		if price := subscriptionPriceID(obj); price != "" {
			if pricePro != "" && price == pricePro {
				plan = "pro"
			} else if priceTeam != "" && price == priceTeam {
				plan = "team"
			}
		}
		return &SubscriptionUpdate{EventType: evt.Type, OrgID: orgID, CustomerID: customer, SubscriptionID: subID, Plan: plan, State: state, PeriodEnd: periodEnd, CancelAtEnd: cancelPtr}, true
	case "customer.subscription.deleted":
		if subID == "" || (orgID == "" && customer == "") {
			return nil, false
		}
		return &SubscriptionUpdate{EventType: evt.Type, OrgID: orgID, CustomerID: customer, SubscriptionID: subID, Plan: plan, State: "cancelled"}, true
	case "invoice.payment_failed":
		subID, _ = obj["subscription"].(string)
		if customer == "" {
			return nil, false
		}
		return &SubscriptionUpdate{EventType: evt.Type, OrgID: orgID, CustomerID: customer, SubscriptionID: subID, State: "past_due_grace"}, true
	case "invoice.paid":
		subID, _ = obj["subscription"].(string)
		if customer == "" {
			return nil, false
		}
		return &SubscriptionUpdate{EventType: evt.Type, OrgID: orgID, CustomerID: customer, SubscriptionID: subID, State: "active"}, true
	}
	return nil, false
}

func subscriptionPriceID(obj map[string]any) string {
	items, ok := obj["items"].(map[string]any)
	if !ok {
		return ""
	}
	data, ok := items["data"].([]any)
	if !ok || len(data) == 0 {
		return ""
	}
	item, ok := data[0].(map[string]any)
	if !ok {
		return ""
	}
	price, ok := item["price"].(map[string]any)
	if !ok {
		return ""
	}
	id, _ := price["id"].(string)
	return id
}

func mapSubscriptionStatus(status string) string {
	switch status {
	case "active", "trialing":
		return "active"
	case "past_due":
		return "past_due_grace"
	case "canceled", "unpaid", "incomplete_expired", "paused":
		return "cancelled"
	default:
		return "blocked"
	}
}
