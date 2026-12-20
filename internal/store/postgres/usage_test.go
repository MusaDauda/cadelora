package postgres

import (
	"context"
	"testing"
	"time"
)

func TestUsageSummaryAndEvents(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	orgID, queueID := seedOrgAndQueue(t, s)
	summary, err := s.GetUsageSummary(ctx, orgID)
	if err != nil {
		t.Fatal(err)
	}
	if summary.Plan != "pro" || summary.State != "active" || summary.UsedSeconds != 0 || summary.ActiveReservations != 0 {
		t.Fatalf("initial summary = %+v", summary)
	}
	if _, err := s.AdmitJob(ctx, orgID, queueID, "echo", nil, "usage-1"); err != nil {
		t.Fatal(err)
	}
	a, err := s.ClaimWork(ctx, queueID, "worker-a", 30*time.Second)
	if err != nil {
		t.Fatal(err)
	}
	summary, _ = s.GetUsageSummary(ctx, orgID)
	if summary.ActiveReservations != 1 {
		t.Fatalf("active reservations = %d, want 1", summary.ActiveReservations)
	}
	if err := s.StartAttempt(ctx, a.AttemptID, a.FencingToken); err != nil {
		t.Fatal(err)
	}
	if _, err := s.CompleteAttempt(ctx, a.AttemptID, a.FencingToken, true, "", ""); err != nil {
		t.Fatal(err)
	}
	summary, err = s.GetUsageSummary(ctx, orgID)
	if err != nil {
		t.Fatal(err)
	}
	if summary.UsedSeconds < 1 || summary.ActiveReservations != 0 || summary.RemainingSeconds != summary.IncludedSeconds-summary.UsedSeconds {
		t.Fatalf("summary after run = %+v", summary)
	}
	events, err := s.ListUsageEvents(ctx, orgID, 10)
	if err != nil || len(events) != 1 || events[0].Seconds < 1 || events[0].JobID != a.JobID {
		t.Fatalf("events = %+v err=%v", events, err)
	}
}

func TestListMembers(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	orgID, _ := seedOrgAndQueue(t, s)
	if _, err := s.Pool.Exec(ctx, `INSERT INTO cadelora.users (user_id,email,name) VALUES ('user_1','a@example.com','A'), ('user_2','b@example.com','B')`); err != nil {
		t.Fatal(err)
	}
	if _, err := s.Pool.Exec(ctx, `INSERT INTO cadelora.org_members (org_id,user_id,role) VALUES ($1::uuid,'user_1','owner'),($1::uuid,'user_2','viewer')`, orgID); err != nil {
		t.Fatal(err)
	}
	members, err := s.ListMembers(ctx, orgID)
	if err != nil {
		t.Fatal(err)
	}
	if len(members) != 2 || members[0].Role != "owner" || members[1].Role != "viewer" {
		t.Fatalf("members = %+v", members)
	}
}

func TestDailyWorkerUsage(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	org, _ := seedOrgAndQueue(t, s)
	other, _ := seedOrgAndQueue(t, s)
	var today time.Time
	if err := s.Pool.QueryRow(ctx, "SELECT (now() AT TIME ZONE 'UTC')::date").Scan(&today); err != nil {
		t.Fatal(err)
	}
	start := today.AddDate(0, 0, -13)
	_, err := s.Pool.Exec(ctx, `
  INSERT INTO cadelora.usage_events (org_id, billed_reason, metric_code, billable_seconds, created_at)
  SELECT $1::uuid, 'completed', 'worker_seconds', 2, now() FROM generate_series(1,51)
  UNION ALL VALUES
    ($1::uuid, 'completed', 'worker_seconds', 7, $3::timestamptz),
    ($1::uuid, 'completed', 'worker_seconds', 9, $3::timestamptz - interval '1 second'),
    ($1::uuid, 'sandbox', 'sandbox_seconds', 11, now()),
    ($2::uuid, 'completed', 'worker_seconds', 13, now())`, org, other, start)
	if err != nil {
		t.Fatal(err)
	}
	days, err := s.DailyWorkerUsage(ctx, org)
	if err != nil || len(days) != 14 {
		t.Fatalf("days=%+v err=%v", days, err)
	}
	for i, day := range days {
		want := WorkerUsageDay{Date: start.AddDate(0, 0, i).Format(time.DateOnly)}
		if i == 0 {
			want.Seconds = 7
		}
		if i == 13 {
			want.Seconds = 102
		}
		if day != want {
			t.Errorf("day %d = %+v, want %+v", i, day, want)
		}
	}
}
