package sandbox

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"strconv"
	"strings"
	"time"
)

type ArchilProvider struct {
	BaseURL string
	APIKey  string
	Client  *http.Client
}

func DefaultControlURL(region string) string {
	switch region {
	case "aws-eu-west-1":
		return "https://control.green.eu-west-1.aws.prod.archil.com"
	case "aws-us-west-2":
		return "https://control.green.us-west-2.aws.prod.archil.com"
	case "gcp-us-central1":
		return "https://control.blue.us-central1.gcp.prod.archil.com"
	default:
		return "https://control.green.us-east-1.aws.prod.archil.com"
	}
}

func NewArchilProvider(apiKey, region, controlURL string) *ArchilProvider {
	if controlURL == "" {
		controlURL = DefaultControlURL(region)
	}
	return &ArchilProvider{
		BaseURL: strings.TrimRight(controlURL, "/"),
		APIKey:  apiKey,
		Client:  &http.Client{Timeout: 30 * time.Second},
	}
}

type apiEnvelope struct {
	Success bool            `json:"success"`
	Data    json.RawMessage `json:"data"`
	Error   string          `json:"error"`
	Code    string          `json:"code"`
}

func (p *ArchilProvider) do(ctx context.Context, method, path string, body any, out any) error {
	var reader io.Reader
	if body != nil {
		raw, err := json.Marshal(body)
		if err != nil {
			return err
		}
		reader = bytes.NewReader(raw)
	}
	req, err := http.NewRequestWithContext(ctx, method, p.BaseURL+path, reader)
	if err != nil {
		return err
	}
	req.Header.Set("Authorization", "Bearer "+p.APIKey)
	if body != nil {
		req.Header.Set("Content-Type", "application/json")
	}
	resp, err := p.Client.Do(req)
	if err != nil {
		return fmt.Errorf("%w: %v", ErrUnavailable, err)
	}
	defer resp.Body.Close()
	raw, _ := io.ReadAll(io.LimitReader(resp.Body, 4<<20))
	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		var env apiEnvelope
		_ = json.Unmarshal(raw, &env)
		msg := env.Error
		if msg == "" {
			msg = strings.TrimSpace(string(raw))
			if len(msg) > 200 {
				msg = msg[:200]
			}
		}
		switch resp.StatusCode {
		case http.StatusNotFound:
			return ErrNotFound
		case http.StatusConflict:
			return fmt.Errorf("%w: %s", ErrConflict, msg)
		case http.StatusBadRequest:
			return ValidationError{Message: "sandbox request was rejected"}
		case http.StatusServiceUnavailable, http.StatusGatewayTimeout:
			return ErrUnavailable
		default:
			return fmt.Errorf("%w: HTTP %d %s", ErrUnavailable, resp.StatusCode, msg)
		}
	}
	if len(bytes.TrimSpace(raw)) == 0 {
		return nil
	}
	var env apiEnvelope
	if err := json.Unmarshal(raw, &env); err != nil {
		return fmt.Errorf("%w: invalid provider response", ErrUnavailable)
	}
	if !env.Success {
		return fmt.Errorf("%w: %s", ErrUnavailable, env.Error)
	}
	if out != nil && len(env.Data) > 0 {
		if err := json.Unmarshal(env.Data, out); err != nil {
			return fmt.Errorf("%w: invalid provider response", ErrUnavailable)
		}
	}
	return nil
}

func (p *ArchilProvider) Create(ctx context.Context, req CreateRequest) (*RemoteSandbox, error) {
	body := map[string]any{
		"name":             req.Name,
		"base_image":       req.BaseImage,
		"vcpu_count":       req.VCPUCount,
		"mem_size_mib":     req.MemSizeMiB,
		"max_ttl_seconds":  req.MaxTTLSeconds,
		"idle_ttl_seconds": req.IdleTTLSeconds,
	}
	var out RemoteSandbox
	if err := p.do(ctx, http.MethodPost, "/api/sandboxes", body, &out); err != nil {
		return nil, err
	}
	return &out, nil
}

func (p *ArchilProvider) Get(ctx context.Context, id string) (*RemoteSandbox, error) {
	var out RemoteSandbox
	err := p.do(ctx, http.MethodGet, "/api/sandboxes/"+url.PathEscape(id), nil, &out)
	if err == nil {
		return &out, nil
	}
	if !errors.Is(err, ErrNotFound) {
		return nil, err
	}
	// Archil's single-sandbox GET can report not found for a live sandbox; fall
	// back to the list so callers still see the real state.
	list, listErr := p.List(ctx)
	if listErr != nil {
		return nil, err
	}
	for i := range list {
		if list[i].ID == id {
			return &list[i], nil
		}
	}
	return nil, ErrNotFound
}

func (p *ArchilProvider) List(ctx context.Context) ([]RemoteSandbox, error) {
	var out struct {
		Sandboxes []RemoteSandbox `json:"sandboxes"`
	}
	if err := p.do(ctx, http.MethodGet, "/api/sandboxes?limit=100", nil, &out); err != nil {
		return nil, err
	}
	if out.Sandboxes == nil {
		out.Sandboxes = []RemoteSandbox{}
	}
	return out.Sandboxes, nil
}

func (p *ArchilProvider) Pause(ctx context.Context, id string) (*RemoteSandbox, error) {
	return p.action(ctx, id, "pause")
}

func (p *ArchilProvider) Resume(ctx context.Context, id string) (*RemoteSandbox, error) {
	return p.action(ctx, id, "resume")
}

func (p *ArchilProvider) Stop(ctx context.Context, id string) (*RemoteSandbox, error) {
	return p.action(ctx, id, "stop")
}

func (p *ArchilProvider) action(ctx context.Context, id, verb string) (*RemoteSandbox, error) {
	var out RemoteSandbox
	if err := p.do(ctx, http.MethodPost, "/api/sandboxes/"+url.PathEscape(id)+"/"+verb, nil, &out); err != nil {
		return nil, err
	}
	return &out, nil
}

func (p *ArchilProvider) Delete(ctx context.Context, id string) error {
	return p.do(ctx, http.MethodDelete, "/api/sandboxes/"+url.PathEscape(id), nil, nil)
}

func (p *ArchilProvider) Usage(ctx context.Context, id string) (*Usage, error) {
	var out struct {
		VCPUHours      float64 `json:"vcpu_hours"`
		MemoryGiBHours float64 `json:"memory_gib_hours"`
		Cost           float64 `json:"cost"`
		AsOf           string  `json:"as_of"`
	}
	if err := p.do(ctx, http.MethodGet, "/api/sandboxes/"+url.PathEscape(id)+"/usage", nil, &out); err != nil {
		return nil, err
	}
	return &Usage{VCPUHours: out.VCPUHours, MemoryGiBHours: out.MemoryGiBHours, CostUSD: out.Cost, AsOf: out.AsOf}, nil
}

var _ Provider = (*ArchilProvider)(nil)

func (p *ArchilProvider) ExposePort(ctx context.Context, id string, port int) (*Port, error) {
	var out Port
	if err := p.do(ctx, http.MethodPut, "/api/sandboxes/"+url.PathEscape(id)+"/ports/"+strconv.Itoa(port), nil, &out); err != nil {
		return nil, err
	}
	return &out, nil
}

func (p *ArchilProvider) ListPorts(ctx context.Context, id string) ([]Port, error) {
	var out struct {
		Ports []Port `json:"ports"`
	}
	if err := p.do(ctx, http.MethodGet, "/api/sandboxes/"+url.PathEscape(id)+"/ports", nil, &out); err != nil {
		return nil, err
	}
	if out.Ports == nil {
		out.Ports = []Port{}
	}
	return out.Ports, nil
}

func (p *ArchilProvider) UnexposePort(ctx context.Context, id string, port int) error {
	return p.do(ctx, http.MethodDelete, "/api/sandboxes/"+url.PathEscape(id)+"/ports/"+strconv.Itoa(port), nil, nil)
}
