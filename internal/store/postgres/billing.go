package postgres

import (
	"context"
	"errors"
	"strings"
	"time"

	"github.com/MusaDauda/cadelora/internal/billing"
	"github.com/jackc/pgx/v5"
)

type Billing struct {
	OrgID          string     `json:"orgId"`
	CustomerID     string     `json:"customerId,omitempty"`
	SubscriptionID string     `json:"subscriptionId,omitempty"`
	Plan           string     `json:"plan"`
	Status         string     `json:"status"`
	PeriodEnd      *time.Time `json:"currentPeriodEnd,omitempty"`
	CancelAtEnd    bool       `json:"cancelAtPeriodEnd"`
	UpdatedAt      time.Time  `json:"updatedAt"`
}

func planLimits(plan string) (included int64, concurrency int, spendCap int64, capMode string) {
	switch plan {
	case "team":
		return 36000, 20, 0, "soft_cap"
	default:
		return 7200, 5, 0, "soft_cap"
	}
}

func (s *Store) GetBilling(ctx context.Context, orgID string) (*Billing, error) {
	var b Billing
	err := s.Pool.QueryRow(ctx, `
		SELECT org_id::text, COALESCE(stripe_customer_id, ''), COALESCE(stripe_subscription_id, ''),
		       plan, status, current_period_end, cancel_at_period_end, updated_at
		FROM cadelora.org_billing WHERE org_id = $1::uuid`, orgID).Scan(
		&b.OrgID, &b.CustomerID, &b.SubscriptionID, &b.Plan, &b.Status,
		&b.PeriodEnd, &b.CancelAtEnd, &b.UpdatedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	return &b, nil
}

func (s *Store) ApplySubscription(ctx context.Context, u *billing.SubscriptionUpdate) error {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)
	orgID := u.OrgID
	if orgID == "" && u.CustomerID != "" {
		err := tx.QueryRow(ctx, `SELECT org_id::text FROM cadelora.org_billing WHERE stripe_customer_id = $1`, u.CustomerID).Scan(&orgID)
		if errors.Is(err, pgx.ErrNoRows) {
			return ErrNotFound
		}
		if err != nil {
			return err
		}
	}
	if orgID == "" {
		return ErrNotFound
	}
	var orgExists bool
	if err := tx.QueryRow(ctx, `SELECT EXISTS(SELECT 1 FROM cadelora.orgs WHERE org_id = $1::uuid)`, orgID).Scan(&orgExists); err != nil {
		return err
	}
	if !orgExists {
		return ErrNotFound
	}
	var current Billing
	err = tx.QueryRow(ctx, `
		SELECT org_id::text, COALESCE(stripe_customer_id, ''), COALESCE(stripe_subscription_id, ''),
		       plan, status, current_period_end, cancel_at_period_end, updated_at
		FROM cadelora.org_billing WHERE org_id = $1::uuid FOR UPDATE`, orgID).Scan(
		&current.OrgID, &current.CustomerID, &current.SubscriptionID, &current.Plan,
		&current.Status, &current.PeriodEnd, &current.CancelAtEnd, &current.UpdatedAt)
	if err != nil && !errors.Is(err, pgx.ErrNoRows) {
		return err
	}
	if errors.Is(err, pgx.ErrNoRows) {
		current.Plan = "pro"
		current.Status = "inactive"
	}
	isCheckoutEvent := strings.HasPrefix(u.EventType, "checkout.session.")
	// Ignore late events from an older subscription once a newer one is attached.
	if !isCheckoutEvent && current.SubscriptionID != "" && u.SubscriptionID != "" && u.SubscriptionID != current.SubscriptionID {
		return nil
	}
	// A cancelled workspace stays cancelled until a fresh checkout completes.
	if !isCheckoutEvent && current.Status == "cancelled" {
		return nil
	}
	if (u.EventType == "invoice.paid" || u.EventType == "invoice.payment_failed") && u.SubscriptionID == "" {
		return nil
	}
	// Ignore a delayed checkout session for an older subscription while one is active.
	if isCheckoutEvent && current.SubscriptionID != "" && u.SubscriptionID != "" &&
		u.SubscriptionID != current.SubscriptionID && (current.Status == "active" || current.Status == "past_due_grace") {
		return nil
	}
	if u.CustomerID != "" {
		current.CustomerID = u.CustomerID
	}
	if u.SubscriptionID != "" {
		current.SubscriptionID = u.SubscriptionID
	}
	if u.Plan != "" {
		current.Plan = u.Plan
	}
	if u.State != "" {
		current.Status = u.State
	}
	if u.PeriodEnd != nil {
		current.PeriodEnd = u.PeriodEnd
	}
	if isCheckoutEvent {
		current.CancelAtEnd = false
	} else if u.CancelAtEnd != nil {
		current.CancelAtEnd = *u.CancelAtEnd
	}
	if _, err := tx.Exec(ctx, `
		INSERT INTO cadelora.org_billing
			(org_id, stripe_customer_id, stripe_subscription_id, plan, status, current_period_end, cancel_at_period_end, updated_at)
		VALUES ($1::uuid, NULLIF($2,''), NULLIF($3,''), $4, $5, $6, $7, now())
		ON CONFLICT (org_id) DO UPDATE SET
			stripe_customer_id = EXCLUDED.stripe_customer_id,
			stripe_subscription_id = EXCLUDED.stripe_subscription_id,
			plan = EXCLUDED.plan,
			status = EXCLUDED.status,
			current_period_end = EXCLUDED.current_period_end,
			cancel_at_period_end = EXCLUDED.cancel_at_period_end,
			updated_at = now()`,
		orgID, current.CustomerID, current.SubscriptionID, current.Plan, current.Status,
		current.PeriodEnd, current.CancelAtEnd); err != nil {
		return err
	}
	included, concurrency, spendCap, capMode := planLimits(current.Plan)
	state := current.Status
	switch state {
	case "active", "past_due_grace":
	default:
		state = "cancelled"
	}
	if _, err := tx.Exec(ctx, `
		UPDATE cadelora.org_entitlements
		SET plan = $2, state = $3, included_worker_seconds = $4,
		    max_concurrency = $5, spend_cap_cents = $6, cap_mode = $7, updated_at = now()
		WHERE org_id = $1::uuid`,
		orgID, current.Plan, state, included, concurrency, spendCap, capMode); err != nil {
		return err
	}
	if _, err := tx.Exec(ctx, `UPDATE cadelora.orgs SET plan = $2 WHERE org_id = $1::uuid`, orgID, current.Plan); err != nil {
		return err
	}
	return tx.Commit(ctx)
}

// SetBillingCancelAtEnd updates the local cancellation flag after Stripe accepted the change.
func (s *Store) SetBillingCancelAtEnd(ctx context.Context, orgID string, cancel bool, actorType, actor string) (*Billing, error) {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback(ctx)
	var b Billing
	err = tx.QueryRow(ctx, `
		SELECT org_id::text, COALESCE(stripe_customer_id, ''), COALESCE(stripe_subscription_id, ''),
		       plan, status, current_period_end, cancel_at_period_end, updated_at
		FROM cadelora.org_billing WHERE org_id = $1::uuid FOR UPDATE`, orgID).Scan(
		&b.OrgID, &b.CustomerID, &b.SubscriptionID, &b.Plan, &b.Status,
		&b.PeriodEnd, &b.CancelAtEnd, &b.UpdatedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	if b.SubscriptionID == "" || (b.Status != "active" && b.Status != "past_due_grace") {
		return nil, ErrInvalidState
	}
	action := "billing.cancel_resumed"
	if cancel {
		action = "billing.cancel_scheduled"
	}
	if err := tx.QueryRow(ctx, `
		UPDATE cadelora.org_billing SET cancel_at_period_end=$2, updated_at=now()
		WHERE org_id=$1::uuid RETURNING updated_at`, orgID, cancel).Scan(&b.UpdatedAt); err != nil {
		return nil, err
	}
	if err := insertAuditTx(ctx, tx, orgID, actorType, actor, action, "billing", orgID, map[string]any{
		"subscriptionId": b.SubscriptionID, "cancelAtPeriodEnd": cancel,
	}); err != nil {
		return nil, err
	}
	if err := tx.Commit(ctx); err != nil {
		return nil, err
	}
	b.CancelAtEnd = cancel
	return &b, nil
}

func (s *Store) StartStripeEvent(ctx context.Context, eventID, eventType string, payload []byte) (bool, error) {
	tag, err := s.Pool.Exec(ctx, `
		INSERT INTO cadelora.stripe_events (event_id, event_type, payload)
		VALUES ($1, $2, $3::jsonb)
		ON CONFLICT (event_id) DO NOTHING`, eventID, eventType, string(payload))
	if err != nil {
		return false, err
	}
	if tag.RowsAffected() == 1 {
		return true, nil
	}
	var processed *time.Time
	if err := s.Pool.QueryRow(ctx, `SELECT processed_at FROM cadelora.stripe_events WHERE event_id = $1`, eventID).Scan(&processed); err != nil {
		return false, err
	}
	return processed == nil, nil
}

func (s *Store) FinishStripeEvent(ctx context.Context, eventID string) error {
	_, err := s.Pool.Exec(ctx, `UPDATE cadelora.stripe_events SET processed_at = now() WHERE event_id = $1`, eventID)
	return err
}
