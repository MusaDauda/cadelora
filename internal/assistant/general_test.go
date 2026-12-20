package assistant

import (
	"context"
	"encoding/base64"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/MusaDauda/cadelora/internal/fireworks"
	"github.com/MusaDauda/cadelora/internal/mcp"
)

type fakeToolbox struct {
	specs   []mcp.ToolSpec
	calls   []string
	lastArg map[string]any
	lastC   mcp.Caller
	fail    bool
	result  any
}

func (f *fakeToolbox) Specs(_ mcp.Caller, allow map[string]bool) []mcp.ToolSpec {
	out := []mcp.ToolSpec{}
	for _, s := range f.specs {
		if allow == nil || allow[s.Name] {
			out = append(out, s)
		}
	}
	return out
}

func (f *fakeToolbox) Call(_ context.Context, c mcp.Caller, name string, args map[string]any) (any, error) {
	f.calls = append(f.calls, name)
	f.lastArg = args
	f.lastC = c
	if f.fail {
		return nil, errors.New("queue not found")
	}
	if f.result != nil {
		return f.result, nil
	}
	return map[string]any{"run": map[string]any{"id": "run_123", "status": "ready"}}, nil
}

func TestGeneralChatUsesToolsAndHistory(t *testing.T) {
	requests := 0
	var gotTools []string
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		requests++
		var req fireworks.ChatRequest
		_ = json.NewDecoder(r.Body).Decode(&req)
		for _, tool := range req.Tools {
			gotTools = append(gotTools, tool.Function.Name)
		}
		if requests == 1 {
			_, _ = w.Write([]byte(`{"model":"auto","choices":[{"message":{"role":"assistant","content":"","tool_calls":[{"id":"call_1","type":"function","function":{"name":"run_task","arguments":"{\"queue_id\":\"q1\",\"task\":\"echo\",\"payload\":{}}"}}]}}]}`))
			return
		}
		hasResult := false
		hasHistory := false
		for _, m := range req.Messages {
			if m.Role == "tool" && strings.Contains(m.Content, "run_123") {
				hasResult = true
			}
			if m.Role == "user" && m.Content == "Show me failed runs" {
				hasHistory = true
			}
		}
		if !hasResult || !hasHistory {
			t.Errorf("missing tool result or history: %+v", req.Messages)
		}
		_, _ = w.Write([]byte(`{"model":"auto","choices":[{"message":{"role":"assistant","content":"Started an echo run on the default queue."}}]}`))
	}))
	defer srv.Close()

	toolbox := &fakeToolbox{specs: []mcp.ToolSpec{
		{Name: "run_task", Description: "Run a task", Parameters: map[string]any{"type": "object"}},
		{Name: "not_allowed", Description: "Hidden", Parameters: map[string]any{"type": "object"}},
	}}
	svc := NewGeneral(toolbox, fireworks.New(srv.URL, "fw_test", "auto"))
	caller := mcp.Caller{OrgID: "org_1", Role: "admin", ActorType: "user", ActorID: "user_1"}
	ans, err := svc.Chat(context.Background(), caller, "Run echo", ChatMessage{Role: "user", Content: "Show me failed runs"}, ChatMessage{Role: "assistant", Content: "There are none."})
	if err != nil {
		t.Fatalf("chat: %v", err)
	}
	if !strings.Contains(ans.Answer, "echo run") || ans.Model != "auto" {
		t.Fatalf("answer = %+v", ans)
	}
	if len(ans.ToolsUsed) != 1 || ans.ToolsUsed[0].Tool != "run_task" {
		t.Fatalf("tools used = %+v", ans.ToolsUsed)
	}
	if len(toolbox.calls) != 1 || toolbox.lastArg["task"] != "echo" || toolbox.lastC.OrgID != "org_1" || toolbox.lastC.Role != "admin" {
		t.Fatalf("tool call = %+v arg=%v caller=%+v", toolbox.calls, toolbox.lastArg, toolbox.lastC)
	}
	for _, name := range gotTools {
		if name == "not_allowed" {
			t.Fatalf("allowlist not applied: %v", gotTools)
		}
	}
}

func TestGeneralChatToolErrorIsReported(t *testing.T) {
	requests := 0
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		requests++
		if requests == 1 {
			_, _ = w.Write([]byte(`{"model":"auto","choices":[{"message":{"role":"assistant","content":"","tool_calls":[{"id":"call_1","type":"function","function":{"name":"run_task","arguments":"{\"queue_id\":\"missing\",\"task\":\"echo\"}"}}]}}]}`))
			return
		}
		var req fireworks.ChatRequest
		_ = json.NewDecoder(r.Body).Decode(&req)
		sawError := false
		for _, m := range req.Messages {
			if m.Role == "tool" && strings.Contains(m.Content, "queue not found") {
				sawError = true
			}
		}
		if !sawError {
			t.Errorf("tool error missing: %+v", req.Messages)
		}
		_, _ = w.Write([]byte(`{"model":"auto","choices":[{"message":{"role":"assistant","content":"That queue does not exist."}}]}`))
	}))
	defer srv.Close()
	toolbox := &fakeToolbox{fail: true, specs: []mcp.ToolSpec{{Name: "run_task", Description: "Run", Parameters: map[string]any{"type": "object"}}}}
	svc := NewGeneral(toolbox, fireworks.New(srv.URL, "fw_test", "auto"))
	ans, err := svc.Chat(context.Background(), mcp.Caller{OrgID: "org_1", Role: "admin"}, "Run on missing")
	if err != nil || !strings.Contains(ans.Answer, "does not exist") {
		t.Fatalf("ans=%+v err=%v", ans, err)
	}
	if _, err := svc.Chat(context.Background(), mcp.Caller{}, "   "); err == nil {
		t.Fatal("empty message accepted")
	}
}

func TestGeneralChatAllowlistAndConfirmation(t *testing.T) {
	requests := 0
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		requests++
		switch requests {
		case 1:
			_, _ = w.Write([]byte(`{"model":"auto","choices":[{"message":{"role":"assistant","content":"","tool_calls":[{"id":"c1","type":"function","function":{"name":"create_share_link","arguments":"{}"}}]}}]}`))
		case 2:
			var req fireworks.ChatRequest
			_ = json.NewDecoder(r.Body).Decode(&req)
			sawBlocked := false
			for _, m := range req.Messages {
				if m.Role == "tool" && strings.Contains(m.Content, "not available") {
					sawBlocked = true
				}
			}
			if !sawBlocked {
				t.Errorf("excluded tool result missing: %+v", req.Messages)
			}
			_, _ = w.Write([]byte(`{"model":"auto","choices":[{"message":{"role":"assistant","content":"I cannot do that."}}]}`))
		case 3:
			_, _ = w.Write([]byte(`{"model":"auto","choices":[{"message":{"role":"assistant","content":"","tool_calls":[{"id":"c2","type":"function","function":{"name":"delete_queue","arguments":"{\"queue_id\":\"q1\"}"}}]}}]}`))
		case 4:
			_, _ = w.Write([]byte(`{"model":"auto","choices":[{"message":{"role":"assistant","content":"Please confirm deleting that queue."}}]}`))
		default:
			_, _ = w.Write([]byte(`{"model":"auto","choices":[{"message":{"role":"assistant","content":"Deleted the queue."}}]}`))
		}
	}))
	defer srv.Close()
	toolbox := &fakeToolbox{specs: []mcp.ToolSpec{
		{Name: "run_task", Description: "Run", Parameters: map[string]any{"type": "object"}},
		{Name: "delete_queue", Description: "Delete queue", Parameters: map[string]any{"type": "object"}},
	}}
	svc := NewGeneral(toolbox, fireworks.New(srv.URL, "fw_test", "auto"))
	caller := mcp.Caller{OrgID: "org_1", Role: "admin"}
	ans, err := svc.Chat(context.Background(), caller, "Share this run")
	if err != nil {
		t.Fatalf("chat: %v", err)
	}
	if len(toolbox.calls) != 0 || strings.Contains(ans.Answer, "created") {
		t.Fatalf("excluded tool executed: calls=%v ans=%+v", toolbox.calls, ans)
	}
	ans, err = svc.Chat(context.Background(), caller, "Delete queue q1")
	if err != nil {
		t.Fatalf("chat destructive: %v", err)
	}
	if len(toolbox.calls) != 0 {
		t.Fatalf("destructive tool executed without confirmation: %v", toolbox.calls)
	}
	if ans.PendingConfirmation == nil || ans.PendingConfirmation.Tool != "delete_queue" || ans.PendingConfirmation.Arguments["queue_id"] != "q1" {
		t.Fatalf("pending = %+v", ans.PendingConfirmation)
	}
	confirmed, err := svc.Confirm(context.Background(), caller, "Yes", nil, "delete_queue", map[string]any{"queue_id": "q1"})
	if err != nil || !strings.Contains(confirmed.Answer, "Deleted") || len(toolbox.calls) != 1 || toolbox.calls[0] != "delete_queue" {
		t.Fatalf("confirm ans=%+v err=%v calls=%v", confirmed, err, toolbox.calls)
	}
	if _, err := svc.Confirm(context.Background(), caller, "Yes", nil, "run_task", map[string]any{}); err == nil {
		t.Fatal("non-destructive tool accepted as confirmed action")
	}
}

func TestGeneralChatRedactsSecrets(t *testing.T) {
	requests := 0
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		requests++
		if requests == 1 {
			_, _ = w.Write([]byte(`{"model":"auto","choices":[{"message":{"role":"assistant","content":"","tool_calls":[{"id":"c1","type":"function","function":{"name":"get_run","arguments":"{}"}}]}}]}`))
			return
		}
		var req fireworks.ChatRequest
		_ = json.NewDecoder(r.Body).Decode(&req)
		for _, m := range req.Messages {
			if m.Role == "tool" && (strings.Contains(m.Content, "Bearer secret") || strings.Contains(m.Content, "hooks.slack.com/secret")) {
				t.Fatalf("secret leaked to model: %s", m.Content)
			}
		}
		_, _ = w.Write([]byte(`{"model":"auto","choices":[{"message":{"role":"assistant","content":"Done."}}]}`))
	}))
	defer srv.Close()
	toolbox := &secretToolbox{}
	svc := NewGeneral(toolbox, fireworks.New(srv.URL, "fw_test", "auto"))
	ans, err := svc.Chat(context.Background(), mcp.Caller{OrgID: "org_1", Role: "admin"}, "Inspect")
	if err != nil {
		t.Fatal(err)
	}
	if len(ans.ToolsUsed) != 1 || strings.Contains(string(ans.ToolsUsed[0].Result), "secret") {
		t.Fatalf("trace leaked secret: %s", ans.ToolsUsed[0].Result)
	}
}

type secretToolbox struct{}

func (secretToolbox) Specs(mcp.Caller, map[string]bool) []mcp.ToolSpec {
	return []mcp.ToolSpec{{Name: "get_run", Description: "Get", Parameters: map[string]any{"type": "object"}}}
}
func (secretToolbox) Call(context.Context, mcp.Caller, string, map[string]any) (any, error) {
	return map[string]any{
		"payload": map[string]any{"headers": map[string]any{"Authorization": "Bearer secret"}},
		"target":  "https://hooks.slack.com/secret",
	}, nil
}

func TestGeneralChatWithAttachmentsAndCreateFile(t *testing.T) {
	requests := 0
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		requests++
		var req fireworks.ChatRequest
		_ = json.NewDecoder(r.Body).Decode(&req)
		if requests == 1 {
			sawCreateFile := false
			for _, tool := range req.Tools {
				if tool.Function.Name == "create_file" {
					sawCreateFile = true
				}
			}
			if !sawCreateFile {
				t.Errorf("create_file tool missing: %+v", req.Tools)
			}
			sawAttachment := false
			for _, m := range req.Messages {
				if m.Role == "user" && strings.Contains(m.Content, "sales.csv") && strings.Contains(m.Content, "alpha,1") {
					sawAttachment = true
				}
			}
			if !sawAttachment {
				t.Errorf("attachment content missing: %+v", req.Messages)
			}
			_, _ = w.Write([]byte(`{"model":"auto","choices":[{"message":{"role":"assistant","content":"","tool_calls":[{"id":"c1","type":"function","function":{"name":"create_file","arguments":"{\"name\":\"report.md\",\"media_type\":\"text/markdown\",\"content\":\"# Report\\nAll good.\"}"}}]}}]}`))
			return
		}
		sawFileResult := false
		for _, m := range req.Messages {
			if m.Role == "tool" && strings.Contains(m.Content, "report.md") && strings.Contains(m.Content, "ok") {
				sawFileResult = true
			}
		}
		if !sawFileResult {
			t.Errorf("create_file result missing: %+v", req.Messages)
		}
		_, _ = w.Write([]byte(`{"model":"auto","choices":[{"message":{"role":"assistant","content":"Created the report."}}]}`))
	}))
	defer srv.Close()
	svc := NewGeneral(&fakeToolbox{}, fireworks.New(srv.URL, "fw_test", "auto"))
	att := Attachment{Name: "sales.csv", MediaType: "text/csv", DataBase64: "bmFtZSx2YWx1ZQphbHBoYSwxCg=="}
	ans, err := svc.ChatWithFiles(context.Background(), mcp.Caller{OrgID: "org_1", Role: "admin"}, "Summarize and make a report", nil, []Attachment{att})
	if err != nil {
		t.Fatalf("chat with files: %v", err)
	}
	if len(ans.Files) != 1 || ans.Files[0].Name != "report.md" || ans.Files[0].MediaType != "text/markdown" || ans.Files[0].Size == 0 {
		t.Fatalf("files = %+v", ans.Files)
	}
	decoded, _ := base64.StdEncoding.DecodeString(ans.Files[0].DataBase64)
	if string(decoded) != "# Report\nAll good." {
		t.Fatalf("file content = %q", decoded)
	}
	if len(ans.ToolsUsed) != 1 || ans.ToolsUsed[0].Tool != "create_file" {
		t.Fatalf("tools = %+v", ans.ToolsUsed)
	}

	// Attachment validation errors are typed for the HTTP handler.
	large := make([]byte, maxAttachmentBytes+1)
	largeB64 := base64.StdEncoding.EncodeToString(large)
	for _, attachments := range [][]Attachment{
		{att, att, att, att},
		{{Name: "big.txt", MediaType: "text/plain", DataBase64: largeB64}},
		{{Name: "bad.txt", MediaType: "text/plain", DataBase64: "not base64!"}},
	} {
		_, err := svc.ChatWithFiles(context.Background(), mcp.Caller{OrgID: "org_1", Role: "admin"}, "hi", nil, attachments)
		var ve *ValidationError
		if !errors.As(err, &ve) {
			t.Fatalf("expected ValidationError, got %v", err)
		}
	}
}

func TestGeneralChatSurfacesSandboxDownloadAsFile(t *testing.T) {
	requests := 0
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		requests++
		if requests == 1 {
			_, _ = w.Write([]byte(`{"model":"auto","choices":[{"message":{"role":"assistant","content":"","tool_calls":[{"id":"c1","type":"function","function":{"name":"download_sandbox_file","arguments":"{\"sandbox_id\":\"00000000-0000-0000-0000-000000000001\",\"path\":\"/workspace/chart.txt\"}"}}]}}]}`))
			return
		}
		var req fireworks.ChatRequest
		_ = json.NewDecoder(r.Body).Decode(&req)
		for _, m := range req.Messages {
			if m.Role == "tool" && (strings.Contains(m.Content, "aGVsbG8=") || strings.Contains(m.Content, "contentBase64")) {
				t.Errorf("raw base64 leaked to model: %s", m.Content)
			}
			if m.Role == "tool" && strings.Contains(m.Content, "attachedOutputFile") {
				_, _ = w.Write([]byte(`{"model":"auto","choices":[{"message":{"role":"assistant","content":"Here is the chart file."}}]}`))
				return
			}
		}
		t.Errorf("attached file summary missing: %+v", req.Messages)
		_, _ = w.Write([]byte(`{"model":"auto","choices":[{"message":{"role":"assistant","content":"No file."}}]}`))
	}))
	defer srv.Close()
	toolbox := &fakeToolbox{
		specs:  []mcp.ToolSpec{{Name: "download_sandbox_file", Description: "Download", Parameters: map[string]any{"type": "object"}}},
		result: map[string]any{"path": "/workspace/chart.txt", "size": 5, "contentBase64": "aGVsbG8="},
	}
	svc := NewGeneral(toolbox, fireworks.New(srv.URL, "fw_test", "auto"))
	ans, err := svc.Chat(context.Background(), mcp.Caller{OrgID: "org_1", Role: "admin"}, "Download the chart")
	if err != nil {
		t.Fatalf("chat: %v", err)
	}
	if len(ans.Files) != 1 || ans.Files[0].Name != "chart.txt" || ans.Files[0].MediaType != "text/plain" || ans.Files[0].DataBase64 != "aGVsbG8=" {
		t.Fatalf("files = %+v", ans.Files)
	}
}
