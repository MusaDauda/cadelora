package worker

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"

	"github.com/MusaDauda/cadelora/internal/config"
	"github.com/MusaDauda/cadelora/internal/sandbox"
	"github.com/MusaDauda/cadelora/internal/store/postgres"
)

type Job struct {
	AttemptID    string                         `json:"attemptId"`
	JobID        string                         `json:"jobId"`
	AttemptNo    int                            `json:"attemptNo"`
	FencingToken int64                          `json:"fencingToken"`
	Task         string                         `json:"task"`
	TaskKind     string                         `json:"taskKind,omitempty"`
	TaskConfig   json.RawMessage                `json:"taskConfig,omitempty"`
	OrgID        string                         `json:"orgId"`
	Payload      json.RawMessage                `json:"payload"`
	Log          func(level, line string) error `json:"-"`
}

type Handler interface {
	Handle(ctx context.Context, job Job) error
}

type HandlerFunc func(ctx context.Context, job Job) error

func (f HandlerFunc) Handle(ctx context.Context, job Job) error { return f(ctx, job) }

// TaskError carries a stable class for the attempt record so operators can
// filter failures without reading handler-specific messages.
type TaskError struct {
	Class string
	Err   error
}

func (e *TaskError) Error() string {
	if e.Err == nil {
		return e.Class
	}
	return fmt.Sprintf("%s: %v", e.Class, e.Err)
}

func (e *TaskError) Unwrap() error { return e.Err }

func ErrorClass(err error) string {
	var te *TaskError
	if errors.As(err, &te) && te.Class != "" {
		return te.Class
	}
	return "handler_error"
}

type Registry struct {
	handlers map[string]Handler
}

func NewRegistry() *Registry {
	return NewRegistryWithConfig(config.Config{})
}

type ArtifactFetcher interface {
	FetchArtifact(ctx context.Context, orgID, artifactID string) ([]byte, error)
}

type SandboxRunner interface {
	List(ctx context.Context, orgID string) ([]postgres.Sandbox, error)
	Get(ctx context.Context, orgID, id string) (*postgres.Sandbox, error)
	Create(ctx context.Context, orgID, actorType, actor string, in sandbox.CreateInput) (*postgres.Sandbox, error)
	Exec(ctx context.Context, orgID, actorType, actor, id, command string, timeoutSeconds int) (*sandbox.ExecResult, error)
	Delete(ctx context.Context, orgID, actorType, actor, id string) (*postgres.Sandbox, error)
}

func NewRegistryWithConfig(cfg config.Config) *Registry {
	return NewRegistryWithSandbox(cfg, nil)
}

func NewRegistryWithSandbox(cfg config.Config, sandboxes SandboxRunner) *Registry {
	return NewRegistryWithServices(cfg, sandboxes, nil)
}

func NewRegistryWithServices(cfg config.Config, sandboxes SandboxRunner, artifacts ArtifactFetcher) *Registry {
	r := &Registry{handlers: map[string]Handler{}}
	r.Register("echo", HandlerFunc(echoHandler))
	r.Register("sleep", HandlerFunc(sleepHandler))
	r.Register("webhook.deliver", HandlerFunc(webhookHandler))
	r.Register("http.request", HandlerFunc(httpRequestHandler))
	r.Register("email.send", emailHandler(cfg))
	r.Register("ai.generate", aiGenerateHandler(cfg))
	r.Register("notify", HandlerFunc(notifyHandler))
	r.Register("ai.embed", aiEmbedHandler(cfg))
	r.Register("sandbox.run", sandboxRunHandler(sandboxes))
	r.Register("file.transform", fileTransformHandler(artifacts))
	return r
}

func (r *Registry) Register(task string, h Handler) {
	r.handlers[task] = h
}

func (r *Registry) Dispatch(ctx context.Context, job Job) error {
	if job.TaskKind == "http" {
		return httpTaskHandler(ctx, job)
	}
	h, ok := r.handlers[job.Task]
	if !ok {
		return &TaskError{Class: "unknown_task", Err: fmt.Errorf("no handler registered for %q", job.Task)}
	}
	return h.Handle(ctx, job)
}
