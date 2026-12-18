package postgres

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"errors"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
)

type ShareLink struct {
	ID             string     `json:"id"`
	JobID          string     `json:"jobId"`
	Prefix         string     `json:"prefix"`
	ExpiresAt      time.Time  `json:"expiresAt"`
	RevokedAt      *time.Time `json:"revokedAt,omitempty"`
	CreatedBy      string     `json:"createdBy"`
	CreatedAt      time.Time  `json:"createdAt"`
	LastAccessedAt *time.Time `json:"lastAccessedAt,omitempty"`
}

type CreatedShareLink struct {
	ShareLink
	Token string `json:"token"`
}

type SharedAttempt struct {
	AttemptNo  int        `json:"attemptNo"`
	Status     string     `json:"status"`
	StartedAt  *time.Time `json:"startedAt,omitempty"`
	FinishedAt *time.Time `json:"finishedAt,omitempty"`
}

type SharedAction struct {
	Kind       string     `json:"kind"`
	Summary    string     `json:"summary,omitempty"`
	Status     string     `json:"status"`
	ResolvedAt *time.Time `json:"resolvedAt,omitempty"`
}

type SharedRun struct {
	ID           string          `json:"id"`
	Task         string          `json:"task"`
	Status       string          `json:"status"`
	AttemptCount int             `json:"attemptCount"`
	MaxAttempts  int             `json:"maxAttempts"`
	CreatedAt    time.Time       `json:"createdAt"`
	UpdatedAt    time.Time       `json:"updatedAt"`
	ExpiresAt    time.Time       `json:"expiresAt"`
	Attempts     []SharedAttempt `json:"attempts"`
	Actions      []SharedAction  `json:"actions"`
}

func hashShareToken(token string) string {
	sum := sha256.Sum256([]byte(token))
	return hex.EncodeToString(sum[:])
}

func (s *Store) CreateShareLink(ctx context.Context, orgID, jobID, createdBy string, expiresAt time.Time) (*CreatedShareLink, error) {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback(ctx)
	var exists bool
	if err := tx.QueryRow(ctx, `SELECT EXISTS(SELECT 1 FROM cadelora.jobs WHERE job_id=$1::uuid AND org_id=$2::uuid)`, jobID, orgID).Scan(&exists); err != nil {
		return nil, err
	}
	if !exists {
		return nil, ErrNotFound
	}
	raw := make([]byte, 32)
	if _, err := rand.Read(raw); err != nil {
		return nil, err
	}
	token := "cdlr_share_" + base64.RawURLEncoding.EncodeToString(raw)
	prefix := token[:20]
	id := uuid.NewString()
	var sl CreatedShareLink
	err = tx.QueryRow(ctx, `
		INSERT INTO cadelora.share_links (share_id, org_id, job_id, token_hash, prefix, expires_at, created_by)
		VALUES ($1::uuid, $2::uuid, $3::uuid, $4, $5, $6, $7)
		RETURNING share_id::text, job_id::text, prefix, expires_at, revoked_at, created_by, created_at, last_accessed_at`,
		id, orgID, jobID, hashShareToken(token), prefix, expiresAt, createdBy).Scan(
		&sl.ID, &sl.JobID, &sl.Prefix, &sl.ExpiresAt, &sl.RevokedAt, &sl.CreatedBy, &sl.CreatedAt, &sl.LastAccessedAt)
	if err != nil {
		return nil, err
	}
	if err := insertAuditTx(ctx, tx, orgID, "user", createdBy, "share_link.created", "job", jobID, map[string]any{"shareId": id, "expiresAt": expiresAt.UTC()}); err != nil {
		return nil, err
	}
	if err := tx.Commit(ctx); err != nil {
		return nil, err
	}
	sl.Token = token
	return &sl, nil
}

func (s *Store) ListShareLinks(ctx context.Context, orgID, jobID string) ([]ShareLink, error) {
	rows, err := s.Pool.Query(ctx, `
		SELECT share_id::text, job_id::text, prefix, expires_at, revoked_at, created_by, created_at, last_accessed_at
		FROM cadelora.share_links
		WHERE org_id=$1::uuid AND job_id=$2::uuid
		ORDER BY created_at DESC LIMIT 50`, orgID, jobID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []ShareLink{}
	for rows.Next() {
		var sl ShareLink
		if err := rows.Scan(&sl.ID, &sl.JobID, &sl.Prefix, &sl.ExpiresAt, &sl.RevokedAt, &sl.CreatedBy, &sl.CreatedAt, &sl.LastAccessedAt); err != nil {
			return nil, err
		}
		out = append(out, sl)
	}
	return out, rows.Err()
}

func (s *Store) RevokeShareLink(ctx context.Context, orgID, shareID, actor string) error {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)
	var jobID string
	err = tx.QueryRow(ctx, `
		UPDATE cadelora.share_links SET revoked_at = now()
		WHERE share_id=$1::uuid AND org_id=$2::uuid AND revoked_at IS NULL
		RETURNING job_id::text`, shareID, orgID).Scan(&jobID)
	if errors.Is(err, pgx.ErrNoRows) {
		return ErrNotFound
	}
	if err != nil {
		return err
	}
	if err := insertAuditTx(ctx, tx, orgID, "user", actor, "share_link.revoked", "job", jobID, map[string]any{"shareId": shareID}); err != nil {
		return err
	}
	return tx.Commit(ctx)
}

func (s *Store) ResolveShareLink(ctx context.Context, token string) (*SharedRun, error) {
	if len(token) < 20 {
		return nil, ErrNotFound
	}
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback(ctx)
	var jobID, orgID string
	var expiresAt time.Time
	err = tx.QueryRow(ctx, `
		UPDATE cadelora.share_links SET last_accessed_at = now()
		WHERE token_hash=$1 AND revoked_at IS NULL AND expires_at > now()
		RETURNING job_id::text, org_id::text, expires_at`, hashShareToken(token)).Scan(&jobID, &orgID, &expiresAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	job, err := scanJob(ctx, tx, jobID)
	if err != nil {
		return nil, err
	}
	rows, err := tx.Query(ctx, `
		SELECT attempt_no, status, started_at, finished_at
		FROM cadelora.attempts WHERE job_id=$1::uuid ORDER BY attempt_no`, jobID)
	if err != nil {
		return nil, err
	}
	attempts := []SharedAttempt{}
	for rows.Next() {
		var a SharedAttempt
		if err := rows.Scan(&a.AttemptNo, &a.Status, &a.StartedAt, &a.FinishedAt); err != nil {
			rows.Close()
			return nil, err
		}
		attempts = append(attempts, a)
	}
	if err := rows.Err(); err != nil {
		rows.Close()
		return nil, err
	}
	rows.Close()
	actionRows, err := tx.Query(ctx, `
		SELECT kind, COALESCE(summary,''), status, resolved_at
		FROM cadelora.actions WHERE job_id=$1::uuid ORDER BY created_at`, jobID)
	if err != nil {
		return nil, err
	}
	actions := []SharedAction{}
	for actionRows.Next() {
		var a SharedAction
		if err := actionRows.Scan(&a.Kind, &a.Summary, &a.Status, &a.ResolvedAt); err != nil {
			actionRows.Close()
			return nil, err
		}
		actions = append(actions, a)
	}
	if err := actionRows.Err(); err != nil {
		actionRows.Close()
		return nil, err
	}
	actionRows.Close()
	if err := tx.Commit(ctx); err != nil {
		return nil, err
	}
	_ = orgID
	return &SharedRun{
		ID: job.ID, Task: job.Task, Status: job.Status, AttemptCount: job.AttemptCount, MaxAttempts: job.MaxAttempts,
		CreatedAt: job.CreatedAt, UpdatedAt: job.UpdatedAt, ExpiresAt: expiresAt, Attempts: attempts, Actions: actions,
	}, nil
}
