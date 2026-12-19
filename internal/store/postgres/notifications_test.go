package postgres

import (
	"context"
	"errors"
	"testing"
	"time"
)

func TestNotificationEndpointsAndDeliveryLifecycle(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	orgID, queueID := seedOrgAndQueue(t, s)
	otherOrg, _ := seedOrgAndQueue(t, s)

	ep, err := s.CreateNotificationEndpoint(ctx, orgID, "webhook", "ops", "https://example.com/hook", []string{"run.succeeded", "action.pending"}, []byte("cipher"), "user_1")
	if err != nil {
		t.Fatalf("create endpoint: %v", err)
	}
	if ep.Kind != "webhook" || len(ep.Events) != 2 {
		t.Fatalf("endpoint = %+v", ep)
	}
	if _, err := s.CreateNotificationEndpoint(ctx, orgID, "webhook", "bad", "https://example.com", []string{"unknown"}, nil, "user_1"); !errors.Is(err, ErrInvalidState) {
		t.Fatalf("bad event err = %v", err)
	}
	eps, err := s.ListNotificationEndpoints(ctx, orgID)
	if err != nil || len(eps) != 1 {
		t.Fatalf("endpoints = %+v err=%v", eps, err)
	}
	if eps, _ := s.ListNotificationEndpoints(ctx, otherOrg); len(eps) != 0 {
		t.Fatalf("cross-org endpoints = %+v", eps)
	}

	if _, err := s.AdmitJob(ctx, orgID, queueID, "echo", nil, "notif-1"); err != nil {
		t.Fatal(err)
	}
	a, err := s.ClaimWork(ctx, queueID, "w-1", 30*time.Second)
	if err != nil {
		t.Fatal(err)
	}
	if err := s.StartAttempt(ctx, a.AttemptID, a.FencingToken); err != nil {
		t.Fatal(err)
	}
	if _, err := s.CompleteAttempt(ctx, a.AttemptID, a.FencingToken, true, "", ""); err != nil {
		t.Fatal(err)
	}
	deliveries, err := s.ListNotificationDeliveries(ctx, orgID, 10)
	if err != nil || len(deliveries) != 1 || deliveries[0].EventType != "run.succeeded" || deliveries[0].Status != "pending" {
		t.Fatalf("deliveries = %+v err=%v", deliveries, err)
	}
	jobs, err := s.ClaimDueDeliveries(ctx, 10)
	if err != nil || len(jobs) != 1 || jobs[0].Kind != "webhook" || jobs[0].Target != "https://example.com/hook" || string(jobs[0].SecretCipher) != "cipher" {
		t.Fatalf("due jobs = %+v err=%v", jobs, err)
	}
	if err := s.MarkDeliveryFailed(ctx, jobs[0].ID, "upstream returned 500", 5); err != nil {
		t.Fatal(err)
	}
	deliveries, _ = s.ListNotificationDeliveries(ctx, orgID, 10)
	if deliveries[0].Status != "failed" || deliveries[0].Attempts != 1 || deliveries[0].LastError == "" {
		t.Fatalf("after fail = %+v", deliveries[0])
	}
	// Force the retry to be due now and deliver it.
	if _, err := s.Pool.Exec(ctx, `UPDATE cadelora.notification_deliveries SET next_attempt_at=now() WHERE delivery_id=$1::uuid`, jobs[0].ID); err != nil {
		t.Fatal(err)
	}
	jobs, _ = s.ClaimDueDeliveries(ctx, 10)
	if len(jobs) != 1 || jobs[0].Attempts != 1 {
		t.Fatalf("retry jobs = %+v", jobs)
	}
	if err := s.MarkDeliveryDelivered(ctx, jobs[0].ID); err != nil {
		t.Fatal(err)
	}
	deliveries, _ = s.ListNotificationDeliveries(ctx, orgID, 10)
	if deliveries[0].Status != "delivered" || deliveries[0].DeliveredAt == nil || deliveries[0].Attempts != 2 {
		t.Fatalf("after deliver = %+v", deliveries[0])
	}

	// Creating an action enqueues action.pending.
	actionJob, err := s.AdmitJob(ctx, orgID, queueID, "echo", nil, "notif-action")
	if err != nil {
		t.Fatal(err)
	}
	if _, err := s.CreateAction(ctx, orgID, actionJob.ID, "check-1", "refund", "check refund", nil); err != nil {
		t.Fatal(err)
	}
	deliveries, _ = s.ListNotificationDeliveries(ctx, orgID, 10)
	if len(deliveries) != 2 || deliveries[0].EventType != "action.pending" {
		t.Fatalf("deliveries after action = %+v", deliveries)
	}
	// Re-posting the same action key must not enqueue another action.pending delivery.
	if _, err := s.CreateAction(ctx, orgID, actionJob.ID, "check-1", "refund", "check refund", nil); err != nil {
		t.Fatal(err)
	}
	deliveries, _ = s.ListNotificationDeliveries(ctx, orgID, 10)
	if len(deliveries) != 2 {
		t.Fatalf("duplicate action enqueued delivery: %+v", deliveries)
	}

	// Two endpoints on the same event must each get their own delivery row.
	ep2, err := s.CreateNotificationEndpoint(ctx, orgID, "email", "ops email", "ops@example.com", []string{"run.succeeded"}, nil, "user_1")
	if err != nil {
		t.Fatalf("second endpoint: %v", err)
	}
	if _, err := s.AdmitJob(ctx, orgID, queueID, "echo", nil, "notif-2"); err != nil {
		t.Fatal(err)
	}
	a2, err := s.ClaimWork(ctx, queueID, "w-2", 30*time.Second)
	if err != nil {
		t.Fatal(err)
	}
	if err := s.StartAttempt(ctx, a2.AttemptID, a2.FencingToken); err != nil {
		t.Fatal(err)
	}
	if _, err := s.CompleteAttempt(ctx, a2.AttemptID, a2.FencingToken, true, "", ""); err != nil {
		t.Fatalf("complete with two endpoints: %v", err)
	}
	all, _ := s.ListNotificationDeliveries(ctx, orgID, 20)
	matched := 0
	for _, d := range all {
		if d.EventType == "run.succeeded" && d.Status == "pending" {
			matched++
		}
	}
	if matched != 2 {
		t.Fatalf("expected 2 run.succeeded deliveries for 2 endpoints, got %d: %+v", matched, all)
	}
	if err := s.DeleteNotificationEndpoint(ctx, orgID, ep2.ID, "user_1"); err != nil {
		t.Fatal(err)
	}
	if err := s.DeleteNotificationEndpoint(ctx, otherOrg, ep.ID, "user_1"); !errors.Is(err, ErrNotFound) {
		t.Fatalf("cross-org delete err = %v", err)
	}
	if err := s.DeleteNotificationEndpoint(ctx, orgID, ep.ID, "user_1"); err != nil {
		t.Fatal(err)
	}
	if eps, _ := s.ListNotificationEndpoints(ctx, orgID); len(eps) != 0 {
		t.Fatalf("endpoints after delete = %+v", eps)
	}
}

func TestNotificationEndpointUpdateAndTest(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	orgID, _ := seedOrgAndQueue(t, s)
	otherOrg, _ := seedOrgAndQueue(t, s)
	ep, err := s.CreateNotificationEndpoint(ctx, orgID, "webhook", "ops", "https://example.com/hook", []string{"run.succeeded"}, []byte("cipher"), "user_1")
	if err != nil {
		t.Fatal(err)
	}
	updated, err := s.UpdateNotificationEndpoint(ctx, orgID, ep.ID, "ops-2", "https://example.com/hook2", []string{"run.dead_lettered", "action.pending"}, false, "user_1")
	if err != nil {
		t.Fatalf("update endpoint: %v", err)
	}
	if updated.Name != "ops-2" || updated.Target != "https://example.com/hook2" || updated.Enabled || len(updated.Events) != 2 {
		t.Fatalf("updated endpoint = %+v", updated)
	}
	if _, err := s.UpdateNotificationEndpoint(ctx, orgID, ep.ID, "ops", "https://example.com/hook", []string{"bad.event"}, true, "user_1"); !errors.Is(err, ErrInvalidState) {
		t.Fatalf("invalid event update err = %v", err)
	}
	if _, err := s.UpdateNotificationEndpoint(ctx, otherOrg, ep.ID, "x", "https://example.com/x", []string{"run.succeeded"}, true, "user_2"); !errors.Is(err, ErrNotFound) {
		t.Fatalf("cross-org update err = %v", err)
	}
	deliveryID, err := s.EnqueueTestNotification(ctx, orgID, ep.ID, "user_1")
	if err != nil || deliveryID == "" {
		t.Fatalf("enqueue test: id=%q err=%v", deliveryID, err)
	}
	if _, err := s.EnqueueTestNotification(ctx, otherOrg, ep.ID, "user_2"); !errors.Is(err, ErrNotFound) {
		t.Fatalf("cross-org test err = %v", err)
	}
	deliveries, err := s.ListNotificationDeliveries(ctx, orgID, 10)
	if err != nil || len(deliveries) != 1 || deliveries[0].EventType != "notification.test" || deliveries[0].Status != "pending" {
		t.Fatalf("test delivery = %+v err=%v", deliveries, err)
	}
}

func TestNotificationDeliveryRetry(t *testing.T) {
	s := testStore(t)
	ctx := context.Background()
	orgID, _ := seedOrgAndQueue(t, s)
	otherOrg, _ := seedOrgAndQueue(t, s)
	ep, err := s.CreateNotificationEndpoint(ctx, orgID, "webhook", "ops", "https://example.com/hook", []string{"run.succeeded"}, []byte("cipher"), "user_1")
	if err != nil {
		t.Fatal(err)
	}
	deliveryID, err := s.EnqueueTestNotification(ctx, orgID, ep.ID, "user_1")
	if err != nil {
		t.Fatal(err)
	}
	if err := s.RetryNotificationDelivery(ctx, orgID, deliveryID, "user_1"); !errors.Is(err, ErrInvalidState) {
		t.Fatalf("retry pending err = %v, want ErrInvalidState", err)
	}
	if err := s.MarkDeliveryFailed(ctx, deliveryID, "upstream returned 500", 1); err != nil {
		t.Fatal(err)
	}
	deliveries, _ := s.ListNotificationDeliveries(ctx, orgID, 10)
	if len(deliveries) != 1 || deliveries[0].Status != "dead" || deliveries[0].Attempts != 1 || deliveries[0].LastError == "" {
		t.Fatalf("dead delivery = %+v", deliveries)
	}
	if err := s.RetryNotificationDelivery(ctx, otherOrg, deliveryID, "user_2"); !errors.Is(err, ErrNotFound) {
		t.Fatalf("cross-org retry err = %v, want ErrNotFound", err)
	}
	if err := s.RetryNotificationDelivery(ctx, orgID, deliveryID, "user_1"); err != nil {
		t.Fatalf("retry dead delivery: %v", err)
	}
	deliveries, _ = s.ListNotificationDeliveries(ctx, orgID, 10)
	if len(deliveries) != 1 || deliveries[0].Status != "pending" || deliveries[0].Attempts != 0 || deliveries[0].LastError != "" {
		t.Fatalf("retried delivery = %+v", deliveries)
	}
	due, err := s.ClaimDueDeliveries(ctx, 10)
	if err != nil || len(due) != 1 || due[0].ID != deliveryID {
		t.Fatalf("due after retry = %+v err=%v", due, err)
	}
	if err := s.MarkDeliveryDelivered(ctx, deliveryID); err != nil {
		t.Fatal(err)
	}
	if err := s.RetryNotificationDelivery(ctx, orgID, deliveryID, "user_1"); !errors.Is(err, ErrInvalidState) {
		t.Fatalf("retry delivered err = %v, want ErrInvalidState", err)
	}
	if err := s.RetryNotificationDelivery(ctx, orgID, "00000000-0000-0000-0000-000000000000", "user_1"); !errors.Is(err, ErrNotFound) {
		t.Fatalf("retry unknown err = %v, want ErrNotFound", err)
	}
	var auditRows int
	if err := s.Pool.QueryRow(ctx, `SELECT count(*) FROM cadelora.audit_log WHERE org_id=$1::uuid AND action='notification_delivery.retried' AND target_id=$2`, orgID, deliveryID).Scan(&auditRows); err != nil {
		t.Fatal(err)
	}
	if auditRows != 1 {
		t.Fatalf("retry audit rows = %d, want 1", auditRows)
	}
}
