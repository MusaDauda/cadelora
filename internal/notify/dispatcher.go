package notify

import (
	"bytes"
	"context"
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"strings"
	"time"

	"github.com/MusaDauda/cadelora-/internal/netguard"
	"github.com/MusaDauda/cadelora-/internal/store/postgres"
)

type Store interface {
	ClaimDueDeliveries(ctx context.Context, limit int) ([]postgres.DeliveryJob, error)
	MarkDeliveryDelivered(ctx context.Context, deliveryID string) error
	MarkDeliveryFailed(ctx context.Context, deliveryID string, errMsg string, maxAttempts int) error
}

type Dispatcher struct {
	Store        Store
	Key          []byte
	Client       *http.Client
	ResendAPIKey string
	ResendBase   string
	From         string
	MaxAttempts  int
}

func NewDispatcher(store Store, key []byte, resendKey, from string) *Dispatcher {
	if from == "" {
		from = "Cadelora <notifications@example.com>"
	}
	return &Dispatcher{
		Store: store, Key: key, Client: netguard.NewClient(15 * time.Second),
		ResendAPIKey: resendKey, ResendBase: "https://api.resend.com", From: from, MaxAttempts: 5,
	}
}

func (d *Dispatcher) ProcessDue(ctx context.Context, limit int) (int, error) {
	if limit <= 0 || limit > 20 {
		limit = 20
	}
	jobs, err := d.Store.ClaimDueDeliveries(ctx, limit)
	if err != nil {
		return 0, err
	}
	var firstErr error
	for _, job := range jobs {
		if err := d.deliver(ctx, job); err != nil {
			if markErr := d.Store.MarkDeliveryFailed(ctx, job.ID, err.Error(), d.MaxAttempts); markErr != nil && firstErr == nil {
				firstErr = markErr
			}
			if firstErr == nil {
				firstErr = err
			}
			continue
		}
		if err := d.Store.MarkDeliveryDelivered(ctx, job.ID); err != nil && firstErr == nil {
			firstErr = err
		}
	}
	return len(jobs), firstErr
}

func (d *Dispatcher) deliver(ctx context.Context, job postgres.DeliveryJob) error {
	switch job.Kind {
	case "webhook":
		return d.deliverWebhook(ctx, job)
	case "email":
		return d.deliverEmail(ctx, job)
	default:
		return fmt.Errorf("unsupported endpoint kind %q", job.Kind)
	}
}

func (d *Dispatcher) deliverWebhook(ctx context.Context, job postgres.DeliveryJob) error {
	u, err := url.Parse(strings.TrimSpace(job.Target))
	if err != nil || u.Scheme != "https" || u.Hostname() == "" || u.User != nil {
		return errors.New("webhook target must be an absolute https URL")
	}
	if len(d.Key) == 0 {
		return errors.New("encryption key is not configured")
	}
	secret, err := DecryptSecret(d.Key, job.SecretCipher)
	if err != nil {
		return errors.New("could not decrypt webhook secret")
	}
	ts := time.Now().Unix()
	mac := hmac.New(sha256.New, secret)
	fmt.Fprintf(mac, "%d.", ts)
	mac.Write(job.Payload)
	signature := fmt.Sprintf("t=%d,v1=%s", ts, hex.EncodeToString(mac.Sum(nil)))
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, u.String(), bytes.NewReader(job.Payload))
	if err != nil {
		return err
	}
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("User-Agent", "Cadelora-Webhooks/1")
	req.Header.Set("X-Cadelora-Event", job.EventType)
	req.Header.Set("X-Cadelora-Delivery", job.ID)
	req.Header.Set("X-Cadelora-Signature", signature)
	client := d.Client
	if client == nil {
		client = netguard.NewClient(15 * time.Second)
	}
	resp, err := client.Do(req)
	if err != nil {
		if errors.Is(err, netguard.ErrBlockedTarget) {
			return errors.New("webhook target is not allowed")
		}
		return errors.New("webhook request failed")
	}
	defer resp.Body.Close()
	_, _ = io.Copy(io.Discard, io.LimitReader(resp.Body, 4096))
	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return fmt.Errorf("webhook returned %d", resp.StatusCode)
	}
	return nil
}

func (d *Dispatcher) deliverEmail(ctx context.Context, job postgres.DeliveryJob) error {
	if d.ResendAPIKey == "" {
		return errors.New("email delivery is not configured")
	}
	subject, text := emailContent(job.EventType, job.Payload)
	body, _ := json.Marshal(map[string]any{
		"from": d.From, "to": []string{job.Target}, "subject": subject, "text": text,
	})
	base := strings.TrimRight(d.ResendBase, "/")
	if base == "" {
		base = "https://api.resend.com"
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, base+"/emails", bytes.NewReader(body))
	if err != nil {
		return err
	}
	req.Header.Set("Authorization", "Bearer "+d.ResendAPIKey)
	req.Header.Set("Content-Type", "application/json")
	client := d.Client
	if client == nil {
		client = netguard.NewClient(15 * time.Second)
	}
	resp, err := client.Do(req)
	if err != nil {
		return errors.New("email provider request failed")
	}
	defer resp.Body.Close()
	_, _ = io.Copy(io.Discard, io.LimitReader(resp.Body, 4096))
	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return fmt.Errorf("email provider returned %d", resp.StatusCode)
	}
	return nil
}

func emailContent(eventType string, payload json.RawMessage) (string, string) {
	var p struct {
		Event string `json:"event"`
		Run   struct {
			ID     string `json:"id"`
			Task   string `json:"task"`
			Status string `json:"status"`
		} `json:"run"`
		Action struct {
			Kind    string `json:"kind"`
			Summary string `json:"summary"`
		} `json:"action"`
		ErrorClass   string `json:"errorClass"`
		ErrorMessage string `json:"errorMessage"`
	}
	_ = json.Unmarshal(payload, &p)
	switch eventType {
	case "run.succeeded":
		return fmt.Sprintf("Run succeeded: %s", p.Run.Task), fmt.Sprintf("Run %s (%s) succeeded.", p.Run.ID, p.Run.Task)
	case "run.dead_lettered":
		msg := fmt.Sprintf("Run %s (%s) failed after its last attempt.", p.Run.ID, p.Run.Task)
		if p.ErrorMessage != "" {
			msg += "\n\n" + p.ErrorMessage
		}
		return fmt.Sprintf("Run failed: %s", p.Run.Task), msg
	case "action.pending":
		label := p.Action.Summary
		if label == "" {
			label = p.Action.Kind
		}
		if label == "" {
			label = "external action"
		}
		return "Action needs a check", fmt.Sprintf("Run %s has an action waiting for a decision: %s", p.Run.ID, label)
	default:
		return "Cadelora notification", string(payload)
	}
}
