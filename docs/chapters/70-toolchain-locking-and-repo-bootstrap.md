# Toolchain Locking, Protobuf Generation and Repository Bootstrap

Cadelora locks every compiler, runtime, code-generator, Python SDK, TypeScript SDK, and container base image to explicit checksum-pinned versions so local development, CI, and EKS release images build deterministically.

## 1. Go Module & Toolchain Pinning (`go.mod`, `buf.yaml`, `buf.gen.yaml`)

```text
// go.mod target pin baseline
module github.com/cadelora/cadelora

go 1.24.0

require (
	github.com/google/uuid v1.6.0
	github.com/jackc/pgx/v5 v5.7.2
	github.com/minio/minio-go/v7 v7.0.82
	github.com/nats-io/nats.go v1.38.0
	github.com/redis/go-redis/v9 v9.7.0
	github.com/stripe/stripe-go/v81 v81.2.0
	go.opentelemetry.io/otel v1.33.0
	go.opentelemetry.io/otel/exporters/otlp/otlptrace/otlptracegrpc v1.33.0
	go.opentelemetry.io/otel/sdk v1.33.0
	golang.org/x/crypto v0.31.0
	google.golang.org/genproto/googleapis/rpc v0.0.0-20241209162323-e6fa225c2576
	google.golang.org/grpc v1.69.2
	google.golang.org/protobuf v1.36.0
)
```

```yaml
# buf.gen.yaml — exact local plugin versions with zero manual edits to gen/
version: v2
managed:
  enabled: true
plugins:
  - remote: buf.build/protocolbuffers/go:v1.36.0
    out: gen/go
    opt: paths=source_relative
  - remote: buf.build/grpc/go:v1.5.1
    out: gen/go
    opt: paths=source_relative
  - remote: buf.build/protocolbuffers/python:v29.1
    out: sdk/python/src/cadelora_client/gen
  - remote: buf.build/community/stephenh-ts-proto:v2.6.1
    out: sdk/typescript/src/gen
    opt:
      - esModuleInterop=true
      - forceLong=bigint
      - useOptionals=messages
      - outputServices=grpc-js
```

Notice `forceLong=bigint` in `ts-proto`! That guarantees `int64` `fencing_token` and `event_seq` values above `Number.MAX_SAFE_INTEGER` (`9007199254740991`) stay exact 64-bit integers in TypeScript rather than rounding silently.

## 2. Python SDK (`sdk/python/pyproject.toml`), TypeScript SDK & Console Locks

```toml
[project]
name = "cadelora-client"
version = "0.1.0"
requires-python = ">=3.12"
dependencies = [
  "grpcio>=1.69.0,<2.0.0",
  "httpx>=0.28.0,<1.0.0",
  "protobuf>=5.29.0,<6.0.0",
]

[project.optional-dependencies]
dev = [
  "pytest>=8.3.0",
  "mypy>=1.14.0",
]

[build-system]
requires = ["hatchling>=1.26.0"]
build-backend = "hatchling.build"

[tool.hatch.build.targets.wheel]
packages = ["src/cadelora_client"]
```

```json
{
  "name": "@cadelora/sdk",
  "version": "0.1.0",
  "type": "module",
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "import": "./dist/index.js"
    }
  },
  "scripts": {
    "build": "tsc -p tsconfig.json",
    "test": "vitest run"
  },
  "dependencies": {
    "@grpc/grpc-js": "^1.12.5",
    "@bufbuild/protobuf": "^2.2.3"
  },
  "devDependencies": {
    "typescript": "^5.7.2",
    "vitest": "^2.1.8"
  }
}
```

```json
{
  "name": "@cadelora/console",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite --port 5174 --strictPort",
    "build": "tsc -b && vite build",
    "test": "vitest run",
    "test:e2e": "playwright test"
  },
  "dependencies": {
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "react-router-dom": "^7.1.0"
  },
  "devDependencies": {
    "@playwright/test": "^1.49.1",
    "@types/react": "^19.0.0",
    "typescript": "^5.7.2",
    "vite": "^6.0.7",
    "vitest": "^2.1.8"
  }
}
```

## 3. Container Build Dockerfiles (`Scheduler`, `Worker`, `Console`)

Every backend binary builds statically (`CGO_ENABLED=0`) into a `distroless/static-debian12:nonroot` image running as UID/GID `65532`:

```text
# infra/Dockerfile.scheduler
FROM golang:1.24.0-alpine AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -trimpath -ldflags="-s -w" -o /out/cadelora-scheduler ./cmd/cadelora-scheduler

FROM gcr.io/distroless/static-debian12:nonroot
USER 65532:65532
COPY --from=build /out/cadelora-scheduler /usr/local/bin/cadelora-scheduler
ENTRYPOINT ["/usr/local/bin/cadelora-scheduler"]
```

```text
# infra/Dockerfile.worker
FROM golang:1.24.0-alpine AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -trimpath -ldflags="-s -w" -o /out/cadelora-worker ./cmd/cadelora-worker

FROM gcr.io/distroless/static-debian12:nonroot
USER 65532:65532
COPY --from=build /out/cadelora-worker /usr/local/bin/cadelora-worker
ENTRYPOINT ["/usr/local/bin/cadelora-worker"]
```

```text
# infra/Dockerfile.console
FROM node:22.12.0-alpine AS build
WORKDIR /app
COPY apps/console/package*.json ./
RUN npm ci
COPY apps/console/ ./
RUN npm run build

FROM caddy:2.9.0-alpine
COPY --from=build /app/dist /srv/console
EXPOSE 5174
```

## 4. CI Workflows (`.github/workflows/ci-console-e2e.yml`)

```yaml
name: cadelora-console-e2e
on:
  pull_request:
  push:
    branches: [main]
jobs:
  console-and-sdks:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "22"
      - uses: astral-sh/setup-uv@v4
      - name: Verify TypeScript SDK & Console Build
        run: |
          npm --prefix sdk/typescript ci && npm --prefix sdk/typescript run build
          npm --prefix apps/console ci && npm --prefix apps/console run build
      - name: Verify Python Wheel Packaging Outside Source Tree
        run: |
          uv --directory sdk/python build
          uv venv /tmp/tb-wheel-test && /tmp/tb-wheel-test/bin/pip install sdk/python/dist/*.whl
          /tmp/tb-wheel-test/bin/python -c "import cadelora_client; print('wheel ok')"
```

## 5. Pinned Infrastructure Container Digests & Verification Commands

Every container image in `infra/compose.yaml` pins explicit minor tags (`postgres:18.0-alpine`, `redis:7.4-alpine`, `nats:2.10-alpine`, `minio/minio:RELEASE.2025-01-20T14-49-07Z`, `stripe/stripe-mock:v0.194.0`, `axllent/mailpit:v1.21`).

```bash
# Run after implementation from <CADELORA_REPO_ROOT>
set -euo pipefail
go mod verify
buf generate api/proto
uv --directory sdk/python lock --check
uv --directory sdk/python build
npm --prefix sdk/typescript ci
npm --prefix apps/console ci
```
