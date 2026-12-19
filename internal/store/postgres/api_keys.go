package postgres

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"encoding/json"
	"errors"
	"strings"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
)

type APIKey struct {
	ID         string     `json:"id"`
	OrgID      string     `json:"-"`
	Name       string     `json:"name"`
	Prefix     string     `json:"prefix"`
	CreatedBy  string     `json:"createdBy"`
	Scopes     []string   `json:"scopes"`
	ExpiresAt  *time.Time `json:"expiresAt,omitempty"`
	LastUsedAt *time.Time `json:"lastUsedAt,omitempty"`
	RevokedAt  *time.Time `json:"revokedAt,omitempty"`
	CreatedAt  time.Time  `json:"createdAt"`
}

type CreatedAPIKey struct {
	APIKey
	Token string `json:"token"`
}

func hashAPIKey(token string) string {
	sum := sha256.Sum256([]byte(token))
	return hex.EncodeToString(sum[:])
}

func (s *Store) CreateAPIKey(ctx context.Context, orgID, name, createdBy string) (*CreatedAPIKey, error) {
	return s.CreateAPIKeyWithOptions(ctx, orgID, name, createdBy, []string{"mcp:read", "mcp:write"}, nil)
}

func (s *Store) CreateAPIKeyWithOptions(ctx context.Context, orgID, name, createdBy string, scopes []string, expiresAt *time.Time) (*CreatedAPIKey, error) {
	name = strings.TrimSpace(name)
	if name == "" || len(name) > 100 {
		return nil, ErrInvalidState
	}
	raw := make([]byte, 32)
	if _, err := rand.Read(raw); err != nil {
		return nil, err
	}
	token := "cdlr_live_" + base64.RawURLEncoding.EncodeToString(raw)
	prefix := token[:20]
	keyID := uuid.NewString()
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback(ctx)
	if _, err := tx.Exec(ctx, `
		INSERT INTO cadelora.api_keys (api_key_id, org_id, name, prefix, key_hash, created_by, scopes, expires_at)
		VALUES ($1::uuid, $2::uuid, $3, $4, $5, $6, $7, $8)`,
		keyID, orgID, name, prefix, hashAPIKey(token), createdBy, scopes, expiresAt); err != nil {
		return nil, err
	}
	meta, err := json.Marshal(map[string]any{"name": name, "scopes": scopes})
	if err != nil {
		return nil, err
	}
	if _, err := tx.Exec(ctx, `
		INSERT INTO cadelora.audit_log (org_id, actor_type, actor_id, action, target_type, target_id, metadata)
		VALUES ($1::uuid, 'user', $2, 'api_key.created', 'api_key', $3, $4::jsonb)`,
		orgID, createdBy, keyID, meta); err != nil {
		return nil, err
	}
	var created CreatedAPIKey
	if err := tx.QueryRow(ctx, `
		SELECT api_key_id::text, name, prefix, created_by, scopes, expires_at, last_used_at, revoked_at, created_at
		FROM cadelora.api_keys WHERE api_key_id=$1::uuid`, keyID).Scan(
		&created.ID, &created.Name, &created.Prefix, &created.CreatedBy,
		&created.Scopes, &created.ExpiresAt, &created.LastUsedAt, &created.RevokedAt, &created.CreatedAt); err != nil {
		return nil, err
	}
	if err := tx.Commit(ctx); err != nil {
		return nil, err
	}
	created.Token = token
	return &created, nil
}

func (s *Store) ListAPIKeys(ctx context.Context, orgID string) ([]APIKey, error) {
	rows, err := s.Pool.Query(ctx, `
		SELECT api_key_id::text, name, prefix, created_by, scopes, expires_at, last_used_at, revoked_at, created_at
		FROM cadelora.api_keys
		WHERE org_id = $1::uuid
		ORDER BY created_at DESC
		LIMIT 200`, orgID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []APIKey{}
	for rows.Next() {
		var k APIKey
		if err := rows.Scan(&k.ID, &k.Name, &k.Prefix, &k.CreatedBy, &k.Scopes, &k.ExpiresAt, &k.LastUsedAt, &k.RevokedAt, &k.CreatedAt); err != nil {
			return nil, err
		}
		out = append(out, k)
	}
	return out, rows.Err()
}

func (s *Store) RevokeAPIKey(ctx context.Context, orgID, keyID, actor string) error {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)
	tag, err := tx.Exec(ctx, `
		UPDATE cadelora.api_keys SET revoked_at = now()
		WHERE api_key_id = $1::uuid AND org_id = $2::uuid AND revoked_at IS NULL`, keyID, orgID)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrNotFound
	}
	if _, err := tx.Exec(ctx, `
		INSERT INTO cadelora.audit_log (org_id, actor_type, actor_id, action, target_type, target_id)
		VALUES ($1::uuid, 'user', $2, 'api_key.revoked', 'api_key', $3)`,
		orgID, actor, keyID); err != nil {
		return err
	}
	return tx.Commit(ctx)
}

func (s *Store) ValidateAPIKey(ctx context.Context, token string) (*APIKey, error) {
	if !strings.HasPrefix(token, "cdlr_live_") {
		return nil, ErrNotFound
	}
	var k APIKey
	err := s.Pool.QueryRow(ctx, `
		SELECT api_key_id::text, org_id::text, name, prefix, created_by, scopes, expires_at, last_used_at, revoked_at, created_at
		FROM cadelora.api_keys
		WHERE key_hash = $1 AND revoked_at IS NULL AND (expires_at IS NULL OR expires_at > now())`,
		hashAPIKey(token)).Scan(&k.ID, &k.OrgID, &k.Name, &k.Prefix, &k.CreatedBy, &k.Scopes, &k.ExpiresAt, &k.LastUsedAt, &k.RevokedAt, &k.CreatedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	// Touch last_used_at at most once every five minutes to avoid a write per request.
	if k.LastUsedAt == nil || time.Since(*k.LastUsedAt) > 5*time.Minute {
		now := time.Now().UTC()
		if _, err := s.Pool.Exec(ctx, `UPDATE cadelora.api_keys SET last_used_at = $2 WHERE api_key_id = $1::uuid`, k.ID, now); err == nil {
			k.LastUsedAt = &now
		}
	}
	return &k, nil
}
