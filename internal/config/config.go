package config

import (
	"bufio"
	"os"
	"strconv"
	"strings"
)

type Config struct {
	Env                 string
	Version             string
	HTTPAddr            string
	GRPCAddr            string
	DatabaseURL         string
	ClerkSecretKey      string
	ClerkJWKSURL        string
	FireworksAPIKey     string
	FireworksBaseURL    string
	FireworksModel      string
	FireworksEmbedModel string
	TranscribeAPIKey    string
	TranscribeBaseURL   string
	TranscribeModel     string
	ConsoleOrigin       string
	ConsoleDir          string
	PublicURL           string
	WorkerToken         string
	WorkerAPIURL        string
	WorkerQueueID       string
	StripeSecretKey     string
	StripeWebhookSecret string
	StripePricePro      string
	StripePriceTeam     string
	StripeAPIBase       string
	ArtifactDir         string
	ArtifactProvider    string
	S3Endpoint          string
	S3Region            string
	S3Bucket            string
	S3AccessKey         string
	S3SecretKey         string
	S3SessionToken      string
	S3PathStyle         bool
	EncryptionKey       string
	ResendAPIKey        string
	ResendAPIBase       string
	NotificationFrom    string
	ArchilAPIKey        string
	ArchilRegion        string
	ArchilControlURL    string
	SandboxesEnabled    bool
	TrustProxy          bool
	OverageCentsPerMin  int64
	MetricsToken        string
}

func Load() Config {
	loadDotEnv()
	return Config{
		Env:                 env("CADELORA_ENV", "development"),
		Version:             env("CADELORA_VERSION", "dev"),
		HTTPAddr:            env("CADELORA_HTTP_ADDR", ":8090"),
		GRPCAddr:            env("CADELORA_GRPC_ADDR", ":18090"),
		DatabaseURL:         env("DATABASE_URL", "postgres://cadelora:cadelora@localhost:55004/cadelora?sslmode=disable"),
		ClerkSecretKey:      os.Getenv("CLERK_SECRET_KEY"),
		ClerkJWKSURL:        os.Getenv("CLERK_JWKS_URL"),
		FireworksAPIKey:     os.Getenv("FIREWORKS_API_KEY"),
		FireworksBaseURL:    env("FIREWORKS_BASE_URL", "https://api.fireworks.ai/inference/v1"),
		FireworksModel:      env("FIREWORKS_MODEL", "auto"),
		FireworksEmbedModel: env("FIREWORKS_EMBED_MODEL", "nomic-ai/nomic-embed-text-v1.5"),
		TranscribeAPIKey:    os.Getenv("TRANSCRIBE_API_KEY"),
		TranscribeBaseURL:   env("TRANSCRIBE_BASE_URL", "https://api.openai.com/v1"),
		TranscribeModel:     env("TRANSCRIBE_MODEL", "whisper-1"),
		ConsoleOrigin:       env("CADELORA_CONSOLE_ORIGIN", "http://localhost:5174"),
		ConsoleDir:          os.Getenv("CADELORA_CONSOLE_DIR"),
		PublicURL:           strings.TrimRight(os.Getenv("CADELORA_PUBLIC_URL"), "/"),
		WorkerToken:         os.Getenv("WORKER_API_TOKEN"),
		WorkerAPIURL:        env("CADELORA_API_URL", "http://localhost:8090"),
		WorkerQueueID:       os.Getenv("CADELORA_WORKER_QUEUE_ID"),
		StripeSecretKey:     os.Getenv("STRIPE_SECRET_KEY"),
		StripeWebhookSecret: os.Getenv("STRIPE_WEBHOOK_SECRET"),
		StripePricePro:      os.Getenv("STRIPE_PRICE_PRO"),
		StripePriceTeam:     os.Getenv("STRIPE_PRICE_TEAM"),
		StripeAPIBase:       env("STRIPE_API_BASE", "https://api.stripe.com"),
		ArtifactDir:         env("ARTIFACT_STORAGE_DIR", "./data/artifacts"),
		ArtifactProvider:    env("ARTIFACT_PROVIDER", "local"),
		S3Endpoint:          os.Getenv("S3_ENDPOINT"),
		S3Region:            env("S3_REGION", "us-east-1"),
		S3Bucket:            os.Getenv("S3_BUCKET"),
		S3AccessKey:         os.Getenv("S3_ACCESS_KEY"),
		S3SecretKey:         os.Getenv("S3_SECRET_KEY"),
		S3SessionToken:      os.Getenv("S3_SESSION_TOKEN"),
		S3PathStyle:         env("S3_FORCE_PATH_STYLE", "true") == "true",
		EncryptionKey:       os.Getenv("CADELORA_ENCRYPTION_KEY"),
		ResendAPIKey:        os.Getenv("RESEND_API_KEY"),
		ResendAPIBase:       env("RESEND_API_BASE", "https://api.resend.com"),
		NotificationFrom:    env("NOTIFICATION_FROM_EMAIL", "Cadelora <notifications@example.com>"),
		ArchilAPIKey:        os.Getenv("ARCHIL_API_KEY"),
		ArchilRegion:        env("ARCHIL_REGION", "aws-us-east-1"),
		ArchilControlURL:    os.Getenv("ARCHIL_CONTROL_URL"),
		SandboxesEnabled:    env("CADELORA_SANDBOXES_ENABLED", "true") == "true",
		TrustProxy:          env("CADELORA_TRUST_PROXY", "false") == "true",
		OverageCentsPerMin:  envInt("CADELORA_OVERAGE_CENTS_PER_MINUTE", 1),
		MetricsToken:        os.Getenv("CADELORA_METRICS_TOKEN"),
	}
}

func envInt(key string, fallback int64) int64 {
	if v := strings.TrimSpace(os.Getenv(key)); v != "" {
		if n, err := strconv.ParseInt(v, 10, 64); err == nil && n >= 0 {
			return n
		}
	}
	return fallback
}

func env(key, fallback string) string {
	if v := strings.TrimSpace(os.Getenv(key)); v != "" {
		return v
	}
	return fallback
}

// loadDotEnv fills unset environment variables from a local .env file.
// Real process environment variables always win.
func loadDotEnv() {
	f, err := os.Open(".env")
	if err != nil {
		return
	}
	defer f.Close()
	scanner := bufio.NewScanner(f)
	for scanner.Scan() {
		line := strings.TrimSpace(scanner.Text())
		if line == "" || strings.HasPrefix(line, "#") {
			continue
		}
		key, value, ok := strings.Cut(line, "=")
		if !ok {
			continue
		}
		key = strings.TrimSpace(key)
		value = strings.TrimSpace(value)
		value = strings.Trim(value, `"'`)
		if key == "" || os.Getenv(key) != "" {
			continue
		}
		_ = os.Setenv(key, value)
	}
}
