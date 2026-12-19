package postgres

import (
	"context"
	"errors"
	"strings"
	"time"

	"github.com/google/uuid"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
)

type QueueSummary struct {
	ID             string    `json:"id"`
	Name           string    `json:"name"`
	Paused         bool      `json:"paused"`
	MaxAttempts    int       `json:"maxAttempts"`
	Ready          int       `json:"ready"`
	Leased         int       `json:"leased"`
	Running        int       `json:"running"`
	RetryWait      int       `json:"retryWait"`
	Succeeded      int       `json:"succeeded"`
	Failed         int       `json:"failed"`
	DeadLettered   int       `json:"deadLettered"`
	PendingActions int       `json:"pendingActions"`
	CreatedAt      time.Time `json:"createdAt"`
}

type WorkerSummary struct {
	ID            string     `json:"id"`
	Status        string     `json:"status"`
	QueueID       string     `json:"queueId,omitempty"`
	QueueName     string     `json:"queueName,omitempty"`
	ActiveLeases  int        `json:"activeLeases"`
	Running       int        `json:"running"`
	TotalAttempts int        `json:"totalAttempts"`
	Succeeded     int        `json:"succeeded"`
	Failed        int        `json:"failed"`
	StartedAt     *time.Time `json:"startedAt,omitempty"`
	LastSeenAt    *time.Time `json:"lastSeenAt,omitempty"`
}

const queueSummaryQuery = `
SELECT q.queue_id::text, q.name, q.paused, q.max_attempts, q.created_at,
  (SELECT count(*) FROM cadelora.jobs j WHERE j.queue_id = q.queue_id AND j.status = 'ready'),
  (SELECT count(*) FROM cadelora.jobs j WHERE j.queue_id = q.queue_id AND j.status = 'leased'),
  (SELECT count(*) FROM cadelora.attempts a JOIN cadelora.jobs j ON j.job_id = a.job_id
     WHERE j.queue_id = q.queue_id AND a.status = 'running'),
  (SELECT count(*) FROM cadelora.jobs j WHERE j.queue_id = q.queue_id AND j.status = 'retry_wait'),
  (SELECT count(*) FROM cadelora.jobs j WHERE j.queue_id = q.queue_id AND j.status = 'succeeded'),
  (SELECT count(*) FROM cadelora.jobs j WHERE j.queue_id = q.queue_id AND j.status = 'failed'),
  (SELECT count(*) FROM cadelora.jobs j WHERE j.queue_id = q.queue_id AND j.status = 'dead_lettered'),
  (SELECT count(*) FROM cadelora.actions a JOIN cadelora.jobs j ON j.job_id = a.job_id
     WHERE j.queue_id = q.queue_id AND a.status = 'pending')
FROM cadelora.queues q
WHERE q.org_id = $1::uuid`

func scanQueue(row pgx.Row) (*QueueSummary, error) {
	var q QueueSummary
	err := row.Scan(&q.ID, &q.Name, &q.Paused, &q.MaxAttempts, &q.CreatedAt, &q.Ready, &q.Leased, &q.Running,
		&q.RetryWait, &q.Succeeded, &q.Failed, &q.DeadLettered, &q.PendingActions)
	if err != nil {
		return nil, err
	}
	return &q, nil
}

func (s *Store) ListQueues(ctx context.Context, orgID string) ([]QueueSummary, error) {
	rows, err := s.Pool.Query(ctx, queueSummaryQuery+` ORDER BY q.name`, orgID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []QueueSummary{}
	for rows.Next() {
		q, err := scanQueue(rows)
		if err != nil {
			return nil, err
		}
		out = append(out, *q)
	}
	return out, rows.Err()
}

func (s *Store) SetQueuePaused(ctx context.Context, orgID, queueID string, paused bool, actorType, actor string) (*QueueSummary, error) {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback(ctx)
	var queueName string
	err = tx.QueryRow(ctx, `UPDATE cadelora.queues SET paused=$3 WHERE queue_id=$1::uuid AND org_id=$2::uuid RETURNING name`, queueID, orgID, paused).Scan(&queueName)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	action := "queue.resumed"
	if paused {
		action = "queue.paused"
	}
	if err := insertAuditTx(ctx, tx, orgID, actorType, actor, action, "queue", queueID, map[string]any{"name": queueName}); err != nil {
		return nil, err
	}
	if err := tx.Commit(ctx); err != nil {
		return nil, err
	}
	q, err := scanQueue(s.Pool.QueryRow(ctx, queueSummaryQuery+` AND q.queue_id = $2::uuid`, orgID, queueID))
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrNotFound
	}
	return q, err
}

func (s *Store) UpdateQueue(ctx context.Context, orgID, queueID, name string, maxAttempts int, actorType, actor string) (*QueueSummary, error) {
	name = strings.TrimSpace(name)
	if name == "" || len(name) > 80 || maxAttempts < 1 || maxAttempts > 50 {
		return nil, ErrInvalidState
	}
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback(ctx)
	var oldName string
	var oldMax int
	err = tx.QueryRow(ctx, `SELECT name, max_attempts FROM cadelora.queues WHERE queue_id=$1::uuid AND org_id=$2::uuid FOR UPDATE`, queueID, orgID).Scan(&oldName, &oldMax)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	if _, err := tx.Exec(ctx, `UPDATE cadelora.queues SET name=$3, max_attempts=$4 WHERE queue_id=$1::uuid AND org_id=$2::uuid`, queueID, orgID, name, maxAttempts); err != nil {
		var pgErr *pgconn.PgError
		if errors.As(err, &pgErr) && pgErr.Code == "23505" {
			return nil, ErrConflict
		}
		return nil, err
	}
	if err := insertAuditTx(ctx, tx, orgID, actorType, actor, "queue.updated", "queue", queueID, map[string]any{
		"name": name, "previousName": oldName, "maxAttempts": maxAttempts, "previousMaxAttempts": oldMax,
	}); err != nil {
		return nil, err
	}
	if err := tx.Commit(ctx); err != nil {
		return nil, err
	}
	q, err := scanQueue(s.Pool.QueryRow(ctx, queueSummaryQuery+` AND q.queue_id = $2::uuid`, orgID, queueID))
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrNotFound
	}
	return q, err
}

func (s *Store) ListWorkers(ctx context.Context, orgID string) ([]WorkerSummary, error) {
	rows, err := s.Pool.Query(ctx, `
		WITH stats AS (
			SELECT a.worker_id,
			  count(*) FILTER (WHERE a.status IN ('leased','running') AND a.lease_expires_at > now()) AS active,
			  count(*) FILTER (WHERE a.status = 'running') AS running,
			  count(*) AS total,
			  count(*) FILTER (WHERE a.status = 'succeeded') AS succeeded,
			  count(*) FILTER (WHERE a.status = 'failed') AS failed,
			  max(COALESCE(a.finished_at, a.started_at, a.created_at)) AS last_activity
			FROM cadelora.attempts a
			JOIN cadelora.jobs j ON j.job_id = a.job_id
			WHERE j.org_id = $1::uuid AND a.worker_id IS NOT NULL AND a.worker_id <> ''
			GROUP BY a.worker_id
		),
		ids AS (
			SELECT worker_id FROM cadelora.workers WHERE org_id = $1::uuid
			UNION
			SELECT worker_id FROM stats
		)
		SELECT i.worker_id,
		  COALESCE(w.status,''),
		  COALESCE(w.queue_id::text,''),
		  COALESCE(q.name,''),
		  w.started_at,
		  COALESCE(w.last_seen_at, s.last_activity),
		  COALESCE(s.active,0),
		  COALESCE(s.running,0),
		  COALESCE(s.total,0),
		  COALESCE(s.succeeded,0),
		  COALESCE(s.failed,0)
		FROM ids i
		LEFT JOIN cadelora.workers w ON w.org_id = $1::uuid AND w.worker_id = i.worker_id
		LEFT JOIN cadelora.queues q ON q.queue_id = w.queue_id AND q.org_id = $1::uuid
		LEFT JOIN stats s ON s.worker_id = i.worker_id
		ORDER BY COALESCE(w.last_seen_at, s.last_activity) DESC NULLS LAST
		LIMIT 200`, orgID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []WorkerSummary{}
	for rows.Next() {
		var w WorkerSummary
		var storedStatus string
		var presenceSeen *time.Time
		if err := rows.Scan(&w.ID, &storedStatus, &w.QueueID, &w.QueueName, &w.StartedAt, &presenceSeen,
			&w.ActiveLeases, &w.Running, &w.TotalAttempts, &w.Succeeded, &w.Failed); err != nil {
			return nil, err
		}
		w.LastSeenAt = presenceSeen
		switch {
		case storedStatus == "draining" || storedStatus == "stopped":
			w.Status = storedStatus
		default:
			if presenceSeen != nil && time.Since(*presenceSeen) > 90*time.Second {
				w.Status = "offline"
			} else if w.ActiveLeases > 0 {
				w.Status = "active"
			} else {
				w.Status = "idle"
			}
		}
		out = append(out, w)
	}
	return out, rows.Err()
}

func (s *Store) HeartbeatWorker(ctx context.Context, orgID, workerID, queueID string) (string, error) {
	workerID = strings.TrimSpace(workerID)
	queueID = strings.TrimSpace(queueID)
	if workerID == "" || len(workerID) > 100 {
		return "", ErrInvalidState
	}
	var queueArg any
	if queueID != "" {
		if _, err := uuid.Parse(queueID); err != nil {
			return "", ErrInvalidState
		}
		var exists bool
		if err := s.Pool.QueryRow(ctx, `SELECT EXISTS(SELECT 1 FROM cadelora.queues WHERE queue_id=$1::uuid AND org_id=$2::uuid)`, queueID, orgID).Scan(&exists); err != nil {
			return "", err
		}
		if !exists {
			return "", ErrNotFound
		}
		queueArg = queueID
	}
	var status string
	err := s.Pool.QueryRow(ctx, `
		INSERT INTO cadelora.workers (org_id, worker_id, queue_id, last_seen_at)
		VALUES ($1::uuid, $2, (SELECT queue_id FROM cadelora.queues WHERE queue_id=$3::uuid AND org_id=$1::uuid), now())
		ON CONFLICT (org_id, worker_id) DO UPDATE
		SET last_seen_at=now(), queue_id=COALESCE(EXCLUDED.queue_id, cadelora.workers.queue_id)
		RETURNING status`, orgID, workerID, queueArg).Scan(&status)
	return status, err
}

func (s *Store) SetWorkerStatus(ctx context.Context, orgID, workerID, status, actorType, actor string) error {
	switch status {
	case "active", "draining", "stopped":
	default:
		return ErrInvalidState
	}
	workerID = strings.TrimSpace(workerID)
	if workerID == "" || len(workerID) > 100 {
		return ErrInvalidState
	}
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)
	tag, err := tx.Exec(ctx, `UPDATE cadelora.workers SET status=$3 WHERE org_id=$1::uuid AND worker_id=$2`, orgID, workerID, status)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		var hasAttempts bool
		if err := tx.QueryRow(ctx, `
			SELECT EXISTS(
				SELECT 1 FROM cadelora.attempts a
				JOIN cadelora.jobs j ON j.job_id = a.job_id
				WHERE j.org_id=$1::uuid AND a.worker_id=$2
			)`, orgID, workerID).Scan(&hasAttempts); err != nil {
			return err
		}
		if !hasAttempts {
			return ErrNotFound
		}
		if _, err := tx.Exec(ctx, `
			INSERT INTO cadelora.workers (org_id, worker_id, status, last_seen_at)
			VALUES ($1::uuid, $2, $3, now())
			ON CONFLICT (org_id, worker_id) DO UPDATE SET status=$3`, orgID, workerID, status); err != nil {
			return err
		}
	}
	action := "worker." + status
	if status == "active" {
		action = "worker.resumed"
	}
	if err := insertAuditTx(ctx, tx, orgID, actorType, actor, action, "worker", workerID, map[string]any{"status": status}); err != nil {
		return err
	}
	return tx.Commit(ctx)
}

func (s *Store) CreateQueue(ctx context.Context, orgID, name, actorType, actor string) (*QueueSummary, error) {
	name = strings.TrimSpace(name)
	if name == "" || len(name) > 80 {
		return nil, ErrInvalidState
	}
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback(ctx)
	queueID := uuid.NewString()
	if _, err := tx.Exec(ctx, `INSERT INTO cadelora.queues (queue_id, org_id, name) VALUES ($1::uuid, $2::uuid, $3)`, queueID, orgID, name); err != nil {
		var pgErr *pgconn.PgError
		if errors.As(err, &pgErr) && pgErr.Code == "23505" {
			return nil, ErrConflict
		}
		return nil, err
	}
	if err := insertAuditTx(ctx, tx, orgID, actorType, actor, "queue.created", "queue", queueID, map[string]any{"name": name}); err != nil {
		return nil, err
	}
	if err := tx.Commit(ctx); err != nil {
		return nil, err
	}
	return scanQueue(s.Pool.QueryRow(ctx, queueSummaryQuery+` AND q.queue_id = $2::uuid`, orgID, queueID))
}

func (s *Store) DeleteQueue(ctx context.Context, orgID, queueID, actorType, actor string) error {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)
	var name string
	err = tx.QueryRow(ctx, `SELECT name FROM cadelora.queues WHERE queue_id=$1::uuid AND org_id=$2::uuid FOR UPDATE`, queueID, orgID).Scan(&name)
	if errors.Is(err, pgx.ErrNoRows) {
		return ErrNotFound
	}
	if err != nil {
		return err
	}
	var inUse int
	if err := tx.QueryRow(ctx, `
		SELECT (SELECT count(*) FROM cadelora.jobs WHERE queue_id=$1::uuid)
		     + (SELECT count(*) FROM cadelora.schedules WHERE queue_id=$1::uuid)
		     + (SELECT count(*) FROM cadelora.batches WHERE queue_id=$1::uuid)`, queueID).Scan(&inUse); err != nil {
		return err
	}
	if inUse > 0 {
		return ErrInvalidState
	}
	if _, err := tx.Exec(ctx, `DELETE FROM cadelora.queues WHERE queue_id=$1::uuid AND org_id=$2::uuid`, queueID, orgID); err != nil {
		var pgErr *pgconn.PgError
		if errors.As(err, &pgErr) && pgErr.Code == "23503" {
			return ErrInvalidState
		}
		return err
	}
	if err := insertAuditTx(ctx, tx, orgID, actorType, actor, "queue.deleted", "queue", queueID, map[string]any{"name": name}); err != nil {
		return err
	}
	return tx.Commit(ctx)
}
