package postgres

import (
	"context"
	"errors"
	"fmt"
	"testing"
	"time"
)

func TestMultipleActionsAndTerminalActionGuard(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	orgID, queueID := seedOrgAndQueue(t, s)
	job, err := s.AdmitJob(ctx, orgID, queueID, "echo", nil, "multi-action")
	if err != nil {
		t.Fatal(err)
	}
	a1, err := s.CreateAction(ctx, orgID, job.ID, "k1", "refund", "first", nil)
	if err != nil {
		t.Fatal(err)
	}
	a2, err := s.CreateAction(ctx, orgID, job.ID, "k2", "email", "second", nil)
	if err != nil {
		t.Fatal(err)
	}
	if _, err := s.ResolveAction(ctx, orgID, a1.ID, "applied", "user_1", "done"); err != nil {
		t.Fatal(err)
	}
	j, _ := s.GetJobForOrg(ctx, job.ID, orgID)
	if j.Status == "succeeded" {
		t.Fatal("job succeeded while another action is pending")
	}
	if _, err := s.ResolveAction(ctx, orgID, a2.ID, "applied", "user_1", "done too"); err != nil {
		t.Fatal(err)
	}
	j, _ = s.GetJobForOrg(ctx, job.ID, orgID)
	if j.Status != "succeeded" {
		t.Fatalf("job status = %s, want succeeded", j.Status)
	}
	if _, err := s.CreateAction(ctx, orgID, job.ID, "k3", "refund", "late", nil); !errors.Is(err, ErrInvalidState) {
		t.Fatalf("terminal job action err = %v", err)
	}
}

func TestExpiredLeaseCannotStart(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	orgID, queueID := seedOrgAndQueue(t, s)
	if _, err := s.AdmitJob(ctx, orgID, queueID, "echo", nil, "expired-start"); err != nil {
		t.Fatal(err)
	}
	a, err := s.ClaimWork(ctx, queueID, "w-1", time.Second)
	if err != nil {
		t.Fatal(err)
	}
	if _, err := s.Pool.Exec(ctx, `UPDATE cadelora.attempts SET lease_expires_at = now() - interval '1 minute' WHERE attempt_id=$1::uuid`, a.AttemptID); err != nil {
		t.Fatal(err)
	}
	if err := s.StartAttempt(ctx, a.AttemptID, a.FencingToken); err == nil {
		t.Fatal("expired lease start succeeded")
	}
	if _, err := s.CompleteAttempt(ctx, a.AttemptID, a.FencingToken, true, "", ""); !errors.Is(err, ErrStaleFence) {
		t.Fatalf("expired complete err = %v, want ErrStaleFence", err)
	}
}

func TestListLogsReturnsNewestLines(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	orgID, queueID := seedOrgAndQueue(t, s)
	job, err := s.AdmitJob(ctx, orgID, queueID, "echo", nil, "logs-order")
	if err != nil {
		t.Fatal(err)
	}
	for i := 1; i <= 205; i++ {
		if _, err := s.Pool.Exec(ctx, `INSERT INTO cadelora.attempt_logs (org_id, job_id, level, line) VALUES ($1::uuid,$2::uuid,'info',$3)`, orgID, job.ID, fmt.Sprintf("line %d", i)); err != nil {
			t.Fatal(err)
		}
	}
	logs, err := s.ListLogs(ctx, job.ID, 200)
	if err != nil || len(logs) != 200 {
		t.Fatalf("logs len=%d err=%v", len(logs), err)
	}
	if logs[0].Line != "line 6" || logs[len(logs)-1].Line != "line 205" {
		t.Fatalf("logs window = %q .. %q", logs[0].Line, logs[len(logs)-1].Line)
	}
}

func TestMixedActionResolutionReplays(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	orgID, queueID := seedOrgAndQueue(t, s)
	job, err := s.AdmitJob(ctx, orgID, queueID, "echo", nil, "mixed-actions")
	if err != nil {
		t.Fatal(err)
	}
	if _, err := s.Pool.Exec(ctx, `UPDATE cadelora.jobs SET status='held' WHERE job_id=$1::uuid`, job.ID); err != nil {
		t.Fatal(err)
	}
	a1, _ := s.CreateAction(ctx, orgID, job.ID, "k1", "refund", "first", nil)
	a2, _ := s.CreateAction(ctx, orgID, job.ID, "k2", "email", "second", nil)
	if _, err := s.ResolveAction(ctx, orgID, a1.ID, "absent", "user_1", "did not happen"); err != nil {
		t.Fatal(err)
	}
	j, _ := s.GetJobForOrg(ctx, job.ID, orgID)
	if j.Status != "held" {
		t.Fatalf("job should wait for remaining action, got %s", j.Status)
	}
	if _, err := s.ResolveAction(ctx, orgID, a2.ID, "applied", "user_1", "did happen"); err != nil {
		t.Fatal(err)
	}
	j, _ = s.GetJobForOrg(ctx, job.ID, orgID)
	if j.Status != "ready" {
		t.Fatalf("mixed resolution job status = %s, want ready replay", j.Status)
	}
}
