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
	"strconv"
	"strings"
	"sync"
	"testing"

	"github.com/MusaDauda/cadelora/internal/artifacts"
	"github.com/MusaDauda/cadelora/internal/config"
	"github.com/MusaDauda/cadelora/internal/sandbox"
	"github.com/MusaDauda/cadelora/internal/store/postgres"
	"github.com/google/uuid"
	"github.com/gorilla/websocket"
)

func testVarint(dst []byte, v uint64) []byte {
	for v >= 0x80 {
		dst = append(dst, byte(v)|0x80)
		v >>= 7
	}
	return append(dst, byte(v))
}

func testFrame(channel uint64, bodyField int, body []byte) []byte {
	f := testVarint(nil, channel<<3|0)
	f = testVarint(f, channel)
	f = testVarint(f, uint64(bodyField<<3|2))
	f = testVarint(f, uint64(len(body)))
	return append(f, body...)
}

func fakeArchilSandboxes(t *testing.T) (*httptest.Server, func(string, string), func(bool)) {
	t.Helper()
	var mu sync.Mutex
	execError := false
	fakePorts := map[int]bool{}
	boxes := map[string]map[string]any{}
	seq := 0
	up := websocket.Upgrader{CheckOrigin: func(*http.Request) bool { return true }, Subprotocols: []string{"archil.connect.v2"}}
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path == "/ws" {
			ws, err := up.Upgrade(w, r, nil)
			if err != nil {
				return
			}
			defer ws.Close()
			var firstFrame string
			for {
				_, frame, err := ws.ReadMessage()
				if err != nil {
					return
				}
				if firstFrame == "" {
					firstFrame = string(frame)
				}
				if len(frame) >= 4 && frame[len(frame)-4] == 0x08 && frame[len(frame)-3] == 0x01 && frame[len(frame)-2] == 0x3a && frame[len(frame)-1] == 0x00 {
					break
				}
			}
			mu.Lock()
			fail := execError
			mu.Unlock()
			if fail {
				errFrame := append(testVarint(nil, 1<<3|2), byte(len("exec_failed")))
				errFrame = append(errFrame, []byte("exec_failed")...)
				msgBytes := []byte("command failed")
				errFrame = append(errFrame, testVarint(nil, 2<<3|2)...)
				errFrame = append(errFrame, byte(len(msgBytes)))
				errFrame = append(errFrame, msgBytes...)
				_ = ws.WriteMessage(websocket.BinaryMessage, testFrame(1, 8, errFrame))
			} else {
				msg := []byte("hello from sandbox\n")
				if strings.Contains(firstFrame, "base64 -w0") {
					msg = []byte("aGVsbG8gZmlsZQ==")
				} else if strings.Contains(firstFrame, "find ") {
					msg = []byte("5\t/workspace/a.txt\n")
				} else if strings.Contains(firstFrame, "cat >") || strings.Contains(firstFrame, "rm -f") {
					msg = []byte("")
				}
				if len(msg) > 0 {
					out := []byte{0x08, 0x00, 0x12, byte(len(msg))}
					out = append(out, msg...)
					_ = ws.WriteMessage(websocket.BinaryMessage, testFrame(1, 4, out))
				}
				_ = ws.WriteMessage(websocket.BinaryMessage, testFrame(1, 7, []byte{0x08, 0x01, 0x10, 0x00}))
			}
			for {
				if _, _, err := ws.ReadMessage(); err != nil {
					return
				}
			}
		}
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
			ok(200, map[string]any{"sandboxes": list})
		case strings.HasPrefix(r.URL.Path, "/api/sandboxes/"):
			rest := strings.TrimPrefix(r.URL.Path, "/api/sandboxes/")
			parts := strings.Split(rest, "/")
			id := parts[0]
			if len(parts) >= 2 && parts[1] == "ports" {
				if r.Method == http.MethodGet && len(parts) == 2 {
					ports := []map[string]any{}
					for p := range fakePorts {
						ports = append(ports, map[string]any{"port": p, "hostname": fmt.Sprintf("%d-sb.example", p)})
					}
					ok(200, map[string]any{"ports": ports})
					return
				}
				if r.Method == http.MethodPut && len(parts) == 3 {
					port, _ := strconv.Atoi(parts[2])
					fakePorts[port] = true
					ok(200, map[string]any{"port": port, "hostname": fmt.Sprintf("%d-sb.example", port)})
					return
				}
				if r.Method == http.MethodDelete && len(parts) == 3 {
					port, _ := strconv.Atoi(parts[2])
					delete(fakePorts, port)
					w.WriteHeader(204)
					return
				}
			}
			b, exists := boxes[id]
			if !exists {
				w.WriteHeader(404)
				_ = json.NewEncoder(w).Encode(map[string]any{"success": false, "error": "not found"})
				return
			}
			if r.Method == http.MethodGet && len(parts) == 1 {
				w.WriteHeader(404)
				_ = json.NewEncoder(w).Encode(map[string]any{"success": false, "error": "Sandbox not found", "code": "not_found"})
				return
			}
			if r.Method == http.MethodDelete && len(parts) == 1 {
				delete(boxes, id)
				_ = json.NewEncoder(w).Encode(map[string]any{"success": true})
				return
			}
			if r.Method == http.MethodPost && len(parts) == 2 && parts[1] == "connections" {
				ok(200, map[string]any{"endpoint": "ws://" + r.Host + "/ws", "token": "tok"})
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
	setStatus := func(id, status string) {
		mu.Lock()
		defer mu.Unlock()
		if id == "*" {
			for _, b := range boxes {
				b["status"] = status
			}
			return
		}
		if b, ok := boxes[id]; ok {
			b["status"] = status
		}
	}
	setExecError := func(v bool) {
		mu.Lock()
		defer mu.Unlock()
		execError = v
	}
	return srv, setStatus, setExecError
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

	fakeSrv, setFakeStatus, setExecError := fakeArchilSandboxes(t)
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
	setFakeStatus("sb-1", "running")
	rec, out = call(srv, http.MethodGet, "/api/v1/sandboxes", "", "")
	if rec.Code != 200 || len(out["sandboxes"].([]any)) != 1 || out["sandboxes"].([]any)[0].(map[string]any)["status"] != "running" {
		t.Fatalf("list refresh = %d %v", rec.Code, out)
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
	rec, _ = call(srv, http.MethodGet, "/api/v1/sandboxes/"+id+"/usage", "", "")
	if rec.Code != 200 {
		t.Fatalf("second usage = %d", rec.Code)
	}
	var sandboxEvents int
	var sandboxCost, sandboxBilled int64
	_ = pool.QueryRow(ctx, `SELECT count(*), COALESCE(sum(cost_cents),0) FROM cadelora.usage_events WHERE org_id=$1::uuid AND metric_code='sandbox_vcpu_seconds'`, orgA).Scan(&sandboxEvents, &sandboxCost)
	_ = pool.QueryRow(ctx, `SELECT sandbox_cost_cents, billed_cents FROM cadelora.usage_rollups WHERE org_id=$1::uuid AND period_month=date_trunc('month', now())::date`, orgA).Scan(&sandboxCost, &sandboxBilled)
	if sandboxEvents != 1 || sandboxCost != 15 || sandboxBilled != 15 {
		t.Fatalf("sandbox metering events=%d cost=%d billed=%d", sandboxEvents, sandboxCost, sandboxBilled)
	}

	// Command execution inside a running sandbox.
	setFakeStatus("sb-1", "running")
	rec, out = call(srv, http.MethodPost, "/api/v1/sandboxes/"+id+"/exec", `{"command":"echo hello"}`, "")
	if rec.Code != 200 || !strings.Contains(out["exec"].(map[string]any)["stdout"].(string), "hello from sandbox") {
		t.Fatalf("exec = %d %v", rec.Code, out)
	}
	var execAudit int
	if err := pool.QueryRow(ctx, `SELECT count(*) FROM cadelora.audit_log WHERE org_id=$1::uuid AND action='sandbox.exec'`, orgA).Scan(&execAudit); err != nil || execAudit < 1 {
		t.Fatalf("exec audit count = %d err=%v", execAudit, err)
	}
	setExecError(true)
	rec, out = call(srv, http.MethodPost, "/api/v1/sandboxes/"+id+"/exec", `{"command":"false"}`, "")
	if rec.Code != 400 {
		t.Fatalf("failing exec = %d %v", rec.Code, out)
	}
	setExecError(false)
	if err := pool.QueryRow(ctx, `SELECT count(*) FROM cadelora.audit_log WHERE org_id=$1::uuid AND action='sandbox.exec' AND metadata->>'status'='error'`, orgA).Scan(&execAudit); err != nil || execAudit < 1 {
		t.Fatalf("failed exec audit count = %d err=%v", execAudit, err)
	}
	rec, _ = call(viewerSrv, http.MethodPost, "/api/v1/sandboxes/"+id+"/exec", `{"command":"echo hello"}`, "")
	if rec.Code != 403 {
		t.Fatalf("viewer exec = %d", rec.Code)
	}
	rec, _ = call(orgBSrv, http.MethodPost, "/api/v1/sandboxes/"+id+"/exec", `{"command":"echo hello"}`, "")
	if rec.Code != 404 {
		t.Fatalf("cross-org exec = %d", rec.Code)
	}
	setFakeStatus("sb-1", "stopped")
	rec, out = call(srv, http.MethodPost, "/api/v1/sandboxes/"+id+"/exec", `{"command":"echo hello"}`, "")
	if rec.Code != 400 || !strings.Contains(rec.Body.String(), "not running") {
		t.Fatalf("stopped exec = %d %s", rec.Code, rec.Body.String())
	}
	setFakeStatus("sb-1", "running")

	// Files and ports inside a running sandbox.
	rec, out = call(srv, http.MethodPut, "/api/v1/sandboxes/"+id+"/files?path=/workspace/note.txt", "hello", "")
	if rec.Code != 201 || out["file"].(map[string]any)["size"].(float64) != 5 {
		t.Fatalf("upload file = %d %v", rec.Code, out)
	}
	rec, out = call(srv, http.MethodGet, "/api/v1/sandboxes/"+id+"/files", "", "")
	if rec.Code != 200 || len(out["files"].([]any)) != 1 {
		t.Fatalf("list files = %d %v", rec.Code, out)
	}
	rec, _ = call(srv, http.MethodGet, "/api/v1/sandboxes/"+id+"/files/content?path=/workspace/a.txt", "", "")
	if rec.Code != 200 || rec.Body.String() != "hello file" {
		t.Fatalf("download file = %d %q", rec.Code, rec.Body.String())
	}
	rec, _ = call(srv, http.MethodDelete, "/api/v1/sandboxes/"+id+"/files?path=/workspace/a.txt", "", "")
	if rec.Code != 200 {
		t.Fatalf("delete file = %d", rec.Code)
	}
	roKey, err := store.CreateAPIKeyWithOptions(ctx, orgA, "ro-files", "user_a", []string{"mcp:read"}, nil)
	if err != nil {
		t.Fatal(err)
	}
	rec, _ = call(srv, http.MethodPut, "/api/v1/sandboxes/"+id+"/files?path=/workspace/x.txt", "x", roKey.Token)
	if rec.Code != 403 {
		t.Fatalf("read-only upload = %d", rec.Code)
	}
	rec, out = call(srv, http.MethodPost, "/api/v1/sandboxes/"+id+"/ports", `{"port":8000}`, "")
	if rec.Code != 201 || out["port"].(map[string]any)["hostname"] != "8000-sb.example" {
		t.Fatalf("expose port = %d %v", rec.Code, out)
	}
	rec, out = call(srv, http.MethodGet, "/api/v1/sandboxes/"+id+"/ports", "", "")
	if rec.Code != 200 || len(out["ports"].([]any)) != 1 {
		t.Fatalf("list ports = %d %v", rec.Code, out)
	}
	rec, _ = call(srv, http.MethodDelete, "/api/v1/sandboxes/"+id+"/ports/8000", "", "")
	if rec.Code != 200 {
		t.Fatalf("unexpose port = %d", rec.Code)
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
	rec, out = call(srv, http.MethodGet, "/api/v1/sandboxes", "", "")
	stopID := out["sandboxes"].([]any)[0].(map[string]any)["id"].(string)
	rec, _ = call(srv, http.MethodPost, "/api/v1/sandboxes/"+stopID+"/stop", "", "")
	if rec.Code != 200 {
		t.Fatalf("stop before cap = %d", rec.Code)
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
		if token == "" {
			token = "eyJhbGciOiJSUzI1NiJ9.e30.c2ln"
		}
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
	setFakeStatus("*", "running")
	res = mcp(srv, `{"jsonrpc":"2.0","id":5,"method":"tools/call","params":{"name":"run_in_sandbox","arguments":{"sandbox_id":"`+mcpID+`","command":"echo hi"}}}`, key.Token)
	if res["isError"] == true || !strings.Contains(fmt.Sprint(res["structuredContent"]), "hello from sandbox") {
		t.Fatalf("mcp run_in_sandbox = %v", res)
	}
	res = mcp(srv, `{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"delete_sandbox","arguments":{"sandbox_id":"`+mcpID+`"}}}`, key.Token)
	if res["isError"] != true {
		t.Fatalf("mcp api-key delete = %v", res)
	}
	res = mcp(opSrv, `{"jsonrpc":"2.0","id":4,"method":"tools/call","params":{"name":"delete_sandbox","arguments":{"sandbox_id":"`+mcpID+`"}}}`, "")
	if res["isError"] == true {
		t.Fatalf("mcp operator delete = %v", res)
	}

	// Spend cap blocks new sandboxes.
	if _, err := pool.Exec(ctx, `UPDATE cadelora.org_entitlements SET spend_cap_cents=1 WHERE org_id=$1::uuid`, orgA); err != nil {
		t.Fatal(err)
	}
	if _, err := pool.Exec(ctx, `UPDATE cadelora.usage_rollups SET billed_cents=1 WHERE org_id=$1::uuid AND period_month=date_trunc('month', now())::date`, orgA); err != nil {
		t.Fatal(err)
	}
	rec, out = call(srv, http.MethodPost, "/api/v1/sandboxes", `{"name":"over-budget"}`, "")
	if rec.Code != 402 || !strings.Contains(rec.Body.String(), "SANDBOX_BUDGET_LIMIT") {
		t.Fatalf("budget-blocked create = %d %s", rec.Code, rec.Body.String())
	}
	setFakeStatus("*", "running")
	rec, out = call(srv, http.MethodGet, "/api/v1/sandboxes", "", "")
	if rec.Code != 200 || len(out["sandboxes"].([]any)) == 0 {
		t.Fatalf("list for exec budget = %d %v", rec.Code, out)
	}
	execID := out["sandboxes"].([]any)[0].(map[string]any)["id"].(string)
	rec, _ = call(srv, http.MethodPost, "/api/v1/sandboxes/"+execID+"/exec", `{"command":"echo hi"}`, "")
	if rec.Code != 402 || !strings.Contains(rec.Body.String(), "SANDBOX_BUDGET_LIMIT") {
		t.Fatalf("budget-blocked exec = %d %s", rec.Code, rec.Body.String())
	}
}
