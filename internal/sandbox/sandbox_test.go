package sandbox

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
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
		case r.Method == http.MethodPost && r.URL.Path == "/api/sandboxes":
			var body map[string]any
			_ = json.NewDecoder(r.Body).Decode(&body)
			gotName, _ = body["name"].(string)
			write(202, map[string]any{"sandbox_id": "sb-1", "name": gotName, "status": status, "vcpu_count": body["vcpu_count"], "mem_size_mib": body["mem_size_mib"], "base_image": body["base_image"]})
		case r.Method == http.MethodGet && r.URL.Path == "/api/sandboxes":
			write(200, []map[string]any{{"sandbox_id": "sb-1", "name": gotName, "status": status}})
		case r.Method == http.MethodGet && r.URL.Path == "/api/sandboxes/sb-1":
			write(200, map[string]any{"sandbox_id": "sb-1", "name": gotName, "status": status})
		case r.Method == http.MethodPost && r.URL.Path == "/api/sandboxes/sb-1/pause":
			status = "paused"
			write(200, map[string]any{"sandbox_id": "sb-1", "status": status})
		case r.Method == http.MethodPost && r.URL.Path == "/api/sandboxes/sb-1/resume":
			status = "running"
			write(200, map[string]any{"sandbox_id": "sb-1", "status": status})
		case r.Method == http.MethodPost && r.URL.Path == "/api/sandboxes/sb-1/stop":
			status = "stopped"
			write(200, map[string]any{"sandbox_id": "sb-1", "status": status})
		case r.Method == http.MethodDelete && r.URL.Path == "/api/sandboxes/sb-1":
			w.WriteHeader(200)
			_ = json.NewEncoder(w).Encode(map[string]any{"success": true})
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
