package taskdef

import (
	"encoding/json"
	"errors"
	"fmt"
	"net/url"
	"regexp"
	"strings"

	"github.com/google/uuid"
)

type Builtin struct {
	Name        string `json:"name"`
	Kind        string `json:"kind"`
	Description string `json:"description"`
	PayloadHint string `json:"payloadHint"`
}

var Builtins = []Builtin{
	{Name: "echo", Kind: "builtin", Description: "Succeeds immediately. Useful for testing queues, workers and retries.", PayloadHint: `{}`},
	{Name: "sleep", Kind: "builtin", Description: "Waits for a number of seconds between 0 and 30.", PayloadHint: `{"seconds": 2}`},
	{Name: "webhook.deliver", Kind: "builtin", Description: "POSTs the payload body to an HTTPS URL. Holds the run for review if delivery is uncertain.", PayloadHint: `{"url":"https://example.com/hook","body":{"event":"ping"}}`},
	{Name: "http.request", Kind: "builtin", Description: "Calls any HTTPS API with the method, headers and JSON body you pass in the payload.", PayloadHint: `{"url":"https://api.example.com/status","method":"GET","headers":{"Authorization":"Bearer …"}}`},
	{Name: "email.send", Kind: "builtin", Description: "Sends a plain-text email through Resend. Holds the run for review if the provider outcome is uncertain.", PayloadHint: `{"to":"ops@example.com","subject":"Run finished","text":"The nightly import completed."}`},
	{Name: "ai.generate", Kind: "builtin", Description: "Generates text with Fireworks using FIREWORKS_API_KEY from the environment. Returns the text, model, token usage and finish reason in the run logs.", PayloadHint: `{"prompt":"Summarize this support ticket in one sentence.","system":"You are a concise assistant.","max_tokens":256,"temperature":0.2}`},
	{Name: "notify", Kind: "builtin", Description: "Posts a message to a Slack or Discord incoming webhook. Holds the run for review if delivery is uncertain.", PayloadHint: `{"channel":"slack","webhook_url":"https://hooks.slack.com/services/…","text":"Run finished"}`},
	{Name: "ai.embed", Kind: "builtin", Description: "Creates embeddings with Fireworks using FIREWORKS_API_KEY from the environment. Accepts one string or an array of up to 32 strings.", PayloadHint: `{"input":["first document","second document"],"model":"optional-model"}`},
	{Name: "sandbox.run", Kind: "builtin", Description: "Runs a shell command in a sandbox. Reuses a running workspace sandbox or creates an ephemeral one and deletes it afterward. Non-zero exit codes fail the run.", PayloadHint: `{"command":"node -e 'console.log(1+1)'","image":"node:24-bookworm","timeout_seconds":30}`},
	{Name: "file.transform", Kind: "builtin", Description: "Converts CSV to JSON or JSON to CSV from inline content or a ready artifact. Input and output are limited to 1 MiB.", PayloadHint: `{"from":"csv","to":"json","content":"name,age\nAda,36"}`},
}

func IsBuiltin(name string) bool {
	for _, b := range Builtins {
		if b.Name == name {
			return true
		}
	}
	return false
}

type HTTPConfig struct {
	URL            string            `json:"url"`
	Method         string            `json:"method"`
	Headers        map[string]string `json:"headers,omitempty"`
	TimeoutSeconds int               `json:"timeoutSeconds,omitempty"`
}

var nameRe = regexp.MustCompile(`^[a-z0-9][a-z0-9._-]{0,63}$`)
var headerNameRe = regexp.MustCompile(`^[A-Za-z0-9-]{1,64}$`)

func ValidateName(name string) error {
	name = strings.TrimSpace(name)
	if !nameRe.MatchString(name) {
		return errors.New("task name must be 1-64 lowercase letters, numbers, dots, dashes or underscores")
	}
	if IsBuiltin(name) {
		return fmt.Errorf("%q is a built-in task name", name)
	}
	return nil
}

func ValidateHTTPConfig(cfg HTTPConfig) (HTTPConfig, error) {
	cfg.URL = strings.TrimSpace(cfg.URL)
	u, err := url.Parse(cfg.URL)
	if err != nil || u.Scheme != "https" || u.Hostname() == "" || u.User != nil {
		return cfg, errors.New("url must be an absolute https URL")
	}
	cfg.Method = strings.ToUpper(strings.TrimSpace(cfg.Method))
	if cfg.Method == "" {
		cfg.Method = "POST"
	}
	switch cfg.Method {
	case "GET", "POST", "PUT", "PATCH", "DELETE":
	default:
		return cfg, errors.New("method must be GET, POST, PUT, PATCH or DELETE")
	}
	if cfg.TimeoutSeconds == 0 {
		cfg.TimeoutSeconds = 10
	}
	if cfg.TimeoutSeconds < 1 || cfg.TimeoutSeconds > 30 {
		return cfg, errors.New("timeoutSeconds must be between 1 and 30")
	}
	if len(cfg.Headers) > 30 {
		return cfg, errors.New("at most 30 headers are allowed")
	}
	total := 0
	for k, v := range cfg.Headers {
		if !headerNameRe.MatchString(k) {
			return cfg, fmt.Errorf("invalid header name %q", k)
		}
		if strings.HasPrefix(strings.ToLower(k), "x-cadelora-") {
			return cfg, fmt.Errorf("header %q is reserved", k)
		}
		if strings.ContainsAny(v, "\r\n") {
			return cfg, fmt.Errorf("header %q contains a newline", k)
		}
		total += len(k) + len(v)
	}
	if total > 8192 {
		return cfg, errors.New("headers are too large")
	}
	return cfg, nil
}

type HTTPRequestPayload struct {
	URL            string            `json:"url"`
	Method         string            `json:"method,omitempty"`
	Headers        map[string]string `json:"headers,omitempty"`
	Body           json.RawMessage   `json:"body,omitempty"`
	TimeoutSeconds int               `json:"timeoutSeconds,omitempty"`
}

func ValidateHTTPRequest(p HTTPRequestPayload) (HTTPRequestPayload, error) {
	p.Method = strings.ToUpper(strings.TrimSpace(p.Method))
	if p.Method == "" {
		p.Method = "GET"
	}
	cfg, err := ValidateHTTPConfig(HTTPConfig{
		URL: p.URL, Method: p.Method, Headers: p.Headers, TimeoutSeconds: p.TimeoutSeconds,
	})
	if err != nil {
		return p, err
	}
	if len(p.Body) > 1<<20 {
		return p, errors.New("body must be 1 MiB or smaller")
	}
	if len(p.Body) > 0 && string(p.Body) != "null" {
		var obj any
		if err := json.Unmarshal(p.Body, &obj); err != nil {
			return p, errors.New("body must be valid JSON")
		}
	}
	p.URL = cfg.URL
	p.Method = cfg.Method
	p.Headers = cfg.Headers
	p.TimeoutSeconds = cfg.TimeoutSeconds
	return p, nil
}

type GeneratePayload struct {
	Prompt      string   `json:"prompt"`
	Text        string   `json:"text,omitempty"`
	Input       string   `json:"input,omitempty"`
	Message     string   `json:"message,omitempty"`
	System      string   `json:"system,omitempty"`
	Model       string   `json:"model,omitempty"`
	MaxTokens   int      `json:"max_tokens,omitempty"`
	Temperature *float64 `json:"temperature,omitempty"`
}

func ValidateGeneratePayload(p GeneratePayload) (GeneratePayload, error) {
	p.Prompt = strings.TrimSpace(p.Prompt)
	if p.Prompt == "" {
		for _, fallback := range []string{p.Text, p.Input, p.Message} {
			if strings.TrimSpace(fallback) != "" {
				p.Prompt = strings.TrimSpace(fallback)
				break
			}
		}
	}
	p.System = strings.TrimSpace(p.System)
	p.Model = strings.TrimSpace(p.Model)
	if p.Prompt == "" {
		return p, errors.New("prompt is required")
	}
	if len(p.Prompt) > 20000 {
		return p, errors.New("prompt must be 20000 characters or fewer")
	}
	if len(p.System) > 4000 {
		return p, errors.New("system must be 4000 characters or fewer")
	}
	if len(p.Model) > 128 {
		return p, errors.New("model must be 128 characters or fewer")
	}
	if p.MaxTokens == 0 {
		p.MaxTokens = 512
	}
	if p.MaxTokens < 1 || p.MaxTokens > 4096 {
		return p, errors.New("max_tokens must be between 1 and 4096")
	}
	if p.Temperature == nil {
		v := 0.7
		p.Temperature = &v
	} else if *p.Temperature < 0 || *p.Temperature > 2 {
		return p, errors.New("temperature must be between 0 and 2")
	}
	return p, nil
}

type NotifyPayload struct {
	Channel    string `json:"channel"`
	WebhookURL string `json:"webhook_url"`
	Text       string `json:"text"`
}

func ValidateNotifyPayload(p NotifyPayload) (NotifyPayload, error) {
	p.Channel = strings.ToLower(strings.TrimSpace(p.Channel))
	p.WebhookURL = strings.TrimSpace(p.WebhookURL)
	p.Text = strings.TrimSpace(p.Text)
	switch p.Channel {
	case "slack", "discord":
	case "telegram":
		return p, errors.New("telegram is not supported yet because it requires a stored bot token; use slack or discord")
	case "":
		return p, errors.New("channel is required")
	default:
		return p, errors.New("channel must be slack or discord")
	}
	if p.Text == "" || len(p.Text) > 2000 {
		return p, errors.New("text is required and must be 2000 characters or fewer")
	}
	u, err := url.Parse(p.WebhookURL)
	if err != nil || u.Scheme != "https" || u.Hostname() == "" || u.User != nil {
		return p, errors.New("webhook_url must be an absolute https URL")
	}
	return p, nil
}

type EmbedPayload struct {
	Input json.RawMessage `json:"input"`
	Model string          `json:"model,omitempty"`
}

type ValidatedEmbed struct {
	Inputs []string
	Model  string
}

func ValidateEmbedPayload(p EmbedPayload) (ValidatedEmbed, error) {
	var out ValidatedEmbed
	out.Model = strings.TrimSpace(p.Model)
	if len(out.Model) > 128 {
		return out, errors.New("model must be 128 characters or fewer")
	}
	raw := strings.TrimSpace(string(p.Input))
	if raw == "" || raw == "null" {
		return out, errors.New("input is required")
	}
	var single string
	if err := json.Unmarshal(p.Input, &single); err == nil {
		out.Inputs = []string{single}
	} else {
		var list []string
		if err := json.Unmarshal(p.Input, &list); err != nil {
			return out, errors.New("input must be a string or an array of strings")
		}
		out.Inputs = list
	}
	if len(out.Inputs) == 0 {
		return out, errors.New("input must contain at least one string")
	}
	if len(out.Inputs) > 32 {
		return out, errors.New("input must contain at most 32 strings")
	}
	for i, input := range out.Inputs {
		if strings.TrimSpace(input) == "" {
			return out, fmt.Errorf("input[%d] must not be empty", i)
		}
		if len(input) > 8000 {
			return out, fmt.Errorf("input[%d] must be 8000 characters or fewer", i)
		}
	}
	return out, nil
}

type SandboxRunPayload struct {
	Command        string `json:"command"`
	Image          string `json:"image,omitempty"`
	TimeoutSeconds int    `json:"timeout_seconds,omitempty"`
}

func ValidateSandboxRunPayload(p SandboxRunPayload) (SandboxRunPayload, error) {
	p.Command = strings.TrimSpace(p.Command)
	p.Image = strings.TrimSpace(p.Image)
	if p.Command == "" {
		return p, errors.New("command is required")
	}
	if len(p.Command) > 4000 {
		return p, errors.New("command must be 4000 characters or fewer")
	}
	if len(p.Image) > 200 {
		return p, errors.New("image must be 200 characters or fewer")
	}
	if p.TimeoutSeconds == 0 {
		p.TimeoutSeconds = 30
	}
	if p.TimeoutSeconds < 1 || p.TimeoutSeconds > 60 {
		return p, errors.New("timeout_seconds must be between 1 and 60")
	}
	return p, nil
}

type FileTransformPayload struct {
	From       string `json:"from"`
	To         string `json:"to"`
	Content    string `json:"content,omitempty"`
	ArtifactID string `json:"artifact_id,omitempty"`
}

func ValidateFileTransformPayload(p FileTransformPayload) (FileTransformPayload, error) {
	p.From = strings.ToLower(strings.TrimSpace(p.From))
	p.To = strings.ToLower(strings.TrimSpace(p.To))
	p.ArtifactID = strings.TrimSpace(p.ArtifactID)
	if p.From != "csv" && p.From != "json" {
		return p, errors.New("from must be csv or json")
	}
	if p.To != "csv" && p.To != "json" {
		return p, errors.New("to must be csv or json")
	}
	if p.From == p.To {
		return p, errors.New("from and to must be different (csv to json or json to csv)")
	}
	if p.Content != "" && p.ArtifactID != "" {
		return p, errors.New("provide either content or artifact_id, not both")
	}
	if p.Content == "" && p.ArtifactID == "" {
		return p, errors.New("content or artifact_id is required")
	}
	if len(p.Content) > 1<<20 {
		return p, errors.New("content must be 1 MiB or smaller")
	}
	if p.ArtifactID != "" {
		if _, err := uuid.Parse(p.ArtifactID); err != nil {
			return p, errors.New("artifact_id must be a UUID")
		}
	}
	return p, nil
}

// NormalizePayload accepts a JSON object, or a plain text prompt for ai.generate.
func NormalizePayload(task string, raw json.RawMessage) (json.RawMessage, error) {
	trimmed := strings.TrimSpace(string(raw))
	if trimmed == "" || trimmed == "null" {
		return json.RawMessage(`{}`), nil
	}
	if strings.HasPrefix(trimmed, "\"") {
		if task != "ai.generate" {
			return nil, errors.New("payload must be a JSON object")
		}
		var text string
		if err := json.Unmarshal([]byte(trimmed), &text); err != nil {
			return nil, errors.New("payload must be a JSON object or a text prompt")
		}
		text = strings.TrimSpace(text)
		if text == "" {
			return nil, errors.New("prompt is required")
		}
		b, _ := json.Marshal(map[string]string{"prompt": text})
		return b, nil
	}
	var obj map[string]any
	if err := json.Unmarshal([]byte(trimmed), &obj); err != nil || obj == nil {
		if task == "ai.generate" {
			return nil, errors.New("payload must be a JSON object or a text prompt")
		}
		return nil, errors.New("payload must be a JSON object")
	}
	return json.RawMessage(trimmed), nil
}
