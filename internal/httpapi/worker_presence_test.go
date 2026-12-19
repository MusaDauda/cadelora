package httpapi

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"sort"
	"strings"
	"testing"

	"github.com/MusaDauda/cadelora/internal/config"
	"github.com/MusaDauda/cadelora/internal/store/postgres"
	"github.com/google/uuid"
)

func TestWorkerPresenceAndQueueScopedToken(t *testing.T) {
	dbURL := os.Getenv("TEST_DATABASE_URL")
	if dbURL == "" {
		t.Skip("TEST_DATABASE_URL not set")
	}
	ctx := context.Background()
	pool, err := postgres.OpenPool(ctx, dbURL)
	if err != nil {
		t.Fatal(err)
	}
	defer pool.Close()
	lockConn, err := pool.Acquire(ctx)
	if err != nil {
		t.Fatal(err)
	}
	if _, err := lockConn.Exec(ctx, `SELECT pg_advisory_lock(742020)`); err != nil {
		lockConn.Release()
		t.Fatal(err)
	}
	defer func() {
		_, _ = lockConn.Exec(ctx, `SELECT pg_advisory_unlock(742020)`)
		lockConn.Release()
	}()
	if _, err := pool.Exec(ctx, `DROP SCHEMA IF EXISTS cadelora CASCADE`); err != nil {
		t.Fatal(err)
	}
	files, _ := filepath.Glob(filepath.Join("..", "..", "migrations", "*.sql"))
	sort.Strings(files)
	for _, f := range files {
		sql, err := os.ReadFile(f)
		if err != nil {
			t.Fatal(err)
		}
		if _, err := pool.Exec(ctx, string(sql)); err != nil {
			t.Fatalf("migration %s: %v", f, err)
		}
	}
	store, err := postgres.Open(ctx, dbURL)
	if err != nil {
		t.Fatal(err)
	}
	defer store.Close()
	orgA, orgB := uuid.NewString(), uuid.NewString()
	queueA, queueA2, queueB := uuid.NewString(), uuid.NewString(), uuid.NewString()
	if _, err := pool.Exec(ctx, `INSERT INTO cadelora.orgs (org_id,name,slug) VALUES ($1::uuid,'A','a'),($2::uuid,'B','b')`, orgA, orgB); err != nil {
		t.Fatal(err)
	}
	if _, err := pool.Exec(ctx, `INSERT INTO cadelora.queues (queue_id,org_id,name) VALUES ($1::uuid,$2::uuid,'qa'),($3::uuid,$4::uuid,'qa2'),($5::uuid,$6::uuid,'qb')`, queueA, orgA, queueA2, orgA, queueB, orgB); err != nil {
		t.Fatal(err)
	}
	if _, err := pool.Exec(ctx, `INSERT INTO cadelora.org_entitlements (org_id) VALUES ($1::uuid),($2::uuid) ON CONFLICT DO NOTHING`, orgA, orgB); err != nil {
		t.Fatal(err)
	}
	cfg := config.Config{ConsoleOrigin: "https://cadelora.test", WorkerToken: "global-worker-token", ArtifactDir: t.TempDir(), EncryptionKey: "0102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f20"}
	adminSrv := NewWithAuth(cfg, store, orgAuth{orgID: orgA, role: "admin"}).Handler()
	adminBSrv := NewWithAuth(cfg, store, orgAuth{orgID: orgB, role: "admin"}).Handler()
	devSrv := NewWithAuth(cfg, store, orgAuth{orgID: orgA, role: "developer"}).Handler()
	call := func(h http.Handler, method, path, body string, headers map[string]string) (*httptest.ResponseRecorder, map[string]any) {
		req := httptest.NewRequest(method, path, strings.NewReader(body))
		if body != "" {
			req.Header.Set("Content-Type", "application/json")
		}
		for k, v := range headers {
			req.Header.Set(k, v)
		}
		rec := httptest.NewRecorder()
		h.ServeHTTP(rec, req)
		var out map[string]any
		_ = json.Unmarshal(rec.Body.Bytes(), &out)
		return rec, out
	}

	rec, out := call(adminSrv, http.MethodPost, "/api/v1/worker-tokens", `{"name":"bad","queueId":"not-a-uuid"}`, nil)
	if rec.Code != 400 {
		t.Fatalf("invalid queue token = %d %v", rec.Code, out)
	}
	rec, _ = call(adminSrv, http.MethodPost, "/api/v1/worker-tokens", `{"name":"foreign","queueId":"`+queueB+`"}`, nil)
	if rec.Code != 404 {
		t.Fatalf("foreign queue token = %d, want 404", rec.Code)
	}
	rec, out = call(adminSrv, http.MethodPost, "/api/v1/worker-tokens", `{"name":"qa2-only","queueId":"`+queueA2+`"}`, nil)
	token, _ := out["token"].(string)
	wt, _ := out["workerToken"].(map[string]any)
	if rec.Code != 201 || token == "" || wt["queueId"] != queueA2 || wt["queueName"] != "qa2" {
		t.Fatalf("scoped token = %d %v", rec.Code, out)
	}
	rec, out = call(adminSrv, http.MethodGet, "/api/v1/worker-tokens", "", nil)
	listed := out["workerTokens"].([]any)[0].(map[string]any)
	if rec.Code != 200 || listed["queueId"] != queueA2 || listed["queueName"] != "qa2" {
		t.Fatalf("listed scoped token = %d %v", rec.Code, out)
	}

	workerHeaders := map[string]string{"X-Worker-Token": token}
	globalHeaders := map[string]string{"X-Worker-Token": "global-worker-token"}
	rec, out = call(adminSrv, http.MethodPost, "/api/v1/workers/heartbeat", `{"workerId":"w-scoped"}`, workerHeaders)
	if rec.Code != 200 || out["status"] != "active" {
		t.Fatalf("heartbeat = %d %v", rec.Code, out)
	}
	rec, out = call(adminSrv, http.MethodPost, "/api/v1/workers/heartbeat", `{"workerId":""}`, workerHeaders)
	if rec.Code != 400 {
		t.Fatalf("empty worker heartbeat = %d %v", rec.Code, out)
	}
	rec, out = call(adminSrv, http.MethodPost, "/api/v1/workers/heartbeat", `{"workerId":"global-hb","orgId":"`+orgA+`"}`, globalHeaders)
	if rec.Code != 200 || out["status"] != "active" {
		t.Fatalf("global heartbeat = %d %v", rec.Code, out)
	}
	rec, _ = call(adminSrv, http.MethodPost, "/api/v1/workers/heartbeat", `{"workerId":"global-hb","orgId":"`+orgA+`","queueId":"bad"}`, globalHeaders)
	if rec.Code != 400 {
		t.Fatalf("bad heartbeat queue = %d, want 400", rec.Code)
	}
	rec, _ = call(adminSrv, http.MethodPost, "/api/v1/workers/heartbeat", `{"workerId":"global-hb","orgId":"`+orgA+`","queueId":"`+queueB+`"}`, globalHeaders)
	if rec.Code != 404 {
		t.Fatalf("foreign heartbeat queue = %d, want 404", rec.Code)
	}
	rec, out = call(adminSrv, http.MethodGet, "/api/v1/workers", "", nil)
	workers := out["workers"].([]any)
	var scopedWorker map[string]any
	for _, raw := range workers {
		w := raw.(map[string]any)
		if w["id"] == "w-scoped" {
			scopedWorker = w
		}
	}
	if rec.Code != 200 || scopedWorker == nil || scopedWorker["status"] != "idle" || scopedWorker["queueName"] != "qa2" {
		t.Fatalf("workers list = %d %v", rec.Code, out)
	}
	rec, out = call(adminBSrv, http.MethodGet, "/api/v1/workers", "", nil)
	if rec.Code != 200 || len(out["workers"].([]any)) != 0 {
		t.Fatalf("cross-org workers = %d %v", rec.Code, out)
	}

	jobA, err := store.AdmitJob(ctx, orgA, queueA, "echo", nil, "presence-a")
	if err != nil {
		t.Fatal(err)
	}
	jobA2, err := store.AdmitJob(ctx, orgA, queueA2, "echo", nil, "presence-a2")
	if err != nil {
		t.Fatal(err)
	}
	rec, out = call(adminSrv, http.MethodPost, "/api/v1/workers/claim", `{"workerId":"w-scoped","queueId":"`+queueA+`"}`, workerHeaders)
	if rec.Code != 403 || !strings.Contains(rec.Body.String(), "WORKER_QUEUE_SCOPE") {
		t.Fatalf("cross-queue claim = %d %v", rec.Code, out)
	}
	rec, out = call(adminSrv, http.MethodPost, "/api/v1/workers/claim", `{"workerId":"w-scoped"}`, workerHeaders)
	work, _ := out["work"].(map[string]any)
	if rec.Code != 200 || work == nil || work["jobId"] != jobA2.ID || work["orgId"] != orgA {
		t.Fatalf("scoped claim = %d %v", rec.Code, out)
	}

	rec, _ = call(devSrv, http.MethodPost, "/api/v1/workers/w-scoped/drain", "", nil)
	if rec.Code != 403 {
		t.Fatalf("developer drain = %d, want 403", rec.Code)
	}
	rec, _ = call(adminSrv, http.MethodPost, "/api/v1/workers/w-scoped/drain", "", nil)
	if rec.Code != 200 {
		t.Fatalf("admin drain = %d", rec.Code)
	}
	rec, out = call(adminSrv, http.MethodPost, "/api/v1/workers/heartbeat", `{"workerId":"w-scoped"}`, workerHeaders)
	if rec.Code != 200 || out["status"] != "draining" {
		t.Fatalf("heartbeat while draining = %d %v", rec.Code, out)
	}
	rec, out = call(adminSrv, http.MethodPost, "/api/v1/workers/claim", `{"workerId":"w-scoped"}`, workerHeaders)
	if rec.Code != 200 || out["work"] != nil {
		t.Fatalf("claim while draining = %d %v", rec.Code, out)
	}
	rec, _ = call(adminBSrv, http.MethodPost, "/api/v1/workers/w-scoped/drain", "", nil)
	if rec.Code != 404 {
		t.Fatalf("cross-org drain = %d, want 404", rec.Code)
	}
	if _, err := store.AdmitJob(ctx, orgA, queueA2, "echo", nil, "presence-resume"); err != nil {
		t.Fatal(err)
	}
	rec, _ = call(adminSrv, http.MethodPost, "/api/v1/workers/w-scoped/resume", "", nil)
	if rec.Code != 200 {
		t.Fatalf("resume = %d", rec.Code)
	}
	rec, out = call(adminSrv, http.MethodPost, "/api/v1/workers/claim", `{"workerId":"w-scoped"}`, workerHeaders)
	if rec.Code != 200 || out["work"] == nil {
		t.Fatalf("claim after resume = %d %v", rec.Code, out)
	}
	rec, _ = call(adminSrv, http.MethodPost, "/api/v1/workers/w-scoped/stop", "", nil)
	if rec.Code != 200 {
		t.Fatalf("stop = %d", rec.Code)
	}
	if _, err := store.AdmitJob(ctx, orgA, queueA2, "echo", nil, "presence-stop"); err != nil {
		t.Fatal(err)
	}
	rec, out = call(adminSrv, http.MethodPost, "/api/v1/workers/claim", `{"workerId":"w-scoped"}`, workerHeaders)
	if rec.Code != 200 || out["work"] != nil {
		t.Fatalf("claim while stopped = %d %v", rec.Code, out)
	}
	rec, out = call(adminSrv, http.MethodPost, "/api/v1/workers/heartbeat", `{"workerId":"w-scoped"}`, workerHeaders)
	if rec.Code != 200 || out["status"] != "stopped" {
		t.Fatalf("heartbeat while stopped = %d %v", rec.Code, out)
	}
	_ = jobA
	var auditRows int
	if err := pool.QueryRow(ctx, `SELECT count(*) FROM cadelora.audit_log WHERE org_id=$1::uuid AND action IN ('worker.draining','worker.stopped','worker.resumed')`, orgA).Scan(&auditRows); err != nil {
		t.Fatal(err)
	}
	if auditRows != 3 {
		t.Fatalf("worker audit rows = %d, want 3", auditRows)
	}
}
