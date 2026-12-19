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

func TestAPIKeyScopesAndExpiry(t *testing.T) {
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
	cfg := config.Config{ConsoleOrigin: "https://cadelora.test", ArtifactDir: t.TempDir(), EncryptionKey: "0102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f20"}
	adminSrv := NewWithAuth(cfg, store, orgAuth{orgID: orgID, role: "admin"}).Handler()
	srv := NewWithAuth(cfg, store, orgAuth{orgID: orgID, role: "developer"}).Handler()

	// Read-only key is accepted for reads and refused for writes in MCP.
	rec := httptest.NewRecorder()
	adminSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/api-keys", strings.NewReader(`{"name":"read only","scopes":["mcp:read"],"expiresInDays":30}`)))
	if rec.Code != 201 {
		t.Fatalf("create read-only key = %d %s", rec.Code, rec.Body.String())
	}
	var created struct {
		APIKey struct {
			Scopes    []string `json:"scopes"`
			ExpiresAt string   `json:"expiresAt"`
			Token     string   `json:"token"`
		} `json:"apiKey"`
	}
	if err := json.Unmarshal(rec.Body.Bytes(), &created); err != nil {
		t.Fatal(err)
	}
	if strings.Join(created.APIKey.Scopes, ",") != "mcp:read" || created.APIKey.ExpiresAt == "" || !strings.HasPrefix(created.APIKey.Token, "cdlr_live_") {
		t.Fatalf("created key = %+v", created)
	}
	mcp := func(token, body string) map[string]any {
		req := httptest.NewRequest(http.MethodPost, "/mcp", strings.NewReader(body))
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("Authorization", "Bearer "+token)
		rec := httptest.NewRecorder()
		srv.ServeHTTP(rec, req)
		if rec.Code != 200 {
			t.Fatalf("mcp status = %d %s", rec.Code, rec.Body.String())
		}
		var out map[string]any
		_ = json.Unmarshal(rec.Body.Bytes(), &out)
		res, _ := out["result"].(map[string]any)
		return res
	}
	if res := mcp(created.APIKey.Token, `{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"list_queues","arguments":{}}}`); res["isError"] == true {
		t.Fatalf("read-only list_queues = %v", res)
	}
	if res := mcp(created.APIKey.Token, `{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"run_task","arguments":{"queue_id":"`+queueID+`","task":"echo"}}}`); res["isError"] != true {
		t.Fatalf("read-only run_task = %v", res)
	}

	// Read-only keys cannot mutate through REST.
	req := httptest.NewRequest(http.MethodPost, "/api/v1/jobs", strings.NewReader(`{"queueId":"`+queueID+`","task":"echo"}`))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", "Bearer "+created.APIKey.Token)
	rec = httptest.NewRecorder()
	srv.ServeHTTP(rec, req)
	if rec.Code != 403 || !strings.Contains(rec.Body.String(), "API_KEY_READ_ONLY") {
		t.Fatalf("read-only REST create = %d %s", rec.Code, rec.Body.String())
	}
	req = httptest.NewRequest(http.MethodGet, "/api/v1/jobs", nil)
	req.Header.Set("Authorization", "Bearer "+created.APIKey.Token)
	rec = httptest.NewRecorder()
	srv.ServeHTTP(rec, req)
	if rec.Code != 200 {
		t.Fatalf("read-only REST list = %d", rec.Code)
	}

	// Invalid scopes are rejected.
	rec = httptest.NewRecorder()
	adminSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/api-keys", strings.NewReader(`{"name":"bad","scopes":["mcp:admin"]}`)))
	if rec.Code != 400 {
		t.Fatalf("invalid scope create = %d", rec.Code)
	}

	// Expired keys stop authenticating.
	past := time.Now().UTC().Add(-time.Hour)
	expired, err := store.CreateAPIKeyWithOptions(ctx, orgID, "expired", "user_a", []string{"mcp:read"}, &past)
	if err != nil {
		t.Fatal(err)
	}
	req = httptest.NewRequest(http.MethodGet, "/api/v1/jobs", nil)
	req.Header.Set("Authorization", "Bearer "+expired.Token)
	rec = httptest.NewRecorder()
	srv.ServeHTTP(rec, req)
	if rec.Code != 401 {
		t.Fatalf("expired key status = %d, want 401", rec.Code)
	}
	rec = httptest.NewRecorder()
	adminSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/v1/api-keys", nil))
	if rec.Code != 200 || !strings.Contains(rec.Body.String(), `"scopes":["mcp:read"]`) || !strings.Contains(rec.Body.String(), `"expiresAt"`) {
		t.Fatalf("list keys = %d %s", rec.Code, rec.Body.String())
	}
}
