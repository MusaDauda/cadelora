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
	if created.Prefix != created.Token[:20] || len(created.Prefix) != 20 {
		t.Fatalf("prefix = %q, token prefix = %q", created.Prefix, created.Token[:20])
	}
	var storedHash string
	if err := s.Pool.QueryRow(ctx, `SELECT key_hash FROM cadelora.api_keys WHERE api_key_id=$1::uuid`, created.ID).Scan(&storedHash); err != nil {
		t.Fatal(err)
	}
	if storedHash == created.Token || len(storedHash) != 64 {
		t.Fatalf("stored hash = %q", storedHash)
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
	var audits int
	if err := s.Pool.QueryRow(ctx, `SELECT count(*) FROM cadelora.audit_log WHERE org_id=$1::uuid AND action IN ('api_key.created','api_key.revoked')`, orgID).Scan(&audits); err != nil {
		t.Fatal(err)
	}
	if audits != 2 {
		t.Fatalf("api key audit rows = %d, want 2", audits)
	}
}
