package postgres

import (
	"context"
	"errors"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
)

type Sandbox struct {
	ID                 string     `json:"id"`
	OrgID              string     `json:"orgId"`
	Provider           string     `json:"provider"`
	ProviderRef        string     `json:"providerRef"`
	Name               string     `json:"name"`
	BaseImage          string     `json:"baseImage"`
	Status             string     `json:"status"`
	VCPUCount          int        `json:"vcpuCount"`
	MemSizeMiB         int        `json:"memSizeMiB"`
	Region             string     `json:"region"`
	CreatedBy          string     `json:"createdBy"`
	CreatedAt          time.Time  `json:"createdAt"`
	UpdatedAt          time.Time  `json:"updatedAt"`
	LastActiveAt       *time.Time `json:"lastActiveAt,omitempty"`
	StoppedAt          *time.Time `json:"stoppedAt,omitempty"`
	DeletedAt          *time.Time `json:"deletedAt,omitempty"`
	DeletedBy          string     `json:"deletedBy,omitempty"`
	MeteredVCPUSeconds int64      `json:"meteredVcpuSeconds"`
	MeteredCostCents   int64      `json:"meteredCostCents"`
}

const sandboxCols = `sandbox_id::text, org_id::text, provider, provider_ref, name, base_image, status,
	vcpu_count, mem_size_mib, region, created_by, created_at, updated_at, last_active_at, stopped_at, deleted_at,
	COALESCE(deleted_by,''), metered_vcpu_seconds, metered_cost_cents`

func scanSandbox(row pgx.Row) (*Sandbox, error) {
	var s Sandbox
	err := row.Scan(&s.ID, &s.OrgID, &s.Provider, &s.ProviderRef, &s.Name, &s.BaseImage, &s.Status,
		&s.VCPUCount, &s.MemSizeMiB, &s.Region, &s.CreatedBy, &s.CreatedAt, &s.UpdatedAt, &s.LastActiveAt, &s.StoppedAt, &s.DeletedAt,
		&s.DeletedBy, &s.MeteredVCPUSeconds, &s.MeteredCostCents)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	return &s, nil
}

func (s *Store) CreateSandbox(ctx context.Context, orgID, provider, providerRef, name, baseImage string, vcpu, mem int, region, actorType, actor string) (*Sandbox, error) {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback(ctx)
	id := uuid.NewString()
	var row *Sandbox
	row, err = scanSandbox(tx.QueryRow(ctx, `
		INSERT INTO cadelora.sandboxes
			(sandbox_id, org_id, provider, provider_ref, name, base_image, status, vcpu_count, mem_size_mib, region, created_by)
		VALUES ($1::uuid, $2::uuid, $3, $4, $5, $6, 'pending', $7, $8, $9, $10)
		RETURNING `+sandboxCols,
		id, orgID, provider, providerRef, name, baseImage, vcpu, mem, region, actor))
	if err != nil {
		var pgErr *pgconn.PgError
		if errors.As(err, &pgErr) && pgErr.Code == "23505" {
			return nil, ErrConflict
		}
		return nil, err
	}
	if err := insertAuditTx(ctx, tx, orgID, actorType, actor, "sandbox.created", "sandbox", id, map[string]any{
		"name": name, "providerRef": providerRef, "vcpu": vcpu, "memMiB": mem, "baseImage": baseImage,
	}); err != nil {
		return nil, err
	}
	if err := tx.Commit(ctx); err != nil {
		return nil, err
	}
	return row, nil
}

func (s *Store) ListSandboxes(ctx context.Context, orgID string) ([]Sandbox, error) {
	rows, err := s.Pool.Query(ctx, `SELECT `+sandboxCols+` FROM cadelora.sandboxes WHERE org_id=$1::uuid AND deleted_at IS NULL ORDER BY created_at DESC LIMIT 100`, orgID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []Sandbox{}
	for rows.Next() {
		sb, err := scanSandbox(rows)
		if err != nil {
			return nil, err
		}
		out = append(out, *sb)
	}
	return out, rows.Err()
}

func (s *Store) ListSandboxHistory(ctx context.Context, orgID string, limit int) ([]Sandbox, error) {
	if limit <= 0 || limit > 200 {
		limit = 100
	}
	rows, err := s.Pool.Query(ctx, `SELECT `+sandboxCols+` FROM cadelora.sandboxes WHERE org_id=$1::uuid ORDER BY COALESCE(deleted_at, stopped_at, updated_at) DESC, created_at DESC LIMIT $2`, orgID, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []Sandbox{}
	for rows.Next() {
		sb, err := scanSandbox(rows)
		if err != nil {
			return nil, err
		}
		out = append(out, *sb)
	}
	return out, rows.Err()
}

func (s *Store) GetSandboxHistory(ctx context.Context, orgID, id string) (*Sandbox, error) {
	return scanSandbox(s.Pool.QueryRow(ctx, `SELECT `+sandboxCols+` FROM cadelora.sandboxes WHERE sandbox_id=$1::uuid AND org_id=$2::uuid`, id, orgID))
}

func (s *Store) GetSandbox(ctx context.Context, orgID, id string) (*Sandbox, error) {
	return scanSandbox(s.Pool.QueryRow(ctx, `SELECT `+sandboxCols+` FROM cadelora.sandboxes WHERE sandbox_id=$1::uuid AND org_id=$2::uuid AND deleted_at IS NULL`, id, orgID))
}

// CountSandboxes counts every sandbox the workspace still owns, including
// stopped ones, because stopped sandboxes keep their disk until deleted.
func (s *Store) CountSandboxes(ctx context.Context, orgID string) (int, error) {
	var n int
	err := s.Pool.QueryRow(ctx, `SELECT count(*) FROM cadelora.sandboxes WHERE org_id=$1::uuid AND deleted_at IS NULL`, orgID).Scan(&n)
	return n, err
}

// AcquireOrgSandboxLock serializes sandbox creation per workspace across API instances.
func (s *Store) AcquireOrgSandboxLock(ctx context.Context, orgID string) (func(), error) {
	conn, err := s.Pool.Acquire(ctx)
	if err != nil {
		return nil, err
	}
	key := "sandbox-create:" + orgID
	if _, err := conn.Exec(ctx, `SELECT pg_advisory_lock(hashtext($1)::bigint)`, key); err != nil {
		conn.Release()
		return nil, err
	}
	return func() {
		unlockCtx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()
		if _, err := conn.Exec(unlockCtx, `SELECT pg_advisory_unlock(hashtext($1)::bigint)`, key); err != nil {
			// Dropping the connection ends the session and releases the advisory lock.
			if c := conn.Hijack(); c != nil {
				_ = c.Close(context.Background())
			}
			return
		}
		conn.Release()
	}, nil
}

func (s *Store) UpdateSandboxStatus(ctx context.Context, orgID, id, status, actorType, actor, auditAction string) (*Sandbox, error) {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback(ctx)
	row, err := scanSandbox(tx.QueryRow(ctx, `
		UPDATE cadelora.sandboxes
		SET status=$3, updated_at=now(),
		    last_active_at=CASE WHEN $3='running' THEN now() ELSE last_active_at END,
		    stopped_at=CASE
		      WHEN $3 IN ('stopped','exited','failed') THEN COALESCE(stopped_at, now())
		      WHEN $3='running' THEN NULL
		      ELSE stopped_at END
		WHERE sandbox_id=$1::uuid AND org_id=$2::uuid AND deleted_at IS NULL
		RETURNING `+sandboxCols, id, orgID, status))
	if err != nil {
		return nil, err
	}
	if auditAction != "" {
		if err := insertAuditTx(ctx, tx, orgID, actorType, actor, auditAction, "sandbox", id, map[string]any{"status": status}); err != nil {
			return nil, err
		}
	}
	if err := tx.Commit(ctx); err != nil {
		return nil, err
	}
	return row, nil
}

func (s *Store) DeleteSandbox(ctx context.Context, orgID, id, actorType, actor string) (*Sandbox, error) {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback(ctx)
	row, err := scanSandbox(tx.QueryRow(ctx, `
		UPDATE cadelora.sandboxes
		SET deleted_at=now(), stopped_at=COALESCE(stopped_at, now()), deleted_by=$3,
		    status='deleted', updated_at=now()
		WHERE sandbox_id=$1::uuid AND org_id=$2::uuid AND deleted_at IS NULL
		RETURNING `+sandboxCols, id, orgID, actor))
	if err != nil {
		return nil, err
	}
	if err := insertAuditTx(ctx, tx, orgID, actorType, actor, "sandbox.deleted", "sandbox", id, map[string]any{"name": row.Name}); err != nil {
		return nil, err
	}
	if err := tx.Commit(ctx); err != nil {
		return nil, err
	}
	return row, nil
}

// SyncSandboxUsage records the provider-reported cumulative usage delta for a
// sandbox so spend caps and exports include sandbox compute.
func (s *Store) SyncSandboxUsage(ctx context.Context, orgID, sandboxID string, totalVcpuSeconds, totalCostCents int64) (int64, int64, error) {
	if totalVcpuSeconds < 0 {
		totalVcpuSeconds = 0
	}
	if totalCostCents < 0 {
		totalCostCents = 0
	}
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return 0, 0, err
	}
	defer tx.Rollback(ctx)
	var meteredSeconds, meteredCents int64
	err = tx.QueryRow(ctx, `
		SELECT metered_vcpu_seconds, metered_cost_cents FROM cadelora.sandboxes
		WHERE sandbox_id=$1::uuid AND org_id=$2::uuid
		FOR UPDATE`, sandboxID, orgID).Scan(&meteredSeconds, &meteredCents)
	if errors.Is(err, pgx.ErrNoRows) {
		return 0, 0, ErrNotFound
	}
	if err != nil {
		return 0, 0, err
	}
	deltaSeconds := totalVcpuSeconds - meteredSeconds
	deltaCents := totalCostCents - meteredCents
	if deltaSeconds < 0 {
		deltaSeconds = 0
	}
	if deltaCents < 0 {
		deltaCents = 0
	}
	if deltaSeconds == 0 && deltaCents == 0 {
		return 0, 0, nil
	}
	if _, err := tx.Exec(ctx, `
		UPDATE cadelora.sandboxes
		SET metered_vcpu_seconds = metered_vcpu_seconds + $3,
		    metered_cost_cents = metered_cost_cents + $4
		WHERE sandbox_id=$1::uuid AND org_id=$2::uuid`, sandboxID, orgID, deltaSeconds, deltaCents); err != nil {
		return 0, 0, err
	}
	if _, err := tx.Exec(ctx, `
		INSERT INTO cadelora.usage_events (org_id, sandbox_id, metric_code, billed_reason, billable_seconds, cost_cents)
		VALUES ($1::uuid, $2::uuid, 'sandbox_vcpu_seconds', 'sandbox_compute', $3, $4)`, orgID, sandboxID, deltaSeconds, deltaCents); err != nil {
		return 0, 0, err
	}
	if _, err := tx.Exec(ctx, `
		INSERT INTO cadelora.usage_rollups (org_id, period_month, sandbox_seconds, sandbox_cost_cents, billed_cents)
		VALUES ($1::uuid, date_trunc('month', now())::date, $2, $3, $3)
		ON CONFLICT (org_id, period_month) DO UPDATE
		SET sandbox_seconds = cadelora.usage_rollups.sandbox_seconds + EXCLUDED.sandbox_seconds,
		    sandbox_cost_cents = cadelora.usage_rollups.sandbox_cost_cents + EXCLUDED.sandbox_cost_cents,
		    billed_cents = cadelora.usage_rollups.billed_cents + EXCLUDED.billed_cents,
		    updated_at = now()`, orgID, deltaSeconds, deltaCents); err != nil {
		return 0, 0, err
	}
	if err := tx.Commit(ctx); err != nil {
		return 0, 0, err
	}
	return deltaSeconds, deltaCents, nil
}
