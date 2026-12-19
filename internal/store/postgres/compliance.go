package postgres

import (
	"context"
	"errors"
	"time"
)

type WorkspaceExport struct {
	ExportedAt  time.Time      `json:"exportedAt"`
	Workspace   map[string]any `json:"workspace"`
	Queues      []QueueSummary `json:"queues"`
	Members     []Member       `json:"members"`
	Jobs        []Job          `json:"jobs"`
	Attempts    []Attempt      `json:"attempts"`
	Actions     []Action       `json:"actions"`
	Schedules   []Schedule     `json:"schedules"`
	Batches     []Batch        `json:"batches"`
	Artifacts   []Artifact     `json:"artifacts"`
	Usage       *UsageSummary  `json:"usage,omitempty"`
	UsageEvents []UsageEvent   `json:"usageEvents"`
	Audit       []AuditEntry   `json:"audit"`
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
	if out.Jobs, err = s.ListJobs(ctx, orgID, 5000); err != nil {
		return nil, err
	}
	rows, err := s.Pool.Query(ctx, `
		SELECT a.attempt_id::text, a.job_id::text, a.attempt_no, a.status, COALESCE(a.worker_id,''),
		       a.fencing_token, a.control_epoch, COALESCE(a.error_class,''), COALESCE(a.error_message,''),
		       a.started_at, a.finished_at, a.lease_expires_at, a.created_at
		FROM cadelora.attempts a JOIN cadelora.jobs j ON j.job_id = a.job_id
		WHERE j.org_id = $1::uuid ORDER BY a.created_at LIMIT 20000`, orgID)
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
	if out.Actions, err = s.ListActions(ctx, orgID); err != nil {
		return nil, err
	}
	if out.Schedules, err = s.ListSchedules(ctx, orgID); err != nil {
		return nil, err
	}
	if out.Batches, err = s.ListBatches(ctx, orgID); err != nil {
		return nil, err
	}
	if out.Artifacts, err = s.ListArtifacts(ctx, orgID, 200); err != nil {
		return nil, err
	}
	if out.Usage, err = s.GetUsageSummary(ctx, orgID); err != nil && !errors.Is(err, ErrNotFound) {
		return nil, err
	}
	if out.UsageEvents, err = s.ListUsageEvents(ctx, orgID, 1000); err != nil {
		return nil, err
	}
	if out.Audit, err = s.ListAudit(ctx, orgID, "", "", 1000); err != nil {
		return nil, err
	}
	return out, nil
}

// EraseWorkspace removes a workspace and all tenant data through cascading deletes.
func (s *Store) EraseWorkspace(ctx context.Context, orgID string) (map[string]int64, error) {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback(ctx)
	tables := []string{"jobs", "attempts", "actions", "schedules", "batches", "artifacts", "queues", "org_members", "api_keys", "sandboxes", "share_links"}
	counts := map[string]int64{}
	for _, table := range tables {
		var n int64
		var query string
		if table == "attempts" {
			query = `SELECT count(*) FROM cadelora.attempts a JOIN cadelora.jobs j ON j.job_id = a.job_id WHERE j.org_id = $1::uuid`
		} else if table == "actions" {
			query = `SELECT count(*) FROM cadelora.actions WHERE org_id = $1::uuid`
		} else {
			query = `SELECT count(*) FROM cadelora.` + table + ` WHERE org_id = $1::uuid`
		}
		if err := tx.QueryRow(ctx, query, orgID).Scan(&n); err != nil {
			return nil, err
		}
		counts[table] = n
	}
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
