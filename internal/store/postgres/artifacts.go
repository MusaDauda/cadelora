package postgres

import (
	"context"
	"encoding/hex"
	"errors"
	"strings"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
)

type Artifact struct {
	ID             string     `json:"id"`
	OrgID          string     `json:"orgId"`
	JobID          string     `json:"jobId,omitempty"`
	Name           string     `json:"name"`
	MediaType      string     `json:"mediaType"`
	ByteCount      int64      `json:"byteCount"`
	DeclaredSHA256 string     `json:"declaredSha256"`
	VerifiedSHA256 string     `json:"verifiedSha256,omitempty"`
	Provider       string     `json:"provider"`
	State          string     `json:"state"`
	CreatedBy      string     `json:"createdBy"`
	CreatedAt      time.Time  `json:"createdAt"`
	ReadyAt        *time.Time `json:"readyAt,omitempty"`
}

const artifactCols = `artifact_id::text, org_id::text, COALESCE(job_id::text,''), name, media_type,
	byte_count, declared_sha256, COALESCE(verified_sha256,''), provider, state, created_by, created_at, ready_at`

func scanArtifact(row pgx.Row) (*Artifact, error) {
	var a Artifact
	err := row.Scan(&a.ID, &a.OrgID, &a.JobID, &a.Name, &a.MediaType, &a.ByteCount,
		&a.DeclaredSHA256, &a.VerifiedSHA256, &a.Provider, &a.State, &a.CreatedBy, &a.CreatedAt, &a.ReadyAt)
	if err != nil {
		return nil, err
	}
	return &a, nil
}

func validSHA256(s string) bool {
	if len(s) != 64 || strings.ToLower(s) != s {
		return false
	}
	_, err := hex.DecodeString(s)
	return err == nil
}

func (s *Store) CreateArtifact(ctx context.Context, orgID, jobID, name, mediaType string, byteCount int64, sha256Hex, createdBy string) (*Artifact, error) {
	name = strings.TrimSpace(name)
	if name == "" || len(name) > 200 {
		return nil, ErrInvalidState
	}
	if mediaType == "" {
		mediaType = "application/octet-stream"
	}
	if len(mediaType) > 100 || byteCount < 0 || byteCount > 10*1024*1024 || !validSHA256(sha256Hex) {
		return nil, ErrInvalidState
	}
	if jobID != "" {
		var exists bool
		if err := s.Pool.QueryRow(ctx, `SELECT EXISTS(SELECT 1 FROM cadelora.jobs WHERE job_id=$1::uuid AND org_id=$2::uuid)`, jobID, orgID).Scan(&exists); err != nil {
			return nil, err
		}
		if !exists {
			return nil, ErrNotFound
		}
	}
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback(ctx)
	id := uuid.NewString()
	a, err := scanArtifact(tx.QueryRow(ctx, `
		INSERT INTO cadelora.artifacts
			(artifact_id, org_id, job_id, name, media_type, byte_count, declared_sha256, created_by)
		VALUES ($1::uuid, $2::uuid, NULLIF($3,'')::uuid, $4, $5, $6, $7, $8)
		RETURNING `+artifactCols,
		id, orgID, jobID, name, mediaType, byteCount, sha256Hex, createdBy))
	if err != nil {
		return nil, err
	}
	actorType := "user"
	if strings.HasPrefix(createdBy, "api_key:") {
		actorType = "api_key"
	}
	if err := insertAuditTx(ctx, tx, orgID, actorType, createdBy, "artifact.created", "artifact", id, map[string]any{"name": name, "byteCount": byteCount}); err != nil {
		return nil, err
	}
	if err := tx.Commit(ctx); err != nil {
		return nil, err
	}
	return a, nil
}

func (s *Store) GetArtifact(ctx context.Context, orgID, artifactID string) (*Artifact, error) {
	a, err := scanArtifact(s.Pool.QueryRow(ctx, `SELECT `+artifactCols+` FROM cadelora.artifacts WHERE artifact_id=$1::uuid AND org_id=$2::uuid`, artifactID, orgID))
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, nil
	}
	return a, err
}

func (s *Store) ListArtifactsForJob(ctx context.Context, orgID, jobID string, limit int) ([]Artifact, error) {
	if limit <= 0 || limit > 200 {
		limit = 100
	}
	rows, err := s.Pool.Query(ctx, `SELECT `+artifactCols+` FROM cadelora.artifacts WHERE org_id=$1::uuid AND job_id=$2::uuid AND state <> 'deleted' ORDER BY created_at DESC LIMIT $3`, orgID, jobID, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []Artifact{}
	for rows.Next() {
		a, err := scanArtifact(rows)
		if err != nil {
			return nil, err
		}
		out = append(out, *a)
	}
	return out, rows.Err()
}

func (s *Store) ListArtifacts(ctx context.Context, orgID string, limit int) ([]Artifact, error) {
	if limit <= 0 || limit > 200 {
		limit = 100
	}
	rows, err := s.Pool.Query(ctx, `SELECT `+artifactCols+` FROM cadelora.artifacts WHERE org_id=$1::uuid AND state <> 'deleted' ORDER BY created_at DESC LIMIT $2`, orgID, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []Artifact{}
	for rows.Next() {
		a, err := scanArtifact(rows)
		if err != nil {
			return nil, err
		}
		out = append(out, *a)
	}
	return out, rows.Err()
}

func (s *Store) MarkArtifactReady(ctx context.Context, orgID, artifactID, verifiedSHA string) (*Artifact, error) {
	a, err := scanArtifact(s.Pool.QueryRow(ctx, `
		UPDATE cadelora.artifacts
		SET state='ready', verified_sha256=$3, ready_at=now()
		WHERE artifact_id=$1::uuid AND org_id=$2::uuid AND state='staging'
		RETURNING `+artifactCols, artifactID, orgID, verifiedSHA))
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrInvalidState
	}
	return a, err
}

// LockArtifact serializes upload/finalize work for one artifact across API instances.
func (s *Store) LockArtifact(ctx context.Context, orgID, artifactID string) (func(), error) {
	conn, err := s.Pool.Acquire(ctx)
	if err != nil {
		return nil, err
	}
	key := "artifact:" + orgID + ":" + artifactID
	if _, err := conn.Exec(ctx, `SELECT pg_advisory_lock(hashtext($1)::bigint)`, key); err != nil {
		conn.Release()
		return nil, err
	}
	return func() {
		_, _ = conn.Exec(context.Background(), `SELECT pg_advisory_unlock(hashtext($1)::bigint)`, key)
		conn.Release()
	}, nil
}

func (s *Store) MarkArtifactDeleted(ctx context.Context, orgID, artifactID, actorType, actor string) (*Artifact, error) {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback(ctx)
	a, err := scanArtifact(tx.QueryRow(ctx, `
		UPDATE cadelora.artifacts SET state='deleted'
		WHERE artifact_id=$1::uuid AND org_id=$2::uuid AND state <> 'deleted'
		RETURNING `+artifactCols, artifactID, orgID))
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	if err := insertAuditTx(ctx, tx, orgID, actorType, actor, "artifact.deleted", "artifact", artifactID, map[string]any{"name": a.Name}); err != nil {
		return nil, err
	}
	if err := tx.Commit(ctx); err != nil {
		return nil, err
	}
	return a, nil
}
