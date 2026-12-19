package postgres

import (
	"context"
	"errors"
	"testing"
	"time"
)

func TestBatchCreateCancel(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	orgID, queueID := seedOrgAndQueue(t, s)
	payloads := [][]byte{[]byte(`{"i":0}`), []byte(`{"i":1}`), []byte(`{"i":2}`)}
	b, err := s.CreateBatch(ctx, orgID, queueID, "import-1", "echo", payloads, "user", "user_1")
	if err != nil {
		t.Fatalf("create batch: %v", err)
	}
	if b.Total != 3 || b.Ready != 3 || b.Status != "running" {
		t.Fatalf("batch = %+v", b)
	}
	if _, err := s.CreateBatch(ctx, orgID, queueID, "empty", "echo", nil, "user", "user_1"); !errors.Is(err, ErrInvalidState) {
		t.Fatalf("empty batch err = %v", err)
	}
	a, err := s.ClaimWork(ctx, queueID, "worker-a", 30*time.Second)
	if err != nil {
		t.Fatal(err)
	}
	if err := s.StartAttempt(ctx, a.AttemptID, a.FencingToken); err != nil {
		t.Fatal(err)
	}
	if _, err := s.CreateAction(ctx, orgID, a.JobID, "batch-check", "refund", "check", nil); err != nil {
		t.Fatal(err)
	}
	b, err = s.GetBatch(ctx, orgID, b.ID)
	if err != nil {
		t.Fatal(err)
	}
	if b.Ready != 2 || b.Running != 1 {
		t.Fatalf("batch after claim = %+v", b)
	}
	otherOrg, _ := seedOrgAndQueue(t, s)
	if _, err := s.CancelBatch(ctx, otherOrg, b.ID, "user", "user_1"); !errors.Is(err, ErrNotFound) {
		t.Fatalf("cross-org cancel err = %v", err)
	}
	b, err = s.CancelBatch(ctx, orgID, b.ID, "user", "user_1")
	if err != nil {
		t.Fatal(err)
	}
	if b.Status != "cancelled" || b.Cancelled != 3 || b.Running != 0 || b.Ready != 0 {
		t.Fatalf("batch after cancel = %+v", b)
	}
	jobs, _ := s.ListJobs(ctx, orgID, 10)
	for _, j := range jobs {
		if j.Status != "cancelled" {
			t.Fatalf("job %s status = %s", j.ID, j.Status)
		}
	}
	batchJobs, err := s.ListBatchJobs(ctx, orgID, b.ID, 10)
	if err != nil || len(batchJobs) != 3 {
		t.Fatalf("batch jobs = %d, err %v", len(batchJobs), err)
	}
	if other, _ := s.ListBatchJobs(ctx, otherOrg, b.ID, 10); len(other) != 0 {
		t.Fatalf("cross-org batch jobs = %d, want 0", len(other))
	}
	attempts, _ := s.ListAttempts(ctx, a.JobID)
	if len(attempts) != 1 || attempts[0].Status != "cancelled" {
		t.Fatalf("attempts = %+v", attempts)
	}
	var reservations int
	if err := s.Pool.QueryRow(ctx, `SELECT count(*) FROM cadelora.run_budget_reservations WHERE org_id=$1::uuid`, orgID).Scan(&reservations); err != nil {
		t.Fatal(err)
	}
	if reservations != 0 {
		t.Fatalf("reservations = %d, want 0", reservations)
	}
	actions, _ := s.ListActionsForJob(ctx, a.JobID)
	if len(actions) != 1 || actions[0].Status != "failed" {
		t.Fatalf("actions = %+v", actions)
	}
	var usageEvents int
	var usageSeconds int64
	if err := s.Pool.QueryRow(ctx, `SELECT count(*), COALESCE(sum(billable_seconds),0) FROM cadelora.usage_events WHERE org_id=$1::uuid AND job_id=$2::uuid`, orgID, a.JobID).Scan(&usageEvents, &usageSeconds); err != nil {
		t.Fatal(err)
	}
	if usageEvents != 1 || usageSeconds < 1 {
		t.Fatalf("usage events=%d seconds=%d, want 1 event with >=1 second", usageEvents, usageSeconds)
	}
}
