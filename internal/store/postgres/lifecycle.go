package postgres

import (
	"context"
	"encoding/json"
	"errors"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
)

var (
	ErrNotFound     = errors.New("not found")
	ErrNoWork       = errors.New("no work available")
	ErrStaleFence   = errors.New("stale fencing token")
	ErrInvalidState = errors.New("invalid state")
)

type Assignment struct {
	AttemptID      string          `json:"attemptId"`
	JobID          string          `json:"jobId"`
	AttemptNo      int             `json:"attemptNo"`
	FencingToken   int64           `json:"fencingToken"`
	ControlEpoch   int64           `json:"controlEpoch"`
	Task           string          `json:"task"`
	Payload        json.RawMessage `json:"payload"`
	LeaseExpiresAt time.Time       `json:"leaseExpiresAt"`
}

func (s *Store) AdmitJob(ctx context.Context, orgID, queueID, task string, payload []byte, idempotencyKey string) (*Job, error) {
	if len(payload) == 0 {
		payload = []byte("{}")
	}
	if idempotencyKey != "" {
		var existing Job
		err := s.Pool.QueryRow(ctx, `
			SELECT job_id::text, org_id::text, queue_id::text, task, payload, status,
			       attempt_count, max_attempts, COALESCE(idempotency_key, ''), created_at, updated_at
			FROM cadelora.jobs
			WHERE org_id = $1::uuid AND idempotency_key = $2`, orgID, idempotencyKey,
		).Scan(&existing.ID, &existing.OrgID, &existing.QueueID, &existing.Task, &existing.Payload, &existing.Status,
			&existing.AttemptCount, &existing.MaxAttempts, &existing.IdempotencyKey, &existing.CreatedAt, &existing.UpdatedAt)
		if err == nil {
			return &existing, nil
		}
		if !errors.Is(err, pgx.ErrNoRows) {
			return nil, err
		}
	}
	if err := s.Budget.CheckAdmission(ctx, orgID); err != nil {
		return nil, err
	}
	id := uuid.NewString()
	var j Job
	err := s.Pool.QueryRow(ctx, `
		INSERT INTO cadelora.jobs (job_id, org_id, queue_id, task, payload, status, idempotency_key)
		VALUES ($1, $2::uuid, $3::uuid, $4, $5::jsonb, 'ready', NULLIF($6, ''))
		ON CONFLICT (org_id, idempotency_key) DO NOTHING
		RETURNING job_id::text, org_id::text, queue_id::text, task, payload, status,
		          attempt_count, max_attempts, COALESCE(idempotency_key, ''), created_at, updated_at`,
		id, orgID, queueID, task, string(payload), idempotencyKey,
	).Scan(&j.ID, &j.OrgID, &j.QueueID, &j.Task, &j.Payload, &j.Status,
		&j.AttemptCount, &j.MaxAttempts, &j.IdempotencyKey, &j.CreatedAt, &j.UpdatedAt)
	if err == nil {
		return &j, nil
	}
	if !errors.Is(err, pgx.ErrNoRows) {
		return nil, err
	}
	// Idempotent replay: return the job that already owns this key.
	err = s.Pool.QueryRow(ctx, `
		SELECT job_id::text, org_id::text, queue_id::text, task, payload, status,
		       attempt_count, max_attempts, COALESCE(idempotency_key, ''), created_at, updated_at
		FROM cadelora.jobs
		WHERE org_id = $1::uuid AND idempotency_key = $2`,
		orgID, idempotencyKey,
	).Scan(&j.ID, &j.OrgID, &j.QueueID, &j.Task, &j.Payload, &j.Status,
		&j.AttemptCount, &j.MaxAttempts, &j.IdempotencyKey, &j.CreatedAt, &j.UpdatedAt)
	if err != nil {
		return nil, err
	}
	return &j, nil
}

func (s *Store) ClaimWork(ctx context.Context, queueID, workerID string, lease time.Duration) (*Assignment, error) {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback(ctx)

	var jobID, orgID string
	err = tx.QueryRow(ctx, `
		SELECT job_id::text, org_id::text FROM cadelora.jobs
		WHERE queue_id = $1::uuid AND status IN ('ready', 'retry_wait')
		ORDER BY created_at
		FOR UPDATE SKIP LOCKED
		LIMIT 1`, queueID).Scan(&jobID, &orgID)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrNoWork
	}
	if err != nil {
		return nil, err
	}

	if err := s.Budget.ReserveForJob(ctx, tx, orgID, jobID, lease); err != nil {
		return nil, err
	}
	var a Assignment
	err = tx.QueryRow(ctx, `
		UPDATE cadelora.jobs
		SET status = 'leased', attempt_count = attempt_count + 1, updated_at = now()
		WHERE job_id = $1::uuid
		RETURNING org_id::text, task, payload, attempt_count`,
		jobID).Scan(&orgID, &a.Task, &a.Payload, &a.AttemptNo)
	if err != nil {
		return nil, err
	}

	if err := tx.QueryRow(ctx, `SELECT nextval('cadelora.fencing_token_seq')`).Scan(&a.FencingToken); err != nil {
		return nil, err
	}
	a.ControlEpoch = 1
	a.JobID = jobID
	a.AttemptID = uuid.NewString()
	a.LeaseExpiresAt = time.Now().UTC().Add(lease)

	if _, err := tx.Exec(ctx, `
		INSERT INTO cadelora.attempts
			(attempt_id, job_id, attempt_no, status, worker_id, fencing_token, control_epoch, lease_expires_at)
		VALUES ($1::uuid, $2::uuid, $3, 'leased', $4, $5, $6, $7)`,
		a.AttemptID, jobID, a.AttemptNo, workerID, a.FencingToken, a.ControlEpoch, a.LeaseExpiresAt,
	); err != nil {
		return nil, err
	}
	if err := insertEvent(ctx, tx, orgID, jobID, a.AttemptID, "attempt.leased", map[string]any{
		"attemptNo": a.AttemptNo, "workerId": workerID, "fencingToken": a.FencingToken,
	}); err != nil {
		return nil, err
	}
	if err := tx.Commit(ctx); err != nil {
		return nil, err
	}
	return &a, nil
}

func (s *Store) StartAttempt(ctx context.Context, attemptID string, fencingToken int64) error {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)

	var jobID, orgID string
	err = tx.QueryRow(ctx, `
		UPDATE cadelora.attempts a
		SET status = 'running', started_at = now()
		FROM cadelora.jobs j
		WHERE a.attempt_id = $1::uuid
		  AND a.fencing_token = $2
		  AND a.status = 'leased'
		  AND j.job_id = a.job_id
		RETURNING a.job_id::text, j.org_id::text`,
		attemptID, fencingToken).Scan(&jobID, &orgID)
	if errors.Is(err, pgx.ErrNoRows) {
		return staleOrInvalid(ctx, tx, attemptID, fencingToken)
	}
	if err != nil {
		return err
	}
	if err := insertEvent(ctx, tx, orgID, jobID, attemptID, "attempt.started", map[string]any{
		"fencingToken": fencingToken,
	}); err != nil {
		return err
	}
	return tx.Commit(ctx)
}

func (s *Store) Heartbeat(ctx context.Context, attemptID string, fencingToken int64, lease time.Duration) (time.Time, error) {
	var expires time.Time
	err := s.Pool.QueryRow(ctx, `
		UPDATE cadelora.attempts
		SET lease_expires_at = now() + $3::interval
		WHERE attempt_id = $1::uuid
		  AND fencing_token = $2
		  AND status IN ('leased', 'running')
		RETURNING lease_expires_at`,
		attemptID, fencingToken, lease.String()).Scan(&expires)
	if errors.Is(err, pgx.ErrNoRows) {
		return time.Time{}, ErrStaleFence
	}
	return expires, err
}

func (s *Store) CompleteAttempt(ctx context.Context, attemptID string, fencingToken int64, succeeded bool, errClass, errMsg string) (*Job, error) {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback(ctx)

	var jobID, orgID string
	var attemptNo, maxAttempts int
	var attemptStatus, jobStatus string
	var startedAt *time.Time
	err = tx.QueryRow(ctx, `
		SELECT a.job_id::text, j.org_id::text, a.attempt_no, j.max_attempts, a.status, j.status, a.started_at
		FROM cadelora.attempts a
		JOIN cadelora.jobs j ON j.job_id = a.job_id
		WHERE a.attempt_id = $1::uuid
		FOR UPDATE OF a, j`, attemptID).Scan(&jobID, &orgID, &attemptNo, &maxAttempts, &attemptStatus, &jobStatus, &startedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	if err := verifyFence(ctx, tx, attemptID, fencingToken); err != nil {
		return nil, err
	}
	if attemptStatus != "running" && attemptStatus != "leased" {
		return nil, ErrInvalidState
	}
	if jobStatus != "leased" {
		return nil, ErrStaleFence
	}
	var newer int
	if err := tx.QueryRow(ctx, `SELECT count(*) FROM cadelora.attempts WHERE job_id = $1::uuid AND attempt_no > $2`, jobID, attemptNo).Scan(&newer); err != nil {
		return nil, err
	}
	if newer > 0 {
		return nil, ErrStaleFence
	}

	if succeeded {
		if _, err := tx.Exec(ctx, `UPDATE cadelora.attempts SET status = 'succeeded', finished_at = now() WHERE attempt_id = $1::uuid`, attemptID); err != nil {
			return nil, err
		}
		if _, err := tx.Exec(ctx, `UPDATE cadelora.jobs SET status = 'succeeded', updated_at = now() WHERE job_id = $1::uuid`, jobID); err != nil {
			return nil, err
		}
		if err := insertEvent(ctx, tx, orgID, jobID, attemptID, "attempt.succeeded", map[string]any{"fencingToken": fencingToken}); err != nil {
			return nil, err
		}
	} else {
		nextStatus := "retry_wait"
		if attemptNo >= maxAttempts {
			nextStatus = "failed"
		}
		if _, err := tx.Exec(ctx, `
			UPDATE cadelora.attempts
			SET status = 'failed', finished_at = now(), error_class = NULLIF($2, ''), error_message = NULLIF($3, '')
			WHERE attempt_id = $1::uuid`, attemptID, errClass, errMsg); err != nil {
			return nil, err
		}
		if _, err := tx.Exec(ctx, `UPDATE cadelora.jobs SET status = $2, updated_at = now() WHERE job_id = $1::uuid`, jobID, nextStatus); err != nil {
			return nil, err
		}
		if err := insertEvent(ctx, tx, orgID, jobID, attemptID, "attempt.failed", map[string]any{
			"fencingToken": fencingToken, "errorClass": errClass, "nextStatus": nextStatus,
		}); err != nil {
			return nil, err
		}
	}

	var usedSeconds int64
	if startedAt != nil {
		usedSeconds = int64(time.Since(*startedAt).Seconds())
		if usedSeconds < 1 {
			usedSeconds = 1
		}
	}
	if err := s.Budget.RecordUsage(ctx, tx, orgID, jobID, attemptID, "included_allowance", usedSeconds, 0); err != nil {
		return nil, err
	}
	if err := s.Budget.ReleaseForJob(ctx, tx, orgID, jobID); err != nil {
		return nil, err
	}

	j, err := scanJob(ctx, tx, jobID)
	if err != nil {
		return nil, err
	}
	if err := tx.Commit(ctx); err != nil {
		return nil, err
	}
	return j, nil
}

func verifyFence(ctx context.Context, tx pgx.Tx, attemptID string, fencingToken int64) error {
	var token int64
	err := tx.QueryRow(ctx, `SELECT fencing_token FROM cadelora.attempts WHERE attempt_id = $1::uuid`, attemptID).Scan(&token)
	if errors.Is(err, pgx.ErrNoRows) {
		return ErrNotFound
	}
	if err != nil {
		return err
	}
	if token != fencingToken {
		return ErrStaleFence
	}
	return nil
}

func staleOrInvalid(ctx context.Context, tx pgx.Tx, attemptID string, fencingToken int64) error {
	if err := verifyFence(ctx, tx, attemptID, fencingToken); err != nil {
		return err
	}
	return ErrInvalidState
}

func insertEvent(ctx context.Context, tx pgx.Tx, orgID, jobID, attemptID, eventType string, data map[string]any) error {
	raw, err := json.Marshal(data)
	if err != nil {
		return err
	}
	_, err = tx.Exec(ctx, `
		INSERT INTO cadelora.events (org_id, job_id, attempt_id, type, data)
		VALUES ($1::uuid, $2::uuid, NULLIF($3, '')::uuid, $4, $5::jsonb)`,
		orgID, jobID, attemptID, eventType, string(raw))
	return err
}

func scanJob(ctx context.Context, tx pgx.Tx, jobID string) (*Job, error) {
	var j Job
	err := tx.QueryRow(ctx, `
		SELECT job_id::text, org_id::text, queue_id::text, task, payload, status,
		       attempt_count, max_attempts, COALESCE(idempotency_key, ''), created_at, updated_at
		FROM cadelora.jobs WHERE job_id = $1::uuid`, jobID,
	).Scan(&j.ID, &j.OrgID, &j.QueueID, &j.Task, &j.Payload, &j.Status,
		&j.AttemptCount, &j.MaxAttempts, &j.IdempotencyKey, &j.CreatedAt, &j.UpdatedAt)
	if err != nil {
		return nil, err
	}
	return &j, nil
}
