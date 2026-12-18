package postgres

import (
	"context"
	"encoding/json"
	"errors"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
)

type Event struct {
	ID        int64           `json:"id"`
	Type      string          `json:"type"`
	AttemptID string          `json:"attemptId,omitempty"`
	Data      json.RawMessage `json:"data"`
	CreatedAt time.Time       `json:"createdAt"`
}

type LogLine struct {
	Level     string    `json:"level"`
	Line      string    `json:"line"`
	AttemptID string    `json:"attemptId,omitempty"`
	CreatedAt time.Time `json:"createdAt"`
}

type QueueState struct {
	ID           string `json:"id"`
	Name         string `json:"name"`
	Paused       bool   `json:"paused"`
	Ready        int    `json:"ready"`
	Leased       int    `json:"leased"`
	RetryWait    int    `json:"retryWait"`
	Failed       int    `json:"failed"`
	UsedSeconds  int64  `json:"usedWorkerSeconds"`
	IncludedSecs int64  `json:"includedWorkerSeconds"`
	CapMode      string `json:"capMode"`
	State        string `json:"state"`
}

type UsageState struct {
	Plan               string `json:"plan"`
	State              string `json:"state"`
	UsedWorkerSeconds  int64  `json:"usedWorkerSeconds"`
	IncludedWorkerSecs int64  `json:"includedWorkerSeconds"`
	BilledCents        int64  `json:"billedCents"`
	SpendCapCents      int64  `json:"spendCapCents"`
	CapMode            string `json:"capMode"`
	MaxConcurrency     int    `json:"maxConcurrency"`
}

type ReplayPreview struct {
	RunID       string `json:"runId"`
	Status      string `json:"status"`
	Attempts    int    `json:"attempts"`
	NextAttempt int    `json:"nextAttempt"`
	Task        string `json:"task"`
	Message     string `json:"message"`
}

func (s *Store) ListEvents(ctx context.Context, jobID string, limit int) ([]Event, error) {
	if limit <= 0 || limit > 500 {
		limit = 200
	}
	rows, err := s.Pool.Query(ctx, `
		SELECT event_id, type, COALESCE(attempt_id::text, ''), data, created_at
		FROM cadelora.events
		WHERE job_id = $1::uuid
		ORDER BY created_at DESC, event_id DESC
		LIMIT $2`, jobID, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []Event{}
	for rows.Next() {
		var e Event
		if err := rows.Scan(&e.ID, &e.Type, &e.AttemptID, &e.Data, &e.CreatedAt); err != nil {
			return nil, err
		}
		out = append(out, e)
	}
	for i, j := 0, len(out)-1; i < j; i, j = i+1, j-1 {
		out[i], out[j] = out[j], out[i]
	}
	return out, rows.Err()
}

func (s *Store) ListLogs(ctx context.Context, jobID string, limit int) ([]LogLine, error) {
	if limit <= 0 || limit > 500 {
		limit = 200
	}
	rows, err := s.Pool.Query(ctx, `
		SELECT level, line, COALESCE(attempt_id::text, ''), created_at
		FROM cadelora.attempt_logs
		WHERE job_id = $1::uuid
		ORDER BY created_at DESC, log_id DESC
		LIMIT $2`, jobID, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []LogLine{}
	for rows.Next() {
		var l LogLine
		if err := rows.Scan(&l.Level, &l.Line, &l.AttemptID, &l.CreatedAt); err != nil {
			return nil, err
		}
		out = append(out, l)
	}
	for i, j := 0, len(out)-1; i < j; i, j = i+1, j-1 {
		out[i], out[j] = out[j], out[i]
	}
	return out, rows.Err()
}

func (s *Store) QueueState(ctx context.Context, queueID string) (*QueueState, error) {
	var q QueueState
	var orgID string
	err := s.Pool.QueryRow(ctx, `
		SELECT q.queue_id::text, q.org_id::text, q.name, q.paused,
		       count(*) FILTER (WHERE j.status = 'ready'),
		       count(*) FILTER (WHERE j.status = 'leased'),
		       count(*) FILTER (WHERE j.status = 'retry_wait'),
		       count(*) FILTER (WHERE j.status = 'failed')
		FROM cadelora.queues q
		LEFT JOIN cadelora.jobs j ON j.queue_id = q.queue_id
		WHERE q.queue_id = $1::uuid
		GROUP BY q.queue_id, q.org_id, q.name, q.paused`, queueID,
	).Scan(&q.ID, &orgID, &q.Name, &q.Paused, &q.Ready, &q.Leased, &q.RetryWait, &q.Failed)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	usage, err := s.GetUsage(ctx, orgID)
	if err != nil {
		return nil, err
	}
	q.UsedSeconds = usage.UsedWorkerSeconds
	q.IncludedSecs = usage.IncludedWorkerSecs
	q.CapMode = usage.CapMode
	q.State = usage.State
	return &q, nil
}

func (s *Store) GetUsage(ctx context.Context, orgID string) (*UsageState, error) {
	var u UsageState
	err := s.Pool.QueryRow(ctx, `
		SELECT e.plan, e.state, e.included_worker_seconds, e.cap_mode, e.max_concurrency,
		       e.spend_cap_cents, COALESCE(r.used_worker_seconds, 0), COALESCE(r.billed_cents, 0)
		FROM cadelora.org_entitlements e
		LEFT JOIN cadelora.usage_rollups r
		  ON r.org_id = e.org_id AND r.period_month = date_trunc('month', now())::date
		WHERE e.org_id = $1::uuid`, orgID,
	).Scan(&u.Plan, &u.State, &u.IncludedWorkerSecs, &u.CapMode, &u.MaxConcurrency,
		&u.SpendCapCents, &u.UsedWorkerSeconds, &u.BilledCents)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	return &u, nil
}

func (s *Store) PreviewReplay(ctx context.Context, jobID string) (*ReplayPreview, error) {
	job, err := s.GetJob(ctx, jobID)
	if err != nil {
		return nil, err
	}
	if job == nil {
		return nil, ErrNotFound
	}
	return &ReplayPreview{
		RunID:       job.ID,
		Status:      job.Status,
		Attempts:    job.AttemptCount,
		NextAttempt: job.AttemptCount + 1,
		Task:        job.Task,
		Message:     "Replay creates a new attempt with a fresh fencing token. The original payload is reused.",
	}, nil
}

func (s *Store) AppendLog(ctx context.Context, orgID, jobID, attemptID, level, line string) error {
	_, err := s.Pool.Exec(ctx, `
		INSERT INTO cadelora.attempt_logs (org_id, job_id, attempt_id, level, line)
		VALUES ($1::uuid, $2::uuid, NULLIF($3, '')::uuid, $4, $5)`,
		orgID, jobID, attemptID, level, line)
	return err
}

// AppendAttemptLog records a worker log line only when the attempt holds the
// current fencing token and is still active.
func (s *Store) AppendAttemptLog(ctx context.Context, attemptID string, fencingToken int64, level, line string) error {
	if level == "" {
		level = "info"
	}
	if len(level) > 16 {
		level = level[:16]
	}
	if len(line) > 2000 {
		line = strings.ToValidUTF8(line[:2000], "")
	}
	tag, err := s.Pool.Exec(ctx, `
		INSERT INTO cadelora.attempt_logs (org_id, job_id, attempt_id, level, line)
		SELECT j.org_id, a.job_id, a.attempt_id, $3, $4
		FROM cadelora.attempts a
		JOIN cadelora.jobs j ON j.job_id = a.job_id
		WHERE a.attempt_id = $1::uuid AND a.fencing_token = $2
		  AND a.status IN ('leased', 'running')`,
		attemptID, fencingToken, level, line)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrStaleFence
	}
	return nil
}
