package auth

import (
	"crypto/rand"
	"crypto/rsa"
	"encoding/base64"
	"encoding/json"
	"math/big"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/golang-jwt/jwt/v5"
)

func TestClerkAuthenticatesSignedToken(t *testing.T) {
	key, err := rsa.GenerateKey(rand.Reader, 2048)
	if err != nil {
		t.Fatal(err)
	}
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		_ = json.NewEncoder(w).Encode(map[string]any{"keys": []map[string]any{{
			"kty": "RSA", "kid": "test-key",
			"n": base64.RawURLEncoding.EncodeToString(key.N.Bytes()),
			"e": base64.RawURLEncoding.EncodeToString(big.NewInt(int64(key.E)).Bytes()),
		}}})
	}))
	defer srv.Close()

	tok := jwt.NewWithClaims(jwt.SigningMethodRS256, jwt.MapClaims{
		"sub": "user_1", "org_id": "org_1", "org_role": "org:admin", "iss": srv.URL, "exp": time.Now().Add(time.Hour).Unix(),
	})
	tok.Header["kid"] = "test-key"
	signed, err := tok.SignedString(key)
	if err != nil {
		t.Fatal(err)
	}
	req := httptest.NewRequest(http.MethodGet, "/", nil)
	req.Header.Set("Authorization", "Bearer "+signed)
	p, err := NewClerk(srv.URL).Authenticate(req)
	if err != nil {
		t.Fatalf("authenticate: %v", err)
	}
	if p.UserID != "user_1" || p.OrgID != "org_1" || p.Role != "admin" {
		t.Fatalf("principal = %+v", p)
	}
}

func TestClerkReadsRoleFromOrgClaim(t *testing.T) {
	key, err := rsa.GenerateKey(rand.Reader, 2048)
	if err != nil {
		t.Fatal(err)
	}
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		_ = json.NewEncoder(w).Encode(map[string]any{"keys": []map[string]any{{
			"kty": "RSA", "kid": "test-key",
			"n": base64.RawURLEncoding.EncodeToString(key.N.Bytes()),
			"e": base64.RawURLEncoding.EncodeToString(big.NewInt(int64(key.E)).Bytes()),
		}}})
	}))
	defer srv.Close()
	tok := jwt.NewWithClaims(jwt.SigningMethodRS256, jwt.MapClaims{
		"sub": "user_2", "o": map[string]any{"id": "org_2", "role": "org:viewer"},
		"iss": srv.URL, "exp": time.Now().Add(time.Hour).Unix(),
	})
	tok.Header["kid"] = "test-key"
	signed, _ := tok.SignedString(key)
	req := httptest.NewRequest(http.MethodGet, "/", nil)
	req.Header.Set("Authorization", "Bearer "+signed)
	p, err := NewClerk(srv.URL).Authenticate(req)
	if err != nil {
		t.Fatal(err)
	}
	if p.OrgID != "org_2" || p.Role != "viewer" {
		t.Fatalf("principal = %+v", p)
	}
}

func TestClerkRefreshesJWKSOnUnknownKey(t *testing.T) {
	key1, _ := rsa.GenerateKey(rand.Reader, 2048)
	key2, _ := rsa.GenerateKey(rand.Reader, 2048)
	calls := 0
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		calls++
		keys := []map[string]any{{"kty": "RSA", "kid": "k1", "n": base64.RawURLEncoding.EncodeToString(key1.N.Bytes()), "e": base64.RawURLEncoding.EncodeToString(big.NewInt(int64(key1.E)).Bytes())}}
		if calls > 1 {
			keys = append(keys, map[string]any{"kty": "RSA", "kid": "k2", "n": base64.RawURLEncoding.EncodeToString(key2.N.Bytes()), "e": base64.RawURLEncoding.EncodeToString(big.NewInt(int64(key2.E)).Bytes())})
		}
		_ = json.NewEncoder(w).Encode(map[string]any{"keys": keys})
	}))
	defer srv.Close()
	tok1 := jwt.NewWithClaims(jwt.SigningMethodRS256, jwt.MapClaims{"sub": "u1", "org_id": "o1", "org_role": "org:admin", "iss": srv.URL, "exp": time.Now().Add(time.Hour).Unix()})
	tok1.Header["kid"] = "k1"
	s1, _ := tok1.SignedString(key1)
	req := httptest.NewRequest(http.MethodGet, "/", nil)
	req.Header.Set("Authorization", "Bearer "+s1)
	if _, err := NewClerk(srv.URL).Authenticate(req); err != nil {
		t.Fatalf("first token: %v", err)
	}
	// New instance caches k1 first, then must refresh when k2 appears.
	c := NewClerk(srv.URL)
	if _, err := c.Authenticate(req); err != nil {
		t.Fatalf("warm cache: %v", err)
	}
	tok2 := jwt.NewWithClaims(jwt.SigningMethodRS256, jwt.MapClaims{"sub": "u2", "org_id": "o1", "org_role": "org:admin", "iss": srv.URL, "exp": time.Now().Add(time.Hour).Unix()})
	tok2.Header["kid"] = "k2"
	s2, _ := tok2.SignedString(key2)
	req2 := httptest.NewRequest(http.MethodGet, "/", nil)
	req2.Header.Set("Authorization", "Bearer "+s2)
	if _, err := c.Authenticate(req2); err != nil {
		t.Fatalf("rotated key: %v", err)
	}
}

func TestClerkRejectsWrongIssuer(t *testing.T) {
	key, _ := rsa.GenerateKey(rand.Reader, 2048)
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		_ = json.NewEncoder(w).Encode(map[string]any{"keys": []map[string]any{{"kty": "RSA", "kid": "k1", "n": base64.RawURLEncoding.EncodeToString(key.N.Bytes()), "e": base64.RawURLEncoding.EncodeToString(big.NewInt(int64(key.E)).Bytes())}}})
	}))
	defer srv.Close()
	tok := jwt.NewWithClaims(jwt.SigningMethodRS256, jwt.MapClaims{"sub": "u1", "org_id": "o1", "org_role": "org:admin", "iss": "https://evil.example", "exp": time.Now().Add(time.Hour).Unix()})
	tok.Header["kid"] = "k1"
	signed, _ := tok.SignedString(key)
	req := httptest.NewRequest(http.MethodGet, "/", nil)
	req.Header.Set("Authorization", "Bearer "+signed)
	if _, err := NewClerk(srv.URL).Authenticate(req); err == nil {
		t.Fatal("wrong issuer accepted")
	}
}
