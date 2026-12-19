package httpapi

import (
	"context"
	"fmt"
	"net/http"
	"sort"
	"strings"
	"sync"
	"time"
)

type metricsState struct {
	mu          sync.Mutex
	requests    map[string]int64
	durationSum map[string]float64
	started     time.Time
}

func newMetricsState() *metricsState {
	return &metricsState{requests: map[string]int64{}, durationSum: map[string]float64{}, started: time.Now()}
}

type statusRecorder struct {
	http.ResponseWriter
	status int
}

func (w *statusRecorder) WriteHeader(code int) {
	w.status = code
	w.ResponseWriter.WriteHeader(code)
}

func metricPath(path string) string {
	switch {
	case path == "/mcp":
		return "/mcp"
	case path == "/healthz" || path == "/readyz" || path == "/metrics":
		return path
	case strings.HasPrefix(path, "/api/v1/"):
		parts := strings.Split(strings.TrimPrefix(path, "/api/v1/"), "/")
		if len(parts) > 0 && parts[0] != "" {
			return "/api/v1/" + parts[0]
		}
		return "/api/v1"
	case strings.HasPrefix(path, "/oauth/"):
		return "/oauth"
	case strings.HasPrefix(path, "/.well-known/"):
		return "/.well-known"
	default:
		return "/console"
	}
}

func (s *Server) metricsMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		start := time.Now()
		rec := &statusRecorder{ResponseWriter: w}
		next.ServeHTTP(rec, r)
		status := rec.status
		if status == 0 {
			status = http.StatusOK
		}
		key := r.Method + "|" + metricPath(r.URL.Path) + "|" + fmt.Sprintf("%d", status)
		s.metrics.mu.Lock()
		s.metrics.requests[key]++
		s.metrics.durationSum[key] += time.Since(start).Seconds()
		s.metrics.mu.Unlock()
	})
}

func promLabel(v string) string {
	v = strings.ReplaceAll(v, "\\", "\\\\")
	v = strings.ReplaceAll(v, "\"", "\\\"")
	v = strings.ReplaceAll(v, "\n", " ")
	return v
}

func (s *Server) metricsEndpoint(w http.ResponseWriter, r *http.Request) {
	if s.cfg.MetricsToken != "" && bearerToken(r) != s.cfg.MetricsToken {
		writeErrorCode(w, 401, "UNAUTHENTICATED", "A metrics token is required.")
		return
	}
	var b strings.Builder
	b.WriteString("# HELP cadelora_build_info Build information.\n# TYPE cadelora_build_info gauge\n")
	fmt.Fprintf(&b, "cadelora_build_info{version=\"%s\"} 1\n", promLabel(s.cfg.Version))
	fmt.Fprintf(&b, "# HELP cadelora_uptime_seconds Process uptime.\n# TYPE cadelora_uptime_seconds gauge\ncadelora_uptime_seconds %.3f\n", time.Since(s.metrics.started).Seconds())

	s.metrics.mu.Lock()
	keys := make([]string, 0, len(s.metrics.requests))
	for k := range s.metrics.requests {
		keys = append(keys, k)
	}
	sort.Strings(keys)
	type row struct {
		method, path, status string
		count                int64
		dur                  float64
	}
	rows := make([]row, 0, len(keys))
	for _, k := range keys {
		parts := strings.SplitN(k, "|", 3)
		rows = append(rows, row{method: parts[0], path: parts[1], status: parts[2], count: s.metrics.requests[k], dur: s.metrics.durationSum[k]})
	}
	s.metrics.mu.Unlock()
	b.WriteString("# HELP cadelora_http_requests_total HTTP requests handled.\n# TYPE cadelora_http_requests_total counter\n")
	for _, row := range rows {
		fmt.Fprintf(&b, "cadelora_http_requests_total{method=\"%s\",path=\"%s\",status=\"%s\"} %d\n", row.method, row.path, row.status, row.count)
	}
	b.WriteString("# HELP cadelora_http_request_duration_seconds_sum Total request time.\n# TYPE cadelora_http_request_duration_seconds_sum counter\n")
	for _, row := range rows {
		fmt.Fprintf(&b, "cadelora_http_request_duration_seconds_sum{method=\"%s\",path=\"%s\",status=\"%s\"} %.6f\n", row.method, row.path, row.status, row.dur)
	}
	b.WriteString("# HELP cadelora_http_request_duration_seconds_count Request count for duration.\n# TYPE cadelora_http_request_duration_seconds_count counter\n")
	for _, row := range rows {
		fmt.Fprintf(&b, "cadelora_http_request_duration_seconds_count{method=\"%s\",path=\"%s\",status=\"%s\"} %d\n", row.method, row.path, row.status, row.count)
	}

	ctx, cancel := context.WithTimeout(r.Context(), 2*time.Second)
	defer cancel()
	dbUp := 1
	b.WriteString("# HELP cadelora_jobs Current runs by status.\n# TYPE cadelora_jobs gauge\n")
	jobRows, err := s.store.Pool.Query(ctx, `SELECT status, count(*) FROM cadelora.jobs GROUP BY status ORDER BY status`)
	if err != nil {
		dbUp = 0
	} else {
		for jobRows.Next() {
			var status string
			var n int64
			if err := jobRows.Scan(&status, &n); err == nil {
				fmt.Fprintf(&b, "cadelora_jobs{status=\"%s\"} %d\n", promLabel(status), n)
			}
		}
		jobRows.Close()
	}
	b.WriteString("# HELP cadelora_queues_total Queues configured.\n# TYPE cadelora_queues_total gauge\n")
	var queues int64
	if err := s.store.Pool.QueryRow(ctx, `SELECT count(*) FROM cadelora.queues`).Scan(&queues); err != nil {
		dbUp = 0
	}
	fmt.Fprintf(&b, "cadelora_queues_total %d\n", queues)
	b.WriteString("# HELP cadelora_sandboxes Sandboxes by status.\n# TYPE cadelora_sandboxes gauge\n")
	sbRows, err := s.store.Pool.Query(ctx, `SELECT status, count(*) FROM cadelora.sandboxes WHERE deleted_at IS NULL GROUP BY status`)
	if err != nil {
		dbUp = 0
	} else {
		for sbRows.Next() {
			var status string
			var n int64
			if err := sbRows.Scan(&status, &n); err == nil {
				fmt.Fprintf(&b, "cadelora_sandboxes{status=\"%s\"} %d\n", promLabel(status), n)
			}
		}
		sbRows.Close()
	}
	b.WriteString("# HELP cadelora_db_up Database reachable for metrics.\n# TYPE cadelora_db_up gauge\n")
	fmt.Fprintf(&b, "cadelora_db_up %d\n", dbUp)
	w.Header().Set("Content-Type", "text/plain; version=0.0.4; charset=utf-8")
	w.WriteHeader(200)
	_, _ = w.Write([]byte(b.String()))
}
