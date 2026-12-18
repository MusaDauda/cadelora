package mcp

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"strings"

	"github.com/MusaDauda/cadelora-/internal/billing"
	"github.com/MusaDauda/cadelora-/internal/store/postgres"
	"github.com/google/uuid"
)

type Tool struct {
	Name        string         `json:"name"`
	Description string         `json:"description"`
	InputSchema map[string]any `json:"inputSchema"`
	run         func(ctx context.Context, orgID string, args map[string]any) (any, error)
}

type Server struct {
	store *postgres.Store
	tools []Tool
	byKey map[string]Tool
}

func New(store *postgres.Store) *Server {
	s := &Server{store: store, byKey: map[string]Tool{}}
	s.register()
	return s
}

func (s *Server) register() {
	obj := func(props map[string]any, required ...string) map[string]any {
		schema := map[string]any{"type": "object", "properties": props, "additionalProperties": false}
		if len(required) > 0 {
			schema["required"] = required
		}
		return schema
	}
	s.add(Tool{Name: "list_runs", Description: "List recent runs in the workspace, newest first.",
		InputSchema: obj(map[string]any{
			"limit":  map[string]any{"type": "integer", "minimum": 1, "maximum": 100},
			"status": map[string]any{"type": "string"},
		}), run: s.listRuns})
	s.add(Tool{Name: "get_run", Description: "Get a run with its attempts, actions, events, and logs.",
		InputSchema: obj(map[string]any{
			"run_id": map[string]any{"type": "string", "description": "Run UUID"},
		}, "run_id"), run: s.getRun})
	s.add(Tool{Name: "list_queues", Description: "List queues with job counts and paused state.",
		InputSchema: obj(map[string]any{}), run: s.listQueues})
	s.add(Tool{Name: "list_actions", Description: "List external actions that need a check or were resolved.",
		InputSchema: obj(map[string]any{
			"status": map[string]any{"type": "string"},
		}), run: s.listActions})
	s.add(Tool{Name: "list_schedules", Description: "List recurring schedules and their next run time.",
		InputSchema: obj(map[string]any{}), run: s.listSchedules})
	s.add(Tool{Name: "list_batches", Description: "List batches with progress counts.",
		InputSchema: obj(map[string]any{}), run: s.listBatches})
	s.add(Tool{Name: "run_task", Description: "Admit a new run into a queue.",
		InputSchema: obj(map[string]any{
			"queue_id":        map[string]any{"type": "string", "description": "Queue UUID"},
			"task":            map[string]any{"type": "string"},
			"payload":         map[string]any{"type": "object"},
			"idempotency_key": map[string]any{"type": "string"},
		}, "queue_id", "task"), run: s.runTask})
}

func (s *Server) add(t Tool) {
	s.tools = append(s.tools, t)
	s.byKey[t.Name] = t
}

type rpcRequest struct {
	JSONRPC string          `json:"jsonrpc"`
	ID      json.RawMessage `json:"id,omitempty"`
	Method  string          `json:"method"`
	Params  json.RawMessage `json:"params,omitempty"`
}

type rpcResponse struct {
	JSONRPC string          `json:"jsonrpc"`
	ID      json.RawMessage `json:"id"`
	Result  any             `json:"result,omitempty"`
	Error   *rpcError       `json:"error,omitempty"`
}

type rpcError struct {
	Code    int    `json:"code"`
	Message string `json:"message"`
}

// Handle processes one JSON-RPC request. A nil response means the request was
// a notification and needs no body.
func (s *Server) Handle(ctx context.Context, orgID string, raw []byte) *rpcResponse {
	var req rpcRequest
	if err := json.Unmarshal(raw, &req); err != nil {
		return &rpcResponse{JSONRPC: "2.0", ID: json.RawMessage("null"), Error: &rpcError{Code: -32700, Message: "parse error"}}
	}
	if req.JSONRPC != "2.0" || req.Method == "" {
		return &rpcResponse{JSONRPC: "2.0", ID: req.ID, Error: &rpcError{Code: -32600, Message: "invalid request"}}
	}
	if len(req.ID) == 0 || strings.HasPrefix(req.Method, "notifications/") {
		return nil
	}
	resp := &rpcResponse{JSONRPC: "2.0", ID: req.ID}
	switch req.Method {
	case "initialize":
		version := "2025-06-18"
		var params struct {
			ProtocolVersion string `json:"protocolVersion"`
		}
		if len(req.Params) > 0 && json.Unmarshal(req.Params, &params) == nil && params.ProtocolVersion != "" {
			switch params.ProtocolVersion {
			case "2024-11-05", "2025-03-26", "2025-06-18", "2025-11-25", "2026-07-28":
				version = params.ProtocolVersion
			}
		}
		resp.Result = map[string]any{
			"protocolVersion": version,
			"capabilities":    map[string]any{"tools": map[string]any{"listChanged": false}},
			"serverInfo":      map[string]any{"name": "cadelora", "version": "0.1.0"},
		}
	case "ping":
		resp.Result = map[string]any{}
	case "tools/list":
		resp.Result = map[string]any{"tools": s.tools}
	case "tools/call":
		var params struct {
			Name      string         `json:"name"`
			Arguments map[string]any `json:"arguments"`
		}
		if err := json.Unmarshal(req.Params, &params); err != nil || params.Name == "" {
			resp.Error = &rpcError{Code: -32602, Message: "invalid params"}
			break
		}
		tool, ok := s.byKey[params.Name]
		if !ok {
			resp.Error = &rpcError{Code: -32602, Message: "unknown tool: " + params.Name}
			break
		}
		if params.Arguments == nil {
			params.Arguments = map[string]any{}
		}
		out, err := tool.run(ctx, orgID, params.Arguments)
		if err != nil {
			resp.Result = map[string]any{
				"content":           []map[string]any{{"type": "text", "text": err.Error()}},
				"isError":           true,
				"structuredContent": map[string]any{"error": err.Error()},
			}
			break
		}
		text, _ := json.Marshal(out)
		resp.Result = map[string]any{
			"content":           []map[string]any{{"type": "text", "text": string(text)}},
			"structuredContent": out,
		}
	default:
		resp.Error = &rpcError{Code: -32601, Message: "method not found"}
	}
	return resp
}

func (s *Server) listRuns(ctx context.Context, orgID string, args map[string]any) (any, error) {
	limit := intArg(args, "limit", 50)
	if limit < 1 || limit > 100 {
		return nil, errors.New("limit must be between 1 and 100")
	}
	status, _ := args["status"].(string)
	fetch := limit
	if status != "" {
		fetch = 200
	}
	jobs, err := s.store.ListJobs(ctx, orgID, fetch)
	if err != nil {
		return nil, errors.New("could not list runs")
	}
	if status != "" {
		filtered := make([]postgres.Job, 0, len(jobs))
		for _, j := range jobs {
			if j.Status == status {
				filtered = append(filtered, j)
				if len(filtered) == limit {
					break
				}
			}
		}
		jobs = filtered
	}
	return map[string]any{"runs": jobs}, nil
}

func (s *Server) getRun(ctx context.Context, orgID string, args map[string]any) (any, error) {
	id, _ := args["run_id"].(string)
	if _, err := uuid.Parse(id); err != nil {
		return nil, errors.New("run_id must be a UUID")
	}
	job, err := s.store.GetJobForOrg(ctx, id, orgID)
	if err != nil {
		return nil, errors.New("could not load run")
	}
	if job == nil {
		return nil, errors.New("run not found")
	}
	attempts, err := s.store.ListAttempts(ctx, id)
	if err != nil {
		return nil, errors.New("could not load attempts")
	}
	actions, err := s.store.ListActionsForJob(ctx, id)
	if err != nil {
		return nil, errors.New("could not load actions")
	}
	events, err := s.store.ListEvents(ctx, id, 100)
	if err != nil {
		return nil, errors.New("could not load events")
	}
	logs, err := s.store.ListLogs(ctx, id, 100)
	if err != nil {
		return nil, errors.New("could not load logs")
	}
	return map[string]any{"run": job, "attempts": attempts, "actions": actions, "events": events, "logs": logs}, nil
}

func (s *Server) listQueues(ctx context.Context, orgID string, _ map[string]any) (any, error) {
	queues, err := s.store.ListQueues(ctx, orgID)
	if err != nil {
		return nil, errors.New("could not list queues")
	}
	return map[string]any{"queues": queues}, nil
}

func (s *Server) listActions(ctx context.Context, orgID string, args map[string]any) (any, error) {
	actions, err := s.store.ListActions(ctx, orgID)
	if err != nil {
		return nil, errors.New("could not list actions")
	}
	if status, _ := args["status"].(string); status != "" {
		filtered := actions[:0]
		for _, a := range actions {
			if a.Status == status {
				filtered = append(filtered, a)
			}
		}
		actions = filtered
	}
	return map[string]any{"actions": actions}, nil
}

func (s *Server) listSchedules(ctx context.Context, orgID string, _ map[string]any) (any, error) {
	schedules, err := s.store.ListSchedules(ctx, orgID)
	if err != nil {
		return nil, errors.New("could not list schedules")
	}
	return map[string]any{"schedules": schedules}, nil
}

func (s *Server) listBatches(ctx context.Context, orgID string, _ map[string]any) (any, error) {
	batches, err := s.store.ListBatches(ctx, orgID)
	if err != nil {
		return nil, errors.New("could not list batches")
	}
	return map[string]any{"batches": batches}, nil
}

func (s *Server) runTask(ctx context.Context, orgID string, args map[string]any) (any, error) {
	queueID, _ := args["queue_id"].(string)
	task, _ := args["task"].(string)
	if _, err := uuid.Parse(queueID); err != nil {
		return nil, errors.New("queue_id must be a UUID")
	}
	task = strings.TrimSpace(task)
	if task == "" {
		return nil, errors.New("task is required")
	}
	var payload []byte
	if p, ok := args["payload"]; ok && p != nil {
		if _, ok := p.(map[string]any); !ok {
			return nil, errors.New("payload must be an object")
		}
		b, err := json.Marshal(p)
		if err != nil {
			return nil, errors.New("payload must be an object")
		}
		payload = b
	}
	idem, _ := args["idempotency_key"].(string)
	job, err := s.store.AdmitJob(ctx, orgID, queueID, task, payload, idem)
	if err != nil {
		switch {
		case errors.Is(err, billing.ErrLimitReached):
			return nil, errors.New("monthly usage or spend limit reached")
		case errors.Is(err, billing.ErrBlocked):
			return nil, errors.New("workspace cannot run work while billing is on hold")
		case errors.Is(err, billing.ErrNoEntitlement):
			return nil, errors.New("workspace has no active plan")
		case errors.Is(err, postgres.ErrNotFound):
			return nil, errors.New("queue not found")
		default:
			return nil, fmt.Errorf("could not admit run")
		}
	}
	return map[string]any{"run": job}, nil
}

func intArg(args map[string]any, key string, fallback int) int {
	v, ok := args[key]
	if !ok {
		return fallback
	}
	f, ok := v.(float64)
	if !ok || f != float64(int(f)) {
		return 0
	}
	return int(f)
}
