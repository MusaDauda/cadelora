package taskdef

import (
	"errors"
	"fmt"
	"net/url"
	"regexp"
	"strings"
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
