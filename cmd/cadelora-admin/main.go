package main

import (
	"bytes"
	"context"
	"errors"
	"fmt"
	"io"
	"log"
	"os"
	"path/filepath"
	"sort"
	"strings"
	"time"

	"github.com/MusaDauda/cadelora/internal/artifacts"
	"github.com/MusaDauda/cadelora/internal/config"
	"github.com/MusaDauda/cadelora/internal/store/postgres"
	"github.com/google/uuid"
)

func main() {
	if len(os.Args) == 3 && os.Args[1] == "storage" && os.Args[2] == "check" {
		if err := storageCheck(); err != nil {
			log.Fatal(err)
		}
		return
	}
	if len(os.Args) < 3 || os.Args[1] != "migrate" || os.Args[2] != "up" {
		fmt.Println("usage: cadelora-admin migrate up | storage check")
		os.Exit(1)
	}
	cfg := config.Load()
	ctx := context.Background()
	conn, err := postgres.Connect(ctx, cfg.DatabaseURL)
	if err != nil {
		log.Fatal(err)
	}
	defer conn.Close(ctx)

	if _, err := conn.Exec(ctx, `SELECT pg_advisory_lock(742019)`); err != nil {
		log.Fatal(err)
	}
	defer conn.Exec(ctx, `SELECT pg_advisory_unlock(742019)`)

	if _, err := conn.Exec(ctx, `CREATE SCHEMA IF NOT EXISTS cadelora;
		CREATE TABLE IF NOT EXISTS cadelora.schema_migrations (
			version TEXT PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
		)`); err != nil {
		log.Fatal(err)
	}

	files, err := filepath.Glob("migrations/*.sql")
	if err != nil {
		log.Fatal(err)
	}
	sort.Strings(files)
	for _, f := range files {
		version := strings.TrimSuffix(filepath.Base(f), ".sql")
		var applied bool
		if err := conn.QueryRow(ctx, `SELECT EXISTS(SELECT 1 FROM cadelora.schema_migrations WHERE version=$1)`, version).Scan(&applied); err != nil {
			log.Fatal(err)
		}
		if applied {
			continue
		}
		sql, err := os.ReadFile(f)
		if err != nil {
			log.Fatal(err)
		}
		tx, err := conn.Begin(ctx)
		if err != nil {
			log.Fatal(err)
		}
		if _, err := tx.Exec(ctx, string(sql)); err != nil {
			tx.Rollback(ctx)
			log.Fatalf("migration %s: %v", f, err)
		}
		if _, err := tx.Exec(ctx, `INSERT INTO cadelora.schema_migrations (version) VALUES ($1)`, version); err != nil {
			tx.Rollback(ctx)
			log.Fatal(err)
		}
		if err := tx.Commit(ctx); err != nil {
			log.Fatal(err)
		}
		fmt.Println("applied", f)
	}
}

func storageCheck() error {
	cfg := config.Load()
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()
	store, err := artifacts.New(ctx, artifacts.Options{
		Provider: cfg.ArtifactProvider, Dir: cfg.ArtifactDir,
		S3Endpoint: cfg.S3Endpoint, S3Region: cfg.S3Region, S3Bucket: cfg.S3Bucket,
		S3AccessKey: cfg.S3AccessKey, S3SecretKey: cfg.S3SecretKey, S3SessionToken: cfg.S3SessionToken,
		S3PathStyle: cfg.S3PathStyle,
	})
	if err != nil {
		return err
	}
	key := "healthchecks/" + uuid.NewString()
	payload := []byte("cadelora storage check")
	size, sum, err := store.Put(ctx, key, bytes.NewReader(payload), artifacts.MaxBytes)
	if err != nil {
		return fmt.Errorf("put: %w", err)
	}
	rc, err := store.Open(ctx, key)
	if err != nil {
		return fmt.Errorf("open: %w", err)
	}
	got, readErr := io.ReadAll(rc)
	rc.Close()
	if readErr != nil {
		return fmt.Errorf("read: %w", readErr)
	}
	if !bytes.Equal(got, payload) || size != int64(len(payload)) || len(sum) != 64 {
		return errors.New("storage check returned different bytes")
	}
	if err := store.Delete(ctx, key); err != nil {
		return fmt.Errorf("delete: %w", err)
	}
	if _, err := store.Open(ctx, key); !errors.Is(err, artifacts.ErrNotFound) {
		return fmt.Errorf("object still present after delete: %v", err)
	}
	fmt.Printf("storage check ok: provider=%s bytes=%d sha256=%s\n", cfg.ArtifactProvider, size, sum)
	return nil
}
