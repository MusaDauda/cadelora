package postgres

import (
	"context"
	"errors"
	"strings"
	"testing"
	"time"
)

func TestShareLinkLifecycle(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	orgID, queueID := seedOrgAndQueue(t, s)
	job, err := s.AdmitJob(ctx, orgID, queueID, "echo", nil, "share-1")
	if err != nil {
		t.Fatal(err)
	}
	a, err := s.ClaimWork(ctx, queueID, "w-1", 30*time.Second)
	if err != nil {
		t.Fatal(err)
	}
	if err := s.StartAttempt(ctx, a.AttemptID, a.FencingToken); err != nil {
		t.Fatal(err)
	}
	link, err := s.CreateShareLink(ctx, orgID, job.ID, "user_1", time.Now().UTC().Add(time.Hour))
	if err != nil {
		t.Fatalf("create share link: %v", err)
	}
	if !strings.HasPrefix(link.Token, "cdlr_share_") || link.Prefix != link.Token[:20] {
		t.Fatalf("token/prefix = %q %q", link.Token, link.Prefix)
	}
	var storedHash string
	if err := s.Pool.QueryRow(ctx, `SELECT token_hash FROM cadelora.share_links WHERE share_id=$1::uuid`, link.ID).Scan(&storedHash); err != nil {
		t.Fatal(err)
	}
	if storedHash == link.Token || len(storedHash) != 64 {
		t.Fatalf("stored hash = %q", storedHash)
	}
	links, err := s.ListShareLinks(ctx, orgID, job.ID)
	if err != nil || len(links) != 1 || links[0].ID != link.ID {
		t.Fatalf("links = %+v err=%v", links, err)
	}
	shared, err := s.ResolveShareLink(ctx, link.Token)
	if err != nil {
		t.Fatalf("resolve: %v", err)
	}
	if shared.Task != "echo" || len(shared.Attempts) != 1 || shared.Attempts[0].AttemptNo != 1 {
		t.Fatalf("shared = %+v", shared)
	}
	otherOrg, _ := seedOrgAndQueue(t, s)
	if _, err := s.CreateShareLink(ctx, otherOrg, job.ID, "user_1", time.Now().UTC().Add(time.Hour)); !errors.Is(err, ErrNotFound) {
		t.Fatalf("cross-org create err = %v", err)
	}
	if err := s.RevokeShareLink(ctx, otherOrg, link.ID, "user_1"); !errors.Is(err, ErrNotFound) {
		t.Fatalf("cross-org revoke err = %v", err)
	}
	if err := s.RevokeShareLink(ctx, orgID, link.ID, "user_1"); err != nil {
		t.Fatal(err)
	}
	if _, err := s.ResolveShareLink(ctx, link.Token); !errors.Is(err, ErrNotFound) {
		t.Fatalf("revoked resolve err = %v", err)
	}
	expired, err := s.CreateShareLink(ctx, orgID, job.ID, "user_1", time.Now().UTC().Add(-time.Minute))
	if err != nil {
		t.Fatal(err)
	}
	if _, err := s.ResolveShareLink(ctx, expired.Token); !errors.Is(err, ErrNotFound) {
		t.Fatalf("expired resolve err = %v", err)
	}
}
