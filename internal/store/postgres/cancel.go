package postgres

import (
	"context"
	"errors"
	"strings"

	"github.com/jackc/pgx/v5"
)

// CancelRun stops a run that has not finished yet and releases its budget
// reservation. Runs with pending actions must be resolved first.
func (s *Store) CancelRun(ctx context.Context, orgID, runID, actor, reason string) (*Job, error) {
	reason = strings.TrimSpace(reason)
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback(ctx)
	var status string
	err = tx.QueryRow(ctx, `
		SELECT status FROM cadelora.jobs
		WHERE job_id=$1::uuid AND org_id=$2::uuid
		FOR UPDATE`, runID, orgID).Scan(&status)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	switch status {
	case "ready", "retry_wait", "leased", "held", "scheduled":
	default:
		return nil, ErrInvalidState
	}
	var pending int
	if err := tx.QueryRow(ctx, `SELECT count(*) FROM cadelora.actions WHERE job_id=$1::uuid AND status='pending'`, runID).Scan(&pending); err != nil {
		return nil, err
	}
	if pending > 0 {
		return nil, ErrInvalidState
	}
	rows, err := tx.Query(ctx, `
		UPDATE cadelora.attempts
		SET status='cancelled', finished_at=now()
		WHERE job_id=$1::uuid AND status IN ('leased','running')
		RETURNING attempt_id::text, CASE WHEN started_at IS NULL THEN 0 ELSE GREATEST(1, FLOOR(EXTRACT(EPOCH FROM (now() - started_at))))::bigint END`, runID)
	if err != nil {
		return nil, err
	}
	type activeAttempt struct {
		id      string
		seconds int64
	}
	var active []activeAttempt
	for rows.Next() {
		var a activeAttempt
		if err := rows.Scan(&a.id, &a.seconds); err != nil {
			rows.Close()
			return nil, err
		}
		active = append(active, a)
	}
	if err := rows.Err(); err != nil {
		rows.Close()
		return nil, err
	}
	rows.Close()
	for _, a := range active {
		if err := s.Budget.RecordUsage(ctx, tx, orgID, runID, a.id, "included_allowance", a.seconds, 0); err != nil {
			return nil, err
		}
	}
	if err := s.Budget.ReleaseForJob(ctx, tx, orgID, runID); err != nil {
		return nil, err
	}
	if _, err := tx.Exec(ctx, `UPDATE cadelora.jobs SET status='cancelled', updated_at=now() WHERE job_id=$1::uuid`, runID); err != nil {
		return nil, err
	}
	if err := insertEvent(ctx, tx, orgID, runID, "", "run.cancelled", map[string]any{
		"previousStatus": status, "actor": actor, "reason": reason,
	}); err != nil {
		return nil, err
	}
	if _, err := tx.Exec(ctx, `
		INSERT INTO cadelora.audit_log (org_id, actor_type, actor_id, action, target_type, target_id, metadata)
		VALUES ($1::uuid, 'user', $2, 'run.cancelled', 'job', $3, jsonb_build_object('reason', $4::text, 'previousStatus', $5::text))`,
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
