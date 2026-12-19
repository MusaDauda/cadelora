package postgres

import (
	"context"
	"errors"
	"os"
	"path/filepath"
	"sort"
	"testing"
	"time"

	"github.com/MusaDauda/cadelora/internal/billing"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5/pgxpool"
)

func testStore(t *testing.T) *Store {
	t.Helper()
	url := os.Getenv("TEST_DATABASE_URL")
	if url == "" {
		t.Skip("TEST_DATABASE_URL not set")
	}
	ctx := context.Background()
	pool, err := OpenPool(ctx, url)
	if err != nil {
		t.Fatalf("connect: %v", err)
	}
	t.Cleanup(pool.Close)
	lockDB(t, pool)

	if _, err := pool.Exec(ctx, `DROP SCHEMA IF EXISTS cadelora CASCADE`); err != nil {
		t.Fatalf("drop schema: %v", err)
	}
	files, err := filepath.Glob(filepath.Join("..", "..", "..", "migrations", "*.sql"))
	if err != nil {
		t.Fatalf("migrations glob: %v", err)
	}
	sort.Strings(files)
	for _, f := range files {
		sql, err := os.ReadFile(f)
		if err != nil {
			t.Fatalf("read %s: %v", f, err)
		}
		if _, err := pool.Exec(ctx, string(sql)); err != nil {
			t.Fatalf("apply %s: %v", f, err)
		}
	}
	return &Store{Pool: pool, Budget: billing.New(pool)}
}

func lockDB(t *testing.T, pool *pgxpool.Pool) {
	t.Helper()
	ctx := context.Background()
	conn, err := pool.Acquire(ctx)
	if err != nil {
		t.Fatalf("acquire lock connection: %v", err)
	}
	if _, err := conn.Exec(ctx, `SELECT pg_advisory_lock(742020)`); err != nil {
		conn.Release()
		t.Fatalf("acquire db test lock: %v", err)
	}
	t.Cleanup(func() {
		_, _ = conn.Exec(ctx, `SELECT pg_advisory_unlock(742020)`)
		conn.Release()
	})
}

func seedOrgAndQueue(t *testing.T, s *Store) (string, string) {
	t.Helper()
	ctx := context.Background()
	orgID, queueID := uuid.NewString(), uuid.NewString()
	if _, err := s.Pool.Exec(ctx, `INSERT INTO cadelora.orgs (org_id, name, slug) VALUES ($1::uuid, 'Acme', $2)`, orgID, "acme-"+orgID[:8]); err != nil {
		t.Fatalf("seed org: %v", err)
	}
	if _, err := s.Pool.Exec(ctx, `INSERT INTO cadelora.queues (queue_id, org_id, name) VALUES ($1::uuid, $2::uuid, 'payments')`, queueID, orgID); err != nil {
		t.Fatalf("seed queue: %v", err)
	}
	if _, err := s.Pool.Exec(ctx, `INSERT INTO cadelora.org_entitlements (org_id) VALUES ($1::uuid) ON CONFLICT DO NOTHING`, orgID); err != nil {
		t.Fatalf("seed entitlement: %v", err)
	}
	return orgID, queueID
}

func TestFencedRunLifecycle(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	orgID, queueID := seedOrgAndQueue(t, s)

	job, err := s.AdmitJob(ctx, orgID, queueID, "send_invoice", []byte(`{"invoice":"inv_1"}`), "idem-1")
	if err != nil {
		t.Fatalf("admit: %v", err)
	}
	if job.Status != "ready" {
		t.Fatalf("job status = %q, want ready", job.Status)
	}
	replay, err := s.AdmitJob(ctx, orgID, queueID, "send_invoice", []byte(`{"invoice":"inv_1"}`), "idem-1")
	if err != nil {
		t.Fatalf("idempotent admit: %v", err)
	}
	if replay.ID != job.ID {
		t.Fatalf("idempotent admit created a new job: %s != %s", replay.ID, job.ID)
	}

	a, err := s.ClaimWork(ctx, queueID, "worker-1", time.Minute)
	if err != nil {
		t.Fatalf("claim: %v", err)
	}
	if a.JobID != job.ID || a.AttemptNo != 1 || a.FencingToken <= 0 {
		t.Fatalf("unexpected assignment: %+v", a)
	}
	if _, err := s.ClaimWork(ctx, queueID, "worker-2", time.Minute); !errors.Is(err, ErrNoWork) {
		t.Fatalf("second claim err = %v, want ErrNoWork", err)
	}

	if err := s.StartAttempt(ctx, a.AttemptID, a.FencingToken+999); !errors.Is(err, ErrStaleFence) {
		t.Fatalf("stale start err = %v, want ErrStaleFence", err)
	}
	if err := s.StartAttempt(ctx, a.AttemptID, a.FencingToken); err != nil {
		t.Fatalf("start: %v", err)
	}
	expires, err := s.Heartbeat(ctx, a.AttemptID, a.FencingToken, 2*time.Minute)
	if err != nil {
		t.Fatalf("heartbeat: %v", err)
	}
	if !expires.After(time.Now()) {
		t.Fatalf("lease did not extend: %v", expires)
	}

	if _, err := s.CompleteAttempt(ctx, a.AttemptID, a.FencingToken+999, true, "", ""); !errors.Is(err, ErrStaleFence) {
		t.Fatalf("stale complete err = %v, want ErrStaleFence", err)
	}
	done, err := s.CompleteAttempt(ctx, a.AttemptID, a.FencingToken, true, "", "")
	if err != nil {
		t.Fatalf("complete: %v", err)
	}
	if done.Status != "succeeded" {
		t.Fatalf("job status = %q, want succeeded", done.Status)
	}
}

func TestFailedAttemptRetriesUntilDead(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	orgID, queueID := seedOrgAndQueue(t, s)

	job, err := s.AdmitJob(ctx, orgID, queueID, "send_invoice", nil, "idem-retry")
	if err != nil {
		t.Fatalf("admit: %v", err)
	}
	for attempt := 1; attempt <= job.MaxAttempts; attempt++ {
		a, err := s.ClaimWork(ctx, queueID, "worker-1", time.Minute)
		if err != nil {
			t.Fatalf("claim attempt %d: %v", attempt, err)
		}
		if err := s.StartAttempt(ctx, a.AttemptID, a.FencingToken); err != nil {
			t.Fatalf("start attempt %d: %v", attempt, err)
		}
		updated, err := s.CompleteAttempt(ctx, a.AttemptID, a.FencingToken, false, "provider_error", "boom")
		if err != nil {
			t.Fatalf("complete attempt %d: %v", attempt, err)
		}
		if attempt < job.MaxAttempts && updated.Status != "retry_wait" {
			t.Fatalf("attempt %d job status = %q, want retry_wait", attempt, updated.Status)
		}
		if attempt == job.MaxAttempts && updated.Status != "dead_lettered" {
			t.Fatalf("final job status = %q, want dead_lettered", updated.Status)
		}
	}
}

func TestReaperRequeuesExpiredLeaseAndCompleteIsIdempotent(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	orgID, queueID := seedOrgAndQueue(t, s)
	job, err := s.AdmitJob(ctx, orgID, queueID, "task_reap", nil, "reap-1")
	if err != nil {
		t.Fatalf("admit: %v", err)
	}
	a, err := s.ClaimWork(ctx, queueID, "w-1", time.Second)
	if err != nil {
		t.Fatalf("claim: %v", err)
	}
	if err := s.StartAttempt(ctx, a.AttemptID, a.FencingToken); err != nil {
		t.Fatalf("start: %v", err)
	}
	if _, err := s.Pool.Exec(ctx, `UPDATE cadelora.attempts SET lease_expires_at = now() - interval '1 minute' WHERE attempt_id = $1::uuid`, a.AttemptID); err != nil {
		t.Fatalf("expire lease: %v", err)
	}
	n, err := s.ReapExpiredLeases(ctx, 10)
	if err != nil || n != 1 {
		t.Fatalf("reaper n=%d err=%v", n, err)
	}
	j, err := s.GetJob(ctx, job.ID)
	if err != nil || j.Status != "retry_wait" {
		t.Fatalf("job after reap = %+v, err=%v", j, err)
	}
	a2, err := s.ClaimWork(ctx, queueID, "w-2", time.Minute)
	if err != nil {
		t.Fatalf("claim after reap: %v", err)
	}
	if err := s.StartAttempt(ctx, a2.AttemptID, a2.FencingToken); err != nil {
		t.Fatalf("start after reap: %v", err)
	}
	done, err := s.CompleteAttempt(ctx, a2.AttemptID, a2.FencingToken, true, "", "")
	if err != nil || done.Status != "succeeded" {
		t.Fatalf("complete: job=%+v err=%v", done, err)
	}
	// Retry of the same completion must be a no-op success.
	again, err := s.CompleteAttempt(ctx, a2.AttemptID, a2.FencingToken, true, "", "")
	if err != nil || again.Status != "succeeded" {
		t.Fatalf("idempotent complete: job=%+v err=%v", again, err)
	}
	var events, rollups int
	if err := s.Pool.QueryRow(ctx, `SELECT count(*) FROM cadelora.usage_events WHERE job_id=$1::uuid`, job.ID).Scan(&events); err != nil {
		t.Fatalf("usage events: %v", err)
	}
	if err := s.Pool.QueryRow(ctx, `SELECT count(*) FROM cadelora.usage_rollups WHERE org_id=$1::uuid`, orgID).Scan(&rollups); err != nil {
		t.Fatalf("usage rollups: %v", err)
	}
	if events == 0 || rollups == 0 {
		t.Fatalf("usage not recorded: events=%d rollups=%d", events, rollups)
	}
}

func TestReaperHoldsStartedWebhookForAction(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	orgID, queueID := seedOrgAndQueue(t, s)
	if _, err := s.AdmitJob(ctx, orgID, queueID, "webhook.deliver", []byte(`{"url":"https://example.com/hook"}`), "reap-webhook"); err != nil {
		t.Fatal(err)
	}
	a, err := s.ClaimWork(ctx, queueID, "w-1", 30*time.Second)
	if err != nil {
		t.Fatal(err)
	}
	if err := s.StartAttempt(ctx, a.AttemptID, a.FencingToken); err != nil {
		t.Fatal(err)
	}
	if err := s.AppendAttemptLog(ctx, a.AttemptID, a.FencingToken, "info", "handler started"); err != nil {
		t.Fatal(err)
	}
	if err := s.AppendAttemptLog(ctx, a.AttemptID, a.FencingToken+1, "info", "stale"); !errors.Is(err, ErrStaleFence) {
		t.Fatalf("stale log err = %v", err)
	}
	if _, err := s.Pool.Exec(ctx, `UPDATE cadelora.attempts SET lease_expires_at = now() - interval '1 minute' WHERE attempt_id=$1::uuid`, a.AttemptID); err != nil {
		t.Fatal(err)
	}
	n, err := s.ReapExpiredLeases(ctx, 10)
	if err != nil || n != 1 {
		t.Fatalf("reap n=%d err=%v", n, err)
	}
	job, _ := s.GetJobForOrg(ctx, a.JobID, orgID)
	if job.Status != "held" {
		t.Fatalf("job status = %s, want held", job.Status)
	}
	actions, _ := s.ListActionsForJob(ctx, a.JobID)
	if len(actions) != 1 || actions[0].Status != "pending" || actions[0].Kind != "unknown_external_action" {
		t.Fatalf("actions = %+v", actions)
	}
	if _, err := s.ResolveAction(ctx, orgID, actions[0].ID, "absent", "operator_1", "receiver did not see it"); err != nil {
		t.Fatal(err)
	}
	job, _ = s.GetJobForOrg(ctx, a.JobID, orgID)
	if job.Status != "ready" {
		t.Fatalf("job after absent = %s, want ready", job.Status)
	}
	if _, err := s.ClaimWork(ctx, queueID, "w-2", 30*time.Second); err != nil {
		t.Fatalf("replay claim: %v", err)
	}
	logs, err := s.ListLogs(ctx, a.JobID, 10)
	if err != nil || len(logs) != 1 || logs[0].Line != "handler started" {
		t.Fatalf("logs = %+v err=%v", logs, err)
	}
}

func TestClaimWorkAnySpansQueues(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	org1, q1 := seedOrgAndQueue(t, s)
	org2, q2 := seedOrgAndQueue(t, s)
	job1, err := s.AdmitJob(ctx, org1, q1, "echo", nil, "any-1")
	if err != nil {
		t.Fatal(err)
	}
	job2, err := s.AdmitJob(ctx, org2, q2, "echo", nil, "any-2")
	if err != nil {
		t.Fatal(err)
	}
	a1, err := s.ClaimWorkAny(ctx, "worker-1", time.Minute)
	if err != nil || a1.JobID != job1.ID {
		t.Fatalf("first any claim = %+v err=%v", a1, err)
	}
	a2, err := s.ClaimWorkAny(ctx, "worker-2", time.Minute)
	if err != nil || a2.JobID != job2.ID {
		t.Fatalf("second any claim = %+v err=%v", a2, err)
	}
	if _, err := s.ClaimWorkAny(ctx, "worker-3", time.Minute); !errors.Is(err, ErrNoWork) {
		t.Fatalf("empty any claim err = %v, want ErrNoWork", err)
	}
}

func TestClaimWorkAnySkipsBudgetBlockedWorkspace(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	blockedOrg, blockedQueue := seedOrgAndQueue(t, s)
	openOrg, openQueue := seedOrgAndQueue(t, s)
	for i := 0; i < 25; i++ {
		if _, err := s.AdmitJob(ctx, blockedOrg, blockedQueue, "echo", nil, uuid.NewString()); err != nil {
			t.Fatal(err)
		}
	}
	if _, err := s.Pool.Exec(ctx, `UPDATE cadelora.org_entitlements SET state='blocked' WHERE org_id=$1::uuid`, blockedOrg); err != nil {
		t.Fatal(err)
	}
	openJob, err := s.AdmitJob(ctx, openOrg, openQueue, "echo", nil, uuid.NewString())
	if err != nil {
		t.Fatal(err)
	}
	a, err := s.ClaimWorkAny(ctx, "worker-1", time.Minute)
	if err != nil || a.JobID != openJob.ID {
		t.Fatalf("any claim = %+v err=%v, want open workspace job %s", a, err, openJob.ID)
	}
	if _, err := s.ClaimWorkAny(ctx, "worker-2", time.Minute); !errors.Is(err, billing.ErrBlocked) {
		t.Fatalf("second any claim err = %v, want ErrBlocked", err)
	}
	if _, err := s.ClaimWork(ctx, "", "worker-3", time.Minute); err == nil {
		t.Fatal("ClaimWork accepted empty queue id")
	}
}
