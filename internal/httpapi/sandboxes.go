package httpapi

import (
	"errors"
	"net/http"

	"github.com/MusaDauda/cadelora/internal/auth"
	"github.com/MusaDauda/cadelora/internal/sandbox"
	"github.com/MusaDauda/cadelora/internal/store/postgres"
	"github.com/google/uuid"
)

func sandboxJSON(sb postgres.Sandbox) map[string]any {
	return map[string]any{
		"id":                 sb.ID,
		"name":               sb.Name,
		"status":             sb.Status,
		"baseImage":          sb.BaseImage,
		"vcpuCount":          sb.VCPUCount,
		"memSizeMiB":         sb.MemSizeMiB,
		"region":             sb.Region,
		"createdBy":          sb.CreatedBy,
		"createdAt":          sb.CreatedAt,
		"updatedAt":          sb.UpdatedAt,
		"lastActiveAt":       sb.LastActiveAt,
		"estimatedHourlyUsd": sandbox.HourlyUSD(sb.VCPUCount, sb.MemSizeMiB),
	}
}

func (s *Server) writeSandboxError(w http.ResponseWriter, err error) {
	var ve sandbox.ValidationError
	switch {
	case errors.As(err, &ve):
		writeError(w, 400, ve.Message)
	case errors.Is(err, sandbox.ErrNotConfigured):
		writeErrorCode(w, 503, "SANDBOXES_NOT_CONFIGURED", "Sandboxes are not configured for this deployment.")
	case errors.Is(err, sandbox.ErrNotFound):
		writeError(w, 404, "sandbox not found")
	case errors.Is(err, sandbox.ErrCapExceeded):
		writeErrorCode(w, 409, "SANDBOX_LIMIT", "This workspace already has the maximum number of active sandboxes.")
	case errors.Is(err, sandbox.ErrBudget):
		writeErrorCode(w, 402, "SANDBOX_BUDGET_LIMIT", "Monthly usage or spend limit reached. New sandbox work is paused.")
	case errors.Is(err, sandbox.ErrUnavailable):
		writeErrorCode(w, 503, "SANDBOX_UNAVAILABLE", "The sandbox provider is unavailable. Try again shortly.")
	default:
		writeInternalError(w, err)
	}
}

func (s *Server) listSandboxes(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if s.sandboxes.Provider == nil {
		writeJSON(w, 200, map[string]any{"sandboxes": []any{}, "configured": false})
		return
	}
	rows, err := s.sandboxes.List(r.Context(), p.OrgID)
	if err != nil {
		s.writeSandboxError(w, err)
		return
	}
	out := make([]map[string]any, 0, len(rows))
	for _, sb := range rows {
		out = append(out, sandboxJSON(sb))
	}
	writeJSON(w, 200, map[string]any{"sandboxes": out, "configured": true})
}

func (s *Server) createSandbox(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if !canOperate(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Your role cannot create sandboxes.")
		return
	}
	if !s.allow(w, r, "sandbox-create:"+p.OrgID, 20.0/60, 20) {
		return
	}
	var req struct {
		Name       string `json:"name"`
		BaseImage  string `json:"baseImage"`
		VCPUCount  int    `json:"vcpuCount"`
		MemSizeMiB int    `json:"memSizeMiB"`
	}
	if !decodeJSON(w, r, &req) {
		return
	}
	row, err := s.sandboxes.Create(r.Context(), p.OrgID, actorTypeFor(p), actorIDFor(p), sandbox.CreateInput{
		Name: req.Name, BaseImage: req.BaseImage, VCPUCount: req.VCPUCount, MemSizeMiB: req.MemSizeMiB,
	})
	if err != nil {
		s.writeSandboxError(w, err)
		return
	}
	writeJSON(w, 201, map[string]any{"sandbox": sandboxJSON(*row)})
}

func (s *Server) getSandbox(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	id := r.PathValue("id")
	if _, err := uuid.Parse(id); err != nil {
		writeError(w, 400, "invalid sandbox id")
		return
	}
	row, err := s.sandboxes.Get(r.Context(), p.OrgID, id)
	if err != nil {
		s.writeSandboxError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"sandbox": sandboxJSON(*row)})
}

func (s *Server) pauseSandbox(w http.ResponseWriter, r *http.Request) {
	s.setSandboxAction(w, r, "pause")
}

func (s *Server) resumeSandbox(w http.ResponseWriter, r *http.Request) {
	s.setSandboxAction(w, r, "resume")
}

func (s *Server) stopSandbox(w http.ResponseWriter, r *http.Request) {
	s.setSandboxAction(w, r, "stop")
}

func (s *Server) setSandboxAction(w http.ResponseWriter, r *http.Request, verb string) {
	p, _ := auth.FromContext(r.Context())
	if !canOperate(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Your role cannot change sandboxes.")
		return
	}
	id := r.PathValue("id")
	if _, err := uuid.Parse(id); err != nil {
		writeError(w, 400, "invalid sandbox id")
		return
	}
	var row *postgres.Sandbox
	var err error
	switch verb {
	case "pause":
		row, err = s.sandboxes.Pause(r.Context(), p.OrgID, actorTypeFor(p), actorIDFor(p), id)
	case "resume":
		row, err = s.sandboxes.Resume(r.Context(), p.OrgID, actorTypeFor(p), actorIDFor(p), id)
	case "stop":
		row, err = s.sandboxes.Stop(r.Context(), p.OrgID, actorTypeFor(p), actorIDFor(p), id)
	}
	if err != nil {
		s.writeSandboxError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"sandbox": sandboxJSON(*row)})
}

func (s *Server) deleteSandbox(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if isAPIKeyPrincipal(p) || !isOperator(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Only operators and admins can delete sandboxes.")
		return
	}
	id := r.PathValue("id")
	if _, err := uuid.Parse(id); err != nil {
		writeError(w, 400, "invalid sandbox id")
		return
	}
	row, err := s.sandboxes.Delete(r.Context(), p.OrgID, actorTypeFor(p), actorIDFor(p), id)
	if err != nil {
		s.writeSandboxError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"sandbox": sandboxJSON(*row)})
}

func (s *Server) getSandboxUsage(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	id := r.PathValue("id")
	if _, err := uuid.Parse(id); err != nil {
		writeError(w, 400, "invalid sandbox id")
		return
	}
	usage, err := s.sandboxes.Usage(r.Context(), p.OrgID, id)
	if err != nil {
		s.writeSandboxError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"usage": usage})
}

func (s *Server) execSandbox(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if !canOperate(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Your role cannot run commands in sandboxes.")
		return
	}
	if !s.allow(w, r, "sandbox-exec:"+p.OrgID, 60.0/60, 60) {
		return
	}
	id := r.PathValue("id")
	if _, err := uuid.Parse(id); err != nil {
		writeError(w, 400, "invalid sandbox id")
		return
	}
	var req struct {
		Command        string `json:"command"`
		TimeoutSeconds int    `json:"timeoutSeconds"`
	}
	if !decodeJSON(w, r, &req) {
		return
	}
	result, err := s.sandboxes.Exec(r.Context(), p.OrgID, actorTypeFor(p), actorIDFor(p), id, req.Command, req.TimeoutSeconds)
	if err != nil {
		s.writeSandboxError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"exec": result})
}
