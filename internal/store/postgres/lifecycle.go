package postgres

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"time"

	"github.com/MusaDauda/cadelora/internal/billing"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
)

var (
	ErrNotFound     = errors.New("not found")
	ErrNoWork       = errors.New("no work available")
	ErrStaleFence   = errors.New("stale fencing token")
	ErrInvalidState = errors.New("invalid state")
	ErrConflict     = errors.New("conflict")
)

type Assignment struct {
	AttemptID      string          `json:"attemptId"`
	JobID          string          `json:"jobId"`
	OrgID          string          `json:"orgId"`
	AttemptNo      int             `json:"attemptNo"`
	FencingToken   int64           `json:"fencingToken"`
	ControlEpoch   int64           `json:"controlEpoch"`
	Task           string          `json:"task"`
	TaskKind       string          `json:"taskKind,omitempty"`
	TaskConfig     json.RawMessage `json:"taskConfig,omitempty"`
	Payload        json.RawMessage `json:"payload"`
	LeaseExpiresAt time.Time       `json:"leaseExpiresAt"`
}

func scanJobRow(row pgx.Row) (*Job, error) {
	var j Job
	err := row.Scan(&j.ID, &j.OrgID, &j.QueueID, &j.Task, &j.Payload, &j.Status,
		&j.AttemptCount, &j.MaxAttempts, &j.IdempotencyKey, &j.CreatedAt, &j.UpdatedAt)
	if err != nil {
		return nil, err
	}
	return &j, nil
}

const jobCols = `job_id::text, org_id::text, queue_id::text, task, payload, status,
	attempt_count, max_attempts, COALESCE(idempotency_key, ''), created_at, updated_at`

func taskSnapshotTx(ctx context.Context, tx pgx.Tx, orgID, task string) (string, []byte, error) {
	var kind string
	var config []byte
	err := tx.QueryRow(ctx, `SELECT kind, config FROM cadelora.tasks WHERE org_id=$1::uuid AND name=$2 AND enabled`, orgID, task).Scan(&kind, &config)
	if errors.Is(err, pgx.ErrNoRows) {
		return "", []byte("{}"), nil
	}
	if err != nil {
		return "", nil, err
	}
	return kind, config, nil
}

func (s *Store) AdmitJob(ctx context.Context, orgID, queueID, task string, payload []byte, idempotencyKey string) (*Job, error) {
	if len(payload) == 0 {
		payload = []byte("{}")
	}
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback(ctx)

	if idempotencyKey != "" {
		j, err := scanJobRow(tx.QueryRow(ctx, `SELECT `+jobCols+` FROM cadelora.jobs WHERE org_id=$1::uuid AND idempotency_key=$2`, orgID, idempotencyKey))
		if err == nil {
			return j, nil
		}
		if !errors.Is(err, pgx.ErrNoRows) {
			return nil, err
		}
	}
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
	taskKind, taskConfig, err := taskSnapshotTx(ctx, tx, orgID, task)
	if err != nil {
		return nil, err
	}
	id := uuid.NewString()
	j, err := scanJobRow(tx.QueryRow(ctx, `
		INSERT INTO cadelora.jobs (job_id, org_id, queue_id, task, payload, status, idempotency_key, task_kind, task_config, max_attempts)
		VALUES ($1, $2::uuid, $3::uuid, $4, $5::jsonb, 'ready', NULLIF($6, ''), $7, $8::jsonb, $9)
		ON CONFLICT (org_id, idempotency_key) DO NOTHING
		RETURNING `+jobCols,
		id, orgID, queueID, task, string(payload), idempotencyKey, taskKind, string(taskConfig), queueMaxAttempts))
	if errors.Is(err, pgx.ErrNoRows) {
		j, err = scanJobRow(tx.QueryRow(ctx, `SELECT `+jobCols+` FROM cadelora.jobs WHERE org_id=$1::uuid AND idempotency_key=$2`, orgID, idempotencyKey))
		if err != nil {
			return nil, err
		}
	} else if err != nil {
		return nil, err
	}
	if err := tx.Commit(ctx); err != nil {
		return nil, err
	}
	return j, nil
}

func (s *Store) ClaimWork(ctx context.Context, queueID, workerID string, lease time.Duration) (*Assignment, error) {
	if queueID == "" {
		return nil, errors.New("queue id is required")
	}
	return s.claimWork(ctx, queueID, "", workerID, lease)
}

// ClaimWorkAny leases the oldest eligible run across every non-paused queue.
func (s *Store) ClaimWorkAny(ctx context.Context, workerID string, lease time.Duration) (*Assignment, error) {
	return s.claimWork(ctx, "", "", workerID, lease)
}

// ClaimWorkInOrg leases the oldest eligible run for one workspace, optionally limited to one queue.
func (s *Store) ClaimWorkInOrg(ctx context.Context, orgID, queueID, workerID string, lease time.Duration) (*Assignment, error) {
	return s.claimWork(ctx, queueID, orgID, workerID, lease)
}

func (s *Store) claimWork(ctx context.Context, queueID, orgID, workerID string, lease time.Duration) (*Assignment, error) {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback(ctx)

	type candidate struct {
		jobID, orgID string
		createdAt    time.Time
	}
	cursorTime := time.Date(1, 1, 1, 0, 0, 0, 0, time.UTC)
	cursorID := "00000000-0000-0000-0000-000000000000"
	var chosen candidate
	var lastBudgetErr error
	found := false
	blockedOrgs := map[string]bool{}

	// Walk eligible jobs oldest-first in pages so a budget-blocked workspace
	// cannot starve newer work in other workspaces.
	for page := 0; page < 50 && !found; page++ {
		args := []any{cursorTime, cursorID, workerID}
		queueClause := ""
		if queueID != "" {
			args = append(args, queueID)
			queueClause = fmt.Sprintf("AND j.queue_id = $%d::uuid", len(args))
		}
		orgClause := ""
		if orgID != "" {
			args = append(args, orgID)
			orgClause = fmt.Sprintf("AND j.org_id = $%d::uuid", len(args))
		}
		if len(blockedOrgs) > 0 {
			ids := make([]string, 0, len(blockedOrgs))
			for id := range blockedOrgs {
				ids = append(ids, id)
			}
			args = append(args, ids)
			orgClause += fmt.Sprintf(" AND NOT (j.org_id::text = ANY($%d::text[]))", len(args))
		}
		rows, err := tx.Query(ctx, `
			SELECT j.job_id::text, j.org_id::text, j.created_at
			FROM cadelora.jobs j
			JOIN cadelora.queues q ON q.queue_id = j.queue_id AND NOT q.paused
			WHERE j.status IN ('ready', 'retry_wait')
			  AND NOT EXISTS (SELECT 1 FROM cadelora.actions a WHERE a.job_id = j.job_id AND a.status = 'pending')
			  AND NOT EXISTS (SELECT 1 FROM cadelora.workers w WHERE w.org_id = j.org_id AND w.worker_id = $3 AND w.status <> 'active')
			  AND (j.created_at, j.job_id) > ($1, $2::uuid)
			  `+queueClause+`
			  `+orgClause+`
			ORDER BY j.created_at, j.job_id
			FOR UPDATE OF j SKIP LOCKED
			LIMIT 20`, args...)
		if err != nil {
			return nil, err
		}
		var candidates []candidate
		for rows.Next() {
			var c candidate
			if err := rows.Scan(&c.jobID, &c.orgID, &c.createdAt); err != nil {
				rows.Close()
				return nil, err
			}
			candidates = append(candidates, c)
		}
		if err := rows.Err(); err != nil {
			rows.Close()
			return nil, err
		}
		rows.Close()
		if len(candidates) == 0 {
			break
		}
		for _, c := range candidates {
			cursorTime, cursorID = c.createdAt, c.jobID
			if err := s.Budget.ReserveForJob(ctx, tx, c.orgID, c.jobID, lease); err != nil {
				if errors.Is(err, billing.ErrLimitReached) || errors.Is(err, billing.ErrConcurrencyLimit) || errors.Is(err, billing.ErrBlocked) || errors.Is(err, billing.ErrNoEntitlement) {
					lastBudgetErr = err
					blockedOrgs[c.orgID] = true
					continue
				}
				return nil, err
			}
			chosen = c
			found = true
			break
		}
	}
	if !found {
		if lastBudgetErr != nil {
			return nil, lastBudgetErr
		}
		return nil, ErrNoWork
	}

	tag, err := tx.Exec(ctx, `
		INSERT INTO cadelora.workers (org_id, worker_id, last_seen_at)
		VALUES ($1::uuid, $2, now())
		ON CONFLICT (org_id, worker_id) DO UPDATE SET last_seen_at=now()
		WHERE cadelora.workers.status='active'`, chosen.orgID, workerID)
	if err != nil {
		return nil, err
	}
	if tag.RowsAffected() == 0 {
		return nil, ErrNoWork
	}
	var a Assignment
	err = tx.QueryRow(ctx, `
		UPDATE cadelora.jobs
		SET status = 'leased', attempt_count = attempt_count + 1, updated_at = now()
		WHERE job_id = $1::uuid
		RETURNING task, payload, attempt_count`,
		chosen.jobID).Scan(&a.Task, &a.Payload, &a.AttemptNo)
	if err != nil {
		return nil, err
	}
	if err := tx.QueryRow(ctx, `SELECT nextval('cadelora.fencing_token_seq')`).Scan(&a.FencingToken); err != nil {
		return nil, err
	}
	if err := tx.QueryRow(ctx, `
		SELECT task_kind, task_config FROM cadelora.jobs WHERE job_id = $1::uuid`, chosen.jobID).Scan(&a.TaskKind, &a.TaskConfig); err != nil {
		return nil, err
	}
	a.ControlEpoch = 1
	a.JobID = chosen.jobID
	a.OrgID = chosen.orgID
	a.AttemptID = uuid.NewString()
	a.LeaseExpiresAt = time.Now().UTC().Add(lease)
	if _, err := tx.Exec(ctx, `
		INSERT INTO cadelora.attempts
			(attempt_id, job_id, attempt_no, status, worker_id, fencing_token, control_epoch, lease_expires_at)
		VALUES ($1::uuid, $2::uuid, $3, 'leased', $4, $5, $6, $7)`,
		a.AttemptID, chosen.jobID, a.AttemptNo, workerID, a.FencingToken, a.ControlEpoch, a.LeaseExpiresAt,
	); err != nil {
		return nil, err
	}
	if err := insertEvent(ctx, tx, chosen.orgID, chosen.jobID, a.AttemptID, "attempt.leased", map[string]any{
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
		  AND a.lease_expires_at > now()
		  AND j.job_id = a.job_id
		  AND j.status = 'leased'
		  AND NOT EXISTS (
		    SELECT 1 FROM cadelora.attempts newer
		    WHERE newer.job_id = a.job_id AND newer.attempt_no > a.attempt_no
		  )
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
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return time.Time{}, err
	}
	defer tx.Rollback(ctx)

	var expires time.Time
	var jobID, orgID string
	err = tx.QueryRow(ctx, `
		UPDATE cadelora.attempts a
		SET lease_expires_at = now() + $3::interval
		FROM cadelora.jobs j
		WHERE a.attempt_id = $1::uuid
		  AND a.fencing_token = $2
		  AND a.status IN ('leased', 'running')
		  AND a.lease_expires_at > now()
		  AND j.job_id = a.job_id
		  AND j.status = 'leased'
		  AND NOT EXISTS (
		    SELECT 1 FROM cadelora.attempts newer
		    WHERE newer.job_id = a.job_id AND newer.attempt_no > a.attempt_no
		  )
		RETURNING a.lease_expires_at, a.job_id::text, j.org_id::text`,
		attemptID, fencingToken, lease.String()).Scan(&expires, &jobID, &orgID)
	if errors.Is(err, pgx.ErrNoRows) {
		return time.Time{}, ErrStaleFence
	}
	if err != nil {
		return time.Time{}, err
	}
	if err := s.Budget.ExtendForJob(ctx, tx, orgID, jobID, lease); err != nil {
		return time.Time{}, err
	}
	if err := tx.Commit(ctx); err != nil {
		return time.Time{}, err
	}
	return expires, nil
}

func (s *Store) CompleteAttempt(ctx context.Context, attemptID string, fencingToken int64, succeeded bool, errClass, errMsg string) (*Job, error) {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback(ctx)

	var jobID, orgID string
	var attemptNo, maxAttempts int
	var attemptStatus, jobStatus, task string
	var usedSeconds int64
	var leaseExpiresAt *time.Time
	// Lock the job before the attempt, matching CancelRun, to avoid deadlocks.
	err = tx.QueryRow(ctx, `SELECT job_id::text FROM cadelora.attempts WHERE attempt_id=$1::uuid`, attemptID).Scan(&jobID)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	err = tx.QueryRow(ctx, `
		SELECT org_id::text, max_attempts, status, task
		FROM cadelora.jobs WHERE job_id=$1::uuid FOR UPDATE`, jobID).Scan(&orgID, &maxAttempts, &jobStatus, &task)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	err = tx.QueryRow(ctx, `
		SELECT attempt_no, status,
		       CASE WHEN started_at IS NULL THEN 0 ELSE GREATEST(1, FLOOR(EXTRACT(EPOCH FROM (now() - started_at))))::bigint END,
		       lease_expires_at
		FROM cadelora.attempts WHERE attempt_id=$1::uuid FOR UPDATE`, attemptID).Scan(&attemptNo, &attemptStatus, &usedSeconds, &leaseExpiresAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	if err := verifyFence(ctx, tx, attemptID, fencingToken); err != nil {
		return nil, err
	}
	// Idempotent retry of a terminal completion returns the current job.
	if attemptStatus == "succeeded" || attemptStatus == "failed" {
		j, err := scanJob(ctx, tx, jobID)
		if err != nil {
			return nil, err
		}
		if err := tx.Commit(ctx); err != nil {
			return nil, err
		}
		return j, nil
	}
	if attemptStatus != "running" && attemptStatus != "leased" {
		return nil, ErrInvalidState
	}
	if leaseExpiresAt == nil || !leaseExpiresAt.After(time.Now()) {
		return nil, ErrStaleFence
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

	notificationEvent := "run.succeeded"
	actionID := ""
	actionSummary := ""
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
			nextStatus = "dead_lettered"
			notificationEvent = "run.dead_lettered"
		} else {
			notificationEvent = ""
		}
		if (errClass == "webhook_unknown" && task == "webhook.deliver") || errClass == "http_unknown" || (errClass == "email_unknown" && task == "email.send") || (errClass == "notify_unknown" && task == "notify") {
			nextStatus = "held"
			notificationEvent = "action.pending"
			actionSummary = "Check whether the webhook was delivered before retrying"
			errText := "webhook delivery outcome is unknown"
			if errClass == "http_unknown" {
				actionSummary = "Check whether the HTTP request completed before retrying"
				errText = "HTTP request outcome is unknown"
			}
			if errClass == "email_unknown" {
				actionSummary = "Check whether the email was sent before retrying"
				errText = "email delivery outcome is unknown"
			}
			if errClass == "notify_unknown" {
				actionSummary = "Check whether the notification was delivered before retrying"
				errText = "notification delivery outcome is unknown"
			}
			evidence, _ := json.Marshal(map[string]any{"task": task, "attemptId": attemptID, "attemptNo": attemptNo, "error": errText})
			if err := tx.QueryRow(ctx, `
				INSERT INTO cadelora.actions (action_id, org_id, job_id, attempt_id, action_key, kind, summary, status, evidence)
				VALUES (gen_random_uuid(), $1::uuid, $2::uuid, $3::uuid, $4, 'unknown_external_action',
				        $6, 'pending', $5::jsonb)
				ON CONFLICT (org_id, job_id, action_key) DO UPDATE SET summary = EXCLUDED.summary
				RETURNING action_id::text`,
				orgID, jobID, attemptID, "attempt:"+attemptID, string(evidence), actionSummary).Scan(&actionID); err != nil {
				return nil, err
			}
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
		failData := map[string]any{"fencingToken": fencingToken, "errorClass": errClass, "nextStatus": nextStatus}
		if actionID != "" {
			failData["actionId"] = actionID
		}
		if err := insertEvent(ctx, tx, orgID, jobID, attemptID, "attempt.failed", failData); err != nil {
			return nil, err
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
	if notificationEvent != "" {
		extra := map[string]any{}
		if notificationEvent == "run.dead_lettered" {
			extra["errorClass"] = errClass
			extra["errorMessage"] = errMsg
		}
		if notificationEvent == "action.pending" {
			summary := actionSummary
			if summary == "" {
				summary = "Check whether the external action completed before retrying"
			}
			extra["action"] = map[string]any{"id": actionID, "kind": "unknown_external_action", "summary": summary}
		}
		if err := s.enqueueRunEvent(ctx, tx, orgID, jobID, notificationEvent, extra); err != nil {
			return nil, err
		}
	}
	if err := tx.Commit(ctx); err != nil {
		return nil, err
	}
	return j, nil
}

func (s *Store) ReapExpiredLeases(ctx context.Context, limit int) (int, error) {
	if limit <= 0 || limit > 500 {
		limit = 100
	}
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return 0, err
	}
	defer tx.Rollback(ctx)

	type expired struct {
		attemptID, jobID, orgID, task string
		attemptNo, maxAttempts        int
		started                       bool
	}
	rows, err := tx.Query(ctx, `
		SELECT a.attempt_id::text, a.job_id::text
		FROM cadelora.attempts a
		JOIN cadelora.jobs j ON j.job_id = a.job_id
		WHERE a.status IN ('leased', 'running') AND a.lease_expires_at < now()
		ORDER BY a.lease_expires_at
		LIMIT $1`, limit)
	if err != nil {
		return 0, err
	}
	type candidate struct{ attemptID, jobID string }
	var candidates []candidate
	for rows.Next() {
		var c candidate
		if err := rows.Scan(&c.attemptID, &c.jobID); err != nil {
			rows.Close()
			return 0, err
		}
		candidates = append(candidates, c)
	}
	if err := rows.Err(); err != nil {
		rows.Close()
		return 0, err
	}
	rows.Close()

	var expiredList []expired
	for _, c := range candidates {
		var e expired
		e.attemptID, e.jobID = c.attemptID, c.jobID
		// Lock the job before the attempt, matching CancelRun, to avoid deadlocks.
		err := tx.QueryRow(ctx, `
			SELECT org_id::text, task, max_attempts
			FROM cadelora.jobs WHERE job_id=$1::uuid FOR UPDATE SKIP LOCKED`, c.jobID).Scan(&e.orgID, &e.task, &e.maxAttempts)
		if errors.Is(err, pgx.ErrNoRows) {
			continue
		}
		if err != nil {
			return 0, err
		}
		err = tx.QueryRow(ctx, `
			SELECT attempt_no, started_at IS NOT NULL
			FROM cadelora.attempts
			WHERE attempt_id=$1::uuid AND status IN ('leased', 'running') AND lease_expires_at < now()
			FOR UPDATE SKIP LOCKED`, c.attemptID).Scan(&e.attemptNo, &e.started)
		if errors.Is(err, pgx.ErrNoRows) {
			continue
		}
		if err != nil {
			return 0, err
		}
		expiredList = append(expiredList, e)
	}

	for _, e := range expiredList {
		if _, err := tx.Exec(ctx, `UPDATE cadelora.attempts SET status='lease_expired', finished_at=now() WHERE attempt_id=$1::uuid`, e.attemptID); err != nil {
			return 0, err
		}
		nextStatus := "retry_wait"
		if e.attemptNo >= e.maxAttempts {
			nextStatus = "dead_lettered"
		}
		actionID := ""
		// A started webhook may already have reached the receiver. Hold the job
		// for a person instead of retrying and sending the side effect twice.
		if (e.task == "webhook.deliver" || e.task == "email.send" || e.task == "notify") && e.started {
			nextStatus = "held"
			summary := "Check whether the webhook was delivered before retrying"
			if e.task == "email.send" {
				summary = "Check whether the email was sent before retrying"
			}
			if e.task == "notify" {
				summary = "Check whether the notification was delivered before retrying"
			}
			evidence, _ := json.Marshal(map[string]any{"task": e.task, "attemptId": e.attemptID, "attemptNo": e.attemptNo})
			if err := tx.QueryRow(ctx, `
				INSERT INTO cadelora.actions (action_id, org_id, job_id, attempt_id, action_key, kind, summary, status, evidence)
				VALUES (gen_random_uuid(), $1::uuid, $2::uuid, $3::uuid, $4, 'unknown_external_action',
				        $6, 'pending', $5::jsonb)
				ON CONFLICT (org_id, job_id, action_key) DO UPDATE SET summary = EXCLUDED.summary
				RETURNING action_id::text`,
				e.orgID, e.jobID, e.attemptID, "attempt:"+e.attemptID, string(evidence), summary).Scan(&actionID); err != nil {
				return 0, err
			}
		}
		if _, err := tx.Exec(ctx, `UPDATE cadelora.jobs SET status=$2, updated_at=now() WHERE job_id=$1::uuid AND status='leased'`, e.jobID, nextStatus); err != nil {
			return 0, err
		}
		if err := s.Budget.RecordUsage(ctx, tx, e.orgID, e.jobID, e.attemptID, "system_error_free", 0, 0); err != nil {
			return 0, err
		}
		if err := s.Budget.ReleaseForJob(ctx, tx, e.orgID, e.jobID); err != nil {
			return 0, err
		}
		eventData := map[string]any{"nextStatus": nextStatus}
		if actionID != "" {
			eventData["actionId"] = actionID
		}
		if err := insertEvent(ctx, tx, e.orgID, e.jobID, e.attemptID, "attempt.lease_expired", eventData); err != nil {
			return 0, err
		}
		switch nextStatus {
		case "dead_lettered":
			if err := s.enqueueRunEvent(ctx, tx, e.orgID, e.jobID, "run.dead_lettered", nil); err != nil {
				return 0, err
			}
		case "held":
			if err := s.enqueueRunEvent(ctx, tx, e.orgID, e.jobID, "action.pending", map[string]any{
				"action": map[string]any{"id": actionID, "kind": "unknown_external_action"},
			}); err != nil {
				return 0, err
			}
		}
	}
	if err := tx.Commit(ctx); err != nil {
		return 0, err
	}
	return len(expiredList), nil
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
