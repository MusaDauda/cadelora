package httpapi

import (
	"context"
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"sort"
	"strings"
	"testing"
	"time"

	"github.com/MusaDauda/cadelora/internal/auth"
	"github.com/MusaDauda/cadelora/internal/config"
	"github.com/MusaDauda/cadelora/internal/store/postgres"
	"github.com/google/uuid"
)

func stripeSignature(payload []byte, secret string, ts int64) string {
	mac := hmac.New(sha256.New, []byte(secret))
	fmt.Fprintf(mac, "%d.", ts)
	mac.Write(payload)
	return fmt.Sprintf("t=%d,v1=%s", ts, hex.EncodeToString(mac.Sum(nil)))
}

type orgAuth struct {
	orgID string
	role  string
}

func (a orgAuth) Authenticate(*http.Request) (auth.Principal, error) {
	role := a.role
	if role == "" {
		role = "developer"
	}
	return auth.Principal{UserID: "user_a", OrgID: a.orgID, Role: role}, nil
}

func TestNewRunRoutesAreTenantScoped(t *testing.T) {
	url := os.Getenv("TEST_DATABASE_URL")
	if url == "" {
		t.Skip("TEST_DATABASE_URL not set")
	}
	ctx := context.Background()
	pool, err := postgres.OpenPool(ctx, url)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(pool.Close)
	lockConn, err := pool.Acquire(ctx)
	if err != nil {
		t.Fatal(err)
	}
	if _, err := lockConn.Exec(ctx, `SELECT pg_advisory_lock(742020)`); err != nil {
		lockConn.Release()
		t.Fatal(err)
	}
	t.Cleanup(func() {
		_, _ = lockConn.Exec(ctx, `SELECT pg_advisory_unlock(742020)`)
		lockConn.Release()
	})
	if _, err := pool.Exec(ctx, `DROP SCHEMA IF EXISTS cadelora CASCADE`); err != nil {
		t.Fatal(err)
	}
	files, err := filepath.Glob(filepath.Join("..", "..", "migrations", "*.sql"))
	if err != nil {
		t.Fatal(err)
	}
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
	store, err := postgres.Open(ctx, url)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(store.Close)

	orgA, orgB := uuid.NewString(), uuid.NewString()
	queueA, queueB := uuid.NewString(), uuid.NewString()
	jobB := uuid.NewString()
	if _, err := pool.Exec(ctx, `INSERT INTO cadelora.orgs (org_id,name,slug) VALUES ($1::uuid,'A','a'),($2::uuid,'B','b')`, orgA, orgB); err != nil {
		t.Fatal(err)
	}
	if _, err := pool.Exec(ctx, `INSERT INTO cadelora.queues (queue_id,org_id,name) VALUES ($1::uuid,$2::uuid,'qa'),($3::uuid,$4::uuid,'qb')`, queueA, orgA, queueB, orgB); err != nil {
		t.Fatal(err)
	}
	if _, err := pool.Exec(ctx, `INSERT INTO cadelora.jobs (job_id,org_id,queue_id,task,status) VALUES ($1::uuid,$2::uuid,$3::uuid,'task_b','ready')`, jobB, orgB, queueB); err != nil {
		t.Fatal(err)
	}
	if _, err := pool.Exec(ctx, `INSERT INTO cadelora.attempts (attempt_id,job_id,attempt_no,status,worker_id,fencing_token) VALUES ($1::uuid,$2::uuid,1,'succeeded','worker-b',1)`, uuid.NewString(), jobB); err != nil {
		t.Fatal(err)
	}
	scheduleB := uuid.NewString()
	batchB := uuid.NewString()
	batchA := uuid.NewString()
	batchJobA := uuid.NewString()
	if _, err := pool.Exec(ctx, `INSERT INTO cadelora.batches (batch_id,org_id,queue_id,name,task,status,total) VALUES ($1::uuid,$2::uuid,$3::uuid,'batch-a','echo','running',1)`, batchA, orgA, queueA); err != nil {
		t.Fatal(err)
	}
	if _, err := pool.Exec(ctx, `INSERT INTO cadelora.jobs (job_id,org_id,queue_id,task,status,batch_id) VALUES ($1::uuid,$2::uuid,$3::uuid,'echo','ready',$4::uuid)`, batchJobA, orgA, queueA, batchA); err != nil {
		t.Fatal(err)
	}
	if _, err := pool.Exec(ctx, `INSERT INTO cadelora.schedules (schedule_id,org_id,queue_id,name,task,cron,timezone,next_run_at) VALUES ($1::uuid,$2::uuid,$3::uuid,'sched-b','echo','* * * * *','UTC',now()+interval '1 hour')`, scheduleB, orgB, queueB); err != nil {
		t.Fatal(err)
	}
	if _, err := pool.Exec(ctx, `INSERT INTO cadelora.batches (batch_id,org_id,queue_id,name,task,status,total) VALUES ($1::uuid,$2::uuid,$3::uuid,'batch-b','echo','running',1)`, batchB, orgB, queueB); err != nil {
		t.Fatal(err)
	}
	cfg := config.Config{ConsoleOrigin: "http://localhost:5174", StripeWebhookSecret: "whsec_test", ArtifactDir: t.TempDir(), EncryptionKey: "0102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f20"}
	srv := NewWithAuth(cfg, store, orgAuth{orgID: orgA}).Handler()
	operatorSrv := NewWithAuth(cfg, store, orgAuth{orgID: orgA, role: "operator"}).Handler()
	viewerSrv := NewWithAuth(cfg, store, orgAuth{orgID: orgA, role: "viewer"}).Handler()

	for _, path := range []string{
		"/api/v1/jobs/" + jobB + "/events",
		"/api/v1/jobs/" + jobB + "/logs",
		"/api/v1/jobs/" + jobB + "/actions",
	} {
		rec := httptest.NewRecorder()
		srv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, path, nil))
		if rec.Code != http.StatusNotFound {
			t.Fatalf("%s cross-org status = %d, want 404", path, rec.Code)
		}
	}
	for _, path := range []string{
		"/api/v1/jobs/not-a-uuid/events",
		"/api/v1/jobs/not-a-uuid/logs",
		"/api/v1/jobs/not-a-uuid/actions",
	} {
		rec := httptest.NewRecorder()
		srv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, path, nil))
		if rec.Code != http.StatusBadRequest {
			t.Fatalf("%s invalid uuid status = %d, want 400", path, rec.Code)
		}
	}
	rec := httptest.NewRecorder()
	operatorSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/queues/"+queueB+"/pause", nil))
	if rec.Code != http.StatusNotFound {
		t.Fatalf("cross-org queue pause status = %d, want 404", rec.Code)
	}
	rec = httptest.NewRecorder()
	srv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/queues/"+queueA+"/pause", nil))
	if rec.Code != http.StatusForbidden {
		t.Fatalf("developer queue pause status = %d, want 403", rec.Code)
	}
	rec = httptest.NewRecorder()
	srv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/v1/workers", nil))
	if rec.Code != http.StatusOK {
		t.Fatalf("workers status = %d, want 200", rec.Code)
	}
	if body := rec.Body.String(); strings.Contains(body, "worker-b") {
		t.Fatalf("workers response leaked other org: %s", body)
	}
	rec = httptest.NewRecorder()
	srv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/v1/queues", nil))
	if rec.Code != http.StatusOK {
		t.Fatalf("queues status = %d, want 200", rec.Code)
	}
	if body := rec.Body.String(); strings.Contains(body, `"qb"`) || strings.Contains(body, queueB) {
		t.Fatalf("queues response leaked other org: %s", body)
	}
	rec = httptest.NewRecorder()
	operatorSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/queues/not-a-uuid/pause", nil))
	if rec.Code != http.StatusBadRequest {
		t.Fatalf("invalid queue pause status = %d, want 400", rec.Code)
	}
	rec = httptest.NewRecorder()
	operatorSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodPut, "/api/v1/queues/"+queueA, strings.NewReader(`{"name":"qa-renamed","maxAttempts":4}`)))
	if rec.Code != http.StatusOK || !strings.Contains(rec.Body.String(), `"name":"qa-renamed"`) || !strings.Contains(rec.Body.String(), `"maxAttempts":4`) {
		t.Fatalf("update queue = %d %s", rec.Code, rec.Body.String())
	}
	rec = httptest.NewRecorder()
	operatorSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/jobs", strings.NewReader(`{"queueId":"`+queueA+`","task":"echo","payload":{},"idempotencyKey":"queue-max-4"}`)))
	if rec.Code != http.StatusCreated || !strings.Contains(rec.Body.String(), `"maxAttempts":4`) {
		t.Fatalf("job inherits queue max attempts = %d %s", rec.Code, rec.Body.String())
	}
	rec = httptest.NewRecorder()
	srv.ServeHTTP(rec, httptest.NewRequest(http.MethodPut, "/api/v1/queues/"+queueA, strings.NewReader(`{"name":"dev","maxAttempts":4}`)))
	if rec.Code != http.StatusForbidden {
		t.Fatalf("developer update queue status = %d, want 403", rec.Code)
	}
	rec = httptest.NewRecorder()
	operatorSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodPut, "/api/v1/queues/"+queueA, strings.NewReader(`{"name":"qa","maxAttempts":0}`)))
	if rec.Code != http.StatusBadRequest {
		t.Fatalf("invalid queue max attempts status = %d, want 400", rec.Code)
	}
	rec = httptest.NewRecorder()
	operatorSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodPut, "/api/v1/queues/"+queueB, strings.NewReader(`{"name":"qa","maxAttempts":4}`)))
	if rec.Code != http.StatusNotFound {
		t.Fatalf("cross-org queue update status = %d, want 404", rec.Code)
	}
	rec = httptest.NewRecorder()
	operatorSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodPut, "/api/v1/queues/not-a-uuid", strings.NewReader(`{"name":"qa","maxAttempts":4}`)))
	if rec.Code != http.StatusBadRequest {
		t.Fatalf("invalid queue update id status = %d, want 400", rec.Code)
	}
	rec = httptest.NewRecorder()
	operatorSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/queues/"+queueA+"/pause", nil))
	if rec.Code != http.StatusOK {
		t.Fatalf("own queue pause status = %d, want 200", rec.Code)
	}
	for _, path := range []string{"/api/v1/schedules", "/api/v1/batches"} {
		rec = httptest.NewRecorder()
		srv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, path, nil))
		if rec.Code != http.StatusOK {
			t.Fatalf("%s status = %d, want 200", path, rec.Code)
		}
		if body := rec.Body.String(); strings.Contains(body, "sched-b") || strings.Contains(body, "batch-b") {
			t.Fatalf("%s leaked other org: %s", path, body)
		}
	}
	rec = httptest.NewRecorder()
	srv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/schedules/"+scheduleB+"/pause", nil))
	if rec.Code != http.StatusNotFound {
		t.Fatalf("cross-org schedule pause status = %d, want 404", rec.Code)
	}
	rec = httptest.NewRecorder()
	srv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/batches/"+batchB+"/cancel", nil))
	if rec.Code != http.StatusNotFound {
		t.Fatalf("cross-org batch cancel status = %d, want 404", rec.Code)
	}
	rec = httptest.NewRecorder()
	srv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/v1/batches/"+batchB, nil))
	if rec.Code != http.StatusNotFound {
		t.Fatalf("cross-org batch get status = %d, want 404", rec.Code)
	}
	rec = httptest.NewRecorder()
	srv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/v1/batches/not-a-uuid", nil))
	if rec.Code != http.StatusBadRequest {
		t.Fatalf("invalid batch get status = %d, want 400", rec.Code)
	}
	rec = httptest.NewRecorder()
	srv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/v1/batches/"+batchA, nil))
	if rec.Code != http.StatusOK || !strings.Contains(rec.Body.String(), `"name":"batch-a"`) || !strings.Contains(rec.Body.String(), batchJobA) {
		t.Fatalf("own batch detail = %d %s", rec.Code, rec.Body.String())
	}
	rec = httptest.NewRecorder()
	srv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/batches/not-a-uuid/cancel", nil))
	if rec.Code != http.StatusBadRequest {
		t.Fatalf("invalid batch cancel status = %d, want 400", rec.Code)
	}
	body := `{"queueId":"` + queueA + `","name":"bad","task":"echo","cron":"0 0 31 2 *","timezone":"UTC"}`
	rec = httptest.NewRecorder()
	srv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/schedules", strings.NewReader(body)))
	if rec.Code != http.StatusBadRequest {
		t.Fatalf("impossible cron create status = %d, want 400: %s", rec.Code, rec.Body.String())
	}

	// Usage and members are readable by any workspace member.
	for _, path := range []string{"/api/v1/usage", "/api/v1/members"} {
		rec = httptest.NewRecorder()
		srv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, path, nil))
		if rec.Code != http.StatusOK {
			t.Fatalf("%s status = %d, want 200", path, rec.Code)
		}
	}
	// Developers cannot list or create API keys.
	rec = httptest.NewRecorder()
	srv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/v1/api-keys", nil))
	if rec.Code != http.StatusForbidden {
		t.Fatalf("developer api key list status = %d, want 403", rec.Code)
	}
	rec = httptest.NewRecorder()
	srv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/api-keys", strings.NewReader(`{"name":"CI key"}`)))
	if rec.Code != http.StatusForbidden {
		t.Fatalf("developer api key create status = %d, want 403", rec.Code)
	}
	// Admins can create keys, the key can call the API, and revocation blocks it.
	adminSrv := NewWithAuth(cfg, store, orgAuth{orgID: orgA, role: "admin"}).Handler()
	rec = httptest.NewRecorder()
	adminSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/api-keys", strings.NewReader(`{"name":"CI key"}`)))
	if rec.Code != http.StatusCreated {
		t.Fatalf("admin api key create status = %d: %s", rec.Code, rec.Body.String())
	}
	var created struct {
		APIKey struct {
			ID    string `json:"id"`
			Token string `json:"token"`
		} `json:"apiKey"`
	}
	if err := json.Unmarshal(rec.Body.Bytes(), &created); err != nil {
		t.Fatal(err)
	}
	req := httptest.NewRequest(http.MethodGet, "/api/v1/jobs", nil)
	req.Header.Set("Authorization", "Bearer "+created.APIKey.Token)
	rec = httptest.NewRecorder()
	srv.ServeHTTP(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("api key jobs status = %d: %s", rec.Code, rec.Body.String())
	}
	for _, tc := range []struct{ method, path, body string }{
		{http.MethodGet, "/api/v1/api-keys", ""},
		{http.MethodGet, "/api/v1/usage", ""},
		{http.MethodGet, "/api/v1/members", ""},
		{http.MethodPost, "/api/v1/runs/" + jobB + "/ask", `{"question":"why?"}`},
		{http.MethodGet, "/api/v1/audit", ""},
	} {
		req = httptest.NewRequest(tc.method, tc.path, strings.NewReader(tc.body))
		req.Header.Set("Authorization", "Bearer "+created.APIKey.Token)
		rec = httptest.NewRecorder()
		srv.ServeHTTP(rec, req)
		if rec.Code != http.StatusForbidden {
			t.Fatalf("api key %s %s status = %d, want 403", tc.method, tc.path, rec.Code)
		}
	}
	// Artifact upload intent, verified upload, download, and cleanup.
	artSum := sha256.Sum256([]byte("hello"))
	artSHA := hex.EncodeToString(artSum[:])
	rec = httptest.NewRecorder()
	srv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/artifacts", strings.NewReader(`{"name":"hello.txt","mediaType":"text/plain","byteCount":5,"sha256":"`+artSHA+`"}`)))
	if rec.Code != http.StatusCreated {
		t.Fatalf("artifact create status = %d: %s", rec.Code, rec.Body.String())
	}
	var artResp struct {
		Artifact struct {
			ID string `json:"id"`
		} `json:"artifact"`
	}
	if err := json.Unmarshal(rec.Body.Bytes(), &artResp); err != nil {
		t.Fatal(err)
	}
	req = httptest.NewRequest(http.MethodPut, "/api/v1/artifacts/"+artResp.Artifact.ID+"/content", strings.NewReader("hello"))
	rec = httptest.NewRecorder()
	srv.ServeHTTP(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("artifact upload status = %d: %s", rec.Code, rec.Body.String())
	}
	rec = httptest.NewRecorder()
	srv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/v1/artifacts/"+artResp.Artifact.ID+"/content", nil))
	if rec.Code != http.StatusOK || rec.Body.String() != "hello" || rec.Header().Get("X-Content-Type-Options") != "nosniff" {
		t.Fatalf("artifact download status = %d body=%q headers=%v", rec.Code, rec.Body.String(), rec.Header())
	}
	// Checksum mismatch leaves the artifact staging and stores no content.
	rec = httptest.NewRecorder()
	srv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/artifacts", strings.NewReader(`{"name":"bad.txt","byteCount":5,"sha256":"`+artSHA+`"}`)))
	if rec.Code != http.StatusCreated {
		t.Fatalf("second artifact create status = %d", rec.Code)
	}
	var badResp struct {
		Artifact struct {
			ID string `json:"id"`
		} `json:"artifact"`
	}
	_ = json.Unmarshal(rec.Body.Bytes(), &badResp)
	req = httptest.NewRequest(http.MethodPut, "/api/v1/artifacts/"+badResp.Artifact.ID+"/content", strings.NewReader("world"))
	rec = httptest.NewRecorder()
	srv.ServeHTTP(rec, req)
	if rec.Code != http.StatusBadRequest || !strings.Contains(rec.Body.String(), "CHECKSUM_MISMATCH") {
		t.Fatalf("checksum mismatch status = %d body=%s", rec.Code, rec.Body.String())
	}
	rec = httptest.NewRecorder()
	srv.ServeHTTP(rec, httptest.NewRequest(http.MethodDelete, "/api/v1/artifacts/"+artResp.Artifact.ID, nil))
	if rec.Code != http.StatusOK {
		t.Fatalf("artifact delete status = %d", rec.Code)
	}
	rec = httptest.NewRecorder()
	viewerSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/artifacts", strings.NewReader(`{"name":"v.txt","byteCount":1,"sha256":"`+artSHA+`"}`)))
	if rec.Code != http.StatusForbidden {
		t.Fatalf("viewer artifact create status = %d, want 403", rec.Code)
	}

	// MCP endpoint uses the API key and exposes the core tools.
	mcpCall := func(h http.Handler, body string, token string) (*httptest.ResponseRecorder, map[string]any) {
		req := httptest.NewRequest(http.MethodPost, "/mcp", strings.NewReader(body))
		req.Header.Set("Content-Type", "application/json")
		if token == "" {
			token = "eyJhbGciOiJSUzI1NiJ9.e30.c2ln"
		}
		req.Header.Set("Authorization", "Bearer "+token)
		rec := httptest.NewRecorder()
		h.ServeHTTP(rec, req)
		var out map[string]any
		_ = json.Unmarshal(rec.Body.Bytes(), &out)
		return rec, out
	}
	rec = httptest.NewRecorder()
	New(cfg, store).Handler().ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/mcp", strings.NewReader(`{"jsonrpc":"2.0","id":1,"method":"ping"}`)))
	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("unauthenticated mcp status = %d, want 401", rec.Code)
	}
	rec = httptest.NewRecorder()
	viewerReq := httptest.NewRequest(http.MethodPost, "/mcp", strings.NewReader(`{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"run_task","arguments":{"queue_id":"`+queueA+`","task":"echo"}}}`))
	viewerReq.Header.Set("Authorization", "Bearer eyJhbGciOiJSUzI1NiJ9.e30.c2ln")
	viewerSrv.ServeHTTP(rec, viewerReq)
	if rec.Code != http.StatusForbidden {
		t.Fatalf("viewer mcp status = %d, want 403", rec.Code)
	}
	rec, out := mcpCall(srv, `{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18"}}`, created.APIKey.Token)
	if rec.Code != http.StatusOK {
		t.Fatalf("mcp initialize status = %d: %s", rec.Code, rec.Body.String())
	}
	result, _ := out["result"].(map[string]any)
	if result["protocolVersion"] != "2025-06-18" {
		t.Fatalf("mcp initialize = %v", out)
	}
	rec, _ = mcpCall(srv, `{"jsonrpc":"2.0","method":"notifications/initialized"}`, created.APIKey.Token)
	if rec.Code != http.StatusAccepted || rec.Body.Len() != 0 {
		t.Fatalf("mcp notification status = %d body=%q", rec.Code, rec.Body.String())
	}
	_, out = mcpCall(srv, `{"jsonrpc":"2.0","id":2,"method":"tools/list"}`, created.APIKey.Token)
	tools, _ := out["result"].(map[string]any)["tools"].([]any)
	if len(tools) < 5 {
		t.Fatalf("mcp tools = %v", out)
	}
	toolNames := map[string]bool{}
	for _, raw := range tools {
		if m, ok := raw.(map[string]any); ok {
			name, _ := m["name"].(string)
			toolNames[name] = true
		}
	}
	for _, hidden := range []string{"get_queue", "get_usage", "list_audit", "replay_run", "pause_queue", "create_share_link", "delete_sandbox"} {
		if toolNames[hidden] {
			t.Fatalf("API key tools/list exposed uncallable tool %q", hidden)
		}
	}
	for _, shown := range []string{"list_runs", "list_tasks", "list_actions", "run_task", "create_notification_endpoint", "update_notification_endpoint", "delete_notification_endpoint", "list_notification_endpoints", "list_notification_deliveries"} {
		if !toolNames[shown] {
			t.Fatalf("read/write API key tools/list missing %q", shown)
		}
	}
	_, out = mcpCall(srv, `{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"run_task","arguments":{"queue_id":"`+queueA+`","task":"echo","payload":{"from":"mcp"}}}}`, created.APIKey.Token)
	structured, _ := out["result"].(map[string]any)["structuredContent"].(map[string]any)
	run, _ := structured["run"].(map[string]any)
	runID, _ := run["id"].(string)
	if runID == "" {
		t.Fatalf("mcp run_task = %v", out)
	}
	_, out = mcpCall(srv, `{"jsonrpc":"2.0","id":4,"method":"tools/call","params":{"name":"get_run","arguments":{"run_id":"`+runID+`"}}}`, created.APIKey.Token)
	if out["result"].(map[string]any)["isError"] == true {
		t.Fatalf("mcp get_run error = %v", out)
	}
	_, out = mcpCall(srv, `{"jsonrpc":"2.0","id":5,"method":"tools/call","params":{"name":"get_run","arguments":{"run_id":"not-a-uuid"}}}`, created.APIKey.Token)
	if out["result"].(map[string]any)["isError"] != true {
		t.Fatalf("mcp invalid get_run = %v", out)
	}
	_, out = mcpCall(srv, `{"jsonrpc":"2.0","id":6,"method":"missing"}`, created.APIKey.Token)
	errObj, _ := out["error"].(map[string]any)
	if errObj == nil || errObj["code"].(float64) != -32601 {
		t.Fatalf("mcp unknown method = %v", out)
	}
	// Full tool set: reads work for any MCP caller.
	toolResult := func(out map[string]any) map[string]any {
		t.Helper()
		res, _ := out["result"].(map[string]any)
		return res
	}
	toolErrorText := func(out map[string]any) string {
		t.Helper()
		res := toolResult(out)
		if res["isError"] != true {
			t.Fatalf("expected tool error, got %v", out)
		}
		sc, _ := res["structuredContent"].(map[string]any)
		msg, _ := sc["error"].(string)
		return msg
	}
	for _, tool := range []string{
		`{"name":"list_workers","arguments":{}}`,
		`{"name":"list_artifacts","arguments":{}}`,
		`{"name":"list_artifacts","arguments":{"run_id":"` + runID + `"}}`,
	} {
		_, out = mcpCall(srv, `{"jsonrpc":"2.0","id":10,"method":"tools/call","params":`+tool+`}`, created.APIKey.Token)
		if toolResult(out)["isError"] == true {
			t.Fatalf("mcp read tool %s failed: %v", tool, out)
		}
	}
	for _, tool := range []string{
		`{"name":"get_queue","arguments":{"queue_id":"` + queueA + `"}}`,
		`{"name":"get_usage","arguments":{}}`,
	} {
		_, out = mcpCall(srv, `{"jsonrpc":"2.0","id":10,"method":"tools/call","params":`+tool+`}`, created.APIKey.Token)
		if msg := toolErrorText(out); !strings.Contains(msg, "usage data") {
			t.Fatalf("mcp usage tool via api key = %q", msg)
		}
		_, out = mcpCall(srv, `{"jsonrpc":"2.0","id":10,"method":"tools/call","params":`+tool+`}`, "")
		if toolResult(out)["isError"] == true {
			t.Fatalf("mcp usage tool via session failed: %v", out)
		}
	}
	// Operate tools work for API keys, matching the REST surface.
	_, out = mcpCall(srv, `{"jsonrpc":"2.0","id":11,"method":"tools/call","params":{"name":"create_batch","arguments":{"queue_id":"`+queueA+`","name":"mcp batch","task":"echo","payloads":[{"n":1},{"n":2}]}}}`, created.APIKey.Token)
	sc, _ := toolResult(out)["structuredContent"].(map[string]any)
	batch, _ := sc["batch"].(map[string]any)
	batchID, _ := batch["id"].(string)
	if batchID == "" || batch["total"].(float64) != 2 {
		t.Fatalf("mcp create_batch = %v", out)
	}
	_, out = mcpCall(srv, `{"jsonrpc":"2.0","id":12,"method":"tools/call","params":{"name":"get_batch","arguments":{"batch_id":"`+batchID+`"}}}`, created.APIKey.Token)
	if toolResult(out)["isError"] == true {
		t.Fatalf("mcp get_batch failed: %v", out)
	}
	_, out = mcpCall(srv, `{"jsonrpc":"2.0","id":13,"method":"tools/call","params":{"name":"create_schedule","arguments":{"queue_id":"`+queueA+`","name":"mcp sched","task":"echo","cron":"5 0 * * *"}}}`, created.APIKey.Token)
	sc, _ = toolResult(out)["structuredContent"].(map[string]any)
	schedule, _ := sc["schedule"].(map[string]any)
	scheduleID, _ := schedule["id"].(string)
	if scheduleID == "" {
		t.Fatalf("mcp create_schedule = %v", out)
	}
	for _, call := range []string{
		`{"name":"pause_schedule","arguments":{"schedule_id":"` + scheduleID + `"}}`,
		`{"name":"resume_schedule","arguments":{"schedule_id":"` + scheduleID + `"}}`,
		`{"name":"cancel_batch","arguments":{"batch_id":"` + batchID + `"}}`,
	} {
		_, out = mcpCall(srv, `{"jsonrpc":"2.0","id":14,"method":"tools/call","params":`+call+`}`, created.APIKey.Token)
		if toolResult(out)["isError"] == true {
			t.Fatalf("mcp operate tool %s failed: %v", call, out)
		}
	}
	// Queue pause/resume is operator-only, matching REST.
	for _, call := range []string{
		`{"name":"pause_queue","arguments":{"queue_id":"` + queueA + `"}}`,
		`{"name":"resume_queue","arguments":{"queue_id":"` + queueA + `"}}`,
	} {
		_, out = mcpCall(srv, `{"jsonrpc":"2.0","id":14,"method":"tools/call","params":`+call+`}`, created.APIKey.Token)
		if msg := toolErrorText(out); !strings.Contains(msg, "operators and admins") {
			t.Fatalf("mcp queue tool via api key = %q", msg)
		}
		_, out = mcpCall(operatorSrv, `{"jsonrpc":"2.0","id":14,"method":"tools/call","params":`+call+`}`, "")
		if toolResult(out)["isError"] == true {
			t.Fatalf("mcp queue tool via operator failed: %v", out)
		}
	}
	// Operator-only tools: API keys and developer sessions are denied at the tool level.
	for _, call := range []string{
		`{"name":"replay_run","arguments":{"run_id":"` + runID + `","reason":"retry after fix"}}`,
		`{"name":"resolve_action","arguments":{"action_id":"00000000-0000-0000-0000-000000000001","resolution":"applied","reason":"checked the provider"}}`,
		`{"name":"create_share_link","arguments":{"run_id":"` + runID + `"}}`,
		`{"name":"list_share_links","arguments":{"run_id":"` + runID + `"}}`,
	} {
		_, out = mcpCall(srv, `{"jsonrpc":"2.0","id":15,"method":"tools/call","params":`+call+`}`, created.APIKey.Token)
		if msg := toolErrorText(out); !strings.Contains(msg, "operators and admins") {
			t.Fatalf("mcp operator tool via api key = %q", msg)
		}
		_, out = mcpCall(srv, `{"jsonrpc":"2.0","id":15,"method":"tools/call","params":`+call+`}`, "")
		if msg := toolErrorText(out); !strings.Contains(msg, "operators and admins") {
			t.Fatalf("mcp operator tool via developer session = %q", msg)
		}
	}
	// Cross-org UUIDs are rejected for every org-scoped tool.
	for _, call := range []string{
		`{"name":"get_queue","arguments":{"queue_id":"` + queueB + `"}}`,
		`{"name":"get_batch","arguments":{"batch_id":"` + batchB + `"}}`,
		`{"name":"replay_run","arguments":{"run_id":"` + jobB + `","reason":"cross org attempt"}}`,
		`{"name":"create_share_link","arguments":{"run_id":"` + jobB + `"}}`,
	} {
		_, out = mcpCall(operatorSrv, `{"jsonrpc":"2.0","id":20,"method":"tools/call","params":`+call+`}`, "")
		if msg := toolErrorText(out); !strings.Contains(msg, "not found") {
			t.Fatalf("mcp cross-org tool %s = %q", call, msg)
		}
	}
	_, out = mcpCall(operatorSrv, `{"jsonrpc":"2.0","id":20,"method":"tools/call","params":{"name":"list_share_links","arguments":{"run_id":"`+jobB+`"}}}`, "")
	sc, _ = toolResult(out)["structuredContent"].(map[string]any)
	if links, _ := sc["shareLinks"].([]any); toolResult(out)["isError"] == true || len(links) != 0 {
		t.Fatalf("mcp cross-org list_share_links leaked or failed: %v", out)
	}
	// Share link expiry is validated strictly, not silently rewritten.
	for _, bad := range []string{`"expires_in_hours":-5`, `"expires_in_hours":"abc"`, `"expires_in_hours":1.5`} {
		_, out = mcpCall(operatorSrv, `{"jsonrpc":"2.0","id":21,"method":"tools/call","params":{"name":"create_share_link","arguments":{"run_id":"`+runID+`",`+bad+`}}}`, "")
		if msg := toolErrorText(out); !strings.Contains(msg, "between 1 and 720") {
			t.Fatalf("mcp share link expiry %s = %q", bad, msg)
		}
	}
	// Operator sessions can use them; replay of a non-replayable run is a clean tool error.
	_, out = mcpCall(operatorSrv, `{"jsonrpc":"2.0","id":16,"method":"tools/call","params":{"name":"replay_run","arguments":{"run_id":"`+runID+`","reason":"retry after fix"}}}`, "")
	if msg := toolErrorText(out); !strings.Contains(msg, "failed or dead-lettered") {
		t.Fatalf("mcp replay of non-replayable run = %q", msg)
	}
	_, out = mcpCall(operatorSrv, `{"jsonrpc":"2.0","id":17,"method":"tools/call","params":{"name":"create_share_link","arguments":{"run_id":"`+runID+`","expires_in_hours":1}}}`, "")
	sc, _ = toolResult(out)["structuredContent"].(map[string]any)
	if token, _ := sc["token"].(string); !strings.HasPrefix(token, "cdlr_share_") {
		t.Fatalf("mcp create_share_link = %v", out)
	}
	_, out = mcpCall(operatorSrv, `{"jsonrpc":"2.0","id":18,"method":"tools/call","params":{"name":"list_share_links","arguments":{"run_id":"`+runID+`"}}}`, "")
	if toolResult(out)["isError"] == true {
		t.Fatalf("mcp list_share_links failed: %v", out)
	}
	// Audit remains admin-only; notification tools are available to scoped callers.
	_, out = mcpCall(srv, `{"jsonrpc":"2.0","id":19,"method":"tools/call","params":{"name":"list_audit","arguments":{}}}`, created.APIKey.Token)
	if msg := toolErrorText(out); !strings.Contains(msg, "owners and admins") {
		t.Fatalf("mcp admin tool via api key = %q", msg)
	}
	_, out = mcpCall(adminSrv, `{"jsonrpc":"2.0","id":19,"method":"tools/call","params":{"name":"list_audit","arguments":{}}}`, "")
	if toolResult(out)["isError"] == true {
		t.Fatalf("mcp admin audit tool failed: %v", out)
	}
	req = httptest.NewRequest(http.MethodPost, "/mcp", strings.NewReader(`{"jsonrpc":"2.0","id":1,"method":"ping"}`))
	req.Header.Set("Origin", "https://evil.example")
	req.Header.Set("Authorization", "Bearer "+created.APIKey.Token)
	rec = httptest.NewRecorder()
	srv.ServeHTTP(rec, req)
	if rec.Code != http.StatusForbidden {
		t.Fatalf("mcp bad origin status = %d, want 403", rec.Code)
	}
	req = httptest.NewRequest(http.MethodDelete, "/api/v1/api-keys/"+created.APIKey.ID, nil)
	rec = httptest.NewRecorder()
	adminSrv.ServeHTTP(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("admin api key revoke status = %d", rec.Code)
	}
	req = httptest.NewRequest(http.MethodGet, "/api/v1/jobs", nil)
	req.Header.Set("Authorization", "Bearer "+created.APIKey.Token)
	rec = httptest.NewRecorder()
	srv.ServeHTTP(rec, req)
	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("revoked api key status = %d, want 401", rec.Code)
	}

	// Single-origin console serving: static files, SPA fallback, API auth intact.
	consoleDir := t.TempDir()
	if err := os.MkdirAll(filepath.Join(consoleDir, "assets"), 0o755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(consoleDir, "index.html"), []byte("<html>cadelora console</html>"), 0o644); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(consoleDir, "assets", "app.js"), []byte("console.log('ok')"), 0o644); err != nil {
		t.Fatal(err)
	}
	cfg.ConsoleDir = consoleDir
	consoleSrv := New(cfg, store).Handler()
	rec = httptest.NewRecorder()
	consoleSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/runs", nil))
	if rec.Code != http.StatusOK || !strings.Contains(rec.Body.String(), "cadelora console") {
		t.Fatalf("console SPA fallback status = %d body=%q", rec.Code, rec.Body.String())
	}
	rec = httptest.NewRecorder()
	consoleSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/assets/app.js", nil))
	if rec.Code != http.StatusOK || !strings.Contains(rec.Header().Get("Cache-Control"), "immutable") {
		t.Fatalf("console asset status = %d headers=%v", rec.Code, rec.Header())
	}
	rec = httptest.NewRecorder()
	consoleSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/missing.png", nil))
	if rec.Code != http.StatusNotFound {
		t.Fatalf("console missing asset status = %d, want 404", rec.Code)
	}
	rec = httptest.NewRecorder()
	consoleSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/v1/jobs", nil))
	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("console API auth status = %d, want 401", rec.Code)
	}

	// Billing status is readable; checkout is unavailable until Stripe is configured.
	rec = httptest.NewRecorder()
	srv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/v1/billing", nil))
	if rec.Code != http.StatusOK {
		t.Fatalf("billing status = %d", rec.Code)
	}
	rec = httptest.NewRecorder()
	adminSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/billing/checkout", strings.NewReader(`{"plan":"team"}`)))
	if rec.Code != http.StatusServiceUnavailable {
		t.Fatalf("unconfigured checkout status = %d, want 503", rec.Code)
	}
	// Stripe webhook is public but requires a valid signature.
	event := `{"id":"evt_1","type":"checkout.session.completed","data":{"object":{"client_reference_id":"` + orgA + `","customer":"cus_a","subscription":"sub_a","payment_status":"paid","metadata":{"plan":"team"}}}}`
	rec = httptest.NewRecorder()
	srv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/billing/webhook", strings.NewReader(event)))
	if rec.Code != http.StatusBadRequest {
		t.Fatalf("unsigned webhook status = %d, want 400", rec.Code)
	}
	sig := stripeSignature([]byte(event), "whsec_test", time.Now().Unix())
	req = httptest.NewRequest(http.MethodPost, "/api/v1/billing/webhook", strings.NewReader(event))
	req.Header.Set("Stripe-Signature", sig)
	rec = httptest.NewRecorder()
	srv.ServeHTTP(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("signed webhook status = %d: %s", rec.Code, rec.Body.String())
	}
	rec = httptest.NewRecorder()
	srv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/v1/usage", nil))
	if rec.Code != http.StatusOK || !strings.Contains(rec.Body.String(), `"plan":"team"`) {
		t.Fatalf("usage after webhook = %d %s", rec.Code, rec.Body.String())
	}
	var usage struct {
		Days []postgres.WorkerUsageDay `json:"dailyWorkerUsage"`
	}
	if err := json.Unmarshal(rec.Body.Bytes(), &usage); err != nil || len(usage.Days) != 14 {
		t.Fatalf("usage chart = %+v, err=%v", usage, err)
	}
	// A second checkout is rejected while a subscription is active.
	rec = httptest.NewRecorder()
	adminSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/billing/checkout", strings.NewReader(`{"plan":"pro"}`)))
	if rec.Code != http.StatusConflict {
		t.Fatalf("active subscription checkout status = %d, want 409", rec.Code)
	}
	req = httptest.NewRequest(http.MethodPost, "/api/v1/billing/webhook", strings.NewReader(event))
	req.Header.Set("Stripe-Signature", sig)
	rec = httptest.NewRecorder()
	srv.ServeHTTP(rec, req)
	if rec.Code != http.StatusOK || !strings.Contains(rec.Body.String(), "duplicate") {
		t.Fatalf("duplicate webhook = %d %s", rec.Code, rec.Body.String())
	}

	// Billing cancel/resume updates Stripe first, then local state, and is idempotent.
	stripeCalls := 0
	stripeFail := false
	stripeSrv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		stripeCalls++
		if r.URL.Path != "/v1/subscriptions/sub_a" {
			http.Error(w, `{"error":{"message":"not found"}}`, http.StatusNotFound)
			return
		}
		if stripeFail {
			http.Error(w, `{"error":{"message":"provider down"}}`, http.StatusInternalServerError)
			return
		}
		_ = json.NewEncoder(w).Encode(map[string]any{"id": "sub_a"})
	}))
	defer stripeSrv.Close()
	billingCfg := cfg
	billingCfg.StripeSecretKey = "sk_test"
	billingCfg.StripeAPIBase = stripeSrv.URL
	billingSrv := NewWithAuth(billingCfg, store, orgAuth{orgID: orgA, role: "billing"}).Handler()
	configuredAdminSrv := NewWithAuth(billingCfg, store, orgAuth{orgID: orgA, role: "admin"}).Handler()
	configuredOrgBSrv := NewWithAuth(billingCfg, store, orgAuth{orgID: orgB, role: "admin"}).Handler()
	rec = httptest.NewRecorder()
	adminSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/billing/cancel", nil))
	if rec.Code != http.StatusServiceUnavailable {
		t.Fatalf("unconfigured cancel status = %d, want 503", rec.Code)
	}
	rec = httptest.NewRecorder()
	srv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/billing/cancel", nil))
	if rec.Code != http.StatusForbidden {
		t.Fatalf("developer cancel status = %d, want 403", rec.Code)
	}
	rec = httptest.NewRecorder()
	adminSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/api-keys", strings.NewReader(`{"name":"billing-key"}`)))
	if rec.Code != http.StatusCreated {
		t.Fatalf("create billing test key = %d %s", rec.Code, rec.Body.String())
	}
	var billingKey struct {
		APIKey struct {
			Token string `json:"token"`
		} `json:"apiKey"`
	}
	if err := json.Unmarshal(rec.Body.Bytes(), &billingKey); err != nil || billingKey.APIKey.Token == "" {
		t.Fatalf("billing test key = %+v err=%v", billingKey, err)
	}
	req = httptest.NewRequest(http.MethodPost, "/api/v1/billing/cancel", nil)
	req.Header.Set("Authorization", "Bearer "+billingKey.APIKey.Token)
	rec = httptest.NewRecorder()
	srv.ServeHTTP(rec, req)
	if rec.Code != http.StatusForbidden {
		t.Fatalf("api key cancel status = %d, want 403", rec.Code)
	}
	stripeFail = true
	rec = httptest.NewRecorder()
	configuredAdminSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/billing/cancel", nil))
	if rec.Code != http.StatusBadGateway {
		t.Fatalf("provider failure cancel status = %d, want 502", rec.Code)
	}
	var cancelFlag bool
	if err := pool.QueryRow(ctx, `SELECT cancel_at_period_end FROM cadelora.org_billing WHERE org_id=$1::uuid`, orgA).Scan(&cancelFlag); err != nil || cancelFlag {
		t.Fatalf("local cancel flag after provider failure = %v err=%v", cancelFlag, err)
	}
	stripeFail = false
	rec = httptest.NewRecorder()
	billingSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/billing/cancel", nil))
	if rec.Code != http.StatusOK || !strings.Contains(rec.Body.String(), `"cancelAtPeriodEnd":true`) {
		t.Fatalf("cancel subscription = %d %s", rec.Code, rec.Body.String())
	}
	if stripeCalls != 2 {
		t.Fatalf("stripe calls after cancel = %d, want 2", stripeCalls)
	}
	rec = httptest.NewRecorder()
	billingSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/billing/cancel", nil))
	if rec.Code != http.StatusOK || !strings.Contains(rec.Body.String(), `"cancelAtPeriodEnd":true`) {
		t.Fatalf("idempotent cancel = %d %s", rec.Code, rec.Body.String())
	}
	rec = httptest.NewRecorder()
	billingSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/billing/resume", nil))
	if rec.Code != http.StatusOK || !strings.Contains(rec.Body.String(), `"cancelAtPeriodEnd":false`) {
		t.Fatalf("resume subscription = %d %s", rec.Code, rec.Body.String())
	}
	rec = httptest.NewRecorder()
	billingSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/billing/resume", nil))
	if rec.Code != http.StatusOK || !strings.Contains(rec.Body.String(), `"cancelAtPeriodEnd":false`) {
		t.Fatalf("idempotent resume = %d %s", rec.Code, rec.Body.String())
	}
	rec = httptest.NewRecorder()
	configuredOrgBSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/billing/cancel", nil))
	if rec.Code != http.StatusBadRequest || !strings.Contains(rec.Body.String(), "NO_ACTIVE_SUBSCRIPTION") {
		t.Fatalf("no-subscription cancel = %d %s", rec.Code, rec.Body.String())
	}
	var cancelAudit, resumeAudit int
	if err := pool.QueryRow(ctx, `SELECT count(*) FILTER (WHERE action='billing.cancel_scheduled'), count(*) FILTER (WHERE action='billing.cancel_resumed') FROM cadelora.audit_log WHERE org_id=$1::uuid`, orgA).Scan(&cancelAudit, &resumeAudit); err != nil {
		t.Fatal(err)
	}
	if cancelAudit != 2 || resumeAudit != 2 {
		t.Fatalf("billing cancel audit=%d resume=%d, want 2 each", cancelAudit, resumeAudit)
	}

	// General assistant uses workspace tools with role checks and admits real work.
	fwCalls := 0
	fwSrv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		fwCalls++
		if fwCalls == 1 {
			_, _ = w.Write([]byte(`{"model":"auto","choices":[{"message":{"role":"assistant","content":"","tool_calls":[{"id":"call_1","type":"function","function":{"name":"run_task","arguments":"{\"queue_id\":\"` + queueA + `\",\"task\":\"echo\",\"payload\":{},\"idempotency_key\":\"assistant-e2e\"}"}}]}}]}`))
			return
		}
		_, _ = w.Write([]byte(`{"model":"auto","choices":[{"message":{"role":"assistant","content":"Started an echo run on the renamed queue."}}]}`))
	}))
	defer fwSrv.Close()
	aiCfg := cfg
	aiCfg.FireworksAPIKey = "fw_test"
	aiCfg.FireworksBaseURL = fwSrv.URL
	aiSrv := NewWithAuth(aiCfg, store, orgAuth{orgID: orgA, role: "admin"}).Handler()
	rec = httptest.NewRecorder()
	adminSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/assistant", strings.NewReader(`{"message":"Run echo"}`)))
	if rec.Code != http.StatusServiceUnavailable {
		t.Fatalf("unconfigured assistant status = %d, want 503", rec.Code)
	}
	rec = httptest.NewRecorder()
	aiSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/assistant", strings.NewReader(`{"message":"Run echo on the renamed queue"}`)))
	if rec.Code != http.StatusOK || !strings.Contains(rec.Body.String(), "Started an echo run") || !strings.Contains(rec.Body.String(), `"tool":"run_task"`) {
		t.Fatalf("assistant chat = %d %s", rec.Code, rec.Body.String())
	}
	var assistantJob int
	if err := pool.QueryRow(ctx, `SELECT count(*) FROM cadelora.jobs WHERE org_id=$1::uuid AND idempotency_key='assistant-e2e' AND task='echo'`, orgA).Scan(&assistantJob); err != nil || assistantJob != 1 {
		t.Fatalf("assistant admitted job count=%d err=%v", assistantJob, err)
	}
	req = httptest.NewRequest(http.MethodPost, "/api/v1/assistant", strings.NewReader(`{"message":"Run echo"}`))
	req.Header.Set("Authorization", "Bearer "+billingKey.APIKey.Token)
	rec = httptest.NewRecorder()
	srv.ServeHTTP(rec, req)
	if rec.Code != http.StatusForbidden {
		t.Fatalf("api key assistant status = %d, want 403", rec.Code)
	}
	rec = httptest.NewRecorder()
	aiSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/assistant", strings.NewReader(`{"message":"  "}`)))
	if rec.Code != http.StatusBadRequest {
		t.Fatalf("empty assistant message status = %d, want 400", rec.Code)
	}

	// Notification endpoints: operators/developers and scoped keys manage them, secrets are shown once.
	rec = httptest.NewRecorder()
	adminSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/notifications/endpoints", strings.NewReader(`{"kind":"webhook","name":"ops","target":"https://example.com/hook","events":["run.succeeded","action.pending"]}`)))
	if rec.Code != http.StatusCreated {
		t.Fatalf("create notification endpoint status = %d: %s", rec.Code, rec.Body.String())
	}
	var notifResp struct {
		Endpoint struct {
			ID string `json:"id"`
		} `json:"endpoint"`
		Secret string `json:"secret"`
	}
	if err := json.Unmarshal(rec.Body.Bytes(), &notifResp); err != nil {
		t.Fatal(err)
	}
	if !strings.HasPrefix(notifResp.Secret, "whsec_") || notifResp.Endpoint.ID == "" {
		t.Fatalf("notification create = %+v", notifResp)
	}
	rec = httptest.NewRecorder()
	srv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/v1/notifications/endpoints", nil))
	if rec.Code != http.StatusOK || !strings.Contains(rec.Body.String(), `"name":"ops"`) {
		t.Fatalf("developer list notification endpoints = %d %s", rec.Code, rec.Body.String())
	}
	rec = httptest.NewRecorder()
	viewerSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/v1/notifications/endpoints", nil))
	if rec.Code != http.StatusForbidden {
		t.Fatalf("viewer list notification endpoints status = %d, want 403", rec.Code)
	}
	rec = httptest.NewRecorder()
	adminSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/v1/notifications/endpoints", nil))
	if rec.Code != http.StatusOK || !strings.Contains(rec.Body.String(), `"name":"ops"`) || strings.Contains(rec.Body.String(), notifResp.Secret) {
		t.Fatalf("admin list notification endpoints = %d %s", rec.Code, rec.Body.String())
	}
	rec = httptest.NewRecorder()
	srv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/notifications/endpoints", strings.NewReader(`{"kind":"webhook","name":"dev-hook","target":"https://example.com/dev-hook","events":["run.dead_lettered"]}`)))
	if rec.Code != http.StatusCreated {
		t.Fatalf("developer notification create = %d %s", rec.Code, rec.Body.String())
	}
	rec = httptest.NewRecorder()
	srv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/v1/notifications/deliveries", nil))
	if rec.Code != http.StatusOK {
		t.Fatalf("developer notification deliveries = %d %s", rec.Code, rec.Body.String())
	}
	rec = httptest.NewRecorder()
	adminSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/v1/notifications/deliveries", nil))
	if rec.Code != http.StatusOK {
		t.Fatalf("admin notification deliveries status = %d", rec.Code)
	}
	rec = httptest.NewRecorder()
	adminSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodPut, "/api/v1/notifications/endpoints/"+notifResp.Endpoint.ID, strings.NewReader(`{"name":"ops-renamed","target":"https://example.com/hook2","events":["run.dead_lettered"],"enabled":false}`)))
	if rec.Code != http.StatusOK || !strings.Contains(rec.Body.String(), `"name":"ops-renamed"`) || !strings.Contains(rec.Body.String(), `"enabled":false`) {
		t.Fatalf("update notification endpoint = %d %s", rec.Code, rec.Body.String())
	}
	rec = httptest.NewRecorder()
	adminSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodPut, "/api/v1/notifications/endpoints/"+notifResp.Endpoint.ID, strings.NewReader(`{"name":"ops","target":"http://insecure.example.com/hook","events":["run.dead_lettered"],"enabled":true}`)))
	if rec.Code != http.StatusBadRequest {
		t.Fatalf("invalid webhook update status = %d, want 400", rec.Code)
	}
	rec = httptest.NewRecorder()
	adminSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/notifications/endpoints/"+notifResp.Endpoint.ID+"/test", nil))
	if rec.Code != http.StatusAccepted || !strings.Contains(rec.Body.String(), `"deliveryId"`) {
		t.Fatalf("test notification endpoint = %d %s", rec.Code, rec.Body.String())
	}
	var testResp struct {
		DeliveryID string `json:"deliveryId"`
	}
	if err := json.Unmarshal(rec.Body.Bytes(), &testResp); err != nil || testResp.DeliveryID == "" {
		t.Fatalf("test notification delivery = %+v err=%v", testResp, err)
	}
	if _, err := pool.Exec(ctx, `UPDATE cadelora.notification_deliveries SET status='failed', attempts=5, last_error='upstream returned 500' WHERE delivery_id=$1::uuid`, testResp.DeliveryID); err != nil {
		t.Fatal(err)
	}
	rec = httptest.NewRecorder()
	adminSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/notifications/deliveries/"+testResp.DeliveryID+"/retry", nil))
	if rec.Code != http.StatusOK || !strings.Contains(rec.Body.String(), `"ok":true`) {
		t.Fatalf("retry notification delivery = %d %s", rec.Code, rec.Body.String())
	}
	var deliveryStatus string
	var deliveryAttempts int
	if err := pool.QueryRow(ctx, `SELECT status, attempts FROM cadelora.notification_deliveries WHERE delivery_id=$1::uuid`, testResp.DeliveryID).Scan(&deliveryStatus, &deliveryAttempts); err != nil {
		t.Fatal(err)
	}
	if deliveryStatus != "pending" || deliveryAttempts != 0 {
		t.Fatalf("retried delivery status=%s attempts=%d", deliveryStatus, deliveryAttempts)
	}
	rec = httptest.NewRecorder()
	adminSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/notifications/deliveries/"+testResp.DeliveryID+"/retry", nil))
	if rec.Code != http.StatusConflict {
		t.Fatalf("retry pending delivery status = %d, want 409", rec.Code)
	}
	rec = httptest.NewRecorder()
	adminSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/notifications/deliveries/not-a-uuid/retry", nil))
	if rec.Code != http.StatusBadRequest {
		t.Fatalf("retry invalid delivery id status = %d, want 400", rec.Code)
	}
	rec = httptest.NewRecorder()
	adminSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/notifications/deliveries/00000000-0000-0000-0000-000000000000/retry", nil))
	if rec.Code != http.StatusNotFound {
		t.Fatalf("retry unknown delivery status = %d, want 404", rec.Code)
	}
	adminBSrv := NewWithAuth(cfg, store, orgAuth{orgID: orgB, role: "admin"}).Handler()
	rec = httptest.NewRecorder()
	adminBSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/notifications/deliveries/"+testResp.DeliveryID+"/retry", nil))
	if rec.Code != http.StatusNotFound {
		t.Fatalf("cross-org retry delivery status = %d, want 404", rec.Code)
	}
	rec = httptest.NewRecorder()
	srv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/notifications/deliveries/"+testResp.DeliveryID+"/retry", nil))
	if rec.Code != http.StatusConflict {
		t.Fatalf("developer retry pending delivery status = %d, want 409", rec.Code)
	}
	rec = httptest.NewRecorder()
	adminSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/api-keys", strings.NewReader(`{"name":"notif-key"}`)))
	if rec.Code != http.StatusCreated {
		t.Fatalf("create fresh api key = %d %s", rec.Code, rec.Body.String())
	}
	var freshKey struct {
		APIKey struct {
			Token string `json:"token"`
		} `json:"apiKey"`
	}
	if err := json.Unmarshal(rec.Body.Bytes(), &freshKey); err != nil || freshKey.APIKey.Token == "" {
		t.Fatalf("fresh api key = %+v err=%v", freshKey, err)
	}
	req = httptest.NewRequest(http.MethodPost, "/api/v1/notifications/deliveries/"+testResp.DeliveryID+"/retry", nil)
	req.Header.Set("Authorization", "Bearer "+freshKey.APIKey.Token)
	rec = httptest.NewRecorder()
	srv.ServeHTTP(rec, req)
	if rec.Code != http.StatusConflict {
		t.Fatalf("api key retry pending delivery status = %d, want 409", rec.Code)
	}
	var retryAudit int
	if err := pool.QueryRow(ctx, `SELECT count(*) FROM cadelora.audit_log WHERE org_id=$1::uuid AND action='notification_delivery.retried' AND target_id=$2`, orgA, testResp.DeliveryID).Scan(&retryAudit); err != nil {
		t.Fatal(err)
	}
	if retryAudit != 1 {
		t.Fatalf("retry audit rows = %d, want 1", retryAudit)
	}
	rec = httptest.NewRecorder()
	srv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/notifications/endpoints/"+notifResp.Endpoint.ID+"/test", nil))
	if rec.Code != http.StatusAccepted {
		t.Fatalf("developer test notification = %d %s", rec.Code, rec.Body.String())
	}
	rec = httptest.NewRecorder()
	adminSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodDelete, "/api/v1/notifications/endpoints/"+notifResp.Endpoint.ID, nil))
	if rec.Code != http.StatusOK {
		t.Fatalf("delete notification endpoint status = %d", rec.Code)
	}
	// MCP notification CRUD works with a write-scoped API key.
	_, out = mcpCall(srv, `{"jsonrpc":"2.0","id":30,"method":"tools/call","params":{"name":"create_notification_endpoint","arguments":{"kind":"webhook","name":"mcp-alerts","target":"https://example.com/mcp-hook","events":["run.dead_lettered","action.pending"]}}}`, freshKey.APIKey.Token)
	sc, _ = toolResult(out)["structuredContent"].(map[string]any)
	mcpEndpoint, _ := sc["endpoint"].(map[string]any)
	mcpEndpointID, _ := mcpEndpoint["id"].(string)
	if mcpEndpointID == "" || !strings.HasPrefix(sc["secret"].(string), "whsec_") {
		t.Fatalf("mcp create_notification_endpoint = %v", out)
	}
	_, out = mcpCall(srv, `{"jsonrpc":"2.0","id":31,"method":"tools/call","params":{"name":"update_notification_endpoint","arguments":{"endpoint_id":"`+mcpEndpointID+`","name":"mcp-alerts-renamed","target":"https://example.com/mcp-hook2","events":["run.dead_lettered"],"enabled":false}}}`, freshKey.APIKey.Token)
	sc, _ = toolResult(out)["structuredContent"].(map[string]any)
	updated, _ := sc["endpoint"].(map[string]any)
	if toolResult(out)["isError"] == true || updated["name"] != "mcp-alerts-renamed" || updated["enabled"] != false {
		t.Fatalf("mcp update_notification_endpoint = %v", out)
	}
	_, out = mcpCall(srv, `{"jsonrpc":"2.0","id":32,"method":"tools/call","params":{"name":"list_notification_endpoints","arguments":{}}}`, freshKey.APIKey.Token)
	if toolResult(out)["isError"] == true || !strings.Contains(string(mustJSON(toolResult(out)["structuredContent"])), "mcp-alerts-renamed") {
		t.Fatalf("mcp list_notification_endpoints = %v", out)
	}
	_, out = mcpCall(srv, `{"jsonrpc":"2.0","id":33,"method":"tools/call","params":{"name":"delete_notification_endpoint","arguments":{"endpoint_id":"`+mcpEndpointID+`"}}}`, freshKey.APIKey.Token)
	if toolResult(out)["isError"] == true {
		t.Fatalf("mcp delete_notification_endpoint = %v", out)
	}

	// Audit log is admin-only and includes workspace mutations.
	rec = httptest.NewRecorder()
	adminSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/v1/audit", nil))
	if rec.Code != http.StatusOK || !strings.Contains(rec.Body.String(), "api_key.created") {
		t.Fatalf("admin audit status = %d: %s", rec.Code, rec.Body.String())
	}
	rec = httptest.NewRecorder()
	adminSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/v1/audit?action=api_key.created&actor=user_a", nil))
	if rec.Code != http.StatusOK || !strings.Contains(rec.Body.String(), "api_key.created") {
		t.Fatalf("audit filter status = %d: %s", rec.Code, rec.Body.String())
	}
	rec = httptest.NewRecorder()
	adminSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/v1/audit?action=queue.updated", nil))
	if rec.Code != http.StatusOK || !strings.Contains(rec.Body.String(), "queue.updated") {
		t.Fatalf("queue audit filter status = %d: %s", rec.Code, rec.Body.String())
	}
	rec = httptest.NewRecorder()
	adminSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/v1/audit?action=does.not.exist", nil))
	if rec.Code != http.StatusOK || strings.Contains(rec.Body.String(), "api_key.created") {
		t.Fatalf("audit unknown filter = %d %s", rec.Code, rec.Body.String())
	}
	rec = httptest.NewRecorder()
	srv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/v1/audit", nil))
	if rec.Code != http.StatusForbidden {
		t.Fatalf("developer audit status = %d, want 403", rec.Code)
	}

	// Replay is operator-only and org-scoped.
	rec = httptest.NewRecorder()
	operatorSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/jobs", strings.NewReader(`{"queueId":"`+queueA+`","task":"echo"}`)))
	if rec.Code != http.StatusCreated {
		t.Fatalf("create run for replay status = %d: %s", rec.Code, rec.Body.String())
	}
	var runResp struct {
		ID string `json:"id"`
	}
	if err := json.Unmarshal(rec.Body.Bytes(), &runResp); err != nil {
		t.Fatal(err)
	}
	if _, err := pool.Exec(ctx, `UPDATE cadelora.jobs SET status='failed' WHERE job_id=$1::uuid`, runResp.ID); err != nil {
		t.Fatal(err)
	}
	rec = httptest.NewRecorder()
	operatorSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/runs/"+runResp.ID+"/replay", strings.NewReader(`{"reason":"fixed upstream"}`)))
	if rec.Code != http.StatusOK || !strings.Contains(rec.Body.String(), `"status":"ready"`) {
		t.Fatalf("operator replay status = %d: %s", rec.Code, rec.Body.String())
	}
	rec = httptest.NewRecorder()
	srv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/runs/"+runResp.ID+"/replay", strings.NewReader(`{"reason":"developer attempt"}`)))
	if rec.Code != http.StatusForbidden {
		t.Fatalf("developer replay status = %d, want 403", rec.Code)
	}
	rec = httptest.NewRecorder()
	operatorSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/runs/"+jobB+"/replay", strings.NewReader(`{"reason":"cross org attempt"}`)))
	if rec.Code != http.StatusNotFound {
		t.Fatalf("cross-org replay status = %d, want 404", rec.Code)
	}

	// Share links: operators create/revoke, public route needs no auth and exposes no internals.
	rec = httptest.NewRecorder()
	operatorSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/runs/"+runResp.ID+"/share-links", strings.NewReader(`{"expiresInHours":1}`)))
	if rec.Code != http.StatusCreated {
		t.Fatalf("create share link status = %d: %s", rec.Code, rec.Body.String())
	}
	var shareResp struct {
		Token     string `json:"token"`
		ShareLink struct {
			ID string `json:"id"`
		} `json:"shareLink"`
	}
	if err := json.Unmarshal(rec.Body.Bytes(), &shareResp); err != nil {
		t.Fatal(err)
	}
	if !strings.HasPrefix(shareResp.Token, "cdlr_share_") {
		t.Fatalf("share token = %q", shareResp.Token)
	}
	rec = httptest.NewRecorder()
	New(cfg, store).Handler().ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/v1/share/"+shareResp.Token, nil))
	if rec.Code != http.StatusOK || !strings.Contains(rec.Body.String(), `"task":"echo"`) || strings.Contains(rec.Body.String(), `"orgId"`) || strings.Contains(rec.Body.String(), `"workerId"`) {
		t.Fatalf("public share status = %d: %s", rec.Code, rec.Body.String())
	}
	rec = httptest.NewRecorder()
	srv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/runs/"+runResp.ID+"/share-links", strings.NewReader(`{}`)))
	if rec.Code != http.StatusForbidden {
		t.Fatalf("developer share create status = %d, want 403", rec.Code)
	}
	rec = httptest.NewRecorder()
	operatorSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodDelete, "/api/v1/share-links/"+shareResp.ShareLink.ID, nil))
	if rec.Code != http.StatusOK {
		t.Fatalf("revoke share link status = %d", rec.Code)
	}
	rec = httptest.NewRecorder()
	New(cfg, store).Handler().ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/v1/share/"+shareResp.Token, nil))
	if rec.Code != http.StatusNotFound {
		t.Fatalf("revoked share status = %d, want 404", rec.Code)
	}

	// A Clerk org id is mapped to an internal workspace with a default queue.
	clerkSrv := NewWithAuth(cfg, store, orgAuth{orgID: "org_clerk_new", role: "admin"}).Handler()
	rec = httptest.NewRecorder()
	clerkSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/v1/queues", nil))
	if rec.Code != http.StatusOK || !strings.Contains(rec.Body.String(), `"name":"default"`) {
		t.Fatalf("clerk workspace queues = %d %s", rec.Code, rec.Body.String())
	}
	rec = httptest.NewRecorder()
	clerkSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/v1/members", nil))
	if rec.Code != http.StatusOK || !strings.Contains(rec.Body.String(), `"role":"admin"`) {
		t.Fatalf("clerk workspace members = %d %s", rec.Code, rec.Body.String())
	}
}

func mustJSON(v any) []byte {
	b, _ := json.Marshal(v)
	return b
}
