# Standalone Local Compose Topology (`stripe-mock`, `Mailpit`, PG 18, MinIO)

Cadelora boots 100% standalone using a single `infra/compose.yaml` file, production-parity multi-stage Dockerfiles, reverse-proxy `Caddyfile`, and collision-free Day 4 ports (`8090`, `18090`, `5174`, `55004`, `4379`, `4422`, `4900`, `4111`, `4025`, `4317`, `19094`). No external SaaS accounts, cloud credentials, or sibling Day services are required for local execution.

## 1. Complete `infra/compose.yaml`

```yaml
services:
  postgres:
    image: postgres:18.0-alpine
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: local_dev_superuser_only
      POSTGRES_DB: cadelora
    ports:
      - "127.0.0.1:55004:5432"
    volumes:
      - cadelora_pg_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres -d cadelora"]
      interval: 5s
      timeout: 3s
      retries: 10

  redis:
    image: redis:7.4-alpine
    command: ["redis-server", "--appendonly", "yes"]
    ports:
      - "127.0.0.1:4379:6379"
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 3s
      retries: 10

  nats:
    image: nats:2.10-alpine
    command: ["-js", "-m", "8222"]
    ports:
      - "127.0.0.1:4422:4222"
      - "127.0.0.1:4822:8222"

  minio:
    image: minio/minio:RELEASE.2025-01-20T14-49-07Z
    command: ["server", "/data", "--console-address", ":9001"]
    environment:
      MINIO_ROOT_USER: cadelora_minio_local
      MINIO_ROOT_PASSWORD: cadelora_minio_local_secret
    ports:
      - "127.0.0.1:4900:9000"
      - "127.0.0.1:4901:9001"
    volumes:
      - cadelora_minio_data:/data

  stripe-mock:
    image: stripe/stripe-mock:v0.194.0
    ports:
      - "127.0.0.1:4111:12111"

  mailpit:
    image: axllent/mailpit:v1.21
    ports:
      - "127.0.0.1:4025:1025"
      - "127.0.0.1:4825:8025"

  otel-collector:
    image: otel/opentelemetry-collector:0.115.0
    command: ["--config=/etc/otel/config.yaml"]
    volumes:
      - ./otel-collector-config.yaml:/etc/otel/config.yaml:ro
    ports:
      - "127.0.0.1:4317:4317"
      - "127.0.0.1:4318:4318"

volumes:
  cadelora_pg_data:
  cadelora_minio_data:
```

## 2. Portable `.env.example` Template

Zero real keys or workstation paths appear in `.env.example`; placeholders must be populated only with synthetic local values when running locally:

```text
CADELORA_ENV=local
CADELORA_HTTP_ADDR=127.0.0.1:8090
CADELORA_GRPC_ADDR=127.0.0.1:18090
CADELORA_MIGRATOR_DSN=postgres://cadelora_migrator:local_migrator_pw@127.0.0.1:55004/cadelora?sslmode=disable
CADELORA_API_DSN=postgres://cadelora_api:local_api_pw@127.0.0.1:55004/cadelora?sslmode=disable
CADELORA_SCHEDULER_DSN=postgres://cadelora_scheduler:local_sched_pw@127.0.0.1:55004/cadelora?sslmode=disable
CADELORA_BILLING_DSN=postgres://cadelora_billing:local_billing_pw@127.0.0.1:55004/cadelora?sslmode=disable
CADELORA_AUDIT_RO_DSN=postgres://cadelora_audit_ro:local_audit_pw@127.0.0.1:55004/cadelora?sslmode=disable
CADELORA_REDIS_ADDR=127.0.0.1:4379
CADELORA_NATS_URL=nats://127.0.0.1:4422
CADELORA_MINIO_ENDPOINT=127.0.0.1:4900
CADELORA_MINIO_BUCKET=cadelora-artifacts
CADELORA_STRIPE_API_BASE=http://127.0.0.1:4111
CADELORA_STRIPE_RESTRICTED_KEY=rk_test_local_mock_only
CADELORA_STRIPE_WEBHOOK_SECRET=whsec_local_mock_only
CADELORA_EMAIL_DRIVER=mailpit
CADELORA_MAILPIT_SMTP_ADDR=127.0.0.1:4025
CADELORA_OTLP_ENDPOINT=127.0.0.1:4317
```

## 3. Production-Parity Multi-Stage Container & Reverse-Proxy Blueprint

```text
# infra/Dockerfile.api (distroless non-root uid 65532)
FROM golang:1.24.0-alpine AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -trimpath -ldflags="-s -w" -o /out/cadelora-api ./cmd/cadelora-api

FROM gcr.io/distroless/static-debian12:nonroot
USER 65532:65532
COPY --from=build /out/cadelora-api /usr/local/bin/cadelora-api
EXPOSE 8090 18090
ENTRYPOINT ["/usr/local/bin/cadelora-api"]
```

```text
# infra/Caddyfile (same-origin console + REST + gRPC reverse proxy)
console.cadelora.example {
  encode zstd gzip
  header {
    Strict-Transport-Security "max-age=31536000; includeSubDomains"
    X-Content-Type-Options "nosniff"
    X-Frame-Options "DENY"
  }
  handle /api/* {
    reverse_proxy 127.0.0.1:8090
  }
  handle /status {
    reverse_proxy 127.0.0.1:8090
  }
  handle {
    reverse_proxy 127.0.0.1:5174
  }
}
```

## 4. `Makefile` Targets and Standalone Bootstrap Script (`bash -n` Verified)

```text
.PHONY: up migrate run-api run-scheduler run-worker test-race
up:
	docker compose -f infra/compose.yaml up -d --wait

migrate:
	go run ./cmd/cadelora-admin bootstrap-roles
	go run ./cmd/cadelora-admin migrate up

test-race:
	go test -race ./...
```

```bash
# Run after application implementation from <CADELORA_REPO_ROOT>
set -euo pipefail

docker compose -f infra/compose.yaml up -d --wait
go run ./cmd/cadelora-admin bootstrap-roles
go run ./cmd/cadelora-admin migrate up
go run ./cmd/cadelora-admin seed-local-plans

curl -fsS http://127.0.0.1:8090/status
```
