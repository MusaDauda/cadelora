package worker

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"

	"github.com/MusaDauda/cadelora/internal/config"
)

type Job struct {
	AttemptID    string                         `json:"attemptId"`
	JobID        string                         `json:"jobId"`
	AttemptNo    int                            `json:"attemptNo"`
	FencingToken int64                          `json:"fencingToken"`
	Task         string                         `json:"task"`
	TaskKind     string                         `json:"taskKind,omitempty"`
	TaskConfig   json.RawMessage                `json:"taskConfig,omitempty"`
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

func NewRegistryWithConfig(cfg config.Config) *Registry {
	r := &Registry{handlers: map[string]Handler{}}
	r.Register("echo", HandlerFunc(echoHandler))
	r.Register("sleep", HandlerFunc(sleepHandler))
	r.Register("webhook.deliver", HandlerFunc(webhookHandler))
	r.Register("http.request", HandlerFunc(httpRequestHandler))
	r.Register("email.send", emailHandler(cfg))
	r.Register("ai.generate", aiGenerateHandler(cfg))
	r.Register("notify", HandlerFunc(notifyHandler))
	r.Register("ai.embed", aiEmbedHandler(cfg))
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
