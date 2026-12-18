package postgres

import (
	"context"
	"errors"
	"testing"
	"time"
)

func TestUnknownActionResolveReplayAndApplied(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	orgID, queueID := seedOrgAndQueue(t, s)

	job, err := s.AdmitJob(ctx, orgID, queueID, "send_refund", []byte(`{"amount":420}`), "act-1")
	if err != nil {
		t.Fatalf("admit: %v", err)
	}
	a, err := s.ClaimWork(ctx, queueID, "w-1", time.Minute)
	if err != nil {
		t.Fatalf("claim: %v", err)
	}
	if err := s.StartAttempt(ctx, a.AttemptID, a.FencingToken); err != nil {
		t.Fatalf("start: %v", err)
	}
	action, err := s.CreateAction(ctx, orgID, job.ID, "refund:"+job.ID, "refund", "$420.00 refund to Acme", []byte(`{"provider":"stripe"}`))
	if err != nil {
		t.Fatalf("create action: %v", err)
	}
	if action.Status != "pending" {
		t.Fatalf("action status = %q, want pending", action.Status)
	}

	resolved, err := s.ResolveAction(ctx, orgID, action.ID, "absent", "ada@acme.dev", "Provider confirms no refund was sent")
	if err != nil {
		t.Fatalf("resolve absent: %v", err)
	}
	if resolved.Status != "absent" || resolved.ResolvedBy != "ada@acme.dev" {
		t.Fatalf("unexpected resolution: %+v", resolved)
	}
	j, err := s.GetJob(ctx, job.ID)
	if err != nil || j == nil {
		t.Fatalf("get job: %v", err)
	}
	if j.Status != "ready" {
		t.Fatalf("job status = %q, want ready after absent", j.Status)
	}
	if _, err := s.ResolveAction(ctx, orgID, action.ID, "applied", "ada@acme.dev", "second resolution"); !errors.Is(err, ErrInvalidState) {
		t.Fatalf("second resolve err = %v, want ErrInvalidState", err)
	}

	a2, err := s.ClaimWork(ctx, queueID, "w-2", time.Minute)
	if err != nil {
		t.Fatalf("re-claim: %v", err)
	}
	if a2.AttemptNo != 2 || a2.FencingToken <= a.FencingToken {
		t.Fatalf("replay attempt not fenced forward: %+v", a2)
	}
	if err := s.StartAttempt(ctx, a2.AttemptID, a2.FencingToken); err != nil {
		t.Fatalf("start replay: %v", err)
	}
	// The old worker must not be able to start, heartbeat or complete after replay.
	if err := s.StartAttempt(ctx, a.AttemptID, a.FencingToken); !errors.Is(err, ErrInvalidState) && !errors.Is(err, ErrStaleFence) {
		t.Fatalf("stale old attempt start err = %v, want stale/invalid", err)
	}
	if _, err := s.Heartbeat(ctx, a.AttemptID, a.FencingToken, time.Minute); !errors.Is(err, ErrStaleFence) {
		t.Fatalf("stale old attempt heartbeat err = %v, want ErrStaleFence", err)
	}
	if _, err := s.CompleteAttempt(ctx, a.AttemptID, a.FencingToken, true, "", ""); !errors.Is(err, ErrStaleFence) && !errors.Is(err, ErrInvalidState) {
		t.Fatalf("stale old attempt complete err = %v, want stale/invalid", err)
	}
	if _, err := s.CompleteAttempt(ctx, a2.AttemptID, a2.FencingToken, true, "", ""); err != nil {
		t.Fatalf("complete replay: %v", err)
	}

	// Confirm-applied path completes the job without running it again.
	job2, err := s.AdmitJob(ctx, orgID, queueID, "send_refund", []byte(`{"amount":50}`), "act-2")
	if err != nil {
		t.Fatalf("admit job2: %v", err)
	}
	action2, err := s.CreateAction(ctx, orgID, job2.ID, "refund:"+job2.ID, "refund", "$50.00 refund", nil)
	if err != nil {
		t.Fatalf("create action2: %v", err)
	}
	if _, err := s.ResolveAction(ctx, orgID, action2.ID, "applied", "ada@acme.dev", "Receipt found from provider"); err != nil {
		t.Fatalf("resolve applied: %v", err)
	}
	j2, err := s.GetJob(ctx, job2.ID)
	if err != nil || j2 == nil {
		t.Fatalf("get job2: %v", err)
	}
	if j2.Status != "succeeded" {
		t.Fatalf("job2 status = %q, want succeeded after applied", j2.Status)
	}

	var auditCount int
	if err := s.Pool.QueryRow(ctx, `SELECT count(*) FROM cadelora.audit_log WHERE org_id = $1::uuid AND action = 'action.resolved'`, orgID).Scan(&auditCount); err != nil {
		t.Fatalf("audit count: %v", err)
	}
	if auditCount != 2 {
		t.Fatalf("audit count = %d, want 2", auditCount)
	}
}

func TestCrossOrgActionAndJobScoping(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	orgA, queueA := seedOrgAndQueue(t, s)
	orgB, queueB := seedOrgAndQueue(t, s)

	jobA, err := s.AdmitJob(ctx, orgA, queueA, "task_a", nil, "scope-a")
	if err != nil {
		t.Fatalf("admit A: %v", err)
	}
	jobB, err := s.AdmitJob(ctx, orgB, queueB, "task_b", nil, "scope-b")
	if err != nil {
		t.Fatalf("admit B: %v", err)
	}
	if got, err := s.GetJobForOrg(ctx, jobB.ID, orgA); err != nil || got != nil {
		t.Fatalf("cross-org get = %+v, err=%v", got, err)
	}
	if _, err := s.CreateAction(ctx, orgA, jobB.ID, "k1", "refund", "x", nil); !errors.Is(err, ErrNotFound) {
		t.Fatalf("cross-org create action err = %v, want ErrNotFound", err)
	}
	actionB, err := s.CreateAction(ctx, orgB, jobB.ID, "k1", "refund", "x", nil)
	if err != nil {
		t.Fatalf("create B action: %v", err)
	}
	if got, err := s.ResolveAction(ctx, orgA, actionB.ID, "applied", "user_a", "reason"); err != nil || got != nil {
		t.Fatalf("cross-org resolve = %+v, err=%v", got, err)
	}
	_ = jobA
}
