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

var errBlockedTarget = errors.New("webhook target is not allowed")

var blockedCIDRs = func() []*net.IPNet {
	raw := []string{
		"0.0.0.0/8", "10.0.0.0/8", "100.64.0.0/10", "127.0.0.0/8", "169.254.0.0/16",
		"172.16.0.0/12", "192.0.0.0/24", "192.0.2.0/24", "192.168.0.0/16",
		"198.18.0.0/15", "198.51.100.0/24", "203.0.113.0/24", "224.0.0.0/4", "240.0.0.0/4",
		"::/128", "::1/128", "fc00::/7", "fe80::/10", "ff00::/8", "2001:db8::/32",
	}
	out := make([]*net.IPNet, 0, len(raw))
	for _, c := range raw {
		_, n, err := net.ParseCIDR(c)
		if err != nil {
			panic(err)
		}
		out = append(out, n)
	}
	return out
}()

func blockedIP(ip net.IP) bool {
	if ip == nil {
		return true
	}
	if v4 := ip.To4(); v4 != nil {
		ip = v4
	}
	if ip.IsLoopback() || ip.IsPrivate() || ip.IsUnspecified() || ip.IsLinkLocalUnicast() || ip.IsLinkLocalMulticast() || ip.IsMulticast() {
		return true
	}
	for _, n := range blockedCIDRs {
		if n.Contains(ip) {
			return true
		}
	}
	return false
}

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
		if blockedIP(ip) {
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
		if errors.Is(err, errBlockedTarget) {
			return &TaskError{Class: "webhook_blocked", Err: err}
		}
		return &TaskError{Class: "webhook_failed", Err: err}
	}
	defer resp.Body.Close()
	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return &TaskError{Class: "webhook_failed", Err: fmt.Errorf("upstream returned %d", resp.StatusCode)}
	}
	_, _ = io.Copy(io.Discard, io.LimitReader(resp.Body, 4096))
	return nil
}
