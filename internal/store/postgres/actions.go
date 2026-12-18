package postgres

import (
	"context"
	"encoding/json"
	"errors"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
)

func (s *Store) CreateAction(ctx context.Context, jobID, actionKey, kind, summary string, evidence []byte) (*Action, error) {
	if len(evidence) == 0 {
		evidence = []byte("{}")
	}
	var a Action
	err := s.Pool.QueryRow(ctx, `
		WITH job AS (SELECT org_id FROM cadelora.jobs WHERE job_id = $1::uuid)
		INSERT INTO cadelora.actions (action_id, org_id, job_id, action_key, kind, summary, status, evidence)
		SELECT $2::uuid, job.org_id, $1::uuid, $3, $4, NULLIF($5, ''), 'pending', $6::jsonb FROM job
		ON CONFLICT (org_id, action_key) DO UPDATE SET summary = COALESCE(EXCLUDED.summary, cadelora.actions.summary)
		RETURNING action_id::text, job_id::text, COALESCE(attempt_id::text, ''), action_key, kind,
		          COALESCE(summary, ''), status, evidence, COALESCE(resolved_by, ''), resolved_at, created_at`,
		jobID, uuid.NewString(), actionKey, kind, summary, string(evidence),
	).Scan(&a.ID, &a.JobID, &a.AttemptID, &a.ActionKey, &a.Kind, &a.Summary, &a.Status, &a.Evidence, &a.ResolvedBy, &a.ResolvedAt, &a.CreatedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	return &a, nil
}

func (s *Store) ResolveAction(ctx context.Context, actionID, resolution, actor, reason string) (*Action, error) {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback(ctx)

	var a Action
	var orgID string
	err = tx.QueryRow(ctx, `
		SELECT a.action_id::text, a.job_id::text, COALESCE(a.attempt_id::text, ''), a.action_key, a.kind,
		       COALESCE(a.summary, ''), a.status, a.evidence, COALESCE(a.resolved_by, ''), a.resolved_at,
		       a.created_at, j.org_id::text
		FROM cadelora.actions a
		JOIN cadelora.jobs j ON j.job_id = a.job_id
		WHERE a.action_id = $1::uuid
		FOR UPDATE OF a, j`, actionID,
	).Scan(&a.ID, &a.JobID, &a.AttemptID, &a.ActionKey, &a.Kind, &a.Summary, &a.Status,
		&a.Evidence, &a.ResolvedBy, &a.ResolvedAt, &a.CreatedAt, &orgID)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	if a.Status != "pending" {
		return nil, ErrInvalidState
	}

	actionStatus, jobStatus, eventType := "applied", "succeeded", "action.resolved"
	if resolution == "absent" || resolution == "replay" {
		actionStatus, jobStatus, eventType = "absent", "ready", "action.replayed"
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
	if _, err := tx.Exec(ctx, `UPDATE cadelora.jobs SET status = $2, updated_at = now() WHERE job_id = $1::uuid`, a.JobID, jobStatus); err != nil {
		return nil, err
	}
	if err := insertEvent(ctx, tx, orgID, a.JobID, a.AttemptID, eventType, map[string]any{
		"actionId": a.ID, "resolution": resolution, "actor": actor, "reason": reason,
	}); err != nil {
		return nil, err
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
	if err := tx.QueryRow(ctx, `
		SELECT resolved_at FROM cadelora.actions WHERE action_id = $1::uuid`, actionID).Scan(&a.ResolvedAt); err != nil {
		return nil, err
	}
	if err := tx.Commit(ctx); err != nil {
		return nil, err
	}
	return &a, nil
}

func mergeEvidence(existing json.RawMessage, extra map[string]any) ([]byte, error) {
	base := map[string]any{}
	if len(existing) > 0 {
		_ = json.Unmarshal(existing, &base)
	}
	for k, v := range extra {
		base[k] = v
	}
	return json.Marshal(base)
}
