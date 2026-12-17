.PHONY: dev api scheduler worker admin migrate console test

api:
	go run ./cmd/cadelora-api

scheduler:
	go run ./cmd/cadelora-scheduler

worker:
	go run ./cmd/cadelora-worker

admin:
	go run ./cmd/cadelora-admin

migrate:
	go run ./cmd/cadelora-admin migrate up

console:
	npm --prefix apps/console run dev -- --port 5174

dev:
	docker compose -f infra/compose.yaml up -d

test:
	go test ./...
