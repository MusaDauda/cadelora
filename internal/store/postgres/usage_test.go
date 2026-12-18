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
