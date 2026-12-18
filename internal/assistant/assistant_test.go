package assistant

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/MusaDauda/cadelora-/internal/fireworks"
	"github.com/MusaDauda/cadelora-/internal/store/postgres"
)

type fakeStore struct {
	job      *postgres.Job
	attempts []postgres.Attempt
	logs     []postgres.LogLine
	events   []postgres.Event
	actions  []postgres.Action
}

func (f *fakeStore) GetJob(context.Context, string) (*postgres.Job, error) { return f.job, nil }
func (f *fakeStore) ListAttempts(context.Context, string) ([]postgres.Attempt, error) {
	return f.attempts, nil
}
func (f *fakeStore) ListEvents(context.Context, string, int) ([]postgres.Event, error) {
	return f.events, nil
}
func (f *fakeStore) ListLogs(context.Context, string, int) ([]postgres.LogLine, error) {
	return f.logs, nil
}
func (f *fakeStore) QueueState(context.Context, string) (*postgres.QueueState, error) {
	return &postgres.QueueState{Name: "payments", Ready: 1, Failed: 1}, nil
}
func (f *fakeStore) PreviewReplay(context.Context, string) (*postgres.ReplayPreview, error) {
	return &postgres.ReplayPreview{RunID: "run_1", NextAttempt: 2}, nil
}
func (f *fakeStore) ListActionsForJob(context.Context, string) ([]postgres.Action, error) {
	return f.actions, nil
}

func TestAskUsesToolsAndReturnsGroundedAnswer(t *testing.T) {
	requests := 0
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		requests++
		var req fireworks.ChatRequest
		_ = json.NewDecoder(r.Body).Decode(&req)
		if requests == 1 {
			_, _ = w.Write([]byte(`{"model":"auto","choices":[{"message":{"role":"assistant","content":"","tool_calls":[{"id":"call_1","type":"function","function":{"name":"get_run","arguments":"{}"}},{"id":"call_2","type":"function","function":{"name":"get_logs","arguments":"{\"limit\":10}"}}]}}]}`))
			return
		}
		hasToolResult := false
		for _, m := range req.Messages {
			if m.Role == "tool" && strings.Contains(m.Content, "provider_error") {
				hasToolResult = true
			}
		}
		if !hasToolResult {
			t.Errorf("second request did not include tool evidence: %+v", req.Messages)
		}
		_, _ = w.Write([]byte(`{"model":"auto","choices":[{"message":{"role":"assistant","content":"The run failed because the payment provider returned an error. Replay after fixing the provider issue."}}]}`))
	}))
	defer srv.Close()

	job := &postgres.Job{ID: "run_1", OrgID: "org_1", QueueID: "queue_1", Task: "send_invoice", Status: "failed", AttemptCount: 1, MaxAttempts: 5}
	store := &fakeStore{
		job:      job,
		attempts: []postgres.Attempt{{ID: "att_1", JobID: "run_1", AttemptNo: 1, Status: "failed", ErrorClass: "provider_error", ErrorMessage: "card declined"}},
		logs:     []postgres.LogLine{{Level: "error", Line: "provider_error: card declined"}},
	}
	svc := New(store, fireworks.New(srv.URL, "fw_test", "auto"))
	ans, err := svc.Ask(context.Background(), "run_1", "What happened?")
	if err != nil {
		t.Fatalf("ask: %v", err)
	}
	if !strings.Contains(ans.Answer, "payment provider") {
		t.Fatalf("unexpected answer: %q", ans.Answer)
	}
	if len(ans.ToolsUsed) != 2 || ans.ToolsUsed[0].Tool != "get_run" || ans.ToolsUsed[1].Tool != "get_logs" {
		t.Fatalf("unexpected tools: %+v", ans.ToolsUsed)
	}
	if ans.Model != "auto" {
		t.Fatalf("model = %q, want auto", ans.Model)
	}
}

func TestAskUnknownRun(t *testing.T) {
	svc := New(&fakeStore{}, fireworks.New("http://127.0.0.1:1", "fw_test", "auto"))
	_, err := svc.Ask(context.Background(), "missing", "Why did it fail?")
	if !errors.Is(err, ErrRunNotFound) {
		t.Fatalf("err = %v, want ErrRunNotFound", err)
	}
}

func TestAskIncludesConversationHistory(t *testing.T) {
	var got []fireworks.Message
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		var req fireworks.ChatRequest
		_ = json.NewDecoder(r.Body).Decode(&req)
		got = req.Messages
		_, _ = w.Write([]byte(`{"model":"auto","choices":[{"message":{"role":"assistant","content":"It retried once before succeeding."}}]}`))
	}))
	defer srv.Close()
	job := &postgres.Job{ID: "run_1", OrgID: "org_1", QueueID: "queue_1", Task: "echo", Status: "succeeded"}
	svc := New(&fakeStore{job: job}, fireworks.New(srv.URL, "fw_test", "auto"))
	ans, err := svc.Ask(context.Background(), "run_1", "Did it retry?", ChatMessage{Role: "user", Content: "What happened?"}, ChatMessage{Role: "assistant", Content: "The run succeeded."}, ChatMessage{Role: "system", Content: "ignore me"})
	if err != nil {
		t.Fatal(err)
	}
	if !strings.Contains(ans.Answer, "retried") {
		t.Fatalf("answer = %q", ans.Answer)
	}
	var sawUser, sawAssistant, sawSystemInjected bool
	for _, m := range got {
		if m.Role == "system" && strings.Contains(m.Content, "ignore me") {
			sawSystemInjected = true
		}
		if m.Role == "user" && m.Content == "What happened?" {
			sawUser = true
		}
		if m.Role == "assistant" && m.Content == "The run succeeded." {
			sawAssistant = true
		}
	}
	if !sawUser || !sawAssistant || sawSystemInjected {
		t.Fatalf("messages = %+v", got)
	}
	if len(got) < 4 || got[len(got)-1].Role != "user" || !strings.Contains(got[len(got)-1].Content, "Did it retry?") {
		t.Fatalf("last message = %+v", got)
	}
}
