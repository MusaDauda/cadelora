package worker

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"strings"
	"time"
)

func echoHandler(_ context.Context, _ Job) error { return nil }

func sleepHandler(ctx context.Context, job Job) error {
	var payload struct {
		Seconds float64 `json:"seconds"`
	}
	if len(job.Payload) > 0 {
		if err := json.Unmarshal(job.Payload, &payload); err != nil {
			return &TaskError{Class: "invalid_payload", Err: err}
		}
	}
	if payload.Seconds < 0 || payload.Seconds > 30 {
		return &TaskError{Class: "invalid_payload", Err: fmt.Errorf("seconds must be between 0 and 30")}
	}
	timer := time.NewTimer(time.Duration(payload.Seconds * float64(time.Second)))
	defer timer.Stop()
	select {
	case <-ctx.Done():
		return ctx.Err()
	case <-timer.C:
		return nil
	}
}

type webhookPayload struct {
	URL  string          `json:"url"`
	Body json.RawMessage `json:"body"`
}

var webhookClient = &http.Client{Timeout: 10 * time.Second}

func webhookHandler(ctx context.Context, job Job) error {
	var payload webhookPayload
	if err := json.Unmarshal(job.Payload, &payload); err != nil {
		return &TaskError{Class: "invalid_payload", Err: err}
	}
	u, err := url.Parse(strings.TrimSpace(payload.URL))
	if err != nil || (u.Scheme != "http" && u.Scheme != "https") || u.Host == "" {
		return &TaskError{Class: "invalid_payload", Err: fmt.Errorf("url must be an absolute http(s) URL")}
	}
	body := payload.Body
	if len(body) == 0 || string(body) == "null" {
		body = []byte("{}")
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, u.String(), bytes.NewReader(body))
	if err != nil {
		return &TaskError{Class: "invalid_payload", Err: err}
	}
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("X-Cadelora-Job-Id", job.JobID)
	req.Header.Set("X-Cadelora-Attempt-Id", job.AttemptID)
	req.Header.Set("X-Cadelora-Idempotency-Key", job.JobID)
	resp, err := webhookClient.Do(req)
	if err != nil {
		return &TaskError{Class: "webhook_failed", Err: err}
	}
	defer resp.Body.Close()
	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		msg, _ := io.ReadAll(io.LimitReader(resp.Body, 512))
		return &TaskError{Class: "webhook_failed", Err: fmt.Errorf("upstream returned %d: %s", resp.StatusCode, strings.TrimSpace(string(msg)))}
	}
	_, _ = io.Copy(io.Discard, io.LimitReader(resp.Body, 4096))
	return nil
}
