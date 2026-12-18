package postgres

import (
	"context"
	"errors"
	"testing"
	"time"

	"github.com/MusaDauda/cadelora-/internal/billing"
)

func TestRunBudgetLimitsAndConcurrency(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	orgID, queueID := seedOrgAndQueue(t, s)

	if _, err := s.Pool.Exec(ctx, `
		UPDATE cadelora.org_entitlements
		SET cap_mode = 'hard_cap', included_worker_seconds = 10, max_concurrency = 1
		WHERE org_id = $1::uuid`, orgID); err != nil {
		t.Fatalf("set entitlement: %v", err)
	}

	job1, err := s.AdmitJob(ctx, orgID, queueID, "task_a", nil, "rb-1")
	if err != nil {
		t.Fatalf("admit job1: %v", err)
	}
	if _, err := s.AdmitJob(ctx, orgID, queueID, "task_b", nil, "rb-2"); err != nil {
		t.Fatalf("admit job2: %v", err)
	}

	a1, err := s.ClaimWork(ctx, queueID, "w-1", time.Minute)
	if err != nil {
		t.Fatalf("claim job1: %v", err)
	}
	if a1.JobID != job1.ID {
		t.Fatalf("claimed wrong job: %s != %s", a1.JobID, job1.ID)
	}
	// Second worker is blocked by max_concurrency=1.
	if _, err := s.ClaimWork(ctx, queueID, "w-2", time.Minute); !errors.Is(err, billing.ErrConcurrencyLimit) {
		t.Fatalf("second claim err = %v, want ErrConcurrencyLimit", err)
	}

	if err := s.StartAttempt(ctx, a1.AttemptID, a1.FencingToken); err != nil {
		t.Fatalf("start: %v", err)
	}
	if _, err := s.CompleteAttempt(ctx, a1.AttemptID, a1.FencingToken, true, "", ""); err != nil {
		t.Fatalf("complete: %v", err)
	}

	// Simulate using the full hard-capped allowance.
	if _, err := s.Pool.Exec(ctx, `
		UPDATE cadelora.usage_rollups
		SET used_worker_seconds = 10
		WHERE org_id = $1::uuid AND period_month = date_trunc('month', now())::date`, orgID); err != nil {
		t.Fatalf("force usage: %v", err)
	}
	if _, err := s.AdmitJob(ctx, orgID, queueID, "task_c", nil, "rb-3"); !errors.Is(err, billing.ErrLimitReached) {
		t.Fatalf("admit over limit err = %v, want ErrLimitReached", err)
	}
}

func TestRunBudgetBlockedState(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	orgID, queueID := seedOrgAndQueue(t, s)

	if _, err := s.Pool.Exec(ctx, `UPDATE cadelora.org_entitlements SET state = 'dispute_hold' WHERE org_id = $1::uuid`, orgID); err != nil {
		t.Fatalf("set state: %v", err)
	}
	if _, err := s.AdmitJob(ctx, orgID, queueID, "task_blocked", nil, "rb-blocked"); !errors.Is(err, billing.ErrBlocked) {
		t.Fatalf("admit blocked err = %v, want ErrBlocked", err)
	}
}
