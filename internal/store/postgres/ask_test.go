package postgres

import (
	"context"
	"testing"
	"time"
)

func TestAskDataQueries(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	orgID, queueID := seedOrgAndQueue(t, s)

	job, err := s.AdmitJob(ctx, orgID, queueID, "send_invoice", []byte(`{"invoice":"inv_1"}`), "ask-1")
	if err != nil {
		t.Fatalf("admit: %v", err)
	}
	a, err := s.ClaimWork(ctx, queueID, "w-1", time.Minute)
	if err != nil {
		t.Fatalf("claim: %v", err)
	}
	if err := s.StartAttempt(ctx, a.AttemptID, a.FencingToken); err != nil {
		t.Fatalf("start: %v", err)
	}
	if err := s.AppendLog(ctx, orgID, job.ID, a.AttemptID, "error", "provider_error: card declined"); err != nil {
		t.Fatalf("append log: %v", err)
	}
	logs, err := s.ListLogs(ctx, job.ID, 10)
	if err != nil || len(logs) != 1 || logs[0].Line != "provider_error: card declined" {
		t.Fatalf("logs = %+v, err = %v", logs, err)
	}
	events, err := s.ListEvents(ctx, job.ID, 10)
	if err != nil || len(events) < 2 {
		t.Fatalf("events = %+v, err = %v", events, err)
	}
	state, err := s.QueueState(ctx, orgID, queueID)
	if err != nil {
		t.Fatalf("queue state: %v", err)
	}
	if state.Name != "payments" || state.Leased != 1 {
		t.Fatalf("unexpected queue state: %+v", state)
	}
	preview, err := s.PreviewReplay(ctx, job.ID)
	if err != nil || preview.NextAttempt != 2 || preview.Task != "send_invoice" {
		t.Fatalf("preview = %+v, err = %v", preview, err)
	}
	usage, err := s.GetUsage(ctx, orgID)
	if err != nil || usage.Plan != "pro" || usage.State != "active" {
		t.Fatalf("usage = %+v, err = %v", usage, err)
	}
}
