package httpapi

import (
	"errors"
	"io"
	"net/http"
	"path"
	"strconv"
	"strings"
	"time"

	"github.com/MusaDauda/cadelora/internal/auth"
	"github.com/MusaDauda/cadelora/internal/sandbox"
	"github.com/MusaDauda/cadelora/internal/store/postgres"
	"github.com/google/uuid"
)

func sandboxJSON(sb postgres.Sandbox) map[string]any {
	end := time.Now()
	if sb.DeletedAt != nil {
		end = *sb.DeletedAt
	} else if sb.StoppedAt != nil {
		end = *sb.StoppedAt
	}
	durationSeconds := int64(end.Sub(sb.CreatedAt).Seconds())
	if durationSeconds < 0 {
		durationSeconds = 0
	}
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
		"stoppedAt":          sb.StoppedAt,
		"deletedAt":          sb.DeletedAt,
		"deletedBy":          sb.DeletedBy,
		"meteredVcpuSeconds": sb.MeteredVCPUSeconds,
		"meteredCostCents":   sb.MeteredCostCents,
		"durationSeconds":    durationSeconds,
		"costUsd":            float64(sb.MeteredCostCents) / 100,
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

func (s *Server) listSandboxHistory(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	rows, err := s.sandboxes.History(r.Context(), p.OrgID)
	if err != nil {
		s.writeSandboxError(w, err)
		return
	}
	out := make([]map[string]any, 0, len(rows))
	for _, sb := range rows {
		out = append(out, sandboxJSON(sb))
	}
	writeJSON(w, 200, map[string]any{"sandboxes": out})
}

func (s *Server) getSandboxHistory(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	id := r.PathValue("id")
	if _, err := uuid.Parse(id); err != nil {
		writeError(w, 400, "invalid sandbox id")
		return
	}
	row, err := s.sandboxes.HistoryGet(r.Context(), p.OrgID, id)
	if err != nil {
		s.writeSandboxError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"sandbox": sandboxJSON(*row)})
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

func (s *Server) listSandboxFiles(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	id := r.PathValue("id")
	if _, err := uuid.Parse(id); err != nil {
		writeError(w, 400, "invalid sandbox id")
		return
	}
	files, err := s.sandboxes.ListFiles(r.Context(), p.OrgID, id, r.URL.Query().Get("path"))
	if err != nil {
		s.writeSandboxError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"files": files})
}

func (s *Server) uploadSandboxFile(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if !canOperate(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Your role cannot upload files to sandboxes.")
		return
	}
	id := r.PathValue("id")
	if _, err := uuid.Parse(id); err != nil {
		writeError(w, 400, "invalid sandbox id")
		return
	}
	body, err := io.ReadAll(io.LimitReader(r.Body, (1<<20)+1))
	if err != nil {
		writeError(w, 400, "could not read upload")
		return
	}
	if len(body) > 1<<20 {
		writeErrorCode(w, 413, "FILE_TOO_LARGE", "Files are limited to 1 MiB.")
		return
	}
	file, err := s.sandboxes.UploadFile(r.Context(), p.OrgID, actorTypeFor(p), actorIDFor(p), id, r.URL.Query().Get("path"), body)
	if err != nil {
		s.writeSandboxError(w, err)
		return
	}
	writeJSON(w, 201, map[string]any{"file": file})
}

func (s *Server) downloadSandboxFile(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	id := r.PathValue("id")
	if _, err := uuid.Parse(id); err != nil {
		writeError(w, 400, "invalid sandbox id")
		return
	}
	filePath := r.URL.Query().Get("path")
	data, err := s.sandboxes.DownloadFile(r.Context(), p.OrgID, id, filePath)
	if err != nil {
		s.writeSandboxError(w, err)
		return
	}
	w.Header().Set("Content-Type", "application/octet-stream")
	w.Header().Set("X-Content-Type-Options", "nosniff")
	w.Header().Set("Content-Disposition", `attachment; filename="`+path.Base(filePath)+`"`)
	w.WriteHeader(200)
	_, _ = w.Write(data)
}

func (s *Server) deleteSandboxFile(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if !canOperate(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Your role cannot delete sandbox files.")
		return
	}
	id := r.PathValue("id")
	if _, err := uuid.Parse(id); err != nil {
		writeError(w, 400, "invalid sandbox id")
		return
	}
	if err := s.sandboxes.DeleteFile(r.Context(), p.OrgID, actorTypeFor(p), actorIDFor(p), id, r.URL.Query().Get("path")); err != nil {
		s.writeSandboxError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"ok": true})
}

func (s *Server) listSandboxPorts(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	id := r.PathValue("id")
	if _, err := uuid.Parse(id); err != nil {
		writeError(w, 400, "invalid sandbox id")
		return
	}
	ports, err := s.sandboxes.ListPorts(r.Context(), p.OrgID, id)
	if err != nil {
		s.writeSandboxError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"ports": ports})
}

func (s *Server) exposeSandboxPort(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if !canOperate(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Your role cannot expose sandbox ports.")
		return
	}
	id := r.PathValue("id")
	if _, err := uuid.Parse(id); err != nil {
		writeError(w, 400, "invalid sandbox id")
		return
	}
	var req struct {
		Port int `json:"port"`
	}
	if !decodeJSON(w, r, &req) {
		return
	}
	port, err := s.sandboxes.ExposePort(r.Context(), p.OrgID, actorTypeFor(p), actorIDFor(p), id, req.Port)
	if err != nil {
		s.writeSandboxError(w, err)
		return
	}
	writeJSON(w, 201, map[string]any{"port": port})
}

func (s *Server) unexposeSandboxPort(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if !canOperate(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Your role cannot change sandbox ports.")
		return
	}
	id := r.PathValue("id")
	if _, err := uuid.Parse(id); err != nil {
		writeError(w, 400, "invalid sandbox id")
		return
	}
	port, err := strconv.Atoi(strings.TrimSpace(r.PathValue("port")))
	if err != nil {
		writeError(w, 400, "invalid port")
		return
	}
	if err := s.sandboxes.UnexposePort(r.Context(), p.OrgID, actorTypeFor(p), actorIDFor(p), id, port); err != nil {
		s.writeSandboxError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"ok": true})
}
