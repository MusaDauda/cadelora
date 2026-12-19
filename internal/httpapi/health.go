package httpapi

import (
	"context"
	"net/http"
	"time"

	"github.com/MusaDauda/cadelora/internal/artifacts"
)

func (s *Server) readyz(w http.ResponseWriter, r *http.Request) {
	ctx, cancel := context.WithTimeout(r.Context(), 3*time.Second)
	defer cancel()
	checks := map[string]string{}
	ready := true
	if err := s.store.Pool.Ping(ctx); err != nil {
		checks["database"] = "unavailable"
		ready = false
	} else {
		checks["database"] = "ok"
	}
	if checker, ok := s.artifacts.(artifacts.HealthChecker); ok {
		if err := checker.Health(ctx); err != nil {
			checks["artifacts"] = "unavailable"
			ready = false
		} else {
			checks["artifacts"] = "ok"
		}
	} else {
		checks["artifacts"] = "configured"
	}
	if s.sandboxes.Provider != nil {
		checks["sandboxes"] = "configured"
	} else {
		checks["sandboxes"] = "disabled"
	}
	status := http.StatusOK
	if !ready {
		status = http.StatusServiceUnavailable
	}
	writeJSON(w, status, map[string]any{"ready": ready, "checks": checks, "version": s.cfg.Version})
}
