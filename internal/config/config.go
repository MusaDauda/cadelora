package config

import (
	"os"
	"strings"
)

type Config struct {
	Env                 string
	HTTPAddr            string
	GRPCAddr            string
	DatabaseURL         string
	ClerkSecretKey      string
	ClerkJWKSURL        string
	FireworksAPIKey     string
	FireworksBaseURL    string
	FireworksModel      string
	StorageProvider     string
	SandboxProvider     string
	SandboxesEnabled    bool
	ConsoleOrigin       string
	WorkerToken         string
	WorkerAPIURL        string
	WorkerQueueID       string
	StripeSecretKey     string
	StripeWebhookSecret string
	StripePricePro      string
	StripePriceTeam     string
	StripeAPIBase       string
	ArtifactDir         string
}

func Load() Config {
	return Config{
		Env:                 env("CADELORA_ENV", "development"),
		HTTPAddr:            env("CADELORA_HTTP_ADDR", ":8090"),
		GRPCAddr:            env("CADELORA_GRPC_ADDR", ":18090"),
		DatabaseURL:         env("DATABASE_URL", "postgres://cadelora:cadelora@localhost:55004/cadelora?sslmode=disable"),
		ClerkSecretKey:      os.Getenv("CLERK_SECRET_KEY"),
		ClerkJWKSURL:        os.Getenv("CLERK_JWKS_URL"),
		FireworksAPIKey:     os.Getenv("FIREWORKS_API_KEY"),
		FireworksBaseURL:    env("FIREWORKS_BASE_URL", "https://api.fireworks.ai/inference/v1"),
		FireworksModel:      env("FIREWORKS_MODEL", "auto"),
		StorageProvider:     env("STORAGE_PROVIDER", "minio"),
		SandboxProvider:     env("SANDBOX_DEFAULT_PROVIDER", "archil"),
		SandboxesEnabled:    env("SANDBOXES_ENABLED", "true") == "true",
		ConsoleOrigin:       env("CADELORA_CONSOLE_ORIGIN", "http://localhost:5174"),
		WorkerToken:         os.Getenv("WORKER_API_TOKEN"),
		WorkerAPIURL:        env("CADELORA_API_URL", "http://localhost:8090"),
		WorkerQueueID:       os.Getenv("CADELORA_WORKER_QUEUE_ID"),
		StripeSecretKey:     os.Getenv("STRIPE_SECRET_KEY"),
		StripeWebhookSecret: os.Getenv("STRIPE_WEBHOOK_SECRET"),
		StripePricePro:      os.Getenv("STRIPE_PRICE_PRO"),
		StripePriceTeam:     os.Getenv("STRIPE_PRICE_TEAM"),
		StripeAPIBase:       env("STRIPE_API_BASE", "https://api.stripe.com"),
		ArtifactDir:         env("ARTIFACT_STORAGE_DIR", "./data/artifacts"),
	}
}

func env(key, fallback string) string {
	if v := strings.TrimSpace(os.Getenv(key)); v != "" {
		return v
	}
	return fallback
}
