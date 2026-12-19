package httpapi

import (
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/base64"
	"encoding/hex"
	"encoding/json"
	"errors"
	"net/http"
	"net/url"
	"strings"
	"time"

	"github.com/MusaDauda/cadelora/internal/auth"
	"github.com/MusaDauda/cadelora/internal/mcp"
	"github.com/MusaDauda/cadelora/internal/store/postgres"
)

const (
	oauthCodeTTL    = 10 * time.Minute
	oauthAccessTTL  = time.Hour
	oauthRefreshTTL = 30 * 24 * time.Hour
)

func (s *Server) publicBaseURL(r *http.Request) string {
	if s.cfg.PublicURL != "" {
		return strings.TrimRight(s.cfg.PublicURL, "/")
	}
	scheme := "http"
	if r.TLS != nil || strings.EqualFold(r.Header.Get("X-Forwarded-Proto"), "https") || s.cfg.Env == "production" {
		scheme = "https"
	}
	return scheme + "://" + r.Host
}

func (s *Server) setMCPChallenge(w http.ResponseWriter, r *http.Request) {
	if r.URL.Path == "/mcp" || strings.HasPrefix(r.URL.Path, "/mcp/") {
		w.Header().Set("WWW-Authenticate", `Bearer resource_metadata="`+s.publicBaseURL(r)+`/.well-known/oauth-protected-resource"`)
	}
}

func writeOAuthError(w http.ResponseWriter, status int, code, desc string) {
	w.Header().Set("Cache-Control", "no-store")
	w.Header().Set("Pragma", "no-cache")
	writeJSON(w, status, map[string]any{"error": code, "error_description": desc})
}

func writeOAuthTokens(w http.ResponseWriter, pair *postgres.OAuthTokenPair) {
	w.Header().Set("Cache-Control", "no-store")
	w.Header().Set("Pragma", "no-cache")
	writeJSON(w, 200, pair)
}

func sha256Hex(v string) string {
	sum := sha256.Sum256([]byte(v))
	return hex.EncodeToString(sum[:])
}

func (s *Server) oauthProtectedResource(w http.ResponseWriter, r *http.Request) {
	base := s.publicBaseURL(r)
	w.Header().Set("Cache-Control", "public, max-age=300")
	writeJSON(w, 200, map[string]any{
		"resource":                 base + "/mcp",
		"resource_name":            "Cadelora",
		"authorization_servers":    []string{base},
		"bearer_methods_supported": []string{"header"},
		"scopes_supported":         mcp.AllScopes,
	})
}

func (s *Server) oauthAuthorizationServer(w http.ResponseWriter, r *http.Request) {
	base := s.publicBaseURL(r)
	w.Header().Set("Cache-Control", "public, max-age=300")
	writeJSON(w, 200, map[string]any{
		"issuer":                                base,
		"authorization_endpoint":                base + "/oauth/authorize",
		"token_endpoint":                        base + "/oauth/token",
		"revocation_endpoint":                   base + "/oauth/revoke",
		"registration_endpoint":                 base + "/oauth/register",
		"response_types_supported":              []string{"code"},
		"grant_types_supported":                 []string{"authorization_code", "refresh_token"},
		"code_challenge_methods_supported":      []string{"S256"},
		"token_endpoint_auth_methods_supported": []string{"none", "client_secret_post", "client_secret_basic"},
		"scopes_supported":                      mcp.AllScopes,
	})
}

func validRedirectURI(raw string) bool {
	if len(raw) == 0 || len(raw) > 2048 {
		return false
	}
	u, err := url.Parse(raw)
	if err != nil || u.Scheme == "" || u.Host == "" || u.Fragment != "" {
		return false
	}
	switch strings.ToLower(u.Scheme) {
	case "https":
		return true
	case "http":
		host := u.Hostname()
		return host == "localhost" || host == "127.0.0.1" || host == "::1"
	}
	return false
}

func (s *Server) oauthRegister(w http.ResponseWriter, r *http.Request) {
	if !s.allow(w, r, "oauth-register:"+clientIP(r, s.trustProxy), 20.0/60, 20) {
		return
	}
	r.Body = http.MaxBytesReader(w, r.Body, 1<<20)
	var req struct {
		ClientName              string   `json:"client_name"`
		RedirectURIs            []string `json:"redirect_uris"`
		TokenEndpointAuthMethod string   `json:"token_endpoint_auth_method"`
		GrantTypes              []string `json:"grant_types"`
		ResponseTypes           []string `json:"response_types"`
		Scope                   string   `json:"scope"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeOAuthError(w, 400, "invalid_client_metadata", "request body must be JSON")
		return
	}
	if len(req.RedirectURIs) == 0 || len(req.RedirectURIs) > 10 {
		writeOAuthError(w, 400, "invalid_redirect_uri", "one to ten redirect_uris are required")
		return
	}
	for _, uri := range req.RedirectURIs {
		if !validRedirectURI(uri) {
			writeOAuthError(w, 400, "invalid_redirect_uri", "redirect URIs must use https (http is allowed only for localhost)")
			return
		}
	}
	authMethod := strings.TrimSpace(req.TokenEndpointAuthMethod)
	if authMethod == "" {
		authMethod = "none"
	}
	switch authMethod {
	case "none", "client_secret_post", "client_secret_basic":
	default:
		writeOAuthError(w, 400, "invalid_client_metadata", "unsupported token_endpoint_auth_method")
		return
	}
	name := strings.TrimSpace(req.ClientName)
	if name == "" {
		name = "MCP client"
	}
	if len(name) > 200 {
		name = name[:200]
	}
	var secret, secretHash string
	if authMethod != "none" {
		buf := make([]byte, 32)
		if _, err := rand.Read(buf); err != nil {
			writeInternalError(w, err)
			return
		}
		secret = "cdlr_cs_" + base64.RawURLEncoding.EncodeToString(buf)
		secretHash = sha256Hex(secret)
	}
	client, err := s.store.CreateOAuthClient(r.Context(), name, req.RedirectURIs, secretHash)
	if err != nil {
		writeInternalError(w, err)
		return
	}
	resp := map[string]any{
		"client_id":                  client.ClientID,
		"client_name":                client.Name,
		"redirect_uris":              client.RedirectURIs,
		"token_endpoint_auth_method": authMethod,
		"grant_types":                []string{"authorization_code", "refresh_token"},
		"response_types":             []string{"code"},
		"client_id_issued_at":        time.Now().Unix(),
	}
	if secret != "" {
		resp["client_secret"] = secret
		resp["client_secret_expires_at"] = 0
	}
	w.Header().Set("Cache-Control", "no-store")
	w.Header().Set("Pragma", "no-cache")
	writeJSON(w, 201, resp)
}

func (s *Server) oauthToken(w http.ResponseWriter, r *http.Request) {
	if !s.allow(w, r, "oauth-token:"+clientIP(r, s.trustProxy), 60.0/60, 60) {
		return
	}
	r.Body = http.MaxBytesReader(w, r.Body, 1<<20)
	if err := r.ParseForm(); err != nil {
		writeOAuthError(w, 400, "invalid_request", "invalid form body")
		return
	}
	clientID := r.FormValue("client_id")
	clientSecret := r.FormValue("client_secret")
	if user, pass, ok := r.BasicAuth(); ok {
		if clientID == "" {
			clientID = user
		}
		if clientSecret == "" {
			clientSecret = pass
		}
	}
	if clientID == "" {
		writeOAuthError(w, 401, "invalid_client", "client_id is required")
		return
	}
	client, err := s.store.GetOAuthClient(r.Context(), clientID)
	if errors.Is(err, postgres.ErrNotFound) {
		writeOAuthError(w, 401, "invalid_client", "unknown client")
		return
	}
	if err != nil {
		writeInternalError(w, err)
		return
	}
	if client.ClientSecretHash != "" {
		if subtle.ConstantTimeCompare([]byte(sha256Hex(clientSecret)), []byte(client.ClientSecretHash)) != 1 {
			writeOAuthError(w, 401, "invalid_client", "client authentication failed")
			return
		}
	}
	switch r.FormValue("grant_type") {
	case "authorization_code":
		code := r.FormValue("code")
		redirectURI := r.FormValue("redirect_uri")
		verifier := r.FormValue("code_verifier")
		resource := r.FormValue("resource")
		if code == "" || redirectURI == "" || verifier == "" {
			writeOAuthError(w, 400, "invalid_request", "code, redirect_uri and code_verifier are required")
			return
		}
		if len(verifier) < 43 || len(verifier) > 128 {
			writeOAuthError(w, 400, "invalid_request", "code_verifier must be 43 to 128 characters")
			return
		}
		sum := sha256.Sum256([]byte(verifier))
		challenge := base64.RawURLEncoding.EncodeToString(sum[:])
		grant, err := s.store.ConsumeOAuthCode(r.Context(), code, clientID, redirectURI, challenge, resource)
		if errors.Is(err, postgres.ErrNotFound) {
			writeOAuthError(w, 400, "invalid_grant", "authorization code is invalid or expired")
			return
		}
		if err != nil {
			writeInternalError(w, err)
			return
		}
		pair, err := s.store.IssueOAuthTokens(r.Context(), *grant, clientID, oauthAccessTTL, oauthRefreshTTL)
		if err != nil {
			writeInternalError(w, err)
			return
		}
		writeOAuthTokens(w, pair)
	case "refresh_token":
		refresh := r.FormValue("refresh_token")
		if refresh == "" {
			writeOAuthError(w, 400, "invalid_request", "refresh_token is required")
			return
		}
		pair, err := s.store.RotateOAuthToken(r.Context(), refresh, clientID, oauthAccessTTL, oauthRefreshTTL)
		if errors.Is(err, postgres.ErrNotFound) {
			writeOAuthError(w, 400, "invalid_grant", "refresh token is invalid or expired")
			return
		}
		if err != nil {
			writeInternalError(w, err)
			return
		}
		writeOAuthTokens(w, pair)
	default:
		writeOAuthError(w, 400, "unsupported_grant_type", "grant_type must be authorization_code or refresh_token")
	}
}

type oauthAuthorizeParams struct {
	ClientID            string `json:"client_id"`
	RedirectURI         string `json:"redirect_uri"`
	ResponseType        string `json:"response_type"`
	CodeChallenge       string `json:"code_challenge"`
	CodeChallengeMethod string `json:"code_challenge_method"`
	Scope               string `json:"scope"`
	Resource            string `json:"resource"`
	State               string `json:"state"`
	Decision            string `json:"decision"`
}

func requireSignedInSession(w http.ResponseWriter, r *http.Request) (auth.Principal, bool) {
	p, _ := auth.FromContext(r.Context())
	if isAPIKeyPrincipal(p) || strings.HasPrefix(p.UserID, "oauth:") {
		writeErrorCode(w, 403, "FORBIDDEN", "Sign in with your account to manage app access.")
		return p, false
	}
	return p, true
}

func requireOAuthSession(w http.ResponseWriter, r *http.Request) (auth.Principal, bool) {
	p, ok := requireSignedInSession(w, r)
	if !ok {
		return p, false
	}
	if !canOperate(p) {
		writeErrorCode(w, 403, "FORBIDDEN", "Your role cannot connect apps to this workspace.")
		return p, false
	}
	return p, true
}

func (s *Server) oauthRevoke(w http.ResponseWriter, r *http.Request) {
	if !s.allow(w, r, "oauth-revoke:"+clientIP(r, s.trustProxy), 60.0/60, 60) {
		return
	}
	r.Body = http.MaxBytesReader(w, r.Body, 1<<20)
	if err := r.ParseForm(); err != nil {
		writeOAuthError(w, 400, "invalid_request", "invalid form body")
		return
	}
	if err := s.store.RevokeOAuthToken(r.Context(), r.FormValue("token"), r.FormValue("client_id")); err != nil {
		writeOAuthError(w, 500, "server_error", "could not revoke token")
		return
	}
	w.Header().Set("Cache-Control", "no-store")
	w.WriteHeader(200)
}

func (s *Server) listOAuthGrants(w http.ResponseWriter, r *http.Request) {
	p, ok := requireSignedInSession(w, r)
	if !ok {
		return
	}
	grants, err := s.store.ListOAuthGrants(r.Context(), p.OrgID, p.UserID)
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"grants": grants})
}

func (s *Server) revokeOAuthGrant(w http.ResponseWriter, r *http.Request) {
	p, ok := requireSignedInSession(w, r)
	if !ok {
		return
	}
	clientID := r.PathValue("clientId")
	if clientID == "" {
		writeError(w, 400, "clientId is required")
		return
	}
	if err := s.store.RevokeOAuthGrants(r.Context(), p.OrgID, p.UserID, clientID, p.UserID); err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"ok": true})
}

func (s *Server) validateOAuthAuthorize(r *http.Request, p auth.Principal, in oauthAuthorizeParams) (*postgres.OAuthClient, []string, string, error) {
	client, err := s.store.GetOAuthClient(r.Context(), in.ClientID)
	if errors.Is(err, postgres.ErrNotFound) {
		return nil, nil, "", errors.New("unknown app")
	}
	if err != nil {
		return nil, nil, "", errors.New("could not load app")
	}
	redirectOK := false
	for _, uri := range client.RedirectURIs {
		if uri == in.RedirectURI {
			redirectOK = true
			break
		}
	}
	if !redirectOK {
		return nil, nil, "", errors.New("redirect_uri does not match this app")
	}
	if in.ResponseType != "code" {
		return nil, nil, "", errors.New("response_type must be code")
	}
	if in.CodeChallenge == "" || len(in.CodeChallenge) < 43 || len(in.CodeChallenge) > 128 {
		return nil, nil, "", errors.New("a PKCE code_challenge is required")
	}
	if in.CodeChallengeMethod != "" && in.CodeChallengeMethod != "S256" {
		return nil, nil, "", errors.New("code_challenge_method must be S256")
	}
	base := s.publicBaseURL(r)
	resource := strings.TrimSpace(in.Resource)
	if resource == "" {
		resource = base + "/mcp"
	}
	if normalizeOAuthResource(resource) != normalizeOAuthResource(base) {
		return nil, nil, "", errors.New("resource must identify this MCP server")
	}
	requested := strings.Fields(in.Scope)
	granted := mcp.ClampScopes(p.Role, requested)
	if len(granted) == 0 {
		return nil, nil, "", errors.New("none of the requested permissions are allowed for your role")
	}
	return client, granted, resource, nil
}

func normalizeOAuthResource(v string) string {
	r := strings.ToLower(strings.TrimRight(strings.TrimSpace(v), "/"))
	return strings.TrimSuffix(r, "/mcp")
}

func (s *Server) oauthAuthorizePreview(w http.ResponseWriter, r *http.Request) {
	p, ok := requireOAuthSession(w, r)
	if !ok {
		return
	}
	q := r.URL.Query()
	in := oauthAuthorizeParams{
		ClientID: q.Get("client_id"), RedirectURI: q.Get("redirect_uri"), ResponseType: q.Get("response_type"),
		CodeChallenge: q.Get("code_challenge"), CodeChallengeMethod: q.Get("code_challenge_method"),
		Scope: q.Get("scope"), Resource: q.Get("resource"), State: q.Get("state"),
	}
	if in.ResponseType == "" {
		in.ResponseType = "code"
	}
	client, granted, resource, err := s.validateOAuthAuthorize(r, p, in)
	if err != nil {
		writeError(w, 400, err.Error())
		return
	}
	workspaceName, err := s.store.GetOrgName(r.Context(), p.OrgID)
	if err != nil {
		workspaceName = "your workspace"
	}
	writeJSON(w, 200, map[string]any{
		"client":          map[string]any{"id": client.ClientID, "name": client.Name},
		"workspace":       map[string]any{"id": p.OrgID, "name": workspaceName},
		"role":            p.Role,
		"scopesRequested": strings.Fields(in.Scope),
		"scopesGranted":   granted,
		"resource":        resource,
		"state":           in.State,
		"signedInAs":      p.Email,
	})
}

func buildOAuthRedirect(redirectURI string, params map[string]string) string {
	u, err := url.Parse(redirectURI)
	if err != nil {
		return redirectURI
	}
	q := u.Query()
	for k, v := range params {
		if v != "" {
			q.Set(k, v)
		}
	}
	u.RawQuery = q.Encode()
	return u.String()
}

func (s *Server) oauthAuthorize(w http.ResponseWriter, r *http.Request) {
	p, ok := requireOAuthSession(w, r)
	if !ok {
		return
	}
	r.Body = http.MaxBytesReader(w, r.Body, 1<<20)
	var in oauthAuthorizeParams
	if err := json.NewDecoder(r.Body).Decode(&in); err != nil {
		writeError(w, 400, "invalid json")
		return
	}
	if in.ResponseType == "" {
		in.ResponseType = "code"
	}
	client, granted, resource, err := s.validateOAuthAuthorize(r, p, in)
	if err != nil {
		writeError(w, 400, err.Error())
		return
	}
	switch in.Decision {
	case "deny":
		writeJSON(w, 200, map[string]any{"redirectTo": buildOAuthRedirect(in.RedirectURI, map[string]string{
			"error": "access_denied", "state": in.State,
		})})
		return
	case "approve":
	default:
		writeError(w, 400, "decision must be approve or deny")
		return
	}
	code, err := s.store.CreateOAuthCode(r.Context(), postgres.OAuthGrant{
		OrgID: p.OrgID, UserID: p.UserID, Role: p.Role, ClientID: client.ClientID,
		Scopes: granted, RedirectURI: in.RedirectURI, CodeChallenge: in.CodeChallenge, Resource: resource,
	}, oauthCodeTTL)
	if err != nil {
		writeInternalError(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"redirectTo": buildOAuthRedirect(in.RedirectURI, map[string]string{
		"code": code, "state": in.State,
	})})
}
