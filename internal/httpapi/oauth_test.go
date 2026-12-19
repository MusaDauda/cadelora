package httpapi

import (
	"context"
	"crypto/sha256"
	"encoding/base64"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"net/url"
	"os"
	"path/filepath"
	"sort"
	"strings"
	"testing"

	"github.com/MusaDauda/cadelora/internal/config"
	"github.com/MusaDauda/cadelora/internal/store/postgres"
	"github.com/google/uuid"
)

func TestOAuthMCPFlow(t *testing.T) {
	dbURL := os.Getenv("TEST_DATABASE_URL")
	if dbURL == "" {
		t.Skip("TEST_DATABASE_URL not set")
	}
	ctx := context.Background()
	pool, err := postgres.OpenPool(ctx, dbURL)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(pool.Close)
	lockConn, err := pool.Acquire(ctx)
	if err != nil {
		t.Fatal(err)
	}
	if _, err := lockConn.Exec(ctx, `SELECT pg_advisory_lock(742020)`); err != nil {
		lockConn.Release()
		t.Fatal(err)
	}
	t.Cleanup(func() {
		_, _ = lockConn.Exec(ctx, `SELECT pg_advisory_unlock(742020)`)
		lockConn.Release()
	})
	if _, err := pool.Exec(ctx, `DROP SCHEMA IF EXISTS cadelora CASCADE`); err != nil {
		t.Fatal(err)
	}
	files, err := filepath.Glob(filepath.Join("..", "..", "migrations", "*.sql"))
	if err != nil {
		t.Fatal(err)
	}
	sort.Strings(files)
	for _, f := range files {
		sql, err := os.ReadFile(f)
		if err != nil {
			t.Fatal(err)
		}
		if _, err := pool.Exec(ctx, string(sql)); err != nil {
			t.Fatalf("migration %s: %v", f, err)
		}
	}
	store, err := postgres.Open(ctx, dbURL)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(store.Close)

	orgID, queueID := uuid.NewString(), uuid.NewString()
	if _, err := pool.Exec(ctx, `INSERT INTO cadelora.orgs (org_id,name,slug) VALUES ($1::uuid,'Acme','acme')`, orgID); err != nil {
		t.Fatal(err)
	}
	if _, err := pool.Exec(ctx, `INSERT INTO cadelora.queues (queue_id,org_id,name) VALUES ($1::uuid,$2::uuid,'default')`, queueID, orgID); err != nil {
		t.Fatal(err)
	}
	if _, err := pool.Exec(ctx, `INSERT INTO cadelora.org_entitlements (org_id) VALUES ($1::uuid) ON CONFLICT DO NOTHING`, orgID); err != nil {
		t.Fatal(err)
	}
	if _, err := pool.Exec(ctx, `INSERT INTO cadelora.users (user_id,email) VALUES ('user_a','a@example.com') ON CONFLICT DO NOTHING`); err != nil {
		t.Fatal(err)
	}
	if _, err := pool.Exec(ctx, `INSERT INTO cadelora.org_members (org_id,user_id,role) VALUES ($1::uuid,'user_a','admin')`, orgID); err != nil {
		t.Fatal(err)
	}

	cfg := config.Config{ConsoleOrigin: "https://cadelora.test", PublicURL: "https://cadelora.test", Env: "production", ArtifactDir: t.TempDir(), EncryptionKey: "0102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f20"}
	publicSrv := New(cfg, store).Handler()
	devSrv := NewWithAuth(cfg, store, orgAuth{orgID: orgID, role: "developer"}).Handler()
	opSrv := NewWithAuth(cfg, store, orgAuth{orgID: orgID, role: "operator"}).Handler()
	adminSrv := NewWithAuth(cfg, store, orgAuth{orgID: orgID, role: "admin"}).Handler()
	viewerSrv := NewWithAuth(cfg, store, orgAuth{orgID: orgID, role: "viewer"}).Handler()

	// Metadata + unauthenticated challenge.
	rec := httptest.NewRecorder()
	publicSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/.well-known/oauth-protected-resource", nil))
	if rec.Code != 200 || !strings.Contains(rec.Body.String(), `"resource":"https://cadelora.test/mcp"`) || !strings.Contains(rec.Body.String(), `"mcp:read"`) {
		t.Fatalf("protected resource metadata = %d %s", rec.Code, rec.Body.String())
	}
	rec = httptest.NewRecorder()
	publicSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/.well-known/oauth-authorization-server", nil))
	if rec.Code != 200 || !strings.Contains(rec.Body.String(), `"authorization_endpoint":"https://cadelora.test/oauth/authorize"`) && !strings.Contains(rec.Body.String(), `"authorization_endpoint":"https://cadelora.test/oauth/authorize"`) {
		t.Fatalf("as metadata = %d %s", rec.Code, rec.Body.String())
	}
	rec = httptest.NewRecorder()
	publicSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/mcp", strings.NewReader(`{"jsonrpc":"2.0","id":1,"method":"ping"}`)))
	if rec.Code != 401 || !strings.Contains(rec.Header().Get("WWW-Authenticate"), `resource_metadata="https://cadelora.test/.well-known/oauth-protected-resource"`) {
		t.Fatalf("mcp 401 challenge = %d %q", rec.Code, rec.Header().Get("WWW-Authenticate"))
	}

	// Dynamic client registration.
	register := func(body string) (*httptest.ResponseRecorder, map[string]any) {
		req := httptest.NewRequest(http.MethodPost, "/oauth/register", strings.NewReader(body))
		req.Header.Set("Content-Type", "application/json")
		rec := httptest.NewRecorder()
		publicSrv.ServeHTTP(rec, req)
		var out map[string]any
		_ = json.Unmarshal(rec.Body.Bytes(), &out)
		return rec, out
	}
	rec, reg := register(`{"client_name":"Claude","redirect_uris":["https://claude.ai/api/mcp/auth_callback"],"token_endpoint_auth_method":"none"}`)
	clientID, _ := reg["client_id"].(string)
	if rec.Code != 201 || !strings.HasPrefix(clientID, "cdlr_client_") || reg["client_secret"] != nil {
		t.Fatalf("register = %d %v", rec.Code, reg)
	}
	if rec, _ := register(`{"client_name":"Bad","redirect_uris":["http://evil.example/cb"]}`); rec.Code != 400 {
		t.Fatalf("invalid redirect register = %d", rec.Code)
	}
	rec, conf := register(`{"client_name":"Server app","redirect_uris":["https://example.com/cb"],"token_endpoint_auth_method":"client_secret_post"}`)
	if rec.Code != 201 || !strings.HasPrefix(conf["client_secret"].(string), "cdlr_cs_") {
		t.Fatalf("confidential register = %d %v", rec.Code, conf)
	}

	verifier := strings.Repeat("v", 50)
	sum := sha256.Sum256([]byte(verifier))
	challenge := base64.RawURLEncoding.EncodeToString(sum[:])
	redirectURI := "https://claude.ai/api/mcp/auth_callback"
	resource := "https://cadelora.test/mcp"

	authorizeQuery := url.Values{
		"client_id": {clientID}, "redirect_uri": {redirectURI}, "response_type": {"code"},
		"code_challenge": {challenge}, "code_challenge_method": {"S256"},
		"scope": {"mcp:read mcp:write mcp:admin"}, "resource": {resource}, "state": {"st1"},
	}
	// Preview: developer gets read+write, admin scope clamped out.
	rec = httptest.NewRecorder()
	devSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/v1/oauth/authorize?"+authorizeQuery.Encode(), nil))
	var preview struct {
		Client        struct{ Name string } `json:"client"`
		Workspace     struct{ Name string } `json:"workspace"`
		ScopesGranted []string              `json:"scopesGranted"`
	}
	if err := json.Unmarshal(rec.Body.Bytes(), &preview); err != nil || rec.Code != 200 {
		t.Fatalf("preview = %d %s", rec.Code, rec.Body.String())
	}
	if preview.Client.Name != "Claude" || preview.Workspace.Name != "Acme" || strings.Join(preview.ScopesGranted, " ") != "mcp:read mcp:write" {
		t.Fatalf("preview = %+v", preview)
	}
	// Viewer and API keys cannot authorize; resource must match this server.
	rec = httptest.NewRecorder()
	viewerSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/v1/oauth/authorize?"+authorizeQuery.Encode(), nil))
	if rec.Code != 403 {
		t.Fatalf("viewer preview = %d", rec.Code)
	}
	badResource := url.Values{}
	for k, v := range authorizeQuery {
		badResource[k] = v
	}
	badResource.Set("resource", "https://evil.example/mcp")
	rec = httptest.NewRecorder()
	devSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/v1/oauth/authorize?"+badResource.Encode(), nil))
	if rec.Code != 400 {
		t.Fatalf("bad resource preview = %d %s", rec.Code, rec.Body.String())
	}

	authorize := func(h http.Handler, decision, scope string) string {
		t.Helper()
		body := map[string]any{
			"client_id": clientID, "redirect_uri": redirectURI, "response_type": "code",
			"code_challenge": challenge, "code_challenge_method": "S256",
			"scope": scope, "resource": resource, "state": "st1", "decision": decision,
		}
		raw, _ := json.Marshal(body)
		rec := httptest.NewRecorder()
		h.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/oauth/authorize", strings.NewReader(string(raw))))
		if rec.Code != 200 {
			t.Fatalf("authorize %s = %d %s", decision, rec.Code, rec.Body.String())
		}
		var out struct {
			RedirectTo string `json:"redirectTo"`
		}
		_ = json.Unmarshal(rec.Body.Bytes(), &out)
		return out.RedirectTo
	}
	denyURL := authorize(devSrv, "deny", "mcp:read mcp:write")
	if !strings.Contains(denyURL, "error=access_denied") || !strings.Contains(denyURL, "state=st1") {
		t.Fatalf("deny redirect = %q", denyURL)
	}
	approveURL := authorize(devSrv, "approve", "mcp:read mcp:write")
	parsed, err := url.Parse(approveURL)
	if err != nil {
		t.Fatal(err)
	}
	code := parsed.Query().Get("code")
	if !strings.HasPrefix(code, "cdlr_code_") || parsed.Query().Get("state") != "st1" {
		t.Fatalf("approve redirect = %q", approveURL)
	}

	token := func(values url.Values) (*httptest.ResponseRecorder, map[string]any) {
		req := httptest.NewRequest(http.MethodPost, "/oauth/token", strings.NewReader(values.Encode()))
		req.Header.Set("Content-Type", "application/x-www-form-urlencoded")
		rec := httptest.NewRecorder()
		publicSrv.ServeHTTP(rec, req)
		var out map[string]any
		_ = json.Unmarshal(rec.Body.Bytes(), &out)
		return rec, out
	}
	// Wrong verifier fails and does not consume the code.
	rec, out := token(url.Values{"grant_type": {"authorization_code"}, "client_id": {clientID}, "code": {code}, "redirect_uri": {redirectURI}, "code_verifier": {strings.Repeat("w", 50)}, "resource": {resource}})
	if rec.Code != 400 || out["error"] != "invalid_grant" {
		t.Fatalf("wrong verifier = %d %v", rec.Code, out)
	}
	rec, out = token(url.Values{"grant_type": {"authorization_code"}, "client_id": {clientID}, "code": {code}, "redirect_uri": {redirectURI}, "code_verifier": {verifier}, "resource": {resource}})
	access, _ := out["access_token"].(string)
	refresh, _ := out["refresh_token"].(string)
	if rec.Code != 200 || !strings.HasPrefix(access, "cdlr_at_") || !strings.HasPrefix(refresh, "cdlr_rt_") || out["scope"] != "mcp:read mcp:write" {
		t.Fatalf("token = %d %v", rec.Code, out)
	}
	// Code is single use.
	rec, out = token(url.Values{"grant_type": {"authorization_code"}, "client_id": {clientID}, "code": {code}, "redirect_uri": {redirectURI}, "code_verifier": {verifier}, "resource": {resource}})
	if rec.Code != 400 || out["error"] != "invalid_grant" {
		t.Fatalf("code reuse = %d %v", rec.Code, out)
	}

	mcpCall := func(accessToken, body string) (*httptest.ResponseRecorder, map[string]any) {
		req := httptest.NewRequest(http.MethodPost, "/mcp", strings.NewReader(body))
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("Authorization", "Bearer "+accessToken)
		rec := httptest.NewRecorder()
		publicSrv.ServeHTTP(rec, req)
		var out map[string]any
		_ = json.Unmarshal(rec.Body.Bytes(), &out)
		return rec, out
	}
	toolCall := func(accessToken, name, args string) map[string]any {
		rec, out := mcpCall(accessToken, `{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"`+name+`","arguments":`+args+`}}`)
		if rec.Code != 200 {
			t.Fatalf("mcp %s status = %d %s", name, rec.Code, rec.Body.String())
		}
		res, _ := out["result"].(map[string]any)
		return res
	}
	if res := toolCall(access, "list_queues", `{}`); res["isError"] == true {
		t.Fatalf("oauth list_queues = %v", res)
	}
	if res := toolCall(access, "run_task", `{"queue_id":"`+queueID+`","task":"echo"}`); res["isError"] == true {
		t.Fatalf("oauth run_task = %v", res)
	}
	// OAuth tokens are limited to /mcp.
	req := httptest.NewRequest(http.MethodGet, "/api/v1/jobs", nil)
	req.Header.Set("Authorization", "Bearer "+access)
	rec = httptest.NewRecorder()
	publicSrv.ServeHTTP(rec, req)
	if rec.Code != 401 {
		t.Fatalf("oauth token on REST status = %d, want 401", rec.Code)
	}
	// Refresh rotates and revokes the old refresh token.
	rec, out = token(url.Values{"grant_type": {"refresh_token"}, "client_id": {clientID}, "refresh_token": {refresh}})
	newAccess, _ := out["access_token"].(string)
	if rec.Code != 200 || newAccess == "" || newAccess == access {
		t.Fatalf("refresh = %d %v", rec.Code, out)
	}
	rec, out = token(url.Values{"grant_type": {"refresh_token"}, "client_id": {clientID}, "refresh_token": {refresh}})
	if rec.Code != 400 || out["error"] != "invalid_grant" {
		t.Fatalf("refresh reuse = %d %v", rec.Code, out)
	}
	if res := toolCall(newAccess, "list_queues", `{}`); res["isError"] == true {
		t.Fatalf("refreshed token list_queues = %v", res)
	}

	// Operator with only read scope cannot run write or operator tools.
	// Authorize operator with read-only scope by using a dedicated request.
	readBody, _ := json.Marshal(map[string]any{
		"client_id": clientID, "redirect_uri": redirectURI, "response_type": "code",
		"code_challenge": challenge, "code_challenge_method": "S256",
		"scope": "mcp:read", "resource": resource, "decision": "approve",
	})
	rec = httptest.NewRecorder()
	opSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/oauth/authorize", strings.NewReader(string(readBody))))
	var opApprove struct {
		RedirectTo string `json:"redirectTo"`
	}
	_ = json.Unmarshal(rec.Body.Bytes(), &opApprove)
	opParsed, _ := url.Parse(opApprove.RedirectTo)
	rec, out = token(url.Values{"grant_type": {"authorization_code"}, "client_id": {clientID}, "code": {opParsed.Query().Get("code")}, "redirect_uri": {redirectURI}, "code_verifier": {verifier}, "resource": {resource}})
	opAccess, _ := out["access_token"].(string)
	if rec.Code != 200 || opAccess == "" {
		t.Fatalf("operator token = %d %v", rec.Code, out)
	}
	if res := toolCall(opAccess, "list_queues", `{}`); res["isError"] == true {
		t.Fatalf("op read = %v", res)
	}
	if res := toolCall(opAccess, "run_task", `{"queue_id":"`+queueID+`","task":"echo"}`); res["isError"] != true {
		t.Fatalf("op write without scope = %v", res)
	}
	if res := toolCall(opAccess, "replay_run", `{"run_id":"`+uuid.NewString()+`","reason":"scope test"}`); res["isError"] != true {
		t.Fatalf("op operator without scope = %v", res)
	}
	// Admin session gets all scopes and can read audit.
	adminApprove := authorize(adminSrv, "approve", "mcp:read mcp:write mcp:operator mcp:admin")
	adminParsed, _ := url.Parse(adminApprove)
	rec, out = token(url.Values{"grant_type": {"authorization_code"}, "client_id": {clientID}, "code": {adminParsed.Query().Get("code")}, "redirect_uri": {redirectURI}, "code_verifier": {verifier}, "resource": {resource}})
	adminAccess, _ := out["access_token"].(string)
	adminRefresh, _ := out["refresh_token"].(string)
	if rec.Code != 200 || adminAccess == "" {
		t.Fatalf("admin token = %d %v", rec.Code, out)
	}
	if res := toolCall(adminAccess, "list_audit", `{}`); res["isError"] == true {
		t.Fatalf("admin audit = %v", res)
	}

	// Token exchange works when resource is only sent at authorize.
	omitApprove := authorize(devSrv, "approve", "mcp:read")
	omitParsed, _ := url.Parse(omitApprove)
	rec, out = token(url.Values{"grant_type": {"authorization_code"}, "client_id": {clientID}, "code": {omitParsed.Query().Get("code")}, "redirect_uri": {redirectURI}, "code_verifier": {verifier}})
	omitAccess, _ := out["access_token"].(string)
	if rec.Code != 200 || omitAccess == "" {
		t.Fatalf("token without resource = %d %v", rec.Code, out)
	}
	if res := toolCall(omitAccess, "list_queues", `{}`); res["isError"] == true {
		t.Fatalf("token without resource list_queues = %v", res)
	}

	// Demoting the member invalidates existing OAuth tokens on the next request.
	if _, err := pool.Exec(ctx, `UPDATE cadelora.org_members SET role='viewer' WHERE org_id=$1::uuid AND user_id='user_a'`, orgID); err != nil {
		t.Fatal(err)
	}
	rec, _ = mcpCall(adminAccess, `{"jsonrpc":"2.0","id":9,"method":"tools/list"}`)
	if rec.Code != 401 {
		t.Fatalf("demoted token status = %d, want 401", rec.Code)
	}
	if _, err := pool.Exec(ctx, `UPDATE cadelora.org_members SET role='admin' WHERE org_id=$1::uuid AND user_id='user_a'`, orgID); err != nil {
		t.Fatal(err)
	}

	// Connected apps list and workspace revoke.
	rec = httptest.NewRecorder()
	adminSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/v1/oauth/grants", nil))
	if rec.Code != 200 || !strings.Contains(rec.Body.String(), `"clientName":"Claude"`) {
		t.Fatalf("grants = %d %s", rec.Code, rec.Body.String())
	}
	rec = httptest.NewRecorder()
	adminSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodDelete, "/api/v1/oauth/grants/"+clientID, nil))
	if rec.Code != 200 {
		t.Fatalf("revoke grant = %d %s", rec.Code, rec.Body.String())
	}
	rec, _ = mcpCall(adminAccess, `{"jsonrpc":"2.0","id":9,"method":"tools/list"}`)
	if rec.Code != 401 {
		t.Fatalf("revoked token status = %d, want 401", rec.Code)
	}
	rec, out = token(url.Values{"grant_type": {"refresh_token"}, "client_id": {clientID}, "refresh_token": {adminRefresh}})
	if rec.Code != 400 || out["error"] != "invalid_grant" {
		t.Fatalf("refresh after revoke = %d %v", rec.Code, out)
	}

	// RFC 7009 token revocation endpoint.
	revApprove := authorize(devSrv, "approve", "mcp:read")
	revParsed, _ := url.Parse(revApprove)
	rec, out = token(url.Values{"grant_type": {"authorization_code"}, "client_id": {clientID}, "code": {revParsed.Query().Get("code")}, "redirect_uri": {redirectURI}, "code_verifier": {verifier}, "resource": {resource}})
	revAccess, _ := out["access_token"].(string)
	if rec.Code != 200 || revAccess == "" {
		t.Fatalf("revoke-test token = %d %v", rec.Code, out)
	}
	revokeReq := httptest.NewRequest(http.MethodPost, "/oauth/revoke", strings.NewReader(url.Values{"token": {revAccess}, "client_id": {clientID}}.Encode()))
	revokeReq.Header.Set("Content-Type", "application/x-www-form-urlencoded")
	rec = httptest.NewRecorder()
	publicSrv.ServeHTTP(rec, revokeReq)
	if rec.Code != 200 {
		t.Fatalf("oauth revoke = %d %s", rec.Code, rec.Body.String())
	}
	rec, _ = mcpCall(revAccess, `{"jsonrpc":"2.0","id":9,"method":"tools/list"}`)
	if rec.Code != 401 {
		t.Fatalf("revoked access token status = %d, want 401", rec.Code)
	}

	// Confidential client must present its secret.
	confID, _ := conf["client_id"].(string)
	confSecret, _ := conf["client_secret"].(string)
	rec, out = token(url.Values{"grant_type": {"authorization_code"}, "client_id": {confID}, "client_secret": {"wrong"}, "code": {"x"}, "redirect_uri": {"https://example.com/cb"}, "code_verifier": {verifier}})
	if rec.Code != 401 || out["error"] != "invalid_client" {
		t.Fatalf("confidential wrong secret = %d %v", rec.Code, out)
	}
	rec, out = token(url.Values{"grant_type": {"authorization_code"}, "client_id": {confID}, "client_secret": {confSecret}, "code": {"x"}, "redirect_uri": {"https://example.com/cb"}, "code_verifier": {verifier}})
	if rec.Code != 400 || out["error"] != "invalid_grant" {
		t.Fatalf("confidential right secret = %d %v", rec.Code, out)
	}
}
