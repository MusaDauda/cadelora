package postgres

import (
	"context"
	"errors"
	"time"

	"github.com/jackc/pgx/v5"
)

type UsageSummary struct {
	Plan               string `json:"plan"`
	State              string `json:"state"`
	CapMode            string `json:"capMode"`
	PeriodMonth        string `json:"periodMonth"`
	IncludedSeconds    int64  `json:"includedSeconds"`
	UsedSeconds        int64  `json:"usedSeconds"`
	RemainingSeconds   int64  `json:"remainingSeconds"`
	SpendCapCents      int64  `json:"spendCapCents"`
	BilledCents        int64  `json:"billedCents"`
	MaxConcurrency     int    `json:"maxConcurrency"`
	ActiveReservations int    `json:"activeReservations"`
	SandboxSeconds     int64  `json:"sandboxSeconds"`
	SandboxCostCents   int64  `json:"sandboxCostCents"`
}

type UsageEvent struct {
	ID         int64     `json:"id"`
	JobID      string    `json:"jobId,omitempty"`
	AttemptID  string    `json:"attemptId,omitempty"`
	SandboxID  string    `json:"sandboxId,omitempty"`
	MetricCode string    `json:"metricCode,omitempty"`
	Reason     string    `json:"reason"`
	Seconds    int64     `json:"seconds"`
	CostCents  int64     `json:"costCents"`
	CreatedAt  time.Time `json:"createdAt"`
}

type Member struct {
	UserID    string    `json:"userId"`
	Email     string    `json:"email"`
	Name      string    `json:"name,omitempty"`
	Role      string    `json:"role"`
	CreatedAt time.Time `json:"createdAt"`
}

func (s *Store) GetUsageSummary(ctx context.Context, orgID string) (*UsageSummary, error) {
	var u UsageSummary
	var period time.Time
	err := s.Pool.QueryRow(ctx, `
		SELECT e.plan, e.state, e.cap_mode, date_trunc('month', now())::date,
		       e.included_worker_seconds, COALESCE(r.used_worker_seconds, 0),
		       e.spend_cap_cents, COALESCE(r.billed_cents, 0), e.max_concurrency,
		       (SELECT count(*) FROM cadelora.run_budget_reservations res
		         WHERE res.org_id = o.org_id AND res.expires_at > now()),
		       COALESCE(r.sandbox_seconds, 0), COALESCE(r.sandbox_cost_cents, 0)
		FROM cadelora.orgs o
		JOIN cadelora.org_entitlements e ON e.org_id = o.org_id
		LEFT JOIN cadelora.usage_rollups r
		  ON r.org_id = o.org_id AND r.period_month = date_trunc('month', now())::date
		WHERE o.org_id = $1::uuid`, orgID).Scan(
		&u.Plan, &u.State, &u.CapMode, &period, &u.IncludedSeconds, &u.UsedSeconds,
		&u.SpendCapCents, &u.BilledCents, &u.MaxConcurrency, &u.ActiveReservations,
		&u.SandboxSeconds, &u.SandboxCostCents)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	u.PeriodMonth = period.Format("2006-01")
	u.RemainingSeconds = u.IncludedSeconds - u.UsedSeconds
	if u.RemainingSeconds < 0 {
		u.RemainingSeconds = 0
	}
	return &u, nil
}

type WorkerUsageDay struct {
	Date    string `json:"date"`
	Seconds int64  `json:"seconds"`
}

// DailyWorkerUsage covers the last 14 UTC dates, including today and idle days.
func (s *Store) DailyWorkerUsage(ctx context.Context, orgID string) ([]WorkerUsageDay, error) {
	rows, err := s.Pool.Query(ctx, `
  WITH window_end AS (SELECT (now() AT TIME ZONE 'UTC')::date AS today),
  totals AS (
   SELECT (created_at AT TIME ZONE 'UTC')::date AS day, sum(billable_seconds) AS seconds
   FROM cadelora.usage_events, window_end
   WHERE org_id = $1::uuid AND metric_code = 'worker_seconds'
     AND created_at >= ((today - 13)::timestamp AT TIME ZONE 'UTC')
     AND created_at <= now()
   GROUP BY 1
  )
  SELECT to_char(today - n, 'YYYY-MM-DD'), COALESCE(seconds, 0)::bigint
  FROM window_end CROSS JOIN generate_series(13, 0, -1) AS n
  LEFT JOIN totals ON day = today - n
  ORDER BY n DESC`, orgID)
	if err != nil {
		return nil, err
	}
	return pgx.CollectRows(rows, pgx.RowToStructByPos[WorkerUsageDay])
}

func (s *Store) ListUsageEvents(ctx context.Context, orgID string, limit int) ([]UsageEvent, error) {
	if limit <= 0 || limit > 200 {
		limit = 50
	}
	rows, err := s.Pool.Query(ctx, `
		SELECT usage_event_id, COALESCE(job_id::text, ''), COALESCE(attempt_id::text, ''),
		       COALESCE(sandbox_id::text, ''), metric_code, billed_reason, billable_seconds, cost_cents, created_at
		FROM cadelora.usage_events
		WHERE org_id = $1::uuid AND created_at >= date_trunc('month', now())
		ORDER BY created_at DESC
		LIMIT $2`, orgID, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []UsageEvent{}
	for rows.Next() {
		var e UsageEvent
		if err := rows.Scan(&e.ID, &e.JobID, &e.AttemptID, &e.SandboxID, &e.MetricCode, &e.Reason, &e.Seconds, &e.CostCents, &e.CreatedAt); err != nil {
			return nil, err
		}
		out = append(out, e)
	}
	return out, rows.Err()
}

func (s *Store) ListMembers(ctx context.Context, orgID string) ([]Member, error) {
	rows, err := s.Pool.Query(ctx, `
		SELECT m.user_id, u.email, COALESCE(u.name, ''), m.role, m.created_at
		FROM cadelora.org_members m
		JOIN cadelora.users u ON u.user_id = m.user_id
		WHERE m.org_id = $1::uuid
		ORDER BY m.created_at`, orgID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []Member{}
	for rows.Next() {
		var m Member
		if err := rows.Scan(&m.UserID, &m.Email, &m.Name, &m.Role, &m.CreatedAt); err != nil {
			return nil, err
		}
		out = append(out, m)
	}
	return out, rows.Err()
}
