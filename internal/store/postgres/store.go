package postgres

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"strings"
	"time"

	"github.com/MusaDauda/cadelora/internal/billing"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type Store struct {
	Pool   *pgxpool.Pool
	Budget *billing.RunBudget
}

func Open(ctx context.Context, url string) (*Store, error) {
	pool, err := OpenPool(ctx, url)
	if err != nil {
		return nil, err
	}
	return &Store{Pool: pool, Budget: billing.New(pool)}, nil
}

func (s *Store) Close() { s.Pool.Close() }

type Job struct {
	ID             string          `json:"id"`
	OrgID          string          `json:"orgId"`
	QueueID        string          `json:"queueId"`
	Task           string          `json:"task"`
	Payload        json.RawMessage `json:"payload"`
	Status         string          `json:"status"`
	AttemptCount   int             `json:"attemptCount"`
	MaxAttempts    int             `json:"maxAttempts"`
	IdempotencyKey string          `json:"idempotencyKey,omitempty"`
	CreatedAt      time.Time       `json:"createdAt"`
	UpdatedAt      time.Time       `json:"updatedAt"`
}

type Attempt struct {
	ID             string     `json:"id"`
	JobID          string     `json:"jobId"`
	AttemptNo      int        `json:"attemptNo"`
	Status         string     `json:"status"`
	WorkerID       string     `json:"workerId,omitempty"`
	FencingToken   int64      `json:"fencingToken"`
	ControlEpoch   int64      `json:"controlEpoch"`
	LeaseExpiresAt *time.Time `json:"leaseExpiresAt,omitempty"`
	StartedAt      *time.Time `json:"startedAt,omitempty"`
	FinishedAt     *time.Time `json:"finishedAt,omitempty"`
	ErrorClass     string     `json:"errorClass,omitempty"`
	ErrorMessage   string     `json:"errorMessage,omitempty"`
	CreatedAt      time.Time  `json:"createdAt"`
}

type Action struct {
	ID         string          `json:"id"`
	JobID      string          `json:"jobId"`
	AttemptID  string          `json:"attemptId,omitempty"`
	ActionKey  string          `json:"actionKey"`
	Kind       string          `json:"kind"`
	Summary    string          `json:"summary,omitempty"`
	Status     string          `json:"status"`
	Evidence   json.RawMessage `json:"evidence"`
	ResolvedBy string          `json:"resolvedBy,omitempty"`
	ResolvedAt *time.Time      `json:"resolvedAt,omitempty"`
	CreatedAt  time.Time       `json:"createdAt"`
}

func (s *Store) ListJobs(ctx context.Context, orgID string, limit int) ([]Job, error) {
	if limit <= 0 || limit > 200 {
		limit = 50
	}
	rows, err := s.Pool.Query(ctx, `SELECT job_id::text, org_id::text, queue_id::text, task, payload, status, attempt_count, max_attempts, COALESCE(idempotency_key,''), created_at, updated_at FROM cadelora.jobs WHERE org_id=$1::uuid ORDER BY created_at DESC LIMIT $2`, orgID, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var out []Job
	for rows.Next() {
		var j Job
		if err := rows.Scan(&j.ID, &j.OrgID, &j.QueueID, &j.Task, &j.Payload, &j.Status, &j.AttemptCount, &j.MaxAttempts, &j.IdempotencyKey, &j.CreatedAt, &j.UpdatedAt); err != nil {
			return nil, err
		}
		out = append(out, j)
	}
	return out, rows.Err()
}

func (s *Store) GetJob(ctx context.Context, id string) (*Job, error) {
	var j Job
	err := s.Pool.QueryRow(ctx, `SELECT job_id::text, org_id::text, queue_id::text, task, payload, status, attempt_count, max_attempts, COALESCE(idempotency_key,''), created_at, updated_at FROM cadelora.jobs WHERE job_id=$1::uuid`, id).Scan(&j.ID, &j.OrgID, &j.QueueID, &j.Task, &j.Payload, &j.Status, &j.AttemptCount, &j.MaxAttempts, &j.IdempotencyKey, &j.CreatedAt, &j.UpdatedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	return &j, nil
}

func (s *Store) ListAttempts(ctx context.Context, jobID string) ([]Attempt, error) {
	rows, err := s.Pool.Query(ctx, `SELECT attempt_id::text, job_id::text, attempt_no, status, COALESCE(worker_id,''), fencing_token, control_epoch, lease_expires_at, started_at, finished_at, COALESCE(error_class,''), COALESCE(error_message,''), created_at FROM cadelora.attempts WHERE job_id=$1::uuid ORDER BY attempt_no DESC`, jobID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var out []Attempt
	for rows.Next() {
		var a Attempt
		if err := rows.Scan(&a.ID, &a.JobID, &a.AttemptNo, &a.Status, &a.WorkerID, &a.FencingToken, &a.ControlEpoch, &a.LeaseExpiresAt, &a.StartedAt, &a.FinishedAt, &a.ErrorClass, &a.ErrorMessage, &a.CreatedAt); err != nil {
			return nil, err
		}
		out = append(out, a)
	}
	return out, rows.Err()
}

func (s *Store) ListActions(ctx context.Context, orgID string) ([]Action, error) {
	rows, err := s.Pool.Query(ctx, `SELECT action_id::text, job_id::text, COALESCE(attempt_id::text,''), action_key, kind, COALESCE(summary,''), status, evidence, COALESCE(resolved_by,''), resolved_at, created_at FROM cadelora.actions WHERE org_id=$1::uuid ORDER BY created_at DESC LIMIT 200`, orgID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var out []Action
	for rows.Next() {
		var a Action
		if err := rows.Scan(&a.ID, &a.JobID, &a.AttemptID, &a.ActionKey, &a.Kind, &a.Summary, &a.Status, &a.Evidence, &a.ResolvedBy, &a.ResolvedAt, &a.CreatedAt); err != nil {
			return nil, err
		}
		out = append(out, a)
	}
	return out, rows.Err()
}

func (s *Store) GetJobForOrg(ctx context.Context, id, orgID string) (*Job, error) {
	var j Job
	err := s.Pool.QueryRow(ctx, `
		SELECT job_id::text, org_id::text, queue_id::text, task, payload, status,
		       attempt_count, max_attempts, COALESCE(idempotency_key, ''), created_at, updated_at
		FROM cadelora.jobs WHERE job_id = $1::uuid AND org_id = $2::uuid`, id, orgID,
	).Scan(&j.ID, &j.OrgID, &j.QueueID, &j.Task, &j.Payload, &j.Status,
		&j.AttemptCount, &j.MaxAttempts, &j.IdempotencyKey, &j.CreatedAt, &j.UpdatedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	return &j, nil
}

func (s *Store) ListActionsForJob(ctx context.Context, jobID string) ([]Action, error) {
	rows, err := s.Pool.Query(ctx, `
		SELECT action_id::text, job_id::text, COALESCE(attempt_id::text, ''), action_key, kind,
		       COALESCE(summary, ''), status, evidence, COALESCE(resolved_by, ''), resolved_at, created_at
		FROM cadelora.actions WHERE job_id = $1::uuid ORDER BY created_at DESC`, jobID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var out []Action
	for rows.Next() {
		var a Action
		if err := rows.Scan(&a.ID, &a.JobID, &a.AttemptID, &a.ActionKey, &a.Kind, &a.Summary,
			&a.Status, &a.Evidence, &a.ResolvedBy, &a.ResolvedAt, &a.CreatedAt); err != nil {
			return nil, err
		}
		out = append(out, a)
	}
	return out, rows.Err()
}

type JobCounts struct {
	Total     int `json:"total"`
	Running   int `json:"running"`
	Attention int `json:"attention"`
	Succeeded int `json:"succeeded"`
}

func (s *Store) JobCounts(ctx context.Context, orgID string) (JobCounts, error) {
	var c JobCounts
	err := s.Pool.QueryRow(ctx, `
		SELECT count(*),
		       count(*) FILTER (WHERE status IN ('leased','running')),
		       count(*) FILTER (WHERE status IN ('failed','dead_lettered','held')),
		       count(*) FILTER (WHERE status = 'succeeded')
		FROM cadelora.jobs WHERE org_id = $1::uuid`, orgID).Scan(&c.Total, &c.Running, &c.Attention, &c.Succeeded)
	return c, err
}

// ListJobsPage returns a filtered page of runs plus the total matching count.
func (s *Store) ListJobsPage(ctx context.Context, orgID, statusGroup, query string, limit, offset int) ([]Job, int, error) {
	if limit <= 0 || limit > 200 {
		limit = 50
	}
	if offset < 0 {
		offset = 0
	}
	where := "org_id = $1::uuid"
	args := []any{orgID}
	switch statusGroup {
	case "running":
		where += " AND status IN ('leased','running')"
	case "attention":
		where += " AND status IN ('failed','dead_lettered','held')"
	case "succeeded":
		where += " AND status = 'succeeded'"
	}
	if query = strings.TrimSpace(query); query != "" {
		args = append(args, query)
		where += fmt.Sprintf(" AND (strpos(lower(job_id::text), lower($%d)) > 0 OR strpos(lower(task), lower($%d)) > 0)", len(args), len(args))
	}
	var total int
	if err := s.Pool.QueryRow(ctx, `SELECT count(*) FROM cadelora.jobs WHERE `+where, args...).Scan(&total); err != nil {
		return nil, 0, err
	}
	args = append(args, limit, offset)
	rows, err := s.Pool.Query(ctx, fmt.Sprintf(`
		SELECT %s FROM cadelora.jobs WHERE %s
		ORDER BY created_at DESC, job_id DESC
		LIMIT $%d OFFSET $%d`, jobCols, where, len(args)-1, len(args)), args...)
	if err != nil {
		return nil, 0, err
	}
	defer rows.Close()
	out := []Job{}
	for rows.Next() {
		var j Job
		if err := rows.Scan(&j.ID, &j.OrgID, &j.QueueID, &j.Task, &j.Payload, &j.Status, &j.AttemptCount, &j.MaxAttempts, &j.IdempotencyKey, &j.CreatedAt, &j.UpdatedAt); err != nil {
			return nil, 0, err
		}
		out = append(out, j)
	}
	return out, total, rows.Err()
}
