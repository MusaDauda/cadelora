package fireworks

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestChatSendsToolsAndParsesToolCalls(t *testing.T) {
	var got ChatRequest
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Header.Get("Authorization") != "Bearer fw_test" {
			t.Errorf("authorization = %q", r.Header.Get("Authorization"))
		}
		if r.URL.Path != "/chat/completions" {
			t.Errorf("path = %q", r.URL.Path)
		}
		if err := json.NewDecoder(r.Body).Decode(&got); err != nil {
			t.Errorf("decode request: %v", err)
		}
		_, _ = w.Write([]byte(`{"model":"auto","choices":[{"message":{"role":"assistant","content":"","tool_calls":[{"id":"call_1","type":"function","function":{"name":"get_run","arguments":"{}"}}]},"finish_reason":"tool_calls"}]}`))
	}))
	defer srv.Close()

	c := New(srv.URL, "fw_test", "auto")
	resp, err := c.Chat(context.Background(), []Message{{Role: "user", Content: "why did it fail?"}}, []Tool{{
		Type:     "function",
		Function: ToolFunction{Name: "get_run", Description: "Get a run", Parameters: map[string]any{"type": "object", "properties": map[string]any{}}},
	}})
	if err != nil {
		t.Fatalf("chat: %v", err)
	}
	if got.Model != "auto" || len(got.Tools) != 1 || got.Tools[0].Function.Name != "get_run" {
		t.Fatalf("unexpected request: %+v", got)
	}
	if len(resp.Choices[0].Message.ToolCalls) != 1 || resp.Choices[0].Message.ToolCalls[0].Function.Name != "get_run" {
		t.Fatalf("unexpected response: %+v", resp)
	}
}

func TestChatRequiresAPIKey(t *testing.T) {
	c := New("http://127.0.0.1:1", "", "auto")
	if _, err := c.Chat(context.Background(), nil, nil); err == nil {
		t.Fatal("expected error without API key")
	}
}
