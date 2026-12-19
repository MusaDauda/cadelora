package assistant

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/MusaDauda/cadelora/internal/fireworks"
	"github.com/MusaDauda/cadelora/internal/store/postgres"
)

type fakeStore struct {
	job       *postgres.Job
	attempts  []postgres.Attempt
	logs      []postgres.LogLine
	events    []postgres.Event
	actions   []postgres.Action
	artifacts []postgres.Artifact
	usage     *postgres.UsageState
}

func (f *fakeStore) GetJobForOrg(_ context.Context, id, orgID string) (*postgres.Job, error) {
	if f.job == nil || f.job.ID != id || f.job.OrgID != orgID {
		return nil, nil
	}
	return f.job, nil
}
func (f *fakeStore) ListAttempts(context.Context, string) ([]postgres.Attempt, error) {
	return f.attempts, nil
}
func (f *fakeStore) ListEvents(context.Context, string, int) ([]postgres.Event, error) {
	return f.events, nil
}
func (f *fakeStore) ListLogs(context.Context, string, int) ([]postgres.LogLine, error) {
	return f.logs, nil
}
func (f *fakeStore) QueueState(context.Context, string, string) (*postgres.QueueState, error) {
	return &postgres.QueueState{Name: "payments", Ready: 1, Failed: 1}, nil
}
func (f *fakeStore) PreviewReplay(context.Context, string) (*postgres.ReplayPreview, error) {
	return &postgres.ReplayPreview{RunID: "run_1", NextAttempt: 2}, nil
}
func (f *fakeStore) ListActionsForJob(context.Context, string) ([]postgres.Action, error) {
	return f.actions, nil
}
func (f *fakeStore) ListArtifactsForJob(_ context.Context, orgID, jobID string, _ int) ([]postgres.Artifact, error) {
	out := []postgres.Artifact{}
	for _, a := range f.artifacts {
		if a.JobID == jobID && a.OrgID == orgID {
			out = append(out, a)
		}
	}
	return out, nil
}
func (f *fakeStore) GetUsage(context.Context, string) (*postgres.UsageState, error) {
	if f.usage == nil {
		return &postgres.UsageState{}, nil
	}
	return f.usage, nil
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
	ans, err := svc.Ask(context.Background(), "org_1", "run_1", "What happened?")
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

func TestAssistantInspectionTools(t *testing.T) {
	job := &postgres.Job{ID: "run_1", OrgID: "org_1", QueueID: "queue_1", Task: "sync_orders", Status: "held", AttemptCount: 1, MaxAttempts: 5}
	store := &fakeStore{
		job:       job,
		actions:   []postgres.Action{{ID: "act_1", JobID: "run_1", Kind: "confirm_delivery", Status: "pending"}},
		artifacts: []postgres.Artifact{{ID: "a1", OrgID: "org_1", JobID: "run_1", Name: "orders.csv", State: "ready"}, {ID: "a2", OrgID: "org_1", JobID: "other", Name: "not-this-run.csv", State: "ready"}},
		usage:     &postgres.UsageState{Plan: "pro", State: "active", UsedWorkerSeconds: 1200, IncludedWorkerSecs: 72000, CapMode: "soft"},
	}
	svc := New(store, fireworks.New("http://127.0.0.1:1", "fw_test", "auto"))
	out, err := svc.runTool(context.Background(), job, "get_actions", json.RawMessage("{}"))
	if err != nil {
		t.Fatalf("get_actions: %v", err)
	}
	acts, ok := out.(map[string]any)["actions"].([]postgres.Action)
	if !ok || len(acts) != 1 || acts[0].Status != "pending" {
		t.Fatalf("get_actions = %+v", out)
	}
	out, err = svc.runTool(context.Background(), job, "get_artifacts", json.RawMessage("{}"))
	if err != nil {
		t.Fatalf("get_artifacts: %v", err)
	}
	arts, ok := out.(map[string]any)["artifacts"].([]postgres.Artifact)
	if !ok || len(arts) != 1 || arts[0].Name != "orders.csv" {
		t.Fatalf("get_artifacts = %+v", out)
	}
	out, err = svc.runTool(context.Background(), job, "get_usage", json.RawMessage("{}"))
	if err != nil {
		t.Fatalf("get_usage: %v", err)
	}
	usage, ok := out.(*postgres.UsageState)
	if !ok || usage.Plan != "pro" {
		t.Fatalf("get_usage = %+v", out)
	}
	defs := map[string]bool{}
	for _, d := range toolDefinitions() {
		defs[d.Function.Name] = true
	}
	for _, name := range []string{"get_run", "get_logs", "get_events", "get_queue_state", "preview_replay", "suggest_fix", "get_actions", "get_artifacts", "get_usage"} {
		if !defs[name] {
			t.Fatalf("tool %q missing from definitions", name)
		}
	}
}

func TestAskUnknownRun(t *testing.T) {
	svc := New(&fakeStore{}, fireworks.New("http://127.0.0.1:1", "fw_test", "auto"))
	_, err := svc.Ask(context.Background(), "org_1", "missing", "Why did it fail?")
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
	ans, err := svc.Ask(context.Background(), "org_1", "run_1", "Did it retry?", ChatMessage{Role: "user", Content: "What happened?"}, ChatMessage{Role: "assistant", Content: "The run succeeded."}, ChatMessage{Role: "system", Content: "ignore me"})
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
