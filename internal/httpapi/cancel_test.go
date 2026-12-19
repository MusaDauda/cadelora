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
	"time"

	"github.com/MusaDauda/cadelora/internal/config"
	"github.com/MusaDauda/cadelora/internal/store/postgres"
	"github.com/google/uuid"
)

func TestCancelRunAndMCPTools(t *testing.T) {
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
	orgID, queueID := uuid.NewString(), uuid.NewString()
	if _, err := pool.Exec(ctx, `INSERT INTO cadelora.orgs (org_id,name,slug) VALUES ($1::uuid,'Acme','acme')`, orgID); err != nil {
		t.Fatal(err)
	}
	if _, err := pool.Exec(ctx, `INSERT INTO cadelora.queues (queue_id,org_id,name) VALUES ($1::uuid,$2::uuid,'default')`, queueID, orgID); err != nil {
		t.Fatal(err)
	}
	if _, err := pool.Exec(ctx, `INSERT INTO cadelora.org_entitlements (org_id) VALUES ($1::uuid) ON CONFLICT DO NOTHING`, orgID); err != nil {
		t.Fatal(err)
	}
	cfg := config.Config{ConsoleOrigin: "https://cadelora.test", ArtifactDir: t.TempDir(), EncryptionKey: "0102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f20"}
	devSrv := NewWithAuth(cfg, store, orgAuth{orgID: orgID, role: "developer"}).Handler()
	viewerSrv := NewWithAuth(cfg, store, orgAuth{orgID: orgID, role: "viewer"}).Handler()

	createJob := func() string {
		rec := httptest.NewRecorder()
		devSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/jobs", strings.NewReader(`{"queueId":"`+queueID+`","task":"echo"}`)))
		if rec.Code != 201 {
			t.Fatalf("create job = %d %s", rec.Code, rec.Body.String())
		}
		var out struct {
			ID string `json:"id"`
		}
		_ = json.Unmarshal(rec.Body.Bytes(), &out)
		if out.ID == "" {
			t.Fatalf("create job body = %s", rec.Body.String())
		}
		return out.ID
	}
	call := func(h http.Handler, method, path, body, token string) (*httptest.ResponseRecorder, map[string]any) {
		req := httptest.NewRequest(method, path, strings.NewReader(body))
		if body != "" {
			req.Header.Set("Content-Type", "application/json")
		}
		if token != "" {
			req.Header.Set("Authorization", "Bearer "+token)
		}
		rec := httptest.NewRecorder()
		h.ServeHTTP(rec, req)
		var out map[string]any
		_ = json.Unmarshal(rec.Body.Bytes(), &out)
		return rec, out
	}

	// Waiting run cancels cleanly with audit + event; repeat returns 409.
	jobID := createJob()
	rec, _ := call(viewerSrv, http.MethodPost, "/api/v1/runs/"+jobID+"/cancel", `{}`, "")
	if rec.Code != 403 {
		t.Fatalf("viewer cancel = %d loc=%q body=%q", rec.Code, rec.Header().Get("Location"), rec.Body.String())
	}
	rec, out := call(devSrv, http.MethodPost, "/api/v1/runs/"+jobID+"/cancel", `{"reason":"test cancel"}`, "")
	if rec.Code != 200 || out["job"].(map[string]any)["status"] != "cancelled" {
		t.Fatalf("cancel = %d %v", rec.Code, out)
	}
	var audits, events int
	_ = pool.QueryRow(ctx, `SELECT count(*) FROM cadelora.audit_log WHERE org_id=$1::uuid AND action='run.cancelled' AND target_id=$2`, orgID, jobID).Scan(&audits)
	_ = pool.QueryRow(ctx, `SELECT count(*) FROM cadelora.events WHERE job_id=$1::uuid AND type='run.cancelled'`, jobID).Scan(&events)
	if audits != 1 || events != 1 {
		t.Fatalf("cancel audit=%d events=%d", audits, events)
	}
	rec, _ = call(devSrv, http.MethodPost, "/api/v1/runs/"+jobID+"/cancel", `{}`, "")
	if rec.Code != 409 || !strings.Contains(rec.Body.String(), "RUN_NOT_CANCELLABLE") {
		t.Fatalf("second cancel = %d %s", rec.Code, rec.Body.String())
	}

	// Running attempt is cancelled and its budget reservation released.
	runningJob := createJob()
	a, err := store.ClaimWork(ctx, queueID, "w-1", time.Minute)
	if err != nil {
		t.Fatal(err)
	}
	if err := store.StartAttempt(ctx, a.AttemptID, a.FencingToken); err != nil {
		t.Fatal(err)
	}
	rec, out = call(devSrv, http.MethodPost, "/api/v1/runs/"+runningJob+"/cancel", `{}`, "")
	if rec.Code != 200 || out["job"].(map[string]any)["status"] != "cancelled" {
		t.Fatalf("running cancel = %d %v", rec.Code, out)
	}
	var attemptStatus string
	_ = pool.QueryRow(ctx, `SELECT status FROM cadelora.attempts WHERE attempt_id=$1::uuid`, a.AttemptID).Scan(&attemptStatus)
	if attemptStatus != "cancelled" {
		t.Fatalf("attempt status = %q", attemptStatus)
	}
	var reservations int
	_ = pool.QueryRow(ctx, `SELECT count(*) FROM cadelora.run_budget_reservations WHERE job_id=$1::uuid`, runningJob).Scan(&reservations)
	if reservations != 0 {
		t.Fatalf("reservations after cancel = %d", reservations)
	}

	// Cancelling a running attempt records usage for the time it ran.
	var cancelUsage int
	_ = pool.QueryRow(ctx, `SELECT count(*) FROM cadelora.usage_events WHERE org_id=$1::uuid AND job_id=$2::uuid`, orgID, runningJob).Scan(&cancelUsage)
	if cancelUsage != 1 {
		t.Fatalf("cancel usage events = %d", cancelUsage)
	}

	// Pending action blocks cancellation.
	heldJob := createJob()
	if _, err := store.CreateAction(ctx, orgID, heldJob, "confirm-1", "confirm_delivery", "Confirm delivery", nil); err != nil {
		t.Fatal(err)
	}
	rec, _ = call(devSrv, http.MethodPost, "/api/v1/runs/"+heldJob+"/cancel", `{}`, "")
	if rec.Code != 409 {
		t.Fatalf("held cancel = %d", rec.Code)
	}

	// Cross-org cancel returns 404.
	orgBSrv := NewWithAuth(cfg, store, orgAuth{orgID: uuid.NewString(), role: "operator"}).Handler()
	rec, _ = call(orgBSrv, http.MethodPost, "/api/v1/runs/"+heldJob+"/cancel", `{}`, "")
	if rec.Code != 404 {
		t.Fatalf("cross-org cancel = %d", rec.Code)
	}

	// MCP: cancel_run (write scope), wait_for_run, preview_schedule.
	key, err := store.CreateAPIKey(ctx, orgID, "cancel-test", "user_a")
	if err != nil {
		t.Fatal(err)
	}
	readOnly, err := store.CreateAPIKeyWithOptions(ctx, orgID, "cancel-ro", "user_a", []string{"mcp:read"}, nil)
	if err != nil {
		t.Fatal(err)
	}
	mcpJob, err := store.AdmitJob(ctx, orgID, queueID, "echo", nil, uuid.NewString())
	if err != nil {
		t.Fatal(err)
	}
	mcpCall := func(token, body string) map[string]any {
		req := httptest.NewRequest(http.MethodPost, "/mcp", strings.NewReader(body))
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("Authorization", "Bearer "+token)
		rec := httptest.NewRecorder()
		devSrv.ServeHTTP(rec, req)
		if rec.Code != 200 {
			t.Fatalf("mcp = %d %s", rec.Code, rec.Body.String())
		}
		var out map[string]any
		_ = json.Unmarshal(rec.Body.Bytes(), &out)
		res, _ := out["result"].(map[string]any)
		return res
	}
	if res := mcpCall(readOnly.Token, `{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"cancel_run","arguments":{"run_id":"`+mcpJob.ID+`"}}}`); res["isError"] != true {
		t.Fatalf("read-only cancel_run = %v", res)
	}
	if res := mcpCall(key.Token, `{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"cancel_run","arguments":{"run_id":"`+mcpJob.ID+`","reason":"mcp cancel"}}}`); res["isError"] == true {
		t.Fatalf("cancel_run = %v", res)
	}
	res := mcpCall(key.Token, `{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"wait_for_run","arguments":{"run_id":"`+mcpJob.ID+`","timeout_seconds":2}}}`)
	sc, _ := res["structuredContent"].(map[string]any)
	if res["isError"] == true || sc["timedOut"] != false || sc["run"].(map[string]any)["status"] != "cancelled" {
		t.Fatalf("wait_for_run = %v", res)
	}
	// wait_for_run times out on a run that is still waiting.
	res = mcpCall(key.Token, `{"jsonrpc":"2.0","id":6,"method":"tools/call","params":{"name":"wait_for_run","arguments":{"run_id":"`+heldJob+`","timeout_seconds":1}}}`)
	sc, _ = res["structuredContent"].(map[string]any)
	if res["isError"] == true || sc["timedOut"] != true {
		t.Fatalf("wait_for_run timeout = %v", res)
	}
	res = mcpCall(key.Token, `{"jsonrpc":"2.0","id":4,"method":"tools/call","params":{"name":"preview_schedule","arguments":{"cron":"0 9 * * 1-5","timezone":"UTC"}}}`)
	sc, _ = res["structuredContent"].(map[string]any)
	if res["isError"] == true || len(sc["nextRuns"].([]any)) != 5 {
		t.Fatalf("preview_schedule = %v", res)
	}
	res = mcpCall(key.Token, `{"jsonrpc":"2.0","id":5,"method":"tools/call","params":{"name":"preview_schedule","arguments":{"cron":"not a cron"}}}`)
	if res["isError"] != true {
		t.Fatalf("bad cron preview = %v", res)
	}
}
