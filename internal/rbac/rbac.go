package rbac

const (
	ScopeRead     = "mcp:read"
	ScopeWrite    = "mcp:write"
	ScopeOperator = "mcp:operator"
	ScopeAdmin    = "mcp:admin"
)

var AllScopes = []string{ScopeRead, ScopeWrite, ScopeOperator, ScopeAdmin}

func CanOperate(role string) bool {
	switch role {
	case "owner", "admin", "developer", "operator":
		return true
	}
	return false
}

func IsOperator(role string) bool {
	switch role {
	case "owner", "admin", "operator":
		return true
	}
	return false
}

func IsAdmin(role string) bool {
	return role == "owner" || role == "admin"
}

// AllowedScopes returns every MCP scope a workspace role may grant.
func AllowedScopes(role string) []string {
	out := []string{ScopeRead}
	if CanOperate(role) {
		out = append(out, ScopeWrite)
	}
	if IsOperator(role) {
		out = append(out, ScopeOperator)
	}
	if IsAdmin(role) {
		out = append(out, ScopeAdmin)
	}
	return out
}

// ClampScopes intersects requested scopes with what the role may grant.
// An empty request grants every scope the role allows.
func ClampScopes(role string, requested []string) []string {
	allowed := AllowedScopes(role)
	if len(requested) == 0 {
		return allowed
	}
	set := map[string]bool{}
	for _, s := range allowed {
		set[s] = true
	}
	out := []string{}
	seen := map[string]bool{}
	for _, s := range requested {
		if set[s] && !seen[s] {
			seen[s] = true
			out = append(out, s)
		}
	}
	return out
}
