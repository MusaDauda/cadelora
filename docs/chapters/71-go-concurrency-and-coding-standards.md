# Go Concurrency, Error Custody and Secure Coding Standards

Cadelora's backend binaries (`taskbrae-api`, `taskbrae-scheduler`, `taskbrae-worker`, `taskbrae-admin`) share strict Go 1.24+ concurrency, SQL safety, secret-redaction, and graceful-shutdown rules enforced by `golangci-lint` and CI static checks.

## 1. Goroutine Ownership, Worker Heartbeat Loop and Drain Contract

Every spawned goroutine MUST have an explicit owner, bounded cancellation `context.Context`, and synchronized `sync.WaitGroup` join before process exit. Fire-and-forget `go func()` calls without shutdown tracking are forbidden.

```go
package worker

import (
	"context"
	"errors"
	"sync"
	"time"
)

type LeaseClient interface {
	Heartbeat(ctx context.Context, attemptID string, fence int64, seq int64) (shouldCancel bool, err error)
}

type HandlerFunc func(ctx context.Context, payload []byte) ([]byte, error)

// ExecuteWithLease runs handlerFn in one child goroutine while a dedicated
// heartbeat goroutine renews the lease every interval until completion or cancellation.
func ExecuteWithLease(
	parentCtx context.Context,
	lc LeaseClient,
	attemptID string,
	fence int64,
	attemptDeadline time.Time,
	heartbeatInterval time.Duration,
	payload []byte,
	handlerFn HandlerFunc,
) ([]byte, error) {
	runCtx, cancelRun := context.WithDeadline(parentCtx, attemptDeadline)
	defer cancelRun()

	var wg sync.WaitGroup
	hbStop := make(chan struct{})

	wg.Add(1)
	go func() {
		defer wg.Done()
		ticker := time.NewTicker(heartbeatInterval)
		defer ticker.Stop()
		var seq int64 = 1
		for {
			select {
			case <-hbStop:
				return
			case <-runCtx.Done():
				return
			case <-ticker.C:
				shouldCancel, err := lc.Heartbeat(runCtx, attemptID, fence, seq)
				seq++
				if err != nil || shouldCancel {
					cancelRun()
					return
				}
			}
		}
	}()

	type outcome struct {
		out []byte
		err error
	}
	resCh := make(chan outcome, 1)
	wg.Add(1)
	go func() {
		defer wg.Done()
		defer func() {
			if r := recover(); r != nil {
				resCh <- outcome{err: errors.New("HANDLER_PANIC_RECOVERED")}
			}
		}()
		out, err := handlerFn(runCtx, payload)
		resCh <- outcome{out: out, err: err}
	}()

	var res outcome
	select {
	case res = <-resCh:
	case <-runCtx.Done():
		res = outcome{err: runCtx.Err()}
	}
	close(hbStop)
	wg.Wait()
	return res.out, res.err
}
```

### Blocking Syscall Limitation

Spawning a goroutine does NOT make an uninterruptible Cgo/OS blocking syscall or raw socket `read()` without `SetReadDeadline` return instantly upon `cancelRun()`. Every registered handler MUST pass `runCtx` into `http.NewRequestWithContext`, `pgx`/`grpc` calls, and file I/O timeouts; uncooperative handlers hit worker pod termination limits (`activeDeadlineSeconds` / `terminationGracePeriodSeconds: 90`).

## 2. Graceful Worker Pool Loop & Drain Coordinator (`internal/worker/loop.go`)

```go
package worker

import (
	"context"
	"sync"
	"sync/atomic"
	"time"
)

type PoolConfig struct {
	PoolID           string
	MaxLocalSlots    int
	ClaimLongPoll    time.Duration
	DrainGraceBudget time.Duration
}

type PoolSupervisor struct {
	cfg      PoolConfig
	draining atomic.Bool
	wg       sync.WaitGroup
}

func NewPoolSupervisor(cfg PoolConfig) *PoolSupervisor {
	return &PoolSupervisor{cfg: cfg}
}

func (p *PoolSupervisor) BeginDrain() {
	p.draining.Store(true)
}

func (p *PoolSupervisor) WaitDrain(ctx context.Context) error {
	done := make(chan struct{})
	go func() {
		p.wg.Wait()
		close(done)
	}()
	select {
	case <-done:
		return nil
	case <-ctx.Done():
		return ctx.Err()
	}
}
```

## 3. Database Pool, SQL Parameterization and `BeforeConnect` RDS IAM Auth

1. **Zero String Interpolation:** Every SQL query uses positional `$1, $2` parameters via `pgx/v5`. Dynamic sorting/filtering maps an explicit allowlist `switch` to fixed column names.
2. **No Long Transactions Across Network I/O:** No PostgreSQL transaction stays open during Stripe API calls, MinIO object streaming, or handler execution.
3. **IAM / TLS Token Refresh Hook (`internal/store/postgres/pool.go`):** In AWS RDS production (`Chapter 81`), `pgxpool.Config.BeforeConnect` generates a fresh RDS IAM auth token per new physical TCP connection—never caching a 15-minute token indefinitely across pool scale-ups and never logging the token string.

```go
package postgres

import (
	"context"
	"fmt"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type IAMTokenGenerator func(ctx context.Context, endpoint, region, dbUser string) (string, error)

func NewRolePool(
	ctx context.Context,
	baseDSN string,
	useRDSIAM bool,
	region string,
	writerEndpoint string,
	dbRole string,
	tokenGen IAMTokenGenerator,
) (*pgxpool.Pool, error) {
	cfg, err := pgxpool.ParseConfig(baseDSN)
	if err != nil {
		return nil, fmt.Errorf("parse pool dsn: %w", err)
	}
	cfg.MaxConns = 40
	cfg.MinConns = 4
	cfg.MaxConnLifetime = 30 * time.Minute
	cfg.MaxConnIdleTime = 5 * time.Minute

	if useRDSIAM && tokenGen != nil {
		cfg.BeforeConnect = func(cctx context.Context, connCfg *pgx.ConnConfig) error {
			tok, tokErr := tokenGen(cctx, writerEndpoint, region, dbRole)
			if tokErr != nil {
				return fmt.Errorf("rds iam token for %s: %w", dbRole, tokErr)
			}
			connCfg.Password = tok
			return nil
		}
	}
	return pgxpool.NewWithConfig(ctx, cfg)
}
```

## 4. Secret Custody and Log Scrubbing (`internal/runtime/scrubber.go`)

```go
package runtime

import (
	"log/slog"
	"regexp"
)

var secretPattern = regexp.MustCompile(`(?i)(rk_(?:live|test)_[A-Za-z0-9]+|sk_(?:live|test)_[A-Za-z0-9]+|tbk_[a-z]+_[A-Za-z0-9]+|tbw_[a-z]+_[A-Za-z0-9]+|tbog_[A-Za-z0-9_-]+|Bearer\s+[A-Za-z0-9._-]+|whsec_[A-Za-z0-9]+)`)

func ScrubLogString(raw string) string {
	return secretPattern.ReplaceAllString(raw, "[REDACTED_SECRET]")
}

func ScrubSlogAttr(_ []string, a slog.Attr) slog.Attr {
	if a.Value.Kind() == slog.KindString {
		a.Value = slog.StringValue(ScrubLogString(a.Value.String()))
	}
	return a
}
```

Every `slog` JSON handler configures `ReplaceAttr: ScrubSlogAttr` before reaching stdout/OTel collectors. Raw job payloads, Stripe webhook bodies, WebAuthn challenges, and MFA secrets are never emitted to logs.

## 5. Mandatory Static Analysis (`golangci-lint` Rules)

```yaml
linters:
  enable:
    - bodyclose
    - contextcheck
    - durationcheck
    - errcheck
    - gocritic
    - gosec
    - govet
    - noctx
    - rowserrcheck
    - sqlclosecheck
    - staticcheck
```

`sqlclosecheck` and `rowserrcheck` ensure every `pgx.Rows` iterator closes cleanly and checks `rows.Err()`, while `noctx` forbids `http.Get`/`http.Post` calls lacking caller `context.Context`.
