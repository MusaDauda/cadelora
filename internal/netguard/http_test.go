package netguard

import (
	"errors"
	"net"
	"net/http"
	"testing"
	"time"
)

func TestBlockedIP(t *testing.T) {
	blocked := []string{"127.0.0.1", "10.0.0.1", "172.16.0.1", "192.168.1.1", "169.254.169.254", "100.64.0.1", "::1", "fc00::1", "fe80::1", "::ffff:127.0.0.1", "64:ff9b::1"}
	for _, raw := range blocked {
		if !BlockedIP(net.ParseIP(raw)) {
			t.Fatalf("%s should be blocked", raw)
		}
	}
	for _, raw := range []string{"8.8.8.8", "1.1.1.1", "2606:4700:4707::1"} {
		if BlockedIP(net.ParseIP(raw)) {
			t.Fatalf("%s should be allowed", raw)
		}
	}
}

func TestClientBlocksPrivateAndRedirects(t *testing.T) {
	c := NewClient(2 * time.Second)
	if _, err := c.Get("https://127.0.0.1/"); !errors.Is(err, ErrBlockedTarget) {
		t.Fatalf("private address error = %v, want ErrBlockedTarget", err)
	}
	req, _ := http.NewRequest("GET", "https://example.com", nil)
	if err := c.CheckRedirect(req, nil); err != http.ErrUseLastResponse {
		t.Fatalf("redirect policy = %v", err)
	}
}
