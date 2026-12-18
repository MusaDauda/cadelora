package postgres

import (
	"context"
	"errors"
	"testing"
	"time"

	"github.com/MusaDauda/cadelora-/internal/billing"
)

func TestReplayRunFailedAndDeadLettered(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	orgID, queueID := seedOrgAndQueue(t, s)
	job, err := s.AdmitJob(ctx, orgID, queueID, "echo", nil, "replay-1")
	if err != nil {
		t.Fatal(err)
	}
	if _, err := s.Pool.Exec(ctx, `UPDATE cadelora.jobs SET max_attempts=1 WHERE job_id=$1::uuid`, job.ID); err != nil {
		t.Fatal(err)
	}
	a, err := s.ClaimWork(ctx, queueID, "w-1", 30*time.Second)
	if err != nil {
		t.Fatal(err)
	}
	if err := s.StartAttempt(ctx, a.AttemptID, a.FencingToken); err != nil {
		t.Fatal(err)
	}
	if _, err := s.CompleteAttempt(ctx, a.AttemptID, a.FencingToken, false, "handler_error", "boom"); err != nil {
		t.Fatal(err)
	}
	dead, _ := s.GetJobForOrg(ctx, job.ID, orgID)
	if dead.Status != "dead_lettered" {
		t.Fatalf("status = %s, want dead_lettered", dead.Status)
	}
	if _, err := s.ReplayRun(ctx, orgID, job.ID, "user_1", "x"); !errors.Is(err, ErrInvalidState) {
		t.Fatalf("short reason err = %v", err)
	}
	replayed, err := s.ReplayRun(ctx, orgID, job.ID, "user_1", "fixed the upstream")
	if err != nil {
		t.Fatalf("replay: %v", err)
	}
	if replayed.Status != "ready" || replayed.MaxAttempts != 2 {
		t.Fatalf("replayed = %+v", replayed)
	}
	a2, err := s.ClaimWork(ctx, queueID, "w-2", 30*time.Second)
	if err != nil {
		t.Fatal(err)
	}
	if a2.AttemptNo != 2 {
		t.Fatalf("attempt no = %d, want 2", a2.AttemptNo)
	}
	if err := s.StartAttempt(ctx, a2.AttemptID, a2.FencingToken); err != nil {
		t.Fatal(err)
	}
	if _, err := s.CompleteAttempt(ctx, a2.AttemptID, a2.FencingToken, true, "", ""); err != nil {
		t.Fatal(err)
	}
	if _, err := s.ReplayRun(ctx, orgID, job.ID, "user_1", "already done"); !errors.Is(err, ErrInvalidState) {
		t.Fatalf("replay succeeded job err = %v", err)
	}
	otherOrg, _ := seedOrgAndQueue(t, s)
	if _, err := s.ReplayRun(ctx, otherOrg, job.ID, "user_1", "cross org"); !errors.Is(err, ErrNotFound) {
		t.Fatalf("cross-org replay err = %v", err)
	}
}

func TestReplayRunRefusesPendingActionAndBudgetHold(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	orgID, queueID := seedOrgAndQueue(t, s)
	job, err := s.AdmitJob(ctx, orgID, queueID, "echo", nil, "replay-2")
	if err != nil {
		t.Fatal(err)
	}
	if _, err := s.Pool.Exec(ctx, `UPDATE cadelora.jobs SET status='failed' WHERE job_id=$1::uuid`, job.ID); err != nil {
		t.Fatal(err)
	}
	if _, err := s.CreateAction(ctx, orgID, job.ID, "check", "refund", "check", nil); err != nil {
		t.Fatal(err)
	}
	if _, err := s.ReplayRun(ctx, orgID, job.ID, "user_1", "try replay"); !errors.Is(err, ErrInvalidState) {
		t.Fatalf("pending action replay err = %v", err)
	}
	job2, err := s.AdmitJob(ctx, orgID, queueID, "echo", nil, "replay-3")
	if err != nil {
		t.Fatal(err)
	}
	if _, err := s.Pool.Exec(ctx, `UPDATE cadelora.jobs SET status='failed' WHERE job_id=$1::uuid`, job2.ID); err != nil {
		t.Fatal(err)
	}
	if _, err := s.Pool.Exec(ctx, `UPDATE cadelora.org_entitlements SET state='dispute_hold' WHERE org_id=$1::uuid`, orgID); err != nil {
		t.Fatal(err)
	}
	if _, err := s.ReplayRun(ctx, orgID, job2.ID, "user_1", "budget blocked"); !errors.Is(err, billing.ErrBlocked) {
		t.Fatalf("budget blocked replay err = %v", err)
	}
}
