package postgres

import (
	"context"
	"errors"
	"time"
)

type OAuthGrantExport struct {
	ClientID   string    `json:"clientId"`
	ClientName string    `json:"clientName"`
	UserID     string    `json:"userId"`
	Scopes     []string  `json:"scopes"`
	CreatedAt  time.Time `json:"createdAt"`
}

type WorkspaceExport struct {
	ExportedAt             time.Time              `json:"exportedAt"`
	Workspace              map[string]any         `json:"workspace"`
	Queues                 []QueueSummary         `json:"queues"`
	Members                []Member               `json:"members"`
	Jobs                   []Job                  `json:"jobs"`
	Attempts               []Attempt              `json:"attempts"`
	Actions                []Action               `json:"actions"`
	Events                 []Event                `json:"events"`
	Logs                   []LogLine              `json:"logs"`
	Schedules              []Schedule             `json:"schedules"`
	Batches                []Batch                `json:"batches"`
	Artifacts              []Artifact             `json:"artifacts"`
	Sandboxes              []Sandbox              `json:"sandboxes"`
	ShareLinks             []ShareLink            `json:"shareLinks"`
	NotificationEndpoints  []NotificationEndpoint `json:"notificationEndpoints"`
	NotificationDeliveries []NotificationDelivery `json:"notificationDeliveries"`
	OAuthGrants            []OAuthGrantExport     `json:"oauthGrants"`
	APIKeys                []APIKey               `json:"apiKeys"`
	UsageRollups           []map[string]any       `json:"usageRollups"`
	Usage                  *UsageSummary          `json:"usage,omitempty"`
	UsageEvents            []UsageEvent           `json:"usageEvents"`
	Audit                  []AuditEntry           `json:"audit"`
}

func (s *Store) ExportWorkspace(ctx context.Context, orgID string) (*WorkspaceExport, error) {
	name, err := s.GetOrgName(ctx, orgID)
	if err != nil {
		return nil, err
	}
	out := &WorkspaceExport{
		ExportedAt: time.Now().UTC(),
		Workspace:  map[string]any{"id": orgID, "name": name},
	}
	if out.Queues, err = s.ListQueues(ctx, orgID); err != nil {
		return nil, err
	}
	if out.Members, err = s.ListMembers(ctx, orgID); err != nil {
		return nil, err
	}
	if out.Schedules, err = s.ListSchedules(ctx, orgID); err != nil {
		return nil, err
	}
	if out.Batches, err = s.ListBatches(ctx, orgID); err != nil {
		return nil, err
	}
	if out.Usage, err = s.GetUsageSummary(ctx, orgID); err != nil && !errors.Is(err, ErrNotFound) {
		return nil, err
	}

	rows, err := s.Pool.Query(ctx, `
		SELECT job_id::text, org_id::text, queue_id::text, task, payload, status,
		       attempt_count, max_attempts, COALESCE(idempotency_key,''), created_at, updated_at
		FROM cadelora.jobs WHERE org_id=$1::uuid ORDER BY created_at`, orgID)
	if err != nil {
		return nil, err
	}
	out.Jobs = []Job{}
	for rows.Next() {
		var j Job
		if err := rows.Scan(&j.ID, &j.OrgID, &j.QueueID, &j.Task, &j.Payload, &j.Status, &j.AttemptCount, &j.MaxAttempts, &j.IdempotencyKey, &j.CreatedAt, &j.UpdatedAt); err != nil {
			rows.Close()
			return nil, err
		}
		out.Jobs = append(out.Jobs, j)
	}
	if err := rows.Err(); err != nil {
		rows.Close()
		return nil, err
	}
	rows.Close()

	rows, err = s.Pool.Query(ctx, `
		SELECT a.attempt_id::text, a.job_id::text, a.attempt_no, a.status, COALESCE(a.worker_id,''),
		       a.fencing_token, a.control_epoch, COALESCE(a.error_class,''), COALESCE(a.error_message,''),
		       a.started_at, a.finished_at, a.lease_expires_at, a.created_at
		FROM cadelora.attempts a JOIN cadelora.jobs j ON j.job_id = a.job_id
		WHERE j.org_id = $1::uuid ORDER BY a.created_at`, orgID)
	if err != nil {
		return nil, err
	}
	out.Attempts = []Attempt{}
	for rows.Next() {
		var a Attempt
		if err := rows.Scan(&a.ID, &a.JobID, &a.AttemptNo, &a.Status, &a.WorkerID, &a.FencingToken, &a.ControlEpoch,
			&a.ErrorClass, &a.ErrorMessage, &a.StartedAt, &a.FinishedAt, &a.LeaseExpiresAt, &a.CreatedAt); err != nil {
			rows.Close()
			return nil, err
		}
		out.Attempts = append(out.Attempts, a)
	}
	if err := rows.Err(); err != nil {
		rows.Close()
		return nil, err
	}
	rows.Close()

	rows, err = s.Pool.Query(ctx, `
		SELECT action_id::text, job_id::text, COALESCE(attempt_id::text,''), action_key, kind,
		       COALESCE(summary,''), status, evidence, COALESCE(resolved_by,''), resolved_at, created_at
		FROM cadelora.actions WHERE org_id=$1::uuid ORDER BY created_at`, orgID)
	if err != nil {
		return nil, err
	}
	out.Actions = []Action{}
	for rows.Next() {
		var a Action
		if err := rows.Scan(&a.ID, &a.JobID, &a.AttemptID, &a.ActionKey, &a.Kind, &a.Summary, &a.Status, &a.Evidence, &a.ResolvedBy, &a.ResolvedAt, &a.CreatedAt); err != nil {
			rows.Close()
			return nil, err
		}
		out.Actions = append(out.Actions, a)
	}
	if err := rows.Err(); err != nil {
		rows.Close()
		return nil, err
	}
	rows.Close()

	rows, err = s.Pool.Query(ctx, `
		SELECT e.event_id, e.type, COALESCE(e.attempt_id::text,''), e.data, e.created_at
		FROM cadelora.events e JOIN cadelora.jobs j ON j.job_id = e.job_id
		WHERE j.org_id=$1::uuid ORDER BY e.created_at, e.event_id`, orgID)
	if err != nil {
		return nil, err
	}
	out.Events = []Event{}
	for rows.Next() {
		var e Event
		if err := rows.Scan(&e.ID, &e.Type, &e.AttemptID, &e.Data, &e.CreatedAt); err != nil {
			rows.Close()
			return nil, err
		}
		out.Events = append(out.Events, e)
	}
	if err := rows.Err(); err != nil {
		rows.Close()
		return nil, err
	}
	rows.Close()

	rows, err = s.Pool.Query(ctx, `
		SELECT l.level, l.line, COALESCE(l.attempt_id::text,''), l.created_at
		FROM cadelora.attempt_logs l JOIN cadelora.jobs j ON j.job_id = l.job_id
		WHERE j.org_id=$1::uuid ORDER BY l.created_at, l.log_id`, orgID)
	if err != nil {
		return nil, err
	}
	out.Logs = []LogLine{}
	for rows.Next() {
		var l LogLine
		if err := rows.Scan(&l.Level, &l.Line, &l.AttemptID, &l.CreatedAt); err != nil {
			rows.Close()
			return nil, err
		}
		out.Logs = append(out.Logs, l)
	}
	if err := rows.Err(); err != nil {
		rows.Close()
		return nil, err
	}
	rows.Close()

	rows, err = s.Pool.Query(ctx, `SELECT `+artifactCols+` FROM cadelora.artifacts WHERE org_id=$1::uuid AND state <> 'deleted' ORDER BY created_at`, orgID)
	if err != nil {
		return nil, err
	}
	out.Artifacts = []Artifact{}
	for rows.Next() {
		a, err := scanArtifact(rows)
		if err != nil {
			rows.Close()
			return nil, err
		}
		out.Artifacts = append(out.Artifacts, *a)
	}
	if err := rows.Err(); err != nil {
		rows.Close()
		return nil, err
	}
	rows.Close()

	rows, err = s.Pool.Query(ctx, `SELECT `+sandboxCols+` FROM cadelora.sandboxes WHERE org_id=$1::uuid ORDER BY created_at`, orgID)
	if err != nil {
		return nil, err
	}
	out.Sandboxes = []Sandbox{}
	for rows.Next() {
		sb, err := scanSandbox(rows)
		if err != nil {
			rows.Close()
			return nil, err
		}
		out.Sandboxes = append(out.Sandboxes, *sb)
	}
	if err := rows.Err(); err != nil {
		rows.Close()
		return nil, err
	}
	rows.Close()

	rows, err = s.Pool.Query(ctx, `
		SELECT share_id::text, job_id::text, prefix, expires_at, revoked_at, created_by, created_at, last_accessed_at
		FROM cadelora.share_links WHERE org_id=$1::uuid ORDER BY created_at`, orgID)
	if err != nil {
		return nil, err
	}
	out.ShareLinks = []ShareLink{}
	for rows.Next() {
		var sl ShareLink
		if err := rows.Scan(&sl.ID, &sl.JobID, &sl.Prefix, &sl.ExpiresAt, &sl.RevokedAt, &sl.CreatedBy, &sl.CreatedAt, &sl.LastAccessedAt); err != nil {
			rows.Close()
			return nil, err
		}
		out.ShareLinks = append(out.ShareLinks, sl)
	}
	if err := rows.Err(); err != nil {
		rows.Close()
		return nil, err
	}
	rows.Close()

	if out.NotificationEndpoints, err = s.ListNotificationEndpoints(ctx, orgID); err != nil {
		return nil, err
	}
	rows, err = s.Pool.Query(ctx, `
		SELECT d.delivery_id::text, d.endpoint_id::text, e.name, e.kind, e.target,
		       d.event_type, d.status, d.attempts, d.next_attempt_at, COALESCE(d.last_error,''),
		       d.created_at, d.delivered_at
		FROM cadelora.notification_deliveries d
		JOIN cadelora.notification_endpoints e ON e.endpoint_id = d.endpoint_id
		WHERE d.org_id=$1::uuid ORDER BY d.created_at`, orgID)
	if err != nil {
		return nil, err
	}
	out.NotificationDeliveries = []NotificationDelivery{}
	for rows.Next() {
		var d NotificationDelivery
		if err := rows.Scan(&d.ID, &d.EndpointID, &d.EndpointName, &d.EndpointKind, &d.Target, &d.EventType, &d.Status, &d.Attempts, &d.NextAttemptAt, &d.LastError, &d.CreatedAt, &d.DeliveredAt); err != nil {
			rows.Close()
			return nil, err
		}
		out.NotificationDeliveries = append(out.NotificationDeliveries, d)
	}
	if err := rows.Err(); err != nil {
		rows.Close()
		return nil, err
	}
	rows.Close()

	rows, err = s.Pool.Query(ctx, `
		SELECT DISTINCT ON (t.client_id, t.user_id) t.client_id, c.name, t.user_id, t.scopes, t.created_at
		FROM cadelora.oauth_tokens t JOIN cadelora.oauth_clients c ON c.client_id = t.client_id
		WHERE t.org_id=$1::uuid
		ORDER BY t.client_id, t.user_id, t.created_at DESC`, orgID)
	if err != nil {
		return nil, err
	}
	out.OAuthGrants = []OAuthGrantExport{}
	for rows.Next() {
		var g OAuthGrantExport
		if err := rows.Scan(&g.ClientID, &g.ClientName, &g.UserID, &g.Scopes, &g.CreatedAt); err != nil {
			rows.Close()
			return nil, err
		}
		out.OAuthGrants = append(out.OAuthGrants, g)
	}
	if err := rows.Err(); err != nil {
		rows.Close()
		return nil, err
	}
	rows.Close()

	rows, err = s.Pool.Query(ctx, `
		SELECT api_key_id::text, name, prefix, created_by, scopes, expires_at, last_used_at, revoked_at, created_at
		FROM cadelora.api_keys WHERE org_id=$1::uuid ORDER BY created_at`, orgID)
	if err != nil {
		return nil, err
	}
	out.APIKeys = []APIKey{}
	for rows.Next() {
		var k APIKey
		if err := rows.Scan(&k.ID, &k.Name, &k.Prefix, &k.CreatedBy, &k.Scopes, &k.ExpiresAt, &k.LastUsedAt, &k.RevokedAt, &k.CreatedAt); err != nil {
			rows.Close()
			return nil, err
		}
		out.APIKeys = append(out.APIKeys, k)
	}
	if err := rows.Err(); err != nil {
		rows.Close()
		return nil, err
	}
	rows.Close()
	rows, err = s.Pool.Query(ctx, `
		SELECT period_month::text, used_worker_seconds, billed_cents, sandbox_seconds, sandbox_cost_cents
		FROM cadelora.usage_rollups WHERE org_id=$1::uuid ORDER BY period_month`, orgID)
	if err != nil {
		return nil, err
	}
	out.UsageRollups = []map[string]any{}
	for rows.Next() {
		var period string
		var used, billed, sbSeconds, sbCost int64
		if err := rows.Scan(&period, &used, &billed, &sbSeconds, &sbCost); err != nil {
			rows.Close()
			return nil, err
		}
		out.UsageRollups = append(out.UsageRollups, map[string]any{
			"periodMonth": period, "usedWorkerSeconds": used, "billedCents": billed,
			"sandboxSeconds": sbSeconds, "sandboxCostCents": sbCost,
		})
	}
	if err := rows.Err(); err != nil {
		rows.Close()
		return nil, err
	}
	rows.Close()
	rows, err = s.Pool.Query(ctx, `
		SELECT usage_event_id, COALESCE(job_id::text,''), COALESCE(attempt_id::text,''),
		       COALESCE(sandbox_id::text,''), metric_code, billed_reason, billable_seconds, cost_cents, created_at
		FROM cadelora.usage_events WHERE org_id=$1::uuid ORDER BY created_at`, orgID)
	if err != nil {
		return nil, err
	}
	out.UsageEvents = []UsageEvent{}
	for rows.Next() {
		var e UsageEvent
		if err := rows.Scan(&e.ID, &e.JobID, &e.AttemptID, &e.SandboxID, &e.MetricCode, &e.Reason, &e.Seconds, &e.CostCents, &e.CreatedAt); err != nil {
			rows.Close()
			return nil, err
		}
		out.UsageEvents = append(out.UsageEvents, e)
	}
	if err := rows.Err(); err != nil {
		rows.Close()
		return nil, err
	}
	rows.Close()

	rows, err = s.Pool.Query(ctx, `
		SELECT audit_id, actor_type, actor_id, action, COALESCE(target_type,''), COALESCE(target_id,''), metadata, created_at
		FROM cadelora.audit_log WHERE org_id=$1::uuid ORDER BY created_at`, orgID)
	if err != nil {
		return nil, err
	}
	out.Audit = []AuditEntry{}
	for rows.Next() {
		var a AuditEntry
		if err := rows.Scan(&a.ID, &a.ActorType, &a.ActorID, &a.Action, &a.TargetType, &a.TargetID, &a.Metadata, &a.CreatedAt); err != nil {
			rows.Close()
			return nil, err
		}
		out.Audit = append(out.Audit, a)
	}
	if err := rows.Err(); err != nil {
		rows.Close()
		return nil, err
	}
	rows.Close()
	return out, nil
}

// EraseWorkspace removes a workspace and all tenant data through cascading deletes.
func (s *Store) EraseWorkspace(ctx context.Context, orgID string) (map[string]int64, error) {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback(ctx)
	orgTables := []string{
		"actions", "ai_connections", "api_keys", "artifacts", "attempt_logs", "audit_log", "batches",
		"events", "jobs", "notification_deliveries", "notification_endpoints", "oauth_codes", "oauth_tokens",
		"org_billing", "org_entitlements", "org_identities", "org_members", "queues",
		"run_budget_reservations", "sandboxes", "schedules", "share_links", "usage_events", "usage_rollups",
	}
	counts := map[string]int64{}
	for _, table := range orgTables {
		var n int64
		if err := tx.QueryRow(ctx, `SELECT count(*) FROM cadelora.`+table+` WHERE org_id = $1::uuid`, orgID).Scan(&n); err != nil {
			return nil, err
		}
		counts[table] = n
	}
	var attempts int64
	if err := tx.QueryRow(ctx, `SELECT count(*) FROM cadelora.attempts a JOIN cadelora.jobs j ON j.job_id = a.job_id WHERE j.org_id=$1::uuid`, orgID).Scan(&attempts); err != nil {
		return nil, err
	}
	counts["attempts"] = attempts
	tag, err := tx.Exec(ctx, `DELETE FROM cadelora.orgs WHERE org_id = $1::uuid`, orgID)
	if err != nil {
		return nil, err
	}
	if tag.RowsAffected() == 0 {
		return nil, ErrNotFound
	}
	if err := tx.Commit(ctx); err != nil {
		return nil, err
	}
	return counts, nil
}
