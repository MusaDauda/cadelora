package postgres

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"testing"
)

func TestArtifactLifecycle(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	orgID, queueID := seedOrgAndQueue(t, s)
	sum := sha256.Sum256([]byte("hello"))
	sha := hex.EncodeToString(sum[:])
	if _, err := s.CreateArtifact(ctx, orgID, "", "", "text/plain", 5, sha, "user_1"); !errors.Is(err, ErrInvalidState) {
		t.Fatalf("empty name err = %v", err)
	}
	if _, err := s.CreateArtifact(ctx, orgID, "", "a.txt", "text/plain", 5, "bad", "user_1"); !errors.Is(err, ErrInvalidState) {
		t.Fatalf("bad sha err = %v", err)
	}
	a, err := s.CreateArtifact(ctx, orgID, "", "hello.txt", "text/plain", 5, sha, "user_1")
	if err != nil {
		t.Fatalf("create: %v", err)
	}
	if a.State != "staging" || a.Provider != "local" || a.DeclaredSHA256 != sha {
		t.Fatalf("artifact = %+v", a)
	}
	otherOrg, _ := seedOrgAndQueue(t, s)
	if got, err := s.GetArtifact(ctx, otherOrg, a.ID); err != nil || got != nil {
		t.Fatalf("cross-org get = %+v err=%v", got, err)
	}
	ready, err := s.MarkArtifactReady(ctx, orgID, a.ID, sha)
	if err != nil || ready.State != "ready" || ready.VerifiedSHA256 != sha || ready.ReadyAt == nil {
		t.Fatalf("ready = %+v err=%v", ready, err)
	}
	if _, err := s.MarkArtifactReady(ctx, orgID, a.ID, sha); !errors.Is(err, ErrInvalidState) {
		t.Fatalf("second ready err = %v", err)
	}
	list, err := s.ListArtifacts(ctx, orgID, 10)
	if err != nil || len(list) != 1 {
		t.Fatalf("list = %+v err=%v", list, err)
	}
	if _, err := s.MarkArtifactDeleted(ctx, otherOrg, a.ID, "user", "user_1"); !errors.Is(err, ErrNotFound) {
		t.Fatalf("cross-org delete err = %v", err)
	}
	if _, err := s.MarkArtifactDeleted(ctx, orgID, a.ID, "user", "user_1"); err != nil {
		t.Fatal(err)
	}
	list, _ = s.ListArtifacts(ctx, orgID, 10)
	if len(list) != 0 {
		t.Fatalf("deleted artifact still listed: %+v", list)
	}
	// A job id must belong to the same org.
	job, err := s.AdmitJob(ctx, orgID, queueID, "echo", nil, "artifact-job")
	if err != nil {
		t.Fatal(err)
	}
	if _, err := s.CreateArtifact(ctx, otherOrg, job.ID, "x", "text/plain", 5, sha, "user_1"); !errors.Is(err, ErrNotFound) {
		t.Fatalf("cross-org job artifact err = %v", err)
	}
}
