package httpapi

import (
	"encoding/json"
	"net/http"
	"strings"

	"github.com/MusaDauda/cadelora-/internal/config"
	"github.com/MusaDauda/cadelora-/internal/store/postgres"
)

type Server struct {
	cfg   config.Config
	store *postgres.Store
	mux   *http.ServeMux
}

func New(cfg config.Config, store *postgres.Store) *Server {
	s := &Server{cfg: cfg, store: store, mux: http.NewServeMux()}
	s.routes()
	return s
}

func (s *Server) Handler() http.Handler { return cors(s.mux) }

func (s *Server) routes() {
	s.mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, 200, map[string]any{"ok": true, "service": "cadelora-api"})
	})
	s.mux.HandleFunc("GET /api/v1/status", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, 200, map[string]any{
			"status": "operational",
			"storageProvider": s.cfg.StorageProvider,
			"sandboxesEnabled": s.cfg.SandboxesEnabled,
			"sandboxProvider": s.cfg.SandboxProvider,
			"aiModel": s.cfg.FireworksModel,
		})
	})
	s.mux.HandleFunc("GET /api/v1/jobs", s.listJobs)
	s.mux.HandleFunc("POST /api/v1/jobs", s.createJob)
	s.mux.HandleFunc("GET /api/v1/jobs/{id}", s.getJob)
	s.mux.HandleFunc("GET /api/v1/actions", s.listActions)
	s.mux.HandleFunc("POST /api/v1/actions/{id}/resolve", s.resolveAction)
}

func (s *Server) listJobs(w http.ResponseWriter, r *http.Request) {
	org := r.URL.Query().Get("orgId")
	jobs, err := s.store.ListJobs(r.Context(), org, 100)
	if err != nil { writeError(w, 500, err.Error()); return }
	writeJSON(w, 200, map[string]any{"jobs": jobs})
}

func (s *Server) getJob(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	job, err := s.store.GetJob(r.Context(), id)
	if err != nil { writeError(w, 500, err.Error()); return }
	if job == nil { writeError(w, 404, "job not found"); return }
	attempts, err := s.store.ListAttempts(r.Context(), id)
	if err != nil { writeError(w, 500, err.Error()); return }
	writeJSON(w, 200, map[string]any{"job": job, "attempts": attempts})
}

func (s *Server) createJob(w http.ResponseWriter, r *http.Request) {
	var req struct {
		OrgID string `json:"orgId"`
		QueueID string `json:"queueId"`
		Task string `json:"task"`
		Payload json.RawMessage `json:"payload"`
		IdempotencyKey string `json:"idempotencyKey"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil { writeError(w, 400, "invalid json"); return }
	if req.OrgID == "" || req.QueueID == "" || req.Task == "" { writeError(w, 400, "orgId, queueId and task are required"); return }
	job, err := s.store.CreateJob(r.Context(), req.OrgID, req.QueueID, req.Task, req.Payload, req.IdempotencyKey)
	if err != nil { writeError(w, 500, err.Error()); return }
	writeJSON(w, 201, job)
}

func (s *Server) listActions(w http.ResponseWriter, r *http.Request) {
	actions, err := s.store.ListActions(r.Context(), r.URL.Query().Get("orgId"))
	if err != nil { writeError(w, 500, err.Error()); return }
	writeJSON(w, 200, map[string]any{"actions": actions})
}

func (s *Server) resolveAction(w http.ResponseWriter, r *http.Request) {
	var req struct { Resolution string `json:"resolution"`; Actor string `json:"actor"`; Reason string `json:"reason"` }
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil { writeError(w, 400, "invalid json"); return }
	if req.Resolution != "applied" && req.Resolution != "absent" { writeError(w, 400, "resolution must be applied or absent"); return }
	if len(strings.TrimSpace(req.Reason)) < 4 { writeError(w, 400, "reason is required"); return }
	action, err := s.store.ResolveAction(r.Context(), r.PathValue("id"), req.Resolution, req.Actor, req.Reason)
	if err != nil { writeError(w, 500, err.Error()); return }
	if action == nil { writeError(w, 404, "action not found"); return }
	writeJSON(w, 200, action)
}

func cors(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
		if r.Method == http.MethodOptions { w.WriteHeader(204); return }
		next.ServeHTTP(w, r)
	})
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(v)
}
func writeError(w http.ResponseWriter, status int, msg string) { writeJSON(w, status, map[string]any{"error": msg}) }
