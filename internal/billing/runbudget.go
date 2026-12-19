package billing

import (
	"context"
	"errors"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

var (
	ErrBlocked          = errors.New("workspace is blocked from running work")
	ErrLimitReached     = errors.New("monthly usage or spend limit reached")
	ErrConcurrencyLimit = errors.New("concurrency limit reached")
	ErrNoEntitlement    = errors.New("workspace entitlement not found")
)

type RunBudget struct {
	pool                  *pgxpool.Pool
	overageCentsPerMinute int64
}

func New(pool *pgxpool.Pool) *RunBudget {
	return &RunBudget{pool: pool, overageCentsPerMinute: 1}
}

// SetOverageCentsPerMinute sets the metered price for worker time above a soft-cap allowance.
func (r *RunBudget) SetOverageCentsPerMinute(cents int64) {
	if cents >= 0 {
		r.overageCentsPerMinute = cents
	}
}

type entitlement struct {
	state          string
	includedSecond int64
	capMode        string
	maxConcurrency int
	spendCapCents  int64
}

type usage struct {
	usedSeconds int64
	billedCents int64
}

func loadEntitlement(ctx context.Context, tx pgx.Tx, orgID string) (entitlement, error) {
	var e entitlement
	err := tx.QueryRow(ctx, `
		SELECT state, included_worker_seconds, cap_mode, max_concurrency, spend_cap_cents
		FROM cadelora.org_entitlements
		WHERE org_id = $1::uuid
		FOR UPDATE`, orgID,
	).Scan(&e.state, &e.includedSecond, &e.capMode, &e.maxConcurrency, &e.spendCapCents)
	if errors.Is(err, pgx.ErrNoRows) {
		return e, ErrNoEntitlement
	}
	return e, err
}

func loadUsage(ctx context.Context, tx pgx.Tx, orgID string) (usage, error) {
	var u usage
	err := tx.QueryRow(ctx, `
		SELECT used_worker_seconds, billed_cents
		FROM cadelora.usage_rollups
		WHERE org_id = $1::uuid AND period_month = date_trunc('month', now())::date`, orgID,
	).Scan(&u.usedSeconds, &u.billedCents)
	if errors.Is(err, pgx.ErrNoRows) {
		return usage{}, nil
	}
	return u, err
}

func check(e entitlement, u usage) error {
	switch e.state {
	case "active", "past_due_grace":
	default:
		return ErrBlocked
	}
	if e.capMode == "hard_cap" && u.usedSeconds >= e.includedSecond {
		return ErrLimitReached
	}
	if e.spendCapCents > 0 && u.billedCents >= e.spendCapCents {
		return ErrLimitReached
	}
	return nil
}

// CheckAdmission rejects new work before it is admitted to a queue.
func (r *RunBudget) CheckAdmission(ctx context.Context, orgID string) error {
	tx, err := r.pool.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)
	if err := r.CheckAdmissionTx(ctx, tx, orgID); err != nil {
		return err
	}
	return tx.Commit(ctx)
}

func (r *RunBudget) CheckAdmissionTx(ctx context.Context, tx pgx.Tx, orgID string) error {
	e, err := loadEntitlement(ctx, tx, orgID)
	if err != nil {
		return err
	}
	u, err := loadUsage(ctx, tx, orgID)
	if err != nil {
		return err
	}
	return check(e, u)
}

// ReserveForJob is called inside the claim transaction, right before a job is leased.
func (r *RunBudget) ReserveForJob(ctx context.Context, tx pgx.Tx, orgID, jobID string, lease time.Duration) error {
	if _, err := tx.Exec(ctx, `DELETE FROM cadelora.run_budget_reservations WHERE org_id = $1::uuid AND expires_at <= now()`, orgID); err != nil {
		return err
	}
	e, err := loadEntitlement(ctx, tx, orgID)
	if err != nil {
		return err
	}
	u, err := loadUsage(ctx, tx, orgID)
	if err != nil {
		return err
	}
	if err := check(e, u); err != nil {
		return err
	}
	var active int
	if err := tx.QueryRow(ctx, `SELECT count(*) FROM cadelora.run_budget_reservations WHERE org_id = $1::uuid AND job_id <> $2::uuid AND expires_at > now()`, orgID, jobID).Scan(&active); err != nil {
		return err
	}
	if active >= e.maxConcurrency {
		return ErrConcurrencyLimit
	}
	_, err = tx.Exec(ctx, `
		INSERT INTO cadelora.run_budget_reservations (reservation_id, org_id, job_id, expires_at)
		VALUES ($1::uuid, $2::uuid, $3::uuid, now() + $4::interval)
		ON CONFLICT (org_id, job_id) DO UPDATE SET expires_at = EXCLUDED.expires_at`,
		uuid.NewString(), orgID, jobID, lease.String())
	return err
}

func (r *RunBudget) ExtendForJob(ctx context.Context, tx pgx.Tx, orgID, jobID string, lease time.Duration) error {
	_, err := tx.Exec(ctx, `
		UPDATE cadelora.run_budget_reservations
		SET expires_at = now() + $3::interval
		WHERE org_id = $1::uuid AND job_id = $2::uuid`, orgID, jobID, lease.String())
	return err
}

func (r *RunBudget) ReleaseForJob(ctx context.Context, tx pgx.Tx, orgID, jobID string) error {
	_, err := tx.Exec(ctx, `DELETE FROM cadelora.run_budget_reservations WHERE org_id = $1::uuid AND job_id = $2::uuid`, orgID, jobID)
	return err
}

func (r *RunBudget) RecordUsage(ctx context.Context, tx pgx.Tx, orgID, jobID, attemptID, billedReason string, seconds, costCents int64) error {
	if seconds < 0 {
		seconds = 0
	}
	if costCents < 0 {
		costCents = 0
	}
	overageSeconds := int64(0)
	if seconds > 0 {
		var included int64
		var capMode string
		if err := tx.QueryRow(ctx, `SELECT included_worker_seconds, cap_mode FROM cadelora.org_entitlements WHERE org_id=$1::uuid`, orgID).Scan(&included, &capMode); err == nil && capMode == "soft_cap" {
			// Ensure the current month row exists and lock it so concurrent
			// completions compute overage against a consistent total.
			if _, err := tx.Exec(ctx, `
				INSERT INTO cadelora.usage_rollups (org_id, period_month) VALUES ($1::uuid, date_trunc('month', now())::date)
				ON CONFLICT (org_id, period_month) DO NOTHING`, orgID); err != nil {
				return err
			}
			var used, prevOver, prevOverCents int64
			if err := tx.QueryRow(ctx, `
				SELECT used_worker_seconds, overage_seconds, overage_cost_cents
				FROM cadelora.usage_rollups
				WHERE org_id=$1::uuid AND period_month=date_trunc('month', now())::date
				FOR UPDATE`, orgID).Scan(&used, &prevOver, &prevOverCents); err != nil {
				return err
			}
			before := used - included
			if before < 0 {
				before = 0
			}
			after := used + seconds - included
			if after < 0 {
				after = 0
			}
			over := after - before
			if over > 0 {
				overageSeconds = over
				totalOver := prevOver + over
				totalDue := int64(0)
				if r.overageCentsPerMinute > 0 {
					totalDue = (totalOver*r.overageCentsPerMinute + 59) / 60
				}
				if totalDue > prevOverCents {
					costCents += totalDue - prevOverCents
				}
				if billedReason == "included_allowance" {
					billedReason = "metered_usage"
				}
			}
		}
	}
	if _, err := tx.Exec(ctx, `
		INSERT INTO cadelora.usage_events (org_id, job_id, attempt_id, billed_reason, billable_seconds, cost_cents)
		VALUES ($1::uuid, NULLIF($2, '')::uuid, NULLIF($3, '')::uuid, $4, $5, $6)`,
		orgID, jobID, attemptID, billedReason, seconds, costCents); err != nil {
		return err
	}
	_, err := tx.Exec(ctx, `
		INSERT INTO cadelora.usage_rollups (org_id, period_month, used_worker_seconds, billed_cents, overage_seconds, overage_cost_cents)
		VALUES ($1::uuid, date_trunc('month', now())::date, $2, $3, $4, $3)
		ON CONFLICT (org_id, period_month) DO UPDATE
		SET used_worker_seconds = cadelora.usage_rollups.used_worker_seconds + EXCLUDED.used_worker_seconds,
		    billed_cents = cadelora.usage_rollups.billed_cents + EXCLUDED.billed_cents,
		    overage_seconds = cadelora.usage_rollups.overage_seconds + EXCLUDED.overage_seconds,
		    overage_cost_cents = cadelora.usage_rollups.overage_cost_cents + EXCLUDED.overage_cost_cents,
		    updated_at = now()`,
		orgID, seconds, costCents, overageSeconds)
	return err
}
