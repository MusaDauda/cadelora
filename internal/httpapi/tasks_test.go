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

func TestTasksQueuesAndSchedules(t *testing.T) {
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
	queueA := uuid.NewString()
	if _, err := pool.Exec(ctx, `INSERT INTO cadelora.orgs (org_id,name,slug) VALUES ($1::uuid,'A','a'),($2::uuid,'B','b')`, orgA, orgB); err != nil {
		t.Fatal(err)
	}
	if _, err := pool.Exec(ctx, `INSERT INTO cadelora.queues (queue_id,org_id,name) VALUES ($1::uuid,$2::uuid,'default')`, queueA, orgA); err != nil {
		t.Fatal(err)
	}
	if _, err := pool.Exec(ctx, `INSERT INTO cadelora.org_entitlements (org_id) VALUES ($1::uuid),($2::uuid) ON CONFLICT DO NOTHING`, orgA, orgB); err != nil {
		t.Fatal(err)
	}
	cfg := config.Config{ConsoleOrigin: "https://cadelora.test", ArtifactDir: t.TempDir(), EncryptionKey: "0102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f20"}
	devSrv := NewWithAuth(cfg, store, orgAuth{orgID: orgA, role: "developer"}).Handler()
	opSrv := NewWithAuth(cfg, store, orgAuth{orgID: orgA, role: "operator"}).Handler()
	orgBSrv := NewWithAuth(cfg, store, orgAuth{orgID: orgB, role: "operator"}).Handler()
	key, err := store.CreateAPIKey(ctx, orgA, "tasks-test", "user_a")
	if err != nil {
		t.Fatal(err)
	}
	roKey, err := store.CreateAPIKeyWithOptions(ctx, orgA, "tasks-ro", "user_a", []string{"mcp:read"}, nil)
	if err != nil {
		t.Fatal(err)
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

	// Built-in + custom tasks.
	rec, out := call(devSrv, http.MethodGet, "/api/v1/tasks", "", "")
	if rec.Code != 200 || len(out["tasks"].([]any)) != 10 {
		t.Fatalf("list tasks = %d %v", rec.Code, out)
	}
	for _, bad := range []string{
		`{"name":"echo","config":{"url":"https://example.com"}}`,
		`{"name":"bad","config":{"url":"http://example.com"}}`,
		`{"name":"bad2","config":{"url":"https://example.com","method":"TRACE"}}`,
	} {
		rec, _ = call(devSrv, http.MethodPost, "/api/v1/tasks", bad, "")
		if rec.Code != 400 {
			t.Fatalf("bad task %s = %d", bad, rec.Code)
		}
	}
	rec, out = call(devSrv, http.MethodPost, "/api/v1/tasks", `{"name":"check-status","description":"GET status","config":{"url":"https://example.com/status","method":"GET","timeoutSeconds":5}}`, "")
	task, _ := out["task"].(map[string]any)
	taskID, _ := task["id"].(string)
	if rec.Code != 201 || taskID == "" || task["name"] != "check-status" {
		t.Fatalf("create task = %d %v", rec.Code, out)
	}
	rec, _ = call(devSrv, http.MethodPost, "/api/v1/tasks", `{"name":"check-status","config":{"url":"https://example.com/status"}}`, "")
	if rec.Code != 409 {
		t.Fatalf("duplicate task = %d", rec.Code)
	}
	rec, out = call(devSrv, http.MethodGet, "/api/v1/tasks", "", "")
	if len(out["tasks"].([]any)) != 11 {
		t.Fatalf("tasks after create = %v", out)
	}

	// Admission requires a known, enabled task.
	rec, _ = call(devSrv, http.MethodPost, "/api/v1/jobs", `{"queueId":"`+queueA+`","task":"missing-task"}`, "")
	if rec.Code != 400 {
		t.Fatalf("unknown task job = %d %s", rec.Code, rec.Body.String())
	}
	rec, out = call(devSrv, http.MethodPost, "/api/v1/jobs", `{"queueId":"`+queueA+`","task":"check-status","payload":{"probe":true}}`, "")
	if rec.Code != 201 || out["id"] == nil || out["task"] != "check-status" {
		t.Fatalf("custom task job = %d %v", rec.Code, out)
	}
	// Whitespace around a built-in task name is trimmed.
	rec, out = call(devSrv, http.MethodPost, "/api/v1/jobs", `{"queueId":"`+queueA+`","task":"  echo  "}`, "")
	if rec.Code != 201 || out["task"] != "echo" {
		t.Fatalf("trimmed task job = %d %v", rec.Code, out)
	}
	// Editing a task after admission must not change already-queued runs.
	rec, out = call(devSrv, http.MethodPut, "/api/v1/tasks/"+taskID, `{"description":"Updated","config":{"url":"https://example.com/changed","method":"GET","timeoutSeconds":10},"enabled":false}`, "")
	if rec.Code != 200 || out["task"].(map[string]any)["enabled"] != false {
		t.Fatalf("update task = %d %v", rec.Code, out)
	}
	// Omitting description keeps the existing one.
	rec, out = call(devSrv, http.MethodPut, "/api/v1/tasks/"+taskID, `{"config":{"url":"https://example.com/changed","method":"GET","timeoutSeconds":10},"enabled":false}`, "")
	if rec.Code != 200 || out["task"].(map[string]any)["description"] != "Updated" {
		t.Fatalf("update task without description = %d %v", rec.Code, out)
	}
	assignment, err := store.ClaimWork(ctx, queueA, "w-1", time.Minute)
	if err != nil {
		t.Fatalf("claim: %v", err)
	}
	if assignment.TaskKind != "http" || !strings.Contains(string(assignment.TaskConfig), "https://example.com/status") || strings.Contains(string(assignment.TaskConfig), "changed") {
		t.Fatalf("assignment kind=%q config=%s", assignment.TaskKind, assignment.TaskConfig)
	}
	// Disabled custom task is skipped by the scheduler.
	if _, err := pool.Exec(ctx, `UPDATE cadelora.schedules SET next_run_at=now() WHERE org_id=$1::uuid`, orgA); err != nil {
		t.Fatal(err)
	}
	if _, err := store.CreateSchedule(ctx, orgA, queueA, "disabled-task", "check-status", "* * * * *", "UTC", []byte("{}"), "user", "user_a"); err != nil {
		t.Fatal(err)
	}
	if _, err := pool.Exec(ctx, `UPDATE cadelora.schedules SET next_run_at=now()-interval '1 second' WHERE org_id=$1::uuid AND name='disabled-task'`, orgA); err != nil {
		t.Fatal(err)
	}
	if n, err := store.RunDueSchedules(ctx, time.Now().UTC(), 10); err != nil || n != 0 {
		t.Fatalf("scheduler admitted disabled task runs = %d err=%v", n, err)
	}
	rec, _ = call(devSrv, http.MethodPost, "/api/v1/jobs", `{"queueId":"`+queueA+`","task":"check-status"}`, "")
	if rec.Code != 400 || !strings.Contains(rec.Body.String(), "disabled") {
		t.Fatalf("disabled task job = %d %s", rec.Code, rec.Body.String())
	}
	rec, _ = call(orgBSrv, http.MethodPut, "/api/v1/tasks/"+taskID, `{"description":"x","config":{"url":"https://example.com"},"enabled":true}`, "")
	if rec.Code != 404 {
		t.Fatalf("cross-org task update = %d", rec.Code)
	}

	// Queues: operators create/delete, developers cannot, in-use delete blocked.
	rec, _ = call(devSrv, http.MethodPost, "/api/v1/queues", `{"name":"emails"}`, "")
	if rec.Code != 403 {
		t.Fatalf("developer create queue = %d", rec.Code)
	}
	rec, out = call(opSrv, http.MethodPost, "/api/v1/queues", `{"name":"emails"}`, "")
	newQueue, _ := out["queue"].(map[string]any)
	newQueueID, _ := newQueue["id"].(string)
	if rec.Code != 201 || newQueueID == "" {
		t.Fatalf("create queue = %d %v", rec.Code, out)
	}
	rec, _ = call(opSrv, http.MethodPost, "/api/v1/queues", `{"name":"emails"}`, "")
	if rec.Code != 409 {
		t.Fatalf("duplicate queue = %d", rec.Code)
	}
	rec, _ = call(opSrv, http.MethodDelete, "/api/v1/queues/"+queueA, "", "")
	if rec.Code != 409 || !strings.Contains(rec.Body.String(), "QUEUE_IN_USE") {
		t.Fatalf("delete in-use queue = %d %s", rec.Code, rec.Body.String())
	}
	rec, _ = call(opSrv, http.MethodDelete, "/api/v1/queues/"+newQueueID, "", "")
	if rec.Code != 200 {
		t.Fatalf("delete queue = %d %s", rec.Code, rec.Body.String())
	}
	rec, _ = call(orgBSrv, http.MethodDelete, "/api/v1/queues/"+newQueueID, "", "")
	if rec.Code != 404 {
		t.Fatalf("cross-org queue delete = %d", rec.Code)
	}

	// Schedules: preview, create, update, run now, delete.
	rec, out = call(devSrv, http.MethodPost, "/api/v1/schedules/preview", `{"cron":"0 9 * * 1-5","timezone":"UTC"}`, "")
	if rec.Code != 200 || len(out["nextRuns"].([]any)) != 5 {
		t.Fatalf("preview = %d %v", rec.Code, out)
	}
	rec, _ = call(devSrv, http.MethodPost, "/api/v1/schedules/preview", `{"cron":"bad"}`, "")
	if rec.Code != 400 {
		t.Fatalf("bad preview = %d", rec.Code)
	}
	rec, out = call(devSrv, http.MethodPost, "/api/v1/schedules", `{"queueId":"`+queueA+`","name":"daily","task":"echo","cron":"0 9 * * *","timezone":"UTC"}`, "")
	sched, _ := out["schedule"].(map[string]any)
	schedID, _ := sched["id"].(string)
	if rec.Code != 201 || schedID == "" {
		t.Fatalf("create schedule = %d %v", rec.Code, out)
	}
	rec, out = call(devSrv, http.MethodPut, "/api/v1/schedules/"+schedID, `{"name":"weekday","task":"echo","cron":"0 9 * * 1-5","timezone":"UTC","payload":{"v":1}}`, "")
	if rec.Code != 200 || out["schedule"].(map[string]any)["name"] != "weekday" {
		t.Fatalf("update schedule = %d %v", rec.Code, out)
	}
	rec, out = call(devSrv, http.MethodPost, "/api/v1/schedules/"+schedID+"/run", "", "")
	if rec.Code != 201 || out["job"].(map[string]any)["task"] != "echo" {
		t.Fatalf("run schedule now = %d %v", rec.Code, out)
	}
	rec, _ = call(devSrv, http.MethodDelete, "/api/v1/schedules/"+schedID, "", "")
	if rec.Code != 200 {
		t.Fatalf("delete schedule = %d", rec.Code)
	}
	rec, _ = call(devSrv, http.MethodPost, "/api/v1/schedules/"+schedID+"/run", "", "")
	if rec.Code != 404 {
		t.Fatalf("run deleted schedule = %d", rec.Code)
	}

	// MCP: list/create task, queue creation perms, schedule tools.
	mcpCall := func(h http.Handler, token, body string) map[string]any {
		req := httptest.NewRequest(http.MethodPost, "/mcp", strings.NewReader(body))
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("Authorization", "Bearer "+token)
		rec := httptest.NewRecorder()
		h.ServeHTTP(rec, req)
		if rec.Code != 200 {
			t.Fatalf("mcp = %d %s", rec.Code, rec.Body.String())
		}
		var out map[string]any
		_ = json.Unmarshal(rec.Body.Bytes(), &out)
		res, _ := out["result"].(map[string]any)
		return res
	}
	if res := mcpCall(devSrv, key.Token, `{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"list_tasks","arguments":{}}}`); res["isError"] == true {
		t.Fatalf("mcp list_tasks = %v", res)
	}
	res := mcpCall(devSrv, key.Token, `{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"create_task","arguments":{"name":"mcp-http","config":{"url":"https://example.com/hook","method":"POST"}}}}`)
	if res["isError"] == true {
		t.Fatalf("mcp create_task = %v", res)
	}
	if res := mcpCall(devSrv, roKey.Token, `{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"create_task","arguments":{"name":"ro-http","config":{"url":"https://example.com"}}}}`); res["isError"] != true {
		t.Fatalf("mcp read-only create_task = %v", res)
	}
	if res := mcpCall(devSrv, key.Token, `{"jsonrpc":"2.0","id":4,"method":"tools/call","params":{"name":"create_queue","arguments":{"name":"mcp-queue"}}}`); res["isError"] != true {
		t.Fatalf("mcp api-key create_queue = %v", res)
	}
	// Operator session via MCP uses the org auth handler (no bearer token).
	opMCP := func(body string) map[string]any {
		req := httptest.NewRequest(http.MethodPost, "/mcp", strings.NewReader(body))
		req.Header.Set("Content-Type", "application/json")
		rec := httptest.NewRecorder()
		opSrv.ServeHTTP(rec, req)
		var out map[string]any
		_ = json.Unmarshal(rec.Body.Bytes(), &out)
		res, _ := out["result"].(map[string]any)
		return res
	}
	if res := opMCP(`{"jsonrpc":"2.0","id":5,"method":"tools/call","params":{"name":"create_queue","arguments":{"name":"mcp-queue"}}}`); res["isError"] == true {
		t.Fatalf("mcp operator create_queue = %v", res)
	}
	// Delete task via REST as cleanup check.
	rec, _ = call(devSrv, http.MethodDelete, "/api/v1/tasks/"+taskID, "", "")
	if rec.Code != 200 {
		t.Fatalf("delete task = %d %s", rec.Code, rec.Body.String())
	}
}
