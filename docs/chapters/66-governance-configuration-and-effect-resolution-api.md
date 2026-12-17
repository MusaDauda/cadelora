# Governance, Configuration, Effect Resolution and Operator API

Cadelora's governance API enforces strict separation between platform administrators, organization owners, operators, and isolated worker processes. Every governance change increments `authority_version` or `policy_version` atomically inside PostgreSQL so revoked permissions take effect immediately rather than waiting for cached token expiry.

## 1. Governance & Administration Surface (`AdministrationService` & REST)

| Governance Domain | HTTP Path (`/api/v1/...`) | gRPC Method (`AdministrationService`) | Required Authority |
|---|---|---|---|
| Tenant Hold / Release | `POST /tenants/{tid}/hold` | `SetTenantHold` | `admin` + recent UV (`<=10m`) |
| Queue Pause / Drain / Weight | `PATCH /tenants/{tid}/queues/{qid}` | `UpdateQueuePolicy` | `operator`+ |
| Handler Version Deprecate | `POST /handlers/{hid}/versions/{v}/deprecate` | `DeprecateHandlerVersion` | `admin` |
| Schema Registry Publish | `POST /schemas` | `PublishSchema` | `developer`+ |
| Worker Registration Intent | `POST /workers/bootstrap-intents` | `CreateWorkerBootstrapIntent` | `admin` + recent UV |
| Worker Grant Put / Revoke | `PUT /workers/{wid}/grants` | `SetWorkerGrants` | `admin` + recent UV |
| Member Role & Last-Admin Check | `POST /org/members/{uid}/role` | `SetMemberRole` | `owner` / `admin` + UV |
| Control Epoch Quarantine | `POST /admin/control-epoch/rotate` | `RotateControlEpoch` | `owner` + step-up MFA |
| Unknown Effect Resolution | `POST /tenants/{tid}/jobs/{jid}/effect-resolve` | `ResolveUnknownEffect` | `operator` + typed reason |

## 2. Explicit Unknown-Effect Resolution Protocol

When a worker crashes mid-handler and `cadelora-scheduler` classifies `cadelora.jobs.effect_status = 'unknown'`, Cadelora refuses automatic blind replay under `non_idempotent_block_unknown` handlers. An operator inspects external downstream receipts (e.g., Stripe payment ledger or `:19094` effect sink audit) and calls `ResolveUnknownEffect`:

```json
{
  "expected_job_version": "4",
  "resolution": "confirm_effect_applied",
  "external_receipt_ref": "sink_tx_01933a189911",
  "reason": "Verified downstream invoice payment tx recorded under fencing_token 104."
}
```

- If `resolution == "confirm_effect_applied"`, the job transitions to `succeeded` (`effect_status = 'confirmed'`) without spawning another worker attempt.
- If `resolution == "confirm_effect_absent_redrive"`, `effect_status` resets to `'none'`, `job` transitions `dead_lettered -> queued`, and a fresh attempt increments `fencing_token`.
- All resolutions write an immutable `cadelora.audit_events` entry and reject `len(reason) < 12`.

## 3. Handler Capability Compatibility and Narrowed Grants

A shared worker pool never receives implicit wildcard access across tenants or handlers:
1. Worker registration (`cadelora.workers`) declares `supported_handlers` (e.g. `[{"handler_name":"invoice.render","min_version":1,"max_version":3}]`).
2. `cadelora.worker_grants` explicitly binds `(worker_id, tenant_id, queue_id, handler_id, min_handler_version, max_handler_version)`.
3. During `ClaimWork`, PostgreSQL intersects **all three** constraints: `(grant active) AND (job.handler_version BETWEEN grant.min AND grant.max) AND (worker capability matches)`. Removing a grant stops all new claims for that tenant/queue immediately on the next claim transaction.

## 4. Credential Delivery and Zero-Exposure Rules

1. **Bootstrap & API Key Secrets:** Raw `tbk_live_...` and `tbw_boot_...` secrets exist in memory only during the creation HTTP response (`201 Created`) and are never logged (`slog` scrubber), never stored in `cadelora.audit_events`, and never recoverable from `token_sha256`.
2. **SSO Configuration Guard:** Enabling OIDC/SAML (`cadelora.sso_connections`) requires verified DNS domain ownership (`verified_domains`) and `Team` or `Enterprise` entitlement (`entitlement_quotas.sso_enabled = true`), preventing cross-tenant domain hijacking.
3. **Go Governance Authorization Check:**

```go
package auth

import (
	"errors"
	"time"
)

var (
	ErrStepUpRequired = errors.New("RECENT_USER_VERIFICATION_REQUIRED")
	ErrRoleRevoked    = errors.New("AUTHORITY_VERSION_STALE")
)

type SessionContext struct {
	UserID           string
	OrgID            string
	Role             string
	AuthorityVersion int64
	LastUVVerifiedAt *time.Time
	IsBreakglass     bool
}

func RequireFreshStepUp(sc SessionContext, maxAge time.Duration) error {
	if sc.IsBreakglass {
		return errors.New("BREAKGLASS_CANNOT_PERFORM_STEPUP_MUTATIONS")
	}
	if sc.LastUVVerifiedAt == nil || time.Since(*sc.LastUVVerifiedAt) > maxAge {
		return ErrStepUpRequired
	}
	return nil
}
```

## 5. Production Governance & Unknown-Effect Resolution Service (`internal/application/governance.go`)
The Go application service below executes transactional unknown-effect resolution (`ResolveUnknownEffect`), atomic worker grant replacement (`SetWorkerGrants`), queue pause/weight updates (`UpdateQueuePolicy`), and serialized last-owner protection (`SetMemberRole`):
```go
package application

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"strings"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
)

var (
	ErrReasonTooShort          = errors.New("AUDIT_REASON_MIN_12_CHARS_REQUIRED")
	ErrJobNotUnknownEffect     = errors.New("JOB_NOT_IN_UNKNOWN_EFFECT_STATE")
	ErrStaleJobVersion         = errors.New("409_STALE_JOB_VERSION")
	ErrLastAdminRequired       = errors.New("409_LAST_ADMIN_REQUIRED")
	ErrInvalidEffectResolution = errors.New("INVALID_EFFECT_RESOLUTION_MODE")
)

type ResolveUnknownEffectCommand struct {
	OrgID              uuid.UUID `json:"org_id"`
	TenantID           uuid.UUID `json:"tenant_id"`
	JobID              uuid.UUID `json:"job_id"`
	ActorUserID        uuid.UUID `json:"actor_user_id"`
	ExpectedJobVersion int64     `json:"expected_job_version"`
	Resolution         string    `json:"resolution"` // "confirm_effect_applied" | "confirm_effect_absent_redrive"
	ExternalReceiptRef string    `json:"external_receipt_ref"`
	Reason             string    `json:"reason"`
}

type ResolveUnknownEffectResult struct {
	JobID            uuid.UUID `json:"job_id"`
	NewJobState      string    `json:"new_job_state"`
	NewEffectStatus  string    `json:"new_effect_status"`
	NewJobVersion    int64     `json:"new_job_version"`
	ResolvedAtUTC    time.Time `json:"resolved_at_utc"`
}

// ResolveUnknownEffectTx transitions a dead_lettered job whose effect_status = 'unknown'
// to either 'succeeded' (confirm_effect_applied) or 'queued' (confirm_effect_absent_redrive)
// inside a single RLS-scoped PostgreSQL transaction with an immutable audit event.
func ResolveUnknownEffectTx(
	ctx context.Context,
	tx pgx.Tx,
	cmd ResolveUnknownEffectCommand,
) (*ResolveUnknownEffectResult, error) {
	reason := strings.TrimSpace(cmd.Reason)
	if len(reason) < 12 {
		return nil, ErrReasonTooShort
	}
	if cmd.Resolution != "confirm_effect_applied" && cmd.Resolution != "confirm_effect_absent_redrive" {
		return nil, ErrInvalidEffectResolution
	}

	var currentState, currentEffectStatus string
	var currentVersion int64
	const lockJobQ = `
		SELECT state, effect_status, version
		FROM cadelora.jobs
		WHERE org_id = $1 AND tenant_id = $2 AND job_id = $3
		FOR UPDATE`
	err := tx.QueryRow(ctx, lockJobQ, cmd.OrgID, cmd.TenantID, cmd.JobID).Scan(
		&currentState,
		&currentEffectStatus,
		&currentVersion,
	)
	if err != nil {
		return nil, err
	}
	if currentVersion != cmd.ExpectedJobVersion {
		return nil, ErrStaleJobVersion
	}
	if currentEffectStatus != "unknown" || (currentState != "dead_lettered" && currentState != "running") {
		return nil, ErrJobNotUnknownEffect
	}

	var targetJobState, targetEffectStatus string
	if cmd.Resolution == "confirm_effect_applied" {
		targetJobState = "succeeded"
		targetEffectStatus = "confirmed"
	} else {
		targetJobState = "queued"
		targetEffectStatus = "none"
	}

	var newVersion int64
	var resolvedAt time.Time
	const updateJobQ = `
		UPDATE cadelora.jobs
		SET state = $4,
		    effect_status = $5,
		    version = version + 1,
		    updated_at = now()
		WHERE org_id = $1 AND tenant_id = $2 AND job_id = $3 AND version = $6
		RETURNING version, updated_at`
	err = tx.QueryRow(
		ctx,
		updateJobQ,
		cmd.OrgID,
		cmd.TenantID,
		cmd.JobID,
		targetJobState,
		targetEffectStatus,
		cmd.ExpectedJobVersion,
	).Scan(&newVersion, &resolvedAt)
	if err != nil {
		return nil, err
	}

	auditMeta, _ := json.Marshal(map[string]any{
		"tenant_id":            cmd.TenantID.String(),
		"job_id":               cmd.JobID.String(),
		"resolution":           cmd.Resolution,
		"external_receipt_ref": cmd.ExternalReceiptRef,
		"previous_version":     cmd.ExpectedJobVersion,
		"new_version":          newVersion,
	})
	const insertAuditQ = `
		INSERT INTO cadelora.audit_events (
			audit_id, org_id, actor_type, actor_id, action, target_type, target_id, reason, metadata_json, created_at
		) VALUES (
			$1, $2, 'user', $3, 'job.unknown_effect.resolved', 'job', $4, $5, $6, now()
		)`
	_, err = tx.Exec(
		ctx,
		insertAuditQ,
		uuid.New(),
		cmd.OrgID,
		cmd.ActorUserID.String(),
		cmd.JobID.String(),
		reason,
		auditMeta,
	)
	if err != nil {
		return nil, err
	}

	return &ResolveUnknownEffectResult{
		JobID:           cmd.JobID,
		NewJobState:     targetJobState,
		NewEffectStatus: targetEffectStatus,
		NewJobVersion:   newVersion,
		ResolvedAtUTC:   resolvedAt.UTC(),
	}, nil
}

type WorkerGrantSpec struct {
	TenantID          uuid.UUID `json:"tenant_id"`
	QueueID           uuid.UUID `json:"queue_id"`
	HandlerID         uuid.UUID `json:"handler_id"`
	MinHandlerVersion int32     `json:"min_handler_version"`
	MaxHandlerVersion int32     `json:"max_handler_version"`
}

// ReplaceWorkerGrantsTx atomically replaces all narrowed cadelora.worker_grants for a worker
// and bumps cadelora.workers.policy_version so in-flight claim transactions observe revocation immediately.
func ReplaceWorkerGrantsTx(
	ctx context.Context,
	tx pgx.Tx,
	orgID, workerID, actorUserID uuid.UUID,
	grants []WorkerGrantSpec,
	reason string,
) (int64, error) {
	if len(strings.TrimSpace(reason)) < 12 {
		return 0, ErrReasonTooShort
	}
	for _, g := range grants {
		if g.MinHandlerVersion <= 0 || g.MaxHandlerVersion < g.MinHandlerVersion {
			return 0, fmt.Errorf("invalid handler version bounds [%d..%d]", g.MinHandlerVersion, g.MaxHandlerVersion)
		}
	}

	var newPolicyVersion int64
	const lockWorkerQ = `
		UPDATE cadelora.workers
		SET policy_version = policy_version + 1,
		    updated_at = now()
		WHERE org_id = $1 AND worker_id = $2
		RETURNING policy_version`
	if err := tx.QueryRow(ctx, lockWorkerQ, orgID, workerID).Scan(&newPolicyVersion); err != nil {
		return 0, err
	}

	if _, err := tx.Exec(ctx, `DELETE FROM cadelora.worker_grants WHERE org_id = $1 AND worker_id = $2`, orgID, workerID); err != nil {
		return 0, err
	}

	const insertGrantQ = `
		INSERT INTO cadelora.worker_grants (
			grant_id, org_id, worker_id, tenant_id, queue_id, handler_id,
			min_handler_version, max_handler_version, granted_by, created_at
		) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, now())`
	for _, g := range grants {
		_, err := tx.Exec(
			ctx,
			insertGrantQ,
			uuid.New(),
			orgID,
			workerID,
			g.TenantID,
			g.QueueID,
			g.HandlerID,
			g.MinHandlerVersion,
			g.MaxHandlerVersion,
			actorUserID,
		)
		if err != nil {
			return 0, err
		}
	}

	return newPolicyVersion, nil
}

// SetMemberRoleWithLastOwnerGuardTx serializes role changes on cadelora.orgs FOR UPDATE
// so two concurrent requests cannot demote the final active owner/admin (D04-G04).
func SetMemberRoleWithLastOwnerGuardTx(
	ctx context.Context,
	tx pgx.Tx,
	orgID, targetUserID, actorUserID uuid.UUID,
	newRole, reason string,
) (int64, error) {
	if len(strings.TrimSpace(reason)) < 12 {
		return 0, ErrReasonTooShort
	}
	// Serialize all membership mutations for this org
	var orgSlug string
	if err := tx.QueryRow(ctx, `SELECT slug FROM cadelora.orgs WHERE org_id = $1 FOR UPDATE`, orgID).Scan(&orgSlug); err != nil {
		return 0, err
	}

	var currentRole string
	const getMemberQ = `
		SELECT role FROM cadelora.org_memberships
		WHERE org_id = $1 AND user_id = $2 AND status = 'active'
		FOR UPDATE`
	if err := tx.QueryRow(ctx, getMemberQ, orgID, targetUserID).Scan(&currentRole); err != nil {
		return 0, err
	}

	if currentRole == "owner" && newRole != "owner" {
		var remainingOwners int
		const countOwnersQ = `
			SELECT COUNT(*)
			FROM cadelora.org_memberships
			WHERE org_id = $1 AND role = 'owner' AND status = 'active' AND user_id <> $2`
		if err := tx.QueryRow(ctx, countOwnersQ, orgID, targetUserID).Scan(&remainingOwners); err != nil {
			return 0, err
		}
		if remainingOwners == 0 {
			return 0, ErrLastAdminRequired
		}
	}

	var newAuthorityVersion int64
	const updateMemberQ = `
		UPDATE cadelora.org_memberships
		SET role = $3,
		    authority_version = authority_version + 1,
		    updated_at = now()
		WHERE org_id = $1 AND user_id = $2
		RETURNING authority_version`
	if err := tx.QueryRow(ctx, updateMemberQ, orgID, targetUserID, newRole).Scan(&newAuthorityVersion); err != nil {
		return 0, err
	}
	return newAuthorityVersion, nil
}
```
