package postgres

import (
	"context"
	"errors"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
)

type Batch struct {
	ID           string    `json:"id"`
	OrgID        string    `json:"orgId"`
	QueueID      string    `json:"queueId"`
	Name         string    `json:"name"`
	Task         string    `json:"task"`
	Status       string    `json:"status"`
	Total        int       `json:"total"`
	Ready        int       `json:"ready"`
	Running      int       `json:"running"`
	Succeeded    int       `json:"succeeded"`
	Failed       int       `json:"failed"`
	Cancelled    int       `json:"cancelled"`
	DeadLettered int       `json:"deadLettered"`
	CreatedAt    time.Time `json:"createdAt"`
}

const batchSummaryQuery = `
SELECT b.batch_id::text, b.org_id::text, b.queue_id::text, b.name, b.task, b.status, b.created_at,
  count(j.job_id) FILTER (WHERE j.status IN ('ready','retry_wait','scheduled','held')),
  count(j.job_id) FILTER (WHERE j.status = 'leased'),
  count(j.job_id) FILTER (WHERE j.status = 'succeeded'),
  count(j.job_id) FILTER (WHERE j.status = 'failed'),
  count(j.job_id) FILTER (WHERE j.status = 'cancelled'),
  count(j.job_id) FILTER (WHERE j.status = 'dead_lettered')
FROM cadelora.batches b
LEFT JOIN cadelora.jobs j ON j.batch_id = b.batch_id
WHERE b.org_id = $1::uuid`

func scanBatch(row pgx.Row) (*Batch, error) {
	var b Batch
	var storedStatus string
	if err := row.Scan(&b.ID, &b.OrgID, &b.QueueID, &b.Name, &b.Task, &storedStatus, &b.CreatedAt,
		&b.Ready, &b.Running, &b.Succeeded, &b.Failed, &b.Cancelled, &b.DeadLettered); err != nil {
		return nil, err
	}
	b.Total = b.Ready + b.Running + b.Succeeded + b.Failed + b.Cancelled + b.DeadLettered
	switch {
	case storedStatus == "cancelling":
		b.Status = "cancelling"
	case b.Ready+b.Running > 0:
		b.Status = "running"
	case b.Cancelled > 0 && b.Failed+b.DeadLettered == 0:
		b.Status = "cancelled"
	case b.Failed+b.DeadLettered > 0:
		b.Status = "completed_with_failures"
	default:
		b.Status = "completed"
	}
	return &b, nil
}

func (s *Store) ListBatches(ctx context.Context, orgID string) ([]Batch, error) {
	rows, err := s.Pool.Query(ctx, batchSummaryQuery+` GROUP BY b.batch_id ORDER BY b.created_at DESC LIMIT 200`, orgID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []Batch{}
	for rows.Next() {
		b, err := scanBatch(rows)
		if err != nil {
			return nil, err
		}
		out = append(out, *b)
	}
	return out, rows.Err()
}

func (s *Store) GetBatch(ctx context.Context, orgID, batchID string) (*Batch, error) {
	b, err := scanBatch(s.Pool.QueryRow(ctx, batchSummaryQuery+` AND b.batch_id = $2::uuid GROUP BY b.batch_id`, orgID, batchID))
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrNotFound
	}
	return b, err
}

func (s *Store) CreateBatch(ctx context.Context, orgID, queueID, name, task string, payloads [][]byte, actorType, actor string) (*Batch, error) {
	if len(payloads) == 0 {
		return nil, ErrInvalidState
	}
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback(ctx)
	var queueMaxAttempts int
	if err := tx.QueryRow(ctx, `SELECT max_attempts FROM cadelora.queues WHERE queue_id=$1::uuid AND org_id=$2::uuid`, queueID, orgID).Scan(&queueMaxAttempts); err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, err
	}
	if err := s.Budget.CheckAdmissionTx(ctx, tx, orgID); err != nil {
		return nil, err
	}
	batchID := uuid.NewString()
	if _, err := tx.Exec(ctx, `
		INSERT INTO cadelora.batches (batch_id, org_id, queue_id, name, task, status, total)
		VALUES ($1::uuid, $2::uuid, $3::uuid, $4, $5, 'running', $6)`,
		batchID, orgID, queueID, name, task, len(payloads)); err != nil {
		return nil, err
	}
	taskKind, taskConfig, err := taskSnapshotTx(ctx, tx, orgID, task)
	if err != nil {
		return nil, err
	}
	for _, payload := range payloads {
		if len(payload) == 0 {
			payload = []byte("{}")
		}
		if _, err := tx.Exec(ctx, `
			INSERT INTO cadelora.jobs (job_id, org_id, queue_id, task, payload, status, batch_id, task_kind, task_config, max_attempts)
			VALUES ($1::uuid, $2::uuid, $3::uuid, $4, $5::jsonb, 'ready', $6::uuid, $7, $8::jsonb, $9)`,
			uuid.NewString(), orgID, queueID, task, string(payload), batchID, taskKind, string(taskConfig), queueMaxAttempts); err != nil {
			return nil, err
		}
	}
	if err := insertAuditTx(ctx, tx, orgID, actorType, actor, "batch.created", "batch", batchID, map[string]any{"name": name, "total": len(payloads)}); err != nil {
		return nil, err
	}
	if err := tx.Commit(ctx); err != nil {
		return nil, err
	}
	return s.GetBatch(ctx, orgID, batchID)
}

// CancelBatch cancels every non-terminal job in a batch and releases its
// reservations and pending actions in one bounded transaction.
func (s *Store) CancelBatch(ctx context.Context, orgID, batchID, actorType, actor string) (*Batch, error) {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback(ctx)
	var status, batchName string
	err = tx.QueryRow(ctx, `SELECT status, name FROM cadelora.batches WHERE batch_id=$1::uuid AND org_id=$2::uuid FOR UPDATE`, batchID, orgID).Scan(&status, &batchName)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	if status == "cancelled" {
		if err := tx.Commit(ctx); err != nil {
			return nil, err
		}
		return s.GetBatch(ctx, orgID, batchID)
	}
	if _, err := tx.Exec(ctx, `UPDATE cadelora.batches SET status='cancelling' WHERE batch_id=$1::uuid`, batchID); err != nil {
		return nil, err
	}
	rows, err := tx.Query(ctx, `
		UPDATE cadelora.jobs SET status='cancelled', updated_at=now()
		WHERE batch_id=$1::uuid AND org_id=$2::uuid
		  AND status IN ('ready','retry_wait','scheduled','leased','held')
		RETURNING job_id::text`, batchID, orgID)
	if err != nil {
		return nil, err
	}
	var jobIDs []string
	for rows.Next() {
		var id string
		if err := rows.Scan(&id); err != nil {
			rows.Close()
			return nil, err
		}
		jobIDs = append(jobIDs, id)
	}
	if err := rows.Err(); err != nil {
		rows.Close()
		return nil, err
	}
	rows.Close()
	for _, jobID := range jobIDs {
		attemptRows, err := tx.Query(ctx, `
			SELECT attempt_id::text,
			  CASE WHEN started_at IS NULL THEN 0 ELSE GREATEST(1, FLOOR(EXTRACT(EPOCH FROM (now() - started_at))))::bigint END
			FROM cadelora.attempts
			WHERE job_id=$1::uuid AND status IN ('leased','running')`, jobID)
		if err != nil {
			return nil, err
		}
		type activeAttempt struct {
			id      string
			seconds int64
		}
		var active []activeAttempt
		for attemptRows.Next() {
			var aa activeAttempt
			if err := attemptRows.Scan(&aa.id, &aa.seconds); err != nil {
				attemptRows.Close()
				return nil, err
			}
			active = append(active, aa)
		}
		if err := attemptRows.Err(); err != nil {
			attemptRows.Close()
			return nil, err
		}
		attemptRows.Close()
		for _, aa := range active {
			if err := s.Budget.RecordUsage(ctx, tx, orgID, jobID, aa.id, "included_allowance", aa.seconds, 0); err != nil {
				return nil, err
			}
		}
		if _, err := tx.Exec(ctx, `UPDATE cadelora.attempts SET status='cancelled', finished_at=now() WHERE job_id=$1::uuid AND status IN ('leased','running')`, jobID); err != nil {
			return nil, err
		}
		if _, err := tx.Exec(ctx, `DELETE FROM cadelora.run_budget_reservations WHERE org_id=$1::uuid AND job_id=$2::uuid`, orgID, jobID); err != nil {
			return nil, err
		}
		if _, err := tx.Exec(ctx, `UPDATE cadelora.actions SET status='failed', resolved_by='system:batch_cancel', resolved_at=now() WHERE job_id=$1::uuid AND status='pending'`, jobID); err != nil {
			return nil, err
		}
		if err := insertEvent(ctx, tx, orgID, jobID, "", "job.cancelled", map[string]any{"batchId": batchID}); err != nil {
			return nil, err
		}
	}
	if _, err := tx.Exec(ctx, `UPDATE cadelora.batches SET status='cancelled' WHERE batch_id=$1::uuid`, batchID); err != nil {
		return nil, err
	}
	if err := insertAuditTx(ctx, tx, orgID, actorType, actor, "batch.cancelled", "batch", batchID, map[string]any{"name": batchName}); err != nil {
		return nil, err
	}
	if err := tx.Commit(ctx); err != nil {
		return nil, err
	}
	return s.GetBatch(ctx, orgID, batchID)
}

func (s *Store) ListBatchJobs(ctx context.Context, orgID, batchID string, limit int) ([]Job, error) {
	if limit <= 0 || limit > 1000 {
		limit = 1000
	}
	rows, err := s.Pool.Query(ctx, `
		SELECT job_id::text, org_id::text, queue_id::text, task, payload, status, attempt_count, max_attempts, COALESCE(idempotency_key,''), created_at, updated_at
		FROM cadelora.jobs
		WHERE org_id=$1::uuid AND batch_id=$2::uuid
		ORDER BY created_at, job_id LIMIT $3`, orgID, batchID, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []Job{}
	for rows.Next() {
		var j Job
		if err := rows.Scan(&j.ID, &j.OrgID, &j.QueueID, &j.Task, &j.Payload, &j.Status, &j.AttemptCount, &j.MaxAttempts, &j.IdempotencyKey, &j.CreatedAt, &j.UpdatedAt); err != nil {
			return nil, err
		}
		out = append(out, j)
	}
	return out, rows.Err()
}
