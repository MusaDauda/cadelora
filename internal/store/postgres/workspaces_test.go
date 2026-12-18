package postgres

import (
	"context"
	"testing"
)

func TestEnsureWorkspaceCreatesDefaultQueueAndMember(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	orgID, err := s.EnsureWorkspace(ctx, "org_clerk_123", "user_1", "ada@example.com", "Ada", "admin")
	if err != nil {
		t.Fatalf("ensure: %v", err)
	}
	again, err := s.EnsureWorkspace(ctx, "org_clerk_123", "user_1", "ada@example.com", "Ada", "admin")
	if err != nil || again != orgID {
		t.Fatalf("second ensure = %s, %v", again, err)
	}
	queues, err := s.ListQueues(ctx, orgID)
	if err != nil || len(queues) != 1 || queues[0].Name != "default" {
		t.Fatalf("queues = %+v err=%v", queues, err)
	}
	members, err := s.ListMembers(ctx, orgID)
	if err != nil || len(members) != 1 || members[0].Role != "admin" || members[0].Email != "ada@example.com" {
		t.Fatalf("members = %+v err=%v", members, err)
	}
	summary, err := s.GetUsageSummary(ctx, orgID)
	if err != nil || summary.Plan != "pro" {
		t.Fatalf("summary = %+v err=%v", summary, err)
	}
}
