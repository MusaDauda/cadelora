package httpapi

import (
	"encoding/json"
	"errors"
	"net/http"
	"strings"
	"time"

	"github.com/MusaDauda/cadelora-/internal/assistant"
	"github.com/MusaDauda/cadelora-/internal/billing"
	"github.com/MusaDauda/cadelora-/internal/config"
	"github.com/MusaDauda/cadelora-/internal/fireworks"
	"github.com/MusaDauda/cadelora-/internal/store/postgres"
)

type Server struct {
	cfg       config.Config
	store     *postgres.Store
	assistant *assistant.Service
	mux       *http.ServeMux
}

func New(cfg config.Config, store *postgres.Store) *Server {
	client := fireworks.New(cfg.FireworksBaseURL, cfg.FireworksAPIKey, cfg.FireworksModel)
	s := &Server{cfg: cfg, store: store, assistant: assistant.New(store, client), mux: http.NewServeMux()}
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
			"status":           "operational",
			"storageProvider":  s.cfg.StorageProvider,
			"sandboxesEnabled": s.cfg.SandboxesEnabled,
			"sandboxProvider":  s.cfg.SandboxProvider,
			"aiModel":          s.cfg.FireworksModel,
		})
	})
	s.mux.HandleFunc("GET /api/v1/jobs", s.listJobs)
	s.mux.HandleFunc("POST /api/v1/jobs", s.createJob)
	s.mux.HandleFunc("GET /api/v1/jobs/{id}", s.getJob)
	s.mux.HandleFunc("GET /api/v1/actions", s.listActions)
	s.mux.HandleFunc("POST /api/v1/jobs/{id}/actions", s.createAction)
	s.mux.HandleFunc("POST /api/v1/actions/{id}/resolve", s.resolveAction)
	s.mux.HandleFunc("POST /api/v1/runs/{id}/ask", s.askRun)
	s.mux.HandleFunc("POST /api/v1/workers/claim", s.claimWork)
	s.mux.HandleFunc("POST /api/v1/attempts/{id}/start", s.startAttempt)
	s.mux.HandleFunc("POST /api/v1/attempts/{id}/heartbeat", s.heartbeat)
	s.mux.HandleFunc("POST /api/v1/attempts/{id}/complete", s.completeAttempt)
}

func (s *Server) listJobs(w http.ResponseWriter, r *http.Request) {
	org := r.URL.Query().Get("orgId")
	jobs, err := s.store.ListJobs(r.Context(), org, 100)
	if err != nil {
		writeError(w, 500, err.Error())
		return
	}
	writeJSON(w, 200, map[string]any{"jobs": jobs})
}

func (s *Server) getJob(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	job, err := s.store.GetJob(r.Context(), id)
	if err != nil {
		writeError(w, 500, err.Error())
		return
	}
	if job == nil {
		writeError(w, 404, "job not found")
		return
	}
	attempts, err := s.store.ListAttempts(r.Context(), id)
	if err != nil {
		writeError(w, 500, err.Error())
		return
	}
	writeJSON(w, 200, map[string]any{"job": job, "attempts": attempts})
}

func (s *Server) createJob(w http.ResponseWriter, r *http.Request) {
	var req struct {
		OrgID          string          `json:"orgId"`
		QueueID        string          `json:"queueId"`
		Task           string          `json:"task"`
		Payload        json.RawMessage `json:"payload"`
		IdempotencyKey string          `json:"idempotencyKey"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, 400, "invalid json")
		return
	}
	if req.OrgID == "" || req.QueueID == "" || req.Task == "" {
		writeError(w, 400, "orgId, queueId and task are required")
		return
	}
	job, err := s.store.AdmitJob(r.Context(), req.OrgID, req.QueueID, req.Task, req.Payload, req.IdempotencyKey)
	if errors.Is(err, billing.ErrLimitReached) {
		writeErrorCode(w, 402, "RUN_BUDGET_LIMIT_REACHED", "Monthly usage or spend limit reached. New runs are paused.")
		return
	}
	if errors.Is(err, billing.ErrBlocked) {
		writeErrorCode(w, 403, "RUN_BUDGET_BLOCKED", "This workspace cannot run work while billing is on hold.")
		return
	}
	if err != nil {
		writeError(w, 500, err.Error())
		return
	}
	writeJSON(w, 201, job)
}

func (s *Server) listActions(w http.ResponseWriter, r *http.Request) {
	actions, err := s.store.ListActions(r.Context(), r.URL.Query().Get("orgId"))
	if err != nil {
		writeError(w, 500, err.Error())
		return
	}
	writeJSON(w, 200, map[string]any{"actions": actions})
}

func (s *Server) createAction(w http.ResponseWriter, r *http.Request) {
	var req struct {
		ActionKey string          `json:"actionKey"`
		Kind      string          `json:"kind"`
		Summary   string          `json:"summary"`
		Evidence  json.RawMessage `json:"evidence"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, 400, "invalid json")
		return
	}
	if req.ActionKey == "" || req.Kind == "" {
		writeError(w, 400, "actionKey and kind are required")
		return
	}
	action, err := s.store.CreateAction(r.Context(), r.PathValue("id"), req.ActionKey, req.Kind, req.Summary, req.Evidence)
	if errors.Is(err, postgres.ErrNotFound) {
		writeError(w, 404, "job not found")
		return
	}
	if err != nil {
		writeError(w, 500, err.Error())
		return
	}
	writeJSON(w, 201, action)
}

func (s *Server) resolveAction(w http.ResponseWriter, r *http.Request) {
	var req struct {
		Resolution string `json:"resolution"`
		Actor      string `json:"actor"`
		Reason     string `json:"reason"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, 400, "invalid json")
		return
	}
	if req.Resolution != "applied" && req.Resolution != "absent" {
		writeError(w, 400, "resolution must be applied or absent")
		return
	}
	if len(strings.TrimSpace(req.Reason)) < 4 {
		writeError(w, 400, "reason is required")
		return
	}
	action, err := s.store.ResolveAction(r.Context(), r.PathValue("id"), req.Resolution, req.Actor, req.Reason)
	if errors.Is(err, postgres.ErrInvalidState) {
		writeErrorCode(w, 409, "ACTION_ALREADY_RESOLVED", "This action has already been resolved.")
		return
	}
	if err != nil {
		writeError(w, 500, err.Error())
		return
	}
	if action == nil {
		writeError(w, 404, "action not found")
		return
	}
	writeJSON(w, 200, action)
}

func (s *Server) claimWork(w http.ResponseWriter, r *http.Request) {
	var req struct {
		QueueID      string `json:"queueId"`
		WorkerID     string `json:"workerId"`
		LeaseSeconds int    `json:"leaseSeconds"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, 400, "invalid json")
		return
	}
	if req.QueueID == "" || req.WorkerID == "" {
		writeError(w, 400, "queueId and workerId are required")
		return
	}
	lease := time.Duration(req.LeaseSeconds) * time.Second
	if lease <= 0 {
		lease = 60 * time.Second
	}
	a, err := s.store.ClaimWork(r.Context(), req.QueueID, req.WorkerID, lease)
	if errors.Is(err, postgres.ErrNoWork) {
		writeJSON(w, 200, map[string]any{"work": nil})
		return
	}
	if errors.Is(err, billing.ErrLimitReached) || errors.Is(err, billing.ErrConcurrencyLimit) || errors.Is(err, billing.ErrBlocked) {
		writeJSON(w, 200, map[string]any{"work": nil, "reason": err.Error()})
		return
	}
	if err != nil {
		writeError(w, 500, err.Error())
		return
	}
	writeJSON(w, 200, map[string]any{"work": a})
}

func (s *Server) startAttempt(w http.ResponseWriter, r *http.Request) {
	var req struct {
		FencingToken int64 `json:"fencingToken"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, 400, "invalid json")
		return
	}
	err := s.store.StartAttempt(r.Context(), r.PathValue("id"), req.FencingToken)
	if errors.Is(err, postgres.ErrStaleFence) || errors.Is(err, postgres.ErrInvalidState) {
		writeError(w, 409, err.Error())
		return
	}
	if errors.Is(err, postgres.ErrNotFound) {
		writeError(w, 404, "attempt not found")
		return
	}
	if err != nil {
		writeError(w, 500, err.Error())
		return
	}
	writeJSON(w, 200, map[string]any{"ok": true})
}

func (s *Server) heartbeat(w http.ResponseWriter, r *http.Request) {
	var req struct {
		FencingToken int64 `json:"fencingToken"`
		LeaseSeconds int   `json:"leaseSeconds"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, 400, "invalid json")
		return
	}
	lease := time.Duration(req.LeaseSeconds) * time.Second
	if lease <= 0 {
		lease = 60 * time.Second
	}
	expires, err := s.store.Heartbeat(r.Context(), r.PathValue("id"), req.FencingToken, lease)
	if errors.Is(err, postgres.ErrStaleFence) {
		writeError(w, 409, err.Error())
		return
	}
	if err != nil {
		writeError(w, 500, err.Error())
		return
	}
	writeJSON(w, 200, map[string]any{"leaseExpiresAt": expires})
}

func (s *Server) completeAttempt(w http.ResponseWriter, r *http.Request) {
	var req struct {
		FencingToken int64  `json:"fencingToken"`
		Succeeded    bool   `json:"succeeded"`
		ErrorClass   string `json:"errorClass"`
		ErrorMessage string `json:"errorMessage"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, 400, "invalid json")
		return
	}
	job, err := s.store.CompleteAttempt(r.Context(), r.PathValue("id"), req.FencingToken, req.Succeeded, req.ErrorClass, req.ErrorMessage)
	if errors.Is(err, postgres.ErrStaleFence) {
		writeError(w, 409, err.Error())
		return
	}
	if errors.Is(err, postgres.ErrInvalidState) {
		writeError(w, 409, err.Error())
		return
	}
	if errors.Is(err, postgres.ErrNotFound) {
		writeError(w, 404, "attempt not found")
		return
	}
	if err != nil {
		writeError(w, 500, err.Error())
		return
	}
	writeJSON(w, 200, map[string]any{"job": job})
}

func (s *Server) askRun(w http.ResponseWriter, r *http.Request) {
	var req struct {
		Question string `json:"question"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, 400, "invalid json")
		return
	}
	if strings.TrimSpace(req.Question) == "" {
		writeError(w, 400, "question is required")
		return
	}
	answer, err := s.assistant.Ask(r.Context(), r.PathValue("id"), req.Question)
	if errors.Is(err, assistant.ErrRunNotFound) {
		writeError(w, 404, "run not found")
		return
	}
	if err != nil {
		writeError(w, 500, err.Error())
		return
	}
	writeJSON(w, 200, answer)
}

func cors(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
		if r.Method == http.MethodOptions {
			w.WriteHeader(204)
			return
		}
		next.ServeHTTP(w, r)
	})
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(v)
}
func writeError(w http.ResponseWriter, status int, msg string) {
	writeJSON(w, status, map[string]any{"error": msg})
}

func writeErrorCode(w http.ResponseWriter, status int, code, msg string) {
	writeJSON(w, status, map[string]any{"error": map[string]any{"code": code, "message": msg}})
}
