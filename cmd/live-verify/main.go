package main

import (
	"bytes"
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"os"
	"strings"
	"time"

	"github.com/MusaDauda/cadelora/internal/config"
	"github.com/MusaDauda/cadelora/internal/sandbox"
	"github.com/MusaDauda/cadelora/internal/store/postgres"
)

func main() {
	host := os.Getenv("DEPLOY_HOST")
	base := "https://" + host
	cfg := config.Load()
	ctx, cancel := context.WithTimeout(context.Background(), 150*time.Second)
	defer cancel()
	store, err := postgres.Open(ctx, cfg.DatabaseURL)
	if err != nil {
		panic(err)
	}
	defer store.Close()
	var orgID string
	if err := store.Pool.QueryRow(ctx, `SELECT org_id::text FROM cadelora.orgs ORDER BY created_at LIMIT 1`).Scan(&orgID); err != nil {
		panic(err)
	}
	key, err := store.CreateAPIKey(ctx, orgID, "live-verify", "script")
	if err != nil {
		panic(err)
	}
	defer store.RevokeAPIKey(context.Background(), orgID, key.ID, "script")

	mcp := func(token string, body map[string]any) map[string]any {
		b, _ := json.Marshal(body)
		req, _ := http.NewRequestWithContext(ctx, http.MethodPost, base+"/mcp", bytes.NewReader(b))
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("Authorization", "Bearer "+token)
		resp, err := http.DefaultClient.Do(req)
		if err != nil {
			panic(err)
		}
		defer resp.Body.Close()
		raw, _ := io.ReadAll(resp.Body)
		if resp.StatusCode != 200 {
			panic(fmt.Sprintf("mcp HTTP %d: %s", resp.StatusCode, raw))
		}
		var out map[string]any
		_ = json.Unmarshal(raw, &out)
		return out
	}
	call := func(token, name string, args map[string]any) map[string]any {
		out := mcp(token, map[string]any{"jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": map[string]any{"name": name, "arguments": args}})
		res, _ := out["result"].(map[string]any)
		if res["isError"] == true {
			panic(fmt.Sprintf("%s failed: %v", name, out))
		}
		sc, _ := res["structuredContent"].(map[string]any)
		return sc
	}

	// --- OAuth live flow ---
	regBody := `{"client_name":"Live Verify","redirect_uris":["https://claude.ai/api/mcp/auth_callback"],"token_endpoint_auth_method":"none"}`
	req, _ := http.NewRequestWithContext(ctx, http.MethodPost, base+"/oauth/register", strings.NewReader(regBody))
	req.Header.Set("Content-Type", "application/json")
	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		panic(err)
	}
	var reg map[string]any
	_ = json.NewDecoder(resp.Body).Decode(&reg)
	resp.Body.Close()
	clientID, _ := reg["client_id"].(string)
	if resp.StatusCode != 201 || clientID == "" {
		panic(fmt.Sprintf("register = %d %v", resp.StatusCode, reg))
	}
	rawVerifier := make([]byte, 36)
	_, _ = rand.Read(rawVerifier)
	verifier := base64.RawURLEncoding.EncodeToString(rawVerifier)
	sum := sha256.Sum256([]byte(verifier))
	challenge := base64.RawURLEncoding.EncodeToString(sum[:])
	redirectURI := "https://claude.ai/api/mcp/auth_callback"
	resource := base + "/mcp"
	code, err := store.CreateOAuthCode(ctx, postgres.OAuthGrant{
		OrgID: orgID, UserID: "oauth-live-verify", Role: "developer", ClientID: clientID,
		Scopes: []string{"mcp:read", "mcp:write"}, RedirectURI: redirectURI, CodeChallenge: challenge, Resource: resource,
	}, 5*time.Minute)
	if err != nil {
		panic(err)
	}
	form := url.Values{"grant_type": {"authorization_code"}, "client_id": {clientID}, "code": {code}, "redirect_uri": {redirectURI}, "code_verifier": {verifier}, "resource": {resource}}
	resp, err = http.PostForm(base+"/oauth/token", form)
	if err != nil {
		panic(err)
	}
	var tok map[string]any
	_ = json.NewDecoder(resp.Body).Decode(&tok)
	resp.Body.Close()
	access, _ := tok["access_token"].(string)
	refresh, _ := tok["refresh_token"].(string)
	if resp.StatusCode != 200 || !strings.HasPrefix(access, "cdlr_at_") {
		panic(fmt.Sprintf("token = %d %v", resp.StatusCode, tok))
	}
	toolsOut := mcp(access, map[string]any{"jsonrpc": "2.0", "id": 2, "method": "tools/list"})
	tools, _ := toolsOut["result"].(map[string]any)["tools"].([]any)
	fmt.Println("oauth token ok; live MCP tools:", len(tools))
	_ = call(access, "list_queues", map[string]any{})
	req, _ = http.NewRequestWithContext(ctx, http.MethodGet, base+"/api/v1/jobs", nil)
	req.Header.Set("Authorization", "Bearer "+access)
	resp, err = http.DefaultClient.Do(req)
	if err != nil {
		panic(err)
	}
	resp.Body.Close()
	if resp.StatusCode != 401 {
		panic(fmt.Sprintf("oauth token on REST = %d", resp.StatusCode))
	}
	resp, err = http.PostForm(base+"/oauth/token", url.Values{"grant_type": {"refresh_token"}, "client_id": {clientID}, "refresh_token": {refresh}})
	if err != nil {
		panic(err)
	}
	var tok2 map[string]any
	_ = json.NewDecoder(resp.Body).Decode(&tok2)
	resp.Body.Close()
	newAccess, _ := tok2["access_token"].(string)
	if resp.StatusCode != 200 || newAccess == "" || newAccess == access {
		panic(fmt.Sprintf("refresh = %d %v", resp.StatusCode, tok2))
	}
	fmt.Println("oauth refresh ok, REST isolation ok")

	// --- Sandbox live flow ---
	name := fmt.Sprintf("verify-%d", time.Now().Unix()%100000)
	created := call(key.Token, "create_sandbox", map[string]any{"name": name, "base_image": "node:24-bookworm", "vcpu_count": 1, "mem_size_mib": 512})
	sb, _ := created["sandbox"].(map[string]any)
	sbID, _ := sb["id"].(string)
	fmt.Println("sandbox created:", sbID, "status:", sb["status"])
	if sbID == "" {
		panic("no sandbox id")
	}
	defer func() {
		row, err := store.GetSandbox(context.Background(), orgID, sbID)
		if err != nil {
			return
		}
		provider := sandbox.NewArchilProvider(cfg.ArchilAPIKey, cfg.ArchilRegion, cfg.ArchilControlURL)
		if err := provider.Delete(context.Background(), row.ProviderRef); err != nil {
			fmt.Println("cleanup provider delete:", err)
		}
		if _, err := store.DeleteSandbox(context.Background(), orgID, sbID, "user", "live-verify"); err != nil {
			fmt.Println("cleanup db delete:", err)
		}
		fmt.Println("sandbox cleaned up")
	}()
	status := ""
	for i := 0; i < 45; i++ {
		got := call(key.Token, "get_sandbox", map[string]any{"sandbox_id": sbID})
		s, _ := got["sandbox"].(map[string]any)
		status, _ = s["status"].(string)
		if status == "running" {
			break
		}
		time.Sleep(2 * time.Second)
	}
	fmt.Println("sandbox status:", status)
	if status != "running" {
		panic("sandbox did not reach running")
	}
	execOut := call(key.Token, "run_in_sandbox", map[string]any{"sandbox_id": sbID, "command": "echo hello-from-sandbox && uname -m"})
	result, _ := execOut["result"].(map[string]any)
	stdout, _ := result["stdout"].(string)
	fmt.Printf("exec status=%v exit=%v stdout=%q\n", result["status"], result["exitCode"], strings.TrimSpace(stdout))
	if !strings.Contains(stdout, "hello-from-sandbox") {
		panic("exec output missing")
	}
	usageOut := call(key.Token, "get_sandbox_usage", map[string]any{"sandbox_id": sbID})
	fmt.Println("usage:", usageOut["usage"])
	fmt.Println("LIVE VERIFY OK")
}
