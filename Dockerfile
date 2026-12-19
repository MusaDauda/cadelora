# syntax=docker/dockerfile:1

FROM node:20-alpine AS console
WORKDIR /src/apps/console
COPY apps/console/package.json apps/console/package-lock.json ./
RUN npm ci
COPY apps/console/ ./
ARG VITE_CLERK_PUBLISHABLE_KEY=""
ENV VITE_CLERK_PUBLISHABLE_KEY=$VITE_CLERK_PUBLISHABLE_KEY
RUN npm run build

FROM golang:1.25-alpine AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -trimpath -o /out/cadelora-api ./cmd/cadelora-api \
 && CGO_ENABLED=0 go build -trimpath -o /out/cadelora-scheduler ./cmd/cadelora-scheduler \
 && CGO_ENABLED=0 go build -trimpath -o /out/cadelora-worker ./cmd/cadelora-worker \
 && CGO_ENABLED=0 go build -trimpath -o /out/cadelora-admin ./cmd/cadelora-admin

FROM alpine:3.21
ARG GIT_SHA=dev
RUN apk add --no-cache ca-certificates tzdata \
 && adduser -D -u 10001 -h /app cadelora
WORKDIR /app
COPY --from=build /out/ /usr/local/bin/
COPY --from=console /src/apps/console/dist /app/console/dist
COPY migrations /app/migrations
COPY infra/docker-entrypoint.sh /app/docker-entrypoint.sh
RUN chmod +x /app/docker-entrypoint.sh \
 && mkdir -p /app/data/artifacts \
 && chown -R cadelora:cadelora /app
USER cadelora
ENV CADELORA_VERSION=$GIT_SHA \
    CADELORA_HTTP_ADDR=:8090 \
    CADELORA_CONSOLE_DIR=/app/console/dist \
    ARTIFACT_STORAGE_DIR=/app/data/artifacts
EXPOSE 8090
ENTRYPOINT ["/app/docker-entrypoint.sh"]
