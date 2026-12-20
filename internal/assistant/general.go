package assistant

import (
	"context"
	"encoding/json"
	"errors"
	"strings"
	"time"

	"github.com/MusaDauda/cadelora/internal/fireworks"
	"github.com/MusaDauda/cadelora/internal/mcp"
)

type Toolbox interface {
	Specs(c mcp.Caller, allow map[string]bool) []mcp.ToolSpec
	Call(ctx context.Context, c mcp.Caller, name string, args map[string]any) (any, error)
}

type GeneralService struct {
	Tools     Toolbox
	Fireworks *fireworks.Client
	MaxRounds int
	MaxTools  int
}

type PendingConfirmation struct {
	Tool      string         `json:"tool"`
	Arguments map[string]any `json:"arguments"`
}

type GeneralAnswer struct {
	Answer              string               `json:"answer"`
	Model               string               `json:"model"`
	ToolsUsed           []ToolTrace          `json:"toolsUsed"`
	PendingConfirmation *PendingConfirmation `json:"pendingConfirmation,omitempty"`
	Files               []OutputFile         `json:"files,omitempty"`
	ConversationID      string               `json:"conversationId,omitempty"`
	ConversationTitle   string               `json:"conversationTitle,omitempty"`
}

var destructiveTools = map[string]bool{
	"cancel_run": true, "replay_run": true, "resolve_action": true,
	"delete_queue": true, "delete_schedule": true, "delete_task": true,
	"delete_sandbox": true, "delete_sandbox_file": true, "delete_notification_endpoint": true,
	"cancel_batch": true, "stop_worker": true, "drain_worker": true,
}

func sanitizeJSON(payload []byte) []byte {
	var v any
	if err := json.Unmarshal(payload, &v); err != nil {
		return payload
	}
	clean := redactValue(v)
	if b, err := json.Marshal(clean); err == nil {
		return b
	}
	return payload
}

func redactValue(v any) any {
	switch x := v.(type) {
	case map[string]any:
		out := make(map[string]any, len(x))
		for k, val := range x {
			lk := strings.ToLower(k)
			if lk == "headers" || lk == "authorization" || lk == "token" || lk == "secret" || lk == "password" || lk == "secretciphertext" || lk == "target" || lk == "cookie" || lk == "apikey" || lk == "api_key" {
				out[k] = "[redacted]"
				continue
			}
			out[k] = redactValue(val)
		}
		return out
	case []any:
		for i := range x {
			x[i] = redactValue(x[i])
		}
		return x
	default:
		return v
	}
}

func NewGeneral(tools Toolbox, client *fireworks.Client) *GeneralService {
	return &GeneralService{Tools: tools, Fireworks: client, MaxRounds: 6, MaxTools: 20}
}

var generalToolAllow = map[string]bool{
	"list_runs": true, "get_run": true, "run_task": true, "cancel_run": true, "replay_run": true,
	"list_tasks": true, "list_queues": true, "get_queue": true, "create_queue": true, "update_queue": true, "pause_queue": true, "resume_queue": true, "delete_queue": true,
	"list_workers": true, "drain_worker": true, "resume_worker": true, "stop_worker": true,
	"list_schedules": true, "create_schedule": true, "update_schedule": true, "delete_schedule": true, "pause_schedule": true, "resume_schedule": true, "run_schedule_now": true, "preview_schedule": true,
	"list_batches": true, "get_batch": true, "create_batch": true, "cancel_batch": true,
	"list_actions": true, "resolve_action": true,
	"get_usage": true, "list_artifacts": true,
	"list_sandboxes": true, "get_sandbox": true, "create_sandbox": true, "pause_sandbox": true, "resume_sandbox": true, "stop_sandbox": true, "delete_sandbox": true, "run_in_sandbox": true,
	"list_sandbox_files": true, "upload_sandbox_file": true, "download_sandbox_file": true, "delete_sandbox_file": true, "list_sandbox_ports": true, "expose_sandbox_port": true, "unexpose_sandbox_port": true,
	"list_notification_endpoints": true, "create_notification_endpoint": true, "update_notification_endpoint": true, "delete_notification_endpoint": true, "test_notification_endpoint": true, "retry_notification_delivery": true, "list_notification_deliveries": true,
	"create_task": true, "delete_task": true,
}

const generalSystemPrompt = `You are Cadelora Assistant, the general assistant inside the Cadelora dashboard.
You can inspect the workspace and take actions with tools: run tasks, create schedules and batches, manage queues and workers, inspect runs and actions, manage sandboxes, check usage, and create, update, test and delete notification endpoints for failures and pending actions.

Use tools to look up real IDs before acting. Never invent an ID. If the user asks for something that needs a choice, pick the sensible default and say what you chose.
You can read attached text files and generate downloadable output files with create_file; files downloaded from a sandbox are attached automatically. Use create_file when the user asks for a report, export or other file.
For creating or running work (runs, schedules, batches, queues, sandboxes, commands inside sandboxes), do it directly.
For destructive or hard-to-undo actions (cancel a run or batch, replay a run, resolve an action, delete a queue/task/sandbox/file/notification endpoint, stop or drain a worker), the server will return a confirmation-required result. Ask the user to confirm in the chat and do not say the action is done until a later tool result confirms it.
After acting, report what you did and the key result in plain English. Keep answers scannable: short paragraphs, bullets, and Markdown tables when listing several runs, queues, files or other items. Use inline code for task names, IDs and commands, and fenced code blocks for JSON or commands when helpful. Use Markdown images only when you have a real public image URL.
Do not mention tool names, function calls, JSON, database columns, or internal field names. Do not dump raw IDs unless they are needed to tell two things apart.
If a tool fails, explain the failure plainly and suggest the next step. Never claim something happened unless a tool confirmed it.`

func (s *GeneralService) Chat(ctx context.Context, caller mcp.Caller, message string, history ...ChatMessage) (*GeneralAnswer, error) {
	return s.ChatWithFiles(ctx, caller, message, history, nil)
}

func (s *GeneralService) ChatWithFiles(ctx context.Context, caller mcp.Caller, message string, history []ChatMessage, attachments []Attachment) (*GeneralAnswer, error) {
	ctx, cancel := context.WithTimeout(ctx, 75*time.Second)
	defer cancel()
	message = strings.TrimSpace(message)
	if message == "" {
		return nil, errors.New("message is required")
	}
	if len([]rune(message)) > 4000 {
		return nil, errors.New("message must be 4000 characters or fewer")
	}
	attachmentText, err := prepareAttachments(ctx, s.Fireworks, attachments)
	if err != nil {
		return nil, err
	}
	messages := []fireworks.Message{{Role: "system", Content: generalSystemPrompt}}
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
		if runes := []rune(content); len(runes) > 4000 {
			content = string(runes[:4000])
		}
		messages = append(messages, fireworks.Message{Role: h.Role, Content: content})
	}
	userContent := message
	if attachmentText != "" {
		userContent += attachmentText
	}
	messages = append(messages, fireworks.Message{Role: "user", Content: userContent})

	specs := s.Tools.Specs(caller, generalToolAllow)
	specs = append(specs, createFileToolSpec())
	tools := make([]fireworks.Tool, 0, len(specs))
	for _, spec := range specs {
		tools = append(tools, fireworks.Tool{
			Type: "function",
			Function: fireworks.ToolFunction{
				Name: spec.Name, Description: spec.Description, Parameters: spec.Parameters,
			},
		})
	}
	traces := []ToolTrace{}
	files := []OutputFile{}
	var pending *PendingConfirmation
	toolCalls := 0
	for round := 0; round < s.MaxRounds; round++ {
		resp, err := s.Fireworks.Chat(ctx, messages, tools)
		if err != nil {
			return nil, err
		}
		msg := resp.Choices[0].Message
		if len(msg.ToolCalls) == 0 {
			if strings.TrimSpace(msg.Content) == "" {
				return nil, errors.New("assistant returned an empty answer")
			}
			return &GeneralAnswer{Answer: msg.Content, Model: resp.Model, ToolsUsed: traces, PendingConfirmation: pending, Files: files}, nil
		}
		messages = append(messages, fireworks.Message{Role: "assistant", Content: msg.Content, ToolCalls: msg.ToolCalls})
		limitReached := false
		for idx, call := range msg.ToolCalls {
			if toolCalls >= s.MaxTools {
				limitReached = true
				payload, _ := json.Marshal(map[string]string{"error": "tool budget reached for this request"})
				for _, remaining := range msg.ToolCalls[idx:] {
					messages = append(messages, fireworks.Message{
						Role: "tool", ToolCallID: remaining.ID, Name: remaining.Function.Name, Content: string(payload),
					})
				}
				break
			}
			toolCalls++
			if call.Function.Name != "create_file" && !generalToolAllow[call.Function.Name] {
				payload, _ := json.Marshal(map[string]string{"error": "tool is not available"})
				traces = append(traces, ToolTrace{Tool: call.Function.Name, Args: json.RawMessage("{}"), Result: payload})
				messages = append(messages, fireworks.Message{Role: "tool", ToolCallID: call.ID, Name: call.Function.Name, Content: string(payload)})
				continue
			}
			var args map[string]any
			if raw := strings.TrimSpace(call.Function.Arguments); raw != "" {
				if err := json.Unmarshal([]byte(raw), &args); err != nil || args == nil {
					args = nil
				}
			}
			if args == nil {
				payload, _ := json.Marshal(map[string]string{"error": "tool arguments must be a JSON object"})
				traces = append(traces, ToolTrace{Tool: call.Function.Name, Args: json.RawMessage("{}"), Result: payload})
				messages = append(messages, fireworks.Message{
					Role: "tool", ToolCallID: call.ID, Name: call.Function.Name, Content: string(payload),
				})
				continue
			}
			if destructiveTools[call.Function.Name] {
				pending = &PendingConfirmation{Tool: call.Function.Name, Arguments: args}
				payload, _ := json.Marshal(map[string]any{
					"error": "confirmation required", "requiresConfirmation": true,
					"message": "Do not say this is done. Ask the user to confirm this action in the chat.",
				})
				argsRaw, _ := json.Marshal(args)
				traces = append(traces, ToolTrace{Tool: call.Function.Name, Args: sanitizeJSON(argsRaw), Result: payload})
				messages = append(messages, fireworks.Message{Role: "tool", ToolCallID: call.ID, Name: call.Function.Name, Content: string(payload)})
				continue
			}
			if call.Function.Name == "create_file" {
				file, err := createFileFromArgs(args)
				var payload []byte
				if err != nil {
					payload, _ = json.Marshal(map[string]string{"error": err.Error()})
				} else {
					files = addOutputFile(files, file)
					payload, _ = json.Marshal(map[string]any{"ok": true, "file": map[string]any{"name": file.Name, "mediaType": file.MediaType, "size": file.Size}})
				}
				argsRaw, _ := json.Marshal(map[string]any{"name": args["name"], "media_type": args["media_type"]})
				traces = append(traces, ToolTrace{Tool: call.Function.Name, Args: argsRaw, Result: payload})
				messages = append(messages, fireworks.Message{Role: "tool", ToolCallID: call.ID, Name: call.Function.Name, Content: string(payload)})
				continue
			}
			argsRaw, _ := json.Marshal(args)
			result, err := s.Tools.Call(ctx, caller, call.Function.Name, args)
			var payload []byte
			if err != nil {
				payload, _ = json.Marshal(map[string]string{"error": err.Error()})
				payload = sanitizeJSON(payload)
			} else {
				if file, ok, cleaned := extractSandboxOutputFile(call.Function.Name, result); ok {
					files = addOutputFile(files, file)
					result = cleaned
				}
				payload, _ = json.Marshal(result)
				payload = sanitizeJSON(payload)
			}
			traces = append(traces, ToolTrace{Tool: call.Function.Name, Args: sanitizeJSON(argsRaw), Result: payload})
			messages = append(messages, fireworks.Message{
				Role: "tool", ToolCallID: call.ID, Name: call.Function.Name, Content: string(payload),
			})
		}
		if limitReached {
			break
		}
	}
	resp, err := s.Fireworks.Chat(ctx, messages, nil)
	if err != nil {
		return nil, err
	}
	msg := resp.Choices[0].Message
	if strings.TrimSpace(msg.Content) == "" {
		return nil, errors.New("assistant did not reach an answer within the round limit")
	}
	return &GeneralAnswer{Answer: msg.Content, Model: resp.Model, ToolsUsed: traces, PendingConfirmation: pending, Files: files}, nil
}

// Confirm executes a destructive tool the user explicitly confirmed in the UI.
func (s *GeneralService) Confirm(ctx context.Context, caller mcp.Caller, message string, history []ChatMessage, tool string, args map[string]any) (*GeneralAnswer, error) {
	ctx, cancel := context.WithTimeout(ctx, 75*time.Second)
	defer cancel()
	if !generalToolAllow[tool] || !destructiveTools[tool] {
		return nil, errors.New("this action cannot be confirmed")
	}
	result, err := s.Tools.Call(ctx, caller, tool, args)
	if err != nil {
		return nil, err
	}
	argsRaw, _ := json.Marshal(args)
	resultRaw, _ := json.Marshal(result)
	resultRaw = sanitizeJSON(resultRaw)
	messages := []fireworks.Message{{Role: "system", Content: generalSystemPrompt}}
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
		if runes := []rune(content); len(runes) > 4000 {
			content = string(runes[:4000])
		}
		messages = append(messages, fireworks.Message{Role: h.Role, Content: content})
	}
	messages = append(messages, fireworks.Message{
		Role: "user", Content: "The user confirmed the action. Result: " + string(resultRaw) + ".\nReport what was done in one or two short plain-English sentences.",
	})
	resp, err := s.Fireworks.Chat(ctx, messages, nil)
	if err != nil {
		return nil, err
	}
	answer := strings.TrimSpace(resp.Choices[0].Message.Content)
	if answer == "" {
		answer = "Done."
	}
	return &GeneralAnswer{
		Answer: answer, Model: resp.Model,
		ToolsUsed: []ToolTrace{{Tool: tool, Args: sanitizeJSON(argsRaw), Result: resultRaw}},
	}, nil
}
