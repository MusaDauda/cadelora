package mcp

import "testing"

func TestToolVisibleToRespectsPermsAndScopes(t *testing.T) {
	readTool := Tool{Name: "list_runs", scope: ScopeRead}
	writeTool := Tool{Name: "run_task", scope: ScopeWrite, perm: operatePerm}
	operatorTool := Tool{Name: "replay_run", scope: ScopeOperator, perm: operatorPerm}
	adminTool := Tool{Name: "list_audit", scope: ScopeAdmin, perm: adminPerm}
	usageTool := Tool{Name: "get_usage", scope: ScopeRead, perm: sessionPerm("API keys cannot read usage data")}

	readKey := Caller{Role: "developer", ActorType: "api_key", Scoped: true, Scopes: []string{ScopeRead}}
	if !readTool.visibleTo(readKey) || writeTool.visibleTo(readKey) || operatorTool.visibleTo(readKey) || adminTool.visibleTo(readKey) || usageTool.visibleTo(readKey) {
		t.Fatal("read API key visibility is wrong")
	}
	writeKey := Caller{Role: "developer", ActorType: "api_key", Scoped: true, Scopes: []string{ScopeRead, ScopeWrite}}
	if !readTool.visibleTo(writeKey) || !writeTool.visibleTo(writeKey) || operatorTool.visibleTo(writeKey) || adminTool.visibleTo(writeKey) || usageTool.visibleTo(writeKey) {
		t.Fatal("read/write API key visibility is wrong")
	}
	developer := Caller{Role: "developer", ActorType: "user"}
	if !readTool.visibleTo(developer) || !writeTool.visibleTo(developer) || operatorTool.visibleTo(developer) || adminTool.visibleTo(developer) || !usageTool.visibleTo(developer) {
		t.Fatal("developer session visibility is wrong")
	}
	admin := Caller{Role: "admin", ActorType: "user"}
	if !operatorTool.visibleTo(admin) || !adminTool.visibleTo(admin) || !usageTool.visibleTo(admin) {
		t.Fatal("admin session visibility is wrong")
	}
	scopedOAuth := Caller{Role: "admin", ActorType: "user", Scoped: true, Scopes: []string{ScopeRead}}
	if !readTool.visibleTo(scopedOAuth) || writeTool.visibleTo(scopedOAuth) || adminTool.visibleTo(scopedOAuth) {
		t.Fatal("scoped OAuth visibility is wrong")
	}
}
