package worker

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net"
	"net/http"
	"net/url"
	"strings"
	"time"

	"github.com/MusaDauda/cadelora/internal/netguard"
	"github.com/MusaDauda/cadelora/internal/taskdef"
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

var errBlockedTarget = netguard.ErrBlockedTarget

func safeDialContext(ctx context.Context, network, addr string) (net.Conn, error) {
	host, port, err := net.SplitHostPort(addr)
	if err != nil {
		return nil, err
	}
	var ips []net.IP
	if literal := net.ParseIP(host); literal != nil {
		ips = []net.IP{literal}
	} else {
		addrs, err := net.DefaultResolver.LookupIPAddr(ctx, host)
		if err != nil {
			return nil, err
		}
		for _, a := range addrs {
			ips = append(ips, a.IP)
		}
	}
	if len(ips) == 0 {
		return nil, fmt.Errorf("no addresses for %s", host)
	}
	for _, ip := range ips {
		if netguard.BlockedIP(ip) {
			return nil, fmt.Errorf("%w: %s", errBlockedTarget, ip.String())
		}
	}
	// Dial the checked address directly so a second DNS answer cannot redirect us.
	dialer := &net.Dialer{Timeout: 10 * time.Second, KeepAlive: 30 * time.Second}
	return dialer.DialContext(ctx, network, net.JoinHostPort(ips[0].String(), port))
}

func newWebhookClient() *http.Client {
	return &http.Client{
		Timeout: 10 * time.Second,
		Transport: &http.Transport{
			Proxy:                 nil,
			DialContext:           safeDialContext,
			TLSHandshakeTimeout:   5 * time.Second,
			ResponseHeaderTimeout: 5 * time.Second,
			MaxIdleConns:          10,
			IdleConnTimeout:       30 * time.Second,
		},
	}
}

var webhookClient = newWebhookClient()

func webhookHandler(ctx context.Context, job Job) error {
	var payload webhookPayload
	if err := json.Unmarshal(job.Payload, &payload); err != nil {
		return &TaskError{Class: "invalid_payload", Err: err}
	}
	u, err := url.Parse(strings.TrimSpace(payload.URL))
	if err != nil || u.Scheme != "https" || u.Hostname() == "" || u.User != nil {
		return &TaskError{Class: "invalid_payload", Err: fmt.Errorf("url must be an absolute https URL")}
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

	client := *webhookClient
	client.CheckRedirect = func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }
	resp, err := client.Do(req)
	if err != nil {
		if errors.Is(err, netguard.ErrBlockedTarget) {
			return &TaskError{Class: "webhook_blocked", Err: err}
		}
		return &TaskError{Class: "webhook_unknown", Err: errors.New("webhook delivery outcome is unknown")}
	}
	defer resp.Body.Close()
	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return &TaskError{Class: "webhook_failed", Err: fmt.Errorf("upstream returned %d", resp.StatusCode)}
	}
	_, _ = io.Copy(io.Discard, io.LimitReader(resp.Body, 4096))
	return nil
}

// httpTaskClient is a variable so tests can point it at a local TLS server.
var httpTaskClient = newWebhookClient()

func httpTaskHandler(ctx context.Context, job Job) error {
	var cfg taskdef.HTTPConfig
	if len(job.TaskConfig) == 0 {
		return &TaskError{Class: "invalid_task", Err: errors.New("task config is missing")}
	}
	if err := json.Unmarshal(job.TaskConfig, &cfg); err != nil {
		return &TaskError{Class: "invalid_task", Err: err}
	}
	cfg, err := taskdef.ValidateHTTPConfig(cfg)
	if err != nil {
		return &TaskError{Class: "invalid_task", Err: err}
	}
	reqCtx, cancel := context.WithTimeout(ctx, time.Duration(cfg.TimeoutSeconds)*time.Second)
	defer cancel()
	var body io.Reader
	if cfg.Method != "GET" {
		payload := job.Payload
		if len(payload) == 0 || string(payload) == "null" {
			payload = []byte("{}")
		}
		body = bytes.NewReader(payload)
	}
	req, err := http.NewRequestWithContext(reqCtx, cfg.Method, cfg.URL, body)
	if err != nil {
		return &TaskError{Class: "invalid_task", Err: err}
	}
	for k, v := range cfg.Headers {
		req.Header.Set(k, v)
	}
	if cfg.Method != "GET" && req.Header.Get("Content-Type") == "" {
		req.Header.Set("Content-Type", "application/json")
	}
	req.Header.Set("X-Cadelora-Job-Id", job.JobID)
	req.Header.Set("X-Cadelora-Attempt-Id", job.AttemptID)
	req.Header.Set("X-Cadelora-Idempotency-Key", job.JobID)

	client := *httpTaskClient
	client.Timeout = 0
	client.CheckRedirect = func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }
	resp, err := client.Do(req)
	if err != nil {
		if errors.Is(err, netguard.ErrBlockedTarget) {
			return &TaskError{Class: "http_blocked", Err: err}
		}
		if cfg.Method == "GET" {
			return &TaskError{Class: "http_failed", Err: errors.New("request failed")}
		}
		// A mutating request may have reached the server before the connection failed.
		return &TaskError{Class: "http_unknown", Err: errors.New("request outcome is unknown")}
	}
	defer resp.Body.Close()
	_, _ = io.Copy(io.Discard, io.LimitReader(resp.Body, 4096))
	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return &TaskError{Class: "http_failed", Err: fmt.Errorf("upstream returned %d", resp.StatusCode)}
	}
	return nil
}
