package httpapi

import (
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"github.com/MusaDauda/cadelora/internal/auth"
	"github.com/MusaDauda/cadelora/internal/config"
)

type fakeAuth struct{}

func (fakeAuth) Authenticate(*http.Request) (auth.Principal, error) {
	return auth.Principal{UserID: "user_1", OrgID: "00000000-0000-0000-0000-000000000001", Role: "developer"}, nil
}

func TestAuthAndValidationGuards(t *testing.T) {
	cfg := config.Config{ConsoleOrigin: "http://localhost:5174", WorkerToken: "worker-secret"}
	srv := NewWithAuth(cfg, nil, fakeAuth{}).Handler()

	// Public health endpoint.
	rec := httptest.NewRecorder()
	srv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/healthz", nil))
	if rec.Code != 200 {
		t.Fatalf("healthz = %d", rec.Code)
	}

	// Protected endpoint without auth uses the fake authenticator; with invalid UUID it should 400, not panic.
	rec = httptest.NewRecorder()
	srv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/v1/jobs/not-a-uuid", nil))
	if rec.Code != 400 {
		t.Fatalf("invalid job id status = %d, want 400", rec.Code)
	}

	// Worker endpoint requires token.
	rec = httptest.NewRecorder()
	srv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/workers/claim", nil))
	if rec.Code != 401 {
		t.Fatalf("worker without token status = %d, want 401", rec.Code)
	}
	rec = httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodPost, "/api/v1/workers/claim", nil)
	req.Header.Set("X-Worker-Token", "worker-secret")
	srv.ServeHTTP(rec, req)
	if rec.Code != 400 {
		t.Fatalf("worker invalid body status = %d, want 400", rec.Code)
	}
}

func TestCORSPreflightAllowsDelete(t *testing.T) {
	cfg := config.Config{ConsoleOrigin: "http://localhost:5174"}
	srv := New(cfg, nil).Handler()
	rec := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodOptions, "/api/v1/api-keys/abc", nil)
	req.Header.Set("Origin", "http://localhost:5174")
	srv.ServeHTTP(rec, req)
	if rec.Code != http.StatusNoContent {
		t.Fatalf("preflight status = %d", rec.Code)
	}
	if got := rec.Header().Get("Access-Control-Allow-Methods"); !strings.Contains(got, "DELETE") {
		t.Fatalf("allow methods = %q", got)
	}
}

func TestClerkRequiredWhenNotConfigured(t *testing.T) {
	cfg := config.Config{ConsoleOrigin: "http://localhost:5174"}
	srv := New(cfg, nil).Handler()
	rec := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodGet, "/api/v1/jobs", nil)
	srv.ServeHTTP(rec, req)
	if rec.Code != 401 {
		t.Fatalf("unauthenticated jobs status = %d, want 401", rec.Code)
	}
}

func TestLLMsTxtServesMCPInstructions(t *testing.T) {
	cfg := config.Config{ConsoleOrigin: "https://cadelora.test", PublicURL: "https://app.cadelora.test"}
	srv := NewWithAuth(cfg, nil, fakeAuth{}).Handler()
	rec := httptest.NewRecorder()
	srv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/llms.txt", nil))
	if rec.Code != http.StatusOK {
		t.Fatalf("llms.txt status = %d", rec.Code)
	}
	body := rec.Body.String()
	for _, want := range []string{"MCP endpoint: https://app.cadelora.test/mcp", "Authorization: Bearer", "ChatGPT", "Claude", "/openapi.yaml", "@cadelora/sdk"} {
		if !strings.Contains(body, want) {
			t.Fatalf("llms.txt missing %q", want)
		}
	}
	if ct := rec.Header().Get("Content-Type"); !strings.HasPrefix(ct, "text/plain") {
		t.Fatalf("content type = %q", ct)
	}
	// The SPA fallback must not swallow llms.txt when the console is served.
	cfg.ConsoleDir = t.TempDir()
	if err := os.WriteFile(filepath.Join(cfg.ConsoleDir, "index.html"), []byte("<html>console</html>"), 0o644); err != nil {
		t.Fatal(err)
	}
	srv = NewWithAuth(cfg, nil, fakeAuth{}).Handler()
	rec = httptest.NewRecorder()
	srv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/llms.txt", nil))
	if rec.Code != http.StatusOK || !strings.Contains(rec.Body.String(), "/mcp") {
		t.Fatalf("llms.txt with console = %d %q", rec.Code, rec.Body.String())
	}
}

func TestMCPUnauthenticatedReturns401Immediately(t *testing.T) {
	// A blackhole JWKS URL proves MCP auth never waits on Clerk for missing or invalid tokens.
	cfg := config.Config{ConsoleOrigin: "https://cadelora.test", PublicURL: "https://app.cadelora.test"}
	srv := NewWithAuth(cfg, nil, auth.NewClerk("http://10.255.255.1/jwks.json")).Handler()
	for _, tc := range []struct {
		name  string
		token string
	}{
		{"missing", ""},
		{"invalid", "not-a-cadelora-token"},
	} {
		t.Run(tc.name, func(t *testing.T) {
			req := httptest.NewRequest(http.MethodPost, "/mcp", strings.NewReader(`{"jsonrpc":"2.0","id":1,"method":"tools/list"}`))
			if tc.token != "" {
				req.Header.Set("Authorization", "Bearer "+tc.token)
			}
			rec := httptest.NewRecorder()
			start := time.Now()
			srv.ServeHTTP(rec, req)
			if elapsed := time.Since(start); elapsed > time.Second {
				t.Fatalf("unauthenticated /mcp took %s, want under 1s", elapsed)
			}
			if rec.Code != http.StatusUnauthorized {
				t.Fatalf("status = %d, want 401", rec.Code)
			}
			want := `Bearer resource_metadata="https://app.cadelora.test/.well-known/oauth-protected-resource"`
			if got := rec.Header().Get("WWW-Authenticate"); got != want {
				t.Fatalf("WWW-Authenticate = %q, want %q", got, want)
			}
		})
	}
}
