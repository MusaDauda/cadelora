package httpapi

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"sort"
	"strings"
	"sync"
	"testing"

	"github.com/MusaDauda/cadelora/internal/artifacts"
	"github.com/MusaDauda/cadelora/internal/config"
	"github.com/MusaDauda/cadelora/internal/sandbox"
	"github.com/MusaDauda/cadelora/internal/store/postgres"
	"github.com/google/uuid"
)

func fakeArchilSandboxes(t *testing.T) (*httptest.Server, func() map[string]string) {
	t.Helper()
	var mu sync.Mutex
	boxes := map[string]map[string]any{}
	seq := 0
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		mu.Lock()
		defer mu.Unlock()
		if r.Header.Get("Authorization") != "Bearer archil-test-key" {
			w.WriteHeader(401)
			return
		}
		w.Header().Set("Content-Type", "application/json")
		ok := func(code int, data any) {
			w.WriteHeader(code)
			_ = json.NewEncoder(w).Encode(map[string]any{"success": true, "data": data})
		}
		switch {
		case r.Method == http.MethodPost && r.URL.Path == "/api/sandboxes":
			var body map[string]any
			_ = json.NewDecoder(r.Body).Decode(&body)
			name, _ := body["name"].(string)
			for _, b := range boxes {
				if b["name"] == name {
					w.WriteHeader(409)
					_ = json.NewEncoder(w).Encode(map[string]any{"success": false, "error": "A sandbox with this name already exists"})
					return
				}
			}
			seq++
			id := fmt.Sprintf("sb-%d", seq)
			boxes[id] = map[string]any{"sandbox_id": id, "name": name, "status": "pending", "base_image": body["base_image"], "vcpu_count": body["vcpu_count"], "mem_size_mib": body["mem_size_mib"]}
			ok(202, boxes[id])
		case r.Method == http.MethodGet && r.URL.Path == "/api/sandboxes":
			list := []map[string]any{}
			for _, b := range boxes {
				list = append(list, b)
			}
			ok(200, list)
		case strings.HasPrefix(r.URL.Path, "/api/sandboxes/"):
			rest := strings.TrimPrefix(r.URL.Path, "/api/sandboxes/")
			parts := strings.Split(rest, "/")
			id := parts[0]
			b, exists := boxes[id]
			if !exists {
				w.WriteHeader(404)
				_ = json.NewEncoder(w).Encode(map[string]any{"success": false, "error": "not found"})
				return
			}
			if r.Method == http.MethodGet && len(parts) == 1 {
				ok(200, b)
				return
			}
			if r.Method == http.MethodDelete && len(parts) == 1 {
				delete(boxes, id)
				_ = json.NewEncoder(w).Encode(map[string]any{"success": true})
				return
			}
			if r.Method == http.MethodGet && len(parts) == 2 && parts[1] == "usage" {
				ok(200, map[string]any{"vcpu_hours": 1.5, "memory_gib_hours": 3, "cost": 0.1425})
				return
			}
			if r.Method == http.MethodPost && len(parts) == 2 {
				switch parts[1] {
				case "pause":
					b["status"] = "paused"
				case "resume":
					b["status"] = "running"
				case "stop":
					b["status"] = "stopped"
				}
				ok(200, b)
				return
			}
			w.WriteHeader(404)
		default:
			w.WriteHeader(404)
		}
	}))
	statuses := func() map[string]string {
		mu.Lock()
		defer mu.Unlock()
		out := map[string]string{}
		for id, b := range boxes {
			out[id], _ = b["status"].(string)
		}
		return out
	}
	return srv, statuses
}

func TestSandboxEndpointsAndMCP(t *testing.T) {
	dbURL := os.Getenv("TEST_DATABASE_URL")
	if dbURL == "" {
		t.Skip("TEST_DATABASE_URL not set")
	}
	ctx := context.Background()
	pool, err := postgres.OpenPool(ctx, dbURL)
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
	store, err := postgres.Open(ctx, dbURL)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(store.Close)
	orgA, orgB := uuid.NewString(), uuid.NewString()
	if _, err := pool.Exec(ctx, `INSERT INTO cadelora.orgs (org_id,name,slug) VALUES ($1::uuid,'A','a'),($2::uuid,'B','b')`, orgA, orgB); err != nil {
		t.Fatal(err)
	}
	if _, err := pool.Exec(ctx, `INSERT INTO cadelora.org_entitlements (org_id) VALUES ($1::uuid),($2::uuid) ON CONFLICT DO NOTHING`, orgA, orgB); err != nil {
		t.Fatal(err)
	}

	fakeSrv, _ := fakeArchilSandboxes(t)
	defer fakeSrv.Close()
	provider := sandbox.NewArchilProvider("archil-test-key", "aws-us-east-1", fakeSrv.URL)
	cfg := config.Config{ConsoleOrigin: "http://localhost:5174", ArtifactDir: t.TempDir(), ArchilRegion: "aws-us-east-1", EncryptionKey: "0102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f20"}
	srv := NewWithProviders(cfg, store, orgAuth{orgID: orgA}, artifacts.NewLocal(cfg.ArtifactDir), provider).Handler()
	opSrv := NewWithProviders(cfg, store, orgAuth{orgID: orgA, role: "operator"}, artifacts.NewLocal(cfg.ArtifactDir), provider).Handler()
	viewerSrv := NewWithProviders(cfg, store, orgAuth{orgID: orgA, role: "viewer"}, artifacts.NewLocal(cfg.ArtifactDir), provider).Handler()
	orgBSrv := NewWithProviders(cfg, store, orgAuth{orgID: orgB, role: "operator"}, artifacts.NewLocal(cfg.ArtifactDir), provider).Handler()
	unconfigured := NewWithProviders(cfg, store, orgAuth{orgID: orgA}, artifacts.NewLocal(cfg.ArtifactDir), nil).Handler()
	key, err := store.CreateAPIKey(ctx, orgA, "sandbox-test", "user_a")
	if err != nil {
		t.Fatal(err)
	}

	call := func(h http.Handler, method, path, body, token string) (*httptest.ResponseRecorder, map[string]any) {
		var rdr *strings.Reader
		if body != "" {
			rdr = strings.NewReader(body)
		} else {
			rdr = strings.NewReader("")
		}
		req := httptest.NewRequest(method, path, rdr)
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

	// Unconfigured deployment reports gracefully.
	rec, out := call(unconfigured, http.MethodGet, "/api/v1/sandboxes", "", "")
	if rec.Code != 200 || out["configured"] != false {
		t.Fatalf("unconfigured list = %d %v", rec.Code, out)
	}
	rec, _ = call(unconfigured, http.MethodPost, "/api/v1/sandboxes", `{"name":"x"}`, "")
	if rec.Code != 503 {
		t.Fatalf("unconfigured create = %d", rec.Code)
	}

	// Viewer can read but not create.
	rec, out = call(viewerSrv, http.MethodGet, "/api/v1/sandboxes", "", "")
	if rec.Code != 200 || out["configured"] != true {
		t.Fatalf("viewer list = %d %v", rec.Code, out)
	}
	rec, _ = call(viewerSrv, http.MethodPost, "/api/v1/sandboxes", `{"name":"agent"}`, "")
	if rec.Code != 403 {
		t.Fatalf("viewer create = %d", rec.Code)
	}

	// Validation.
	for _, body := range []string{`{"name":"Bad Name"}`, `{"name":"ok","vcpuCount":9}`, `{"name":"ok","memSizeMiB":100}`, `{"name":"ok","baseImage":"bad image!"}`} {
		rec, _ = call(srv, http.MethodPost, "/api/v1/sandboxes", body, "")
		if rec.Code != 400 {
			t.Fatalf("validation %s = %d", body, rec.Code)
		}
	}

	// Create, duplicate, refresh, lifecycle, usage.
	rec, out = call(srv, http.MethodPost, "/api/v1/sandboxes", `{"name":"agent","baseImage":"python:3.13","vcpuCount":2,"memSizeMiB":2048}`, "")
	sb, _ := out["sandbox"].(map[string]any)
	id, _ := sb["id"].(string)
	if rec.Code != 201 || id == "" || sb["status"] != "pending" || sb["estimatedHourlyUsd"].(float64) < 0.14 {
		t.Fatalf("create = %d %v", rec.Code, out)
	}
	rec, _ = call(srv, http.MethodPost, "/api/v1/sandboxes", `{"name":"agent"}`, "")
	if rec.Code != 400 || !strings.Contains(rec.Body.String(), "already exists") {
		t.Fatalf("duplicate create = %d %s", rec.Code, rec.Body.String())
	}
	rec, out = call(srv, http.MethodGet, "/api/v1/sandboxes/"+id, "", "")
	if rec.Code != 200 || out["sandbox"].(map[string]any)["name"] != "agent" {
		t.Fatalf("get = %d %v", rec.Code, out)
	}
	rec, out = call(srv, http.MethodPost, "/api/v1/sandboxes/"+id+"/pause", "", "")
	if rec.Code != 200 || out["sandbox"].(map[string]any)["status"] != "paused" {
		t.Fatalf("pause = %d %v", rec.Code, out)
	}
	rec, out = call(srv, http.MethodPost, "/api/v1/sandboxes/"+id+"/resume", "", "")
	if rec.Code != 200 || out["sandbox"].(map[string]any)["status"] != "running" {
		t.Fatalf("resume = %d %v", rec.Code, out)
	}
	rec, out = call(srv, http.MethodPost, "/api/v1/sandboxes/"+id+"/stop", "", "")
	if rec.Code != 200 || out["sandbox"].(map[string]any)["status"] != "stopped" {
		t.Fatalf("stop = %d %v", rec.Code, out)
	}
	rec, out = call(srv, http.MethodGet, "/api/v1/sandboxes/"+id+"/usage", "", "")
	if rec.Code != 200 || out["usage"].(map[string]any)["vcpuHours"].(float64) != 1.5 {
		t.Fatalf("usage = %d %v", rec.Code, out)
	}

	// Cross-org isolation.
	rec, _ = call(orgBSrv, http.MethodGet, "/api/v1/sandboxes/"+id, "", "")
	if rec.Code != 404 {
		t.Fatalf("cross-org get = %d", rec.Code)
	}
	rec, _ = call(orgBSrv, http.MethodDelete, "/api/v1/sandboxes/"+id, "", "")
	if rec.Code != 404 {
		t.Fatalf("cross-org delete = %d", rec.Code)
	}

	// Delete: developer session and API key denied, operator allowed.
	rec, _ = call(srv, http.MethodDelete, "/api/v1/sandboxes/"+id, "", "")
	if rec.Code != 403 {
		t.Fatalf("developer delete = %d", rec.Code)
	}
	rec, _ = call(srv, http.MethodDelete, "/api/v1/sandboxes/"+id, "", key.Token)
	if rec.Code != 403 {
		t.Fatalf("api key delete = %d", rec.Code)
	}
	rec, out = call(opSrv, http.MethodDelete, "/api/v1/sandboxes/"+id, "", "")
	if rec.Code != 200 || out["sandbox"].(map[string]any)["status"] != "deleted" {
		t.Fatalf("operator delete = %d %v", rec.Code, out)
	}
	rec, out = call(srv, http.MethodGet, "/api/v1/sandboxes", "", "")
	if len(out["sandboxes"].([]any)) != 0 {
		t.Fatalf("list after delete = %v", out)
	}

	// Cap of 3 active sandboxes per workspace.
	for _, n := range []string{"one", "two", "three"} {
		rec, _ = call(srv, http.MethodPost, "/api/v1/sandboxes", `{"name":"`+n+`"}`, "")
		if rec.Code != 201 {
			t.Fatalf("create %s = %d %s", n, rec.Code, rec.Body.String())
		}
	}
	rec, _ = call(srv, http.MethodPost, "/api/v1/sandboxes", `{"name":"four"}`, "")
	if rec.Code != 409 || !strings.Contains(rec.Body.String(), "SANDBOX_LIMIT") {
		t.Fatalf("cap create = %d %s", rec.Code, rec.Body.String())
	}

	// Free one slot before the MCP create check.
	rec, out = call(srv, http.MethodGet, "/api/v1/sandboxes", "", "")
	firstID := out["sandboxes"].([]any)[0].(map[string]any)["id"].(string)
	rec, _ = call(opSrv, http.MethodDelete, "/api/v1/sandboxes/"+firstID, "", "")
	if rec.Code != 200 {
		t.Fatalf("pre-mcp delete = %d", rec.Code)
	}

	// MCP sandbox tools with API key; delete requires operator session.
	mcp := func(h http.Handler, body, token string) map[string]any {
		rec, out := call(h, http.MethodPost, "/mcp", body, token)
		if rec.Code != 200 {
			t.Fatalf("mcp status = %d %s", rec.Code, rec.Body.String())
		}
		res, _ := out["result"].(map[string]any)
		return res
	}
	if res := mcp(srv, `{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"list_sandboxes","arguments":{}}}`, key.Token); res["isError"] == true {
		t.Fatalf("mcp list_sandboxes = %v", res)
	}
	res := mcp(srv, `{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"create_sandbox","arguments":{"name":"mcp-box","base_image":"node:24-bookworm","vcpu_count":1,"mem_size_mib":512}}}`, key.Token)
	sc, _ := res["structuredContent"].(map[string]any)
	mcpBox, _ := sc["sandbox"].(map[string]any)
	mcpID, _ := mcpBox["id"].(string)
	if res["isError"] == true || mcpID == "" {
		t.Fatalf("mcp create_sandbox = %v", res)
	}
	res = mcp(srv, `{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"delete_sandbox","arguments":{"sandbox_id":"`+mcpID+`"}}}`, key.Token)
	if res["isError"] != true {
		t.Fatalf("mcp api-key delete = %v", res)
	}
	res = mcp(opSrv, `{"jsonrpc":"2.0","id":4,"method":"tools/call","params":{"name":"delete_sandbox","arguments":{"sandbox_id":"`+mcpID+`"}}}`, "")
	if res["isError"] == true {
		t.Fatalf("mcp operator delete = %v", res)
	}
}
