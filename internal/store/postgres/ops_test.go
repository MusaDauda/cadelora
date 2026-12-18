package postgres

import (
	"context"
	"errors"
	"testing"
	"time"
)

func TestQueueSummariesAndPause(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	orgID, queueID := seedOrgAndQueue(t, s)
	if _, err := s.AdmitJob(ctx, orgID, queueID, "echo", nil, "ops-1"); err != nil {
		t.Fatalf("admit: %v", err)
	}
	if _, err := s.AdmitJob(ctx, orgID, queueID, "echo", nil, "ops-2"); err != nil {
		t.Fatalf("admit: %v", err)
	}
	queues, err := s.ListQueues(ctx, orgID)
	if err != nil {
		t.Fatalf("list queues: %v", err)
	}
	if len(queues) != 1 || queues[0].Ready != 2 || queues[0].Paused {
		t.Fatalf("queues = %+v", queues)
	}
	if _, err := s.SetQueuePaused(ctx, orgID, queueID, true, "user", "user_1"); err != nil {
		t.Fatalf("pause: %v", err)
	}
	if _, err := s.ClaimWork(ctx, queueID, "worker-a", 30*time.Second); !errors.Is(err, ErrNoWork) {
		t.Fatalf("claim while paused = %v, want ErrNoWork", err)
	}
	if _, err := s.SetQueuePaused(ctx, orgID, queueID, false, "user", "user_1"); err != nil {
		t.Fatalf("resume: %v", err)
	}
	if _, err := s.ClaimWork(ctx, queueID, "worker-a", 30*time.Second); err != nil {
		t.Fatalf("claim after resume: %v", err)
	}
	queues, _ = s.ListQueues(ctx, orgID)
	if len(queues) != 1 || queues[0].Leased != 1 || queues[0].Ready != 1 {
		t.Fatalf("queues after claim = %+v", queues)
	}
	otherOrg, _ := seedOrgAndQueue(t, s)
	if _, err := s.SetQueuePaused(ctx, otherOrg, queueID, true, "user", "user_1"); !errors.Is(err, ErrNotFound) {
		t.Fatalf("cross-org pause err = %v, want ErrNotFound", err)
	}
}

func TestListWorkersSummarisesAttempts(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	orgID, queueID := seedOrgAndQueue(t, s)
	if _, err := s.AdmitJob(ctx, orgID, queueID, "echo", nil, "worker-1"); err != nil {
		t.Fatal(err)
	}
	a, err := s.ClaimWork(ctx, queueID, "worker-a", 30*time.Second)
	if err != nil {
		t.Fatal(err)
	}
	if err := s.StartAttempt(ctx, a.AttemptID, a.FencingToken); err != nil {
		t.Fatal(err)
	}
	workers, err := s.ListWorkers(ctx, orgID)
	if err != nil {
		t.Fatal(err)
	}
	if len(workers) != 1 || workers[0].ID != "worker-a" || workers[0].Status != "active" || workers[0].Running != 1 {
		t.Fatalf("workers = %+v", workers)
	}
	if _, err := s.CompleteAttempt(ctx, a.AttemptID, a.FencingToken, true, "", ""); err != nil {
		t.Fatal(err)
	}
	workers, _ = s.ListWorkers(ctx, orgID)
	if len(workers) != 1 || workers[0].Status != "idle" || workers[0].Succeeded != 1 || workers[0].ActiveLeases != 0 {
		t.Fatalf("workers after complete = %+v", workers)
	}
}
