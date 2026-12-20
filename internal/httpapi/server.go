package httpapi

import (
	"crypto/hmac"
	"crypto/subtle"
	"encoding/json"
	"errors"
	"io"
	"io/fs"
	"log"
	"mime"
	"net/http"
	"os"
	"path"
	"path/filepath"
	"strconv"
	"strings"
	"time"

	"github.com/MusaDauda/cadelora/internal/artifacts"
	"github.com/MusaDauda/cadelora/internal/assistant"
	"github.com/MusaDauda/cadelora/internal/auth"
	"github.com/MusaDauda/cadelora/internal/billing"
	"github.com/MusaDauda/cadelora/internal/config"
	"github.com/MusaDauda/cadelora/internal/fireworks"
	"github.com/MusaDauda/cadelora/internal/mcp"
	"github.com/MusaDauda/cadelora/internal/notify"
	"github.com/MusaDauda/cadelora/internal/rbac"
	"github.com/MusaDauda/cadelora/internal/sandbox"
	"github.com/MusaDauda/cadelora/internal/scheduling"
	"github.com/MusaDauda/cadelora/internal/store/postgres"
	"github.com/MusaDauda/cadelora/internal/taskdef"
	"github.com/google/uuid"
)

type Server struct {
	cfg              config.Config
	store            *postgres.Store
	assistant        *assistant.Service
	generalAssistant *assistant.GeneralService
	authn            auth.Authenticator
	origin           string
	consoleDir       string
	workerToken      string
	stripe           *billing.StripeClient
	mcp              *mcp.Server
	artifacts        artifacts.Store
	sandboxes        *sandbox.Service
	encryptionKey    []byte
	limiter          *rateLimiter
	metrics          *metricsState
	trustProxy       bool
	mux              *http.ServeMux
}

func New(cfg config.Config, store *postgres.Store) *Server {
	return NewWithAuth(cfg, store, auth.NewClerk(cfg.ClerkJWKSURL))
}

func NewWithAuth(cfg config.Config, store *postgres.Store, authn auth.Authenticator) *Server {
	return NewWithDeps(cfg, store, authn, nil)
}

func NewWithDeps(cfg config.Config, store *postgres.Store, authn auth.Authenticator, art artifacts.Store) *Server {
	return NewWithProviders(cfg, store, authn, art, nil)
}

func NewWithProviders(cfg config.Config, store *postgres.Store, authn auth.Authenticator, art artifacts.Store, sandboxProvider sandbox.Provider) *Server {
	client := fireworks.New(cfg.FireworksBaseURL, cfg.FireworksAPIKey, cfg.FireworksModel)
	client.TranscribeAPIKey = cfg.TranscribeAPIKey
	client.TranscribeBaseURL = cfg.TranscribeBaseURL
	client.TranscribeModel = cfg.TranscribeModel
	if art == nil {
		art = artifacts.NewLocal(cfg.ArtifactDir)
	}
	sandboxService := sandbox.NewService(store, sandboxProvider, cfg.ArchilRegion)
	mcpServer := mcp.NewWithSandboxes(store, sandboxService)
	s := &Server{
		cfg: cfg, store: store, assistant: assistant.New(store, client),
		generalAssistant: assistant.NewGeneral(mcpServer, client),
		authn:            authn, origin: cfg.ConsoleOrigin, consoleDir: cfg.ConsoleDir, workerToken: cfg.WorkerToken,
		stripe: billing.NewStripeClient(cfg.StripeSecretKey, cfg.StripeAPIBase), mcp: mcpServer,
		artifacts: art, sandboxes: sandboxService, limiter: newRateLimiter(), metrics: newMetricsState(), trustProxy: cfg.TrustProxy, mux: http.NewServeMux(),
	}
	if key, err := notify.ParseKey(cfg.EncryptionKey); err == nil {
		s.encryptionKey = key
		s.mcp.SetEncryptionKey(key)
	}
	s.routes()
	return s
}

func (s *Server) Handler() http.Handler {
	return s.metricsMiddleware(s.securityHeaders(s.cors(s.console(s.requireAuth(s.mux)))))
}

func (s *Server) securityHeaders(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		h := w.Header()
		h.Set("X-Content-Type-Options", "nosniff")
		h.Set("X-Frame-Options", "DENY")
		h.Set("Referrer-Policy", "strict-origin-when-cross-origin")
		h.Set("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
		h.Set("Content-Security-Policy", "frame-ancestors 'none'")
		if s.cfg.Env == "production" {
			h.Set("Strict-Transport-Security", "max-age=31536000; includeSubDomains")
		}
		next.ServeHTTP(w, r)
	})
}

// console serves the built single-page app from one origin when CADELORA_CONSOLE_DIR is set.
func (s *Server) console(next http.Handler) http.Handler {
	if s.consoleDir == "" {
		return next
	}
	root, err := filepath.Abs(s.consoleDir)
	if err != nil {
		return next
	}
	fsys := os.DirFS(root)
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		p := r.URL.Path
		if p == "/api" || strings.HasPrefix(p, "/api/") || p == "/mcp" || strings.HasPrefix(p, "/mcp/") || p == "/healthz" || p == "/readyz" || p == "/metrics" || p == "/openapi.yaml" || p == "/llms.txt" ||
			strings.HasPrefix(p, "/.well-known/") || p == "/oauth/register" || p == "/oauth/token" || p == "/oauth/revoke" {
			next.ServeHTTP(w, r)
			return
		}
		if r.Method != http.MethodGet && r.Method != http.MethodHead {
			next.ServeHTTP(w, r)
			return
		}
		if strings.ContainsAny(p, "\\\x00") {
			http.NotFound(w, r)
			return
		}
		clean := path.Clean("/" + p)
		rel := strings.TrimPrefix(clean, "/")
		if rel != "" {
			if info, err := fs.Stat(fsys, rel); err == nil && !info.IsDir() {
				if strings.HasPrefix(clean, "/assets/") {
					w.Header().Set("Cache-Control", "public, max-age=31536000, immutable")
				}
				http.ServeFileFS(w, r, fsys, rel)
				return
			}
		}
		if path.Ext(clean) != "" {
			http.NotFound(w, r)
			return
		}
		w.Header().Set("Cache-Control", "no-cache")
		http.ServeFileFS(w, r, fsys, "index.html")
	})
}

func (s *Server) requireAuth(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		path := r.URL.Path
		if path == "/healthz" || path == "/readyz" || path == "/metrics" || path == "/openapi.yaml" || path == "/llms.txt" || path == "/api/v1/status" || path == "/api/v1/billing/webhook" ||
			strings.HasPrefix(path, "/api/v1/share/") || strings.HasPrefix(path, "/.well-known/") ||
			path == "/oauth/register" || path == "/oauth/token" || path == "/oauth/revoke" {
			next.ServeHTTP(w, r)
			return
		}
		if path == "/mcp" || strings.HasPrefix(path, "/mcp/") {
			// MCP discovery probes unauthenticated requests first. Reject missing or
			// unrecognised bearer tokens before touching Clerk/JWKS so probes never hang.
			token := bearerToken(r)
			if token == "" || (!strings.HasPrefix(token, "cdlr_live_") && !strings.HasPrefix(token, "cdlr_at_") && !looksLikeJWT(token)) {
				s.setMCPChallenge(w, r)
				writeErrorCode(w, 401, "UNAUTHENTICATED", "Sign in to continue.")
				return
			}
		}
		if path == "/api/v1/workers/claim" || path == "/api/v1/workers/heartbeat" || strings.HasPrefix(path, "/api/v1/attempts/") {
			token := r.Header.Get("X-Worker-Token")
			if token == "" {
				writeErrorCode(w, 401, "WORKER_UNAUTHENTICATED", "A valid worker token is required.")
				return
			}
			if s.workerToken != "" && subtle.ConstantTimeCompare([]byte(token), []byte(s.workerToken)) == 1 {
				next.ServeHTTP(w, r)
				return
			}
			if strings.HasPrefix(token, "cdlr_worker_") {
				wt, err := s.store.ValidateWorkerToken(r.Context(), token)
				if errors.Is(err, postgres.ErrNotFound) {
					writeErrorCode(w, 401, "WORKER_UNAUTHENTICATED", "This worker token is invalid or revoked.")
					return
				}
				if err != nil {
					writeInternalError(w, err)
					return
				}
				p := auth.Principal{UserID: "worker_token:" + wt.ID, OrgID: wt.OrgID, Role: "worker", WorkerQueueID: wt.QueueID}
				next.ServeHTTP(w, r.WithContext(auth.WithPrincipal(r.Context(), p)))
				return
			}
			writeErrorCode(w, 401, "WORKER_UNAUTHENTICATED", "A valid worker token is required.")
			return
		}
		if token := bearerToken(r); strings.HasPrefix(token, "cdlr_live_") {
			key, err := s.store.ValidateAPIKey(r.Context(), token)
			if errors.Is(err, postgres.ErrNotFound) {
				s.setMCPChallenge(w, r)
				writeErrorCode(w, 401, "API_KEY_INVALID", "This API key is invalid or revoked.")
				return
			}
			if err != nil {
				writeInternalError(w, err)
				return
			}
			if r.URL.Path != "/mcp" && r.Method != http.MethodGet && r.Method != http.MethodHead && r.Method != http.MethodOptions {
				writeScope := false
				for _, sc := range key.Scopes {
					if sc == rbac.ScopeWrite {
						writeScope = true
						break
					}
				}
				if !writeScope {
					writeErrorCode(w, 403, "API_KEY_READ_ONLY", "This API key is read-only.")
					return
				}
			}
			p := auth.Principal{UserID: "api_key:" + key.ID, OrgID: key.OrgID, Role: "developer", Scopes: key.Scopes}
			next.ServeHTTP(w, r.WithContext(auth.WithPrincipal(r.Context(), p)))
			return
		}
		if token := bearerToken(r); strings.HasPrefix(token, "cdlr_at_") {
			if r.URL.Path != "/mcp" {
				writeErrorCode(w, 401, "UNAUTHENTICATED", "OAuth access tokens can only call the MCP endpoint.")
				return
			}
			tok, err := s.store.ValidateOAuthToken(r.Context(), token)
			if errors.Is(err, postgres.ErrNotFound) {
				s.setMCPChallenge(w, r)
				writeErrorCode(w, 401, "OAUTH_TOKEN_INVALID", "This access token is invalid or expired.")
				return
			}
			if err != nil {
				writeInternalError(w, err)
				return
			}
			scopes := rbac.ClampScopes(tok.Role, tok.Scopes)
			if len(scopes) == 0 || !rbac.CanOperate(tok.Role) {
				s.setMCPChallenge(w, r)
				writeErrorCode(w, 401, "OAUTH_TOKEN_INVALID", "This access token is invalid or expired.")
				return
			}
			p := auth.Principal{UserID: "oauth:" + tok.UserID, OrgID: tok.OrgID, Role: tok.Role, Scopes: scopes}
			next.ServeHTTP(w, r.WithContext(auth.WithPrincipal(r.Context(), p)))
			return
		}
		p, err := s.authn.Authenticate(r)
		if err != nil {
			s.setMCPChallenge(w, r)
			writeErrorCode(w, 401, "UNAUTHENTICATED", "Sign in to continue.")
			return
		}
		if _, err := uuid.Parse(p.OrgID); err != nil {
			orgID, err := s.store.EnsureWorkspace(r.Context(), p.OrgID, p.UserID, p.Email, p.Name, p.Role)
			if err != nil {
				writeInternalError(w, err)
				return
			}
			p.OrgID = orgID
		}
		next.ServeHTTP(w, r.WithContext(auth.WithPrincipal(r.Context(), p)))
	})
}

func (s *Server) routes() {
	s.mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, 200, map[string]any{"ok": true, "service": "cadelora-api", "version": s.cfg.Version})
	})
	s.mux.HandleFunc("GET /readyz", s.readyz)
	s.mux.HandleFunc("GET /metrics", s.metricsEndpoint)
	s.mux.HandleFunc("GET /openapi.yaml", s.openapiSpec)
	s.mux.HandleFunc("GET /.well-known/oauth-protected-resource", s.oauthProtectedResource)
	s.mux.HandleFunc("GET /.well-known/oauth-protected-resource/mcp", s.oauthProtectedResource)
	s.mux.HandleFunc("GET /.well-known/oauth-authorization-server", s.oauthAuthorizationServer)
	s.mux.HandleFunc("POST /oauth/register", s.oauthRegister)
	s.mux.HandleFunc("POST /oauth/token", s.oauthToken)
	s.mux.HandleFunc("POST /oauth/revoke", s.oauthRevoke)
	s.mux.HandleFunc("GET /api/v1/oauth/authorize", s.oauthAuthorizePreview)
	s.mux.HandleFunc("POST /api/v1/oauth/authorize", s.oauthAuthorize)
	s.mux.HandleFunc("GET /api/v1/oauth/grants", s.listOAuthGrants)
	s.mux.HandleFunc("DELETE /api/v1/oauth/grants/{clientId}", s.revokeOAuthGrant)
	s.mux.HandleFunc("GET /api/v1/status", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, 200, map[string]any{
			"status":           "operational",
			"version":          s.cfg.Version,
			"artifactProvider": s.cfg.ArtifactProvider,
			"aiModel":          s.cfg.FireworksModel,
		})
	})
	s.mux.HandleFunc("GET /api/v1/jobs", s.listJobs)
	s.mux.HandleFunc("POST /api/v1/jobs", s.createJob)
	s.mux.HandleFunc("GET /api/v1/jobs/{id}", s.getJob)
	s.mux.HandleFunc("GET /api/v1/jobs/{id}/events", s.jobEvents)
	s.mux.HandleFunc("GET /api/v1/jobs/{id}/logs", s.jobLogs)
	s.mux.HandleFunc("GET /api/v1/jobs/{id}/actions", s.jobActions)
	s.mux.HandleFunc("POST /mcp", s.mcpEndpoint)
	s.mux.HandleFunc("GET /api/v1/artifacts", s.listArtifacts)
	s.mux.HandleFunc("POST /api/v1/artifacts", s.createArtifact)
	s.mux.HandleFunc("PUT /api/v1/artifacts/{id}/content", s.uploadArtifact)
	s.mux.HandleFunc("GET /api/v1/artifacts/{id}/content", s.downloadArtifact)
	s.mux.HandleFunc("DELETE /api/v1/artifacts/{id}", s.deleteArtifact)
	s.mux.HandleFunc("GET /api/v1/orgs/me/export", s.exportWorkspace)
	s.mux.HandleFunc("POST /api/v1/orgs/me/erasure", s.eraseWorkspace)
	s.mux.HandleFunc("GET /api/v1/audit", s.listAudit)
	s.mux.HandleFunc("GET /api/v1/notifications/endpoints", s.listNotificationEndpoints)
	s.mux.HandleFunc("POST /api/v1/notifications/endpoints", s.createNotificationEndpoint)
	s.mux.HandleFunc("PUT /api/v1/notifications/endpoints/{id}", s.updateNotificationEndpoint)
	s.mux.HandleFunc("POST /api/v1/notifications/endpoints/{id}/test", s.testNotificationEndpoint)
	s.mux.HandleFunc("DELETE /api/v1/notifications/endpoints/{id}", s.deleteNotificationEndpoint)
	s.mux.HandleFunc("GET /api/v1/notifications/deliveries", s.listNotificationDeliveries)
	s.mux.HandleFunc("POST /api/v1/notifications/deliveries/{id}/retry", s.retryNotificationDelivery)
	s.mux.HandleFunc("GET /api/v1/billing", s.getBilling)
	s.mux.HandleFunc("POST /api/v1/billing/checkout", s.createCheckout)
	s.mux.HandleFunc("POST /api/v1/billing/portal", s.createPortal)
	s.mux.HandleFunc("POST /api/v1/billing/cancel", s.cancelSubscription)
	s.mux.HandleFunc("POST /api/v1/billing/resume", s.resumeSubscription)
	s.mux.HandleFunc("POST /api/v1/billing/webhook", s.stripeWebhook)
	s.mux.HandleFunc("GET /api/v1/usage", s.getUsage)
	s.mux.HandleFunc("GET /api/v1/members", s.listMembers)
	s.mux.HandleFunc("GET /api/v1/api-keys", s.listAPIKeys)
	s.mux.HandleFunc("POST /api/v1/api-keys", s.createAPIKey)
	s.mux.HandleFunc("DELETE /api/v1/api-keys/{id}", s.revokeAPIKey)
	s.mux.HandleFunc("GET /api/v1/tasks", s.listTasks)
	s.mux.HandleFunc("POST /api/v1/tasks", s.createTask)
	s.mux.HandleFunc("PUT /api/v1/tasks/{id}", s.updateTask)
	s.mux.HandleFunc("DELETE /api/v1/tasks/{id}", s.deleteTask)
	s.mux.HandleFunc("POST /api/v1/queues", s.createQueue)
	s.mux.HandleFunc("DELETE /api/v1/queues/{id}", s.deleteQueue)
	s.mux.HandleFunc("POST /api/v1/schedules/preview", s.previewSchedule)
	s.mux.HandleFunc("GET /api/v1/schedules", s.listSchedules)
	s.mux.HandleFunc("POST /api/v1/schedules", s.createSchedule)
	s.mux.HandleFunc("POST /api/v1/schedules/{id}/pause", s.pauseSchedule)
	s.mux.HandleFunc("POST /api/v1/schedules/{id}/resume", s.resumeSchedule)
	s.mux.HandleFunc("PUT /api/v1/schedules/{id}", s.updateSchedule)
	s.mux.HandleFunc("DELETE /api/v1/schedules/{id}", s.deleteSchedule)
	s.mux.HandleFunc("POST /api/v1/schedules/{id}/run", s.runScheduleNow)
	s.mux.HandleFunc("GET /api/v1/batches", s.listBatches)
	s.mux.HandleFunc("POST /api/v1/batches", s.createBatch)
	s.mux.HandleFunc("GET /api/v1/batches/{id}", s.getBatch)
	s.mux.HandleFunc("POST /api/v1/batches/{id}/cancel", s.cancelBatch)
	s.mux.HandleFunc("GET /api/v1/sandboxes", s.listSandboxes)
	s.mux.HandleFunc("GET /api/v1/sandboxes/history", s.listSandboxHistory)
	s.mux.HandleFunc("GET /api/v1/sandboxes/history/{id}", s.getSandboxHistory)
	s.mux.HandleFunc("POST /api/v1/sandboxes", s.createSandbox)
	s.mux.HandleFunc("GET /api/v1/sandboxes/{id}", s.getSandbox)
	s.mux.HandleFunc("POST /api/v1/sandboxes/{id}/pause", s.pauseSandbox)
	s.mux.HandleFunc("POST /api/v1/sandboxes/{id}/resume", s.resumeSandbox)
	s.mux.HandleFunc("POST /api/v1/sandboxes/{id}/stop", s.stopSandbox)
	s.mux.HandleFunc("DELETE /api/v1/sandboxes/{id}", s.deleteSandbox)
	s.mux.HandleFunc("GET /api/v1/sandboxes/{id}/usage", s.getSandboxUsage)
	s.mux.HandleFunc("POST /api/v1/sandboxes/{id}/exec", s.execSandbox)
	s.mux.HandleFunc("GET /api/v1/sandboxes/{id}/files", s.listSandboxFiles)
	s.mux.HandleFunc("PUT /api/v1/sandboxes/{id}/files", s.uploadSandboxFile)
	s.mux.HandleFunc("GET /api/v1/sandboxes/{id}/files/content", s.downloadSandboxFile)
	s.mux.HandleFunc("DELETE /api/v1/sandboxes/{id}/files", s.deleteSandboxFile)
	s.mux.HandleFunc("GET /api/v1/sandboxes/{id}/ports", s.listSandboxPorts)
	s.mux.HandleFunc("POST /api/v1/sandboxes/{id}/ports", s.exposeSandboxPort)
	s.mux.HandleFunc("DELETE /api/v1/sandboxes/{id}/ports/{port}", s.unexposeSandboxPort)
	s.mux.HandleFunc("GET /api/v1/queues", s.listQueues)
	s.mux.HandleFunc("PUT /api/v1/queues/{id}", s.updateQueue)
	s.mux.HandleFunc("POST /api/v1/queues/{id}/pause", s.pauseQueue)
	s.mux.HandleFunc("POST /api/v1/queues/{id}/resume", s.resumeQueue)
	s.mux.HandleFunc("GET /api/v1/workers", s.listWorkers)
	s.mux.HandleFunc("POST /api/v1/workers/heartbeat", s.heartbeatWorker)
	s.mux.HandleFunc("POST /api/v1/workers/{id}/drain", s.drainWorker)
	s.mux.HandleFunc("POST /api/v1/workers/{id}/resume", s.resumeWorker)
	s.mux.HandleFunc("POST /api/v1/workers/{id}/stop", s.stopWorker)
	s.mux.HandleFunc("GET /api/v1/worker-tokens", s.listWorkerTokens)
	s.mux.HandleFunc("POST /api/v1/worker-tokens", s.createWorkerToken)
	s.mux.HandleFunc("DELETE /api/v1/worker-tokens/{id}", s.revokeWorkerToken)
	s.mux.HandleFunc("GET /api/v1/actions", s.listActions)
	s.mux.HandleFunc("POST /api/v1/jobs/{id}/actions", s.createAction)
	s.mux.HandleFunc("POST /api/v1/actions/{id}/resolve", s.resolveAction)
	s.mux.HandleFunc("POST /api/v1/runs/{id}/ask", s.askRun)
	s.mux.HandleFunc("POST /api/v1/assistant", s.generalAssistantChat)
	s.mux.HandleFunc("GET /api/v1/assistant/conversations", s.listAssistantConversations)
	s.mux.HandleFunc("GET /api/v1/assistant/conversations/{id}", s.getAssistantConversation)
	s.mux.HandleFunc("GET /llms.txt", s.llmsTxt)
	s.mux.HandleFunc("POST /api/v1/runs/{id}/replay", s.replayRun)
	s.mux.HandleFunc("POST /api/v1/runs/{id}/cancel", s.cancelRun)
	s.mux.HandleFunc("GET /api/v1/share/{token}", s.getSharedRun)
	s.mux.HandleFunc("GET /api/v1/runs/{id}/share-links", s.listShareLinks)
	s.mux.HandleFunc("POST /api/v1/runs/{id}/share-links", s.createShareLink)
	s.mux.HandleFunc("DELETE /api/v1/share-links/{id}", s.revokeShareLink)
	s.mux.HandleFunc("POST /api/v1/workers/claim", s.claimWork)
	s.mux.HandleFunc("POST /api/v1/attempts/{id}/start", s.startAttempt)
	s.mux.HandleFunc("POST /api/v1/attempts/{id}/heartbeat", s.heartbeat)
	s.mux.HandleFunc("POST /api/v1/attempts/{id}/complete", s.completeAttempt)
	s.mux.HandleFunc("POST /api/v1/attempts/{id}/logs", s.attemptLog)
}

func (s *Server) listJobs(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	limit := 50
	if raw := r.URL.Query().Get("limit"); raw != "" {
		if n, err := strconv.Atoi(raw); err == nil && n > 0 && n <= 200 {
			limit = n
		}
	}
	offset := 0
	if raw := r.URL.Query().Get("offset"); raw != "" {
		if n, err := strconv.Atoi(raw); err == nil && n >= 0 {
			offset = n
		}
	}
	jobs, total, err := s.store.ListJobsPage(r.Context(), p.OrgID, r.URL.Query().Get("status"), r.URL.Query().Get("q"), limit, offset)
	if err != nil {
		writeInternalError(w, err)
		return
	}
	counts, err := s.store.JobCounts(r.Context(), p.OrgID)
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"jobs": jobs, "total": total, "counts": counts})
}

func (s *Server) getJob(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	if _, err := uuid.Parse(id); err != nil {
		writeError(w, 400, "invalid job id")
		return
	}
	p, _ := auth.FromContext(r.Context())
	job, err := s.store.GetJobForOrg(r.Context(), id, p.OrgID)
	if err != nil {
		writeInternalError(w, err)
		return
	}
	if job == nil {
		writeError(w, 404, "job not found")
		return
	}
	attempts, err := s.store.ListAttempts(r.Context(), id)
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"job": job, "attempts": attempts})
}

func (s *Server) jobEvents(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	if _, err := uuid.Parse(id); err != nil {
		writeError(w, 400, "invalid job id")
		return
	}
	p, _ := auth.FromContext(r.Context())
	job, err := s.store.GetJobForOrg(r.Context(), id, p.OrgID)
	if err != nil {
		writeInternalError(w, err)
		return
	}
	if job == nil {
		writeError(w, 404, "job not found")
		return
	}
	events, err := s.store.ListEvents(r.Context(), id, 200)
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"events": events})
}

func (s *Server) jobLogs(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	if _, err := uuid.Parse(id); err != nil {
		writeError(w, 400, "invalid job id")
		return
	}
	p, _ := auth.FromContext(r.Context())
	job, err := s.store.GetJobForOrg(r.Context(), id, p.OrgID)
	if err != nil {
		writeInternalError(w, err)
		return
	}
	if job == nil {
		writeError(w, 404, "job not found")
		return
	}
	logs, err := s.store.ListLogs(r.Context(), id, 200)
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"logs": logs})
}

func (s *Server) jobActions(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	if _, err := uuid.Parse(id); err != nil {
		writeError(w, 400, "invalid job id")
		return
	}
	p, _ := auth.FromContext(r.Context())
	job, err := s.store.GetJobForOrg(r.Context(), id, p.OrgID)
	if err != nil {
		writeInternalError(w, err)
		return
	}
	if job == nil {
		writeError(w, 404, "job not found")
		return
	}
	actions, err := s.store.ListActionsForJob(r.Context(), id)
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"actions": actions})
}

func (s *Server) createJob(w http.ResponseWriter, r *http.Request) {
	var req struct {
		OrgID          string          `json:"orgId"`
		QueueID        string          `json:"queueId"`
		Task           string          `json:"task"`
		Payload        json.RawMessage `json:"payload"`
		IdempotencyKey string          `json:"idempotencyKey"`
	}
	if !decodeJSON(w, r, &req) {
		return
	}
	p, _ := auth.FromContext(r.Context())
	if !canOperate(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Your role cannot create runs.")
		return
	}
	if req.OrgID != "" && req.OrgID != p.OrgID {
		writeErrorCode(w, 403, "ORG_MISMATCH", "You cannot create runs for another workspace.")
		return
	}
	req.Task = strings.TrimSpace(req.Task)
	if req.QueueID == "" || req.Task == "" {
		writeError(w, 400, "queueId and task are required")
		return
	}
	if _, err := uuid.Parse(req.QueueID); err != nil {
		writeError(w, 400, "invalid queueId")
		return
	}
	req.Task = strings.TrimSpace(req.Task)
	normalized, err := taskdef.NormalizePayload(req.Task, req.Payload)
	if err != nil {
		writeError(w, 400, err.Error())
		return
	}
	req.Payload = normalized
	if msg, err := s.taskError(r, p.OrgID, req.Task); err != nil {
		writeInternalError(w, err)
		return
	} else if msg != "" {
		writeError(w, 400, msg)
		return
	}
	job, err := s.store.AdmitJob(r.Context(), p.OrgID, req.QueueID, req.Task, req.Payload, req.IdempotencyKey)
	if errors.Is(err, billing.ErrLimitReached) {
		writeErrorCode(w, 402, "RUN_BUDGET_LIMIT_REACHED", "Monthly usage or spend limit reached. New runs are paused.")
		return
	}
	if errors.Is(err, billing.ErrBlocked) {
		writeErrorCode(w, 403, "RUN_BUDGET_BLOCKED", "This workspace cannot run work while billing is on hold.")
		return
	}
	if errors.Is(err, billing.ErrNoEntitlement) {
		writeErrorCode(w, 402, "RUN_BUDGET_NOT_CONFIGURED", "This workspace has no active plan yet.")
		return
	}
	if errors.Is(err, postgres.ErrNotFound) {
		writeError(w, 404, "queue not found")
		return
	}
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 201, job)
}

func isAPIKeyPrincipal(p auth.Principal) bool {
	return strings.HasPrefix(p.UserID, "api_key:")
}

func actorTypeFor(p auth.Principal) string {
	if isAPIKeyPrincipal(p) {
		return "api_key"
	}
	return "user"
}

func actorIDFor(p auth.Principal) string {
	if strings.HasPrefix(p.UserID, "oauth:") {
		return strings.TrimPrefix(p.UserID, "oauth:")
	}
	return p.UserID
}

func isAdmin(p auth.Principal) bool { return rbac.IsAdmin(p.Role) }

func canOperate(p auth.Principal) bool { return rbac.CanOperate(p.Role) }

func isOperator(p auth.Principal) bool { return rbac.IsOperator(p.Role) }

func (s *Server) allowedMCPOrigin(origin string) bool {
	if origin == "" {
		return true
	}
	if origin == s.origin {
		return true
	}
	switch origin {
	case "https://claude.ai", "https://claude.com", "https://chatgpt.com", "https://www.chatgpt.com",
		"https://chat.openai.com", "cursor://", "vscode-webview://":
		return true
	}
	if s.cfg.Env != "production" && (strings.HasPrefix(origin, "http://localhost:") || strings.HasPrefix(origin, "http://127.0.0.1:")) {
		return true
	}
	return false
}

func (s *Server) mcpEndpoint(w http.ResponseWriter, r *http.Request) {
	if !s.allowedMCPOrigin(r.Header.Get("Origin")) {
		writeErrorCode(w, 403, "ORIGIN_NOT_ALLOWED", "This origin cannot call the MCP endpoint.")
		return
	}
	p, _ := auth.FromContext(r.Context())
	if !isAPIKeyPrincipal(p) && !canOperate(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Your role cannot use the MCP endpoint.")
		return
	}
	body, err := io.ReadAll(io.LimitReader(r.Body, 1<<20))
	if err != nil {
		writeError(w, 400, "invalid payload")
		return
	}
	if !s.allow(w, r, "mcp:"+p.OrgID, 300.0/60, 300) {
		return
	}
	caller := mcp.Caller{
		OrgID: p.OrgID, Role: p.Role, ActorType: actorTypeFor(p), ActorID: actorIDFor(p),
		Scoped: isAPIKeyPrincipal(p) || strings.HasPrefix(p.UserID, "oauth:"), Scopes: p.Scopes,
	}
	resp := s.mcp.Handle(r.Context(), caller, body)
	if resp == nil {
		w.WriteHeader(http.StatusAccepted)
		return
	}
	writeJSON(w, 200, resp)
}

func artifactKey(orgID, artifactID string) string {
	return "artifacts/" + orgID + "/" + artifactID
}

func (s *Server) listArtifacts(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	list, err := s.store.ListArtifacts(r.Context(), p.OrgID, 100)
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"artifacts": list})
}

func (s *Server) createArtifact(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if !canOperate(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Your role cannot upload artifacts.")
		return
	}
	var req struct {
		Name      string `json:"name"`
		MediaType string `json:"mediaType"`
		ByteCount int64  `json:"byteCount"`
		SHA256    string `json:"sha256"`
		JobID     string `json:"jobId"`
	}
	if !decodeJSON(w, r, &req) {
		return
	}
	if req.JobID != "" {
		if _, err := uuid.Parse(req.JobID); err != nil {
			writeError(w, 400, "invalid jobId")
			return
		}
	}
	a, err := s.store.CreateArtifact(r.Context(), p.OrgID, req.JobID, req.Name, req.MediaType, req.ByteCount, strings.ToLower(req.SHA256), p.UserID)
	if errors.Is(err, postgres.ErrInvalidState) {
		writeError(w, 400, "name, byteCount (max 10 MiB) and 64-character sha256 are required")
		return
	}
	if errors.Is(err, postgres.ErrNotFound) {
		writeError(w, 404, "job not found")
		return
	}
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 201, map[string]any{"artifact": a})
}

func (s *Server) uploadArtifact(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if !canOperate(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Your role cannot upload artifacts.")
		return
	}
	id := r.PathValue("id")
	if _, err := uuid.Parse(id); err != nil {
		writeError(w, 400, "invalid artifact id")
		return
	}
	unlock, err := s.store.LockArtifact(r.Context(), p.OrgID, id)
	if err != nil {
		writeInternalError(w, err)
		return
	}
	defer unlock()
	a, err := s.store.GetArtifact(r.Context(), p.OrgID, id)
	if err != nil {
		writeInternalError(w, err)
		return
	}
	if a == nil {
		writeError(w, 404, "artifact not found")
		return
	}
	if a.State != "staging" {
		writeErrorCode(w, 409, "ARTIFACT_NOT_STAGING", "This artifact is no longer accepting uploads.")
		return
	}
	key := artifactKey(p.OrgID, id)
	limited := io.LimitReader(r.Body, artifacts.MaxBytes+1)
	size, sum, err := s.artifacts.Put(r.Context(), key, limited, artifacts.MaxBytes)
	if errors.Is(err, artifacts.ErrTooLarge) {
		writeErrorCode(w, 413, "ARTIFACT_TOO_LARGE", "Artifacts are limited to 10 MiB.")
		return
	}
	if err != nil {
		writeInternalError(w, err)
		return
	}
	if size != a.ByteCount {
		_ = s.artifacts.Delete(r.Context(), key)
		writeErrorCode(w, 400, "SIZE_MISMATCH", "Uploaded size does not match the upload intent.")
		return
	}
	if !hmac.Equal([]byte(sum), []byte(a.DeclaredSHA256)) {
		_ = s.artifacts.Delete(r.Context(), key)
		writeErrorCode(w, 400, "CHECKSUM_MISMATCH", "Uploaded content does not match the declared sha256.")
		return
	}
	ready, err := s.store.MarkArtifactReady(r.Context(), p.OrgID, id, sum)
	if errors.Is(err, postgres.ErrInvalidState) {
		_ = s.artifacts.Delete(r.Context(), key)
		writeErrorCode(w, 409, "ARTIFACT_NOT_STAGING", "This artifact is no longer accepting uploads.")
		return
	}
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"artifact": ready})
}

func (s *Server) downloadArtifact(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	id := r.PathValue("id")
	if _, err := uuid.Parse(id); err != nil {
		writeError(w, 400, "invalid artifact id")
		return
	}
	a, err := s.store.GetArtifact(r.Context(), p.OrgID, id)
	if err != nil {
		writeInternalError(w, err)
		return
	}
	if a == nil || a.State == "deleted" {
		writeError(w, 404, "artifact not found")
		return
	}
	if a.State != "ready" {
		writeErrorCode(w, 409, "ARTIFACT_NOT_READY", "This artifact is still uploading.")
		return
	}
	rc, err := s.artifacts.Open(r.Context(), artifactKey(p.OrgID, id))
	if errors.Is(err, artifacts.ErrNotFound) {
		writeError(w, 404, "artifact content not found")
		return
	}
	if err != nil {
		writeInternalError(w, err)
		return
	}
	defer rc.Close()
	w.Header().Set("Content-Type", a.MediaType)
	w.Header().Set("Content-Length", fmtInt(a.ByteCount))
	w.Header().Set("X-Content-Type-Options", "nosniff")
	if disp := mime.FormatMediaType("attachment", map[string]string{"filename": a.Name}); disp != "" {
		w.Header().Set("Content-Disposition", disp)
	}
	w.WriteHeader(200)
	_, _ = io.Copy(w, rc)
}

func (s *Server) deleteArtifact(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if !canOperate(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Your role cannot delete artifacts.")
		return
	}
	id := r.PathValue("id")
	if _, err := uuid.Parse(id); err != nil {
		writeError(w, 400, "invalid artifact id")
		return
	}
	a, err := s.store.GetArtifact(r.Context(), p.OrgID, id)
	if err != nil {
		writeInternalError(w, err)
		return
	}
	if a == nil || a.State == "deleted" {
		writeError(w, 404, "artifact not found")
		return
	}
	if _, err := s.store.MarkArtifactDeleted(r.Context(), p.OrgID, id, actorTypeFor(p), p.UserID); errors.Is(err, postgres.ErrNotFound) {
		writeError(w, 404, "artifact not found")
		return
	} else if err != nil {
		writeInternalError(w, err)
		return
	}
	if err := s.artifacts.Delete(r.Context(), artifactKey(p.OrgID, id)); err != nil {
		log.Printf("artifact delete %s: %v", id, err)
	}
	writeJSON(w, 200, map[string]any{"ok": true})
}

func fmtInt(n int64) string {
	return strconv.FormatInt(n, 10)
}

func (s *Server) listAudit(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if isAPIKeyPrincipal(p) || !isAdmin(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Only workspace owners and admins can view the audit log.")
		return
	}
	limit := 100
	if raw := r.URL.Query().Get("limit"); raw != "" {
		if n, err := strconv.Atoi(raw); err == nil && n > 0 && n <= 200 {
			limit = n
		}
	}
	entries, err := s.store.ListAudit(r.Context(), p.OrgID, r.URL.Query().Get("action"), r.URL.Query().Get("actor"), limit)
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"entries": entries})
}

func (s *Server) listNotificationEndpoints(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if !canOperate(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Only workspace members who can operate runs can manage notifications.")
		return
	}
	list, err := s.store.ListNotificationEndpoints(r.Context(), p.OrgID)
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"endpoints": list})
}

func (s *Server) createNotificationEndpoint(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if !canOperate(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Only workspace members who can operate runs can manage notifications.")
		return
	}
	var req struct {
		Kind   string   `json:"kind"`
		Name   string   `json:"name"`
		Target string   `json:"target"`
		Events []string `json:"events"`
	}
	if !decodeJSON(w, r, &req) {
		return
	}
	var secret string
	var cipher []byte
	target, targetErr := validateNotificationTarget(req.Kind, req.Target)
	if targetErr != "" {
		writeError(w, 400, targetErr)
		return
	}
	req.Target = target
	switch req.Kind {
	case "webhook":
		if len(s.encryptionKey) == 0 {
			writeErrorCode(w, 503, "ENCRYPTION_NOT_CONFIGURED", "Set CADELORA_ENCRYPTION_KEY before adding webhook endpoints.")
			return
		}
		plain, err := notify.GenerateSecret()
		if err != nil {
			writeInternalError(w, err)
			return
		}
		cipher, err = notify.EncryptSecret(s.encryptionKey, []byte(plain))
		if err != nil {
			writeInternalError(w, err)
			return
		}
		secret = plain
	case "email":
	default:
		writeError(w, 400, "kind must be webhook or email")
		return
	}
	ep, err := s.store.CreateNotificationEndpoint(r.Context(), p.OrgID, req.Kind, req.Name, req.Target, req.Events, cipher, p.UserID)
	if errors.Is(err, postgres.ErrInvalidState) {
		writeError(w, 400, "name, target and at least one valid event are required")
		return
	}
	if err != nil {
		writeInternalError(w, err)
		return
	}
	resp := map[string]any{"endpoint": ep}
	if secret != "" {
		resp["secret"] = secret
	}
	writeJSON(w, 201, resp)
}

func validateNotificationTarget(kind, target string) (string, string) {
	return notify.ValidateTarget(kind, target)
}

func (s *Server) updateNotificationEndpoint(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if !canOperate(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Only workspace members who can operate runs can manage notifications.")
		return
	}
	id := r.PathValue("id")
	if _, err := uuid.Parse(id); err != nil {
		writeError(w, 400, "invalid endpoint id")
		return
	}
	var req struct {
		Name    string   `json:"name"`
		Target  string   `json:"target"`
		Events  []string `json:"events"`
		Enabled bool     `json:"enabled"`
	}
	if !decodeJSON(w, r, &req) {
		return
	}
	existing, err := s.store.GetNotificationEndpoint(r.Context(), p.OrgID, id)
	if errors.Is(err, postgres.ErrNotFound) {
		writeError(w, 404, "endpoint not found")
		return
	}
	if err != nil {
		writeInternalError(w, err)
		return
	}
	target, targetErr := validateNotificationTarget(existing.Kind, req.Target)
	if targetErr != "" {
		writeError(w, 400, targetErr)
		return
	}
	ep, err := s.store.UpdateNotificationEndpoint(r.Context(), p.OrgID, id, req.Name, target, req.Events, req.Enabled, p.UserID)
	if errors.Is(err, postgres.ErrNotFound) {
		writeError(w, 404, "endpoint not found")
		return
	}
	if errors.Is(err, postgres.ErrInvalidState) {
		writeError(w, 400, "name, target and at least one valid event are required")
		return
	}
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"endpoint": ep})
}

func (s *Server) testNotificationEndpoint(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if !canOperate(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Only workspace members who can operate runs can manage notifications.")
		return
	}
	id := r.PathValue("id")
	if _, err := uuid.Parse(id); err != nil {
		writeError(w, 400, "invalid endpoint id")
		return
	}
	deliveryID, err := s.store.EnqueueTestNotification(r.Context(), p.OrgID, id, p.UserID)
	if errors.Is(err, postgres.ErrNotFound) {
		writeError(w, 404, "endpoint not found")
		return
	}
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 202, map[string]any{"ok": true, "deliveryId": deliveryID})
}

func (s *Server) deleteNotificationEndpoint(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if !canOperate(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Only workspace members who can operate runs can manage notifications.")
		return
	}
	id := r.PathValue("id")
	if _, err := uuid.Parse(id); err != nil {
		writeError(w, 400, "invalid endpoint id")
		return
	}
	if err := s.store.DeleteNotificationEndpoint(r.Context(), p.OrgID, id, p.UserID); errors.Is(err, postgres.ErrNotFound) {
		writeError(w, 404, "endpoint not found")
		return
	} else if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"ok": true})
}

func (s *Server) retryNotificationDelivery(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if !canOperate(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Only workspace members who can operate runs can manage notifications.")
		return
	}
	id := r.PathValue("id")
	if _, err := uuid.Parse(id); err != nil {
		writeError(w, 400, "invalid delivery id")
		return
	}
	err := s.store.RetryNotificationDelivery(r.Context(), p.OrgID, id, p.UserID)
	if errors.Is(err, postgres.ErrNotFound) {
		writeError(w, 404, "delivery not found")
		return
	}
	if errors.Is(err, postgres.ErrInvalidState) {
		writeError(w, 409, "Only failed or dead deliveries can be retried.")
		return
	}
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"ok": true, "deliveryId": id})
}

func (s *Server) listNotificationDeliveries(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if !canOperate(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Only workspace members who can operate runs can manage notifications.")
		return
	}
	list, err := s.store.ListNotificationDeliveries(r.Context(), p.OrgID, 50)
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"deliveries": list})
}

func canManageBilling(p auth.Principal) bool {
	switch p.Role {
	case "owner", "admin", "billing":
		return true
	}
	return false
}

func (s *Server) getBilling(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if isAPIKeyPrincipal(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "API keys cannot read billing data.")
		return
	}
	b, err := s.store.GetBilling(r.Context(), p.OrgID)
	if err != nil {
		writeInternalError(w, err)
		return
	}
	plans := []map[string]any{
		{"id": "pro", "name": "Pro", "includedSeconds": 7200, "maxConcurrency": 5, "available": s.cfg.StripePricePro != ""},
		{"id": "team", "name": "Team", "includedSeconds": 36000, "maxConcurrency": 20, "available": s.cfg.StripePriceTeam != ""},
	}
	writeJSON(w, 200, map[string]any{"billing": b, "configured": s.stripe.Configured(), "plans": plans})
}

func (s *Server) createCheckout(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if isAPIKeyPrincipal(p) || !canManageBilling(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Only workspace owners, admins or billing can change the plan.")
		return
	}
	var req struct {
		Plan string `json:"plan"`
	}
	if !decodeJSON(w, r, &req) {
		return
	}
	var priceID string
	switch req.Plan {
	case "pro":
		priceID = s.cfg.StripePricePro
	case "team":
		priceID = s.cfg.StripePriceTeam
	default:
		writeError(w, 400, "plan must be pro or team")
		return
	}
	b, err := s.store.GetBilling(r.Context(), p.OrgID)
	if err != nil {
		writeInternalError(w, err)
		return
	}
	if b != nil && b.SubscriptionID != "" && b.Status != "cancelled" && b.Status != "inactive" {
		writeErrorCode(w, 409, "SUBSCRIPTION_ACTIVE", "You already have a subscription. Use the billing portal to change plans.")
		return
	}
	if !s.stripe.Configured() || priceID == "" {
		writeErrorCode(w, 503, "BILLING_NOT_CONFIGURED", "Billing is not configured for this plan yet.")
		return
	}
	customerID := ""
	if b != nil {
		customerID = b.CustomerID
	}
	if err := s.store.RecordAudit(r.Context(), p.OrgID, actorTypeFor(p), p.UserID, "billing.checkout_started", "billing", p.OrgID, map[string]any{"plan": req.Plan}); err != nil {
		writeInternalError(w, err)
		return
	}
	base := strings.TrimRight(s.origin, "/")
	url, err := s.stripe.CreateCheckoutSession(r.Context(), p.OrgID, req.Plan, priceID,
		base+"/usage-billing?checkout=success", base+"/usage-billing?checkout=cancelled", customerID)
	if err != nil {
		log.Printf("stripe checkout failed for org %s: %v", p.OrgID, err)
		writeErrorCode(w, 502, "BILLING_PROVIDER_ERROR", "Could not start checkout. Please try again.")
		return
	}
	writeJSON(w, 200, map[string]any{"url": url})
}

func (s *Server) createPortal(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if isAPIKeyPrincipal(p) || !canManageBilling(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Only workspace owners, admins or billing can manage billing.")
		return
	}
	if !s.stripe.Configured() {
		writeErrorCode(w, 503, "BILLING_NOT_CONFIGURED", "Billing is not configured yet.")
		return
	}
	b, err := s.store.GetBilling(r.Context(), p.OrgID)
	if err != nil {
		writeInternalError(w, err)
		return
	}
	if b == nil || b.CustomerID == "" {
		writeErrorCode(w, 400, "NO_BILLING_ACCOUNT", "Choose a plan before opening the billing portal.")
		return
	}
	if err := s.store.RecordAudit(r.Context(), p.OrgID, actorTypeFor(p), p.UserID, "billing.portal_opened", "billing", p.OrgID, nil); err != nil {
		writeInternalError(w, err)
		return
	}
	base := strings.TrimRight(s.origin, "/")
	url, err := s.stripe.CreatePortalSession(r.Context(), b.CustomerID, base+"/usage-billing")
	if err != nil {
		log.Printf("stripe portal failed for org %s: %v", p.OrgID, err)
		writeErrorCode(w, 502, "BILLING_PROVIDER_ERROR", "Could not open the billing portal. Please try again.")
		return
	}
	writeJSON(w, 200, map[string]any{"url": url})
}

func (s *Server) setSubscriptionCancel(w http.ResponseWriter, r *http.Request, cancel bool) {
	p, _ := auth.FromContext(r.Context())
	if isAPIKeyPrincipal(p) || !canManageBilling(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Only workspace owners, admins or billing can manage billing.")
		return
	}
	if !s.stripe.Configured() {
		writeErrorCode(w, 503, "BILLING_NOT_CONFIGURED", "Billing is not configured yet.")
		return
	}
	b, err := s.store.GetBilling(r.Context(), p.OrgID)
	if err != nil {
		writeInternalError(w, err)
		return
	}
	if b == nil || b.SubscriptionID == "" || (b.Status != "active" && b.Status != "past_due_grace") {
		writeErrorCode(w, 400, "NO_ACTIVE_SUBSCRIPTION", "There is no active subscription to change.")
		return
	}
	if err := s.stripe.SetSubscriptionCancelAtPeriodEnd(r.Context(), b.SubscriptionID, cancel); err != nil {
		log.Printf("stripe subscription update failed for org %s: %v", p.OrgID, err)
		writeErrorCode(w, 502, "BILLING_PROVIDER_ERROR", "Could not update the subscription. Please try again.")
		return
	}
	updated, err := s.store.SetBillingCancelAtEnd(r.Context(), p.OrgID, cancel, actorTypeFor(p), p.UserID)
	if errors.Is(err, postgres.ErrNotFound) || errors.Is(err, postgres.ErrInvalidState) {
		writeErrorCode(w, 400, "NO_ACTIVE_SUBSCRIPTION", "There is no active subscription to change.")
		return
	}
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"billing": updated})
}

func (s *Server) cancelSubscription(w http.ResponseWriter, r *http.Request) {
	s.setSubscriptionCancel(w, r, true)
}

func (s *Server) resumeSubscription(w http.ResponseWriter, r *http.Request) {
	s.setSubscriptionCancel(w, r, false)
}

func (s *Server) stripeWebhook(w http.ResponseWriter, r *http.Request) {
	body, err := io.ReadAll(io.LimitReader(r.Body, 1<<20))
	if err != nil {
		writeError(w, 400, "invalid payload")
		return
	}
	if err := billing.VerifyStripeSignature(r.Header.Get("Stripe-Signature"), body, s.cfg.StripeWebhookSecret, time.Now()); err != nil {
		writeErrorCode(w, 400, "INVALID_SIGNATURE", "Webhook signature is invalid.")
		return
	}
	var evt billing.StripeEvent
	if err := json.Unmarshal(body, &evt); err != nil || evt.ID == "" || evt.Type == "" {
		writeError(w, 400, "invalid event")
		return
	}
	fresh, err := s.store.StartStripeEvent(r.Context(), evt.ID, evt.Type, body)
	if err != nil {
		writeInternalError(w, err)
		return
	}
	if !fresh {
		writeJSON(w, 200, map[string]any{"received": true, "duplicate": true})
		return
	}
	if update, ok := billing.ParseSubscriptionEventWithPrices(evt, s.cfg.StripePricePro, s.cfg.StripePriceTeam); ok {
		if err := s.store.ApplySubscription(r.Context(), update); err != nil {
			writeInternalError(w, err)
			return
		}
	}
	if err := s.store.FinishStripeEvent(r.Context(), evt.ID); err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"received": true})
}

func (s *Server) getUsage(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if isAPIKeyPrincipal(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "API keys cannot read billing data.")
		return
	}
	summary, err := s.store.GetUsageSummary(r.Context(), p.OrgID)
	if errors.Is(err, postgres.ErrNotFound) {
		writeError(w, 404, "usage not found")
		return
	}
	if err != nil {
		writeInternalError(w, err)
		return
	}
	events, err := s.store.ListUsageEvents(r.Context(), p.OrgID, 50)
	if err != nil {
		writeInternalError(w, err)
		return
	}
	daily, err := s.store.DailyWorkerUsage(r.Context(), p.OrgID)
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"summary": summary, "events": events, "dailyWorkerUsage": daily})
}

func (s *Server) listMembers(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if isAPIKeyPrincipal(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "API keys cannot read workspace members.")
		return
	}
	members, err := s.store.ListMembers(r.Context(), p.OrgID)
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"members": members})
}

func (s *Server) listAPIKeys(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if isAPIKeyPrincipal(p) || !isAdmin(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Only workspace owners and admins can manage API keys.")
		return
	}
	keys, err := s.store.ListAPIKeys(r.Context(), p.OrgID)
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"apiKeys": keys})
}

func (s *Server) createAPIKey(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if !isAdmin(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Only workspace owners and admins can manage API keys.")
		return
	}
	var req struct {
		Name          string   `json:"name"`
		Scopes        []string `json:"scopes"`
		ExpiresInDays int      `json:"expiresInDays"`
	}
	if !decodeJSON(w, r, &req) {
		return
	}
	scopes := []string{}
	seen := map[string]bool{}
	if len(req.Scopes) == 0 {
		scopes = []string{rbac.ScopeRead, rbac.ScopeWrite}
	} else {
		for _, sc := range req.Scopes {
			if sc != rbac.ScopeRead && sc != rbac.ScopeWrite {
				writeError(w, 400, "scopes may only include mcp:read and mcp:write")
				return
			}
			if !seen[sc] {
				seen[sc] = true
				scopes = append(scopes, sc)
			}
		}
	}
	var expiresAt *time.Time
	if req.ExpiresInDays != 0 {
		if req.ExpiresInDays < 1 || req.ExpiresInDays > 365 {
			writeError(w, 400, "expiresInDays must be between 1 and 365")
			return
		}
		t := time.Now().UTC().AddDate(0, 0, req.ExpiresInDays)
		expiresAt = &t
	}
	key, err := s.store.CreateAPIKeyWithOptions(r.Context(), p.OrgID, req.Name, p.UserID, scopes, expiresAt)
	if errors.Is(err, postgres.ErrInvalidState) {
		writeError(w, 400, "name is required (100 characters max)")
		return
	}
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 201, map[string]any{"apiKey": key})
}

func (s *Server) revokeAPIKey(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if !isAdmin(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Only workspace owners and admins can manage API keys.")
		return
	}
	id := r.PathValue("id")
	if _, err := uuid.Parse(id); err != nil {
		writeError(w, 400, "invalid api key id")
		return
	}
	if err := s.store.RevokeAPIKey(r.Context(), p.OrgID, id, p.UserID); errors.Is(err, postgres.ErrNotFound) {
		writeError(w, 404, "api key not found")
		return
	} else if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"ok": true})
}

func (s *Server) listSchedules(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	schedules, err := s.store.ListSchedules(r.Context(), p.OrgID)
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"schedules": schedules})
}

func (s *Server) createSchedule(w http.ResponseWriter, r *http.Request) {
	var req struct {
		QueueID  string          `json:"queueId"`
		Name     string          `json:"name"`
		Task     string          `json:"task"`
		Cron     string          `json:"cron"`
		Timezone string          `json:"timezone"`
		Payload  json.RawMessage `json:"payload"`
	}
	if !decodeJSON(w, r, &req) {
		return
	}
	p0, _ := auth.FromContext(r.Context())
	if !canOperate(p0) {
		writeErrorCode(w, 403, "FORBIDDEN", "Your role cannot create schedules.")
		return
	}
	req.Name = strings.TrimSpace(req.Name)
	req.Task = strings.TrimSpace(req.Task)
	req.Cron = strings.TrimSpace(req.Cron)
	if req.QueueID == "" || req.Name == "" || req.Task == "" || req.Cron == "" {
		writeError(w, 400, "queueId, name, task and cron are required")
		return
	}
	if _, err := uuid.Parse(req.QueueID); err != nil {
		writeError(w, 400, "invalid queueId")
		return
	}
	if req.Timezone == "" {
		req.Timezone = "UTC"
	}
	if err := scheduling.Validate(req.Cron, req.Timezone); err != nil {
		writeError(w, 400, err.Error())
		return
	}
	req.Task = strings.TrimSpace(req.Task)
	normalized, err := taskdef.NormalizePayload(req.Task, req.Payload)
	if err != nil {
		writeError(w, 400, err.Error())
		return
	}
	req.Payload = normalized
	if msg, err := s.taskError(r, p0.OrgID, req.Task); err != nil {
		writeInternalError(w, err)
		return
	} else if msg != "" {
		writeError(w, 400, msg)
		return
	}
	p, _ := auth.FromContext(r.Context())
	sc, err := s.store.CreateSchedule(r.Context(), p.OrgID, req.QueueID, req.Name, req.Task, req.Cron, req.Timezone, req.Payload, actorTypeFor(p), p.UserID)
	if errors.Is(err, postgres.ErrNotFound) {
		writeError(w, 404, "queue not found")
		return
	}
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 201, map[string]any{"schedule": sc})
}

func (s *Server) setScheduleEnabled(w http.ResponseWriter, r *http.Request, enabled bool) {
	p0, _ := auth.FromContext(r.Context())
	if !canOperate(p0) {
		writeErrorCode(w, 403, "FORBIDDEN", "Your role cannot change schedules.")
		return
	}
	id := r.PathValue("id")
	if _, err := uuid.Parse(id); err != nil {
		writeError(w, 400, "invalid schedule id")
		return
	}
	p, _ := auth.FromContext(r.Context())
	sc, err := s.store.SetScheduleEnabled(r.Context(), p.OrgID, id, enabled, actorTypeFor(p), p.UserID)
	if errors.Is(err, postgres.ErrNotFound) {
		writeError(w, 404, "schedule not found")
		return
	}
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"schedule": sc})
}

func (s *Server) pauseSchedule(w http.ResponseWriter, r *http.Request) {
	s.setScheduleEnabled(w, r, false)
}

func (s *Server) resumeSchedule(w http.ResponseWriter, r *http.Request) {
	s.setScheduleEnabled(w, r, true)
}

func (s *Server) listBatches(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	batches, err := s.store.ListBatches(r.Context(), p.OrgID)
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"batches": batches})
}

func (s *Server) getBatch(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	if _, err := uuid.Parse(id); err != nil {
		writeError(w, 400, "invalid batch id")
		return
	}
	p, _ := auth.FromContext(r.Context())
	b, err := s.store.GetBatch(r.Context(), p.OrgID, id)
	if errors.Is(err, postgres.ErrNotFound) {
		writeError(w, 404, "batch not found")
		return
	}
	if err != nil {
		writeInternalError(w, err)
		return
	}
	jobs, err := s.store.ListBatchJobs(r.Context(), p.OrgID, id, 1000)
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"batch": b, "jobs": jobs})
}

func (s *Server) createBatch(w http.ResponseWriter, r *http.Request) {
	var req struct {
		QueueID  string            `json:"queueId"`
		Name     string            `json:"name"`
		Task     string            `json:"task"`
		Payloads []json.RawMessage `json:"payloads"`
	}
	if !decodeJSON(w, r, &req) {
		return
	}
	p0, _ := auth.FromContext(r.Context())
	if !canOperate(p0) {
		writeErrorCode(w, 403, "FORBIDDEN", "Your role cannot create batches.")
		return
	}
	req.Name = strings.TrimSpace(req.Name)
	req.Task = strings.TrimSpace(req.Task)
	if req.QueueID == "" || req.Name == "" || req.Task == "" {
		writeError(w, 400, "queueId, name and task are required")
		return
	}
	if _, err := uuid.Parse(req.QueueID); err != nil {
		writeError(w, 400, "invalid queueId")
		return
	}
	if len(req.Payloads) == 0 || len(req.Payloads) > 1000 {
		writeError(w, 400, "payloads must contain between 1 and 1000 items")
		return
	}
	req.Task = strings.TrimSpace(req.Task)
	payloads := make([][]byte, len(req.Payloads))
	for i, raw := range req.Payloads {
		normalized, err := taskdef.NormalizePayload(req.Task, raw)
		if err != nil {
			writeError(w, 400, "each payload must be a JSON object, or a text prompt for ai.generate")
			return
		}
		payloads[i] = normalized
	}
	if msg, err := s.taskError(r, p0.OrgID, req.Task); err != nil {
		writeInternalError(w, err)
		return
	} else if msg != "" {
		writeError(w, 400, msg)
		return
	}
	p, _ := auth.FromContext(r.Context())
	b, err := s.store.CreateBatch(r.Context(), p.OrgID, req.QueueID, req.Name, req.Task, payloads, actorTypeFor(p), p.UserID)
	if errors.Is(err, billing.ErrLimitReached) {
		writeErrorCode(w, 402, "RUN_BUDGET_LIMIT_REACHED", "Monthly usage or spend limit reached. New runs are paused.")
		return
	}
	if errors.Is(err, billing.ErrBlocked) {
		writeErrorCode(w, 403, "RUN_BUDGET_BLOCKED", "This workspace cannot run work while billing is on hold.")
		return
	}
	if errors.Is(err, billing.ErrNoEntitlement) {
		writeErrorCode(w, 402, "RUN_BUDGET_NOT_CONFIGURED", "This workspace has no active plan yet.")
		return
	}
	if errors.Is(err, postgres.ErrNotFound) {
		writeError(w, 404, "queue not found")
		return
	}
	if errors.Is(err, postgres.ErrInvalidState) {
		writeError(w, 400, "batch needs at least one member")
		return
	}
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 201, map[string]any{"batch": b})
}

func (s *Server) cancelBatch(w http.ResponseWriter, r *http.Request) {
	p0, _ := auth.FromContext(r.Context())
	if !canOperate(p0) {
		writeErrorCode(w, 403, "FORBIDDEN", "Your role cannot cancel batches.")
		return
	}
	id := r.PathValue("id")
	if _, err := uuid.Parse(id); err != nil {
		writeError(w, 400, "invalid batch id")
		return
	}
	p, _ := auth.FromContext(r.Context())
	b, err := s.store.CancelBatch(r.Context(), p.OrgID, id, actorTypeFor(p), p.UserID)
	if errors.Is(err, postgres.ErrNotFound) {
		writeError(w, 404, "batch not found")
		return
	}
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"batch": b})
}

func (s *Server) listQueues(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	queues, err := s.store.ListQueues(r.Context(), p.OrgID)
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"queues": queues})
}

func (s *Server) updateQueue(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if !isOperator(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Your role cannot edit queues.")
		return
	}
	id := r.PathValue("id")
	if _, err := uuid.Parse(id); err != nil {
		writeError(w, 400, "invalid queue id")
		return
	}
	var req struct {
		Name        string `json:"name"`
		MaxAttempts int    `json:"maxAttempts"`
	}
	if !decodeJSON(w, r, &req) {
		return
	}
	q, err := s.store.UpdateQueue(r.Context(), p.OrgID, id, req.Name, req.MaxAttempts, actorTypeFor(p), p.UserID)
	if errors.Is(err, postgres.ErrNotFound) {
		writeError(w, 404, "queue not found")
		return
	}
	if errors.Is(err, postgres.ErrConflict) {
		writeError(w, 409, "a queue with this name already exists")
		return
	}
	if errors.Is(err, postgres.ErrInvalidState) {
		writeError(w, 400, "name is required (80 characters max) and maxAttempts must be between 1 and 50")
		return
	}
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"queue": q})
}

func (s *Server) setQueuePaused(w http.ResponseWriter, r *http.Request, paused bool) {
	p0, _ := auth.FromContext(r.Context())
	if !isOperator(p0) {
		writeErrorCode(w, 403, "FORBIDDEN", "Your role cannot pause or resume queues.")
		return
	}
	id := r.PathValue("id")
	if _, err := uuid.Parse(id); err != nil {
		writeError(w, 400, "invalid queue id")
		return
	}
	p, _ := auth.FromContext(r.Context())
	q, err := s.store.SetQueuePaused(r.Context(), p.OrgID, id, paused, actorTypeFor(p), p.UserID)
	if errors.Is(err, postgres.ErrNotFound) {
		writeError(w, 404, "queue not found")
		return
	}
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"queue": q})
}

func (s *Server) pauseQueue(w http.ResponseWriter, r *http.Request) {
	s.setQueuePaused(w, r, true)
}

func (s *Server) resumeQueue(w http.ResponseWriter, r *http.Request) {
	s.setQueuePaused(w, r, false)
}

func (s *Server) listWorkers(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	workers, err := s.store.ListWorkers(r.Context(), p.OrgID)
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"workers": workers})
}

func (s *Server) heartbeatWorker(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	var req struct {
		WorkerID string `json:"workerId"`
		QueueID  string `json:"queueId"`
		OrgID    string `json:"orgId"`
	}
	if !decodeJSON(w, r, &req) {
		return
	}
	orgID := p.OrgID
	if orgID == "" {
		orgID = strings.TrimSpace(req.OrgID)
	}
	if orgID == "" {
		// A global worker registers per workspace after its first claim.
		writeJSON(w, 200, map[string]any{"status": "active"})
		return
	}
	if _, err := uuid.Parse(orgID); err != nil {
		writeError(w, 400, "invalid orgId")
		return
	}
	queueID := strings.TrimSpace(req.QueueID)
	if p.WorkerQueueID != "" {
		queueID = p.WorkerQueueID
	}
	status, err := s.store.HeartbeatWorker(r.Context(), orgID, req.WorkerID, queueID)
	if errors.Is(err, postgres.ErrInvalidState) {
		writeError(w, 400, "workerId is required (100 characters max) and queueId must be a UUID")
		return
	}
	if errors.Is(err, postgres.ErrNotFound) {
		writeError(w, 404, "queue not found")
		return
	}
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"status": status})
}

func (s *Server) setWorkerStatus(w http.ResponseWriter, r *http.Request, status string) {
	p, _ := auth.FromContext(r.Context())
	if isAPIKeyPrincipal(p) || !isOperator(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Only operators and admins can control workers.")
		return
	}
	id := strings.TrimSpace(r.PathValue("id"))
	if id == "" || len(id) > 100 {
		writeError(w, 400, "invalid worker id")
		return
	}
	err := s.store.SetWorkerStatus(r.Context(), p.OrgID, id, status, actorTypeFor(p), p.UserID)
	if errors.Is(err, postgres.ErrNotFound) {
		writeError(w, 404, "worker not found")
		return
	}
	if errors.Is(err, postgres.ErrInvalidState) {
		writeError(w, 400, "invalid worker id or status")
		return
	}
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"ok": true, "status": status})
}

func (s *Server) drainWorker(w http.ResponseWriter, r *http.Request) {
	s.setWorkerStatus(w, r, "draining")
}
func (s *Server) resumeWorker(w http.ResponseWriter, r *http.Request) {
	s.setWorkerStatus(w, r, "active")
}
func (s *Server) stopWorker(w http.ResponseWriter, r *http.Request) {
	s.setWorkerStatus(w, r, "stopped")
}

func (s *Server) listActions(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	actions, err := s.store.ListActions(r.Context(), p.OrgID)
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"actions": actions})
}

func (s *Server) createAction(w http.ResponseWriter, r *http.Request) {
	if _, err := uuid.Parse(r.PathValue("id")); err != nil {
		writeError(w, 400, "invalid job id")
		return
	}
	var req struct {
		ActionKey string          `json:"actionKey"`
		Kind      string          `json:"kind"`
		Summary   string          `json:"summary"`
		Evidence  json.RawMessage `json:"evidence"`
	}
	if !decodeJSON(w, r, &req) {
		return
	}
	if req.ActionKey == "" || req.Kind == "" {
		writeError(w, 400, "actionKey and kind are required")
		return
	}
	p0, _ := auth.FromContext(r.Context())
	if !isOperator(p0) {
		writeErrorCode(w, 403, "FORBIDDEN", "Your role cannot record actions.")
		return
	}
	if len(req.Evidence) > 0 && string(req.Evidence) != "null" {
		var obj map[string]any
		if err := json.Unmarshal(req.Evidence, &obj); err != nil || obj == nil {
			writeError(w, 400, "evidence must be a JSON object")
			return
		}
	}
	p, _ := auth.FromContext(r.Context())
	action, err := s.store.CreateAction(r.Context(), p.OrgID, r.PathValue("id"), req.ActionKey, req.Kind, req.Summary, req.Evidence)
	if errors.Is(err, postgres.ErrNotFound) {
		writeError(w, 404, "job not found")
		return
	}
	if errors.Is(err, postgres.ErrInvalidState) {
		writeErrorCode(w, 409, "ACTION_NOT_CREATABLE", "This run cannot accept new actions in its current state.")
		return
	}
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 201, action)
}

func (s *Server) resolveAction(w http.ResponseWriter, r *http.Request) {
	if _, err := uuid.Parse(r.PathValue("id")); err != nil {
		writeError(w, 400, "invalid action id")
		return
	}
	var req struct {
		Resolution string `json:"resolution"`
		Reason     string `json:"reason"`
	}
	if !decodeJSON(w, r, &req) {
		return
	}
	p, _ := auth.FromContext(r.Context())
	if !isOperator(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Your role cannot resolve actions.")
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
	action, err := s.store.ResolveAction(r.Context(), p.OrgID, r.PathValue("id"), req.Resolution, p.UserID, req.Reason)
	if errors.Is(err, postgres.ErrInvalidState) {
		writeErrorCode(w, 409, "ACTION_NOT_RESOLVABLE", "This action cannot be resolved in its current state.")
		return
	}
	if err != nil {
		writeInternalError(w, err)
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
	if !decodeJSON(w, r, &req) {
		return
	}
	if strings.TrimSpace(req.WorkerID) == "" || len(req.WorkerID) > 100 {
		writeError(w, 400, "workerId is required (100 characters max)")
		return
	}
	if req.QueueID != "" {
		if _, err := uuid.Parse(req.QueueID); err != nil {
			writeError(w, 400, "invalid queueId")
			return
		}
	}
	if req.LeaseSeconds > 300 {
		writeError(w, 400, "leaseSeconds cannot exceed 300")
		return
	}
	lease := time.Duration(req.LeaseSeconds) * time.Second
	if lease <= 0 {
		lease = 60 * time.Second
	}
	p, _ := auth.FromContext(r.Context())
	var a *postgres.Assignment
	var err error
	if p.Role == "worker" && p.OrgID != "" {
		queueID := req.QueueID
		if p.WorkerQueueID != "" {
			if queueID != "" && queueID != p.WorkerQueueID {
				writeErrorCode(w, 403, "WORKER_QUEUE_SCOPE", "This worker token is restricted to another queue.")
				return
			}
			queueID = p.WorkerQueueID
		}
		a, err = s.store.ClaimWorkInOrg(r.Context(), p.OrgID, queueID, req.WorkerID, lease)
	} else if req.QueueID == "" {
		a, err = s.store.ClaimWorkAny(r.Context(), req.WorkerID, lease)
	} else {
		a, err = s.store.ClaimWork(r.Context(), req.QueueID, req.WorkerID, lease)
	}
	if errors.Is(err, postgres.ErrNoWork) {
		writeJSON(w, 200, map[string]any{"work": nil})
		return
	}
	if errors.Is(err, billing.ErrLimitReached) || errors.Is(err, billing.ErrConcurrencyLimit) || errors.Is(err, billing.ErrBlocked) || errors.Is(err, billing.ErrNoEntitlement) {
		writeJSON(w, 200, map[string]any{"work": nil, "reason": err.Error()})
		return
	}
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"work": a})
}

func (s *Server) startAttempt(w http.ResponseWriter, r *http.Request) {
	if _, err := uuid.Parse(r.PathValue("id")); err != nil {
		writeError(w, 400, "invalid attempt id")
		return
	}
	if !s.workerCanAccessAttempt(r) {
		writeError(w, 404, "attempt not found")
		return
	}
	var req struct {
		FencingToken int64 `json:"fencingToken"`
	}
	if !decodeJSON(w, r, &req) {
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
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"ok": true})
}

func (s *Server) heartbeat(w http.ResponseWriter, r *http.Request) {
	if _, err := uuid.Parse(r.PathValue("id")); err != nil {
		writeError(w, 400, "invalid attempt id")
		return
	}
	if !s.workerCanAccessAttempt(r) {
		writeError(w, 404, "attempt not found")
		return
	}
	var req struct {
		FencingToken int64 `json:"fencingToken"`
		LeaseSeconds int   `json:"leaseSeconds"`
	}
	if !decodeJSON(w, r, &req) {
		return
	}
	if req.LeaseSeconds > 300 {
		writeError(w, 400, "leaseSeconds cannot exceed 300")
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
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"leaseExpiresAt": expires})
}

func (s *Server) attemptLog(w http.ResponseWriter, r *http.Request) {
	if _, err := uuid.Parse(r.PathValue("id")); err != nil {
		writeError(w, 400, "invalid attempt id")
		return
	}
	if !s.workerCanAccessAttempt(r) {
		writeError(w, 404, "attempt not found")
		return
	}
	var req struct {
		FencingToken int64  `json:"fencingToken"`
		Level        string `json:"level"`
		Line         string `json:"line"`
	}
	if !decodeJSON(w, r, &req) {
		return
	}
	if strings.TrimSpace(req.Line) == "" {
		writeError(w, 400, "line is required")
		return
	}
	err := s.store.AppendAttemptLog(r.Context(), r.PathValue("id"), req.FencingToken, req.Level, req.Line)
	if errors.Is(err, postgres.ErrStaleFence) {
		writeError(w, 409, err.Error())
		return
	}
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"ok": true})
}

func (s *Server) completeAttempt(w http.ResponseWriter, r *http.Request) {
	if _, err := uuid.Parse(r.PathValue("id")); err != nil {
		writeError(w, 400, "invalid attempt id")
		return
	}
	if !s.workerCanAccessAttempt(r) {
		writeError(w, 404, "attempt not found")
		return
	}
	var req struct {
		FencingToken int64  `json:"fencingToken"`
		Succeeded    bool   `json:"succeeded"`
		ErrorClass   string `json:"errorClass"`
		ErrorMessage string `json:"errorMessage"`
	}
	if !decodeJSON(w, r, &req) {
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
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"job": job})
}

func (s *Server) getSharedRun(w http.ResponseWriter, r *http.Request) {
	if !s.allow(w, r, "share:"+clientIP(r, s.trustProxy), 120.0/60, 120) {
		return
	}
	token := r.PathValue("token")
	run, err := s.store.ResolveShareLink(r.Context(), token)
	if errors.Is(err, postgres.ErrNotFound) {
		writeError(w, 404, "share link not found or expired")
		return
	}
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"run": run})
}

func (s *Server) listShareLinks(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if isAPIKeyPrincipal(p) || !isOperator(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Only operators and admins can manage share links.")
		return
	}
	id := r.PathValue("id")
	if _, err := uuid.Parse(id); err != nil {
		writeError(w, 400, "invalid run id")
		return
	}
	links, err := s.store.ListShareLinks(r.Context(), p.OrgID, id)
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"shareLinks": links})
}

func (s *Server) createShareLink(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if isAPIKeyPrincipal(p) || !isOperator(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Only operators and admins can manage share links.")
		return
	}
	id := r.PathValue("id")
	if _, err := uuid.Parse(id); err != nil {
		writeError(w, 400, "invalid run id")
		return
	}
	var req struct {
		ExpiresInHours int `json:"expiresInHours"`
	}
	if !decodeOptionalJSON(w, r, &req) {
		return
	}
	if req.ExpiresInHours == 0 {
		req.ExpiresInHours = 24
	}
	if req.ExpiresInHours < 1 || req.ExpiresInHours > 720 {
		writeError(w, 400, "expiresInHours must be between 1 and 720")
		return
	}
	job, err := s.store.GetJobForOrg(r.Context(), id, p.OrgID)
	if err != nil {
		writeInternalError(w, err)
		return
	}
	if job == nil {
		writeError(w, 404, "run not found")
		return
	}
	link, err := s.store.CreateShareLink(r.Context(), p.OrgID, id, p.UserID, time.Now().UTC().Add(time.Duration(req.ExpiresInHours)*time.Hour))
	if errors.Is(err, postgres.ErrNotFound) {
		writeError(w, 404, "run not found")
		return
	}
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 201, map[string]any{"shareLink": link, "token": link.Token})
}

func (s *Server) revokeShareLink(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if isAPIKeyPrincipal(p) || !isOperator(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Only operators and admins can manage share links.")
		return
	}
	id := r.PathValue("id")
	if _, err := uuid.Parse(id); err != nil {
		writeError(w, 400, "invalid share link id")
		return
	}
	if err := s.store.RevokeShareLink(r.Context(), p.OrgID, id, p.UserID); errors.Is(err, postgres.ErrNotFound) {
		writeError(w, 404, "share link not found")
		return
	} else if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"ok": true})
}

func (s *Server) cancelRun(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if !canOperate(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Your role cannot cancel runs.")
		return
	}
	id := r.PathValue("id")
	if _, err := uuid.Parse(id); err != nil {
		writeError(w, 400, "invalid run id")
		return
	}
	var req struct {
		Reason string `json:"reason"`
	}
	if !decodeOptionalJSON(w, r, &req) {
		return
	}
	job, err := s.store.CancelRun(r.Context(), p.OrgID, id, actorIDFor(p), req.Reason)
	if errors.Is(err, postgres.ErrNotFound) {
		writeError(w, 404, "run not found")
		return
	}
	if errors.Is(err, postgres.ErrInvalidState) {
		writeErrorCode(w, 409, "RUN_NOT_CANCELLABLE", "Only waiting or running runs without pending actions can be cancelled.")
		return
	}
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"job": job})
}

func (s *Server) createQueue(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if !isOperator(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Only operators and admins can create queues.")
		return
	}
	var req struct {
		Name string `json:"name"`
	}
	if !decodeJSON(w, r, &req) {
		return
	}
	q, err := s.store.CreateQueue(r.Context(), p.OrgID, req.Name, actorTypeFor(p), actorIDFor(p))
	if errors.Is(err, postgres.ErrInvalidState) {
		writeError(w, 400, "name is required (80 characters max)")
		return
	}
	if errors.Is(err, postgres.ErrConflict) {
		writeError(w, 409, "a queue with this name already exists")
		return
	}
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 201, map[string]any{"queue": q})
}

func (s *Server) deleteQueue(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if !isOperator(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Only operators and admins can delete queues.")
		return
	}
	id := r.PathValue("id")
	if _, err := uuid.Parse(id); err != nil {
		writeError(w, 400, "invalid queue id")
		return
	}
	err := s.store.DeleteQueue(r.Context(), p.OrgID, id, actorTypeFor(p), actorIDFor(p))
	if errors.Is(err, postgres.ErrNotFound) {
		writeError(w, 404, "queue not found")
		return
	}
	if errors.Is(err, postgres.ErrInvalidState) {
		writeErrorCode(w, 409, "QUEUE_IN_USE", "Delete the queue's runs, schedules and batches first.")
		return
	}
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"ok": true})
}

func (s *Server) updateSchedule(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if !canOperate(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Your role cannot change schedules.")
		return
	}
	id := r.PathValue("id")
	if _, err := uuid.Parse(id); err != nil {
		writeError(w, 400, "invalid schedule id")
		return
	}
	var req struct {
		Name     string          `json:"name"`
		Task     string          `json:"task"`
		Cron     string          `json:"cron"`
		Timezone string          `json:"timezone"`
		Payload  json.RawMessage `json:"payload"`
	}
	if !decodeJSON(w, r, &req) {
		return
	}
	req.Name = strings.TrimSpace(req.Name)
	req.Task = strings.TrimSpace(req.Task)
	req.Cron = strings.TrimSpace(req.Cron)
	if req.Name == "" || req.Task == "" || req.Cron == "" {
		writeError(w, 400, "name, task and cron are required")
		return
	}
	if req.Timezone == "" {
		req.Timezone = "UTC"
	}
	req.Task = strings.TrimSpace(req.Task)
	normalized, err := taskdef.NormalizePayload(req.Task, req.Payload)
	if err != nil {
		writeError(w, 400, err.Error())
		return
	}
	req.Payload = normalized
	if msg, err := s.taskError(r, p.OrgID, req.Task); err != nil {
		writeInternalError(w, err)
		return
	} else if msg != "" {
		writeError(w, 400, msg)
		return
	}
	sc, err := s.store.UpdateSchedule(r.Context(), p.OrgID, id, req.Name, req.Task, req.Cron, req.Timezone, req.Payload, actorTypeFor(p), actorIDFor(p))
	if errors.Is(err, postgres.ErrNotFound) {
		writeError(w, 404, "schedule not found")
		return
	}
	if err != nil {
		if strings.Contains(err.Error(), "cron") || strings.Contains(err.Error(), "timezone") {
			writeError(w, 400, err.Error())
			return
		}
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"schedule": sc})
}

func (s *Server) deleteSchedule(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if !canOperate(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Your role cannot delete schedules.")
		return
	}
	id := r.PathValue("id")
	if _, err := uuid.Parse(id); err != nil {
		writeError(w, 400, "invalid schedule id")
		return
	}
	err := s.store.DeleteSchedule(r.Context(), p.OrgID, id, actorTypeFor(p), actorIDFor(p))
	if errors.Is(err, postgres.ErrNotFound) {
		writeError(w, 404, "schedule not found")
		return
	}
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"ok": true})
}

func (s *Server) runScheduleNow(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if !canOperate(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Your role cannot run schedules.")
		return
	}
	id := r.PathValue("id")
	if _, err := uuid.Parse(id); err != nil {
		writeError(w, 400, "invalid schedule id")
		return
	}
	sc, err := s.store.GetSchedule(r.Context(), p.OrgID, id)
	if errors.Is(err, postgres.ErrNotFound) {
		writeError(w, 404, "schedule not found")
		return
	}
	if err != nil {
		writeInternalError(w, err)
		return
	}
	if msg, err := s.taskError(r, p.OrgID, sc.Task); err != nil {
		writeInternalError(w, err)
		return
	} else if msg != "" {
		writeError(w, 400, msg)
		return
	}
	job, err := s.store.RunScheduleNow(r.Context(), p.OrgID, id, actorTypeFor(p), actorIDFor(p))
	if errors.Is(err, billing.ErrLimitReached) {
		writeErrorCode(w, 402, "RUN_BUDGET_LIMIT_REACHED", "Monthly usage or spend limit reached. New runs are paused.")
		return
	}
	if errors.Is(err, billing.ErrBlocked) {
		writeErrorCode(w, 403, "RUN_BUDGET_BLOCKED", "This workspace cannot run work while billing is on hold.")
		return
	}
	if errors.Is(err, billing.ErrNoEntitlement) {
		writeErrorCode(w, 402, "RUN_BUDGET_NOT_CONFIGURED", "This workspace has no active plan yet.")
		return
	}
	if errors.Is(err, postgres.ErrNotFound) {
		writeError(w, 404, "schedule not found")
		return
	}
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 201, map[string]any{"job": job})
}

func (s *Server) workerCanAccessAttempt(r *http.Request) bool {
	p, ok := auth.FromContext(r.Context())
	if !ok || p.Role != "worker" || p.OrgID == "" {
		return true
	}
	orgID, err := s.store.AttemptOrg(r.Context(), r.PathValue("id"))
	if err != nil {
		return false
	}
	return orgID == p.OrgID
}

func (s *Server) listWorkerTokens(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if isAPIKeyPrincipal(p) || !isAdmin(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Only workspace owners and admins can manage worker tokens.")
		return
	}
	tokens, err := s.store.ListWorkerTokens(r.Context(), p.OrgID)
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"workerTokens": tokens})
}

func (s *Server) createWorkerToken(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if isAPIKeyPrincipal(p) || !isAdmin(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Only workspace owners and admins can manage worker tokens.")
		return
	}
	var req struct {
		Name    string `json:"name"`
		QueueID string `json:"queueId"`
	}
	if !decodeJSON(w, r, &req) {
		return
	}
	req.QueueID = strings.TrimSpace(req.QueueID)
	if req.QueueID != "" {
		if _, err := uuid.Parse(req.QueueID); err != nil {
			writeError(w, 400, "invalid queueId")
			return
		}
	}
	created, err := s.store.CreateWorkerToken(r.Context(), p.OrgID, req.Name, req.QueueID, p.UserID)
	if errors.Is(err, postgres.ErrInvalidState) {
		writeError(w, 400, "name is required (100 characters max)")
		return
	}
	if errors.Is(err, postgres.ErrNotFound) {
		writeError(w, 404, "queue not found")
		return
	}
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 201, map[string]any{"workerToken": created, "token": created.Token})
}

func (s *Server) revokeWorkerToken(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if isAPIKeyPrincipal(p) || !isAdmin(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Only workspace owners and admins can manage worker tokens.")
		return
	}
	id := r.PathValue("id")
	if _, err := uuid.Parse(id); err != nil {
		writeError(w, 400, "invalid worker token id")
		return
	}
	if err := s.store.RevokeWorkerToken(r.Context(), p.OrgID, id, p.UserID); errors.Is(err, postgres.ErrNotFound) {
		writeError(w, 404, "worker token not found")
		return
	} else if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"ok": true})
}

func (s *Server) replayRun(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if !isOperator(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Only operators and admins can replay runs.")
		return
	}
	id := r.PathValue("id")
	if _, err := uuid.Parse(id); err != nil {
		writeError(w, 400, "invalid run id")
		return
	}
	var req struct {
		Reason string `json:"reason"`
	}
	if !decodeJSON(w, r, &req) {
		return
	}
	if len(strings.TrimSpace(req.Reason)) < 4 {
		writeError(w, 400, "reason is required")
		return
	}
	job, err := s.store.ReplayRun(r.Context(), p.OrgID, id, p.UserID, req.Reason)
	if errors.Is(err, billing.ErrLimitReached) {
		writeErrorCode(w, 402, "RUN_BUDGET_LIMIT_REACHED", "Monthly usage or spend limit reached. New runs are paused.")
		return
	}
	if errors.Is(err, billing.ErrBlocked) {
		writeErrorCode(w, 403, "RUN_BUDGET_BLOCKED", "This workspace cannot run work while billing is on hold.")
		return
	}
	if errors.Is(err, billing.ErrNoEntitlement) {
		writeErrorCode(w, 402, "RUN_BUDGET_NOT_CONFIGURED", "This workspace has no active plan yet.")
		return
	}
	if errors.Is(err, postgres.ErrNotFound) {
		writeError(w, 404, "run not found")
		return
	}
	if errors.Is(err, postgres.ErrInvalidState) {
		writeErrorCode(w, 409, "RUN_NOT_REPLAYABLE", "Only failed or dead-lettered runs without pending actions can be replayed.")
		return
	}
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"job": job})
}

func (s *Server) publicOrigin(r *http.Request) string {
	if origin := strings.TrimRight(s.cfg.PublicURL, "/"); origin != "" {
		return origin
	}
	scheme := "http"
	if r.TLS != nil || strings.EqualFold(r.Header.Get("X-Forwarded-Proto"), "https") {
		scheme = "https"
	}
	return scheme + "://" + r.Host
}

func (s *Server) llmsTxt(w http.ResponseWriter, r *http.Request) {
	origin := s.publicOrigin(r)
	body := `# Cadelora

Cadelora is a durable job orchestration platform for background work and AI agents. Use it to run tasks on queues, schedule recurring work, process batches, inspect runs, manage workers, and run isolated sandboxes.

## Connect an AI assistant with MCP

MCP endpoint: ` + origin + `/mcp
Transport: Streamable HTTP (JSON-RPC 2.0)
Auth: OAuth 2.1 for ChatGPT/Claude connectors, or a Cadelora API key as a Bearer token.

OAuth discovery:
- ` + origin + `/.well-known/oauth-protected-resource
- ` + origin + `/.well-known/oauth-authorization-server

### ChatGPT
1. Open ChatGPT Settings -> Connectors (or Apps) -> Advanced settings -> enable Developer mode if needed.
2. Create a custom connector with URL: ` + origin + `/mcp
3. Sign in to Cadelora and approve the requested workspace access.
4. Ask ChatGPT: "List my Cadelora queues and run echo on the default queue."

### Claude
1. Open Claude Settings -> Connectors -> Add custom connector.
2. Use URL: ` + origin + `/mcp
3. Sign in to Cadelora and approve access.

### API key auth
Create an API key in Cadelora Settings -> API keys (starts with cdlr_live_). Send it as:
Authorization: Bearer cdlr_live_...

Test the MCP server:
curl -s ` + origin + `/mcp \
  -H 'Authorization: Bearer cdlr_live_...' \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'

## Useful MCP tools

- list_queues, list_tasks, run_task, get_run, wait_for_run, cancel_run, replay_run
- create_schedule, list_schedules, run_schedule_now
- create_batch, get_batch, cancel_batch
- list_workers, drain_worker, resume_worker, stop_worker
- list_sandboxes, create_sandbox, run_in_sandbox, list_sandbox_files, expose_sandbox_port
- get_usage, list_artifacts, list_notification_endpoints

## Example prompts

- List my queues and run echo on the default queue.
- Run http.request to GET https://example.com, then show me the result.
- Create an hourly schedule for echo on the default queue.
- Show my failed runs and explain the latest one.
- Create a sandbox, run node --version inside it, and show me the output.
- Notify my Slack webhook when a run is dead-lettered or needs a review.

## REST API and SDK

- OpenAPI: ` + origin + `/openapi.yaml
- Status: ` + origin + `/api/v1/status
- Node SDK: install from this repository with npm install ./sdk/node, then use CadeloraClient from @cadelora/sdk.
- Quickstart demo: examples/quickstart
`
	w.Header().Set("Content-Type", "text/plain; charset=utf-8")
	w.Header().Set("Cache-Control", "no-cache")
	_, _ = w.Write([]byte(body))
}

func (s *Server) generalAssistantChat(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if isAPIKeyPrincipal(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "The assistant is available to signed-in workspace members.")
		return
	}
	if s.cfg.FireworksAPIKey == "" {
		writeErrorCode(w, 503, "AI_NOT_CONFIGURED", "The assistant is not configured yet.")
		return
	}
	if !s.allow(w, r, "assistant:"+p.OrgID+":"+p.UserID, 30.0/60, 30) {
		return
	}
	var req struct {
		Message         string                  `json:"message"`
		History         []assistant.ChatMessage `json:"history"`
		Attachments     []assistant.Attachment  `json:"attachments"`
		ConversationID  string                  `json:"conversationId"`
		ConfirmedAction *struct {
			Tool      string         `json:"tool"`
			Arguments map[string]any `json:"arguments"`
		} `json:"confirmedAction"`
	}
	r.Body = http.MaxBytesReader(w, r.Body, 16<<20)
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, 400, "invalid json")
		return
	}
	if strings.TrimSpace(req.Message) == "" && req.ConfirmedAction == nil {
		writeError(w, 400, "message is required")
		return
	}
	if len([]rune(req.Message)) > 4000 {
		writeError(w, 400, "message must be 4000 characters or fewer")
		return
	}
	caller := mcp.Caller{OrgID: p.OrgID, Role: p.Role, ActorType: actorTypeFor(p), ActorID: p.UserID}
	var answer *assistant.GeneralAnswer
	var err error
	if req.ConfirmedAction != nil {
		answer, err = s.generalAssistant.Confirm(r.Context(), caller, req.Message, req.History, req.ConfirmedAction.Tool, req.ConfirmedAction.Arguments)
		if err != nil {
			writeError(w, 400, err.Error())
			return
		}
	} else {
		answer, err = s.generalAssistant.ChatWithFiles(r.Context(), caller, req.Message, req.History, req.Attachments)
		var ve *assistant.ValidationError
		if errors.As(err, &ve) {
			writeError(w, 400, ve.Message)
			return
		}
		if err != nil {
			writeInternalError(w, err)
			return
		}
	}
	msgs := make([]assistant.ChatMessage, 0, len(req.History)+2)
	for _, h := range req.History {
		if h.Role == "user" || h.Role == "assistant" {
			msgs = append(msgs, h)
		}
	}
	userText := req.Message
	if req.ConfirmedAction != nil {
		userText = "Yes, confirm."
	}
	msgs = append(msgs, assistant.ChatMessage{Role: "user", Content: userText})
	msgs = append(msgs, assistant.ChatMessage{Role: "assistant", Content: answer.Answer})
	rawMessages, _ := json.Marshal(msgs)
	title := ""
	for _, m := range msgs {
		if m.Role == "user" && strings.TrimSpace(m.Content) != "" {
			title = strings.TrimSpace(m.Content)
			break
		}
	}
	if len([]rune(title)) > 80 {
		title = string([]rune(title)[:80])
	}
	conv, saveErr := s.store.SaveAssistantConversation(r.Context(), p.OrgID, p.UserID, req.ConversationID, title, rawMessages)
	if errors.Is(saveErr, postgres.ErrNotFound) {
		conv, saveErr = s.store.SaveAssistantConversation(r.Context(), p.OrgID, p.UserID, "", title, rawMessages)
	}
	if saveErr == nil && conv != nil {
		answer.ConversationID = conv.ID
		answer.ConversationTitle = conv.Title
	}
	writeJSON(w, 200, answer)
}

func (s *Server) listAssistantConversations(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if isAPIKeyPrincipal(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Conversation history is available to signed-in workspace members.")
		return
	}
	list, err := s.store.ListAssistantConversations(r.Context(), p.OrgID, p.UserID, 50)
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"conversations": list})
}

func (s *Server) getAssistantConversation(w http.ResponseWriter, r *http.Request) {
	p, _ := auth.FromContext(r.Context())
	if isAPIKeyPrincipal(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Conversation history is available to signed-in workspace members.")
		return
	}
	id := r.PathValue("id")
	if _, err := uuid.Parse(id); err != nil {
		writeError(w, 400, "invalid conversation id")
		return
	}
	conv, err := s.store.GetAssistantConversation(r.Context(), p.OrgID, p.UserID, id)
	if errors.Is(err, postgres.ErrNotFound) {
		writeError(w, 404, "conversation not found")
		return
	}
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"conversation": conv})
}

func (s *Server) askRun(w http.ResponseWriter, r *http.Request) {
	p0, _ := auth.FromContext(r.Context())
	if isAPIKeyPrincipal(p0) || !canOperate(p0) {
		writeErrorCode(w, 403, "FORBIDDEN", "Ask Cadelora is available to signed-in workspace members.")
		return
	}
	if s.cfg.FireworksAPIKey == "" {
		writeErrorCode(w, 503, "AI_NOT_CONFIGURED", "Ask Cadelora is not configured yet.")
		return
	}
	if !s.allow(w, r, "ask:"+p0.OrgID+":"+p0.UserID, 30.0/60, 30) {
		return
	}
	var req struct {
		Question string                  `json:"question"`
		History  []assistant.ChatMessage `json:"history"`
	}
	if !decodeJSON(w, r, &req) {
		return
	}
	if strings.TrimSpace(req.Question) == "" {
		writeError(w, 400, "question is required")
		return
	}
	runID := r.PathValue("id")
	if _, err := uuid.Parse(runID); err != nil {
		writeError(w, 400, "invalid run id")
		return
	}
	p, _ := auth.FromContext(r.Context())
	job, err := s.store.GetJobForOrg(r.Context(), runID, p.OrgID)
	if err != nil {
		writeInternalError(w, err)
		return
	}
	if job == nil {
		writeError(w, 404, "run not found")
		return
	}
	answer, err := s.assistant.Ask(r.Context(), p.OrgID, runID, req.Question, req.History...)
	if errors.Is(err, assistant.ErrRunNotFound) {
		writeError(w, 404, "run not found")
		return
	}
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, answer)
}

func (s *Server) cors(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		origin := r.Header.Get("Origin")
		if r.URL.Path == "/mcp" && origin != "" && s.allowedMCPOrigin(origin) {
			w.Header().Set("Access-Control-Allow-Origin", origin)
		} else if strings.HasPrefix(r.URL.Path, "/.well-known/") || r.URL.Path == "/oauth/register" || r.URL.Path == "/oauth/token" || r.URL.Path == "/oauth/revoke" {
			w.Header().Set("Access-Control-Allow-Origin", "*")
		} else {
			w.Header().Set("Access-Control-Allow-Origin", s.origin)
		}
		w.Header().Set("Vary", "Origin")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Worker-Token, Mcp-Protocol-Version, Mcp-Method, Mcp-Name")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		if r.Method == http.MethodOptions {
			w.WriteHeader(204)
			return
		}
		next.ServeHTTP(w, r)
	})
}

func looksLikeJWT(token string) bool {
	parts := strings.Split(token, ".")
	return len(parts) == 3 && parts[0] != "" && parts[1] != "" && parts[2] != ""
}

func bearerToken(r *http.Request) string {
	h := r.Header.Get("Authorization")
	if !strings.HasPrefix(strings.ToLower(h), "bearer ") {
		return ""
	}
	return strings.TrimSpace(h[7:])
}

func decodeOptionalJSON(w http.ResponseWriter, r *http.Request, v any) bool {
	r.Body = http.MaxBytesReader(w, r.Body, 1<<20)
	err := json.NewDecoder(r.Body).Decode(v)
	if errors.Is(err, io.EOF) {
		return true
	}
	if err != nil {
		writeError(w, 400, "invalid json")
		return false
	}
	return true
}

func decodeJSON(w http.ResponseWriter, r *http.Request, v any) bool {
	r.Body = http.MaxBytesReader(w, r.Body, 1<<20)
	if err := json.NewDecoder(r.Body).Decode(v); err != nil {
		writeError(w, 400, "invalid json")
		return false
	}
	return true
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

func writeInternalError(w http.ResponseWriter, err error) {
	log.Printf("internal error: %v", err)
	writeErrorCode(w, 500, "INTERNAL_ERROR", "Something went wrong. Please try again.")
}
