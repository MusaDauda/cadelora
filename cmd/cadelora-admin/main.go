package main

import (
	"context"
	"fmt"
	"log"
	"os"
	"path/filepath"
	"sort"

	"github.com/MusaDauda/cadelora-/internal/config"
	"github.com/jackc/pgx/v5"
)

func main() {
	if len(os.Args) < 2 { fmt.Println("usage: cadelora-admin migrate up"); os.Exit(1) }
	cfg := config.Load()
	ctx := context.Background()
	conn, err := pgx.Connect(ctx, cfg.DatabaseURL)
	if err != nil { log.Fatal(err) }
	defer conn.Close(ctx)
	if os.Args[1] == "migrate" {
		files, err := filepath.Glob("migrations/*.sql")
		if err != nil { log.Fatal(err) }
		sort.Strings(files)
		for _, f := range files {
			b, err := os.ReadFile(f)
			if err != nil { log.Fatal(err) }
			if _, err := conn.Exec(ctx, string(b)); err != nil { log.Fatalf("migration %s: %v", f, err) }
			fmt.Println("applied", f)
		}
	}
}
