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
	"net/mail"
	"net/url"
	"strings"
	"time"

	"github.com/MusaDauda/cadelora/internal/config"
	"github.com/MusaDauda/cadelora/internal/fireworks"
	"github.com/MusaDauda/cadelora/internal/netguard"
	"github.com/MusaDauda/cadelora/internal/sandbox"
	"github.com/MusaDauda/cadelora/internal/store/postgres"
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

func doHTTPRequest(ctx context.Context, job Job, cfg taskdef.HTTPConfig, payload []byte) error {
	reqCtx, cancel := context.WithTimeout(ctx, time.Duration(cfg.TimeoutSeconds)*time.Second)
	defer cancel()
	var body io.Reader
	if cfg.Method != "GET" {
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
	return doHTTPRequest(ctx, job, cfg, job.Payload)
}

func httpRequestHandler(ctx context.Context, job Job) error {
	var payload taskdef.HTTPRequestPayload
	if len(job.Payload) == 0 {
		payload = taskdef.HTTPRequestPayload{}
	} else if err := json.Unmarshal(job.Payload, &payload); err != nil {
		return &TaskError{Class: "invalid_payload", Err: err}
	}
	payload, err := taskdef.ValidateHTTPRequest(payload)
	if err != nil {
		return &TaskError{Class: "invalid_payload", Err: err}
	}
	var body []byte
	if payload.Method != "GET" {
		body = payload.Body
	}
	return doHTTPRequest(ctx, job, taskdef.HTTPConfig{
		URL: payload.URL, Method: payload.Method, Headers: payload.Headers, TimeoutSeconds: payload.TimeoutSeconds,
	}, body)
}

var emailClient = &http.Client{Timeout: 15 * time.Second}

func emailHandler(cfg config.Config) HandlerFunc {
	return func(ctx context.Context, job Job) error {
		if cfg.ResendAPIKey == "" {
			return &TaskError{Class: "email_not_configured", Err: errors.New("email delivery is not configured")}
		}
		var payload struct {
			To      string `json:"to"`
			Subject string `json:"subject"`
			Text    string `json:"text"`
		}
		if err := json.Unmarshal(job.Payload, &payload); err != nil {
			return &TaskError{Class: "invalid_payload", Err: err}
		}
		to := strings.TrimSpace(payload.To)
		addr, err := mail.ParseAddress(to)
		if err != nil || addr.Address != to {
			return &TaskError{Class: "invalid_payload", Err: errors.New("to must be a valid email address")}
		}
		subject := strings.TrimSpace(payload.Subject)
		text := strings.TrimSpace(payload.Text)
		if subject == "" || len(subject) > 200 || text == "" || len(text) > 20000 {
			return &TaskError{Class: "invalid_payload", Err: errors.New("subject and text are required (subject 200 chars max, text 20000 chars max)")}
		}
		body, _ := json.Marshal(map[string]any{
			"from": cfg.NotificationFrom, "to": []string{addr.Address}, "subject": subject, "text": text,
		})
		base := strings.TrimRight(cfg.ResendAPIBase, "/")
		if base == "" {
			base = "https://api.resend.com"
		}
		req, err := http.NewRequestWithContext(ctx, http.MethodPost, base+"/emails", bytes.NewReader(body))
		if err != nil {
			return &TaskError{Class: "invalid_payload", Err: err}
		}
		req.Header.Set("Authorization", "Bearer "+cfg.ResendAPIKey)
		req.Header.Set("Content-Type", "application/json")
		resp, err := emailClient.Do(req)
		if err != nil {
			return &TaskError{Class: "email_unknown", Err: errors.New("email delivery outcome is unknown")}
		}
		defer resp.Body.Close()
		_, _ = io.Copy(io.Discard, io.LimitReader(resp.Body, 4096))
		if resp.StatusCode < 200 || resp.StatusCode >= 300 {
			return &TaskError{Class: "email_failed", Err: fmt.Errorf("email provider returned %d", resp.StatusCode)}
		}
		return nil
	}
}

func aiGenerateHandler(cfg config.Config) HandlerFunc {
	return func(ctx context.Context, job Job) error {
		if cfg.FireworksAPIKey == "" {
			return &TaskError{Class: "ai_not_configured", Err: errors.New("AI generation is not configured")}
		}
		var payload taskdef.GeneratePayload
		normalized, err := taskdef.NormalizePayload("ai.generate", job.Payload)
		if err != nil {
			return &TaskError{Class: "invalid_payload", Err: err}
		}
		if err := json.Unmarshal(normalized, &payload); err != nil {
			return &TaskError{Class: "invalid_payload", Err: err}
		}
		payload, err = taskdef.ValidateGeneratePayload(payload)
		if err != nil {
			return &TaskError{Class: "invalid_payload", Err: err}
		}
		messages := make([]fireworks.Message, 0, 2)
		if payload.System != "" {
			messages = append(messages, fireworks.Message{Role: "system", Content: payload.System})
		}
		messages = append(messages, fireworks.Message{Role: "user", Content: payload.Prompt})
		client := fireworks.New(cfg.FireworksBaseURL, cfg.FireworksAPIKey, cfg.FireworksModel)
		resp, err := client.Generate(ctx, fireworks.GenerateRequest{
			Model: payload.Model, Messages: messages, MaxTokens: payload.MaxTokens, Temperature: *payload.Temperature,
		})
		if err != nil {
			return &TaskError{Class: "ai_failed", Err: err}
		}
		choice := resp.Choices[0]
		result := map[string]any{
			"text":         choice.Message.Content,
			"model":        resp.Model,
			"usage":        resp.Usage,
			"finishReason": choice.FinishReason,
		}
		encoded, err := json.Marshal(result)
		if err != nil {
			return &TaskError{Class: "ai_failed", Err: err}
		}
		if job.Log != nil {
			_ = job.Log("info", "result: "+string(encoded))
		}
		return nil
	}
}

func notifyHandler(ctx context.Context, job Job) error {
	var payload taskdef.NotifyPayload
	if err := json.Unmarshal(job.Payload, &payload); err != nil {
		return &TaskError{Class: "invalid_payload", Err: err}
	}
	payload, err := taskdef.ValidateNotifyPayload(payload)
	if err != nil {
		return &TaskError{Class: "invalid_payload", Err: err}
	}
	bodyField := "content"
	if payload.Channel == "slack" {
		bodyField = "text"
	}
	body, _ := json.Marshal(map[string]string{bodyField: payload.Text})
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, payload.WebhookURL, bytes.NewReader(body))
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
			return &TaskError{Class: "notify_blocked", Err: err}
		}
		return &TaskError{Class: "notify_unknown", Err: errors.New("notification delivery outcome is unknown")}
	}
	defer resp.Body.Close()
	_, _ = io.Copy(io.Discard, io.LimitReader(resp.Body, 4096))
	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return &TaskError{Class: "notify_failed", Err: fmt.Errorf("notification provider returned %d", resp.StatusCode)}
	}
	result, _ := json.Marshal(map[string]any{"channel": payload.Channel, "status": "delivered", "httpStatus": resp.StatusCode})
	if job.Log != nil {
		_ = job.Log("info", "result: "+string(result))
	}
	return nil
}

func aiEmbedHandler(cfg config.Config) HandlerFunc {
	return func(ctx context.Context, job Job) error {
		if cfg.FireworksAPIKey == "" {
			return &TaskError{Class: "ai_not_configured", Err: errors.New("AI embeddings are not configured")}
		}
		var payload taskdef.EmbedPayload
		if len(job.Payload) == 0 {
			return &TaskError{Class: "invalid_payload", Err: errors.New("input is required")}
		}
		if err := json.Unmarshal(job.Payload, &payload); err != nil {
			return &TaskError{Class: "invalid_payload", Err: err}
		}
		validated, err := taskdef.ValidateEmbedPayload(payload)
		if err != nil {
			return &TaskError{Class: "invalid_payload", Err: err}
		}
		model := validated.Model
		if model == "" {
			model = cfg.FireworksEmbedModel
		}
		if model == "" {
			model = fireworks.DefaultEmbedModel
		}
		var input any = validated.Inputs
		if len(validated.Inputs) == 1 {
			input = validated.Inputs[0]
		}
		client := fireworks.New(cfg.FireworksBaseURL, cfg.FireworksAPIKey, cfg.FireworksModel)
		resp, err := client.Embed(ctx, model, input)
		if err != nil {
			return &TaskError{Class: "ai_failed", Err: err}
		}
		if len(resp.Data) != len(validated.Inputs) {
			return &TaskError{Class: "ai_failed", Err: errors.New("embedding provider returned an unexpected number of vectors")}
		}
		embeddings := make([][]float64, len(validated.Inputs))
		for _, item := range resp.Data {
			if item.Index < 0 || item.Index >= len(embeddings) || len(item.Embedding) == 0 {
				return &TaskError{Class: "ai_failed", Err: errors.New("embedding provider returned an invalid vector")}
			}
			embeddings[item.Index] = item.Embedding
		}
		for _, embedding := range embeddings {
			if len(embedding) == 0 {
				return &TaskError{Class: "ai_failed", Err: errors.New("embedding provider returned an invalid vector")}
			}
		}
		result, _ := json.Marshal(map[string]any{
			"embeddings": embeddings,
			"model":      resp.Model,
			"usage":      resp.Usage,
		})
		if job.Log != nil {
			_ = job.Log("info", "result: "+string(result))
		}
		return nil
	}
}

func sandboxRunHandler(runner SandboxRunner) HandlerFunc {
	return func(ctx context.Context, job Job) error {
		if runner == nil {
			return &TaskError{Class: "sandbox_not_configured", Err: errors.New("sandboxes are not configured")}
		}
		if strings.TrimSpace(job.OrgID) == "" {
			return &TaskError{Class: "invalid_payload", Err: errors.New("workspace is required")}
		}
		var payload taskdef.SandboxRunPayload
		if len(job.Payload) == 0 {
			return &TaskError{Class: "invalid_payload", Err: errors.New("command is required")}
		}
		if err := json.Unmarshal(job.Payload, &payload); err != nil {
			return &TaskError{Class: "invalid_payload", Err: err}
		}
		payload, err := taskdef.ValidateSandboxRunPayload(payload)
		if err != nil {
			return &TaskError{Class: "invalid_payload", Err: err}
		}
		actor := "worker"
		actorID := job.JobID
		if actorID == "" {
			actorID = job.AttemptID
		}
		var sb *postgres.Sandbox
		reused := false
		existing, listErr := runner.List(ctx, job.OrgID)
		if listErr == nil {
			for i := range existing {
				if existing[i].Status == "running" {
					sb = &existing[i]
					reused = true
					break
				}
			}
		}
		if sb == nil {
			name := sandboxRunName(job.JobID)
			created, err := runner.Create(ctx, job.OrgID, actor, actorID, sandbox.CreateInput{Name: name, BaseImage: payload.Image})
			if err != nil {
				return sandboxTaskError(err)
			}
			sb = created
			if sb.Status != "running" {
				deadline := time.Now().Add(60 * time.Second)
				for sb.Status != "running" {
					if sb.Status == "stopped" || sb.Status == "exited" || sb.Status == "failed" {
						return &TaskError{Class: "sandbox_failed", Err: fmt.Errorf("sandbox failed to start (status %s)", sb.Status)}
					}
					if time.Now().After(deadline) {
						return &TaskError{Class: "sandbox_failed", Err: errors.New("timed out waiting for sandbox to start")}
					}
					select {
					case <-ctx.Done():
						return ctx.Err()
					case <-time.After(500 * time.Millisecond):
					}
					refreshed, err := runner.Get(ctx, job.OrgID, sb.ID)
					if err != nil {
						return sandboxTaskError(err)
					}
					sb = refreshed
				}
			}
		}
		res, execErr := runner.Exec(ctx, job.OrgID, actor, actorID, sb.ID, payload.Command, payload.TimeoutSeconds)
		if res != nil {
			result, _ := json.Marshal(map[string]any{
				"sandboxId": sb.ID, "reused": reused, "stdout": res.Stdout, "stderr": res.Stderr,
				"exitCode": res.ExitCode, "status": res.Status, "durationMs": res.DurationMs,
			})
			if job.Log != nil {
				_ = job.Log("info", "result: "+string(result))
			}
		}
		var cleanupErr error
		if !reused {
			cleanupCtx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
			_, cleanupErr = runner.Delete(cleanupCtx, job.OrgID, actor, actorID, sb.ID)
			cancel()
		}
		if execErr != nil {
			return sandboxTaskError(execErr)
		}
		if cleanupErr != nil {
			return sandboxTaskError(cleanupErr)
		}
		if res == nil || res.ExitCode != 0 || res.Status != "completed" {
			code := 0
			if res != nil {
				code = res.ExitCode
			}
			return &TaskError{Class: "sandbox_failed", Err: fmt.Errorf("sandbox command exited with code %d", code)}
		}
		return nil
	}
}

func sandboxRunName(jobID string) string {
	clean := strings.ToLower(strings.ReplaceAll(strings.ReplaceAll(jobID, "-", ""), "_", ""))
	if len(clean) > 12 {
		clean = clean[:12]
	}
	if clean == "" {
		clean = fmt.Sprintf("%d", time.Now().UnixNano())
	}
	return "run-" + clean
}

func sandboxTaskError(err error) error {
	var ve sandbox.ValidationError
	switch {
	case errors.As(err, &ve):
		return &TaskError{Class: "invalid_payload", Err: errors.New(ve.Message)}
	case errors.Is(err, sandbox.ErrNotConfigured):
		return &TaskError{Class: "sandbox_not_configured", Err: errors.New("sandboxes are not configured")}
	case errors.Is(err, sandbox.ErrCapExceeded):
		return &TaskError{Class: "sandbox_limit_reached", Err: errors.New("sandbox limit reached: at most 3 active sandboxes per workspace")}
	case errors.Is(err, sandbox.ErrBudget):
		return &TaskError{Class: "sandbox_budget", Err: errors.New("workspace usage or spend limit reached")}
	case errors.Is(err, sandbox.ErrUnavailable):
		return &TaskError{Class: "sandbox_unavailable", Err: errors.New("sandbox provider is unavailable")}
	default:
		return &TaskError{Class: "sandbox_failed", Err: errors.New("sandbox command failed")}
	}
}

func fileTransformHandler(fetcher ArtifactFetcher) HandlerFunc {
	return func(ctx context.Context, job Job) error {
		var payload taskdef.FileTransformPayload
		if len(job.Payload) == 0 {
			return &TaskError{Class: "invalid_payload", Err: errors.New("from and to are required")}
		}
		if err := json.Unmarshal(job.Payload, &payload); err != nil {
			return &TaskError{Class: "invalid_payload", Err: err}
		}
		payload, err := taskdef.ValidateFileTransformPayload(payload)
		if err != nil {
			return &TaskError{Class: "invalid_payload", Err: err}
		}
		content := payload.Content
		if payload.ArtifactID != "" {
			if fetcher == nil {
				return &TaskError{Class: "artifact_unavailable", Err: errors.New("artifact storage is not configured")}
			}
			if strings.TrimSpace(job.OrgID) == "" {
				return &TaskError{Class: "invalid_payload", Err: errors.New("workspace is required for artifact input")}
			}
			data, err := fetcher.FetchArtifact(ctx, job.OrgID, payload.ArtifactID)
			if err != nil {
				return &TaskError{Class: "artifact_unavailable", Err: err}
			}
			content = string(data)
		}
		if len(content) > 1<<20 {
			return &TaskError{Class: "invalid_payload", Err: errors.New("input must be 1 MiB or smaller")}
		}
		output, rows, err := transformContent(payload.From, payload.To, content)
		if err != nil {
			return &TaskError{Class: "file_transform_failed", Err: err}
		}
		if len(output) > 1<<20 {
			return &TaskError{Class: "file_transform_failed", Err: errors.New("output is larger than 1 MiB")}
		}
		result, _ := json.Marshal(map[string]any{
			"from": payload.From, "to": payload.To, "output": output, "bytes": len(output), "rows": rows,
		})
		if job.Log != nil {
			_ = job.Log("info", "result: "+string(result))
		}
		return nil
	}
}
