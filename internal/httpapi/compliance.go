package httpapi

import (
	"net/http"
	"strings"

	"errors"
	"github.com/MusaDauda/cadelora/internal/auth"
	"github.com/MusaDauda/cadelora/internal/store/postgres"
)

func requireAdminSession(w http.ResponseWriter, r *http.Request) (auth.Principal, bool) {
	p, _ := auth.FromContext(r.Context())
	if isAPIKeyPrincipal(p) || strings.HasPrefix(p.UserID, "oauth:") || !isAdmin(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Only workspace owners and admins can manage compliance data.")
		return p, false
	}
	return p, true
}

func (s *Server) exportWorkspace(w http.ResponseWriter, r *http.Request) {
	p, ok := requireAdminSession(w, r)
	if !ok {
		return
	}
	export, err := s.store.ExportWorkspace(r.Context(), p.OrgID)
	if err != nil {
		if errors.Is(err, postgres.ErrNotFound) {
			writeError(w, 404, "workspace not found")
			return
		}
		writeInternalError(w, err)
		return
	}
	_ = s.store.RecordAudit(r.Context(), p.OrgID, "user", p.UserID, "org.exported", "org", p.OrgID, map[string]any{"jobs": len(export.Jobs)})
	w.Header().Set("Content-Disposition", `attachment; filename="cadelora-workspace-export.json"`)
	writeJSON(w, 200, export)
}

func (s *Server) eraseWorkspace(w http.ResponseWriter, r *http.Request) {
	p, ok := requireAdminSession(w, r)
	if !ok {
		return
	}
	var req struct {
		Confirm string `json:"confirm"`
		Reason  string `json:"reason"`
	}
	if !decodeJSON(w, r, &req) {
		return
	}
	if req.Confirm != "ERASE WORKSPACE" {
		writeError(w, 400, "confirm must be ERASE WORKSPACE")
		return
	}
	counts, err := s.store.EraseWorkspace(r.Context(), p.OrgID)
	if errors.Is(err, postgres.ErrNotFound) {
		writeError(w, 404, "workspace not found")
		return
	}
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"erased": counts})
}
