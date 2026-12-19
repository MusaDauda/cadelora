package postgres

import (
	"context"
	"errors"
	"sync"
	"testing"
	"time"

	"github.com/MusaDauda/cadelora/internal/billing"
	"github.com/google/uuid"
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

func TestRunBudgetSoftCapBillsOverageUntilSpendCap(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	orgID, queueID := seedOrgAndQueue(t, s)
	if _, err := s.Pool.Exec(ctx, `
		UPDATE cadelora.org_entitlements SET cap_mode='soft_cap', included_worker_seconds=10, spend_cap_cents=5 WHERE org_id=$1::uuid`, orgID); err != nil {
		t.Fatal(err)
	}
	if _, err := s.Pool.Exec(ctx, `
		INSERT INTO cadelora.usage_rollups (org_id, period_month, used_worker_seconds)
		VALUES ($1::uuid, date_trunc('month', now())::date, 10)
		ON CONFLICT (org_id, period_month) DO UPDATE SET used_worker_seconds = 10, billed_cents = 0`, orgID); err != nil {
		t.Fatal(err)
	}
	// Soft cap allows work above the allowance until the spend cap is reached.
	job, err := s.AdmitJob(ctx, orgID, queueID, "task_over", nil, "soft-over")
	if err != nil {
		t.Fatalf("soft cap admit: %v", err)
	}
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		t.Fatal(err)
	}
	if err := s.Budget.RecordUsage(ctx, tx, orgID, job.ID, "", "included_allowance", 120, 0); err != nil {
		tx.Rollback(ctx)
		t.Fatal(err)
	}
	if err := tx.Commit(ctx); err != nil {
		t.Fatal(err)
	}
	var used, billed, cost int64
	var reason string
	_ = s.Pool.QueryRow(ctx, `SELECT used_worker_seconds, billed_cents FROM cadelora.usage_rollups WHERE org_id=$1::uuid AND period_month=date_trunc('month', now())::date`, orgID).Scan(&used, &billed)
	_ = s.Pool.QueryRow(ctx, `SELECT billed_reason, cost_cents FROM cadelora.usage_events WHERE org_id=$1::uuid ORDER BY usage_event_id DESC LIMIT 1`, orgID).Scan(&reason, &cost)
	if used != 130 || billed != 2 || cost != 2 || reason != "metered_usage" {
		t.Fatalf("overage used=%d billed=%d cost=%d reason=%q", used, billed, cost, reason)
	}
	if _, err := s.Pool.Exec(ctx, `UPDATE cadelora.usage_rollups SET billed_cents=5 WHERE org_id=$1::uuid AND period_month=date_trunc('month', now())::date`, orgID); err != nil {
		t.Fatal(err)
	}
	if _, err := s.AdmitJob(ctx, orgID, queueID, "task_capped", nil, "soft-capped"); !errors.Is(err, billing.ErrLimitReached) {
		t.Fatalf("spend cap err = %v, want ErrLimitReached", err)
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

func TestReplayReleasesReservationAtConcurrencyOne(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	orgID, queueID := seedOrgAndQueue(t, s)
	if _, err := s.Pool.Exec(ctx, `UPDATE cadelora.org_entitlements SET max_concurrency = 1 WHERE org_id = $1::uuid`, orgID); err != nil {
		t.Fatalf("set concurrency: %v", err)
	}
	job, err := s.AdmitJob(ctx, orgID, queueID, "send_refund", nil, "rb-replay")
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
	action, err := s.CreateAction(ctx, orgID, job.ID, "refund-1", "refund", "refund", []byte(`null`))
	if err != nil {
		t.Fatalf("create action: %v", err)
	}
	if _, err := s.ResolveAction(ctx, orgID, action.ID, "absent", "user_1", "no refund sent"); err != nil {
		t.Fatalf("resolve absent: %v", err)
	}
	a2, err := s.ClaimWork(ctx, queueID, "w-2", time.Minute)
	if err != nil {
		t.Fatalf("replay claim blocked by own reservation: %v", err)
	}
	if a2.AttemptNo != 2 {
		t.Fatalf("attempt no = %d, want 2", a2.AttemptNo)
	}
}

func TestHeartbeatExtendsReservationAndExpiredHeartbeatFails(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	orgID, queueID := seedOrgAndQueue(t, s)
	if _, err := s.Pool.Exec(ctx, `UPDATE cadelora.org_entitlements SET max_concurrency = 1 WHERE org_id = $1::uuid`, orgID); err != nil {
		t.Fatalf("set concurrency: %v", err)
	}
	if _, err := s.AdmitJob(ctx, orgID, queueID, "job_a", nil, "hb-1"); err != nil {
		t.Fatalf("admit a: %v", err)
	}
	if _, err := s.AdmitJob(ctx, orgID, queueID, "job_b", nil, "hb-2"); err != nil {
		t.Fatalf("admit b: %v", err)
	}
	a, err := s.ClaimWork(ctx, queueID, "w-1", time.Second)
	if err != nil {
		t.Fatalf("claim a: %v", err)
	}
	if _, err := s.Heartbeat(ctx, a.AttemptID, a.FencingToken, time.Minute); err != nil {
		t.Fatalf("heartbeat: %v", err)
	}
	if _, err := s.ClaimWork(ctx, queueID, "w-2", time.Minute); !errors.Is(err, billing.ErrConcurrencyLimit) {
		t.Fatalf("second claim err = %v, want ErrConcurrencyLimit", err)
	}
	// Force the lease to be expired; heartbeat must now fail.
	if _, err := s.Pool.Exec(ctx, `UPDATE cadelora.attempts SET lease_expires_at = now() - interval '1 minute' WHERE attempt_id = $1::uuid`, a.AttemptID); err != nil {
		t.Fatalf("expire lease: %v", err)
	}
	if _, err := s.Heartbeat(ctx, a.AttemptID, a.FencingToken, time.Minute); !errors.Is(err, ErrStaleFence) {
		t.Fatalf("expired heartbeat err = %v, want ErrStaleFence", err)
	}
}

func TestNewOrgGetsDefaultEntitlementAndPausedQueueDoesNotDispatch(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	orgID, queueID := seedOrgAndQueue(t, s)
	// Remove the manual entitlement row; the org trigger should recreate it.
	if _, err := s.Pool.Exec(ctx, `DELETE FROM cadelora.org_entitlements WHERE org_id = $1::uuid`, orgID); err != nil {
		t.Fatalf("delete entitlement: %v", err)
	}
	newOrg, newQueue := uuid.NewString(), uuid.NewString()
	if _, err := s.Pool.Exec(ctx, `INSERT INTO cadelora.orgs (org_id, name, slug) VALUES ($1::uuid, 'New Org', $2)`, newOrg, "new-"+newOrg[:8]); err != nil {
		t.Fatalf("insert org: %v", err)
	}
	if _, err := s.Pool.Exec(ctx, `INSERT INTO cadelora.queues (queue_id, org_id, name) VALUES ($1::uuid, $2::uuid, 'default')`, newQueue, newOrg); err != nil {
		t.Fatalf("insert queue: %v", err)
	}
	if _, err := s.AdmitJob(ctx, newOrg, newQueue, "task_new_org", nil, "new-org-1"); err != nil {
		t.Fatalf("admit for new org: %v", err)
	}
	if _, err := s.Pool.Exec(ctx, `UPDATE cadelora.queues SET paused = true WHERE queue_id = $1::uuid`, newQueue); err != nil {
		t.Fatalf("pause queue: %v", err)
	}
	if _, err := s.ClaimWork(ctx, newQueue, "w-1", time.Minute); !errors.Is(err, ErrNoWork) {
		t.Fatalf("paused queue claim err = %v, want ErrNoWork", err)
	}
	_ = queueID
}

func TestRunBudgetOverageRoundingAndConcurrency(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	orgID, queueID := seedOrgAndQueue(t, s)
	if _, err := s.Pool.Exec(ctx, `UPDATE cadelora.org_entitlements SET cap_mode='soft_cap', included_worker_seconds=10, spend_cap_cents=0 WHERE org_id=$1::uuid`, orgID); err != nil {
		t.Fatal(err)
	}
	job, err := s.AdmitJob(ctx, orgID, queueID, "echo", nil, "overage-round")
	if err != nil {
		t.Fatal(err)
	}
	record := func(seconds int64) {
		tx, err := s.Pool.Begin(ctx)
		if err != nil {
			t.Fatal(err)
		}
		if err := s.Budget.RecordUsage(ctx, tx, orgID, job.ID, "", "included_allowance", seconds, 0); err != nil {
			tx.Rollback(ctx)
			t.Fatal(err)
		}
		if err := tx.Commit(ctx); err != nil {
			t.Fatal(err)
		}
	}
	record(10) // fills included allowance
	record(10) // 10s over -> ceil(10/60)=1 cent
	record(10) // 20s total over -> still 1 cent
	var used, billed, over, overCents int64
	_ = s.Pool.QueryRow(ctx, `SELECT used_worker_seconds, billed_cents, overage_seconds, overage_cost_cents FROM cadelora.usage_rollups WHERE org_id=$1::uuid AND period_month=date_trunc('month', now())::date`, orgID).Scan(&used, &billed, &over, &overCents)
	if used != 30 || billed != 1 || over != 20 || overCents != 1 {
		t.Fatalf("split overage used=%d billed=%d over=%d overCents=%d", used, billed, over, overCents)
	}
	record(100) // 120s total over -> 2 cents
	_ = s.Pool.QueryRow(ctx, `SELECT billed_cents, overage_seconds FROM cadelora.usage_rollups WHERE org_id=$1::uuid AND period_month=date_trunc('month', now())::date`, orgID).Scan(&billed, &over)
	if billed != 2 || over != 120 {
		t.Fatalf("continued overage billed=%d over=%d", billed, over)
	}

	// Zero rate never invents a charge.
	zeroOrg, zeroQueue := seedOrgAndQueue(t, s)
	if _, err := s.Pool.Exec(ctx, `UPDATE cadelora.org_entitlements SET cap_mode='soft_cap', included_worker_seconds=0 WHERE org_id=$1::uuid`, zeroOrg); err != nil {
		t.Fatal(err)
	}
	zeroJob, err := s.AdmitJob(ctx, zeroOrg, zeroQueue, "echo", nil, "zero-rate")
	if err != nil {
		t.Fatal(err)
	}
	s.Budget.SetOverageCentsPerMinute(0)
	tx, _ := s.Pool.Begin(ctx)
	if err := s.Budget.RecordUsage(ctx, tx, zeroOrg, zeroJob.ID, "", "included_allowance", 60, 0); err != nil {
		tx.Rollback(ctx)
		t.Fatal(err)
	}
	if err := tx.Commit(ctx); err != nil {
		t.Fatal(err)
	}
	var zeroBilled int64
	_ = s.Pool.QueryRow(ctx, `SELECT billed_cents FROM cadelora.usage_rollups WHERE org_id=$1::uuid AND period_month=date_trunc('month', now())::date`, zeroOrg).Scan(&zeroBilled)
	if zeroBilled != 0 {
		t.Fatalf("zero rate billed = %d", zeroBilled)
	}

	// Concurrent completions do not lose overage.
	s.Budget.SetOverageCentsPerMinute(1)
	concOrg, concQueue := seedOrgAndQueue(t, s)
	if _, err := s.Pool.Exec(ctx, `UPDATE cadelora.org_entitlements SET cap_mode='soft_cap', included_worker_seconds=0 WHERE org_id=$1::uuid`, concOrg); err != nil {
		t.Fatal(err)
	}
	concJob, err := s.AdmitJob(ctx, concOrg, concQueue, "echo", nil, "conc-over")
	if err != nil {
		t.Fatal(err)
	}
	var wg sync.WaitGroup
	errs := make(chan error, 2)
	for i := 0; i < 2; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			tx, err := s.Pool.Begin(ctx)
			if err != nil {
				errs <- err
				return
			}
			if err := s.Budget.RecordUsage(ctx, tx, concOrg, concJob.ID, "", "included_allowance", 30, 0); err != nil {
				tx.Rollback(ctx)
				errs <- err
				return
			}
			errs <- tx.Commit(ctx)
		}()
	}
	wg.Wait()
	close(errs)
	for err := range errs {
		if err != nil {
			t.Fatal(err)
		}
	}
	_ = s.Pool.QueryRow(ctx, `SELECT used_worker_seconds, billed_cents, overage_seconds FROM cadelora.usage_rollups WHERE org_id=$1::uuid AND period_month=date_trunc('month', now())::date`, concOrg).Scan(&used, &billed, &over)
	if used != 60 || over != 60 || billed != 1 {
		t.Fatalf("concurrent overage used=%d over=%d billed=%d", used, over, billed)
	}
}
