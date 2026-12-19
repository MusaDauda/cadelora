package postgres

import (
	"context"
	"errors"
	"testing"
	"time"

	"github.com/MusaDauda/cadelora/internal/billing"
)

func TestApplySubscriptionAndEntitlements(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	orgID, queueID := seedOrgAndQueue(t, s)
	if b, err := s.GetBilling(ctx, orgID); err != nil || b != nil {
		t.Fatalf("initial billing = %+v err=%v", b, err)
	}
	periodEnd := time.Now().UTC().Add(30 * 24 * time.Hour)
	if err := s.ApplySubscription(ctx, &billing.SubscriptionUpdate{
		OrgID: orgID, CustomerID: "cus_1", SubscriptionID: "sub_1", Plan: "team", State: "active",
		PeriodEnd: &periodEnd,
	}); err != nil {
		t.Fatal(err)
	}
	b, err := s.GetBilling(ctx, orgID)
	if err != nil || b == nil || b.Plan != "team" || b.Status != "active" || b.CustomerID != "cus_1" || b.PeriodEnd == nil {
		t.Fatalf("billing = %+v err=%v", b, err)
	}
	summary, _ := s.GetUsageSummary(ctx, orgID)
	if summary.Plan != "team" || summary.IncludedSeconds != 36000 || summary.MaxConcurrency != 20 {
		t.Fatalf("summary after team = %+v", summary)
	}
	// Invoice events resolve the org from the customer id.
	if err := s.ApplySubscription(ctx, &billing.SubscriptionUpdate{EventType: "invoice.payment_failed", CustomerID: "cus_1", SubscriptionID: "sub_1", State: "past_due_grace"}); err != nil {
		t.Fatal(err)
	}
	b, _ = s.GetBilling(ctx, orgID)
	if b.Status != "past_due_grace" || b.Plan != "team" {
		t.Fatalf("billing after past_due = %+v", b)
	}
	yes, no := true, false
	if err := s.ApplySubscription(ctx, &billing.SubscriptionUpdate{EventType: "customer.subscription.updated", CustomerID: "cus_1", SubscriptionID: "sub_1", Plan: "team", State: "active", CancelAtEnd: &yes}); err != nil {
		t.Fatal(err)
	}
	b, _ = s.GetBilling(ctx, orgID)
	if !b.CancelAtEnd {
		t.Fatalf("cancel_at_period_end should be true: %+v", b)
	}
	if err := s.ApplySubscription(ctx, &billing.SubscriptionUpdate{EventType: "customer.subscription.updated", CustomerID: "cus_1", SubscriptionID: "sub_1", Plan: "team", State: "active", CancelAtEnd: &no}); err != nil {
		t.Fatal(err)
	}
	b, _ = s.GetBilling(ctx, orgID)
	if b.CancelAtEnd {
		t.Fatalf("cancel_at_period_end should reset to false: %+v", b)
	}
	if err := s.ApplySubscription(ctx, &billing.SubscriptionUpdate{EventType: "customer.subscription.deleted", CustomerID: "cus_1", SubscriptionID: "sub_1", State: "cancelled"}); err != nil {
		t.Fatal(err)
	}
	if _, err := s.AdmitJob(ctx, orgID, queueID, "echo", nil, "blocked-after-cancel"); !errors.Is(err, billing.ErrBlocked) {
		t.Fatalf("admit after cancel err = %v, want ErrBlocked", err)
	}
	// A late invoice.paid or stale subscription event must not re-enable cancelled billing.
	if err := s.ApplySubscription(ctx, &billing.SubscriptionUpdate{EventType: "invoice.paid", CustomerID: "cus_1", SubscriptionID: "sub_1", State: "active"}); err != nil {
		t.Fatal(err)
	}
	b, _ = s.GetBilling(ctx, orgID)
	if b.Status != "cancelled" {
		t.Fatalf("late invoice reactivated billing: %+v", b)
	}
	if err := s.ApplySubscription(ctx, &billing.SubscriptionUpdate{EventType: "customer.subscription.updated", CustomerID: "cus_1", SubscriptionID: "sub_old", Plan: "pro", State: "active"}); err != nil {
		t.Fatal(err)
	}
	b, _ = s.GetBilling(ctx, orgID)
	if b.SubscriptionID != "sub_1" || b.Status != "cancelled" {
		t.Fatalf("stale subscription changed billing: %+v", b)
	}
	// A delayed update for the same cancelled subscription must not reactivate it.
	if err := s.ApplySubscription(ctx, &billing.SubscriptionUpdate{EventType: "customer.subscription.updated", CustomerID: "cus_1", SubscriptionID: "sub_1", Plan: "team", State: "active"}); err != nil {
		t.Fatal(err)
	}
	b, _ = s.GetBilling(ctx, orgID)
	if b.Status != "cancelled" {
		t.Fatalf("same-subscription update reactivated cancelled billing: %+v", b)
	}
	if err := s.ApplySubscription(ctx, &billing.SubscriptionUpdate{EventType: "invoice.payment_failed", CustomerID: "cus_1", SubscriptionID: "sub_1", State: "past_due_grace"}); err != nil {
		t.Fatal(err)
	}
	b, _ = s.GetBilling(ctx, orgID)
	if b.Status != "cancelled" {
		t.Fatalf("late invoice failure changed cancelled billing: %+v", b)
	}
	// A fresh checkout after cancellation may attach a new subscription.
	if err := s.ApplySubscription(ctx, &billing.SubscriptionUpdate{EventType: "checkout.session.completed", OrgID: orgID, CustomerID: "cus_1", SubscriptionID: "sub_2", Plan: "pro", State: "active"}); err != nil {
		t.Fatal(err)
	}
	b, _ = s.GetBilling(ctx, orgID)
	if b.SubscriptionID != "sub_2" || b.Status != "active" || b.Plan != "pro" {
		t.Fatalf("new checkout billing = %+v", b)
	}
	// A delayed checkout for the old subscription must not replace the active one.
	if err := s.ApplySubscription(ctx, &billing.SubscriptionUpdate{EventType: "checkout.session.completed", OrgID: orgID, CustomerID: "cus_1", SubscriptionID: "sub_stale", Plan: "team", State: "active"}); err != nil {
		t.Fatal(err)
	}
	b, _ = s.GetBilling(ctx, orgID)
	if b.SubscriptionID != "sub_2" || b.Plan != "pro" {
		t.Fatalf("stale checkout changed billing: %+v", b)
	}
	if err := s.ApplySubscription(ctx, &billing.SubscriptionUpdate{OrgID: "00000000-0000-0000-0000-000000000000", State: "active"}); !errors.Is(err, ErrNotFound) {
		t.Fatalf("unknown org err = %v", err)
	}
}

func TestStripeEventIdempotency(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	payload := []byte(`{"id":"evt_1"}`)
	fresh, err := s.StartStripeEvent(ctx, "evt_1", "checkout.session.completed", payload)
	if err != nil || !fresh {
		t.Fatalf("first start fresh=%v err=%v", fresh, err)
	}
	fresh, err = s.StartStripeEvent(ctx, "evt_1", "checkout.session.completed", payload)
	if err != nil || !fresh {
		t.Fatalf("unprocessed retry fresh=%v err=%v", fresh, err)
	}
	if err := s.FinishStripeEvent(ctx, "evt_1"); err != nil {
		t.Fatal(err)
	}
	fresh, err = s.StartStripeEvent(ctx, "evt_1", "checkout.session.completed", payload)
	if err != nil || fresh {
		t.Fatalf("processed retry fresh=%v err=%v", fresh, err)
	}
}

func TestAsyncCheckoutReactivatesCancelledOrg(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	orgID, _ := seedOrgAndQueue(t, s)
	if err := s.ApplySubscription(ctx, &billing.SubscriptionUpdate{EventType: "checkout.session.completed", OrgID: orgID, CustomerID: "cus_1", SubscriptionID: "sub_1", Plan: "pro", State: "active"}); err != nil {
		t.Fatal(err)
	}
	if err := s.ApplySubscription(ctx, &billing.SubscriptionUpdate{EventType: "customer.subscription.deleted", OrgID: orgID, CustomerID: "cus_1", SubscriptionID: "sub_1", State: "cancelled"}); err != nil {
		t.Fatal(err)
	}
	if err := s.ApplySubscription(ctx, &billing.SubscriptionUpdate{EventType: "checkout.session.async_payment_succeeded", OrgID: orgID, CustomerID: "cus_1", SubscriptionID: "sub_2", Plan: "team", State: "active"}); err != nil {
		t.Fatal(err)
	}
	b, _ := s.GetBilling(ctx, orgID)
	if b.Status != "active" || b.SubscriptionID != "sub_2" || b.Plan != "team" {
		t.Fatalf("async activation = %+v", b)
	}
}

func TestSetBillingCancelAtEnd(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	orgID, _ := seedOrgAndQueue(t, s)
	otherOrg, _ := seedOrgAndQueue(t, s)
	if _, err := s.SetBillingCancelAtEnd(ctx, orgID, true, "user", "user_1"); !errors.Is(err, ErrNotFound) {
		t.Fatalf("missing billing err = %v, want ErrNotFound", err)
	}
	periodEnd := time.Now().UTC().Add(30 * 24 * time.Hour)
	if err := s.ApplySubscription(ctx, &billing.SubscriptionUpdate{
		OrgID: orgID, CustomerID: "cus_1", SubscriptionID: "sub_1", Plan: "team", State: "active", PeriodEnd: &periodEnd,
	}); err != nil {
		t.Fatal(err)
	}
	b, err := s.SetBillingCancelAtEnd(ctx, orgID, true, "user", "user_1")
	if err != nil || !b.CancelAtEnd || b.SubscriptionID != "sub_1" {
		t.Fatalf("cancel billing = %+v err=%v", b, err)
	}
	if b, err = s.SetBillingCancelAtEnd(ctx, orgID, true, "user", "user_1"); err != nil || !b.CancelAtEnd {
		t.Fatalf("idempotent cancel = %+v err=%v", b, err)
	}
	if b, err = s.SetBillingCancelAtEnd(ctx, orgID, false, "user", "user_1"); err != nil || b.CancelAtEnd {
		t.Fatalf("resume billing = %+v err=%v", b, err)
	}
	if _, err := s.SetBillingCancelAtEnd(ctx, otherOrg, true, "user", "user_2"); !errors.Is(err, ErrNotFound) {
		t.Fatalf("cross-org cancel err = %v", err)
	}
	var scheduled, resumed int
	if err := s.Pool.QueryRow(ctx, `SELECT count(*) FILTER (WHERE action='billing.cancel_scheduled'), count(*) FILTER (WHERE action='billing.cancel_resumed') FROM cadelora.audit_log WHERE org_id=$1::uuid`, orgID).Scan(&scheduled, &resumed); err != nil {
		t.Fatal(err)
	}
	if scheduled != 2 || resumed != 1 {
		t.Fatalf("audit scheduled=%d resumed=%d, want 2 and 1", scheduled, resumed)
	}
	if err := s.ApplySubscription(ctx, &billing.SubscriptionUpdate{EventType: "customer.subscription.deleted", CustomerID: "cus_1", SubscriptionID: "sub_1", State: "cancelled"}); err != nil {
		t.Fatal(err)
	}
	if _, err := s.SetBillingCancelAtEnd(ctx, orgID, true, "user", "user_1"); !errors.Is(err, ErrInvalidState) {
		t.Fatalf("cancelled billing err = %v, want ErrInvalidState", err)
	}
}
