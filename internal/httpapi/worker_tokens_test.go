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

func TestWorkspaceWorkerTokens(t *testing.T) {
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
	queueA, queueB := uuid.NewString(), uuid.NewString()
	if _, err := pool.Exec(ctx, `INSERT INTO cadelora.orgs (org_id,name,slug) VALUES ($1::uuid,'A','a'),($2::uuid,'B','b')`, orgA, orgB); err != nil {
		t.Fatal(err)
	}
	if _, err := pool.Exec(ctx, `INSERT INTO cadelora.queues (queue_id,org_id,name) VALUES ($1::uuid,$2::uuid,'qa'),($3::uuid,$4::uuid,'qb')`, queueA, orgA, queueB, orgB); err != nil {
		t.Fatal(err)
	}
	if _, err := pool.Exec(ctx, `INSERT INTO cadelora.org_entitlements (org_id) VALUES ($1::uuid),($2::uuid) ON CONFLICT DO NOTHING`, orgA, orgB); err != nil {
		t.Fatal(err)
	}
	cfg := config.Config{ConsoleOrigin: "https://cadelora.test", WorkerToken: "global-worker-token", ArtifactDir: t.TempDir(), EncryptionKey: "0102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f20"}
	adminSrv := NewWithAuth(cfg, store, orgAuth{orgID: orgA, role: "admin"}).Handler()
	devSrv := NewWithAuth(cfg, store, orgAuth{orgID: orgA, role: "developer"}).Handler()
	key, err := store.CreateAPIKey(ctx, orgA, "wt", "user_a")
	if err != nil {
		t.Fatal(err)
	}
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

	rec, _ := call(devSrv, http.MethodPost, "/api/v1/worker-tokens", `{"name":"dev"}`, nil)
	if rec.Code != 403 {
		t.Fatalf("developer create worker token = %d", rec.Code)
	}
	rec, _ = call(adminSrv, http.MethodPost, "/api/v1/worker-tokens", `{"name":"ci"}`, map[string]string{"Authorization": "Bearer " + key.Token})
	if rec.Code != 403 {
		t.Fatalf("api key create worker token = %d", rec.Code)
	}
	rec, out := call(adminSrv, http.MethodPost, "/api/v1/worker-tokens", `{"name":"prod worker"}`, nil)
	token, _ := out["token"].(string)
	wt, _ := out["workerToken"].(map[string]any)
	tokenID, _ := wt["id"].(string)
	if rec.Code != 201 || !strings.HasPrefix(token, "cdlr_worker_") || tokenID == "" {
		t.Fatalf("create worker token = %d %v", rec.Code, out)
	}
	rec, out = call(adminSrv, http.MethodGet, "/api/v1/worker-tokens", "", nil)
	if rec.Code != 200 || len(out["workerTokens"].([]any)) != 1 {
		t.Fatalf("list worker tokens = %d %v", rec.Code, out)
	}

	jobA, err := store.AdmitJob(ctx, orgA, queueA, "echo", nil, "wt-a")
	if err != nil {
		t.Fatal(err)
	}
	if _, err := store.AdmitJob(ctx, orgB, queueB, "echo", nil, "wt-b"); err != nil {
		t.Fatal(err)
	}
	workerHeaders := map[string]string{"X-Worker-Token": token}
	// Workspace token claims only its own workspace's queue.
	rec, out = call(adminSrv, http.MethodPost, "/api/v1/workers/claim", "", nil)
	_ = rec
	rec, out = call(adminSrv, http.MethodPost, "/api/v1/workers/claim", `{"workerId":"w-1"}`, workerHeaders)
	work, _ := out["work"].(map[string]any)
	if rec.Code != 200 || work == nil || work["jobId"] != jobA.ID {
		t.Fatalf("workspace claim = %d %v", rec.Code, out)
	}
	attemptA, _ := work["attemptId"].(string)
	fenceA, _ := work["fencingToken"].(float64)
	rec, out = call(adminSrv, http.MethodPost, "/api/v1/workers/claim", `{"workerId":"w-2"}`, workerHeaders)
	if rec.Code != 200 || out["work"] != nil {
		t.Fatalf("second workspace claim = %d %v", rec.Code, out)
	}
	// Complete the org A attempt with the workspace token.
	rec, _ = call(adminSrv, http.MethodPost, "/api/v1/attempts/"+attemptA+"/start", `{"fencingToken":`+jsonNumber(fenceA)+`}`, workerHeaders)
	if rec.Code != 200 {
		t.Fatalf("workspace start = %d", rec.Code)
	}
	rec, _ = call(adminSrv, http.MethodPost, "/api/v1/attempts/"+attemptA+"/complete", `{"fencingToken":`+jsonNumber(fenceA)+`,"succeeded":true}`, workerHeaders)
	if rec.Code != 200 {
		t.Fatalf("workspace complete = %d", rec.Code)
	}
	// Global token claims org B; the org A workspace token cannot touch that attempt.
	globalHeaders := map[string]string{"X-Worker-Token": "global-worker-token"}
	rec, out = call(adminSrv, http.MethodPost, "/api/v1/workers/claim", `{"workerId":"global-1"}`, globalHeaders)
	workB, _ := out["work"].(map[string]any)
	if rec.Code != 200 || workB == nil {
		t.Fatalf("global claim = %d %v", rec.Code, out)
	}
	attemptB, _ := workB["attemptId"].(string)
	fenceB, _ := workB["fencingToken"].(float64)
	rec, _ = call(adminSrv, http.MethodPost, "/api/v1/attempts/"+attemptB+"/start", `{"fencingToken":`+jsonNumber(fenceB)+`}`, workerHeaders)
	if rec.Code != 404 {
		t.Fatalf("cross-org attempt start = %d, want 404", rec.Code)
	}
	rec, _ = call(adminSrv, http.MethodPost, "/api/v1/attempts/"+attemptB+"/start", `{"fencingToken":`+jsonNumber(fenceB)+`}`, globalHeaders)
	if rec.Code != 200 {
		t.Fatalf("global start = %d", rec.Code)
	}
	// Worker tokens cannot call normal workspace APIs.
	publicSrv := New(cfg, store).Handler()
	rec, _ = call(publicSrv, http.MethodGet, "/api/v1/jobs", "", workerHeaders)
	if rec.Code != 401 {
		t.Fatalf("worker token on jobs API = %d, want 401", rec.Code)
	}
	// Revocation takes effect immediately.
	rec, _ = call(adminSrv, http.MethodDelete, "/api/v1/worker-tokens/"+tokenID, "", nil)
	if rec.Code != 200 {
		t.Fatalf("revoke worker token = %d %s", rec.Code, rec.Body.String())
	}
	rec, _ = call(adminSrv, http.MethodPost, "/api/v1/workers/claim", `{"workerId":"w-3"}`, workerHeaders)
	if rec.Code != 401 || !strings.Contains(rec.Body.String(), "WORKER_UNAUTHENTICATED") {
		t.Fatalf("revoked worker token = %d %s", rec.Code, rec.Body.String())
	}
}

func jsonNumber(v float64) string {
	b, _ := json.Marshal(int64(v))
	return string(b)
}
