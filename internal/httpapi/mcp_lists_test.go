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

func TestMCPListToolsReturnEmptyArrays(t *testing.T) {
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
	cfg := config.Config{ConsoleOrigin: "https://cadelora.test"}
	srv := NewWithAuth(cfg, store, orgAuth{orgID: orgID, role: "admin"}).Handler()
	call := func(name, args string) map[string]any {
		body := `{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"` + name + `","arguments":` + args + `}}`
		rec := httptest.NewRecorder()
		req := httptest.NewRequest(http.MethodPost, "/mcp", strings.NewReader(body))
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("Authorization", "Bearer eyJhbGciOiJSUzI1NiJ9.e30.c2ln")
		srv.ServeHTTP(rec, req)
		if rec.Code != http.StatusOK {
			t.Fatalf("%s status = %d %s", name, rec.Code, rec.Body.String())
		}
		var out map[string]any
		if err := json.Unmarshal(rec.Body.Bytes(), &out); err != nil {
			t.Fatal(err)
		}
		res, _ := out["result"].(map[string]any)
		if res["isError"] == true {
			t.Fatalf("%s returned error: %v", name, res)
		}
		sc, _ := res["structuredContent"].(map[string]any)
		return sc
	}
	emptyRunID := uuid.NewString()
	for _, tc := range []struct {
		tool string
		args string
		key  string
	}{
		{"list_runs", `{}`, "runs"},
		{"list_workers", `{}`, "workers"},
		{"list_actions", `{}`, "actions"},
		{"list_actions", `{"status":"pending"}`, "actions"},
		{"list_schedules", `{}`, "schedules"},
		{"list_batches", `{}`, "batches"},
		{"list_artifacts", `{}`, "artifacts"},
		{"list_share_links", `{"run_id":"` + emptyRunID + `"}`, "shareLinks"},
		{"list_notification_endpoints", `{}`, "endpoints"},
		{"list_notification_deliveries", `{}`, "deliveries"},
		{"list_audit", `{}`, "entries"},
	} {
		sc := call(tc.tool, tc.args)
		arr, ok := sc[tc.key].([]any)
		if !ok || len(arr) != 0 {
			t.Fatalf("%s %s = %#v, want empty array", tc.tool, tc.key, sc[tc.key])
		}
	}
	if sc := call("list_queues", `{}`); len(sc["queues"].([]any)) != 1 {
		t.Fatalf("list_queues = %#v", sc["queues"])
	}
	if sc := call("list_tasks", `{}`); len(sc["tasks"].([]any)) == 0 {
		t.Fatalf("list_tasks = %#v", sc["tasks"])
	}
}
