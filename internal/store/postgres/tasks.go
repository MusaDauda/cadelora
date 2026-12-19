package postgres

import (
	"context"
	"encoding/json"
	"errors"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
)

type Task struct {
	ID          string          `json:"id"`
	OrgID       string          `json:"orgId"`
	Name        string          `json:"name"`
	Kind        string          `json:"kind"`
	Description string          `json:"description"`
	Config      json.RawMessage `json:"config"`
	Enabled     bool            `json:"enabled"`
	CreatedBy   string          `json:"createdBy"`
	CreatedAt   time.Time       `json:"createdAt"`
	UpdatedAt   time.Time       `json:"updatedAt"`
}

const taskCols = `task_id::text, org_id::text, name, kind, description, config, enabled, created_by, created_at, updated_at`

func scanTask(row pgx.Row) (*Task, error) {
	var t Task
	err := row.Scan(&t.ID, &t.OrgID, &t.Name, &t.Kind, &t.Description, &t.Config, &t.Enabled, &t.CreatedBy, &t.CreatedAt, &t.UpdatedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	return &t, nil
}

func (s *Store) CreateTask(ctx context.Context, orgID, name, kind, description string, config []byte, actorType, actor string) (*Task, error) {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback(ctx)
	id := uuid.NewString()
	if len(config) == 0 {
		config = []byte("{}")
	}
	row, err := scanTask(tx.QueryRow(ctx, `
		INSERT INTO cadelora.tasks (task_id, org_id, name, kind, description, config, created_by)
		VALUES ($1::uuid, $2::uuid, $3, $4, $5, $6::jsonb, $7)
		RETURNING `+taskCols, id, orgID, name, kind, description, string(config), actor))
	if err != nil {
		var pgErr *pgconn.PgError
		if errors.As(err, &pgErr) && pgErr.Code == "23505" {
			return nil, ErrConflict
		}
		return nil, err
	}
	if err := insertAuditTx(ctx, tx, orgID, actorType, actor, "task.created", "task", id, map[string]any{"name": name, "kind": kind}); err != nil {
		return nil, err
	}
	if err := tx.Commit(ctx); err != nil {
		return nil, err
	}
	return row, nil
}

func (s *Store) ListTasks(ctx context.Context, orgID string) ([]Task, error) {
	rows, err := s.Pool.Query(ctx, `SELECT `+taskCols+` FROM cadelora.tasks WHERE org_id=$1::uuid ORDER BY created_at DESC`, orgID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []Task{}
	for rows.Next() {
		t, err := scanTask(rows)
		if err != nil {
			return nil, err
		}
		out = append(out, *t)
	}
	return out, rows.Err()
}

func (s *Store) GetTask(ctx context.Context, orgID, taskID string) (*Task, error) {
	return scanTask(s.Pool.QueryRow(ctx, `SELECT `+taskCols+` FROM cadelora.tasks WHERE org_id=$1::uuid AND task_id=$2::uuid`, orgID, taskID))
}

func (s *Store) GetTaskByName(ctx context.Context, orgID, name string) (*Task, error) {
	return scanTask(s.Pool.QueryRow(ctx, `SELECT `+taskCols+` FROM cadelora.tasks WHERE org_id=$1::uuid AND name=$2`, orgID, name))
}

func (s *Store) UpdateTask(ctx context.Context, orgID, taskID, description string, config []byte, enabled bool, actorType, actor string) (*Task, error) {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback(ctx)
	if len(config) == 0 {
		config = []byte("{}")
	}
	row, err := scanTask(tx.QueryRow(ctx, `
		UPDATE cadelora.tasks
		SET description=$3, config=$4::jsonb, enabled=$5, updated_at=now()
		WHERE task_id=$1::uuid AND org_id=$2::uuid
		RETURNING `+taskCols, taskID, orgID, description, string(config), enabled))
	if err != nil {
		return nil, err
	}
	if err := insertAuditTx(ctx, tx, orgID, actorType, actor, "task.updated", "task", taskID, map[string]any{"name": row.Name, "enabled": enabled}); err != nil {
		return nil, err
	}
	if err := tx.Commit(ctx); err != nil {
		return nil, err
	}
	return row, nil
}

func (s *Store) DeleteTask(ctx context.Context, orgID, taskID, actorType, actor string) error {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)
	var name string
	err = tx.QueryRow(ctx, `DELETE FROM cadelora.tasks WHERE task_id=$1::uuid AND org_id=$2::uuid RETURNING name`, taskID, orgID).Scan(&name)
	if errors.Is(err, pgx.ErrNoRows) {
		return ErrNotFound
	}
	if err != nil {
		return err
	}
	if err := insertAuditTx(ctx, tx, orgID, actorType, actor, "task.deleted", "task", taskID, map[string]any{"name": name}); err != nil {
		return err
	}
	return tx.Commit(ctx)
}
