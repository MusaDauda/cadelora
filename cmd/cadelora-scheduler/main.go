package main

import (
	"context"
	"log"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/MusaDauda/cadelora/internal/config"
	"github.com/MusaDauda/cadelora/internal/notify"
	"github.com/MusaDauda/cadelora/internal/store/postgres"
)

func main() {
	cfg := config.Load()
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	store, err := postgres.Open(ctx, cfg.DatabaseURL)
	if err != nil {
		log.Fatalf("database: %v", err)
	}
	defer store.Close()
	store.Budget.SetOverageCentsPerMinute(cfg.OverageCentsPerMin)

	var encryptionKey []byte
	if key, err := notify.ParseKey(cfg.EncryptionKey); err == nil {
		encryptionKey = key
	} else {
		log.Printf("notifications: webhook signing disabled: %v", err)
	}
	dispatcher := notify.NewDispatcher(store, encryptionKey, cfg.ResendAPIKey, cfg.NotificationFrom)
	dispatcher.ResendBase = cfg.ResendAPIBase
	log.Println("cadelora-scheduler started")
	ticker := time.NewTicker(5 * time.Second)
	defer ticker.Stop()
	for {
		if n, err := store.ReapExpiredLeases(ctx, 100); err != nil {
			log.Printf("reaper: %v", err)
		} else if n > 0 {
			log.Printf("reaper: requeued %d expired attempts", n)
		}
		if n, err := store.RunDueSchedules(ctx, time.Now().UTC(), 100); err != nil {
			log.Printf("schedules: %v", err)
		} else if n > 0 {
			log.Printf("schedules: admitted %d due runs", n)
		}
		if n, err := dispatcher.ProcessDue(ctx, 50); err != nil {
			log.Printf("notifications: %v", err)
		} else if n > 0 {
			log.Printf("notifications: processed %d deliveries", n)
		}
		select {
		case <-ctx.Done():
			return
		case <-ticker.C:
		}
	}
}
