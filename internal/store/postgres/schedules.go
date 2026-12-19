package postgres

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"time"

	"github.com/MusaDauda/cadelora/internal/billing"
	"github.com/MusaDauda/cadelora/internal/scheduling"
	"github.com/MusaDauda/cadelora/internal/taskdef"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
)

type Schedule struct {
	ID        string          `json:"id"`
	OrgID     string          `json:"orgId"`
	QueueID   string          `json:"queueId"`
	Name      string          `json:"name"`
	Task      string          `json:"task"`
	Cron      string          `json:"cron"`
	Timezone  string          `json:"timezone"`
	Enabled   bool            `json:"enabled"`
	Payload   json.RawMessage `json:"payload"`
	NextRunAt *time.Time      `json:"nextRunAt,omitempty"`
	CreatedAt time.Time       `json:"createdAt"`
	UpdatedAt time.Time       `json:"updatedAt"`
}

const scheduleCols = `schedule_id::text, org_id::text, queue_id::text, name, task, cron, timezone, enabled, payload, next_run_at, created_at, updated_at`

func scanSchedule(row pgx.Row) (*Schedule, error) {
	var s Schedule
	err := row.Scan(&s.ID, &s.OrgID, &s.QueueID, &s.Name, &s.Task, &s.Cron, &s.Timezone, &s.Enabled,
		&s.Payload, &s.NextRunAt, &s.CreatedAt, &s.UpdatedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	return &s, nil
}

func (s *Store) CreateSchedule(ctx context.Context, orgID, queueID, name, task, cron, timezone string, payload []byte, actorType, actor string) (*Schedule, error) {
	if timezone == "" {
		timezone = "UTC"
	}
	if err := scheduling.Validate(cron, timezone); err != nil {
		return nil, err
	}
	if len(payload) == 0 || string(payload) == "null" {
		payload = []byte("{}")
	}
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback(ctx)
	var queueExists bool
	if err := tx.QueryRow(ctx, `SELECT EXISTS(SELECT 1 FROM cadelora.queues WHERE queue_id=$1::uuid AND org_id=$2::uuid)`, queueID, orgID).Scan(&queueExists); err != nil {
		return nil, err
	}
	if !queueExists {
		return nil, ErrNotFound
	}
	next, err := scheduling.NextRun(time.Now().UTC(), cron, timezone)
	if err != nil {
		return nil, err
	}
	created, err := scanSchedule(tx.QueryRow(ctx, `
		INSERT INTO cadelora.schedules (schedule_id, org_id, queue_id, name, task, cron, timezone, payload, next_run_at)
		VALUES ($1::uuid, $2::uuid, $3::uuid, $4, $5, $6, $7, $8::jsonb, $9)
		RETURNING `+scheduleCols,
		uuid.NewString(), orgID, queueID, name, task, cron, timezone, string(payload), next))
	if err != nil {
		return nil, err
	}
	if err := insertAuditTx(ctx, tx, orgID, actorType, actor, "schedule.created", "schedule", created.ID, map[string]any{"name": created.Name, "cron": created.Cron}); err != nil {
		return nil, err
	}
	if err := tx.Commit(ctx); err != nil {
		return nil, err
	}
	return created, nil
}

func (s *Store) ListSchedules(ctx context.Context, orgID string) ([]Schedule, error) {
	rows, err := s.Pool.Query(ctx, `SELECT `+scheduleCols+` FROM cadelora.schedules WHERE org_id=$1::uuid ORDER BY created_at DESC LIMIT 200`, orgID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []Schedule{}
	for rows.Next() {
		sc, err := scanSchedule(rows)
		if err != nil {
			return nil, err
		}
		out = append(out, *sc)
	}
	return out, rows.Err()
}

func (s *Store) SetScheduleEnabled(ctx context.Context, orgID, scheduleID string, enabled bool, actorType, actor string) (*Schedule, error) {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback(ctx)
	sc, err := scanSchedule(tx.QueryRow(ctx, `SELECT `+scheduleCols+` FROM cadelora.schedules WHERE schedule_id=$1::uuid AND org_id=$2::uuid FOR UPDATE`, scheduleID, orgID))
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	var next *time.Time
	if enabled {
		n, err := scheduling.NextRun(time.Now().UTC(), sc.Cron, sc.Timezone)
		if err != nil {
			return nil, err
		}
		next = &n
	}
	updated, err := scanSchedule(tx.QueryRow(ctx, `
		UPDATE cadelora.schedules
		SET enabled=$3, next_run_at=CASE WHEN $3 THEN $4 ELSE next_run_at END, updated_at=now()
		WHERE schedule_id=$1::uuid AND org_id=$2::uuid
		RETURNING `+scheduleCols, scheduleID, orgID, enabled, next))
	if err != nil {
		return nil, err
	}
	auditAction := "schedule.resumed"
	if !enabled {
		auditAction = "schedule.paused"
	}
	if err := insertAuditTx(ctx, tx, orgID, actorType, actor, auditAction, "schedule", scheduleID, map[string]any{"name": updated.Name}); err != nil {
		return nil, err
	}
	if err := tx.Commit(ctx); err != nil {
		return nil, err
	}
	return updated, nil
}

// RunDueSchedules admits one job per due schedule and advances next_run_at.
// Each schedule is locked independently with SKIP LOCKED so multiple scheduler
// instances can run without duplicate firings.
func (s *Store) RunDueSchedules(ctx context.Context, now time.Time, limit int) (int, error) {
	if limit <= 0 || limit > 200 {
		limit = 100
	}
	rows, err := s.Pool.Query(ctx, `
		SELECT schedule_id::text FROM cadelora.schedules
		WHERE enabled AND next_run_at IS NOT NULL AND next_run_at <= $1
		ORDER BY next_run_at LIMIT $2`, now, limit)
	if err != nil {
		return 0, err
	}
	var ids []string
	for rows.Next() {
		var id string
		if err := rows.Scan(&id); err != nil {
			rows.Close()
			return 0, err
		}
		ids = append(ids, id)
	}
	if err := rows.Err(); err != nil {
		rows.Close()
		return 0, err
	}
	rows.Close()

	fired := 0
	var firstErr error
	for _, id := range ids {
		ok, err := s.runSchedule(ctx, id, now)
		if err != nil {
			if firstErr == nil {
				firstErr = fmt.Errorf("schedule %s: %w", id, err)
			}
			continue
		}
		if ok {
			fired++
		}
	}
	return fired, firstErr
}

func (s *Store) runSchedule(ctx context.Context, scheduleID string, now time.Time) (bool, error) {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return false, err
	}
	defer tx.Rollback(ctx)

	sc, err := scanSchedule(tx.QueryRow(ctx, `
		SELECT `+scheduleCols+` FROM cadelora.schedules
		WHERE schedule_id=$1::uuid AND enabled AND next_run_at IS NOT NULL AND next_run_at <= $2
		FOR UPDATE SKIP LOCKED`, scheduleID, now))
	if errors.Is(err, pgx.ErrNoRows) {
		return false, nil
	}
	if err != nil {
		return false, err
	}
	next, err := scheduling.NextRun(now, sc.Cron, sc.Timezone)
	if err != nil {
		return false, err
	}
	scheduledFor := now
	if sc.NextRunAt != nil {
		scheduledFor = *sc.NextRunAt
	}
	idempotencyKey := fmt.Sprintf("sched:%s:%d", sc.ID, scheduledFor.UTC().Unix())

	taskKind, taskConfig, err := taskSnapshotTx(ctx, tx, sc.OrgID, sc.Task)
	if err != nil {
		return false, err
	}
	if !taskdef.IsBuiltin(sc.Task) && taskKind == "" {
		// The custom task was deleted or disabled; skip this occurrence without failing the scheduler.
		if _, err := tx.Exec(ctx, `UPDATE cadelora.schedules SET next_run_at=$2, updated_at=now() WHERE schedule_id=$1::uuid`, sc.ID, next); err != nil {
			return false, err
		}
		if err := tx.Commit(ctx); err != nil {
			return false, err
		}
		return false, nil
	}
	fired := false
	if err := s.Budget.CheckAdmissionTx(ctx, tx, sc.OrgID); err != nil {
		if !errors.Is(err, billing.ErrLimitReached) && !errors.Is(err, billing.ErrBlocked) && !errors.Is(err, billing.ErrNoEntitlement) {
			return false, err
		}
	} else {
		var queueMaxAttempts int
		if err := tx.QueryRow(ctx, `SELECT max_attempts FROM cadelora.queues WHERE queue_id=$1::uuid AND org_id=$2::uuid`, sc.QueueID, sc.OrgID).Scan(&queueMaxAttempts); err != nil {
			return false, err
		}
		var jobID string
		err := tx.QueryRow(ctx, `
			INSERT INTO cadelora.jobs (job_id, org_id, queue_id, task, payload, status, idempotency_key, task_kind, task_config, max_attempts)
			VALUES ($1::uuid, $2::uuid, $3::uuid, $4, $5::jsonb, 'ready', $6, $7, $8::jsonb, $9)
			ON CONFLICT (org_id, idempotency_key) DO NOTHING
			RETURNING job_id::text`,
			uuid.NewString(), sc.OrgID, sc.QueueID, sc.Task, string(sc.Payload), idempotencyKey, taskKind, string(taskConfig), queueMaxAttempts).Scan(&jobID)
		if errors.Is(err, pgx.ErrNoRows) {
			// Already admitted for this occurrence; just advance.
		} else if err != nil {
			return false, err
		} else {
			fired = true
			if err := insertEvent(ctx, tx, sc.OrgID, jobID, "", "schedule.fired", map[string]any{
				"scheduleId": sc.ID, "scheduledFor": scheduledFor.UTC(),
			}); err != nil {
				return false, err
			}
		}
	}
	if _, err := tx.Exec(ctx, `UPDATE cadelora.schedules SET next_run_at=$2, updated_at=now() WHERE schedule_id=$1::uuid`, sc.ID, next); err != nil {
		return false, err
	}
	if err := tx.Commit(ctx); err != nil {
		return false, err
	}
	return fired, nil
}

func (s *Store) GetSchedule(ctx context.Context, orgID, scheduleID string) (*Schedule, error) {
	return scanSchedule(s.Pool.QueryRow(ctx, `SELECT `+scheduleCols+` FROM cadelora.schedules WHERE schedule_id=$1::uuid AND org_id=$2::uuid`, scheduleID, orgID))
}

func (s *Store) UpdateSchedule(ctx context.Context, orgID, scheduleID, name, task, cron, timezone string, payload []byte, actorType, actor string) (*Schedule, error) {
	if timezone == "" {
		timezone = "UTC"
	}
	if err := scheduling.Validate(cron, timezone); err != nil {
		return nil, err
	}
	if len(payload) == 0 || string(payload) == "null" {
		payload = []byte("{}")
	}
	next, err := scheduling.NextRun(time.Now().UTC(), cron, timezone)
	if err != nil {
		return nil, err
	}
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback(ctx)
	updated, err := scanSchedule(tx.QueryRow(ctx, `
		UPDATE cadelora.schedules
		SET name=$3, task=$4, cron=$5, timezone=$6, payload=$7::jsonb, next_run_at=$8, updated_at=now()
		WHERE schedule_id=$1::uuid AND org_id=$2::uuid
		RETURNING `+scheduleCols, scheduleID, orgID, name, task, cron, timezone, string(payload), next))
	if err != nil {
		return nil, err
	}
	if err := insertAuditTx(ctx, tx, orgID, actorType, actor, "schedule.updated", "schedule", scheduleID, map[string]any{"name": updated.Name, "cron": updated.Cron}); err != nil {
		return nil, err
	}
	if err := tx.Commit(ctx); err != nil {
		return nil, err
	}
	return updated, nil
}

func (s *Store) DeleteSchedule(ctx context.Context, orgID, scheduleID, actorType, actor string) error {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)
	var name string
	err = tx.QueryRow(ctx, `DELETE FROM cadelora.schedules WHERE schedule_id=$1::uuid AND org_id=$2::uuid RETURNING name`, scheduleID, orgID).Scan(&name)
	if errors.Is(err, pgx.ErrNoRows) {
		return ErrNotFound
	}
	if err != nil {
		return err
	}
	if err := insertAuditTx(ctx, tx, orgID, actorType, actor, "schedule.deleted", "schedule", scheduleID, map[string]any{"name": name}); err != nil {
		return err
	}
	return tx.Commit(ctx)
}

func (s *Store) RunScheduleNow(ctx context.Context, orgID, scheduleID, actorType, actor string) (*Job, error) {
	sc, err := s.GetSchedule(ctx, orgID, scheduleID)
	if err != nil {
		return nil, err
	}
	job, err := s.AdmitJob(ctx, orgID, sc.QueueID, sc.Task, sc.Payload, "schedule-now:"+uuid.NewString())
	if err != nil {
		return nil, err
	}
	_ = s.RecordAudit(ctx, orgID, actorType, actor, "schedule.ran_now", "schedule", scheduleID, map[string]any{"runId": job.ID})
	return job, nil
}
