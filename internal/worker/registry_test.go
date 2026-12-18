package worker

import (
	"context"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"
)

func TestRegistryEchoAndUnknownTask(t *testing.T) {
	reg := NewRegistry()
	if err := reg.Dispatch(context.Background(), Job{Task: "echo", Payload: json.RawMessage(`{"a":1}`)}); err != nil {
		t.Fatalf("echo: %v", err)
	}
	err := reg.Dispatch(context.Background(), Job{Task: "missing"})
	if err == nil || ErrorClass(err) != "unknown_task" {
		t.Fatalf("unknown task err = %v class=%q", err, ErrorClass(err))
	}
}

func TestSleepHonoursContextAndLimits(t *testing.T) {
	reg := NewRegistry()
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Millisecond)
	defer cancel()
	err := reg.Dispatch(ctx, Job{Task: "sleep", Payload: json.RawMessage(`{"seconds":5}`)})
	if !errors.Is(err, context.DeadlineExceeded) {
		t.Fatalf("sleep err = %v, want deadline exceeded", err)
	}
	err = reg.Dispatch(context.Background(), Job{Task: "sleep", Payload: json.RawMessage(`{"seconds":60}`)})
	if ErrorClass(err) != "invalid_payload" {
		t.Fatalf("sleep limit err = %v class=%q", err, ErrorClass(err))
	}
}

func TestWebhookDeliver(t *testing.T) {
	var gotHeaders http.Header
	var gotBody string
	srv := httptest.NewTLSServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		gotHeaders = r.Header.Clone()
		b, _ := io.ReadAll(r.Body)
		gotBody = string(b)
		w.WriteHeader(http.StatusAccepted)
	}))
	defer srv.Close()

	prev := webhookClient
	webhookClient = srv.Client()
	defer func() { webhookClient = prev }()

	reg := NewRegistry()
	payload, _ := json.Marshal(map[string]any{"url": srv.URL, "body": map[string]any{"order": 42}})
	job := Job{Task: "webhook.deliver", JobID: "job-1", AttemptID: "att-1", Payload: payload}
	if err := reg.Dispatch(context.Background(), job); err != nil {
		t.Fatalf("webhook: %v", err)
	}
	if gotHeaders.Get("X-Cadelora-Job-Id") != "job-1" || gotHeaders.Get("X-Cadelora-Idempotency-Key") != "job-1" {
		t.Fatalf("headers = %v", gotHeaders)
	}
	if strings.TrimSpace(gotBody) != `{"order":42}` {
		t.Fatalf("body = %q", gotBody)
	}

	bad := httptest.NewTLSServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		http.Error(w, "nope", http.StatusBadGateway)
	}))
	defer bad.Close()
	webhookClient = bad.Client()
	payload, _ = json.Marshal(map[string]any{"url": bad.URL})
	err := reg.Dispatch(context.Background(), Job{Task: "webhook.deliver", Payload: payload})
	if ErrorClass(err) != "webhook_failed" {
		t.Fatalf("bad webhook err = %v class=%q", err, ErrorClass(err))
	}
}

func TestWebhookRejectsUnsafeTargets(t *testing.T) {
	reg := NewRegistry()
	for _, raw := range []string{
		"http://example.com/hook",
		"https://127.0.0.1/hook",
		"https://169.254.169.254/latest/meta-data/",
		"https://[::1]/hook",
		"https://localhost/hook",
		"https://[64:ff9b::7f00:1]/hook",
		"https://user:pass@example.com/hook",
		"file:///etc/passwd",
	} {
		payload, _ := json.Marshal(map[string]any{"url": raw})
		err := reg.Dispatch(context.Background(), Job{Task: "webhook.deliver", Payload: payload})
		if ErrorClass(err) != "invalid_payload" && ErrorClass(err) != "webhook_blocked" {
			t.Fatalf("url %q err = %v class=%q", raw, err, ErrorClass(err))
		}
	}
}

func TestWebhookDoesNotFollowRedirects(t *testing.T) {
	srv := httptest.NewTLSServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		http.Redirect(w, r, "https://169.254.169.254/latest/meta-data/", http.StatusTemporaryRedirect)
	}))
	defer srv.Close()
	prev := webhookClient
	webhookClient = srv.Client()
	defer func() { webhookClient = prev }()

	payload, _ := json.Marshal(map[string]any{"url": srv.URL})
	err := NewRegistry().Dispatch(context.Background(), Job{Task: "webhook.deliver", Payload: payload})
	if ErrorClass(err) != "webhook_failed" {
		t.Fatalf("redirect err = %v class=%q", err, ErrorClass(err))
	}
}
