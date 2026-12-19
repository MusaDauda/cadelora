package postgres

import (
	"context"
	"errors"
	"testing"
	"time"
)

func TestWorkerPresenceDrainAndResume(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	orgID, queueID := seedOrgAndQueue(t, s)
	otherOrg, otherQueue := seedOrgAndQueue(t, s)

	status, err := s.HeartbeatWorker(ctx, orgID, "worker-hb", queueID)
	if err != nil || status != "active" {
		t.Fatalf("heartbeat = %q err=%v", status, err)
	}
	workers, err := s.ListWorkers(ctx, orgID)
	if err != nil || len(workers) != 1 || workers[0].ID != "worker-hb" || workers[0].Status != "idle" || workers[0].QueueID != queueID || workers[0].QueueName == "" || workers[0].LastSeenAt == nil {
		t.Fatalf("workers after heartbeat = %+v err=%v", workers, err)
	}
	if _, err := s.HeartbeatWorker(ctx, orgID, "", queueID); !errors.Is(err, ErrInvalidState) {
		t.Fatalf("empty worker id err = %v", err)
	}
	if _, err := s.HeartbeatWorker(ctx, orgID, "worker-hb", "not-a-uuid"); !errors.Is(err, ErrInvalidState) {
		t.Fatalf("invalid queue id err = %v", err)
	}
	if _, err := s.HeartbeatWorker(ctx, orgID, "worker-hb", otherQueue); !errors.Is(err, ErrNotFound) {
		t.Fatalf("foreign queue heartbeat err = %v, want ErrNotFound", err)
	}

	if _, err := s.AdmitJob(ctx, orgID, queueID, "echo", nil, "drain-1"); err != nil {
		t.Fatal(err)
	}
	if err := s.SetWorkerStatus(ctx, orgID, "worker-hb", "draining", "user", "user_1"); err != nil {
		t.Fatal(err)
	}
	if _, err := s.ClaimWork(ctx, queueID, "worker-hb", 30*time.Second); !errors.Is(err, ErrNoWork) {
		t.Fatalf("claim while draining = %v, want ErrNoWork", err)
	}
	if _, err := s.HeartbeatWorker(ctx, orgID, "worker-hb", queueID); err != nil {
		t.Fatal(err)
	}
	status, _ = s.HeartbeatWorker(ctx, orgID, "worker-hb", queueID)
	if status != "draining" {
		t.Fatalf("heartbeat while draining = %q", status)
	}
	if err := s.SetWorkerStatus(ctx, otherOrg, "worker-hb", "active", "user", "user_1"); !errors.Is(err, ErrNotFound) {
		t.Fatalf("cross-org status err = %v", err)
	}
	if err := s.SetWorkerStatus(ctx, orgID, "worker-hb", "active", "user", "user_1"); err != nil {
		t.Fatal(err)
	}
	a, err := s.ClaimWork(ctx, queueID, "worker-hb", 30*time.Second)
	if err != nil {
		t.Fatalf("claim after resume: %v", err)
	}
	if err := s.StartAttempt(ctx, a.AttemptID, a.FencingToken); err != nil {
		t.Fatal(err)
	}
	workers, _ = s.ListWorkers(ctx, orgID)
	if len(workers) != 1 || workers[0].Status != "active" {
		t.Fatalf("workers after claim = %+v", workers)
	}
	if _, err := s.CompleteAttempt(ctx, a.AttemptID, a.FencingToken, true, "", ""); err != nil {
		t.Fatal(err)
	}
	if err := s.SetWorkerStatus(ctx, orgID, "worker-hb", "stopped", "user", "user_1"); err != nil {
		t.Fatal(err)
	}
	if _, err := s.AdmitJob(ctx, orgID, queueID, "echo", nil, "stop-1"); err != nil {
		t.Fatal(err)
	}
	if _, err := s.ClaimWork(ctx, queueID, "worker-hb", 30*time.Second); !errors.Is(err, ErrNoWork) {
		t.Fatalf("claim while stopped = %v, want ErrNoWork", err)
	}
	workers, _ = s.ListWorkers(ctx, orgID)
	if len(workers) != 1 || workers[0].Status != "stopped" {
		t.Fatalf("workers after stop = %+v", workers)
	}

	if _, err := s.HeartbeatWorker(ctx, orgID, "worker-stale", queueID); err != nil {
		t.Fatal(err)
	}
	if _, err := s.Pool.Exec(ctx, `UPDATE cadelora.workers SET last_seen_at=now()-interval '10 minutes' WHERE org_id=$1::uuid AND worker_id='worker-stale'`, orgID); err != nil {
		t.Fatal(err)
	}
	workers, _ = s.ListWorkers(ctx, orgID)
	foundStale := false
	for _, w := range workers {
		if w.ID == "worker-stale" {
			foundStale = true
			if w.Status != "offline" {
				t.Fatalf("stale worker status = %s", w.Status)
			}
		}
	}
	if !foundStale {
		t.Fatalf("stale worker missing: %+v", workers)
	}

	// Legacy attempt-only workers derive offline when stale and can still be controlled.
	if _, err := s.AdmitJob(ctx, orgID, queueID, "echo", nil, "legacy-1"); err != nil {
		t.Fatal(err)
	}
	la, err := s.ClaimWork(ctx, queueID, "worker-legacy", 30*time.Second)
	if err != nil {
		t.Fatal(err)
	}
	if err := s.StartAttempt(ctx, la.AttemptID, la.FencingToken); err != nil {
		t.Fatal(err)
	}
	if _, err := s.CompleteAttempt(ctx, la.AttemptID, la.FencingToken, true, "", ""); err != nil {
		t.Fatal(err)
	}
	if _, err := s.Pool.Exec(ctx, `DELETE FROM cadelora.workers WHERE org_id=$1::uuid AND worker_id='worker-legacy'`, orgID); err != nil {
		t.Fatal(err)
	}
	if _, err := s.Pool.Exec(ctx, `UPDATE cadelora.attempts SET created_at=now()-interval '10 minutes', started_at=now()-interval '10 minutes', finished_at=now()-interval '10 minutes' WHERE job_id=$1::uuid`, la.JobID); err != nil {
		t.Fatal(err)
	}
	workers, _ = s.ListWorkers(ctx, orgID)
	foundLegacy := false
	for _, w := range workers {
		if w.ID == "worker-legacy" {
			foundLegacy = true
			if w.Status != "offline" {
				t.Fatalf("legacy stale worker status = %s, want offline", w.Status)
			}
		}
	}
	if !foundLegacy {
		t.Fatalf("legacy worker missing: %+v", workers)
	}
	if err := s.SetWorkerStatus(ctx, orgID, "worker-legacy", "draining", "user", "user_1"); err != nil {
		t.Fatalf("control legacy worker: %v", err)
	}
	workers, _ = s.ListWorkers(ctx, orgID)
	for _, w := range workers {
		if w.ID == "worker-legacy" && w.Status != "draining" {
			t.Fatalf("legacy worker after drain = %s", w.Status)
		}
	}
}

func TestWorkerTokenQueueScope(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	orgID, queueID := seedOrgAndQueue(t, s)
	otherOrg, otherQueue := seedOrgAndQueue(t, s)
	created, err := s.CreateWorkerToken(ctx, orgID, "queue-only", queueID, "user_1")
	if err != nil {
		t.Fatalf("create scoped token: %v", err)
	}
	if created.QueueID != queueID || created.QueueName == "" {
		t.Fatalf("created token = %+v", created)
	}
	validated, err := s.ValidateWorkerToken(ctx, created.Token)
	if err != nil || validated.QueueID != queueID {
		t.Fatalf("validated token = %+v err=%v", validated, err)
	}
	tokens, err := s.ListWorkerTokens(ctx, orgID)
	if err != nil || len(tokens) != 1 || tokens[0].QueueID != queueID || tokens[0].QueueName == "" {
		t.Fatalf("tokens = %+v err=%v", tokens, err)
	}
	if _, err := s.CreateWorkerToken(ctx, orgID, "foreign", otherQueue, "user_1"); !errors.Is(err, ErrNotFound) {
		t.Fatalf("foreign queue err = %v, want ErrNotFound", err)
	}
	if _, err := s.CreateWorkerToken(ctx, orgID, "bad", "not-a-uuid", "user_1"); !errors.Is(err, ErrInvalidState) {
		t.Fatalf("bad queue err = %v, want ErrInvalidState", err)
	}
	if tokens, _ := s.ListWorkerTokens(ctx, otherOrg); len(tokens) != 0 {
		t.Fatalf("cross-org tokens = %+v", tokens)
	}
}
