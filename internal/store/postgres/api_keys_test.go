package postgres

import (
	"context"
	"errors"
	"strings"
	"testing"
)

func TestAPIKeyLifecycle(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	orgID, _ := seedOrgAndQueue(t, s)

	if _, err := s.CreateAPIKey(ctx, orgID, "", "user_1"); !errors.Is(err, ErrInvalidState) {
		t.Fatalf("empty name err = %v", err)
	}
	created, err := s.CreateAPIKey(ctx, orgID, "CI key", "user_1")
	if err != nil {
		t.Fatalf("create: %v", err)
	}
	if !strings.HasPrefix(created.Token, "cdlr_live_") || len(created.Token) < 40 {
		t.Fatalf("token = %q", created.Token)
	}
	if created.Prefix == "" || strings.Contains(created.Prefix, created.Token[25:]) {
		t.Fatalf("prefix leaks token: %q", created.Prefix)
	}
	valid, err := s.ValidateAPIKey(ctx, created.Token)
	if err != nil {
		t.Fatalf("validate: %v", err)
	}
	if valid.OrgID != orgID || valid.LastUsedAt == nil {
		t.Fatalf("valid key = %+v", valid)
	}
	keys, err := s.ListAPIKeys(ctx, orgID)
	if err != nil || len(keys) != 1 || keys[0].Name != "CI key" {
		t.Fatalf("keys = %+v err=%v", keys, err)
	}
	otherOrg, _ := seedOrgAndQueue(t, s)
	if err := s.RevokeAPIKey(ctx, otherOrg, created.ID, "user_1"); !errors.Is(err, ErrNotFound) {
		t.Fatalf("cross-org revoke err = %v", err)
	}
	if err := s.RevokeAPIKey(ctx, orgID, created.ID, "user_1"); err != nil {
		t.Fatalf("revoke: %v", err)
	}
	if _, err := s.ValidateAPIKey(ctx, created.Token); !errors.Is(err, ErrNotFound) {
		t.Fatalf("revoked key err = %v", err)
	}
	keys, _ = s.ListAPIKeys(ctx, orgID)
	if len(keys) != 1 || keys[0].RevokedAt == nil {
		t.Fatalf("keys after revoke = %+v", keys)
	}
}
