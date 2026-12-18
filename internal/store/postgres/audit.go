package postgres

import (
	"context"
	"encoding/json"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
)

type AuditEntry struct {
	ID         int64           `json:"id"`
	ActorType  string          `json:"actorType"`
	ActorID    string          `json:"actorId"`
	Action     string          `json:"action"`
	TargetType string          `json:"targetType,omitempty"`
	TargetID   string          `json:"targetId,omitempty"`
	Metadata   json.RawMessage `json:"metadata"`
	CreatedAt  time.Time       `json:"createdAt"`
}

func insertAuditTx(ctx context.Context, tx pgx.Tx, orgID, actorType, actorID, action, targetType, targetID string, metadata map[string]any) error {
	raw := []byte("{}")
	if metadata != nil {
		b, err := json.Marshal(metadata)
		if err != nil {
			return err
		}
		raw = b
	}
	_, err := tx.Exec(ctx, `
		INSERT INTO cadelora.audit_log (org_id, actor_type, actor_id, action, target_type, target_id, metadata)
		VALUES ($1::uuid, $2, $3, $4, NULLIF($5,''), NULLIF($6,''), $7::jsonb)`,
		orgID, actorType, actorID, action, targetType, targetID, string(raw))
	return err
}

func (s *Store) RecordAudit(ctx context.Context, orgID, actorType, actorID, action, targetType, targetID string, metadata map[string]any) error {
	raw := []byte("{}")
	if metadata != nil {
		b, err := json.Marshal(metadata)
		if err != nil {
			return err
		}
		raw = b
	}
	_, err := s.Pool.Exec(ctx, `
		INSERT INTO cadelora.audit_log (org_id, actor_type, actor_id, action, target_type, target_id, metadata)
		VALUES ($1::uuid, $2, $3, $4, NULLIF($5,''), NULLIF($6,''), $7::jsonb)`,
		orgID, actorType, actorID, action, targetType, targetID, string(raw))
	return err
}

func (s *Store) ListAudit(ctx context.Context, orgID, action, actor string, limit int) ([]AuditEntry, error) {
	if limit <= 0 || limit > 200 {
		limit = 100
	}
	action = strings.TrimSpace(action)
	actor = strings.TrimSpace(actor)
	rows, err := s.Pool.Query(ctx, `
		SELECT audit_id, actor_type, COALESCE(actor_id,''), action, COALESCE(target_type,''), COALESCE(target_id,''), metadata, created_at
		FROM cadelora.audit_log
		WHERE org_id = $1::uuid
		  AND ($2 = '' OR action = $2)
		  AND ($3 = '' OR actor_id = $3)
		ORDER BY created_at DESC
		LIMIT $4`, orgID, action, actor, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []AuditEntry{}
	for rows.Next() {
		var e AuditEntry
		if err := rows.Scan(&e.ID, &e.ActorType, &e.ActorID, &e.Action, &e.TargetType, &e.TargetID, &e.Metadata, &e.CreatedAt); err != nil {
			return nil, err
		}
		out = append(out, e)
	}
	return out, rows.Err()
}
