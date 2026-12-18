package postgres

import (
	"context"
	"errors"
	"strings"

	"github.com/MusaDauda/cadelora-/internal/billing"
	"github.com/jackc/pgx/v5"
)

// ReplayRun puts a failed or dead-lettered run back in the ready queue.
// It refuses runs with pending actions so uncertain side effects are resolved first.
func (s *Store) ReplayRun(ctx context.Context, orgID, runID, actor, reason string) (*Job, error) {
	reason = strings.TrimSpace(reason)
	if len(reason) < 4 {
		return nil, ErrInvalidState
	}
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback(ctx)

	var status string
	var attemptCount, maxAttempts int
	err = tx.QueryRow(ctx, `
		SELECT status, attempt_count, max_attempts FROM cadelora.jobs
		WHERE job_id = $1::uuid AND org_id = $2::uuid
		FOR UPDATE`, runID, orgID).Scan(&status, &attemptCount, &maxAttempts)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	if status != "failed" && status != "dead_lettered" {
		return nil, ErrInvalidState
	}
	var pending int
	if err := tx.QueryRow(ctx, `SELECT count(*) FROM cadelora.actions WHERE job_id=$1::uuid AND status='pending'`, runID).Scan(&pending); err != nil {
		return nil, err
	}
	if pending > 0 {
		return nil, ErrInvalidState
	}
	if err := s.Budget.CheckAdmissionTx(ctx, tx, orgID); err != nil {
		if errors.Is(err, billing.ErrLimitReached) || errors.Is(err, billing.ErrBlocked) || errors.Is(err, billing.ErrNoEntitlement) {
			return nil, err
		}
		return nil, err
	}
	if _, err := tx.Exec(ctx, `
		UPDATE cadelora.attempts
		SET status='cancelled', finished_at=now()
		WHERE job_id=$1::uuid AND status IN ('leased','running')`, runID); err != nil {
		return nil, err
	}
	if err := s.Budget.ReleaseForJob(ctx, tx, orgID, runID); err != nil {
		return nil, err
	}
	// Give the replayed run a fresh attempt budget without reusing attempt numbers.
	if _, err := tx.Exec(ctx, `
		UPDATE cadelora.jobs
		SET status='ready', max_attempts = attempt_count + $2, updated_at=now()
		WHERE job_id=$1::uuid`, runID, maxAttempts); err != nil {
		return nil, err
	}
	if err := insertEvent(ctx, tx, orgID, runID, "", "run.replayed", map[string]any{
		"previousStatus": status, "actor": actor, "reason": reason,
	}); err != nil {
		return nil, err
	}
	if _, err := tx.Exec(ctx, `
		INSERT INTO cadelora.audit_log (org_id, actor_type, actor_id, action, target_type, target_id, metadata)
		VALUES ($1::uuid, 'user', $2, 'run.replayed', 'job', $3, jsonb_build_object('reason', $4::text, 'previousStatus', $5::text))`,
		orgID, actor, runID, reason, status); err != nil {
		return nil, err
	}
	j, err := scanJob(ctx, tx, runID)
	if err != nil {
		return nil, err
	}
	if err := tx.Commit(ctx); err != nil {
		return nil, err
	}
	return j, nil
}
