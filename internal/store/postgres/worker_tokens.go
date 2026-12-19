package postgres

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"errors"
	"strings"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
)

type WorkerToken struct {
	ID         string     `json:"id"`
	OrgID      string     `json:"-"`
	Name       string     `json:"name"`
	Prefix     string     `json:"prefix"`
	QueueID    string     `json:"queueId,omitempty"`
	QueueName  string     `json:"queueName,omitempty"`
	CreatedBy  string     `json:"createdBy"`
	CreatedAt  time.Time  `json:"createdAt"`
	LastUsedAt *time.Time `json:"lastUsedAt,omitempty"`
	RevokedAt  *time.Time `json:"revokedAt,omitempty"`
}

type CreatedWorkerToken struct {
	WorkerToken
	Token string `json:"-"`
}

func hashWorkerToken(token string) string {
	sum := sha256.Sum256([]byte(token))
	return hex.EncodeToString(sum[:])
}

func (s *Store) CreateWorkerToken(ctx context.Context, orgID, name, queueID, createdBy string) (*CreatedWorkerToken, error) {
	name = strings.TrimSpace(name)
	queueID = strings.TrimSpace(queueID)
	if name == "" || len(name) > 100 {
		return nil, ErrInvalidState
	}
	if queueID != "" {
		if _, err := uuid.Parse(queueID); err != nil {
			return nil, ErrInvalidState
		}
	}
	raw := make([]byte, 32)
	if _, err := rand.Read(raw); err != nil {
		return nil, err
	}
	token := "cdlr_worker_" + base64.RawURLEncoding.EncodeToString(raw)
	prefix := token[:20]
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback(ctx)
	if queueID != "" {
		var exists bool
		if err := tx.QueryRow(ctx, `SELECT EXISTS(SELECT 1 FROM cadelora.queues WHERE queue_id=$1::uuid AND org_id=$2::uuid)`, queueID, orgID).Scan(&exists); err != nil {
			return nil, err
		}
		if !exists {
			return nil, ErrNotFound
		}
	}
	created := CreatedWorkerToken{Token: token}
	var queueArg any
	if queueID != "" {
		queueArg = queueID
	}
	err = tx.QueryRow(ctx, `
		INSERT INTO cadelora.worker_tokens (token_id, org_id, name, prefix, token_hash, created_by, queue_id)
		VALUES ($1::uuid, $2::uuid, $3, $4, $5, $6, $7::uuid)
		RETURNING token_id::text, name, prefix, created_by, created_at, last_used_at, revoked_at, COALESCE(queue_id::text,'')`,
		uuid.NewString(), orgID, name, prefix, hashWorkerToken(token), createdBy, queueArg,
	).Scan(&created.ID, &created.Name, &created.Prefix, &created.CreatedBy, &created.CreatedAt, &created.LastUsedAt, &created.RevokedAt, &created.QueueID)
	if err != nil {
		return nil, err
	}
	meta := map[string]any{"name": name}
	if created.QueueID != "" {
		meta["queueId"] = created.QueueID
		if err := tx.QueryRow(ctx, `SELECT name FROM cadelora.queues WHERE queue_id=$1::uuid`, created.QueueID).Scan(&created.QueueName); err != nil {
			return nil, err
		}
	}
	if err := insertAuditTx(ctx, tx, orgID, "user", createdBy, "worker_token.created", "worker_token", created.ID, meta); err != nil {
		return nil, err
	}
	if err := tx.Commit(ctx); err != nil {
		return nil, err
	}
	return &created, nil
}

func (s *Store) ListWorkerTokens(ctx context.Context, orgID string) ([]WorkerToken, error) {
	rows, err := s.Pool.Query(ctx, `
		SELECT t.token_id::text, t.name, t.prefix, t.created_by, t.created_at, t.last_used_at, t.revoked_at,
		       COALESCE(t.queue_id::text,''), COALESCE(q.name,'')
		FROM cadelora.worker_tokens t
		LEFT JOIN cadelora.queues q ON q.queue_id = t.queue_id AND q.org_id = t.org_id
		WHERE t.org_id=$1::uuid ORDER BY t.created_at DESC LIMIT 100`, orgID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []WorkerToken{}
	for rows.Next() {
		var t WorkerToken
		if err := rows.Scan(&t.ID, &t.Name, &t.Prefix, &t.CreatedBy, &t.CreatedAt, &t.LastUsedAt, &t.RevokedAt, &t.QueueID, &t.QueueName); err != nil {
			return nil, err
		}
		out = append(out, t)
	}
	return out, rows.Err()
}

func (s *Store) RevokeWorkerToken(ctx context.Context, orgID, tokenID, actor string) error {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)
	var name string
	err = tx.QueryRow(ctx, `
		UPDATE cadelora.worker_tokens SET revoked_at=now()
		WHERE token_id=$1::uuid AND org_id=$2::uuid AND revoked_at IS NULL
		RETURNING name`, tokenID, orgID).Scan(&name)
	if errors.Is(err, pgx.ErrNoRows) {
		return ErrNotFound
	}
	if err != nil {
		return err
	}
	if err := insertAuditTx(ctx, tx, orgID, "user", actor, "worker_token.revoked", "worker_token", tokenID, map[string]any{"name": name}); err != nil {
		return err
	}
	return tx.Commit(ctx)
}

func (s *Store) ValidateWorkerToken(ctx context.Context, token string) (*WorkerToken, error) {
	if !strings.HasPrefix(token, "cdlr_worker_") {
		return nil, ErrNotFound
	}
	var t WorkerToken
	err := s.Pool.QueryRow(ctx, `
		SELECT token_id::text, org_id::text, name, prefix, created_by, created_at, last_used_at, revoked_at, COALESCE(queue_id::text,'')
		FROM cadelora.worker_tokens WHERE token_hash=$1 AND revoked_at IS NULL`, hashWorkerToken(token),
	).Scan(&t.ID, &t.OrgID, &t.Name, &t.Prefix, &t.CreatedBy, &t.CreatedAt, &t.LastUsedAt, &t.RevokedAt, &t.QueueID)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	if t.LastUsedAt == nil || time.Since(*t.LastUsedAt) > 5*time.Minute {
		now := time.Now().UTC()
		if _, err := s.Pool.Exec(ctx, `UPDATE cadelora.worker_tokens SET last_used_at=$2 WHERE token_id=$1::uuid`, t.ID, now); err == nil {
			t.LastUsedAt = &now
		}
	}
	return &t, nil
}

func (s *Store) AttemptOrg(ctx context.Context, attemptID string) (string, error) {
	var orgID string
	err := s.Pool.QueryRow(ctx, `
		SELECT j.org_id::text FROM cadelora.attempts a
		JOIN cadelora.jobs j ON j.job_id = a.job_id
		WHERE a.attempt_id=$1::uuid`, attemptID).Scan(&orgID)
	if errors.Is(err, pgx.ErrNoRows) {
		return "", ErrNotFound
	}
	return orgID, err
}
