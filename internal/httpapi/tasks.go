package httpapi

import (
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"strings"
	"time"

	"github.com/MusaDauda/cadelora/internal/auth"
	"github.com/MusaDauda/cadelora/internal/scheduling"
	"github.com/MusaDauda/cadelora/internal/store/postgres"
	"github.com/MusaDauda/cadelora/internal/taskdef"
	"github.com/google/uuid"
)

type taskView struct {
	ID          string          `json:"id,omitempty"`
	Name        string          `json:"name"`
	Kind        string          `json:"kind"`
	Description string          `json:"description"`
	PayloadHint string          `json:"payloadHint,omitempty"`
	Config      json.RawMessage `json:"config,omitempty"`
	Enabled     bool            `json:"enabled"`
	Builtin     bool            `json:"builtin"`
	CreatedBy   string          `json:"createdBy,omitempty"`
	CreatedAt   *time.Time      `json:"createdAt,omitempty"`
	UpdatedAt   *time.Time      `json:"updatedAt,omitempty"`
}

func customTaskView(t postgres.Task) taskView {
	return taskView{
		ID: t.ID, Name: t.Name, Kind: t.Kind, Description: t.Description, Config: t.Config,
		Enabled: t.Enabled, Builtin: false, CreatedBy: t.CreatedBy, CreatedAt: &t.CreatedAt, UpdatedAt: &t.UpdatedAt,
	}
}

func (s *Server) taskError(r *http.Request, orgID, name string) (string, error) {
	name = strings.TrimSpace(name)
	if name == "" {
		return "task is required", nil
	}
	if taskdef.IsBuiltin(name) {
		return "", nil
	}
	t, err := s.store.GetTaskByName(r.Context(), orgID, name)
	if errors.Is(err, postgres.ErrNotFound) {
		return fmt.Sprintf("unknown task %q", name), nil
	}
	if err != nil {
		return "", err
	}
	if !t.Enabled {
		return fmt.Sprintf("task %q is disabled", name), nil
	}
	return "", nil
}

func (s *Server) listTasks(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	views := make([]taskView, 0, len(taskdef.Builtins)+4)
	for _, b := range taskdef.Builtins {
		views = append(views, taskView{Name: b.Name, Kind: b.Kind, Description: b.Description, PayloadHint: b.PayloadHint, Enabled: true, Builtin: true})
	}
	custom, err := s.store.ListTasks(r.Context(), p.OrgID)
	if err != nil {
		writeInternalError(w, err)
		return
	}
	for _, t := range custom {
		views = append(views, customTaskView(t))
	}
	writeJSON(w, 200, map[string]any{"tasks": views})
}

func (s *Server) createTask(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if !canOperate(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Your role cannot create tasks.")
		return
	}
	var req struct {
		Name        string             `json:"name"`
		Kind        string             `json:"kind"`
		Description string             `json:"description"`
		Config      taskdef.HTTPConfig `json:"config"`
	}
	if !decodeJSON(w, r, &req) {
		return
	}
	name := strings.TrimSpace(req.Name)
	if err := taskdef.ValidateName(name); err != nil {
		writeError(w, 400, err.Error())
		return
	}
	kind := strings.TrimSpace(req.Kind)
	if kind == "" {
		kind = "http"
	}
	if kind != "http" {
		writeError(w, 400, "kind must be http")
		return
	}
	cfg, err := taskdef.ValidateHTTPConfig(req.Config)
	if err != nil {
		writeError(w, 400, err.Error())
		return
	}
	raw, _ := json.Marshal(cfg)
	t, err := s.store.CreateTask(r.Context(), p.OrgID, name, kind, strings.TrimSpace(req.Description), raw, actorTypeFor(p), actorIDFor(p))
	if errors.Is(err, postgres.ErrConflict) {
		writeError(w, 409, "a task with this name already exists")
		return
	}
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 201, map[string]any{"task": customTaskView(*t)})
}

func (s *Server) updateTask(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if !canOperate(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Your role cannot change tasks.")
		return
	}
	id := r.PathValue("id")
	if _, err := uuid.Parse(id); err != nil {
		writeError(w, 400, "invalid task id")
		return
	}
	existing, err := s.store.GetTask(r.Context(), p.OrgID, id)
	if errors.Is(err, postgres.ErrNotFound) {
		writeError(w, 404, "task not found")
		return
	}
	if err != nil {
		writeInternalError(w, err)
		return
	}
	var req struct {
		Description *string             `json:"description"`
		Config      *taskdef.HTTPConfig `json:"config"`
		Enabled     *bool               `json:"enabled"`
	}
	if !decodeJSON(w, r, &req) {
		return
	}
	description := existing.Description
	if req.Description != nil {
		description = strings.TrimSpace(*req.Description)
	}
	cfg := taskdef.HTTPConfig{}
	if req.Config != nil {
		cfg = *req.Config
	} else if len(existing.Config) > 0 {
		_ = json.Unmarshal(existing.Config, &cfg)
	}
	validCfg, err := taskdef.ValidateHTTPConfig(cfg)
	if err != nil {
		writeError(w, 400, err.Error())
		return
	}
	enabled := existing.Enabled
	if req.Enabled != nil {
		enabled = *req.Enabled
	}
	raw, _ := json.Marshal(validCfg)
	t, err := s.store.UpdateTask(r.Context(), p.OrgID, id, description, raw, enabled, actorTypeFor(p), actorIDFor(p))
	if errors.Is(err, postgres.ErrNotFound) {
		writeError(w, 404, "task not found")
		return
	}
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"task": customTaskView(*t)})
}

func (s *Server) deleteTask(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if !canOperate(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Your role cannot delete tasks.")
		return
	}
	id := r.PathValue("id")
	if _, err := uuid.Parse(id); err != nil {
		writeError(w, 400, "invalid task id")
		return
	}
	err := s.store.DeleteTask(r.Context(), p.OrgID, id, actorTypeFor(p), actorIDFor(p))
	if errors.Is(err, postgres.ErrNotFound) {
		writeError(w, 404, "task not found")
		return
	}
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"ok": true})
}

func (s *Server) previewSchedule(w http.ResponseWriter, r *http.Request) {
	var req struct {
		Cron     string `json:"cron"`
		Timezone string `json:"timezone"`
		Count    int    `json:"count"`
	}
	if !decodeJSON(w, r, &req) {
		return
	}
	timezone := strings.TrimSpace(req.Timezone)
	if timezone == "" {
		timezone = "UTC"
	}
	if err := scheduling.Validate(req.Cron, timezone); err != nil {
		writeError(w, 400, err.Error())
		return
	}
	count := req.Count
	if count <= 0 || count > 10 {
		count = 5
	}
	next := time.Now().UTC()
	runs := make([]time.Time, 0, count)
	for i := 0; i < count; i++ {
		var err error
		next, err = scheduling.NextRun(next, req.Cron, timezone)
		if err != nil {
			writeError(w, 400, err.Error())
			return
		}
		runs = append(runs, next)
	}
	writeJSON(w, 200, map[string]any{"cron": req.Cron, "timezone": timezone, "nextRuns": runs})
}
