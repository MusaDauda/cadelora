package httpapi

import (
	"net/http/httptest"
	"testing"
)

func TestClientIPTrustProxy(t *testing.T) {
	req := httptest.NewRequest("GET", "/", nil)
	req.RemoteAddr = "1.2.3.4:5555"
	req.Header.Set("X-Forwarded-For", "9.9.9.9, 10.0.0.1")
	if got := clientIP(req, false); got != "1.2.3.4" {
		t.Fatalf("untrusted clientIP = %q", got)
	}
	if got := clientIP(req, true); got != "9.9.9.9" {
		t.Fatalf("trusted clientIP = %q", got)
	}
}
