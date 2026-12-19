package assistant

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"strings"
	"time"

	"github.com/MusaDauda/cadelora/internal/fireworks"
	"github.com/MusaDauda/cadelora/internal/store/postgres"
)

var ErrRunNotFound = errors.New("run not found")

type Store interface {
	GetJob(ctx context.Context, id string) (*postgres.Job, error)
	ListAttempts(ctx context.Context, jobID string) ([]postgres.Attempt, error)
	ListEvents(ctx context.Context, jobID string, limit int) ([]postgres.Event, error)
	ListLogs(ctx context.Context, jobID string, limit int) ([]postgres.LogLine, error)
	QueueState(ctx context.Context, queueID string) (*postgres.QueueState, error)
	PreviewReplay(ctx context.Context, jobID string) (*postgres.ReplayPreview, error)
	ListActionsForJob(ctx context.Context, jobID string) ([]postgres.Action, error)
	ListArtifacts(ctx context.Context, orgID string, limit int) ([]postgres.Artifact, error)
	GetUsage(ctx context.Context, orgID string) (*postgres.UsageState, error)
}

type Service struct {
	Store     Store
	Fireworks *fireworks.Client
	MaxRounds int
	MaxTools  int
}

func New(store Store, client *fireworks.Client) *Service {
	return &Service{Store: store, Fireworks: client, MaxRounds: 3, MaxTools: 12}
}

type ToolTrace struct {
	Tool   string          `json:"tool"`
	Args   json.RawMessage `json:"args,omitempty"`
	Result json.RawMessage `json:"result,omitempty"`
}

type Answer struct {
	RunID     string      `json:"runId"`
	Answer    string      `json:"answer"`
	Model     string      `json:"model"`
	ToolsUsed []ToolTrace `json:"toolsUsed"`
}

type ChatMessage struct {
	Role    string `json:"role"`
	Content string `json:"content"`
}

func (s *Service) Ask(ctx context.Context, runID, question string, history ...ChatMessage) (*Answer, error) {
	ctx, cancel := context.WithTimeout(ctx, 45*time.Second)
	defer cancel()
	job, err := s.Store.GetJob(ctx, runID)
	if err != nil {
		return nil, err
	}
	if job == nil {
		return nil, ErrRunNotFound
	}
	if strings.TrimSpace(question) == "" {
		return nil, errors.New("question is required")
	}

	messages := []fireworks.Message{{Role: "system", Content: systemPrompt}}
	if len(history) > 12 {
		history = history[len(history)-12:]
	}
	for _, h := range history {
		if h.Role != "user" && h.Role != "assistant" {
			continue
		}
		content := strings.TrimSpace(h.Content)
		if content == "" {
			continue
		}
		if len(content) > 4000 {
			runes := []rune(content)
			if len(runes) > 4000 {
				content = string(runes[:4000])
			}
		}
		messages = append(messages, fireworks.Message{Role: h.Role, Content: content})
	}
	messages = append(messages, fireworks.Message{
		Role: "user", Content: fmt.Sprintf("Run ID: %s\nQuestion: %s", runID, question),
	})
	traces := []ToolTrace{}
	toolCalls := 0

	for round := 0; round < s.MaxRounds; round++ {
		resp, err := s.Fireworks.Chat(ctx, messages, toolDefinitions())
		if err != nil {
			return nil, err
		}
		msg := resp.Choices[0].Message
		if len(msg.ToolCalls) == 0 {
			if strings.TrimSpace(msg.Content) == "" {
				return nil, errors.New("assistant returned an empty answer")
			}
			return &Answer{RunID: runID, Answer: msg.Content, Model: resp.Model, ToolsUsed: traces}, nil
		}
		messages = append(messages, fireworks.Message{Role: "assistant", Content: msg.Content, ToolCalls: msg.ToolCalls})
		limitReached := false
		for idx, call := range msg.ToolCalls {
			if toolCalls >= s.MaxTools {
				limitReached = true
				payload, _ := json.Marshal(map[string]string{"error": "tool budget reached for this question"})
				for _, remaining := range msg.ToolCalls[idx:] {
					messages = append(messages, fireworks.Message{
						Role: "tool", ToolCallID: remaining.ID, Name: remaining.Function.Name, Content: string(payload),
					})
				}
				break
			}
			toolCalls++
			args := json.RawMessage(call.Function.Arguments)
			if len(args) == 0 || !validObject(args) {
				args = json.RawMessage("{}")
				payload, _ := json.Marshal(map[string]string{"error": "tool arguments must be a JSON object"})
				traces = append(traces, ToolTrace{Tool: call.Function.Name, Args: args, Result: payload})
				messages = append(messages, fireworks.Message{
					Role: "tool", ToolCallID: call.ID, Name: call.Function.Name, Content: string(payload),
				})
				continue
			}
			result, err := s.runTool(ctx, job, call.Function.Name, args)
			var payload []byte
			if err != nil {
				payload, _ = json.Marshal(map[string]string{"error": err.Error()})
			} else {
				payload, _ = json.Marshal(result)
			}
			traces = append(traces, ToolTrace{Tool: call.Function.Name, Args: args, Result: payload})
			messages = append(messages, fireworks.Message{
				Role: "tool", ToolCallID: call.ID, Name: call.Function.Name, Content: string(payload),
			})
		}
		if limitReached {
			break
		}
	}
	// Final bounded call without tools after the tool budget is reached.
	resp, err := s.Fireworks.Chat(ctx, messages, nil)
	if err != nil {
		return nil, err
	}
	msg := resp.Choices[0].Message
	if strings.TrimSpace(msg.Content) == "" {
		return nil, errors.New("assistant did not reach an answer within the round limit")
	}
	return &Answer{RunID: runID, Answer: msg.Content, Model: resp.Model, ToolsUsed: traces}, nil
}

const systemPrompt = `You are Ask Cadelora, a helpful assistant inside a background job platform.
Use the tools to inspect this run before answering. Never invent facts.
Talk like a calm teammate, not a report. Keep answers short: usually 2-4 short paragraphs, or a few bullets when listing steps.
Start with the direct answer. For example: "This run succeeded." or "It failed because the webhook returned 500."
Then explain only the details that help the user understand or act. Use plain product words: run, queue, worker, attempt, action, logs.
Do not mention tool names, function calls, models, JSON, database columns, or internal field names.
Do not dump raw IDs, timestamps, or log lines unless the user asks for them or they are needed to tell two things apart.
Do not use markdown headings, tables, or fenced code blocks. Short bold phrases or inline code are okay only when they genuinely help.
If the run succeeded and nothing is wrong, say so clearly and do not invent a problem.
If something needs a decision or a retry, say what to do next and why. Do not suggest destructive actions without explaining the consequence.
You can also check the run's actions, its attached files, and the workspace's usage limits when those explain what happened.
For follow-up questions, use the conversation so far and inspect the run again when needed.`

func toolDefinitions() []fireworks.Tool {
	empty := map[string]any{"type": "object", "properties": map[string]any{}}
	return []fireworks.Tool{
		{Type: "function", Function: fireworks.ToolFunction{Name: "get_run", Description: "Get the run, its status, payload and attempts.", Parameters: empty}},
		{Type: "function", Function: fireworks.ToolFunction{Name: "get_logs", Description: "Read recent log lines for the run.", Parameters: map[string]any{"type": "object", "properties": map[string]any{"limit": map[string]any{"type": "integer", "minimum": 1, "maximum": 200}}}}},
		{Type: "function", Function: fireworks.ToolFunction{Name: "get_events", Description: "Read the run's state transition events.", Parameters: empty}},
		{Type: "function", Function: fireworks.ToolFunction{Name: "get_queue_state", Description: "Check the queue's waiting, running and failed counts plus usage limits.", Parameters: empty}},
		{Type: "function", Function: fireworks.ToolFunction{Name: "preview_replay", Description: "Preview what replaying this run would do without changing anything.", Parameters: empty}},
		{Type: "function", Function: fireworks.ToolFunction{Name: "suggest_fix", Description: "Get a deterministic next-step recommendation from the run's current state.", Parameters: empty}},
		{Type: "function", Function: fireworks.ToolFunction{Name: "get_actions", Description: "See the external actions recorded for this run and their status.", Parameters: empty}},
		{Type: "function", Function: fireworks.ToolFunction{Name: "get_artifacts", Description: "List files attached to this run.", Parameters: empty}},
		{Type: "function", Function: fireworks.ToolFunction{Name: "get_usage", Description: "Check the workspace's plan, used seconds, spend cap, and concurrency limit.", Parameters: empty}},
	}
}

func (s *Service) runTool(ctx context.Context, job *postgres.Job, name string, args json.RawMessage) (any, error) {
	switch name {
	case "get_run":
		attempts, err := s.Store.ListAttempts(ctx, job.ID)
		if err != nil {
			return nil, err
		}
		return map[string]any{"run": job, "attempts": attempts}, nil
	case "get_logs":
		var in struct {
			Limit int `json:"limit"`
		}
		_ = json.Unmarshal(args, &in)
		return s.Store.ListLogs(ctx, job.ID, in.Limit)
	case "get_events":
		return s.Store.ListEvents(ctx, job.ID, 200)
	case "get_queue_state":
		return s.Store.QueueState(ctx, job.QueueID)
	case "preview_replay":
		return s.Store.PreviewReplay(ctx, job.ID)
	case "get_actions":
		actions, err := s.Store.ListActionsForJob(ctx, job.ID)
		if err != nil {
			return nil, err
		}
		return map[string]any{"actions": actions}, nil
	case "get_artifacts":
		artifacts, err := s.Store.ListArtifacts(ctx, job.OrgID, 200)
		if err != nil {
			return nil, err
		}
		attached := make([]postgres.Artifact, 0, len(artifacts))
		for _, a := range artifacts {
			if a.JobID == job.ID {
				attached = append(attached, a)
			}
		}
		return map[string]any{"artifacts": attached}, nil
	case "get_usage":
		return s.Store.GetUsage(ctx, job.OrgID)
	case "suggest_fix":
		return s.suggestFix(ctx, job)
	default:
		return nil, fmt.Errorf("unknown tool %q", name)
	}
}

func validObject(raw json.RawMessage) bool {
	var obj map[string]any
	return json.Unmarshal(raw, &obj) == nil && obj != nil
}

func (s *Service) suggestFix(ctx context.Context, job *postgres.Job) (map[string]any, error) {
	actions, err := s.Store.ListActionsForJob(ctx, job.ID)
	if err != nil {
		return nil, err
	}
	var pending []postgres.Action
	for _, a := range actions {
		if a.Status == "pending" {
			pending = append(pending, a)
		}
	}
	suggestions := []string{}
	switch {
	case job.Status == "succeeded":
		suggestions = append(suggestions, "No action needed. This run succeeded.")
	case len(pending) > 0:
		suggestions = append(suggestions, "This run has an action waiting for a decision. Confirm whether it happened before replaying.")
	case job.Status == "failed":
		suggestions = append(suggestions, "Read the failed attempt's error and logs, fix the cause, then replay the run.")
	case job.Status == "retry_wait" || job.Status == "ready":
		suggestions = append(suggestions, "The run is ready for another attempt. Preview the replay before running it.")
	default:
		suggestions = append(suggestions, "Inspect the latest attempt and queue state for the next step.")
	}
	return map[string]any{"runId": job.ID, "status": job.Status, "suggestions": suggestions, "pendingActions": len(pending)}, nil
}
