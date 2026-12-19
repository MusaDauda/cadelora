package main

import (
	"context"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/MusaDauda/cadelora/internal/artifacts"
	"github.com/MusaDauda/cadelora/internal/auth"
	"github.com/MusaDauda/cadelora/internal/config"
	"github.com/MusaDauda/cadelora/internal/httpapi"
	"github.com/MusaDauda/cadelora/internal/sandbox"
	"github.com/MusaDauda/cadelora/internal/store/postgres"
)

func main() {
	cfg := config.Load()
	if cfg.Env == "production" {
		if cfg.PublicURL == "" {
			log.Fatal("CADELORA_PUBLIC_URL is required in production")
		}
		if len(cfg.WorkerToken) < 32 || cfg.WorkerToken == "change-me-worker-token" {
			log.Fatal("WORKER_API_TOKEN must be at least 32 characters in production")
		}
	}
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	store, err := postgres.Open(ctx, cfg.DatabaseURL)
	if err != nil {
		log.Fatalf("database: %v", err)
	}
	defer store.Close()
	store.Budget.SetOverageCentsPerMinute(cfg.OverageCentsPerMin)

	artifactStore, err := artifacts.New(ctx, artifacts.Options{
		Provider: cfg.ArtifactProvider, Dir: cfg.ArtifactDir,
		S3Endpoint: cfg.S3Endpoint, S3Region: cfg.S3Region, S3Bucket: cfg.S3Bucket,
		S3AccessKey: cfg.S3AccessKey, S3SecretKey: cfg.S3SecretKey, S3SessionToken: cfg.S3SessionToken,
		S3PathStyle: cfg.S3PathStyle,
	})
	if err != nil {
		log.Fatalf("artifacts: %v", err)
	}
	var sandboxProvider sandbox.Provider
	if cfg.SandboxesEnabled && cfg.ArchilAPIKey != "" {
		sandboxProvider = sandbox.NewArchilProvider(cfg.ArchilAPIKey, cfg.ArchilRegion, cfg.ArchilControlURL)
	}
	srv := &http.Server{
		Addr: cfg.HTTPAddr, Handler: httpapi.NewWithProviders(cfg, store, auth.NewClerk(cfg.ClerkJWKSURL), artifactStore, sandboxProvider).Handler(),
		ReadHeaderTimeout: 5 * time.Second, ReadTimeout: 15 * time.Second,
		WriteTimeout: 60 * time.Second, IdleTimeout: 60 * time.Second,
	}
	go func() {
		log.Printf("cadelora-api listening on %s", cfg.HTTPAddr)
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatal(err)
		}
	}()
	<-ctx.Done()
	shutdown, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	_ = srv.Shutdown(shutdown)
}
