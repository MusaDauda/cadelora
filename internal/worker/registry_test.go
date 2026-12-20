package worker

import (
	"context"
	"crypto/tls"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"github.com/MusaDauda/cadelora/internal/config"
	"github.com/MusaDauda/cadelora/internal/sandbox"
	"github.com/MusaDauda/cadelora/internal/store/postgres"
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

func TestHTTPTaskHandler(t *testing.T) {
	var gotMethod, gotBody, gotJob string
	srv := httptest.NewTLSServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		gotMethod = r.Method
		gotJob = r.Header.Get("X-Cadelora-Job-Id")
		b, _ := io.ReadAll(r.Body)
		gotBody = string(b)
		if r.URL.Path == "/fail" {
			w.WriteHeader(500)
			return
		}
		w.WriteHeader(200)
	}))
	defer srv.Close()
	original := httpTaskClient
	httpTaskClient = &http.Client{Transport: &http.Transport{TLSClientConfig: &tls.Config{InsecureSkipVerify: true}}}
	defer func() { httpTaskClient = original }()

	cfg := []byte(`{"url":"` + srv.URL + `/ok","method":"POST","headers":{"X-Test":"yes"}}`)
	job := Job{JobID: "job-1", AttemptID: "att-1", Task: "custom", TaskKind: "http", TaskConfig: cfg, Payload: json.RawMessage(`{"a":1}`)}
	if err := httpTaskHandler(context.Background(), job); err != nil {
		t.Fatalf("http task: %v", err)
	}
	if gotMethod != "POST" || gotBody != `{"a":1}` || gotJob != "job-1" {
		t.Fatalf("request method=%q body=%q job=%q", gotMethod, gotBody, gotJob)
	}
	failCfg := []byte(`{"url":"` + srv.URL + `/fail","method":"POST"}`)
	failJob := Job{JobID: "job-2", AttemptID: "att-2", Task: "custom", TaskKind: "http", TaskConfig: failCfg}
	if err := httpTaskHandler(context.Background(), failJob); ErrorClass(err) != "http_failed" {
		t.Fatalf("500 err class = %v", ErrorClass(err))
	}
	// A closed server for a POST is an ambiguous outcome.
	closed := httptest.NewTLSServer(http.HandlerFunc(func(http.ResponseWriter, *http.Request) {}))
	url := closed.URL
	closed.Close()
	ambCfg := []byte(`{"url":"` + url + `/x","method":"POST"}`)
	ambJob := Job{JobID: "job-3", AttemptID: "att-3", Task: "custom", TaskKind: "http", TaskConfig: ambCfg}
	if err := httpTaskHandler(context.Background(), ambJob); ErrorClass(err) != "http_unknown" {
		t.Fatalf("ambiguous err class = %v", ErrorClass(err))
	}
	badCfg := []byte(`{"url":"http://example.com","method":"POST"}`)
	if err := httpTaskHandler(context.Background(), Job{TaskKind: "http", TaskConfig: badCfg}); ErrorClass(err) != "invalid_task" {
		t.Fatalf("bad config err class = %v", ErrorClass(err))
	}
}

func TestHTTPRequestBuiltin(t *testing.T) {
	var gotMethod, gotBody, gotAuth string
	srv := httptest.NewTLSServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		gotMethod = r.Method
		gotAuth = r.Header.Get("Authorization")
		b, _ := io.ReadAll(r.Body)
		gotBody = string(b)
		if r.URL.Path == "/fail" {
			w.WriteHeader(http.StatusBadGateway)
			return
		}
		w.WriteHeader(http.StatusOK)
	}))
	defer srv.Close()
	original := httpTaskClient
	httpTaskClient = &http.Client{Transport: &http.Transport{TLSClientConfig: &tls.Config{InsecureSkipVerify: true}}}
	defer func() { httpTaskClient = original }()

	reg := NewRegistry()
	payload, _ := json.Marshal(map[string]any{
		"url": srv.URL + "/ok", "method": "POST", "headers": map[string]string{"Authorization": "Bearer tok"},
		"body": map[string]any{"order": 42},
	})
	if err := reg.Dispatch(context.Background(), Job{Task: "http.request", JobID: "j1", AttemptID: "a1", Payload: payload}); err != nil {
		t.Fatalf("http.request: %v", err)
	}
	if gotMethod != "POST" || gotBody != `{"order":42}` || gotAuth != "Bearer tok" {
		t.Fatalf("method=%q body=%q auth=%q", gotMethod, gotBody, gotAuth)
	}
	failPayload, _ := json.Marshal(map[string]any{"url": srv.URL + "/fail", "method": "GET"})
	if err := reg.Dispatch(context.Background(), Job{Task: "http.request", Payload: failPayload}); ErrorClass(err) != "http_failed" {
		t.Fatalf("500 err class = %v", ErrorClass(err))
	}
	badPayload, _ := json.Marshal(map[string]any{"url": "http://example.com"})
	if err := reg.Dispatch(context.Background(), Job{Task: "http.request", Payload: badPayload}); ErrorClass(err) != "invalid_payload" {
		t.Fatalf("bad url err class = %v", ErrorClass(err))
	}
	badHeader, _ := json.Marshal(map[string]any{"url": srv.URL + "/ok", "method": "POST", "headers": map[string]string{"X-Bad": "line\nbreak"}})
	if err := reg.Dispatch(context.Background(), Job{Task: "http.request", Payload: badHeader}); ErrorClass(err) != "invalid_payload" {
		t.Fatalf("bad header err class = %v", ErrorClass(err))
	}
	badMethod, _ := json.Marshal(map[string]any{"url": srv.URL + "/ok", "method": "TRACE"})
	if err := reg.Dispatch(context.Background(), Job{Task: "http.request", Payload: badMethod}); ErrorClass(err) != "invalid_payload" {
		t.Fatalf("bad method err class = %v", ErrorClass(err))
	}
	closed := httptest.NewTLSServer(http.HandlerFunc(func(http.ResponseWriter, *http.Request) {}))
	closedURL := closed.URL
	closed.Close()
	ambPayload, _ := json.Marshal(map[string]any{"url": closedURL + "/x", "method": "POST", "body": map[string]any{"a": 1}})
	if err := reg.Dispatch(context.Background(), Job{Task: "http.request", Payload: ambPayload}); ErrorClass(err) != "http_unknown" {
		t.Fatalf("ambiguous POST err class = %v", ErrorClass(err))
	}
	httpTaskClient = original
	blocked, _ := json.Marshal(map[string]any{"url": "https://127.0.0.1/status"})
	if err := reg.Dispatch(context.Background(), Job{Task: "http.request", Payload: blocked}); ErrorClass(err) != "http_blocked" {
		t.Fatalf("blocked err class = %v", ErrorClass(err))
	}
}

func TestEmailSendBuiltin(t *testing.T) {
	var gotPath, gotAuth, gotBody string
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		gotPath = r.URL.Path
		gotAuth = r.Header.Get("Authorization")
		b, _ := io.ReadAll(r.Body)
		gotBody = string(b)
		if strings.Contains(gotBody, "fail@example.com") {
			w.WriteHeader(http.StatusBadRequest)
			return
		}
		w.Header().Set("Content-Type", "application/json")
		_, _ = w.Write([]byte(`{"id":"email_1"}`))
	}))
	defer srv.Close()
	cfg := config.Config{ResendAPIKey: "re_test", ResendAPIBase: srv.URL, NotificationFrom: "Cadelora <noreply@example.com>"}
	reg := NewRegistryWithConfig(cfg)
	payload := json.RawMessage(`{"to":"ops@example.com","subject":"Run finished","text":"All done."}`)
	if err := reg.Dispatch(context.Background(), Job{Task: "email.send", Payload: payload}); err != nil {
		t.Fatalf("email.send: %v", err)
	}
	if gotPath != "/emails" || gotAuth != "Bearer re_test" || !strings.Contains(gotBody, `"to":["ops@example.com"]`) || !strings.Contains(gotBody, `"subject":"Run finished"`) {
		t.Fatalf("path=%q auth=%q body=%q", gotPath, gotAuth, gotBody)
	}
	failPayload := json.RawMessage(`{"to":"fail@example.com","subject":"x","text":"y"}`)
	if err := reg.Dispatch(context.Background(), Job{Task: "email.send", Payload: failPayload}); ErrorClass(err) != "email_failed" {
		t.Fatalf("provider failure class = %v", ErrorClass(err))
	}
	badPayload := json.RawMessage(`{"to":"not-an-email","subject":"x","text":"y"}`)
	if err := reg.Dispatch(context.Background(), Job{Task: "email.send", Payload: badPayload}); ErrorClass(err) != "invalid_payload" {
		t.Fatalf("invalid payload class = %v", ErrorClass(err))
	}
	if err := NewRegistry().Dispatch(context.Background(), Job{Task: "email.send", Payload: payload}); ErrorClass(err) != "email_not_configured" {
		t.Fatalf("unconfigured class = %v", ErrorClass(err))
	}
	closed := httptest.NewServer(http.HandlerFunc(func(http.ResponseWriter, *http.Request) {}))
	closedURL := closed.URL
	closed.Close()
	unknownCfg := config.Config{ResendAPIKey: "re_test", ResendAPIBase: closedURL, NotificationFrom: "noreply@example.com"}
	if err := NewRegistryWithConfig(unknownCfg).Dispatch(context.Background(), Job{Task: "email.send", Payload: payload}); ErrorClass(err) != "email_unknown" {
		t.Fatalf("ambiguous class = %v", ErrorClass(err))
	}
}

func TestAIGenerateBuiltin(t *testing.T) {
	var gotAuth, gotPath string
	var gotBody map[string]any
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		gotAuth = r.Header.Get("Authorization")
		gotPath = r.URL.Path
		_ = json.NewDecoder(r.Body).Decode(&gotBody)
		w.Header().Set("Content-Type", "application/json")
		_, _ = w.Write([]byte(`{"model":"accounts/fireworks/models/fast","choices":[{"message":{"role":"assistant","content":"A concise summary."},"finish_reason":"stop"}],"usage":{"prompt_tokens":12,"completion_tokens":4,"total_tokens":16}}`))
	}))
	defer srv.Close()
	cfg := config.Config{FireworksAPIKey: "fw_test", FireworksBaseURL: srv.URL, FireworksModel: "auto"}
	var logs []string
	payload := json.RawMessage(`{"prompt":"Summarize this ticket.","system":"Be brief.","max_tokens":128,"temperature":0.2}`)
	err := NewRegistryWithConfig(cfg).Dispatch(context.Background(), Job{
		Task: "ai.generate", JobID: "job-ai", AttemptID: "att-ai", Payload: payload,
		Log: func(level, line string) error { logs = append(logs, level+":"+line); return nil },
	})
	if err != nil {
		t.Fatalf("ai.generate: %v", err)
	}
	if gotAuth != "Bearer fw_test" || gotPath != "/chat/completions" {
		t.Fatalf("auth=%q path=%q", gotAuth, gotPath)
	}
	if gotBody["model"] != "auto" || gotBody["max_tokens"].(float64) != 128 || gotBody["temperature"].(float64) != 0.2 {
		t.Fatalf("request body = %#v", gotBody)
	}
	messages, _ := gotBody["messages"].([]any)
	if len(messages) != 2 || messages[0].(map[string]any)["role"] != "system" || messages[1].(map[string]any)["content"] != "Summarize this ticket." {
		t.Fatalf("messages = %#v", messages)
	}
	if len(logs) != 1 || !strings.HasPrefix(logs[0], "info:result: ") {
		t.Fatalf("logs = %#v", logs)
	}
	var result map[string]any
	if err := json.Unmarshal([]byte(strings.TrimPrefix(logs[0], "info:result: ")), &result); err != nil {
		t.Fatalf("result json: %v", err)
	}
	usage, _ := result["usage"].(map[string]any)
	if result["text"] != "A concise summary." || result["model"] != "accounts/fireworks/models/fast" || result["finishReason"] != "stop" ||
		usage["total_tokens"].(float64) != 16 || usage["prompt_tokens"].(float64) != 12 || usage["completion_tokens"].(float64) != 4 {
		t.Fatalf("result = %#v", result)
	}

	// Model override is forwarded, and provider errors fail normally for retries.
	override := json.RawMessage(`{"prompt":"Hi","model":"custom/model","temperature":0}`)
	if err := NewRegistryWithConfig(cfg).Dispatch(context.Background(), Job{Task: "ai.generate", Payload: override}); err != nil {
		t.Fatalf("override: %v", err)
	}
	if gotBody["model"] != "custom/model" || gotBody["temperature"].(float64) != 0 {
		t.Fatalf("override body = %#v", gotBody)
	}
	failSrv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { w.WriteHeader(http.StatusBadGateway) }))
	defer failSrv.Close()
	failCfg := config.Config{FireworksAPIKey: "fw_test", FireworksBaseURL: failSrv.URL, FireworksModel: "auto"}
	if err := NewRegistryWithConfig(failCfg).Dispatch(context.Background(), Job{Task: "ai.generate", Payload: json.RawMessage(`{"prompt":"Hi"}`)}); ErrorClass(err) != "ai_failed" {
		t.Fatalf("provider error class = %q", ErrorClass(err))
	}
	if err := NewRegistryWithConfig(config.Config{}).Dispatch(context.Background(), Job{Task: "ai.generate", Payload: json.RawMessage(`{"prompt":"Hi"}`)}); ErrorClass(err) != "ai_not_configured" {
		t.Fatalf("unconfigured class = %q", ErrorClass(err))
	}
	for _, bad := range []string{`{}`, `{"prompt":"   "}`, `{"prompt":"x","max_tokens":5000}`, `{"prompt":"x","temperature":3}`} {
		if err := NewRegistryWithConfig(cfg).Dispatch(context.Background(), Job{Task: "ai.generate", Payload: json.RawMessage(bad)}); ErrorClass(err) != "invalid_payload" {
			t.Fatalf("bad payload %s class = %q", bad, ErrorClass(err))
		}
	}
}

func TestNotifyBuiltinSlackAndDiscord(t *testing.T) {
	var gotPath, gotBody, gotJob string
	srv := httptest.NewTLSServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		gotPath = r.URL.Path
		gotJob = r.Header.Get("X-Cadelora-Job-Id")
		b, _ := io.ReadAll(r.Body)
		gotBody = string(b)
		if r.URL.Path == "/fail" {
			w.WriteHeader(http.StatusInternalServerError)
			return
		}
		w.WriteHeader(http.StatusOK)
	}))
	defer srv.Close()
	prev := webhookClient
	webhookClient = srv.Client()
	defer func() { webhookClient = prev }()

	var logs []string
	reg := NewRegistry()
	job := Job{Task: "notify", JobID: "job-notify", AttemptID: "att-notify", Payload: json.RawMessage(`{"channel":"slack","webhook_url":"` + srv.URL + `/slack","text":"Run finished"}`),
		Log: func(level, line string) error { logs = append(logs, line); return nil }}
	if err := reg.Dispatch(context.Background(), job); err != nil {
		t.Fatalf("notify slack: %v", err)
	}
	if gotPath != "/slack" || gotJob != "job-notify" || gotBody != `{"text":"Run finished"}` {
		t.Fatalf("path=%q job=%q body=%q", gotPath, gotJob, gotBody)
	}
	if len(logs) != 1 || !strings.Contains(logs[0], `"channel":"slack"`) || !strings.Contains(logs[0], `"status":"delivered"`) || !strings.Contains(logs[0], `"httpStatus":200`) {
		t.Fatalf("result logs = %#v", logs)
	}
	discord := json.RawMessage(`{"channel":"discord","webhook_url":"` + srv.URL + `/discord","text":"Hello"}`)
	if err := reg.Dispatch(context.Background(), Job{Task: "notify", Payload: discord}); err != nil {
		t.Fatalf("notify discord: %v", err)
	}
	if gotPath != "/discord" || gotBody != `{"content":"Hello"}` {
		t.Fatalf("discord path=%q body=%q", gotPath, gotBody)
	}
	fail := json.RawMessage(`{"channel":"slack","webhook_url":"` + srv.URL + `/fail","text":"Hello"}`)
	if err := reg.Dispatch(context.Background(), Job{Task: "notify", Payload: fail}); ErrorClass(err) != "notify_failed" {
		t.Fatalf("provider failure class = %q", ErrorClass(err))
	}
	closed := httptest.NewTLSServer(http.HandlerFunc(func(http.ResponseWriter, *http.Request) {}))
	closedURL := closed.URL
	closed.Close()
	webhookClient = closed.Client()
	unknown := json.RawMessage(`{"channel":"slack","webhook_url":"` + closedURL + `/x","text":"Hello"}`)
	if err := reg.Dispatch(context.Background(), Job{Task: "notify", Payload: unknown}); ErrorClass(err) != "notify_unknown" {
		t.Fatalf("ambiguous class = %q", ErrorClass(err))
	}
	for _, bad := range []string{
		`{"channel":"slack","webhook_url":"http://example.com","text":"x"}`,
		`{"channel":"telegram","webhook_url":"https://example.com","text":"x"}`,
		`{"channel":"slack","webhook_url":"https://example.com","text":""}`,
		`{"channel":"other","webhook_url":"https://example.com","text":"x"}`,
	} {
		if err := reg.Dispatch(context.Background(), Job{Task: "notify", Payload: json.RawMessage(bad)}); ErrorClass(err) != "invalid_payload" {
			t.Fatalf("bad notify %s class = %q", bad, ErrorClass(err))
		}
	}
}

func TestAIEmbedBuiltin(t *testing.T) {
	var gotAuth, gotPath string
	var gotBody map[string]any
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		gotAuth = r.Header.Get("Authorization")
		gotPath = r.URL.Path
		gotBody = nil
		_ = json.NewDecoder(r.Body).Decode(&gotBody)
		w.Header().Set("Content-Type", "application/json")
		if _, isString := gotBody["input"].(string); isString {
			_, _ = w.Write([]byte(`{"model":"embed-model","data":[{"index":0,"embedding":[0.1,0.2]}],"usage":{"prompt_tokens":9,"total_tokens":9}}`))
			return
		}
		_, _ = w.Write([]byte(`{"model":"embed-model","data":[{"index":0,"embedding":[0.1,0.2]},{"index":1,"embedding":[0.3,0.4]}],"usage":{"prompt_tokens":9,"total_tokens":9}}`))
	}))
	defer srv.Close()
	cfg := config.Config{FireworksAPIKey: "fw_test", FireworksBaseURL: srv.URL, FireworksModel: "auto", FireworksEmbedModel: "default-embed"}
	var logs []string
	err := NewRegistryWithConfig(cfg).Dispatch(context.Background(), Job{
		Task: "ai.embed", JobID: "job-embed", AttemptID: "att-embed",
		Payload: json.RawMessage(`{"input":["first","second"]}`),
		Log:     func(level, line string) error { logs = append(logs, line); return nil },
	})
	if err != nil {
		t.Fatalf("ai.embed: %v", err)
	}
	if gotAuth != "Bearer fw_test" || gotPath != "/embeddings" {
		t.Fatalf("auth=%q path=%q", gotAuth, gotPath)
	}
	if gotBody["model"] != "default-embed" {
		t.Fatalf("body = %#v", gotBody)
	}
	inputs, _ := gotBody["input"].([]any)
	if len(inputs) != 2 || inputs[0] != "first" || inputs[1] != "second" {
		t.Fatalf("inputs = %#v", gotBody["input"])
	}
	if len(logs) != 1 || !strings.HasPrefix(logs[0], "result: ") {
		t.Fatalf("logs = %#v", logs)
	}
	var result map[string]any
	if err := json.Unmarshal([]byte(strings.TrimPrefix(logs[0], "result: ")), &result); err != nil {
		t.Fatalf("result json: %v", err)
	}
	embeddings, _ := result["embeddings"].([]any)
	if len(embeddings) != 2 || result["model"] != "embed-model" {
		t.Fatalf("result = %#v", result)
	}
	usage, _ := result["usage"].(map[string]any)
	if usage["total_tokens"].(float64) != 9 || usage["prompt_tokens"].(float64) != 9 {
		t.Fatalf("usage = %#v", usage)
	}

	// Single string input sends a string and supports model override.
	single := json.RawMessage(`{"input":"hello","model":"custom-embed"}`)
	if err := NewRegistryWithConfig(cfg).Dispatch(context.Background(), Job{Task: "ai.embed", Payload: single}); err != nil {
		t.Fatalf("single embed: %v", err)
	}
	if gotBody["model"] != "custom-embed" || gotBody["input"] != "hello" {
		t.Fatalf("single body = %#v", gotBody)
	}
	failSrv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { w.WriteHeader(http.StatusBadRequest) }))
	defer failSrv.Close()
	failCfg := config.Config{FireworksAPIKey: "fw_test", FireworksBaseURL: failSrv.URL}
	if err := NewRegistryWithConfig(failCfg).Dispatch(context.Background(), Job{Task: "ai.embed", Payload: json.RawMessage(`{"input":"hi"}`)}); ErrorClass(err) != "ai_failed" {
		t.Fatalf("provider error class = %q", ErrorClass(err))
	}
	if err := NewRegistryWithConfig(config.Config{}).Dispatch(context.Background(), Job{Task: "ai.embed", Payload: json.RawMessage(`{"input":"hi"}`)}); ErrorClass(err) != "ai_not_configured" {
		t.Fatalf("unconfigured class = %q", ErrorClass(err))
	}
	many := make([]string, 33)
	for i := range many {
		many[i] = "x"
	}
	manyJSON, _ := json.Marshal(map[string]any{"input": many})
	for _, bad := range []string{`{}`, `{"input":[]}`, `{"input":[""]}`, `{"input":123}`, string(manyJSON)} {
		if err := NewRegistryWithConfig(cfg).Dispatch(context.Background(), Job{Task: "ai.embed", Payload: json.RawMessage(bad)}); ErrorClass(err) != "invalid_payload" {
			t.Fatalf("bad embed %s class = %q", bad, ErrorClass(err))
		}
	}
}

type fakeSandboxRunner struct {
	existing   []postgres.Sandbox
	created    int
	executed   int
	deleted    int
	createErr  error
	execResult *sandbox.ExecResult
	lastImage  string
	lastCmd    string
	lastOrg    string
}

func (f *fakeSandboxRunner) List(context.Context, string) ([]postgres.Sandbox, error) {
	return f.existing, nil
}
func (f *fakeSandboxRunner) Get(context.Context, string, string) (*postgres.Sandbox, error) {
	if len(f.existing) > 0 {
		return &f.existing[0], nil
	}
	return &postgres.Sandbox{ID: "sb-created", Status: "running"}, nil
}
func (f *fakeSandboxRunner) Create(_ context.Context, orgID, _, _ string, in sandbox.CreateInput) (*postgres.Sandbox, error) {
	f.created++
	f.lastImage = in.BaseImage
	f.lastOrg = orgID
	if f.createErr != nil {
		return nil, f.createErr
	}
	return &postgres.Sandbox{ID: "sb-created", OrgID: orgID, Name: in.Name, BaseImage: in.BaseImage, Status: "running"}, nil
}
func (f *fakeSandboxRunner) Exec(_ context.Context, orgID, _, _, id, command string, _ int) (*sandbox.ExecResult, error) {
	f.executed++
	f.lastCmd = command
	f.lastOrg = orgID
	if f.execResult != nil {
		return f.execResult, nil
	}
	return &sandbox.ExecResult{Stdout: "hello\n", Stderr: "", ExitCode: 0, Status: "completed"}, nil
}
func (f *fakeSandboxRunner) Delete(context.Context, string, string, string, string) (*postgres.Sandbox, error) {
	f.deleted++
	return &postgres.Sandbox{ID: "sb-created"}, nil
}

func TestSandboxRunBuiltinCreatesReusesAndCleansUp(t *testing.T) {
	runner := &fakeSandboxRunner{}
	var logs []string
	reg := NewRegistryWithSandbox(config.Config{}, runner)
	job := Job{Task: "sandbox.run", JobID: "12345678-1234-1234-1234-123456789abc", OrgID: "org-1", Payload: json.RawMessage(`{"command":"echo hello","image":"node:24-bookworm","timeout_seconds":15}`),
		Log: func(level, line string) error { logs = append(logs, line); return nil }}
	if err := reg.Dispatch(context.Background(), job); err != nil {
		t.Fatalf("sandbox.run create: %v", err)
	}
	if runner.created != 1 || runner.executed != 1 || runner.deleted != 1 || runner.lastCmd != "echo hello" || runner.lastImage != "node:24-bookworm" || runner.lastOrg != "org-1" {
		t.Fatalf("runner calls = %+v", runner)
	}
	if len(logs) != 1 || !strings.HasPrefix(logs[0], "result: ") || !strings.Contains(logs[0], `"stdout":"hello\n"`) || !strings.Contains(logs[0], `"exitCode":0`) || !strings.Contains(logs[0], `"reused":false`) {
		t.Fatalf("logs = %#v", logs)
	}

	// Reuses an existing running sandbox and does not delete it.
	reuse := &fakeSandboxRunner{existing: []postgres.Sandbox{{ID: "sb-existing", Status: "running"}}}
	logs = nil
	if err := NewRegistryWithSandbox(config.Config{}, reuse).Dispatch(context.Background(), Job{Task: "sandbox.run", JobID: "job-2", OrgID: "org-1", Payload: json.RawMessage(`{"command":"pwd"}`),
		Log: func(level, line string) error { logs = append(logs, line); return nil }}); err != nil {
		t.Fatalf("sandbox.run reuse: %v", err)
	}
	if reuse.created != 0 || reuse.executed != 1 || reuse.deleted != 0 {
		t.Fatalf("reuse runner calls = %+v", reuse)
	}
	if len(logs) != 1 || !strings.Contains(logs[0], `"reused":true`) || !strings.Contains(logs[0], `"sandboxId":"sb-existing"`) {
		t.Fatalf("reuse logs = %#v", logs)
	}

	// Non-zero exit fails the run after logging output and cleaning up.
	failing := &fakeSandboxRunner{execResult: &sandbox.ExecResult{Stdout: "out", Stderr: "boom", ExitCode: 2, Status: "completed"}}
	logs = nil
	err := NewRegistryWithSandbox(config.Config{}, failing).Dispatch(context.Background(), Job{Task: "sandbox.run", JobID: "job-3", OrgID: "org-1", Payload: json.RawMessage(`{"command":"false"}`),
		Log: func(level, line string) error { logs = append(logs, line); return nil }})
	if ErrorClass(err) != "sandbox_failed" {
		t.Fatalf("non-zero class = %q err=%v", ErrorClass(err), err)
	}
	if failing.deleted != 1 || len(logs) != 1 || !strings.Contains(logs[0], `"stderr":"boom"`) || !strings.Contains(logs[0], `"exitCode":2`) {
		t.Fatalf("failing deleted=%d logs=%#v", failing.deleted, logs)
	}

	// Cap and configuration errors map to stable classes.
	capRunner := &fakeSandboxRunner{createErr: sandbox.ErrCapExceeded}
	if err := NewRegistryWithSandbox(config.Config{}, capRunner).Dispatch(context.Background(), Job{Task: "sandbox.run", JobID: "job-4", OrgID: "org-1", Payload: json.RawMessage(`{"command":"true"}`)}); ErrorClass(err) != "sandbox_limit_reached" {
		t.Fatalf("cap class = %q", ErrorClass(err))
	}
	if err := NewRegistry().Dispatch(context.Background(), Job{Task: "sandbox.run", JobID: "job-5", OrgID: "org-1", Payload: json.RawMessage(`{"command":"true"}`)}); ErrorClass(err) != "sandbox_not_configured" {
		t.Fatalf("unconfigured class = %q", ErrorClass(err))
	}
	for _, bad := range []string{`{}`, `{"command":"   "}`, `{"command":"x","timeout_seconds":99}`} {
		if err := reg.Dispatch(context.Background(), Job{Task: "sandbox.run", OrgID: "org-1", Payload: json.RawMessage(bad)}); ErrorClass(err) != "invalid_payload" {
			t.Fatalf("bad sandbox.run %s class = %q", bad, ErrorClass(err))
		}
	}
}

type fakeArtifactFetcher struct {
	data []byte
	err  error
	org  string
	id   string
}

func (f *fakeArtifactFetcher) FetchArtifact(_ context.Context, orgID, artifactID string) ([]byte, error) {
	f.org = orgID
	f.id = artifactID
	return f.data, f.err
}

func TestFileTransformBuiltin(t *testing.T) {
	var logs []string
	reg := NewRegistry()
	logf := func(level, line string) error { logs = append(logs, line); return nil }
	parseResult := func() map[string]any {
		t.Helper()
		if len(logs) != 1 || !strings.HasPrefix(logs[0], "result: ") {
			t.Fatalf("logs = %#v", logs)
		}
		var out map[string]any
		if err := json.Unmarshal([]byte(strings.TrimPrefix(logs[0], "result: ")), &out); err != nil {
			t.Fatal(err)
		}
		logs = nil
		return out
	}

	// CSV to JSON inline.
	csvPayload := json.RawMessage(`{"from":"csv","to":"json","content":"name,age\nAda,36\nGrace,40\n"}`)
	if err := reg.Dispatch(context.Background(), Job{Task: "file.transform", Payload: csvPayload, Log: logf}); err != nil {
		t.Fatalf("csv to json: %v", err)
	}
	res := parseResult()
	if res["rows"].(float64) != 2 || res["output"] != `[{"age":"36","name":"Ada"},{"age":"40","name":"Grace"}]` {
		t.Fatalf("csv result = %#v", res)
	}

	// JSON to CSV inline with mixed keys and nested values.
	jsonPayload := json.RawMessage(`{"from":"json","to":"csv","content":"[{\"name\":\"Ada, Lovelace\",\"age\":36},{\"name\":\"Grace\",\"active\":true,\"meta\":{\"x\":1}}]"}`)
	if err := reg.Dispatch(context.Background(), Job{Task: "file.transform", Payload: jsonPayload, Log: logf}); err != nil {
		t.Fatalf("json to csv: %v", err)
	}
	res = parseResult()
	if res["rows"].(float64) != 2 || !strings.Contains(res["output"].(string), `"Ada, Lovelace"`) || !strings.Contains(res["output"].(string), `"{""x"":1}"`) {
		t.Fatalf("json result = %#v", res)
	}

	// Artifact source.
	fetcher := &fakeArtifactFetcher{data: []byte("id,value\n1,alpha\n")}
	artifactID := "11111111-1111-1111-1111-111111111111"
	artifactPayload := json.RawMessage(`{"from":"csv","to":"json","artifact_id":"` + artifactID + `"}`)
	if err := NewRegistryWithServices(config.Config{}, nil, fetcher).Dispatch(context.Background(), Job{Task: "file.transform", OrgID: "org-1", Payload: artifactPayload, Log: logf}); err != nil {
		t.Fatalf("artifact transform: %v", err)
	}
	res = parseResult()
	if fetcher.org != "org-1" || fetcher.id != artifactID || res["rows"].(float64) != 1 || !strings.Contains(res["output"].(string), `"value":"alpha"`) {
		t.Fatalf("artifact result = %#v fetcher=%+v", res, fetcher)
	}

	// Fetch errors and bad input.
	if err := NewRegistryWithServices(config.Config{}, nil, &fakeArtifactFetcher{err: errors.New("artifact not found")}).Dispatch(context.Background(), Job{Task: "file.transform", OrgID: "org-1", Payload: artifactPayload}); ErrorClass(err) != "artifact_unavailable" {
		t.Fatalf("fetch error class = %q", ErrorClass(err))
	}
	for _, bad := range []string{
		`{}`,
		`{"from":"csv","to":"csv","content":"a\n1"}`,
		`{"from":"xml","to":"json","content":"x"}`,
		`{"from":"csv","to":"json","content":"a,b\n1"}`,
		`{"from":"json","to":"csv","content":"{\"a\":1}"}`,
		`{"from":"csv","to":"json","content":"a,b\n1,2","artifact_id":"` + artifactID + `"}`,
	} {
		if err := reg.Dispatch(context.Background(), Job{Task: "file.transform", Payload: json.RawMessage(bad)}); ErrorClass(err) != "invalid_payload" && ErrorClass(err) != "file_transform_failed" {
			t.Fatalf("bad transform %s class = %q err=%v", bad, ErrorClass(err), err)
		}
	}
}
