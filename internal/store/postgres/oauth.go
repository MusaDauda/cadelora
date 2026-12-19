package postgres

import (
	"context"
	"crypto/rand"
	"crypto/subtle"
	"encoding/base64"
	"encoding/json"
	"errors"
	"strings"
	"time"

	"github.com/MusaDauda/cadelora/internal/rbac"
	"github.com/jackc/pgx/v5"
)

type OAuthClient struct {
	ClientID         string    `json:"client_id"`
	ClientSecretHash string    `json:"-"`
	Name             string    `json:"client_name"`
	RedirectURIs     []string  `json:"redirect_uris"`
	CreatedAt        time.Time `json:"-"`
}

type OAuthGrant struct {
	OrgID         string
	UserID        string
	Role          string
	ClientID      string
	Scopes        []string
	RedirectURI   string
	CodeChallenge string
	Resource      string
}

type OAuthTokenPair struct {
	AccessToken  string `json:"access_token"`
	TokenType    string `json:"token_type"`
	ExpiresIn    int    `json:"expires_in"`
	RefreshToken string `json:"refresh_token"`
	Scope        string `json:"scope"`
}

type OAuthAccessToken struct {
	OrgID    string
	UserID   string
	Role     string
	ClientID string
	Scopes   []string
}

func randomSecret(prefix string, n int) (string, error) {
	buf := make([]byte, n)
	if _, err := rand.Read(buf); err != nil {
		return "", err
	}
	return prefix + base64.RawURLEncoding.EncodeToString(buf), nil
}

func (s *Store) CreateOAuthClient(ctx context.Context, name string, redirectURIs []string, secretHash string) (*OAuthClient, error) {
	id, err := randomSecret("cdlr_client_", 18)
	if err != nil {
		return nil, err
	}
	raw, err := json.Marshal(redirectURIs)
	if err != nil {
		return nil, err
	}
	var c OAuthClient
	err = s.Pool.QueryRow(ctx, `
		INSERT INTO cadelora.oauth_clients (client_id, client_secret_hash, name, redirect_uris)
		VALUES ($1, $2, $3, $4::jsonb)
		RETURNING client_id, client_secret_hash, name, redirect_uris, created_at`,
		id, secretHash, name, string(raw),
	).Scan(&c.ClientID, &c.ClientSecretHash, &c.Name, &raw, &c.CreatedAt)
	if err != nil {
		return nil, err
	}
	if err := json.Unmarshal(raw, &c.RedirectURIs); err != nil {
		return nil, err
	}
	return &c, nil
}

func (s *Store) GetOAuthClient(ctx context.Context, clientID string) (*OAuthClient, error) {
	var c OAuthClient
	var raw []byte
	err := s.Pool.QueryRow(ctx, `
		SELECT client_id, client_secret_hash, name, redirect_uris, created_at
		FROM cadelora.oauth_clients WHERE client_id=$1`, clientID,
	).Scan(&c.ClientID, &c.ClientSecretHash, &c.Name, &raw, &c.CreatedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	if err := json.Unmarshal(raw, &c.RedirectURIs); err != nil {
		return nil, err
	}
	return &c, nil
}

func normalizeResource(resource string) string {
	r := strings.ToLower(strings.TrimRight(strings.TrimSpace(resource), "/"))
	return strings.TrimSuffix(r, "/mcp")
}

func (s *Store) CreateOAuthCode(ctx context.Context, grant OAuthGrant, ttl time.Duration) (string, error) {
	code, err := randomSecret("cdlr_code_", 32)
	if err != nil {
		return "", err
	}
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return "", err
	}
	defer tx.Rollback(ctx)
	if _, err := tx.Exec(ctx, `
		INSERT INTO cadelora.oauth_codes
			(code_hash, client_id, org_id, user_id, role, scopes, redirect_uri, code_challenge, resource, expires_at)
		VALUES ($1, $2, $3::uuid, $4, $5, $6, $7, $8, $9, $10)`,
		hashAPIKey(code), grant.ClientID, grant.OrgID, grant.UserID, grant.Role, grant.Scopes,
		grant.RedirectURI, grant.CodeChallenge, grant.Resource, time.Now().UTC().Add(ttl),
	); err != nil {
		return "", err
	}
	if err := insertAuditTx(ctx, tx, grant.OrgID, "user", grant.UserID, "oauth.authorized", "oauth_client", grant.ClientID, map[string]any{
		"scopes": grant.Scopes,
	}); err != nil {
		return "", err
	}
	if err := tx.Commit(ctx); err != nil {
		return "", err
	}
	return code, nil
}

func (s *Store) ConsumeOAuthCode(ctx context.Context, code, clientID, redirectURI, codeChallenge, resource string) (*OAuthGrant, error) {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback(ctx)
	var g OAuthGrant
	var usedAt *time.Time
	var expiresAt time.Time
	var storedChallenge string
	err = tx.QueryRow(ctx, `
		SELECT client_id, org_id::text, user_id, role, scopes, redirect_uri, code_challenge, resource, expires_at, used_at
		FROM cadelora.oauth_codes WHERE code_hash=$1 FOR UPDATE`, hashAPIKey(code),
	).Scan(&g.ClientID, &g.OrgID, &g.UserID, &g.Role, &g.Scopes, &g.RedirectURI, &storedChallenge, &g.Resource, &expiresAt, &usedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	if usedAt != nil || !expiresAt.After(time.Now()) || g.ClientID != clientID || g.RedirectURI != redirectURI {
		return nil, ErrNotFound
	}
	if subtle.ConstantTimeCompare([]byte(storedChallenge), []byte(codeChallenge)) != 1 {
		return nil, ErrNotFound
	}
	if resource != "" && normalizeResource(g.Resource) != normalizeResource(resource) {
		return nil, ErrNotFound
	}
	if _, err := tx.Exec(ctx, `UPDATE cadelora.oauth_codes SET used_at = now() WHERE code_hash=$1`, hashAPIKey(code)); err != nil {
		return nil, err
	}
	if err := tx.Commit(ctx); err != nil {
		return nil, err
	}
	g.CodeChallenge = storedChallenge
	return &g, nil
}

func issueOAuthTokens(ctx context.Context, tx pgx.Tx, grant OAuthGrant, clientID string, accessTTL, refreshTTL time.Duration) (*OAuthTokenPair, error) {
	access, err := randomSecret("cdlr_at_", 32)
	if err != nil {
		return nil, err
	}
	refresh, err := randomSecret("cdlr_rt_", 32)
	if err != nil {
		return nil, err
	}
	now := time.Now().UTC()
	for _, tok := range []struct {
		raw, kind string
		ttl       time.Duration
	}{
		{access, "access", accessTTL},
		{refresh, "refresh", refreshTTL},
	} {
		if _, err := tx.Exec(ctx, `
			INSERT INTO cadelora.oauth_tokens
				(token_hash, kind, client_id, org_id, user_id, role, scopes, expires_at)
			VALUES ($1, $2, $3, $4::uuid, $5, $6, $7, $8)`,
			hashAPIKey(tok.raw), tok.kind, clientID, grant.OrgID, grant.UserID, grant.Role, grant.Scopes, now.Add(tok.ttl),
		); err != nil {
			return nil, err
		}
	}
	return &OAuthTokenPair{
		AccessToken: access, TokenType: "Bearer", ExpiresIn: int(accessTTL.Seconds()),
		RefreshToken: refresh, Scope: strings.Join(grant.Scopes, " "),
	}, nil
}

func (s *Store) IssueOAuthTokens(ctx context.Context, grant OAuthGrant, clientID string, accessTTL, refreshTTL time.Duration) (*OAuthTokenPair, error) {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback(ctx)
	pair, err := issueOAuthTokens(ctx, tx, grant, clientID, accessTTL, refreshTTL)
	if err != nil {
		return nil, err
	}
	if err := tx.Commit(ctx); err != nil {
		return nil, err
	}
	return pair, nil
}

func (s *Store) RotateOAuthToken(ctx context.Context, refreshToken, clientID string, accessTTL, refreshTTL time.Duration) (*OAuthTokenPair, error) {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback(ctx)
	var g OAuthGrant
	var expiresAt time.Time
	var revokedAt *time.Time
	err = tx.QueryRow(ctx, `
		SELECT t.client_id, t.org_id::text, t.user_id, m.role, t.scopes, t.expires_at, t.revoked_at
		FROM cadelora.oauth_tokens t
		JOIN cadelora.org_members m ON m.org_id = t.org_id AND m.user_id = t.user_id
		WHERE t.token_hash=$1 AND t.kind='refresh' AND t.client_id=$2
		FOR UPDATE OF t`, hashAPIKey(refreshToken), clientID,
	).Scan(&g.ClientID, &g.OrgID, &g.UserID, &g.Role, &g.Scopes, &expiresAt, &revokedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	if revokedAt != nil || !expiresAt.After(time.Now()) {
		return nil, ErrNotFound
	}
	g.Scopes = rbac.ClampScopes(g.Role, g.Scopes)
	if len(g.Scopes) == 0 || !rbac.CanOperate(g.Role) {
		return nil, ErrNotFound
	}
	if _, err := tx.Exec(ctx, `UPDATE cadelora.oauth_tokens SET revoked_at = now() WHERE token_hash=$1`, hashAPIKey(refreshToken)); err != nil {
		return nil, err
	}
	pair, err := issueOAuthTokens(ctx, tx, g, clientID, accessTTL, refreshTTL)
	if err != nil {
		return nil, err
	}
	if err := tx.Commit(ctx); err != nil {
		return nil, err
	}
	return pair, nil
}

func (s *Store) ValidateOAuthToken(ctx context.Context, accessToken string) (*OAuthAccessToken, error) {
	var t OAuthAccessToken
	err := s.Pool.QueryRow(ctx, `
		SELECT t.org_id::text, t.user_id, m.role, t.client_id, t.scopes
		FROM cadelora.oauth_tokens t
		JOIN cadelora.org_members m ON m.org_id = t.org_id AND m.user_id = t.user_id
		WHERE t.token_hash=$1 AND t.kind='access' AND t.revoked_at IS NULL AND t.expires_at > now()`, hashAPIKey(accessToken),
	).Scan(&t.OrgID, &t.UserID, &t.Role, &t.ClientID, &t.Scopes)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	t.Scopes = rbac.ClampScopes(t.Role, t.Scopes)
	if len(t.Scopes) == 0 || !rbac.CanOperate(t.Role) {
		return nil, ErrNotFound
	}
	return &t, nil
}

func (s *Store) RevokeOAuthToken(ctx context.Context, token, clientID string) error {
	if token == "" {
		return nil
	}
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)
	var orgID, userID, storedClient string
	err = tx.QueryRow(ctx, `
		SELECT org_id::text, user_id, client_id FROM cadelora.oauth_tokens
		WHERE token_hash=$1 AND ($2 = '' OR client_id=$2)`, hashAPIKey(token), clientID,
	).Scan(&orgID, &userID, &storedClient)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil
	}
	if err != nil {
		return err
	}
	if _, err := tx.Exec(ctx, `
		UPDATE cadelora.oauth_tokens SET revoked_at = now()
		WHERE org_id=$1::uuid AND user_id=$2 AND client_id=$3 AND revoked_at IS NULL`, orgID, userID, storedClient); err != nil {
		return err
	}
	if _, err := tx.Exec(ctx, `
		DELETE FROM cadelora.oauth_codes WHERE org_id=$1::uuid AND user_id=$2 AND client_id=$3`, orgID, userID, storedClient); err != nil {
		return err
	}
	if err := insertAuditTx(ctx, tx, orgID, "user", userID, "oauth.revoked", "oauth_client", storedClient, map[string]any{"tokenHash": hashAPIKey(token)[:12]}); err != nil {
		return err
	}
	return tx.Commit(ctx)
}

type OAuthGrantInfo struct {
	ClientID   string    `json:"clientId"`
	ClientName string    `json:"clientName"`
	Scopes     []string  `json:"scopes"`
	CreatedAt  time.Time `json:"createdAt"`
}

func (s *Store) ListOAuthGrants(ctx context.Context, orgID, userID string) ([]OAuthGrantInfo, error) {
	rows, err := s.Pool.Query(ctx, `
		SELECT g.client_id, c.name, g.scopes, g.created_at
		FROM (
			SELECT DISTINCT ON (t.client_id) t.client_id, t.scopes, t.created_at
			FROM cadelora.oauth_tokens t
			WHERE t.org_id=$1::uuid AND t.user_id=$2 AND t.revoked_at IS NULL AND t.expires_at > now()
			ORDER BY t.client_id, t.created_at DESC
		) g
		JOIN cadelora.oauth_clients c ON c.client_id = g.client_id
		ORDER BY g.created_at DESC`, orgID, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []OAuthGrantInfo{}
	for rows.Next() {
		var g OAuthGrantInfo
		if err := rows.Scan(&g.ClientID, &g.ClientName, &g.Scopes, &g.CreatedAt); err != nil {
			return nil, err
		}
		out = append(out, g)
	}
	return out, rows.Err()
}

func (s *Store) RevokeOAuthGrants(ctx context.Context, orgID, userID, clientID, actor string) error {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)
	if _, err := tx.Exec(ctx, `
		UPDATE cadelora.oauth_tokens SET revoked_at = now()
		WHERE org_id=$1::uuid AND user_id=$2 AND client_id=$3 AND revoked_at IS NULL`, orgID, userID, clientID); err != nil {
		return err
	}
	if _, err := tx.Exec(ctx, `
		DELETE FROM cadelora.oauth_codes WHERE org_id=$1::uuid AND user_id=$2 AND client_id=$3`, orgID, userID, clientID); err != nil {
		return err
	}
	if err := insertAuditTx(ctx, tx, orgID, "user", actor, "oauth.revoked", "oauth_client", clientID, map[string]any{"userId": userID}); err != nil {
		return err
	}
	return tx.Commit(ctx)
}

func (s *Store) GetOrgName(ctx context.Context, orgID string) (string, error) {
	var name string
	err := s.Pool.QueryRow(ctx, `SELECT name FROM cadelora.orgs WHERE org_id=$1::uuid`, orgID).Scan(&name)
	if errors.Is(err, pgx.ErrNoRows) {
		return "", ErrNotFound
	}
	return name, err
}
