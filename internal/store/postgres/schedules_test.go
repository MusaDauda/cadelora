package postgres

import (
	"context"
	"errors"
	"testing"
	"time"
)

func TestSchedulesCreateRunPause(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	orgID, queueID := seedOrgAndQueue(t, s)
	sc, err := s.CreateSchedule(ctx, orgID, queueID, "nightly", "echo", "* * * * *", "UTC", []byte(`{"x":1}`), "user", "user_1")
	if err != nil {
		t.Fatalf("create schedule: %v", err)
	}
	if sc.NextRunAt == nil || !sc.NextRunAt.After(time.Now().UTC()) {
		t.Fatalf("nextRunAt = %v", sc.NextRunAt)
	}
	if _, err := s.CreateSchedule(ctx, orgID, queueID, "bad", "echo", "not cron", "UTC", nil, "user", "user_1"); err == nil {
		t.Fatal("invalid cron accepted")
	}
	if _, err := s.CreateSchedule(ctx, orgID, queueID, "bad-tz", "echo", "* * * * *", "Mars/Olympus", nil, "user", "user_1"); err == nil {
		t.Fatal("invalid timezone accepted")
	}

	if _, err := s.Pool.Exec(ctx, `UPDATE cadelora.schedules SET next_run_at = now() - interval '1 minute' WHERE schedule_id=$1::uuid`, sc.ID); err != nil {
		t.Fatal(err)
	}
	fired, err := s.RunDueSchedules(ctx, time.Now().UTC(), 100)
	if err != nil {
		t.Fatalf("run due: %v", err)
	}
	if fired != 1 {
		t.Fatalf("fired = %d, want 1", fired)
	}
	jobs, err := s.ListJobs(ctx, orgID, 10)
	if err != nil || len(jobs) != 1 || jobs[0].Task != "echo" || jobs[0].Status != "ready" {
		t.Fatalf("jobs = %+v err=%v", jobs, err)
	}
	fired, err = s.RunDueSchedules(ctx, time.Now().UTC(), 100)
	if err != nil || fired != 0 {
		t.Fatalf("second run fired = %d err=%v", fired, err)
	}

	if _, err := s.SetScheduleEnabled(ctx, orgID, sc.ID, false, "user", "user_1"); err != nil {
		t.Fatal(err)
	}
	if _, err := s.Pool.Exec(ctx, `UPDATE cadelora.schedules SET next_run_at = now() - interval '1 minute' WHERE schedule_id=$1::uuid`, sc.ID); err != nil {
		t.Fatal(err)
	}
	fired, err = s.RunDueSchedules(ctx, time.Now().UTC(), 100)
	if err != nil || fired != 0 {
		t.Fatalf("paused schedule fired = %d err=%v", fired, err)
	}
	enabled, err := s.SetScheduleEnabled(ctx, orgID, sc.ID, true, "user", "user_1")
	if err != nil || !enabled.Enabled || enabled.NextRunAt == nil || !enabled.NextRunAt.After(time.Now().UTC()) {
		t.Fatalf("enabled = %+v err=%v", enabled, err)
	}
	otherOrg, _ := seedOrgAndQueue(t, s)
	if _, err := s.SetScheduleEnabled(ctx, otherOrg, sc.ID, false, "user", "user_1"); !errors.Is(err, ErrNotFound) {
		t.Fatalf("cross-org schedule err = %v", err)
	}
}
