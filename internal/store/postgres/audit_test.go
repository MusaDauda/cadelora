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

func TestNewMutationsWriteAuditRows(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	orgID, queueID := seedOrgAndQueue(t, s)
	if _, err := s.SetQueuePaused(ctx, orgID, queueID, true, "api_key", "api_key:test"); err != nil {
		t.Fatal(err)
	}
	if _, err := s.CreateSchedule(ctx, orgID, queueID, "nightly", "echo", "* * * * *", "UTC", nil, "user", "user_1"); err != nil {
		t.Fatal(err)
	}
	if _, err := s.CreateBatch(ctx, orgID, queueID, "b1", "echo", [][]byte{[]byte(`{}`)}, "user", "user_1"); err != nil {
		t.Fatal(err)
	}
	if _, err := s.CreateArtifact(ctx, orgID, "", "a.txt", "text/plain", 1, "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855", "api_key:test"); err != nil {
		t.Fatal(err)
	}
	entries, err := s.ListAudit(ctx, orgID, "", "", 50)
	if err != nil {
		t.Fatal(err)
	}
	actions := map[string]AuditEntry{}
	for _, e := range entries {
		actions[e.Action] = e
	}
	for _, action := range []string{"queue.paused", "schedule.created", "batch.created", "artifact.created"} {
		if _, ok := actions[action]; !ok {
			t.Fatalf("missing audit action %s in %+v", action, actions)
		}
	}
	if actions["queue.paused"].ActorType != "api_key" || actions["artifact.created"].ActorType != "api_key" {
		t.Fatalf("api key actor type wrong: %+v %+v", actions["queue.paused"], actions["artifact.created"])
	}
}
