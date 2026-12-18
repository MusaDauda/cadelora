package postgres

import (
	"context"
	"errors"
	"strings"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
)

// EnsureWorkspace maps an external organization ID (for example Clerk's org_...)
// to an internal workspace UUID. New workspaces get a default queue and a member row.
func (s *Store) EnsureWorkspace(ctx context.Context, externalOrgID, userID, email, name, role string) (string, error) {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return "", err
	}
	defer tx.Rollback(ctx)
	if _, err := tx.Exec(ctx, `SELECT pg_advisory_xact_lock(hashtext($1)::bigint)`, "clerk-org:"+externalOrgID); err != nil {
		return "", err
	}

	var orgID string
	err = tx.QueryRow(ctx, `SELECT org_id::text FROM cadelora.org_identities WHERE provider='clerk' AND external_id=$1 FOR UPDATE`, externalOrgID).Scan(&orgID)
	if errors.Is(err, pgx.ErrNoRows) {
		orgID = uuid.NewString()
		workspaceName := strings.TrimSpace(name)
		if workspaceName == "" {
			workspaceName = externalOrgID
		}
		slug := "clerk-" + strings.ReplaceAll(externalOrgID, "_", "-")
		if len(slug) > 60 {
			slug = slug[:60]
		}
		// A unique suffix avoids collisions if two orgs normalize to the same slug.
		slug = slug + "-" + orgID[:8]
		if _, err := tx.Exec(ctx, `INSERT INTO cadelora.orgs (org_id, name, slug) VALUES ($1::uuid, $2, $3)`, orgID, workspaceName, slug); err != nil {
			return "", err
		}
		if _, err := tx.Exec(ctx, `INSERT INTO cadelora.org_identities (provider, external_id, org_id) VALUES ('clerk', $1, $2::uuid)`, externalOrgID, orgID); err != nil {
			return "", err
		}
		if _, err := tx.Exec(ctx, `INSERT INTO cadelora.queues (queue_id, org_id, name) VALUES ($1::uuid, $2::uuid, 'default')`, uuid.NewString(), orgID); err != nil {
			return "", err
		}
	} else if err != nil {
		return "", err
	}

	if userID != "" {
		userEmail := strings.TrimSpace(email)
		if userEmail == "" {
			userEmail = userID + "@clerk.local"
		}
		if _, err := tx.Exec(ctx, `
			INSERT INTO cadelora.users (user_id, email, name) VALUES ($1, $2, NULLIF($3,''))
			ON CONFLICT (user_id) DO UPDATE SET email = EXCLUDED.email, name = COALESCE(EXCLUDED.name, cadelora.users.name)`,
			userID, userEmail, strings.TrimSpace(name)); err != nil {
			return "", err
		}
		if role == "" {
			role = "developer"
		}
		if _, err := tx.Exec(ctx, `
			INSERT INTO cadelora.org_members (org_id, user_id, role) VALUES ($1::uuid, $2, $3)
			ON CONFLICT (org_id, user_id) DO UPDATE SET role = EXCLUDED.role`,
			orgID, userID, role); err != nil {
			return "", err
		}
	}
	if err := tx.Commit(ctx); err != nil {
		return "", err
	}
	return orgID, nil
}
