package postgres

import (
	"context"
	"encoding/json"
	"errors"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
)

func normalizeEvidence(raw []byte) ([]byte, error) {
	if len(raw) == 0 || string(raw) == "null" {
		return []byte("{}"), nil
	}
	var obj map[string]any
	if err := json.Unmarshal(raw, &obj); err != nil || obj == nil {
		return nil, errors.New("evidence must be a JSON object")
	}
	return json.Marshal(obj)
}

func (s *Store) CreateAction(ctx context.Context, orgID, jobID, actionKey, kind, summary string, evidence []byte) (*Action, error) {
	evidence, err := normalizeEvidence(evidence)
	if err != nil {
		return nil, err
	}
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback(ctx)
	var jobOrgID, jobStatus string
	err = tx.QueryRow(ctx, `SELECT org_id::text, status FROM cadelora.jobs WHERE job_id=$1::uuid AND org_id=$2::uuid FOR UPDATE`, jobID, orgID).Scan(&jobOrgID, &jobStatus)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	switch jobStatus {
	case "succeeded", "cancelled", "dead_lettered":
		return nil, ErrInvalidState
	}
	var a Action
	var inserted bool
	err = tx.QueryRow(ctx, `
		INSERT INTO cadelora.actions (action_id, org_id, job_id, action_key, kind, summary, status, evidence)
		VALUES ($1::uuid, $2::uuid, $3::uuid, $4, $5, NULLIF($6, ''), 'pending', $7::jsonb)
		ON CONFLICT (org_id, job_id, action_key) DO UPDATE SET summary = COALESCE(EXCLUDED.summary, cadelora.actions.summary)
		RETURNING action_id::text, job_id::text, COALESCE(attempt_id::text, ''), action_key, kind,
		          COALESCE(summary, ''), status, evidence, COALESCE(resolved_by, ''), resolved_at, created_at, (xmax = 0)`,
		uuid.NewString(), orgID, jobID, actionKey, kind, summary, string(evidence),
	).Scan(&a.ID, &a.JobID, &a.AttemptID, &a.ActionKey, &a.Kind, &a.Summary, &a.Status, &a.Evidence, &a.ResolvedBy, &a.ResolvedAt, &a.CreatedAt, &inserted)
	if err != nil {
		return nil, err
	}
	if inserted && a.Status == "pending" {
		if err := s.enqueueRunEvent(ctx, tx, orgID, jobID, "action.pending", map[string]any{
			"action": map[string]any{"id": a.ID, "kind": a.Kind, "summary": a.Summary},
		}); err != nil {
			return nil, err
		}
	}
	if err := tx.Commit(ctx); err != nil {
		return nil, err
	}
	return &a, nil
}

func (s *Store) ResolveAction(ctx context.Context, orgID, actionID, resolution, actor, reason string) (*Action, error) {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback(ctx)

	var a Action
	var jobStatus string
	err = tx.QueryRow(ctx, `
		SELECT a.action_id::text, a.job_id::text, COALESCE(a.attempt_id::text, ''), a.action_key, a.kind,
		       COALESCE(a.summary, ''), a.status, a.evidence, COALESCE(a.resolved_by, ''), a.resolved_at,
		       a.created_at, j.org_id::text, j.status
		FROM cadelora.actions a
		JOIN cadelora.jobs j ON j.job_id = a.job_id
		WHERE a.action_id = $1::uuid AND j.org_id = $2::uuid
		FOR UPDATE OF a, j`, actionID, orgID,
	).Scan(&a.ID, &a.JobID, &a.AttemptID, &a.ActionKey, &a.Kind, &a.Summary, &a.Status,
		&a.Evidence, &a.ResolvedBy, &a.ResolvedAt, &a.CreatedAt, &orgID, &jobStatus)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	if a.Status != "pending" {
		return nil, ErrInvalidState
	}
	switch jobStatus {
	case "succeeded", "cancelled":
		return nil, ErrInvalidState
	}
	var otherPending int
	if err := tx.QueryRow(ctx, `SELECT count(*) FROM cadelora.actions WHERE job_id=$1::uuid AND action_id<>$2::uuid AND status='pending'`, a.JobID, actionID).Scan(&otherPending); err != nil {
		return nil, err
	}
	finalize := otherPending == 0

	actionStatus, nextJobStatus, eventType := "applied", "succeeded", "action.resolved"
	if resolution == "absent" {
		actionStatus, nextJobStatus, eventType = "absent", "ready", "action.replayed"
	}
	evidence, err := mergeEvidence(a.Evidence, map[string]any{
		"resolution": resolution, "reason": reason, "actor": actor,
	})
	if err != nil {
		return nil, err
	}
	if _, err := tx.Exec(ctx, `
		UPDATE cadelora.actions
		SET status = $2, resolved_by = $3, resolved_at = now(), evidence = $4::jsonb
		WHERE action_id = $1::uuid`, actionID, actionStatus, actor, string(evidence)); err != nil {
		return nil, err
	}

	if finalize {
		if resolution == "applied" {
			var absentCount int
			if err := tx.QueryRow(ctx, `SELECT count(*) FROM cadelora.actions WHERE job_id=$1::uuid AND status='absent'`, a.JobID).Scan(&absentCount); err != nil {
				return nil, err
			}
			if absentCount > 0 {
				nextJobStatus = "ready"
				eventType = "action.replayed"
			}
		}
		// Cancel/expire any active attempt and record the time already spent.
		rows, err := tx.Query(ctx, `
			UPDATE cadelora.attempts
			SET status = 'lease_expired', finished_at = now()
			WHERE job_id = $1::uuid AND status IN ('leased', 'running')
			RETURNING attempt_id::text, CASE WHEN started_at IS NULL THEN 0 ELSE GREATEST(1, FLOOR(EXTRACT(EPOCH FROM (now() - started_at))))::bigint END`, a.JobID)
		if err != nil {
			return nil, err
		}
		type activeAttempt struct {
			id      string
			seconds int64
		}
		var active []activeAttempt
		for rows.Next() {
			var aa activeAttempt
			if err := rows.Scan(&aa.id, &aa.seconds); err != nil {
				rows.Close()
				return nil, err
			}
			active = append(active, aa)
		}
		if err := rows.Err(); err != nil {
			rows.Close()
			return nil, err
		}
		rows.Close()
		for _, aa := range active {
			if err := s.Budget.RecordUsage(ctx, tx, orgID, a.JobID, aa.id, "included_allowance", aa.seconds, 0); err != nil {
				return nil, err
			}
		}
		if err := s.Budget.ReleaseForJob(ctx, tx, orgID, a.JobID); err != nil {
			return nil, err
		}
		if _, err := tx.Exec(ctx, `UPDATE cadelora.jobs SET status = $2, updated_at = now() WHERE job_id = $1::uuid`, a.JobID, nextJobStatus); err != nil {
			return nil, err
		}
		if err := insertEvent(ctx, tx, orgID, a.JobID, a.AttemptID, eventType, map[string]any{
			"actionId": a.ID, "resolution": resolution, "actor": actor, "reason": reason,
		}); err != nil {
			return nil, err
		}
		if nextJobStatus == "succeeded" {
			if err := s.enqueueRunEvent(ctx, tx, orgID, a.JobID, "run.succeeded", nil); err != nil {
				return nil, err
			}
		}
	} else {
		if err := insertEvent(ctx, tx, orgID, a.JobID, a.AttemptID, "action.resolved", map[string]any{
			"actionId": a.ID, "resolution": resolution, "actor": actor, "reason": reason, "pendingRemaining": otherPending,
		}); err != nil {
			return nil, err
		}
	}
	if _, err := tx.Exec(ctx, `
		INSERT INTO cadelora.audit_log (org_id, actor_type, actor_id, action, target_type, target_id, metadata)
		VALUES ($1::uuid, 'user', $2, 'action.resolved', 'action', $3, $4::jsonb)`,
		orgID, actor, a.ID, string(evidence)); err != nil {
		return nil, err
	}

	a.Status = actionStatus
	a.ResolvedBy = actor
	a.Evidence = evidence
	if err := tx.QueryRow(ctx, `SELECT resolved_at FROM cadelora.actions WHERE action_id = $1::uuid`, actionID).Scan(&a.ResolvedAt); err != nil {
		return nil, err
	}
	if err := tx.Commit(ctx); err != nil {
		return nil, err
	}
	return &a, nil
}

func mergeEvidence(existing json.RawMessage, extra map[string]any) ([]byte, error) {
	base := map[string]any{}
	if len(existing) > 0 && string(existing) != "null" {
		if err := json.Unmarshal(existing, &base); err != nil {
			return nil, err
		}
		if base == nil {
			base = map[string]any{}
		}
	}
	for k, v := range extra {
		base[k] = v
	}
	return json.Marshal(base)
}
