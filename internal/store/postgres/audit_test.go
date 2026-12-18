package postgres

import (
	"context"
	"testing"
)

func TestRecordAndListAudit(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	orgID, _ := seedOrgAndQueue(t, s)
	otherOrg, _ := seedOrgAndQueue(t, s)
	if err := s.RecordAudit(ctx, orgID, "user", "user_1", "queue.paused", "queue", "q-1", map[string]any{"name": "default"}); err != nil {
		t.Fatal(err)
	}
	if err := s.RecordAudit(ctx, orgID, "user", "user_2", "batch.created", "batch", "b-1", nil); err != nil {
		t.Fatal(err)
	}
	entries, err := s.ListAudit(ctx, orgID, "", "", 10)
	if err != nil || len(entries) != 2 {
		t.Fatalf("entries = %+v err=%v", entries, err)
	}
	filtered, err := s.ListAudit(ctx, orgID, "queue.paused", "", 10)
	if err != nil || len(filtered) != 1 || filtered[0].ActorID != "user_1" || string(filtered[0].Metadata) == "{}" {
		t.Fatalf("filtered = %+v err=%v", filtered, err)
	}
	byActor, _ := s.ListAudit(ctx, orgID, "", "user_2", 10)
	if len(byActor) != 1 || byActor[0].Action != "batch.created" {
		t.Fatalf("by actor = %+v", byActor)
	}
	if other, _ := s.ListAudit(ctx, otherOrg, "", "", 10); len(other) != 0 {
		t.Fatalf("cross-org audit = %+v", other)
	}
}
