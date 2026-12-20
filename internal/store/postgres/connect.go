package postgres

import (
	"context"
	"crypto/tls"
	"fmt"
	"net"
	"net/url"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"
)

// parseURL handles direct TLS endpoints such as Archil Postgres, which expect
// a TLS connection before the PostgreSQL startup packet (sslnegotiation=direct).
func prepareURL(raw string) (clean string, direct bool, sslmode string, host string, err error) {
	u, err := url.Parse(raw)
	if err != nil {
		return raw, false, "", "", err
	}
	q := u.Query()
	directParam := strings.EqualFold(q.Get("sslnegotiation"), "direct")
	archilEndpoint := u.Port() == "443" || strings.HasSuffix(strings.ToLower(u.Hostname()), ".archil.app")
	if !directParam && !archilEndpoint {
		return raw, false, "", u.Hostname(), nil
	}
	sslmode = q.Get("sslmode")
	q.Del("sslnegotiation")
	q.Del("sslrootcert")
	u.RawQuery = q.Encode()
	return u.String(), true, sslmode, u.Hostname(), nil
}

func directTLSConfig(host string) *tls.Config {
	// Always verify the server certificate and hostname; direct TLS endpoints
	// such as Archil use publicly trusted certificates.
	return &tls.Config{MinVersion: tls.VersionTLS12, ServerName: host}
}

func directTLSDialer(base *tls.Config) pgconn.DialFunc {
	return func(ctx context.Context, network, addr string) (net.Conn, error) {
		d := &net.Dialer{Timeout: 10 * time.Second, KeepAlive: 30 * time.Second}
		raw, err := d.DialContext(ctx, network, addr)
		if err != nil {
			return nil, err
		}
		cfg := base.Clone()
		if cfg.ServerName == "" {
			host, _, splitErr := net.SplitHostPort(addr)
			if splitErr != nil {
				host = addr
			}
			cfg.ServerName = host
		}
		tc := tls.Client(raw, cfg)
		if err := tc.HandshakeContext(ctx); err != nil {
			_ = raw.Close()
			return nil, err
		}
		return tc, nil
	}
}

func OpenPool(ctx context.Context, rawURL string) (*pgxpool.Pool, error) {
	clean, direct, _, host, err := prepareURL(rawURL)
	if err != nil {
		return nil, err
	}
	cfg, err := pgxpool.ParseConfig(clean)
	if err != nil {
		return nil, err
	}
	if cfg.MinConns < 1 {
		cfg.MinConns = 1
	}
	if direct {
		// Archil Postgres has a small connection budget shared by API, scheduler and worker.
		// Keep each process pool small so adding a service cannot exhaust max_connections.
		if cfg.MaxConns > 3 || cfg.MaxConns == 0 {
			cfg.MaxConns = 3
		}
	}
	if direct {
		tlsCfg := directTLSConfig(host)
		cfg.ConnConfig.TLSConfig = nil
		cfg.ConnConfig.DialFunc = directTLSDialer(tlsCfg)
	}
	pool, err := pgxpool.NewWithConfig(ctx, cfg)
	if err != nil {
		return nil, err
	}
	if err := pool.Ping(ctx); err != nil {
		pool.Close()
		return nil, err
	}
	return pool, nil
}

func Connect(ctx context.Context, rawURL string) (*pgx.Conn, error) {
	clean, direct, _, host, err := prepareURL(rawURL)
	if err != nil {
		return nil, err
	}
	cfg, err := pgx.ParseConfig(clean)
	if err != nil {
		return nil, err
	}
	if direct {
		tlsCfg := directTLSConfig(host)
		cfg.TLSConfig = nil
		cfg.DialFunc = directTLSDialer(tlsCfg)
	}
	conn, err := pgx.ConnectConfig(ctx, cfg)
	if err != nil {
		return nil, fmt.Errorf("connect: %w", err)
	}
	return conn, nil
}
