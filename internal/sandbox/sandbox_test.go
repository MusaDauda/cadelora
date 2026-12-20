package sandbox

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/gorilla/websocket"
)

func TestHourlyUSD(t *testing.T) {
	if got := HourlyUSD(2, 4096); got < 0.189 || got > 0.191 {
		t.Fatalf("hourly = %v", got)
	}
}

func TestArchilProviderLifecycle(t *testing.T) {
	var lastAuth string
	var gotName string
	status := "pending"
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		lastAuth = r.Header.Get("Authorization")
		w.Header().Set("Content-Type", "application/json")
		write := func(code int, data any) {
			w.WriteHeader(code)
			_ = json.NewEncoder(w).Encode(map[string]any{"success": true, "data": data})
		}
		switch {
		case r.Method == "POST" && r.URL.Path == "/api/sandboxes":
			var body map[string]any
			_ = json.NewDecoder(r.Body).Decode(&body)
			gotName, _ = body["name"].(string)
			write(202, map[string]any{"sandbox_id": "sb-1", "name": gotName, "status": status, "vcpu_count": body["vcpu_count"], "mem_size_mib": body["mem_size_mib"], "base_image": body["base_image"]})
		case r.Method == http.MethodGet && r.URL.Path == "/api/sandboxes":
			write(200, map[string]any{"sandboxes": []map[string]any{{"sandbox_id": "sb-1", "name": gotName, "status": status}}})
		case r.Method == http.MethodGet && r.URL.Path == "/api/sandboxes/sb-1":
			w.WriteHeader(404)
			_ = json.NewEncoder(w).Encode(map[string]any{"success": false, "error": "Sandbox not found", "code": "not_found"})
		case r.Method == "POST" && r.URL.Path == "/api/sandboxes/sb-1/pause":
			status = "paused"
			write(200, map[string]any{"sandbox_id": "sb-1", "status": status})
		case r.Method == "POST" && r.URL.Path == "/api/sandboxes/sb-1/resume":
			status = "running"
			write(200, map[string]any{"sandbox_id": "sb-1", "status": status})
		case r.Method == "POST" && r.URL.Path == "/api/sandboxes/sb-1/stop":
			status = "stopped"
			write(200, map[string]any{"sandbox_id": "sb-1", "status": status})
		case r.Method == http.MethodDelete && r.URL.Path == "/api/sandboxes/sb-1":
			w.WriteHeader(200)
		case r.Method == http.MethodGet && r.URL.Path == "/api/sandboxes/sb-1/usage":
			write(200, map[string]any{"vcpu_hours": 1.5, "memory_gib_hours": 3, "cost": 0.1425, "as_of": "2026-12-19T00:00:00Z"})
		default:
			w.WriteHeader(404)
			_ = json.NewEncoder(w).Encode(map[string]any{"success": false, "error": "not found"})
		}
	}))
	defer srv.Close()
	p := NewArchilProvider("key-test", "aws-us-east-1", srv.URL)
	ctx := context.Background()
	sb, err := p.Create(ctx, CreateRequest{Name: "cdlr-abc-agent", BaseImage: "python:3.13", VCPUCount: 2, MemSizeMiB: 2048, MaxTTLSeconds: 3600, IdleTTLSeconds: 600})
	if err != nil || sb.ID != "sb-1" || sb.Status != "pending" || gotName != "cdlr-abc-agent" || lastAuth != "Bearer key-test" {
		t.Fatalf("create = %+v err=%v name=%q auth=%q", sb, err, gotName, lastAuth)
	}
	list, err := p.List(ctx)
	if err != nil || len(list) != 1 {
		t.Fatalf("list = %+v err=%v", list, err)
	}
	if got, err := p.Get(ctx, "sb-1"); err != nil || got.Status != "pending" {
		t.Fatalf("get fallback = %+v err=%v", got, err)
	}
	if sb, err := p.Pause(ctx, "sb-1"); err != nil || sb.Status != "paused" {
		t.Fatalf("pause = %+v err=%v", sb, err)
	}
	if sb, err := p.Resume(ctx, "sb-1"); err != nil || sb.Status != "running" {
		t.Fatalf("resume = %+v err=%v", sb, err)
	}
	if sb, err := p.Stop(ctx, "sb-1"); err != nil || sb.Status != "stopped" {
		t.Fatalf("stop = %+v err=%v", sb, err)
	}
	usage, err := p.Usage(ctx, "sb-1")
	if err != nil || usage.VCPUHours != 1.5 || usage.CostUSD != 0.1425 {
		t.Fatalf("usage = %+v err=%v", usage, err)
	}
	if err := p.Delete(ctx, "sb-1"); err != nil {
		t.Fatalf("delete: %v", err)
	}
	if _, err := p.Get(ctx, "missing"); !errors.Is(err, ErrNotFound) {
		t.Fatalf("missing err = %v", err)
	}
}

func TestServiceValidationAndNotConfigured(t *testing.T) {
	svc := NewService(nil, nil, "aws-us-east-1")
	if _, err := svc.List(context.Background(), "org"); !errors.Is(err, ErrNotConfigured) {
		t.Fatalf("list err = %v", err)
	}
	fake := &stubProvider{}
	svc = NewService(nil, fake, "aws-us-east-1")
	for _, in := range []CreateInput{
		{Name: "Bad Name"},
		{Name: "ok", BaseImage: "bad image!"},
		{Name: "ok", VCPUCount: 9},
		{Name: "ok", MemSizeMiB: 100},
	} {
		if _, err := svc.Create(context.Background(), "org12345", "user", "u", in); err == nil {
			t.Fatalf("expected validation error for %+v", in)
		} else {
			var ve ValidationError
			if !errors.As(err, &ve) || strings.TrimSpace(ve.Message) == "" {
				t.Fatalf("err = %v", err)
			}
		}
	}
}

type stubProvider struct{}

func (s *stubProvider) Create(context.Context, CreateRequest) (*RemoteSandbox, error) {
	return nil, nil
}
func (s *stubProvider) Get(context.Context, string) (*RemoteSandbox, error)    { return nil, nil }
func (s *stubProvider) List(context.Context) ([]RemoteSandbox, error)          { return nil, nil }
func (s *stubProvider) Pause(context.Context, string) (*RemoteSandbox, error)  { return nil, nil }
func (s *stubProvider) Resume(context.Context, string) (*RemoteSandbox, error) { return nil, nil }
func (s *stubProvider) Stop(context.Context, string) (*RemoteSandbox, error)   { return nil, nil }
func (s *stubProvider) Delete(context.Context, string) error                   { return nil }
func (s *stubProvider) Usage(context.Context, string) (*Usage, error)          { return nil, nil }
func (s *stubProvider) Exec(context.Context, string, string, int) (*ExecResult, error) {
	return nil, nil
}
func (s *stubProvider) ExecInput(context.Context, string, string, []byte, int) (*ExecResult, error) {
	return nil, nil
}
func (s *stubProvider) ExposePort(context.Context, string, int) (*Port, error) { return nil, nil }
func (s *stubProvider) ListPorts(context.Context, string) ([]Port, error)      { return nil, nil }
func (s *stubProvider) UnexposePort(context.Context, string, int) error        { return nil }

func TestArchilExecProtocol(t *testing.T) {
	up := websocket.Upgrader{CheckOrigin: func(*http.Request) bool { return true }, Subprotocols: []string{"archil.connect.v2"}}
	var gotCommand string
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Method == "POST" && strings.HasSuffix(r.URL.Path, "/connections") {
			w.Header().Set("Content-Type", "application/json")
			_ = json.NewEncoder(w).Encode(map[string]any{"success": true, "data": map[string]any{"endpoint": "ws://" + r.Host + "/ws", "token": "tok"}})
			return
		}
		if r.URL.Path == "/ws" {
			ws, err := up.Upgrade(w, r, nil)
			if err != nil {
				return
			}
			defer ws.Close()
			if ws.Subprotocol() != "archil.connect.v2" {
				t.Errorf("subprotocol = %q", ws.Subprotocol())
			}
			_, frame, err := ws.ReadMessage()
			if err != nil {
				return
			}
			fields, _ := parseProto(frame)
			startBytes, _ := fields.bytesField(2)
			startFields, _ := parseProto(startBytes)
			cmd, _ := startFields.bytesField(1)
			gotCommand = string(cmd)
			_, _, _ = ws.ReadMessage() // window update
			out := appendBytesField(appendVarintField(nil, 1, 0), 2, []byte("hello\n"))
			_ = ws.WriteMessage(websocket.BinaryMessage, encodeClientFrame(1, 4, out))
			exit := appendVarintField(appendVarintField(nil, 1, 1), 2, 0)
			_ = ws.WriteMessage(websocket.BinaryMessage, encodeClientFrame(1, 7, exit))
			for {
				if _, _, err := ws.ReadMessage(); err != nil {
					return
				}
			}
		}
		w.WriteHeader(404)
	}))
	defer srv.Close()
	p := NewArchilProvider("key-test", "aws-us-east-1", srv.URL)
	res, err := p.Exec(context.Background(), "sb-1", "echo hi", 5)
	if err != nil {
		t.Fatalf("exec: %v", err)
	}
	if gotCommand != "echo hi" || res.Stdout != "hello\n" || res.Status != "completed" || res.ExitCode != 0 {
		t.Fatalf("result = %+v command=%q", res, gotCommand)
	}
}

func TestArchilExecInterleavedOutputOffsets(t *testing.T) {
	up := websocket.Upgrader{CheckOrigin: func(*http.Request) bool { return true }, Subprotocols: []string{"archil.connect.v2"}}
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Method == http.MethodPost && strings.HasSuffix(r.URL.Path, "/connections") {
			w.Header().Set("Content-Type", "application/json")
			_ = json.NewEncoder(w).Encode(map[string]any{"success": true, "data": map[string]any{"endpoint": "ws://" + r.Host + "/ws", "token": "tok"}})
			return
		}
		if r.URL.Path == "/ws" {
			ws, err := up.Upgrade(w, r, nil)
			if err != nil {
				return
			}
			defer ws.Close()
			_, _, _ = ws.ReadMessage()
			_, _, _ = ws.ReadMessage()
			out := appendBytesField(appendVarintField(nil, 1, 0), 2, []byte("out1\n"))
			_ = ws.WriteMessage(websocket.BinaryMessage, encodeClientFrame(1, 4, out))
			errOut := appendBytesField(appendVarintField(nil, 1, 5), 2, []byte("err1\n"))
			_ = ws.WriteMessage(websocket.BinaryMessage, encodeClientFrame(1, 5, errOut))
			out2 := appendBytesField(appendVarintField(nil, 1, 10), 2, []byte("out2\n"))
			_ = ws.WriteMessage(websocket.BinaryMessage, encodeClientFrame(1, 4, out2))
			exit := appendVarintField(appendVarintField(nil, 1, 1), 2, 0)
			_ = ws.WriteMessage(websocket.BinaryMessage, encodeClientFrame(1, 7, exit))
			for {
				if _, _, err := ws.ReadMessage(); err != nil {
					return
				}
			}
		}
		w.WriteHeader(404)
	}))
	defer srv.Close()
	p := NewArchilProvider("key-test", "aws-us-east-1", srv.URL)
	res, err := p.Exec(context.Background(), "sb-1", "echo hi", 5)
	if err != nil {
		t.Fatalf("exec: %v", err)
	}
	if res.Stdout != "out1\nout2\n" || res.Stderr != "err1\n" || res.Status != "completed" {
		t.Fatalf("result = %+v", res)
	}
}

func TestArchilExecRejectsOffsetGap(t *testing.T) {
	up := websocket.Upgrader{CheckOrigin: func(*http.Request) bool { return true }, Subprotocols: []string{"archil.connect.v2"}}
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Method == http.MethodPost && strings.HasSuffix(r.URL.Path, "/connections") {
			w.Header().Set("Content-Type", "application/json")
			_ = json.NewEncoder(w).Encode(map[string]any{"success": true, "data": map[string]any{"endpoint": "ws://" + r.Host + "/ws", "token": "tok"}})
			return
		}
		if r.URL.Path == "/ws" {
			ws, err := up.Upgrade(w, r, nil)
			if err != nil {
				return
			}
			defer ws.Close()
			_, _, _ = ws.ReadMessage()
			_, _, _ = ws.ReadMessage()
			out := appendBytesField(appendVarintField(nil, 1, 5), 2, []byte("late"))
			_ = ws.WriteMessage(websocket.BinaryMessage, encodeClientFrame(1, 4, out))
			for {
				if _, _, err := ws.ReadMessage(); err != nil {
					return
				}
			}
		}
		w.WriteHeader(404)
	}))
	defer srv.Close()
	p := NewArchilProvider("key-test", "aws-us-east-1", srv.URL)
	if _, err := p.Exec(context.Background(), "sb-1", "echo hi", 5); !errors.Is(err, ErrUnavailable) {
		t.Fatalf("offset gap err = %v", err)
	}
}

func TestArchilExecInputAndPorts(t *testing.T) {
	up := websocket.Upgrader{CheckOrigin: func(*http.Request) bool { return true }, Subprotocols: []string{"archil.connect.v2"}}
	var gotInput []byte
	var gotClosed bool
	var gotCommand string
	var exposed []int
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		if strings.HasSuffix(r.URL.Path, "/connections") && r.Method == http.MethodPost {
			_ = json.NewEncoder(w).Encode(map[string]any{"success": true, "data": map[string]any{"endpoint": "ws://" + r.Host + "/ws", "token": "tok"}})
			return
		}
		if strings.Contains(r.URL.Path, "/ports") {
			if r.Method == http.MethodPut {
				exposed = append(exposed, 8000)
				_ = json.NewEncoder(w).Encode(map[string]any{"success": true, "data": map[string]any{"port": 8000, "hostname": "8000-sb.example"}})
				return
			}
			if r.Method == http.MethodGet {
				_ = json.NewEncoder(w).Encode(map[string]any{"success": true, "data": map[string]any{"ports": []map[string]any{{"port": 8000, "hostname": "8000-sb.example"}}}})
				return
			}
			if r.Method == http.MethodDelete {
				w.WriteHeader(204)
				return
			}
		}
		if r.URL.Path == "/ws" {
			ws, err := up.Upgrade(w, r, nil)
			if err != nil {
				return
			}
			defer ws.Close()
			for {
				_, frame, err := ws.ReadMessage()
				if err != nil {
					return
				}
				fields, _ := parseProto(frame)
				if startBytes, ok := fields.bytesField(2); ok {
					sf, _ := parseProto(startBytes)
					cmd, _ := sf.bytesField(1)
					gotCommand = string(cmd)
					continue
				}
				if stdin, ok := fields.bytesField(6); ok {
					gotInput = append(gotInput, stdin...)
					continue
				}
				if _, ok := fields.bytesField(7); ok {
					gotClosed = true
					break
				}
			}
			out := appendBytesField(appendVarintField(nil, 1, 0), 2, []byte("ZmlsZQ=="))
			_ = ws.WriteMessage(websocket.BinaryMessage, encodeClientFrame(1, 4, out))
			_ = ws.WriteMessage(websocket.BinaryMessage, encodeClientFrame(1, 7, []byte{0x08, 0x01, 0x10, 0x00}))
			for {
				if _, _, err := ws.ReadMessage(); err != nil {
					return
				}
			}
		}
		w.WriteHeader(404)
	}))
	defer srv.Close()
	p := NewArchilProvider("key-test", "aws-us-east-1", srv.URL)
	res, err := p.ExecInput(context.Background(), "sb-1", "cat > /workspace/a.txt", []byte("hello world"), 5)
	if err != nil || res.ExitCode != 0 {
		t.Fatalf("exec input = %+v err=%v", res, err)
	}
	if gotCommand != "cat > /workspace/a.txt" || string(gotInput) != "hello world" || !gotClosed {
		t.Fatalf("stdin command=%q input=%q closed=%v", gotCommand, gotInput, gotClosed)
	}
	port, err := p.ExposePort(context.Background(), "sb-1", 8000)
	if err != nil || port.Hostname != "8000-sb.example" || len(exposed) != 1 {
		t.Fatalf("expose = %+v err=%v", port, err)
	}
	ports, err := p.ListPorts(context.Background(), "sb-1")
	if err != nil || len(ports) != 1 || ports[0].Port != 8000 {
		t.Fatalf("ports = %+v err=%v", ports, err)
	}
	if err := p.UnexposePort(context.Background(), "sb-1", 8000); err != nil {
		t.Fatalf("unexpose: %v", err)
	}
}

func TestCleanSandboxPath(t *testing.T) {
	ok := map[string]string{
		"note.txt":           "/workspace/note.txt",
		"/workspace/a/b.txt": "/workspace/a/b.txt",
		"/workspace":         "/workspace",
	}
	for in, want := range ok {
		got, err := cleanSandboxPath(in)
		if err != nil || got != want {
			t.Fatalf("clean(%q) = %q err=%v", in, got, err)
		}
	}
	for _, bad := range []string{"", "../etc/passwd", "/workspace/../etc/passwd", "/etc/passwd", "/workspace/a b.txt", "/workspace/a;rm -rf /", "/workspace\\x"} {
		if _, err := cleanSandboxPath(bad); err == nil {
			t.Fatalf("clean(%q) accepted", bad)
		}
	}
}
