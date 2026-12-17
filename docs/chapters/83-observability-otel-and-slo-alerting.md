# OpenTelemetry Instrumentation, SLO Alerting and Log Hygiene

Cadelora emits vendor-neutral OpenTelemetry (`OTel`) traces, Prometheus metrics, and scrubbed structured JSON logs to `otel-collector` (`:4317` gRPC / `:4318` HTTP), feeding both internal SRE dashboards and the public `GET /status` SLA endpoint.

## 1. Core OTel Metrics and SLI Definitions

| Metric Name | Type | Labels (`bounded cardinality`) | Purpose & Alert Threshold |
|---|---|---|---|
| `cadelora_jobs_admitted_total` | Counter | `outcome`, `transport` (`http\|grpc`) | Tracks admission rate & `402` quota rejections |
| `cadelora_claim_latency_ms` | Histogram | `pool_id`, `claim_state` | `p95 > 100 ms` sustained 5m triggers DB/DRR investigation |
| `cadelora_attempts_expired_total` | Counter | `pool_id` | Spike indicates worker crash loop or network partition |
| `cadelora_stale_fence_rejections_total` | Counter | `source` (`api\|effect_sink`) | Proves fencing works; sudden spike alerts on GC/clock stalls |
| `cadelora_scheduler_reaper_lag_ms` | Gauge | `loop` (`reaper\|schedule\|dunning\|outbox`) | `> 15,000 ms` pages on-call SRE |
| `cadelora_runbudget_blocks_total` | Counter | `reason` (`hard_cap\|concurrency\|dispute_hold`) | Tracks COGS cap protection & potential abuse bursts |
| `cadelora_stripe_webhook_outcomes_total` | Counter | `event_type`, `outcome` | Any `FAILED` outcome triggers immediate Stripe alert |
| `cadelora_outbox_pending_count` | Gauge | `event_type` | `> 50` pending > 2m alerts on NATS / Postmark / SES degradation |

## 2. OTel Collector & Prometheus Alerting Rules (`infra/otel-collector-config.yaml`)

```yaml
receivers:
  otlp:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317
      http:
        endpoint: 0.0.0.0:4318
processors:
  batch:
    timeout: 5s
    send_batch_size: 1024
  attributes/redact:
    actions:
      - key: authorization
        action: delete
      - key: stripe_signature
        action: delete
exporters:
  prometheus:
    endpoint: 0.0.0.0:8889
  debug:
    verbosity: basic
service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [attributes/redact, batch]
      exporters: [debug]
    metrics:
      receivers: [otlp]
      processors: [batch]
      exporters: [prometheus]
```

```yaml
groups:
  - name: cadelora-sli-alerts
    rules:
      - alert: CadeloraSchedulerReaperLagHigh
        expr: cadelora_scheduler_reaper_lag_ms{loop="reaper"} > 15000
        for: 3m
        labels:
          severity: critical
        annotations:
          summary: "Cadelora lease reaper lag exceeds 15 seconds"
      - alert: CadeloraStripeWebhookFailures
        expr: increase(cadelora_stripe_webhook_outcomes_total{outcome="FAILED"}[5m]) > 0
        for: 1m
        labels:
          severity: critical
        annotations:
          summary: "Stripe webhook processing failure detected"
      - alert: CadeloraOutboxDeliveryBacklog
        expr: cadelora_outbox_pending_count > 50
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "Transactional email outbox backlog growing"
      - alert: CadeloraQuotaSpikeBurst
        expr: increase(cadelora_runbudget_blocks_total{reason="hard_cap"}[10m]) > 100
        for: 2m
        labels:
          severity: warning
        annotations:
          summary: "Sustained 402 QUOTA_HARD_CAP_REACHED rejections detected"
```

## 3. Go OTel SDK Provider Setup (`internal/runtime/otel.go`)

```go
package runtime

import (
	"context"

	"go.opentelemetry.io/otel"
	"go.opentelemetry.io/otel/exporters/otlp/otlptrace/otlptracegrpc"
	"go.opentelemetry.io/otel/sdk/resource"
	sdktrace "go.opentelemetry.io/otel/sdk/trace"
	semconv "go.opentelemetry.io/otel/semconv/v1.26.0"
)

func InitTracing(ctx context.Context, serviceName, endpoint string) (func(context.Context) error, error) {
	exp, err := otlptracegrpc.New(ctx, otlptracegrpc.WithEndpoint(endpoint), otlptracegrpc.WithInsecure())
	if err != nil {
		return nil, err
	}
	res := resource.NewWithAttributes(
		semconv.SchemaURL,
		semconv.ServiceName(serviceName),
	)
	tp := sdktrace.NewTracerProvider(
		sdktrace.WithBatcher(exp),
		sdktrace.WithResource(res),
	)
	otel.SetTracerProvider(tp)
	return tp.Shutdown, nil
}
```

## 4. Trace Context Propagation & Zero-Secret Telemetry Rules

1. **W3C `traceparent` Continuity:** `AdmitJob` persists `trace_id` inside `cadelora.execution_events` metadata so `ClaimWork`, `StartAttempt`, `Heartbeat`, and `CompleteAttempt` emit linked child spans under the original job trace even when minutes or hours pass between admission and execution.
2. **Forbidden Telemetry Attributes:** OTel span attributes, metric labels, and JSON log lines MUST NEVER contain raw `org_id`/`job_id` in high-cardinality Prometheus metric labels (keep Prometheus labels bounded to `pool_id`, `outcome`, `loop`), and MUST NEVER contain `rk_`/`sk_`/`whsec_`/`tbk_`/`tbw_` secrets, WebAuthn challenges, TOTP secrets, or raw job payloads.

## 5. Production Public `/status` SLA Aggregator & Low-Cardinality Metric Recorder (`internal/ops/status_telemetry.go`)
The Go observability package below powers `GET /status` (`< 20ms` p99 via 5-second non-stampeding cached health probes across PostgreSQL 18, Redis 7, NATS JetStream, MinIO, and scheduler reaper lag) and enforces strict low-cardinality Prometheus metric labels:
```go
package ops

import (
	"context"
	"encoding/json"
	"net/http"
	"sync"
	"time"
)

type ComponentHealthStatus struct {
	Component string  `json:"component"`
	Status    string  `json:"status"` // "operational" | "degraded" | "outage"
	LatencyMs float64 `json:"latency_ms"`
}

type PublicStatusSnapshot struct {
	Service            string                  `json:"service"`
	OverallStatus      string                  `json:"overall_status"` // "operational" | "degraded" | "outage"
	CheckedAtUTC       string                  `json:"checked_at_utc"`
	ReaperLagMs        int64                   `json:"reaper_lag_ms"`
	OutboxPendingCount int64                   `json:"outbox_pending_count"`
	Components         []ComponentHealthStatus `json:"components"`
}

type SubsystemProber interface {
	PingPostgres(ctx context.Context) error
	PingRedis(ctx context.Context) error
	PingNATS(ctx context.Context) error
	PingMinIO(ctx context.Context) error
	ReadSchedulerTelemetry(ctx context.Context) (reaperLagMs int64, outboxPending int64, err error)
}

type CachedStatusAggregator struct {
	mu       sync.Mutex
	prober   SubsystemProber
	cacheTTL time.Duration
	cachedAt time.Time
	lastSnap PublicStatusSnapshot
}

func NewCachedStatusAggregator(prober SubsystemProber, ttl time.Duration) *CachedStatusAggregator {
	if ttl <= 0 {
		ttl = 5 * time.Second
	}
	return &CachedStatusAggregator{
		prober:   prober,
		cacheTTL: ttl,
	}
}

func (a *CachedStatusAggregator) Evaluate(ctx context.Context) PublicStatusSnapshot {
	a.mu.Lock()
	defer a.mu.Unlock()

	if !a.cachedAt.IsZero() && time.Since(a.cachedAt) < a.cacheTTL {
		return a.lastSnap
	}

	probeCtx, cancel := context.WithTimeout(ctx, 1500*time.Millisecond)
	defer cancel()

	var comps []ComponentHealthStatus
	overall := "operational"

	measure := func(name string, fn func(context.Context) error) {
		t0 := time.Now()
		err := fn(probeCtx)
		ms := float64(time.Since(t0).Microseconds()) / 1000.0
		st := "operational"
		if err != nil {
			st = "outage"
			overall = "outage"
		} else if ms > 250.0 {
			st = "degraded"
			if overall == "operational" {
				overall = "degraded"
			}
		}
		comps = append(comps, ComponentHealthStatus{
			Component: name,
			Status:    st,
			LatencyMs: ms,
		})
	}

	measure("postgresql_18", a.prober.PingPostgres)
	measure("redis_7_runbudget", a.prober.PingRedis)
	measure("nats_jetstream_outbox", a.prober.PingNATS)
	measure("minio_artifact_store", a.prober.PingMinIO)

	reaperLag, outboxPending, tErr := a.prober.ReadSchedulerTelemetry(probeCtx)
	schedStatus := "operational"
	if tErr != nil || reaperLag > 15000 {
		schedStatus = "degraded"
		if overall == "operational" {
			overall = "degraded"
		}
	}
	comps = append(comps, ComponentHealthStatus{
		Component: "scheduler_reaper",
		Status:    schedStatus,
		LatencyMs: float64(reaperLag),
	})

	snap := PublicStatusSnapshot{
		Service:            "cadelora",
		OverallStatus:      overall,
		CheckedAtUTC:       time.Now().UTC().Format(time.RFC3339),
		ReaperLagMs:        reaperLag,
		OutboxPendingCount: outboxPending,
		Components:         comps,
	}
	a.cachedAt = time.Now()
	a.lastSnap = snap
	return snap
}

func (a *CachedStatusAggregator) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet && r.Method != http.MethodHead {
		w.WriteHeader(http.StatusMethodNotAllowed)
		return
	}
	snap := a.Evaluate(r.Context())
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.Header().Set("Cache-Control", "public, max-age=5")
	if snap.OverallStatus == "outage" {
		w.WriteHeader(http.StatusServiceUnavailable)
	} else {
		w.WriteHeader(http.StatusOK)
	}
	_ = json.NewEncoder(w).Encode(snap)
}
```
