package postgres

import (
	"context"
	"encoding/json"
	"errors"
	"strconv"
	"strings"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
)

var ValidNotificationEvents = map[string]bool{
	"run.succeeded":     true,
	"run.dead_lettered": true,
	"action.pending":    true,
}

type NotificationEndpoint struct {
	ID        string    `json:"id"`
	OrgID     string    `json:"orgId"`
	Kind      string    `json:"kind"`
	Name      string    `json:"name"`
	Target    string    `json:"target"`
	Events    []string  `json:"events"`
	Enabled   bool      `json:"enabled"`
	CreatedBy string    `json:"createdBy"`
	CreatedAt time.Time `json:"createdAt"`
}

type NotificationDelivery struct {
	ID            string     `json:"id"`
	EndpointID    string     `json:"endpointId"`
	EndpointName  string     `json:"endpointName"`
	EndpointKind  string     `json:"endpointKind"`
	Target        string     `json:"target"`
	EventType     string     `json:"eventType"`
	Status        string     `json:"status"`
	Attempts      int        `json:"attempts"`
	NextAttemptAt time.Time  `json:"nextAttemptAt"`
	LastError     string     `json:"lastError,omitempty"`
	CreatedAt     time.Time  `json:"createdAt"`
	DeliveredAt   *time.Time `json:"deliveredAt,omitempty"`
}

type DeliveryJob struct {
	ID           string
	EndpointID   string
	OrgID        string
	EventType    string
	Payload      json.RawMessage
	Attempts     int
	Kind         string
	Target       string
	EndpointName string
	SecretCipher []byte
}

func normalizeEvents(events []string) ([]string, error) {
	if len(events) == 0 {
		return nil, ErrInvalidState
	}
	seen := map[string]bool{}
	out := make([]string, 0, len(events))
	for _, e := range events {
		e = strings.TrimSpace(e)
		if !ValidNotificationEvents[e] {
			return nil, ErrInvalidState
		}
		if !seen[e] {
			seen[e] = true
			out = append(out, e)
		}
	}
	return out, nil
}

func (s *Store) CreateNotificationEndpoint(ctx context.Context, orgID, kind, name, target string, events []string, secretCipher []byte, createdBy string) (*NotificationEndpoint, error) {
	kind = strings.TrimSpace(kind)
	name = strings.TrimSpace(name)
	target = strings.TrimSpace(target)
	if kind != "webhook" && kind != "email" {
		return nil, ErrInvalidState
	}
	if name == "" || len(name) > 100 || target == "" || len(target) > 500 {
		return nil, ErrInvalidState
	}
	evts, err := normalizeEvents(events)
	if err != nil {
		return nil, err
	}
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback(ctx)
	id := uuid.NewString()
	var ep NotificationEndpoint
	err = tx.QueryRow(ctx, `
		INSERT INTO cadelora.notification_endpoints (endpoint_id, org_id, kind, name, target, events, secret_ciphertext, created_by)
		VALUES ($1::uuid, $2::uuid, $3, $4, $5, $6, $7, $8)
		RETURNING endpoint_id::text, org_id::text, kind, name, target, events, enabled, created_by, created_at`,
		id, orgID, kind, name, target, evts, secretCipher, createdBy).Scan(
		&ep.ID, &ep.OrgID, &ep.Kind, &ep.Name, &ep.Target, &ep.Events, &ep.Enabled, &ep.CreatedBy, &ep.CreatedAt)
	if err != nil {
		return nil, err
	}
	if _, err := tx.Exec(ctx, `
		INSERT INTO cadelora.audit_log (org_id, actor_type, actor_id, action, target_type, target_id)
		VALUES ($1::uuid, 'user', $2, 'notification_endpoint.created', 'notification_endpoint', $3)`,
		orgID, createdBy, id); err != nil {
		return nil, err
	}
	if err := tx.Commit(ctx); err != nil {
		return nil, err
	}
	return &ep, nil
}

func (s *Store) ListNotificationEndpoints(ctx context.Context, orgID string) ([]NotificationEndpoint, error) {
	rows, err := s.Pool.Query(ctx, `
		SELECT endpoint_id::text, org_id::text, kind, name, target, events, enabled, created_by, created_at
		FROM cadelora.notification_endpoints WHERE org_id=$1::uuid ORDER BY created_at DESC`, orgID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []NotificationEndpoint{}
	for rows.Next() {
		var ep NotificationEndpoint
		if err := rows.Scan(&ep.ID, &ep.OrgID, &ep.Kind, &ep.Name, &ep.Target, &ep.Events, &ep.Enabled, &ep.CreatedBy, &ep.CreatedAt); err != nil {
			return nil, err
		}
		out = append(out, ep)
	}
	return out, rows.Err()
}

func (s *Store) DeleteNotificationEndpoint(ctx context.Context, orgID, endpointID, actor string) error {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)
	tag, err := tx.Exec(ctx, `DELETE FROM cadelora.notification_endpoints WHERE endpoint_id=$1::uuid AND org_id=$2::uuid`, endpointID, orgID)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrNotFound
	}
	if _, err := tx.Exec(ctx, `
		INSERT INTO cadelora.audit_log (org_id, actor_type, actor_id, action, target_type, target_id)
		VALUES ($1::uuid, 'user', $2, 'notification_endpoint.deleted', 'notification_endpoint', $3)`,
		orgID, actor, endpointID); err != nil {
		return err
	}
	return tx.Commit(ctx)
}

func (s *Store) ListNotificationDeliveries(ctx context.Context, orgID string, limit int) ([]NotificationDelivery, error) {
	if limit <= 0 || limit > 200 {
		limit = 50
	}
	rows, err := s.Pool.Query(ctx, `
		SELECT d.delivery_id::text, d.endpoint_id::text, e.name, e.kind, e.target,
		       d.event_type, d.status, d.attempts, d.next_attempt_at, COALESCE(d.last_error,''),
		       d.created_at, d.delivered_at
		FROM cadelora.notification_deliveries d
		JOIN cadelora.notification_endpoints e ON e.endpoint_id = d.endpoint_id
		WHERE d.org_id=$1::uuid
		ORDER BY d.created_at DESC LIMIT $2`, orgID, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []NotificationDelivery{}
	for rows.Next() {
		var d NotificationDelivery
		if err := rows.Scan(&d.ID, &d.EndpointID, &d.EndpointName, &d.EndpointKind, &d.Target,
			&d.EventType, &d.Status, &d.Attempts, &d.NextAttemptAt, &d.LastError, &d.CreatedAt, &d.DeliveredAt); err != nil {
			return nil, err
		}
		out = append(out, d)
	}
	return out, rows.Err()
}

// EnqueueNotificationsTx adds one delivery per subscribed endpoint inside the caller's transaction.
func (s *Store) EnqueueNotificationsTx(ctx context.Context, tx pgx.Tx, orgID, eventType string, payload map[string]any) error {
	raw, err := json.Marshal(payload)
	if err != nil {
		return err
	}
	_, err = tx.Exec(ctx, `
		INSERT INTO cadelora.notification_deliveries (delivery_id, org_id, endpoint_id, event_type, payload)
		SELECT gen_random_uuid(), e.org_id, e.endpoint_id, $1, $2::jsonb
		FROM cadelora.notification_endpoints e
		WHERE e.org_id = $3::uuid AND e.enabled AND $1 = ANY(e.events)`,
		eventType, string(raw), orgID)
	return err
}

func (s *Store) enqueueRunEvent(ctx context.Context, tx pgx.Tx, orgID, jobID, eventType string, extra map[string]any) error {
	job, err := scanJob(ctx, tx, jobID)
	if err != nil {
		return err
	}
	payload := map[string]any{
		"event":      eventType,
		"occurredAt": time.Now().UTC(),
		"run": map[string]any{
			"id": job.ID, "queueId": job.QueueID, "task": job.Task, "status": job.Status,
			"attemptCount": job.AttemptCount, "maxAttempts": job.MaxAttempts,
		},
	}
	for k, v := range extra {
		payload[k] = v
	}
	return s.EnqueueNotificationsTx(ctx, tx, orgID, eventType, payload)
}

func (s *Store) ClaimDueDeliveries(ctx context.Context, limit int) ([]DeliveryJob, error) {
	if limit <= 0 || limit > 200 {
		limit = 50
	}
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback(ctx)
	if _, err := tx.Exec(ctx, `
		UPDATE cadelora.notification_deliveries
		SET status = CASE WHEN attempts + 1 >= 5 THEN 'dead' ELSE 'pending' END,
		    attempts = attempts + 1, locked_until = NULL,
		    last_error = COALESCE(last_error, 'delivery worker stopped before finishing')
		WHERE status='sending' AND locked_until < now()`); err != nil {
		return nil, err
	}
	rows, err := tx.Query(ctx, `
		WITH due AS (
			SELECT d.delivery_id FROM cadelora.notification_deliveries d
			WHERE d.status IN ('pending','failed') AND d.next_attempt_at <= now()
			ORDER BY d.next_attempt_at
			FOR UPDATE SKIP LOCKED
			LIMIT $1
		)
		UPDATE cadelora.notification_deliveries d
		SET status='sending', locked_until=now() + interval '10 minutes'
		FROM due, cadelora.notification_endpoints e
		WHERE d.delivery_id = due.delivery_id AND e.endpoint_id = d.endpoint_id
		RETURNING d.delivery_id::text, d.endpoint_id::text, d.org_id::text, d.event_type, d.payload,
		          d.attempts, e.kind, e.target, e.name, e.secret_ciphertext`, limit)
	if err != nil {
		return nil, err
	}
	var jobs []DeliveryJob
	for rows.Next() {
		var j DeliveryJob
		if err := rows.Scan(&j.ID, &j.EndpointID, &j.OrgID, &j.EventType, &j.Payload, &j.Attempts, &j.Kind, &j.Target, &j.EndpointName, &j.SecretCipher); err != nil {
			rows.Close()
			return nil, err
		}
		jobs = append(jobs, j)
	}
	if err := rows.Err(); err != nil {
		rows.Close()
		return nil, err
	}
	rows.Close()
	if err := tx.Commit(ctx); err != nil {
		return nil, err
	}
	return jobs, nil
}

func (s *Store) MarkDeliveryDelivered(ctx context.Context, deliveryID string) error {
	_, err := s.Pool.Exec(ctx, `
		UPDATE cadelora.notification_deliveries
		SET status='delivered', delivered_at=now(), locked_until=NULL, last_error=NULL, attempts=attempts+1
		WHERE delivery_id=$1::uuid`, deliveryID)
	return err
}

func (s *Store) MarkDeliveryFailed(ctx context.Context, deliveryID string, errMsg string, maxAttempts int) error {
	if maxAttempts <= 0 {
		maxAttempts = 5
	}
	if len(errMsg) > 500 {
		errMsg = errMsg[:500]
	}
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)
	var attempts int
	if err := tx.QueryRow(ctx, `SELECT attempts FROM cadelora.notification_deliveries WHERE delivery_id=$1::uuid FOR UPDATE`, deliveryID).Scan(&attempts); err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return ErrNotFound
		}
		return err
	}
	attempts++
	status := "failed"
	var next time.Time
	if attempts >= maxAttempts {
		status = "dead"
		next = time.Now().UTC().Add(24 * time.Hour)
	} else {
		delay := time.Duration(1<<uint(attempts-1)) * time.Minute
		next = time.Now().UTC().Add(delay)
	}
	_, err = tx.Exec(ctx, `
		UPDATE cadelora.notification_deliveries
		SET status=$2, attempts=$3, next_attempt_at=$4, last_error=NULLIF($5,''), locked_until=NULL
		WHERE delivery_id=$1::uuid`, deliveryID, status, attempts, next, errMsg)
	if err != nil {
		return err
	}
	return tx.Commit(ctx)
}

func (s *Store) GetNotificationEndpoint(ctx context.Context, orgID, endpointID string) (*NotificationEndpoint, error) {
	var ep NotificationEndpoint
	err := s.Pool.QueryRow(ctx, `
		SELECT endpoint_id::text, org_id::text, kind, name, target, events, enabled, created_by, created_at
		FROM cadelora.notification_endpoints WHERE endpoint_id=$1::uuid AND org_id=$2::uuid`, endpointID, orgID).Scan(
		&ep.ID, &ep.OrgID, &ep.Kind, &ep.Name, &ep.Target, &ep.Events, &ep.Enabled, &ep.CreatedBy, &ep.CreatedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	return &ep, nil
}

func (s *Store) UpdateNotificationEndpoint(ctx context.Context, orgID, endpointID, name, target string, events []string, enabled bool, actor string) (*NotificationEndpoint, error) {
	name = strings.TrimSpace(name)
	target = strings.TrimSpace(target)
	if name == "" || len(name) > 100 || target == "" || len(target) > 500 {
		return nil, ErrInvalidState
	}
	evts, err := normalizeEvents(events)
	if err != nil {
		return nil, err
	}
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback(ctx)
	var ep NotificationEndpoint
	err = tx.QueryRow(ctx, `
		UPDATE cadelora.notification_endpoints
		SET name=$3, target=$4, events=$5, enabled=$6
		WHERE endpoint_id=$1::uuid AND org_id=$2::uuid
		RETURNING endpoint_id::text, org_id::text, kind, name, target, events, enabled, created_by, created_at`,
		endpointID, orgID, name, target, evts, enabled).Scan(
		&ep.ID, &ep.OrgID, &ep.Kind, &ep.Name, &ep.Target, &ep.Events, &ep.Enabled, &ep.CreatedBy, &ep.CreatedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	if _, err := tx.Exec(ctx, `
		INSERT INTO cadelora.audit_log (org_id, actor_type, actor_id, action, target_type, target_id, metadata)
		VALUES ($1::uuid, 'user', $2, 'notification_endpoint.updated', 'notification_endpoint', $3, $4::jsonb)`,
		orgID, actor, endpointID, `{"enabled":`+strconv.FormatBool(enabled)+`}`); err != nil {
		return nil, err
	}
	if err := tx.Commit(ctx); err != nil {
		return nil, err
	}
	return &ep, nil
}

func (s *Store) EnqueueTestNotification(ctx context.Context, orgID, endpointID, actor string) (string, error) {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return "", err
	}
	defer tx.Rollback(ctx)
	var exists bool
	if err := tx.QueryRow(ctx, `SELECT EXISTS(SELECT 1 FROM cadelora.notification_endpoints WHERE endpoint_id=$1::uuid AND org_id=$2::uuid)`, endpointID, orgID).Scan(&exists); err != nil {
		return "", err
	}
	if !exists {
		return "", ErrNotFound
	}
	payload, _ := json.Marshal(map[string]any{
		"event":      "notification.test",
		"occurredAt": time.Now().UTC(),
		"message":    "This is a test notification from Cadelora.",
	})
	id := uuid.NewString()
	if _, err := tx.Exec(ctx, `
		INSERT INTO cadelora.notification_deliveries (delivery_id, org_id, endpoint_id, event_type, payload)
		VALUES ($1::uuid, $2::uuid, $3::uuid, 'notification.test', $4::jsonb)`,
		id, orgID, endpointID, string(payload)); err != nil {
		return "", err
	}
	if _, err := tx.Exec(ctx, `
		INSERT INTO cadelora.audit_log (org_id, actor_type, actor_id, action, target_type, target_id)
		VALUES ($1::uuid, 'user', $2, 'notification_endpoint.tested', 'notification_endpoint', $3)`,
		orgID, actor, endpointID); err != nil {
		return "", err
	}
	if err := tx.Commit(ctx); err != nil {
		return "", err
	}
	return id, nil
}

// RetryNotificationDelivery resets a failed or dead delivery so the dispatcher
// picks it up again with a fresh retry budget.
func (s *Store) RetryNotificationDelivery(ctx context.Context, orgID, deliveryID, actor string) error {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)
	var status string
	err = tx.QueryRow(ctx, `
		SELECT status FROM cadelora.notification_deliveries
		WHERE delivery_id=$1::uuid AND org_id=$2::uuid
		FOR UPDATE`, deliveryID, orgID).Scan(&status)
	if errors.Is(err, pgx.ErrNoRows) {
		return ErrNotFound
	}
	if err != nil {
		return err
	}
	if status != "failed" && status != "dead" {
		return ErrInvalidState
	}
	if _, err := tx.Exec(ctx, `
		UPDATE cadelora.notification_deliveries
		SET status='pending', attempts=0, next_attempt_at=now(), locked_until=NULL, last_error=NULL
		WHERE delivery_id=$1::uuid AND org_id=$2::uuid`, deliveryID, orgID); err != nil {
		return err
	}
	if err := insertAuditTx(ctx, tx, orgID, "user", actor, "notification_delivery.retried", "notification_delivery", deliveryID, map[string]any{"previousStatus": status}); err != nil {
		return err
	}
	return tx.Commit(ctx)
}
