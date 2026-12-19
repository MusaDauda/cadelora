package auth

import (
	"context"
	"crypto/rsa"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"math/big"
	"net/http"
	"net/url"
	"strings"
	"sync"
	"time"

	"github.com/golang-jwt/jwt/v5"
)

type Principal struct {
	UserID        string
	OrgID         string
	Role          string
	Email         string
	Name          string
	Scopes        []string
	WorkerQueueID string
}

type Authenticator interface {
	Authenticate(r *http.Request) (Principal, error)
}

type contextKey string

const principalKey contextKey = "principal"

func WithPrincipal(ctx context.Context, p Principal) context.Context {
	return context.WithValue(ctx, principalKey, p)
}

func FromContext(ctx context.Context) (Principal, bool) {
	p, ok := ctx.Value(principalKey).(Principal)
	return p, ok
}

var ErrUnauthenticated = errors.New("authentication required")

type Clerk struct {
	jwksURL    string
	issuer     string
	client     *http.Client
	mu         sync.Mutex
	fetchMu    sync.Mutex
	keys       map[string]*rsa.PublicKey
	expires    time.Time
	lastFetch  time.Time
	lastForced time.Time
}

func NewClerk(jwksURL string) *Clerk {
	c := &Clerk{jwksURL: jwksURL, client: &http.Client{Timeout: 10 * time.Second}}
	if u, err := url.Parse(jwksURL); err == nil && u.Scheme != "" && u.Host != "" {
		c.issuer = u.Scheme + "://" + u.Host
	}
	return c
}

func (c *Clerk) Authenticate(r *http.Request) (Principal, error) {
	token := bearer(r)
	if token == "" {
		return Principal{}, ErrUnauthenticated
	}
	if c.jwksURL == "" {
		return Principal{}, errors.New("CLERK_JWKS_URL is not configured")
	}
	keys, err := c.jwks(r.Context(), false)
	if err != nil {
		return Principal{}, err
	}
	claims, err := c.parse(token, keys)
	if err != nil && strings.Contains(err.Error(), "unknown signing key") {
		// Clerk rotates signing keys; refresh once so a new kid does not cause an outage.
		if fresh, ferr := c.jwks(r.Context(), true); ferr == nil {
			claims, err = c.parse(token, fresh)
		}
	}
	if err != nil {
		return Principal{}, ErrUnauthenticated
	}
	userID, _ := claims["sub"].(string)
	orgID, _ := claims["org_id"].(string)
	role, _ := claims["org_role"].(string)
	if org, ok := claims["o"].(map[string]any); ok {
		if orgID == "" {
			orgID, _ = org["id"].(string)
		}
		if role == "" {
			role, _ = org["role"].(string)
		}
	}
	role = strings.TrimPrefix(role, "org:")
	if role == "member" {
		role = "developer"
	}
	email, _ := claims["email"].(string)
	name, _ := claims["name"].(string)
	if name == "" {
		name, _ = claims["full_name"].(string)
	}
	if userID == "" || orgID == "" {
		return Principal{}, errors.New("token is missing user or organization")
	}
	return Principal{UserID: userID, OrgID: orgID, Role: role, Email: email, Name: name}, nil
}

func (c *Clerk) parse(token string, keys map[string]*rsa.PublicKey) (jwt.MapClaims, error) {
	claims := jwt.MapClaims{}
	parsed, err := jwt.ParseWithClaims(token, claims, func(t *jwt.Token) (any, error) {
		kid, _ := t.Header["kid"].(string)
		key, ok := keys[kid]
		if !ok {
			return nil, fmt.Errorf("unknown signing key")
		}
		if t.Method != jwt.SigningMethodRS256 {
			return nil, fmt.Errorf("unexpected signing method")
		}
		return key, nil
	}, jwt.WithExpirationRequired(), jwt.WithLeeway(30*time.Second))
	if err != nil || !parsed.Valid {
		if err != nil {
			return nil, err
		}
		return nil, errors.New("invalid token")
	}
	if c.issuer != "" {
		iss, _ := claims["iss"].(string)
		if iss != c.issuer {
			return nil, errors.New("unexpected token issuer")
		}
	}
	return claims, nil
}

func (c *Clerk) jwks(ctx context.Context, force bool) (map[string]*rsa.PublicKey, error) {
	c.mu.Lock()
	if c.keys != nil && time.Now().Before(c.expires) && !force {
		keys := c.keys
		c.mu.Unlock()
		return keys, nil
	}
	if force && c.keys != nil && time.Since(c.lastForced) < 5*time.Second {
		keys := c.keys
		c.mu.Unlock()
		return keys, nil
	}
	c.mu.Unlock()

	c.fetchMu.Lock()
	defer c.fetchMu.Unlock()
	c.mu.Lock()
	if c.keys != nil && time.Now().Before(c.expires) && !force {
		keys := c.keys
		c.mu.Unlock()
		return keys, nil
	}
	if force && c.keys != nil && time.Since(c.lastForced) < 5*time.Second {
		keys := c.keys
		c.mu.Unlock()
		return keys, nil
	}
	c.mu.Unlock()

	req, err := http.NewRequestWithContext(ctx, http.MethodGet, c.jwksURL, nil)
	if err != nil {
		return nil, err
	}
	resp, err := c.client.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("clerk jwks: HTTP %d", resp.StatusCode)
	}
	var body struct {
		Keys []struct {
			Kty string `json:"kty"`
			Kid string `json:"kid"`
			N   string `json:"n"`
			E   string `json:"e"`
		} `json:"keys"`
	}
	if err := json.NewDecoder(io.LimitReader(resp.Body, 1<<20)).Decode(&body); err != nil {
		return nil, err
	}
	keys := map[string]*rsa.PublicKey{}
	for _, k := range body.Keys {
		if k.Kty != "RSA" || k.Kid == "" {
			continue
		}
		n, err := base64.RawURLEncoding.DecodeString(k.N)
		if err != nil {
			continue
		}
		e, err := base64.RawURLEncoding.DecodeString(k.E)
		if err != nil {
			continue
		}
		ei := new(big.Int).SetBytes(e)
		if !ei.IsInt64() {
			continue
		}
		keys[k.Kid] = &rsa.PublicKey{N: new(big.Int).SetBytes(n), E: int(ei.Int64())}
	}
	if len(keys) == 0 {
		return nil, errors.New("clerk jwks has no RSA keys")
	}
	c.mu.Lock()
	c.keys = keys
	c.expires = time.Now().Add(15 * time.Minute)
	c.lastFetch = time.Now()
	if force {
		c.lastForced = time.Now()
	}
	c.mu.Unlock()
	return keys, nil
}

func bearer(r *http.Request) string {
	h := r.Header.Get("Authorization")
	if !strings.HasPrefix(strings.ToLower(h), "bearer ") {
		return ""
	}
	return strings.TrimSpace(h[7:])
}
