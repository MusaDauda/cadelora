package main

import (
	"context"
	"fmt"
	"log"
	"os"
	"path/filepath"
	"sort"
	"strings"

	"github.com/MusaDauda/cadelora-/internal/config"
	"github.com/MusaDauda/cadelora-/internal/store/postgres"
)

func main() {
	if len(os.Args) < 3 || os.Args[1] != "migrate" || os.Args[2] != "up" {
		fmt.Println("usage: cadelora-admin migrate up")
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
