package mcp

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"strings"
	"time"

	"encoding/base64"
	"github.com/MusaDauda/cadelora/internal/billing"
	"github.com/MusaDauda/cadelora/internal/notify"
	"github.com/MusaDauda/cadelora/internal/rbac"
	"github.com/MusaDauda/cadelora/internal/sandbox"
	"github.com/MusaDauda/cadelora/internal/scheduling"
	"github.com/MusaDauda/cadelora/internal/store/postgres"
	"github.com/MusaDauda/cadelora/internal/taskdef"
	"github.com/google/uuid"
)

const (
	ScopeRead     = rbac.ScopeRead
	ScopeWrite    = rbac.ScopeWrite
	ScopeOperator = rbac.ScopeOperator
	ScopeAdmin    = rbac.ScopeAdmin
)

var AllScopes = rbac.AllScopes

// Caller describes who is invoking the MCP endpoint.
type Caller struct {
	OrgID     string
	Role      string
	ActorType string // "user" or "api_key"
	ActorID   string
	Scoped    bool
	Scopes    []string
}

func (c Caller) hasScope(scope string) bool {
	for _, s := range c.Scopes {
		if s == scope {
			return true
		}
	}
	return false
}

// AllowedScopes returns every scope a workspace role may grant to an OAuth client.
func AllowedScopes(role string) []string { return rbac.AllowedScopes(role) }

// ClampScopes intersects requested scopes with what the role may grant.
func ClampScopes(role string, requested []string) []string {
	return rbac.ClampScopes(role, requested)
}

func (c Caller) canOperate() bool { return rbac.CanOperate(c.Role) }

func (c Caller) isOperator() bool { return rbac.IsOperator(c.Role) }

func (c Caller) isAdmin() bool { return rbac.IsAdmin(c.Role) }

func (c Caller) isAPIKey() bool {
	return c.ActorType == "api_key"
}

type Tool struct {
	Name        string         `json:"name"`
	Description string         `json:"description"`
	InputSchema map[string]any `json:"inputSchema"`
	perm        func(Caller) error
	scope       string
	run         func(ctx context.Context, c Caller, args map[string]any) (any, error)
}

func (t Tool) visibleTo(c Caller) bool {
	if t.perm != nil && t.perm(c) != nil {
		return false
	}
	if c.Scoped && !c.hasScope(t.scope) {
		return false
	}
	return true
}

type Server struct {
	store         *postgres.Store
	sandboxes     *sandbox.Service
	encryptionKey []byte
	tools         []Tool
	byKey         map[string]Tool
}

// SetEncryptionKey enables encrypted webhook signing secrets for notification tools.
func (s *Server) SetEncryptionKey(key []byte) {
	s.encryptionKey = append([]byte(nil), key...)
}

func New(store *postgres.Store) *Server {
	return NewWithSandboxes(store, sandbox.NewService(store, nil, ""))
}

func NewWithSandboxes(store *postgres.Store, svc *sandbox.Service) *Server {
	s := &Server{store: store, sandboxes: svc, byKey: map[string]Tool{}}
	s.register()
	return s
}

func operatePerm(c Caller) error {
	if !c.canOperate() {
		return errors.New("your role cannot use this tool")
	}
	return nil
}

func operatorPerm(c Caller) error {
	if c.isAPIKey() || !c.isOperator() {
		return errors.New("only operators and admins can use this tool")
	}
	return nil
}

func sessionPerm(message string) func(Caller) error {
	return func(c Caller) error {
		if c.isAPIKey() {
			return errors.New(message)
		}
		return nil
	}
}

func adminPerm(c Caller) error {
	if c.isAPIKey() || !c.isAdmin() {
		return errors.New("only workspace owners and admins can use this tool")
	}
	return nil
}

func (s *Server) register() {
	obj := func(props map[string]any, required ...string) map[string]any {
		schema := map[string]any{"type": "object", "properties": props, "additionalProperties": false}
		if len(required) > 0 {
			schema["required"] = required
		}
		return schema
	}
	uuidProp := func(desc string) map[string]any {
		return map[string]any{"type": "string", "format": "uuid", "description": desc}
	}

	s.add(Tool{Name: "list_runs", Description: "List recent runs in the workspace, newest first.",
		InputSchema: obj(map[string]any{
			"limit":  map[string]any{"type": "integer", "minimum": 1, "maximum": 100},
			"status": map[string]any{"type": "string"},
		}), run: s.listRuns})
	s.add(Tool{Name: "get_run", Description: "Get a run with its attempts, actions, events, and logs.",
		InputSchema: obj(map[string]any{
			"run_id": uuidProp("Run UUID"),
		}, "run_id"), run: s.getRun})
	s.add(Tool{Name: "list_queues", Description: "List queues with job counts and paused state.",
		InputSchema: obj(map[string]any{}), run: s.listQueues})
	s.add(Tool{Name: "get_queue", Description: "Get one queue's job counts, paused state, and usage limits.",
		InputSchema: obj(map[string]any{
			"queue_id": uuidProp("Queue UUID"),
		}, "queue_id"), perm: sessionPerm("API keys cannot read queue usage data"), run: s.getQueue})
	s.add(Tool{Name: "list_workers", Description: "List workers with online state and attempt history.",
		InputSchema: obj(map[string]any{}), run: s.listWorkers})
	s.add(Tool{Name: "drain_worker", Description: "Stop a worker from claiming new runs while letting its current run finish.",
		InputSchema: obj(map[string]any{
			"worker_id": map[string]any{"type": "string", "description": "Worker ID"},
		}, "worker_id"), perm: operatorPerm, scope: ScopeOperator, run: func(ctx context.Context, c Caller, args map[string]any) (any, error) {
			return s.setWorkerStatus(ctx, c, args, "draining")
		}})
	s.add(Tool{Name: "resume_worker", Description: "Let a draining, stopped, or offline worker claim runs again.",
		InputSchema: obj(map[string]any{
			"worker_id": map[string]any{"type": "string", "description": "Worker ID"},
		}, "worker_id"), perm: operatorPerm, scope: ScopeOperator, run: func(ctx context.Context, c Caller, args map[string]any) (any, error) {
			return s.setWorkerStatus(ctx, c, args, "active")
		}})
	s.add(Tool{Name: "stop_worker", Description: "Tell a worker to finish its current run and exit.",
		InputSchema: obj(map[string]any{
			"worker_id": map[string]any{"type": "string", "description": "Worker ID"},
		}, "worker_id"), perm: operatorPerm, scope: ScopeOperator, run: func(ctx context.Context, c Caller, args map[string]any) (any, error) {
			return s.setWorkerStatus(ctx, c, args, "stopped")
		}})
	s.add(Tool{Name: "list_actions", Description: "List external actions that need a check or were resolved.",
		InputSchema: obj(map[string]any{
			"status": map[string]any{"type": "string"},
		}), run: s.listActions})
	s.add(Tool{Name: "list_schedules", Description: "List recurring schedules and their next run time.",
		InputSchema: obj(map[string]any{}), run: s.listSchedules})
	s.add(Tool{Name: "list_batches", Description: "List batches with progress counts.",
		InputSchema: obj(map[string]any{}), run: s.listBatches})
	s.add(Tool{Name: "get_batch", Description: "Get one batch with its progress counts.",
		InputSchema: obj(map[string]any{
			"batch_id": uuidProp("Batch UUID"),
		}, "batch_id"), run: s.getBatch})
	s.add(Tool{Name: "list_artifacts", Description: "List uploaded files, optionally only those attached to one run.",
		InputSchema: obj(map[string]any{
			"run_id": uuidProp("Optional run UUID filter"),
		}), run: s.listArtifacts})
	s.add(Tool{Name: "get_usage", Description: "Get the workspace's plan, included allowance, used seconds, spend cap, and concurrency limit.",
		InputSchema: obj(map[string]any{}), perm: sessionPerm("API keys cannot read usage data"), run: s.getUsage})

	s.add(Tool{Name: "run_task", Description: "Admit a new run into a queue.",
		InputSchema: obj(map[string]any{
			"queue_id":        uuidProp("Queue UUID"),
			"task":            map[string]any{"type": "string"},
			"payload":         map[string]any{"type": []string{"object", "string"}, "description": "JSON object, or a plain text prompt for ai.generate"},
			"idempotency_key": map[string]any{"type": "string"},
		}, "queue_id", "task"), perm: operatePerm, scope: ScopeWrite, run: s.runTask})
	s.add(Tool{Name: "create_batch", Description: "Admit many runs of the same task at once.",
		InputSchema: obj(map[string]any{
			"queue_id": uuidProp("Queue UUID"),
			"name":     map[string]any{"type": "string"},
			"task":     map[string]any{"type": "string"},
			"payloads": map[string]any{"type": "array", "minItems": 1, "maxItems": 1000, "items": map[string]any{"type": []string{"object", "string"}}},
		}, "queue_id", "name", "task", "payloads"), perm: operatePerm, scope: ScopeWrite, run: s.createBatch})
	s.add(Tool{Name: "create_schedule", Description: "Create a recurring schedule that admits runs on a cron expression.",
		InputSchema: obj(map[string]any{
			"queue_id": uuidProp("Queue UUID"),
			"name":     map[string]any{"type": "string"},
			"task":     map[string]any{"type": "string"},
			"cron":     map[string]any{"type": "string", "description": "Five-field cron expression"},
			"timezone": map[string]any{"type": "string", "description": "IANA timezone, default UTC"},
			"payload":  map[string]any{"type": []string{"object", "string"}, "description": "JSON object, or a plain text prompt for ai.generate"},
		}, "queue_id", "name", "task", "cron"), perm: operatePerm, scope: ScopeWrite, run: s.createSchedule})
	s.add(Tool{Name: "pause_queue", Description: "Stop a queue from leasing new work. In-flight runs continue.",
		InputSchema: obj(map[string]any{
			"queue_id": uuidProp("Queue UUID"),
		}, "queue_id"), perm: operatorPerm, scope: ScopeOperator, run: func(ctx context.Context, c Caller, args map[string]any) (any, error) {
			return s.setQueuePaused(ctx, c, args, true)
		}})
	s.add(Tool{Name: "resume_queue", Description: "Let a paused queue lease new work again.",
		InputSchema: obj(map[string]any{
			"queue_id": uuidProp("Queue UUID"),
		}, "queue_id"), perm: operatorPerm, scope: ScopeOperator, run: func(ctx context.Context, c Caller, args map[string]any) (any, error) {
			return s.setQueuePaused(ctx, c, args, false)
		}})
	s.add(Tool{Name: "pause_schedule", Description: "Disable a recurring schedule.",
		InputSchema: obj(map[string]any{
			"schedule_id": uuidProp("Schedule UUID"),
		}, "schedule_id"), perm: operatePerm, scope: ScopeWrite, run: func(ctx context.Context, c Caller, args map[string]any) (any, error) {
			return s.setScheduleEnabled(ctx, c, args, false)
		}})
	s.add(Tool{Name: "resume_schedule", Description: "Re-enable a paused recurring schedule.",
		InputSchema: obj(map[string]any{
			"schedule_id": uuidProp("Schedule UUID"),
		}, "schedule_id"), perm: operatePerm, scope: ScopeWrite, run: func(ctx context.Context, c Caller, args map[string]any) (any, error) {
			return s.setScheduleEnabled(ctx, c, args, true)
		}})
	s.add(Tool{Name: "cancel_batch", Description: "Cancel a batch. Runs that have not started are cancelled.",
		InputSchema: obj(map[string]any{
			"batch_id": uuidProp("Batch UUID"),
		}, "batch_id"), perm: operatePerm, scope: ScopeWrite, run: s.cancelBatch})

	s.add(Tool{Name: "cancel_run", Description: "Cancel a waiting or running run. Runs with pending actions must be resolved first.",
		InputSchema: obj(map[string]any{
			"run_id": uuidProp("Run UUID"),
			"reason": map[string]any{"type": "string"},
		}, "run_id"), perm: operatePerm, scope: ScopeWrite, run: s.cancelRun})
	s.add(Tool{Name: "wait_for_run", Description: "Wait up to 25 seconds for a run to reach a finished state, then return it.",
		InputSchema: obj(map[string]any{
			"run_id":          uuidProp("Run UUID"),
			"timeout_seconds": map[string]any{"type": "integer", "minimum": 1, "maximum": 25, "description": "Default 20"},
		}, "run_id"), run: s.waitForRun})
	s.add(Tool{Name: "preview_schedule", Description: "Validate a cron expression and timezone and return the next five run times.",
		InputSchema: obj(map[string]any{
			"cron":     map[string]any{"type": "string", "description": "Five-field cron expression"},
			"timezone": map[string]any{"type": "string", "description": "IANA timezone, default UTC"},
		}, "cron"), run: s.previewSchedule})
	s.add(Tool{Name: "replay_run", Description: "Requeue a failed or dead-lettered run for another attempt. Requires a reason.",
		InputSchema: obj(map[string]any{
			"run_id": uuidProp("Run UUID"),
			"reason": map[string]any{"type": "string", "minLength": 4},
		}, "run_id", "reason"), perm: operatorPerm, scope: ScopeOperator, run: s.replayRun})
	s.add(Tool{Name: "resolve_action", Description: "Resolve a pending external action as applied or absent. Requires a reason.",
		InputSchema: obj(map[string]any{
			"action_id": uuidProp("Action UUID"),
			"resolution": map[string]any{"type": "string", "enum": []string{"applied", "absent"},
				"description": "applied means the side effect happened; absent means it did not"},
			"reason": map[string]any{"type": "string", "minLength": 4},
		}, "action_id", "resolution", "reason"), perm: operatorPerm, scope: ScopeOperator, run: s.resolveAction})
	s.add(Tool{Name: "create_share_link", Description: "Create a read-only share link for a run's public status page. The token is shown only in this response.",
		InputSchema: obj(map[string]any{
			"run_id":           uuidProp("Run UUID"),
			"expires_in_hours": map[string]any{"type": "integer", "minimum": 1, "maximum": 720, "description": "Default 24"},
		}, "run_id"), perm: operatorPerm, scope: ScopeOperator, run: s.createShareLink})
	s.add(Tool{Name: "list_share_links", Description: "List share links for a run with expiry and revocation state.",
		InputSchema: obj(map[string]any{
			"run_id": uuidProp("Run UUID"),
		}, "run_id"), perm: operatorPerm, scope: ScopeOperator, run: s.listShareLinks})

	s.add(Tool{Name: "list_sandboxes", Description: "List sandboxes in the workspace with status and hourly cost estimate.",
		InputSchema: obj(map[string]any{}), run: s.listSandboxes})
	s.add(Tool{Name: "get_sandbox", Description: "Get one sandbox and refresh its status from the provider.",
		InputSchema: obj(map[string]any{
			"sandbox_id": uuidProp("Sandbox UUID"),
		}, "sandbox_id"), run: s.getSandbox})
	s.add(Tool{Name: "create_sandbox", Description: "Create an isolated Linux sandbox VM. Defaults to node:24-bookworm, 1 vCPU and 1024 MiB. At most 3 active sandboxes per workspace.",
		InputSchema: obj(map[string]any{
			"name":         map[string]any{"type": "string", "description": "Lowercase letters, numbers, hyphens; 1-40 chars"},
			"base_image":   map[string]any{"type": "string", "description": "Public OCI image reference"},
			"vcpu_count":   map[string]any{"type": "integer", "minimum": 1, "maximum": 4},
			"mem_size_mib": map[string]any{"type": "integer", "minimum": 256, "maximum": 8192},
		}, "name"), perm: operatePerm, scope: ScopeWrite, run: s.createSandbox})
	s.add(Tool{Name: "pause_sandbox", Description: "Pause a sandbox, keeping memory and processes for resume.",
		InputSchema: obj(map[string]any{
			"sandbox_id": uuidProp("Sandbox UUID"),
		}, "sandbox_id"), perm: operatePerm, scope: ScopeWrite, run: func(ctx context.Context, c Caller, args map[string]any) (any, error) {
			return s.sandboxAction(ctx, c, args, "pause")
		}})
	s.add(Tool{Name: "resume_sandbox", Description: "Resume a paused sandbox from its saved memory state.",
		InputSchema: obj(map[string]any{
			"sandbox_id": uuidProp("Sandbox UUID"),
		}, "sandbox_id"), perm: operatePerm, scope: ScopeWrite, run: func(ctx context.Context, c Caller, args map[string]any) (any, error) {
			return s.sandboxAction(ctx, c, args, "resume")
		}})
	s.add(Tool{Name: "stop_sandbox", Description: "Stop a sandbox. Its files stay on disk and it cold-boots on resume.",
		InputSchema: obj(map[string]any{
			"sandbox_id": uuidProp("Sandbox UUID"),
		}, "sandbox_id"), perm: operatePerm, scope: ScopeWrite, run: func(ctx context.Context, c Caller, args map[string]any) (any, error) {
			return s.sandboxAction(ctx, c, args, "stop")
		}})
	s.add(Tool{Name: "delete_sandbox", Description: "Permanently delete a sandbox and its disk. Requires an operator.",
		InputSchema: obj(map[string]any{
			"sandbox_id": uuidProp("Sandbox UUID"),
		}, "sandbox_id"), perm: operatorPerm, scope: ScopeOperator, run: s.deleteSandbox})
	s.add(Tool{Name: "get_sandbox_usage", Description: "Get a sandbox's billed vCPU-hours, memory GiB-hours and provider cost.",
		InputSchema: obj(map[string]any{
			"sandbox_id": uuidProp("Sandbox UUID"),
		}, "sandbox_id"), run: s.getSandboxUsage})
	s.add(Tool{Name: "list_sandbox_files", Description: "List files in a running sandbox directory (default /workspace).",
		InputSchema: obj(map[string]any{
			"sandbox_id": uuidProp("Sandbox UUID"),
			"path":       map[string]any{"type": "string", "description": "Directory path, default /workspace"},
		}, "sandbox_id"), run: s.listSandboxFiles})
	s.add(Tool{Name: "upload_sandbox_file", Description: "Write a file into a running sandbox (max 1 MiB).",
		InputSchema: obj(map[string]any{
			"sandbox_id":     uuidProp("Sandbox UUID"),
			"path":           map[string]any{"type": "string", "description": "Absolute path or path under /workspace"},
			"content":        map[string]any{"type": "string", "description": "UTF-8 file content"},
			"content_base64": map[string]any{"type": "string", "description": "Base64 content for binary files"},
		}, "sandbox_id", "path"), perm: operatePerm, scope: ScopeWrite, run: s.uploadSandboxFile})
	s.add(Tool{Name: "download_sandbox_file", Description: "Read a file from a running sandbox (max 1 MiB, returned as base64).",
		InputSchema: obj(map[string]any{
			"sandbox_id": uuidProp("Sandbox UUID"),
			"path":       map[string]any{"type": "string"},
		}, "sandbox_id", "path"), run: s.downloadSandboxFile})
	s.add(Tool{Name: "delete_sandbox_file", Description: "Delete a file inside a running sandbox.",
		InputSchema: obj(map[string]any{
			"sandbox_id": uuidProp("Sandbox UUID"),
			"path":       map[string]any{"type": "string"},
		}, "sandbox_id", "path"), perm: operatePerm, scope: ScopeWrite, run: s.deleteSandboxFile})
	s.add(Tool{Name: "list_sandbox_ports", Description: "List exposed public ports for a sandbox.",
		InputSchema: obj(map[string]any{
			"sandbox_id": uuidProp("Sandbox UUID"),
		}, "sandbox_id"), run: s.listSandboxPorts})
	s.add(Tool{Name: "expose_sandbox_port", Description: "Expose a sandbox TCP port at a public HTTPS hostname.",
		InputSchema: obj(map[string]any{
			"sandbox_id": uuidProp("Sandbox UUID"),
			"port":       map[string]any{"type": "integer", "minimum": 1, "maximum": 65535},
		}, "sandbox_id", "port"), perm: operatePerm, scope: ScopeWrite, run: s.exposeSandboxPort})
	s.add(Tool{Name: "unexpose_sandbox_port", Description: "Stop exposing a sandbox port publicly.",
		InputSchema: obj(map[string]any{
			"sandbox_id": uuidProp("Sandbox UUID"),
			"port":       map[string]any{"type": "integer", "minimum": 1, "maximum": 65535},
		}, "sandbox_id", "port"), perm: operatePerm, scope: ScopeWrite, run: s.unexposeSandboxPort})
	s.add(Tool{Name: "run_in_sandbox", Description: "Run a shell command inside a running sandbox and return stdout, stderr and exit code.",
		InputSchema: obj(map[string]any{
			"sandbox_id":      uuidProp("Sandbox UUID"),
			"command":         map[string]any{"type": "string", "description": "Shell command to run"},
			"timeout_seconds": map[string]any{"type": "integer", "minimum": 1, "maximum": 60, "description": "Default 30"},
		}, "sandbox_id", "command"), perm: operatePerm, scope: ScopeWrite, run: s.runInSandbox})

	s.add(Tool{Name: "list_tasks", Description: "List built-in and custom tasks that runs can execute.",
		InputSchema: obj(map[string]any{}), run: s.listTasks})
	s.add(Tool{Name: "create_task", Description: "Create an HTTP task. Runs of this task send their payload as the request body to the configured URL.",
		InputSchema: obj(map[string]any{
			"name":        map[string]any{"type": "string", "description": "Lowercase letters, numbers, dots, dashes or underscores"},
			"description": map[string]any{"type": "string"},
			"config": map[string]any{"type": "object", "properties": map[string]any{
				"url":             map[string]any{"type": "string"},
				"method":          map[string]any{"type": "string", "enum": []string{"GET", "POST", "PUT", "PATCH", "DELETE"}},
				"headers":         map[string]any{"type": "object"},
				"timeout_seconds": map[string]any{"type": "integer", "minimum": 1, "maximum": 30},
			}, "required": []string{"url"}},
		}, "name", "config"), perm: operatePerm, scope: ScopeWrite, run: s.createTask})
	s.add(Tool{Name: "delete_task", Description: "Delete a custom task definition. Existing runs keep their history.",
		InputSchema: obj(map[string]any{
			"task_id": uuidProp("Task UUID"),
		}, "task_id"), perm: operatePerm, scope: ScopeWrite, run: s.deleteTask})
	s.add(Tool{Name: "create_queue", Description: "Create a new queue. Requires an operator.",
		InputSchema: obj(map[string]any{
			"name": map[string]any{"type": "string"},
		}, "name"), perm: operatorPerm, scope: ScopeOperator, run: s.createQueue})
	s.add(Tool{Name: "update_queue", Description: "Rename a queue and set its max attempts. Requires an operator.",
		InputSchema: obj(map[string]any{
			"queue_id":     uuidProp("Queue UUID"),
			"name":         map[string]any{"type": "string"},
			"max_attempts": map[string]any{"type": "integer", "minimum": 1, "maximum": 50},
		}, "queue_id", "name", "max_attempts"), perm: operatorPerm, scope: ScopeOperator, run: s.updateQueue})
	s.add(Tool{Name: "delete_queue", Description: "Delete an empty queue. Requires an operator.",
		InputSchema: obj(map[string]any{
			"queue_id": uuidProp("Queue UUID"),
		}, "queue_id"), perm: operatorPerm, scope: ScopeOperator, run: s.deleteQueue})
	s.add(Tool{Name: "update_schedule", Description: "Change a schedule's name, task, cron, timezone or payload.",
		InputSchema: obj(map[string]any{
			"schedule_id": uuidProp("Schedule UUID"),
			"name":        map[string]any{"type": "string"},
			"task":        map[string]any{"type": "string"},
			"cron":        map[string]any{"type": "string"},
			"timezone":    map[string]any{"type": "string"},
			"payload":     map[string]any{"type": []string{"object", "string"}, "description": "JSON object, or a plain text prompt for ai.generate"},
		}, "schedule_id", "name", "task", "cron"), perm: operatePerm, scope: ScopeWrite, run: s.updateSchedule})
	s.add(Tool{Name: "delete_schedule", Description: "Delete a schedule. Runs it already admitted stay in the queue.",
		InputSchema: obj(map[string]any{
			"schedule_id": uuidProp("Schedule UUID"),
		}, "schedule_id"), perm: operatePerm, scope: ScopeWrite, run: s.deleteSchedule})
	s.add(Tool{Name: "run_schedule_now", Description: "Admit a run immediately for a schedule without waiting for its next cron time.",
		InputSchema: obj(map[string]any{
			"schedule_id": uuidProp("Schedule UUID"),
		}, "schedule_id"), perm: operatePerm, scope: ScopeWrite, run: s.runScheduleNow})

	s.add(Tool{Name: "list_audit", Description: "Read the workspace audit log of operator and admin actions.",
		InputSchema: obj(map[string]any{
			"action": map[string]any{"type": "string"},
			"actor":  map[string]any{"type": "string"},
			"limit":  map[string]any{"type": "integer", "minimum": 1, "maximum": 200},
		}), perm: adminPerm, scope: ScopeAdmin, run: s.listAudit})
	notificationEvents := []string{"run.succeeded", "run.dead_lettered", "action.pending"}
	s.add(Tool{Name: "list_notification_endpoints", Description: "List configured webhook and email notification endpoints.",
		InputSchema: obj(map[string]any{}), scope: ScopeRead, run: s.listNotificationEndpoints})
	s.add(Tool{Name: "create_notification_endpoint", Description: "Create a webhook or email notification endpoint. Subscribe to run.dead_lettered for failed runs and action.pending for runs held for review. Webhook signing secrets are returned once.",
		InputSchema: obj(map[string]any{
			"kind":   map[string]any{"type": "string", "enum": []string{"webhook", "email"}},
			"name":   map[string]any{"type": "string", "description": "Endpoint name"},
			"target": map[string]any{"type": "string", "description": "HTTPS webhook URL or email address"},
			"events": map[string]any{"type": "array", "minItems": 1, "items": map[string]any{"type": "string", "enum": notificationEvents}},
		}, "kind", "name", "target", "events"), perm: operatePerm, scope: ScopeWrite, run: s.createNotificationEndpoint})
	s.add(Tool{Name: "update_notification_endpoint", Description: "Update a notification endpoint's name, target, subscribed events and enabled state.",
		InputSchema: obj(map[string]any{
			"endpoint_id": uuidProp("Notification endpoint UUID"),
			"name":        map[string]any{"type": "string"},
			"target":      map[string]any{"type": "string"},
			"events":      map[string]any{"type": "array", "minItems": 1, "items": map[string]any{"type": "string", "enum": notificationEvents}},
			"enabled":     map[string]any{"type": "boolean"},
		}, "endpoint_id", "name", "target", "events", "enabled"), perm: operatePerm, scope: ScopeWrite, run: s.updateNotificationEndpoint})
	s.add(Tool{Name: "delete_notification_endpoint", Description: "Delete a notification endpoint and stop sending its alerts.",
		InputSchema: obj(map[string]any{
			"endpoint_id": uuidProp("Notification endpoint UUID"),
		}, "endpoint_id"), perm: operatePerm, scope: ScopeWrite, run: s.deleteNotificationEndpoint})
	s.add(Tool{Name: "test_notification_endpoint", Description: "Queue a test notification to a webhook or email endpoint.",
		InputSchema: obj(map[string]any{
			"endpoint_id": uuidProp("Notification endpoint UUID"),
		}, "endpoint_id"), perm: operatePerm, scope: ScopeWrite, run: s.testNotificationEndpoint})
	s.add(Tool{Name: "retry_notification_delivery", Description: "Queue a failed or dead notification delivery for retry.",
		InputSchema: obj(map[string]any{
			"delivery_id": uuidProp("Notification delivery UUID"),
		}, "delivery_id"), perm: operatePerm, scope: ScopeWrite, run: s.retryNotificationDelivery})
	s.add(Tool{Name: "list_notification_deliveries", Description: "Read recent notification delivery attempts and their outcome.",
		InputSchema: obj(map[string]any{
			"limit": map[string]any{"type": "integer", "minimum": 1, "maximum": 200},
		}), scope: ScopeRead, run: s.listNotificationDeliveries})
}

type ToolSpec struct {
	Name        string
	Description string
	Parameters  map[string]any
}

// Specs returns the tools this caller may use, optionally filtered by name.
func (s *Server) Specs(c Caller, allow map[string]bool) []ToolSpec {
	out := make([]ToolSpec, 0, len(s.tools))
	for _, t := range s.tools {
		if allow != nil && !allow[t.Name] {
			continue
		}
		if t.perm != nil && t.perm(c) != nil {
			continue
		}
		if c.Scoped && !c.hasScope(t.scope) {
			continue
		}
		params := t.InputSchema
		if params == nil {
			params = map[string]any{"type": "object", "properties": map[string]any{}}
		}
		out = append(out, ToolSpec{Name: t.Name, Description: t.Description, Parameters: params})
	}
	return out
}

// Call runs one tool with the same permission and scope checks as MCP tools/call.
func (s *Server) Call(ctx context.Context, c Caller, name string, args map[string]any) (any, error) {
	t, ok := s.byKey[name]
	if !ok {
		return nil, fmt.Errorf("unknown tool %q", name)
	}
	if t.perm != nil {
		if err := t.perm(c); err != nil {
			return nil, err
		}
	}
	if c.Scoped && !c.hasScope(t.scope) {
		return nil, errors.New("this token does not have the " + t.scope + " scope")
	}
	if args == nil {
		args = map[string]any{}
	}
	return t.run(ctx, c, args)
}

func (s *Server) add(t Tool) {
	if t.scope == "" {
		t.scope = ScopeRead
	}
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
func (s *Server) Handle(ctx context.Context, c Caller, raw []byte) *rpcResponse {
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
		visible := make([]Tool, 0, len(s.tools))
		for _, tool := range s.tools {
			if tool.visibleTo(c) {
				visible = append(visible, tool)
			}
		}
		resp.Result = map[string]any{"tools": visible}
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
		if tool.perm != nil {
			if err := tool.perm(c); err != nil {
				resp.Result = toolError(err.Error())
				break
			}
		}
		if c.Scoped && !c.hasScope(tool.scope) {
			resp.Result = toolError("this token does not have the " + tool.scope + " scope")
			break
		}
		if params.Arguments == nil {
			params.Arguments = map[string]any{}
		}
		out, err := tool.run(ctx, c, params.Arguments)
		if err != nil {
			resp.Result = toolError(err.Error())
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

func toolError(msg string) map[string]any {
	return map[string]any{
		"content":           []map[string]any{{"type": "text", "text": msg}},
		"isError":           true,
		"structuredContent": map[string]any{"error": msg},
	}
}

func nonNil[T any](items []T) []T {
	if items == nil {
		return []T{}
	}
	return items
}

func (s *Server) listRuns(ctx context.Context, c Caller, args map[string]any) (any, error) {
	limit := intArg(args, "limit", 50)
	if limit < 1 || limit > 100 {
		return nil, errors.New("limit must be between 1 and 100")
	}
	status, _ := args["status"].(string)
	fetch := limit
	if status != "" {
		fetch = 200
	}
	jobs, err := s.store.ListJobs(ctx, c.OrgID, fetch)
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
	return map[string]any{"runs": nonNil(jobs)}, nil
}

func (s *Server) getRun(ctx context.Context, c Caller, args map[string]any) (any, error) {
	id, _ := args["run_id"].(string)
	if _, err := uuid.Parse(id); err != nil {
		return nil, errors.New("run_id must be a UUID")
	}
	job, err := s.store.GetJobForOrg(ctx, id, c.OrgID)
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
	return map[string]any{"run": job, "attempts": nonNil(attempts), "actions": nonNil(actions), "events": nonNil(events), "logs": nonNil(logs)}, nil
}

func (s *Server) listQueues(ctx context.Context, c Caller, _ map[string]any) (any, error) {
	queues, err := s.store.ListQueues(ctx, c.OrgID)
	if err != nil {
		return nil, errors.New("could not list queues")
	}
	return map[string]any{"queues": nonNil(queues)}, nil
}

func (s *Server) getQueue(ctx context.Context, c Caller, args map[string]any) (any, error) {
	id, _ := args["queue_id"].(string)
	if _, err := uuid.Parse(id); err != nil {
		return nil, errors.New("queue_id must be a UUID")
	}
	state, err := s.store.QueueState(ctx, c.OrgID, id)
	if errors.Is(err, postgres.ErrNotFound) {
		return nil, errors.New("queue not found")
	}
	if err != nil {
		return nil, errors.New("could not load queue")
	}
	return map[string]any{"queue": state}, nil
}

func (s *Server) listWorkers(ctx context.Context, c Caller, _ map[string]any) (any, error) {
	workers, err := s.store.ListWorkers(ctx, c.OrgID)
	if err != nil {
		return nil, errors.New("could not list workers")
	}
	return map[string]any{"workers": nonNil(workers)}, nil
}

func (s *Server) setWorkerStatus(ctx context.Context, c Caller, args map[string]any, status string) (any, error) {
	id, _ := args["worker_id"].(string)
	if strings.TrimSpace(id) == "" {
		return nil, errors.New("worker_id is required")
	}
	err := s.store.SetWorkerStatus(ctx, c.OrgID, id, status, c.ActorType, c.ActorID)
	if errors.Is(err, postgres.ErrNotFound) {
		return nil, errors.New("worker not found")
	}
	if errors.Is(err, postgres.ErrInvalidState) {
		return nil, errors.New("invalid worker id")
	}
	if err != nil {
		return nil, errors.New("could not update worker")
	}
	return map[string]any{"ok": true, "workerId": id, "status": status}, nil
}

func (s *Server) listActions(ctx context.Context, c Caller, args map[string]any) (any, error) {
	actions, err := s.store.ListActions(ctx, c.OrgID)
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
	return map[string]any{"actions": nonNil(actions)}, nil
}

func (s *Server) listSchedules(ctx context.Context, c Caller, _ map[string]any) (any, error) {
	schedules, err := s.store.ListSchedules(ctx, c.OrgID)
	if err != nil {
		return nil, errors.New("could not list schedules")
	}
	return map[string]any{"schedules": nonNil(schedules)}, nil
}

func (s *Server) listBatches(ctx context.Context, c Caller, _ map[string]any) (any, error) {
	batches, err := s.store.ListBatches(ctx, c.OrgID)
	if err != nil {
		return nil, errors.New("could not list batches")
	}
	return map[string]any{"batches": nonNil(batches)}, nil
}

func (s *Server) getBatch(ctx context.Context, c Caller, args map[string]any) (any, error) {
	id, _ := args["batch_id"].(string)
	if _, err := uuid.Parse(id); err != nil {
		return nil, errors.New("batch_id must be a UUID")
	}
	batch, err := s.store.GetBatch(ctx, c.OrgID, id)
	if errors.Is(err, postgres.ErrNotFound) {
		return nil, errors.New("batch not found")
	}
	if err != nil {
		return nil, errors.New("could not load batch")
	}
	if batch == nil {
		return nil, errors.New("batch not found")
	}
	jobs, err := s.store.ListBatchJobs(ctx, c.OrgID, id, 1000)
	if err != nil {
		return nil, errors.New("could not list batch runs")
	}
	return map[string]any{"batch": batch, "runs": nonNil(jobs)}, nil
}

func (s *Server) listArtifacts(ctx context.Context, c Caller, args map[string]any) (any, error) {
	runID, _ := args["run_id"].(string)
	if runID != "" {
		if _, err := uuid.Parse(runID); err != nil {
			return nil, errors.New("run_id must be a UUID")
		}
	}
	if runID != "" {
		artifacts, err := s.store.ListArtifactsForJob(ctx, c.OrgID, runID, 200)
		if err != nil {
			return nil, errors.New("could not list artifacts")
		}
		return map[string]any{"artifacts": nonNil(artifacts)}, nil
	}
	artifacts, err := s.store.ListArtifacts(ctx, c.OrgID, 200)
	if err != nil {
		return nil, errors.New("could not list artifacts")
	}
	return map[string]any{"artifacts": nonNil(artifacts)}, nil
}

func (s *Server) getUsage(ctx context.Context, c Caller, _ map[string]any) (any, error) {
	usage, err := s.store.GetUsageSummary(ctx, c.OrgID)
	if err != nil {
		return nil, errors.New("could not load usage")
	}
	return map[string]any{"usage": usage}, nil
}

func admissionError(err error, notFound string) error {
	switch {
	case errors.Is(err, billing.ErrLimitReached):
		return errors.New("monthly usage or spend limit reached")
	case errors.Is(err, billing.ErrBlocked):
		return errors.New("workspace cannot run work while billing is on hold")
	case errors.Is(err, billing.ErrNoEntitlement):
		return errors.New("workspace has no active plan")
	case errors.Is(err, postgres.ErrNotFound):
		return errors.New(notFound)
	default:
		return nil
	}
}

func (s *Server) runTask(ctx context.Context, c Caller, args map[string]any) (any, error) {
	queueID, _ := args["queue_id"].(string)
	task, _ := args["task"].(string)
	if _, err := uuid.Parse(queueID); err != nil {
		return nil, errors.New("queue_id must be a UUID")
	}
	task = strings.TrimSpace(task)
	if task == "" {
		return nil, errors.New("task is required")
	}
	if err := s.taskCheck(ctx, c.OrgID, task); err != nil {
		return nil, err
	}
	payload, err := payloadArg(args, "payload", task)
	if err != nil {
		return nil, err
	}
	idem, _ := args["idempotency_key"].(string)
	job, err := s.store.AdmitJob(ctx, c.OrgID, queueID, task, payload, idem)
	if err != nil {
		if msg := admissionError(err, "queue not found"); msg != nil {
			return nil, msg
		}
		return nil, errors.New("could not admit run")
	}
	return map[string]any{"run": job}, nil
}

func (s *Server) createBatch(ctx context.Context, c Caller, args map[string]any) (any, error) {
	queueID, _ := args["queue_id"].(string)
	name, _ := args["name"].(string)
	task, _ := args["task"].(string)
	if _, err := uuid.Parse(queueID); err != nil {
		return nil, errors.New("queue_id must be a UUID")
	}
	name, task = strings.TrimSpace(name), strings.TrimSpace(task)
	if name == "" || task == "" {
		return nil, errors.New("name and task are required")
	}
	if err := s.taskCheck(ctx, c.OrgID, task); err != nil {
		return nil, err
	}
	rawPayloads, ok := args["payloads"].([]any)
	if !ok || len(rawPayloads) == 0 || len(rawPayloads) > 1000 {
		return nil, errors.New("payloads must contain between 1 and 1000 items")
	}
	payloads := make([][]byte, len(rawPayloads))
	for i, item := range rawPayloads {
		if item == nil {
			payloads[i] = []byte("{}")
			continue
		}
		var raw json.RawMessage
		switch v := item.(type) {
		case map[string]any:
			raw, _ = json.Marshal(v)
		case string:
			raw, _ = json.Marshal(v)
		default:
			return nil, errors.New("each payload must be an object, or a text prompt for ai.generate")
		}
		b, err := taskdef.NormalizePayload(task, raw)
		if err != nil {
			return nil, errors.New("each payload must be an object, or a text prompt for ai.generate")
		}
		payloads[i] = b
	}
	batch, err := s.store.CreateBatch(ctx, c.OrgID, queueID, name, task, payloads, c.ActorType, c.ActorID)
	if err != nil {
		if msg := admissionError(err, "queue not found"); msg != nil {
			return nil, msg
		}
		if errors.Is(err, postgres.ErrInvalidState) {
			return nil, errors.New("batch needs at least one member")
		}
		return nil, errors.New("could not create batch")
	}
	return map[string]any{"batch": batch}, nil
}

func (s *Server) createSchedule(ctx context.Context, c Caller, args map[string]any) (any, error) {
	queueID, _ := args["queue_id"].(string)
	name, _ := args["name"].(string)
	task, _ := args["task"].(string)
	cron, _ := args["cron"].(string)
	timezone, _ := args["timezone"].(string)
	if _, err := uuid.Parse(queueID); err != nil {
		return nil, errors.New("queue_id must be a UUID")
	}
	name, task, cron = strings.TrimSpace(name), strings.TrimSpace(task), strings.TrimSpace(cron)
	if name == "" || task == "" || cron == "" {
		return nil, errors.New("name, task and cron are required")
	}
	if timezone == "" {
		timezone = "UTC"
	}
	if err := scheduling.Validate(cron, timezone); err != nil {
		return nil, err
	}
	if err := s.taskCheck(ctx, c.OrgID, task); err != nil {
		return nil, err
	}
	payload, err := payloadArg(args, "payload", task)
	if err != nil {
		return nil, err
	}
	schedule, err := s.store.CreateSchedule(ctx, c.OrgID, queueID, name, task, cron, timezone, payload, c.ActorType, c.ActorID)
	if err != nil {
		if msg := admissionError(err, "queue not found"); msg != nil {
			return nil, msg
		}
		return nil, errors.New("could not create schedule")
	}
	return map[string]any{"schedule": schedule}, nil
}

func (s *Server) setQueuePaused(ctx context.Context, c Caller, args map[string]any, paused bool) (any, error) {
	queueID, _ := args["queue_id"].(string)
	if _, err := uuid.Parse(queueID); err != nil {
		return nil, errors.New("queue_id must be a UUID")
	}
	queue, err := s.store.SetQueuePaused(ctx, c.OrgID, queueID, paused, c.ActorType, c.ActorID)
	if errors.Is(err, postgres.ErrNotFound) {
		return nil, errors.New("queue not found")
	}
	if err != nil {
		return nil, errors.New("could not update queue")
	}
	return map[string]any{"queue": queue}, nil
}

func (s *Server) setScheduleEnabled(ctx context.Context, c Caller, args map[string]any, enabled bool) (any, error) {
	scheduleID, _ := args["schedule_id"].(string)
	if _, err := uuid.Parse(scheduleID); err != nil {
		return nil, errors.New("schedule_id must be a UUID")
	}
	schedule, err := s.store.SetScheduleEnabled(ctx, c.OrgID, scheduleID, enabled, c.ActorType, c.ActorID)
	if errors.Is(err, postgres.ErrNotFound) {
		return nil, errors.New("schedule not found")
	}
	if err != nil {
		return nil, errors.New("could not update schedule")
	}
	return map[string]any{"schedule": schedule}, nil
}

func (s *Server) cancelBatch(ctx context.Context, c Caller, args map[string]any) (any, error) {
	batchID, _ := args["batch_id"].(string)
	if _, err := uuid.Parse(batchID); err != nil {
		return nil, errors.New("batch_id must be a UUID")
	}
	batch, err := s.store.CancelBatch(ctx, c.OrgID, batchID, c.ActorType, c.ActorID)
	if errors.Is(err, postgres.ErrNotFound) {
		return nil, errors.New("batch not found")
	}
	if errors.Is(err, postgres.ErrInvalidState) {
		return nil, errors.New("this batch cannot be cancelled in its current state")
	}
	if err != nil {
		return nil, errors.New("could not cancel batch")
	}
	return map[string]any{"batch": batch}, nil
}

func (s *Server) cancelRun(ctx context.Context, c Caller, args map[string]any) (any, error) {
	runID, _ := args["run_id"].(string)
	if _, err := uuid.Parse(runID); err != nil {
		return nil, errors.New("run_id must be a UUID")
	}
	reason, _ := args["reason"].(string)
	job, err := s.store.CancelRun(ctx, c.OrgID, runID, c.ActorID, reason)
	if errors.Is(err, postgres.ErrNotFound) {
		return nil, errors.New("run not found")
	}
	if errors.Is(err, postgres.ErrInvalidState) {
		return nil, errors.New("only waiting or running runs without pending actions can be cancelled")
	}
	if err != nil {
		return nil, errors.New("could not cancel run")
	}
	return map[string]any{"run": job}, nil
}

func (s *Server) waitForRun(ctx context.Context, c Caller, args map[string]any) (any, error) {
	runID, _ := args["run_id"].(string)
	if _, err := uuid.Parse(runID); err != nil {
		return nil, errors.New("run_id must be a UUID")
	}
	timeout := intArg(args, "timeout_seconds", 20)
	if timeout < 1 || timeout > 25 {
		return nil, errors.New("timeout_seconds must be between 1 and 25")
	}
	deadline := time.Now().Add(time.Duration(timeout) * time.Second)
	for {
		job, err := s.store.GetJobForOrg(ctx, runID, c.OrgID)
		if err != nil {
			return nil, errors.New("could not load run")
		}
		if job == nil {
			return nil, errors.New("run not found")
		}
		switch job.Status {
		case "succeeded", "failed", "cancelled", "dead_lettered":
			return map[string]any{"run": job, "timedOut": false}, nil
		}
		if time.Now().After(deadline) {
			return map[string]any{"run": job, "timedOut": true}, nil
		}
		select {
		case <-ctx.Done():
			return map[string]any{"run": job, "timedOut": true}, nil
		case <-time.After(500 * time.Millisecond):
		}
	}
}

func (s *Server) previewSchedule(_ context.Context, _ Caller, args map[string]any) (any, error) {
	cronExpr, _ := args["cron"].(string)
	timezone, _ := args["timezone"].(string)
	if timezone == "" {
		timezone = "UTC"
	}
	if err := scheduling.Validate(cronExpr, timezone); err != nil {
		return nil, err
	}
	loc, err := time.LoadLocation(timezone)
	if err != nil {
		return nil, errors.New("invalid timezone")
	}
	next := time.Now().In(loc)
	runs := make([]time.Time, 0, 5)
	for i := 0; i < 5; i++ {
		next, err = scheduling.NextRun(next, cronExpr, timezone)
		if err != nil {
			return nil, err
		}
		runs = append(runs, next)
	}
	return map[string]any{"cron": cronExpr, "timezone": timezone, "nextRuns": runs}, nil
}

func (s *Server) replayRun(ctx context.Context, c Caller, args map[string]any) (any, error) {
	runID, _ := args["run_id"].(string)
	reason, _ := args["reason"].(string)
	if _, err := uuid.Parse(runID); err != nil {
		return nil, errors.New("run_id must be a UUID")
	}
	if len(strings.TrimSpace(reason)) < 4 {
		return nil, errors.New("reason is required")
	}
	job, err := s.store.ReplayRun(ctx, c.OrgID, runID, c.ActorID, reason)
	if err != nil {
		if msg := admissionError(err, "run not found"); msg != nil {
			return nil, msg
		}
		if errors.Is(err, postgres.ErrInvalidState) {
			return nil, errors.New("only failed or dead-lettered runs without pending actions can be replayed")
		}
		return nil, errors.New("could not replay run")
	}
	return map[string]any{"run": job}, nil
}

func (s *Server) resolveAction(ctx context.Context, c Caller, args map[string]any) (any, error) {
	actionID, _ := args["action_id"].(string)
	resolution, _ := args["resolution"].(string)
	reason, _ := args["reason"].(string)
	if _, err := uuid.Parse(actionID); err != nil {
		return nil, errors.New("action_id must be a UUID")
	}
	if resolution != "applied" && resolution != "absent" {
		return nil, errors.New("resolution must be applied or absent")
	}
	if len(strings.TrimSpace(reason)) < 4 {
		return nil, errors.New("reason is required")
	}
	action, err := s.store.ResolveAction(ctx, c.OrgID, actionID, resolution, c.ActorID, reason)
	if errors.Is(err, postgres.ErrInvalidState) {
		return nil, errors.New("this action cannot be resolved in its current state")
	}
	if err != nil {
		return nil, errors.New("could not resolve action")
	}
	if action == nil {
		return nil, errors.New("action not found")
	}
	return map[string]any{"action": action}, nil
}

func (s *Server) createShareLink(ctx context.Context, c Caller, args map[string]any) (any, error) {
	runID, _ := args["run_id"].(string)
	if _, err := uuid.Parse(runID); err != nil {
		return nil, errors.New("run_id must be a UUID")
	}
	hours, ok := intArgStrict(args, "expires_in_hours")
	if !ok {
		return nil, errors.New("expires_in_hours must be an integer between 1 and 720")
	}
	if hours == 0 {
		hours = 24
	}
	link, err := s.store.CreateShareLink(ctx, c.OrgID, runID, c.ActorID, time.Now().UTC().Add(time.Duration(hours)*time.Hour))
	if errors.Is(err, postgres.ErrNotFound) {
		return nil, errors.New("run not found")
	}
	if err != nil {
		return nil, errors.New("could not create share link")
	}
	return map[string]any{"shareLink": link, "token": link.Token}, nil
}

func (s *Server) listShareLinks(ctx context.Context, c Caller, args map[string]any) (any, error) {
	runID, _ := args["run_id"].(string)
	if _, err := uuid.Parse(runID); err != nil {
		return nil, errors.New("run_id must be a UUID")
	}
	links, err := s.store.ListShareLinks(ctx, c.OrgID, runID)
	if err != nil {
		return nil, errors.New("could not list share links")
	}
	return map[string]any{"shareLinks": nonNil(links)}, nil
}

func (s *Server) listAudit(ctx context.Context, c Caller, args map[string]any) (any, error) {
	limit := intArg(args, "limit", 100)
	if limit < 1 || limit > 200 {
		return nil, errors.New("limit must be between 1 and 200")
	}
	action, _ := args["action"].(string)
	actor, _ := args["actor"].(string)
	entries, err := s.store.ListAudit(ctx, c.OrgID, action, actor, limit)
	if err != nil {
		return nil, errors.New("could not read audit log")
	}
	return map[string]any{"entries": nonNil(entries)}, nil
}

func (s *Server) listNotificationEndpoints(ctx context.Context, c Caller, _ map[string]any) (any, error) {
	endpoints, err := s.store.ListNotificationEndpoints(ctx, c.OrgID)
	if err != nil {
		return nil, errors.New("could not list notification endpoints")
	}
	return map[string]any{"endpoints": nonNil(endpoints)}, nil
}

func (s *Server) createNotificationEndpoint(ctx context.Context, c Caller, args map[string]any) (any, error) {
	kind, _ := args["kind"].(string)
	kind = strings.ToLower(strings.TrimSpace(kind))
	name, _ := args["name"].(string)
	target, _ := args["target"].(string)
	events, ok := stringListArg(args, "events")
	if !ok {
		return nil, errors.New("events must be an array of notification event names")
	}
	validTarget, targetErr := notify.ValidateTarget(kind, target)
	if targetErr != "" {
		return nil, errors.New(targetErr)
	}
	var secret string
	var cipher []byte
	if kind == "webhook" {
		if len(s.encryptionKey) == 0 {
			return nil, errors.New("set CADELORA_ENCRYPTION_KEY before adding webhook endpoints")
		}
		plain, err := notify.GenerateSecret()
		if err != nil {
			return nil, errors.New("could not create webhook secret")
		}
		cipher, err = notify.EncryptSecret(s.encryptionKey, []byte(plain))
		if err != nil {
			return nil, errors.New("could not encrypt webhook secret")
		}
		secret = plain
	}
	ep, err := s.store.CreateNotificationEndpoint(ctx, c.OrgID, kind, name, validTarget, events, cipher, c.ActorID)
	if errors.Is(err, postgres.ErrInvalidState) {
		return nil, errors.New("name, target and at least one valid event are required (run.succeeded, run.dead_lettered, action.pending)")
	}
	if err != nil {
		return nil, errors.New("could not create notification endpoint")
	}
	resp := map[string]any{"endpoint": ep}
	if secret != "" {
		resp["secret"] = secret
	}
	return resp, nil
}

func (s *Server) updateNotificationEndpoint(ctx context.Context, c Caller, args map[string]any) (any, error) {
	id, _ := args["endpoint_id"].(string)
	if _, err := uuid.Parse(id); err != nil {
		return nil, errors.New("endpoint_id must be a UUID")
	}
	name, _ := args["name"].(string)
	target, _ := args["target"].(string)
	events, ok := stringListArg(args, "events")
	if !ok {
		return nil, errors.New("events must be an array of notification event names")
	}
	enabled, ok := args["enabled"].(bool)
	if !ok {
		return nil, errors.New("enabled must be true or false")
	}
	existing, err := s.store.GetNotificationEndpoint(ctx, c.OrgID, id)
	if errors.Is(err, postgres.ErrNotFound) {
		return nil, errors.New("notification endpoint not found")
	}
	if err != nil {
		return nil, errors.New("could not load notification endpoint")
	}
	validTarget, targetErr := notify.ValidateTarget(existing.Kind, target)
	if targetErr != "" {
		return nil, errors.New(targetErr)
	}
	ep, err := s.store.UpdateNotificationEndpoint(ctx, c.OrgID, id, name, validTarget, events, enabled, c.ActorID)
	if errors.Is(err, postgres.ErrNotFound) {
		return nil, errors.New("notification endpoint not found")
	}
	if errors.Is(err, postgres.ErrInvalidState) {
		return nil, errors.New("name, target and at least one valid event are required (run.succeeded, run.dead_lettered, action.pending)")
	}
	if err != nil {
		return nil, errors.New("could not update notification endpoint")
	}
	return map[string]any{"endpoint": ep}, nil
}

func (s *Server) deleteNotificationEndpoint(ctx context.Context, c Caller, args map[string]any) (any, error) {
	id, _ := args["endpoint_id"].(string)
	if _, err := uuid.Parse(id); err != nil {
		return nil, errors.New("endpoint_id must be a UUID")
	}
	if err := s.store.DeleteNotificationEndpoint(ctx, c.OrgID, id, c.ActorID); errors.Is(err, postgres.ErrNotFound) {
		return nil, errors.New("notification endpoint not found")
	} else if err != nil {
		return nil, errors.New("could not delete notification endpoint")
	}
	return map[string]any{"ok": true}, nil
}

func stringListArg(args map[string]any, key string) ([]string, bool) {
	raw, ok := args[key]
	if !ok {
		return nil, false
	}
	items, ok := raw.([]any)
	if !ok {
		return nil, false
	}
	out := make([]string, 0, len(items))
	for _, item := range items {
		value, ok := item.(string)
		if !ok {
			return nil, false
		}
		out = append(out, value)
	}
	return out, true
}

func (s *Server) testNotificationEndpoint(ctx context.Context, c Caller, args map[string]any) (any, error) {
	id, _ := args["endpoint_id"].(string)
	if _, err := uuid.Parse(id); err != nil {
		return nil, errors.New("endpoint_id must be a UUID")
	}
	deliveryID, err := s.store.EnqueueTestNotification(ctx, c.OrgID, id, c.ActorID)
	if errors.Is(err, postgres.ErrNotFound) {
		return nil, errors.New("endpoint not found")
	}
	if err != nil {
		return nil, errors.New("could not queue test notification")
	}
	return map[string]any{"ok": true, "deliveryId": deliveryID}, nil
}

func (s *Server) retryNotificationDelivery(ctx context.Context, c Caller, args map[string]any) (any, error) {
	id, _ := args["delivery_id"].(string)
	if _, err := uuid.Parse(id); err != nil {
		return nil, errors.New("delivery_id must be a UUID")
	}
	err := s.store.RetryNotificationDelivery(ctx, c.OrgID, id, c.ActorID)
	if errors.Is(err, postgres.ErrNotFound) {
		return nil, errors.New("delivery not found")
	}
	if errors.Is(err, postgres.ErrInvalidState) {
		return nil, errors.New("only failed or dead deliveries can be retried")
	}
	if err != nil {
		return nil, errors.New("could not retry delivery")
	}
	return map[string]any{"ok": true, "deliveryId": id}, nil
}

func (s *Server) listNotificationDeliveries(ctx context.Context, c Caller, args map[string]any) (any, error) {
	limit := intArg(args, "limit", 100)
	if limit < 1 || limit > 200 {
		return nil, errors.New("limit must be between 1 and 200")
	}
	deliveries, err := s.store.ListNotificationDeliveries(ctx, c.OrgID, limit)
	if err != nil {
		return nil, errors.New("could not list notification deliveries")
	}
	return map[string]any{"deliveries": nonNil(deliveries)}, nil
}

func sandboxToolError(err error) error {
	var ve sandbox.ValidationError
	switch {
	case errors.As(err, &ve):
		return errors.New(ve.Message)
	case errors.Is(err, sandbox.ErrNotConfigured):
		return errors.New("sandboxes are not configured")
	case errors.Is(err, sandbox.ErrNotFound):
		return errors.New("sandbox not found")
	case errors.Is(err, sandbox.ErrCapExceeded):
		return errors.New("sandbox limit reached: at most 3 active sandboxes per workspace")
	case errors.Is(err, sandbox.ErrBudget):
		return errors.New("workspace usage or spend limit reached")
	case errors.Is(err, sandbox.ErrUnavailable):
		return errors.New("sandbox provider is unavailable")
	default:
		return errors.New("sandbox request failed")
	}
}

func sandboxView(sb postgres.Sandbox) map[string]any {
	return map[string]any{
		"id": sb.ID, "name": sb.Name, "status": sb.Status, "baseImage": sb.BaseImage,
		"vcpuCount": sb.VCPUCount, "memSizeMiB": sb.MemSizeMiB, "region": sb.Region,
		"createdAt": sb.CreatedAt, "updatedAt": sb.UpdatedAt, "lastActiveAt": sb.LastActiveAt,
		"estimatedHourlyUsd": sandbox.HourlyUSD(sb.VCPUCount, sb.MemSizeMiB),
	}
}

func (s *Server) listSandboxes(ctx context.Context, c Caller, _ map[string]any) (any, error) {
	rows, err := s.sandboxes.List(ctx, c.OrgID)
	if err != nil {
		return nil, sandboxToolError(err)
	}
	out := make([]map[string]any, 0, len(rows))
	for _, sb := range rows {
		out = append(out, sandboxView(sb))
	}
	return map[string]any{"sandboxes": out}, nil
}

func (s *Server) getSandbox(ctx context.Context, c Caller, args map[string]any) (any, error) {
	id, _ := args["sandbox_id"].(string)
	if _, err := uuid.Parse(id); err != nil {
		return nil, errors.New("sandbox_id must be a UUID")
	}
	row, err := s.sandboxes.Get(ctx, c.OrgID, id)
	if err != nil {
		return nil, sandboxToolError(err)
	}
	return map[string]any{"sandbox": sandboxView(*row)}, nil
}

func (s *Server) createSandbox(ctx context.Context, c Caller, args map[string]any) (any, error) {
	name, _ := args["name"].(string)
	image, _ := args["base_image"].(string)
	vcpu, err := optionalIntArg(args, "vcpu_count")
	if err != nil {
		return nil, err
	}
	mem, err := optionalIntArg(args, "mem_size_mib")
	if err != nil {
		return nil, err
	}
	row, err := s.sandboxes.Create(ctx, c.OrgID, c.ActorType, c.ActorID, sandbox.CreateInput{
		Name: name, BaseImage: image, VCPUCount: vcpu, MemSizeMiB: mem,
	})
	if err != nil {
		return nil, sandboxToolError(err)
	}
	return map[string]any{"sandbox": sandboxView(*row)}, nil
}

func (s *Server) sandboxAction(ctx context.Context, c Caller, args map[string]any, verb string) (any, error) {
	id, _ := args["sandbox_id"].(string)
	if _, err := uuid.Parse(id); err != nil {
		return nil, errors.New("sandbox_id must be a UUID")
	}
	var row *postgres.Sandbox
	var err error
	switch verb {
	case "pause":
		row, err = s.sandboxes.Pause(ctx, c.OrgID, c.ActorType, c.ActorID, id)
	case "resume":
		row, err = s.sandboxes.Resume(ctx, c.OrgID, c.ActorType, c.ActorID, id)
	case "stop":
		row, err = s.sandboxes.Stop(ctx, c.OrgID, c.ActorType, c.ActorID, id)
	}
	if err != nil {
		return nil, sandboxToolError(err)
	}
	return map[string]any{"sandbox": sandboxView(*row)}, nil
}

func (s *Server) deleteSandbox(ctx context.Context, c Caller, args map[string]any) (any, error) {
	id, _ := args["sandbox_id"].(string)
	if _, err := uuid.Parse(id); err != nil {
		return nil, errors.New("sandbox_id must be a UUID")
	}
	row, err := s.sandboxes.Delete(ctx, c.OrgID, c.ActorType, c.ActorID, id)
	if err != nil {
		return nil, sandboxToolError(err)
	}
	return map[string]any{"sandbox": sandboxView(*row)}, nil
}

func (s *Server) getSandboxUsage(ctx context.Context, c Caller, args map[string]any) (any, error) {
	id, _ := args["sandbox_id"].(string)
	if _, err := uuid.Parse(id); err != nil {
		return nil, errors.New("sandbox_id must be a UUID")
	}
	usage, err := s.sandboxes.Usage(ctx, c.OrgID, id)
	if err != nil {
		return nil, sandboxToolError(err)
	}
	return map[string]any{"usage": usage}, nil
}

func (s *Server) listSandboxFiles(ctx context.Context, c Caller, args map[string]any) (any, error) {
	id, _ := args["sandbox_id"].(string)
	if _, err := uuid.Parse(id); err != nil {
		return nil, errors.New("sandbox_id must be a UUID")
	}
	dir, _ := args["path"].(string)
	files, err := s.sandboxes.ListFiles(ctx, c.OrgID, id, dir)
	if err != nil {
		return nil, sandboxToolError(err)
	}
	return map[string]any{"files": nonNil(files)}, nil
}

func (s *Server) uploadSandboxFile(ctx context.Context, c Caller, args map[string]any) (any, error) {
	id, _ := args["sandbox_id"].(string)
	if _, err := uuid.Parse(id); err != nil {
		return nil, errors.New("sandbox_id must be a UUID")
	}
	filePath, _ := args["path"].(string)
	var data []byte
	if b64, _ := args["content_base64"].(string); b64 != "" {
		decoded, err := base64.StdEncoding.DecodeString(b64)
		if err != nil {
			return nil, errors.New("content_base64 is not valid base64")
		}
		data = decoded
	} else {
		content, _ := args["content"].(string)
		data = []byte(content)
	}
	file, err := s.sandboxes.UploadFile(ctx, c.OrgID, c.ActorType, c.ActorID, id, filePath, data)
	if err != nil {
		return nil, sandboxToolError(err)
	}
	return map[string]any{"file": file}, nil
}

func (s *Server) downloadSandboxFile(ctx context.Context, c Caller, args map[string]any) (any, error) {
	id, _ := args["sandbox_id"].(string)
	if _, err := uuid.Parse(id); err != nil {
		return nil, errors.New("sandbox_id must be a UUID")
	}
	filePath, _ := args["path"].(string)
	data, err := s.sandboxes.DownloadFile(ctx, c.OrgID, id, filePath)
	if err != nil {
		return nil, sandboxToolError(err)
	}
	return map[string]any{"path": filePath, "size": len(data), "contentBase64": base64.StdEncoding.EncodeToString(data)}, nil
}

func (s *Server) deleteSandboxFile(ctx context.Context, c Caller, args map[string]any) (any, error) {
	id, _ := args["sandbox_id"].(string)
	if _, err := uuid.Parse(id); err != nil {
		return nil, errors.New("sandbox_id must be a UUID")
	}
	filePath, _ := args["path"].(string)
	if err := s.sandboxes.DeleteFile(ctx, c.OrgID, c.ActorType, c.ActorID, id, filePath); err != nil {
		return nil, sandboxToolError(err)
	}
	return map[string]any{"ok": true}, nil
}

func (s *Server) listSandboxPorts(ctx context.Context, c Caller, args map[string]any) (any, error) {
	id, _ := args["sandbox_id"].(string)
	if _, err := uuid.Parse(id); err != nil {
		return nil, errors.New("sandbox_id must be a UUID")
	}
	ports, err := s.sandboxes.ListPorts(ctx, c.OrgID, id)
	if err != nil {
		return nil, sandboxToolError(err)
	}
	return map[string]any{"ports": nonNil(ports)}, nil
}

func (s *Server) exposeSandboxPort(ctx context.Context, c Caller, args map[string]any) (any, error) {
	id, _ := args["sandbox_id"].(string)
	if _, err := uuid.Parse(id); err != nil {
		return nil, errors.New("sandbox_id must be a UUID")
	}
	port, err := optionalIntArg(args, "port")
	if err != nil || port == 0 {
		return nil, errors.New("port must be an integer between 1 and 65535")
	}
	p, err := s.sandboxes.ExposePort(ctx, c.OrgID, c.ActorType, c.ActorID, id, port)
	if err != nil {
		return nil, sandboxToolError(err)
	}
	return map[string]any{"port": p}, nil
}

func (s *Server) unexposeSandboxPort(ctx context.Context, c Caller, args map[string]any) (any, error) {
	id, _ := args["sandbox_id"].(string)
	if _, err := uuid.Parse(id); err != nil {
		return nil, errors.New("sandbox_id must be a UUID")
	}
	port, err := optionalIntArg(args, "port")
	if err != nil || port == 0 {
		return nil, errors.New("port must be an integer between 1 and 65535")
	}
	if err := s.sandboxes.UnexposePort(ctx, c.OrgID, c.ActorType, c.ActorID, id, port); err != nil {
		return nil, sandboxToolError(err)
	}
	return map[string]any{"ok": true}, nil
}

func (s *Server) runInSandbox(ctx context.Context, c Caller, args map[string]any) (any, error) {
	id, _ := args["sandbox_id"].(string)
	if _, err := uuid.Parse(id); err != nil {
		return nil, errors.New("sandbox_id must be a UUID")
	}
	command, _ := args["command"].(string)
	timeout, err := optionalIntArg(args, "timeout_seconds")
	if err != nil {
		return nil, err
	}
	result, err := s.sandboxes.Exec(ctx, c.OrgID, c.ActorType, c.ActorID, id, command, timeout)
	if err != nil {
		return nil, sandboxToolError(err)
	}
	return map[string]any{"result": result}, nil
}

func optionalIntArg(args map[string]any, key string) (int, error) {
	v, ok := args[key]
	if !ok || v == nil {
		return 0, nil
	}
	f, ok := v.(float64)
	if !ok || f != float64(int(f)) {
		return 0, fmt.Errorf("%s must be an integer", key)
	}
	return int(f), nil
}

func (s *Server) taskCheck(ctx context.Context, orgID, name string) error {
	if taskdef.IsBuiltin(name) {
		return nil
	}
	t, err := s.store.GetTaskByName(ctx, orgID, name)
	if errors.Is(err, postgres.ErrNotFound) {
		return fmt.Errorf("unknown task %q", name)
	}
	if err != nil {
		return errors.New("could not check task")
	}
	if !t.Enabled {
		return fmt.Errorf("task %q is disabled", name)
	}
	return nil
}

func taskViewMap(t postgres.Task) map[string]any {
	return map[string]any{
		"id": t.ID, "name": t.Name, "kind": t.Kind, "description": t.Description,
		"config": t.Config, "enabled": t.Enabled, "createdBy": t.CreatedBy, "createdAt": t.CreatedAt,
	}
}

func (s *Server) listTasks(ctx context.Context, c Caller, _ map[string]any) (any, error) {
	out := []map[string]any{}
	for _, b := range taskdef.Builtins {
		out = append(out, map[string]any{
			"name": b.Name, "kind": b.Kind, "description": b.Description, "payloadHint": b.PayloadHint, "enabled": true, "builtin": true,
		})
	}
	custom, err := s.store.ListTasks(ctx, c.OrgID)
	if err != nil {
		return nil, errors.New("could not list tasks")
	}
	for _, t := range custom {
		v := taskViewMap(t)
		v["builtin"] = false
		out = append(out, v)
	}
	return map[string]any{"tasks": out}, nil
}

func (s *Server) createTask(ctx context.Context, c Caller, args map[string]any) (any, error) {
	name, _ := args["name"].(string)
	desc, _ := args["description"].(string)
	rawCfg, _ := args["config"].(map[string]any)
	if rawCfg == nil {
		return nil, errors.New("config is required")
	}
	cfg := taskdef.HTTPConfig{}
	cfg.URL, _ = rawCfg["url"].(string)
	cfg.Method, _ = rawCfg["method"].(string)
	if timeout, err := optionalIntArg(rawCfg, "timeout_seconds"); err != nil {
		return nil, err
	} else {
		cfg.TimeoutSeconds = timeout
	}
	if rawHeaders, ok := rawCfg["headers"].(map[string]any); ok {
		cfg.Headers = map[string]string{}
		for k, v := range rawHeaders {
			str, ok := v.(string)
			if !ok {
				return nil, fmt.Errorf("header %q must be a string", k)
			}
			cfg.Headers[k] = str
		}
	}
	if err := taskdef.ValidateName(strings.TrimSpace(name)); err != nil {
		return nil, err
	}
	valid, err := taskdef.ValidateHTTPConfig(cfg)
	if err != nil {
		return nil, err
	}
	raw, _ := json.Marshal(valid)
	t, err := s.store.CreateTask(ctx, c.OrgID, strings.TrimSpace(name), "http", strings.TrimSpace(desc), raw, c.ActorType, c.ActorID)
	if errors.Is(err, postgres.ErrConflict) {
		return nil, errors.New("a task with this name already exists")
	}
	if err != nil {
		return nil, errors.New("could not create task")
	}
	return map[string]any{"task": taskViewMap(*t)}, nil
}

func (s *Server) deleteTask(ctx context.Context, c Caller, args map[string]any) (any, error) {
	id, _ := args["task_id"].(string)
	if _, err := uuid.Parse(id); err != nil {
		return nil, errors.New("task_id must be a UUID")
	}
	if err := s.store.DeleteTask(ctx, c.OrgID, id, c.ActorType, c.ActorID); errors.Is(err, postgres.ErrNotFound) {
		return nil, errors.New("task not found")
	} else if err != nil {
		return nil, errors.New("could not delete task")
	}
	return map[string]any{"ok": true}, nil
}

func (s *Server) createQueue(ctx context.Context, c Caller, args map[string]any) (any, error) {
	name, _ := args["name"].(string)
	q, err := s.store.CreateQueue(ctx, c.OrgID, name, c.ActorType, c.ActorID)
	if errors.Is(err, postgres.ErrInvalidState) {
		return nil, errors.New("name is required (80 characters max)")
	}
	if errors.Is(err, postgres.ErrConflict) {
		return nil, errors.New("a queue with this name already exists")
	}
	if err != nil {
		return nil, errors.New("could not create queue")
	}
	return map[string]any{"queue": q}, nil
}

func (s *Server) updateQueue(ctx context.Context, c Caller, args map[string]any) (any, error) {
	id, _ := args["queue_id"].(string)
	if _, err := uuid.Parse(id); err != nil {
		return nil, errors.New("queue_id must be a UUID")
	}
	name, _ := args["name"].(string)
	maxAttempts, ok := args["max_attempts"].(float64)
	if !ok || maxAttempts != float64(int(maxAttempts)) {
		return nil, errors.New("max_attempts must be an integer between 1 and 50")
	}
	q, err := s.store.UpdateQueue(ctx, c.OrgID, id, name, int(maxAttempts), c.ActorType, c.ActorID)
	if errors.Is(err, postgres.ErrNotFound) {
		return nil, errors.New("queue not found")
	}
	if errors.Is(err, postgres.ErrConflict) {
		return nil, errors.New("a queue with this name already exists")
	}
	if errors.Is(err, postgres.ErrInvalidState) {
		return nil, errors.New("name is required (80 characters max) and max_attempts must be between 1 and 50")
	}
	if err != nil {
		return nil, errors.New("could not update queue")
	}
	return map[string]any{"queue": q}, nil
}

func (s *Server) deleteQueue(ctx context.Context, c Caller, args map[string]any) (any, error) {
	id, _ := args["queue_id"].(string)
	if _, err := uuid.Parse(id); err != nil {
		return nil, errors.New("queue_id must be a UUID")
	}
	err := s.store.DeleteQueue(ctx, c.OrgID, id, c.ActorType, c.ActorID)
	if errors.Is(err, postgres.ErrNotFound) {
		return nil, errors.New("queue not found")
	}
	if errors.Is(err, postgres.ErrInvalidState) {
		return nil, errors.New("delete the queue's runs, schedules and batches first")
	}
	if err != nil {
		return nil, errors.New("could not delete queue")
	}
	return map[string]any{"ok": true}, nil
}

func (s *Server) updateSchedule(ctx context.Context, c Caller, args map[string]any) (any, error) {
	id, _ := args["schedule_id"].(string)
	if _, err := uuid.Parse(id); err != nil {
		return nil, errors.New("schedule_id must be a UUID")
	}
	name, _ := args["name"].(string)
	task, _ := args["task"].(string)
	cronExpr, _ := args["cron"].(string)
	timezone, _ := args["timezone"].(string)
	name, task, cronExpr = strings.TrimSpace(name), strings.TrimSpace(task), strings.TrimSpace(cronExpr)
	if name == "" || task == "" || cronExpr == "" {
		return nil, errors.New("name, task and cron are required")
	}
	if timezone == "" {
		timezone = "UTC"
	}
	if err := scheduling.Validate(cronExpr, timezone); err != nil {
		return nil, err
	}
	if err := s.taskCheck(ctx, c.OrgID, task); err != nil {
		return nil, err
	}
	payload, err := payloadArg(args, "payload", task)
	if err != nil {
		return nil, err
	}
	sc, err := s.store.UpdateSchedule(ctx, c.OrgID, id, name, task, cronExpr, timezone, payload, c.ActorType, c.ActorID)
	if errors.Is(err, postgres.ErrNotFound) {
		return nil, errors.New("schedule not found")
	}
	if err != nil {
		return nil, errors.New("could not update schedule")
	}
	return map[string]any{"schedule": sc}, nil
}

func (s *Server) deleteSchedule(ctx context.Context, c Caller, args map[string]any) (any, error) {
	id, _ := args["schedule_id"].(string)
	if _, err := uuid.Parse(id); err != nil {
		return nil, errors.New("schedule_id must be a UUID")
	}
	err := s.store.DeleteSchedule(ctx, c.OrgID, id, c.ActorType, c.ActorID)
	if errors.Is(err, postgres.ErrNotFound) {
		return nil, errors.New("schedule not found")
	}
	if err != nil {
		return nil, errors.New("could not delete schedule")
	}
	return map[string]any{"ok": true}, nil
}

func (s *Server) runScheduleNow(ctx context.Context, c Caller, args map[string]any) (any, error) {
	id, _ := args["schedule_id"].(string)
	if _, err := uuid.Parse(id); err != nil {
		return nil, errors.New("schedule_id must be a UUID")
	}
	sc, err := s.store.GetSchedule(ctx, c.OrgID, id)
	if errors.Is(err, postgres.ErrNotFound) {
		return nil, errors.New("schedule not found")
	}
	if err != nil {
		return nil, errors.New("could not load schedule")
	}
	if err := s.taskCheck(ctx, c.OrgID, sc.Task); err != nil {
		return nil, err
	}
	job, err := s.store.RunScheduleNow(ctx, c.OrgID, id, c.ActorType, c.ActorID)
	if err != nil {
		if msg := admissionError(err, "schedule not found"); msg != nil {
			return nil, msg
		}
		return nil, errors.New("could not run schedule")
	}
	return map[string]any{"run": job}, nil
}

func payloadArg(args map[string]any, key, task string) ([]byte, error) {
	v, ok := args[key]
	if !ok || v == nil {
		return nil, nil
	}
	var raw []byte
	switch value := v.(type) {
	case map[string]any:
		raw, _ = json.Marshal(value)
	case string:
		if task != "ai.generate" {
			return nil, fmt.Errorf("%s must be an object", key)
		}
		raw, _ = json.Marshal(value)
	default:
		return nil, fmt.Errorf("%s must be an object or text prompt", key)
	}
	normalized, err := taskdef.NormalizePayload(task, raw)
	if err != nil {
		return nil, err
	}
	return normalized, nil
}

func objectArg(args map[string]any, key string) ([]byte, error) {
	v, ok := args[key]
	if !ok || v == nil {
		return nil, nil
	}
	obj, ok := v.(map[string]any)
	if !ok {
		return nil, fmt.Errorf("%s must be an object", key)
	}
	b, err := json.Marshal(obj)
	if err != nil {
		return nil, fmt.Errorf("%s must be an object", key)
	}
	return b, nil
}

func intArgStrict(args map[string]any, key string) (int, bool) {
	v, ok := args[key]
	if !ok {
		return 0, true
	}
	f, ok := v.(float64)
	if !ok || f != float64(int(f)) || f < 1 || f > 720 {
		return 0, false
	}
	return int(f), true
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
