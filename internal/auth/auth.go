package auth

import (
	"context"
	"crypto/rsa"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"math/big"
	"net/http"
	"strings"
	"sync"
	"time"

	"github.com/golang-jwt/jwt/v5"
)

type Principal struct {
	UserID string
	OrgID  string
	Role   string
	Email  string
	Name   string
	Scopes []string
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
	jwksURL string
	client  *http.Client
	mu      sync.Mutex
	keys    map[string]*rsa.PublicKey
	expires time.Time
}

func NewClerk(jwksURL string) *Clerk {
	return &Clerk{jwksURL: jwksURL, client: &http.Client{Timeout: 10 * time.Second}}
}

func (c *Clerk) Authenticate(r *http.Request) (Principal, error) {
	token := bearer(r)
	if token == "" {
		return Principal{}, ErrUnauthenticated
	}
	if c.jwksURL == "" {
		return Principal{}, errors.New("CLERK_JWKS_URL is not configured")
	}
	keys, err := c.jwks(r.Context())
	if err != nil {
		return Principal{}, err
	}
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

func (c *Clerk) jwks(ctx context.Context) (map[string]*rsa.PublicKey, error) {
	c.mu.Lock()
	defer c.mu.Unlock()
	if c.keys != nil && time.Now().Before(c.expires) {
		return c.keys, nil
	}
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
	if err := json.NewDecoder(resp.Body).Decode(&body); err != nil {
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
	c.keys = keys
	c.expires = time.Now().Add(15 * time.Minute)
	return keys, nil
}

func bearer(r *http.Request) string {
	h := r.Header.Get("Authorization")
	if !strings.HasPrefix(strings.ToLower(h), "bearer ") {
		return ""
	}
	return strings.TrimSpace(h[7:])
}
