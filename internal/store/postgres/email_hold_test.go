package postgres

import (
	"context"
	"testing"
	"time"
)

func TestEmailUnknownHoldsRunAndReaperHoldsStartedEmail(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	orgID, queueID := seedOrgAndQueue(t, s)
	job, err := s.AdmitJob(ctx, orgID, queueID, "email.send", []byte(`{"to":"ops@example.com","subject":"x","text":"y"}`), "email-hold-1")
	if err != nil {
		t.Fatal(err)
	}
	a, err := s.ClaimWork(ctx, queueID, "w-email", 30*time.Second)
	if err != nil {
		t.Fatal(err)
	}
	if err := s.StartAttempt(ctx, a.AttemptID, a.FencingToken); err != nil {
		t.Fatal(err)
	}
	if _, err := s.CompleteAttempt(ctx, a.AttemptID, a.FencingToken, false, "email_unknown", "email delivery outcome is unknown"); err != nil {
		t.Fatal(err)
	}
	held, err := s.GetJobForOrg(ctx, job.ID, orgID)
	if err != nil || held.Status != "held" {
		t.Fatalf("held job = %+v err=%v", held, err)
	}
	actions, err := s.ListActionsForJob(ctx, job.ID)
	if err != nil || len(actions) != 1 || actions[0].Status != "pending" || actions[0].Kind != "unknown_external_action" {
		t.Fatalf("actions = %+v err=%v", actions, err)
	}

	job2, err := s.AdmitJob(ctx, orgID, queueID, "email.send", []byte(`{"to":"ops@example.com","subject":"x","text":"y"}`), "email-hold-2")
	if err != nil {
		t.Fatal(err)
	}
	a2, err := s.ClaimWork(ctx, queueID, "w-email-2", 30*time.Second)
	if err != nil {
		t.Fatal(err)
	}
	if err := s.StartAttempt(ctx, a2.AttemptID, a2.FencingToken); err != nil {
		t.Fatal(err)
	}
	if _, err := s.Pool.Exec(ctx, `UPDATE cadelora.attempts SET lease_expires_at=now()-interval '1 minute' WHERE attempt_id=$1::uuid`, a2.AttemptID); err != nil {
		t.Fatal(err)
	}
	if n, err := s.ReapExpiredLeases(ctx, 10); err != nil || n < 1 {
		t.Fatalf("reaper n=%d err=%v", n, err)
	}
	held2, err := s.GetJobForOrg(ctx, job2.ID, orgID)
	if err != nil || held2.Status != "held" {
		t.Fatalf("reaped job = %+v err=%v", held2, err)
	}
	actions2, err := s.ListActionsForJob(ctx, job2.ID)
	if err != nil || len(actions2) != 1 || actions2[0].Status != "pending" {
		t.Fatalf("reaped actions = %+v err=%v", actions2, err)
	}
}
