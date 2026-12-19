package postgres

import (
	"context"
	"errors"
	"testing"
	"time"
)

func TestQueueUpdateAndAdmissionInheritance(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	orgID, queueID := seedOrgAndQueue(t, s)
	otherOrg, _ := seedOrgAndQueue(t, s)
	oldJob, err := s.AdmitJob(ctx, orgID, queueID, "echo", nil, "queue-before")
	if err != nil {
		t.Fatal(err)
	}
	if oldJob.MaxAttempts != 5 {
		t.Fatalf("default max attempts = %d, want 5", oldJob.MaxAttempts)
	}
	updated, err := s.UpdateQueue(ctx, orgID, queueID, "payments", 3, "user", "user_1")
	if err != nil {
		t.Fatalf("update queue: %v", err)
	}
	if updated.Name != "payments" || updated.MaxAttempts != 3 {
		t.Fatalf("updated queue = %+v", updated)
	}
	reloaded, err := s.GetJobForOrg(ctx, oldJob.ID, orgID)
	if err != nil || reloaded.MaxAttempts != 5 {
		t.Fatalf("existing job max attempts = %+v err=%v", reloaded, err)
	}
	job, err := s.AdmitJob(ctx, orgID, queueID, "echo", nil, "queue-after")
	if err != nil {
		t.Fatal(err)
	}
	if job.MaxAttempts != 3 {
		t.Fatalf("admitted max attempts = %d, want 3", job.MaxAttempts)
	}
	batch, err := s.CreateBatch(ctx, orgID, queueID, "batch", "echo", [][]byte{[]byte(`{}`), []byte(`{"i":2}`)}, "user", "user_1")
	if err != nil {
		t.Fatal(err)
	}
	batchJobs, err := s.ListBatchJobs(ctx, orgID, batch.ID, 10)
	if err != nil || len(batchJobs) != 2 {
		t.Fatalf("batch jobs = %+v err=%v", batchJobs, err)
	}
	for _, bj := range batchJobs {
		if bj.MaxAttempts != 3 {
			t.Fatalf("batch job max attempts = %d, want 3", bj.MaxAttempts)
		}
	}
	schedule, err := s.CreateSchedule(ctx, orgID, queueID, "hourly", "echo", "0 * * * *", "UTC", []byte(`{}`), "user", "user_1")
	if err != nil {
		t.Fatal(err)
	}
	nowJob, err := s.RunScheduleNow(ctx, orgID, schedule.ID, "user", "user_1")
	if err != nil || nowJob.MaxAttempts != 3 {
		t.Fatalf("schedule now job = %+v err=%v", nowJob, err)
	}
	dueSchedule, err := s.CreateSchedule(ctx, orgID, queueID, "due", "echo", "* * * * *", "UTC", []byte(`{}`), "user", "user_1")
	if err != nil {
		t.Fatal(err)
	}
	if _, err := s.Pool.Exec(ctx, `UPDATE cadelora.schedules SET next_run_at=now()-interval '1 minute' WHERE schedule_id=$1::uuid`, dueSchedule.ID); err != nil {
		t.Fatal(err)
	}
	fired, err := s.RunDueSchedules(ctx, time.Now().UTC().Add(time.Second), 10)
	if err != nil || fired != 1 {
		t.Fatalf("fired = %d err=%v, want 1", fired, err)
	}
	var dueMax int
	if err := s.Pool.QueryRow(ctx, `
		SELECT max_attempts FROM cadelora.jobs
		WHERE org_id=$1::uuid AND queue_id=$2::uuid AND idempotency_key LIKE 'sched:%'
		ORDER BY created_at DESC LIMIT 1`, orgID, queueID).Scan(&dueMax); err != nil {
		t.Fatal(err)
	}
	if dueMax != 3 {
		t.Fatalf("due schedule job max attempts = %d, want 3", dueMax)
	}

	if _, err := s.UpdateQueue(ctx, orgID, queueID, "", 5, "user", "user_1"); !errors.Is(err, ErrInvalidState) {
		t.Fatalf("empty name err = %v", err)
	}
	if _, err := s.UpdateQueue(ctx, orgID, queueID, "x", 0, "user", "user_1"); !errors.Is(err, ErrInvalidState) {
		t.Fatalf("zero attempts err = %v", err)
	}
	if _, err := s.UpdateQueue(ctx, orgID, queueID, "x", 51, "user", "user_1"); !errors.Is(err, ErrInvalidState) {
		t.Fatalf("too many attempts err = %v", err)
	}
	if _, err := s.UpdateQueue(ctx, otherOrg, queueID, "x", 5, "user", "user_2"); !errors.Is(err, ErrNotFound) {
		t.Fatalf("cross-org update err = %v", err)
	}
	if _, err := s.CreateQueue(ctx, orgID, "other", "user", "user_1"); err != nil {
		t.Fatal(err)
	}
	if _, err := s.UpdateQueue(ctx, orgID, queueID, "other", 5, "user", "user_1"); !errors.Is(err, ErrConflict) {
		t.Fatalf("duplicate name err = %v", err)
	}
	var auditRows int
	if err := s.Pool.QueryRow(ctx, `SELECT count(*) FROM cadelora.audit_log WHERE org_id=$1::uuid AND action='queue.updated' AND target_id=$2`, orgID, queueID).Scan(&auditRows); err != nil {
		t.Fatal(err)
	}
	if auditRows != 1 {
		t.Fatalf("queue.updated audit rows = %d, want 1", auditRows)
	}
}
