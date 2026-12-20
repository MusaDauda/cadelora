package main

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"os"
	"os/signal"
	"strings"
	"sync"
	"sync/atomic"
	"syscall"
	"time"

	"github.com/MusaDauda/cadelora/internal/artifacts"
	"github.com/MusaDauda/cadelora/internal/config"
	"github.com/MusaDauda/cadelora/internal/sandbox"
	"github.com/MusaDauda/cadelora/internal/store/postgres"
	"github.com/MusaDauda/cadelora/internal/worker"
	"github.com/google/uuid"
)

type work struct {
	AttemptID    string          `json:"attemptId"`
	JobID        string          `json:"jobId"`
	OrgID        string          `json:"orgId"`
	AttemptNo    int             `json:"attemptNo"`
	FencingToken int64           `json:"fencingToken"`
	Task         string          `json:"task"`
	TaskKind     string          `json:"taskKind,omitempty"`
	TaskConfig   json.RawMessage `json:"taskConfig,omitempty"`
	Payload      json.RawMessage `json:"payload"`
}

func main() {
	cfg := config.Load()
	if cfg.WorkerToken == "" {
		log.Fatal("WORKER_API_TOKEN is required")
	}
	queueID := strings.TrimSpace(cfg.WorkerQueueID)
	switch {
	case queueID == "":
		log.Printf("CADELORA_WORKER_QUEUE_ID is not set; claiming from all queues")
		queueID = ""
	case strings.EqualFold(queueID, "all"):
		queueID = ""
	default:
		if _, err := uuid.Parse(queueID); err != nil {
			log.Fatalf("CADELORA_WORKER_QUEUE_ID must be a UUID or 'all', got %q", queueID)
		}
	}
	cfg.WorkerQueueID = queueID
	workerID := os.Getenv("CADELORA_WORKER_ID")
	if workerID == "" {
		host, _ := os.Hostname()
		workerID = "worker-" + host
	}
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	client := &http.Client{Timeout: 60 * time.Second}
	var store *postgres.Store
	if cfg.DatabaseURL != "" {
		opened, err := postgres.Open(ctx, cfg.DatabaseURL)
		if err != nil {
			log.Printf("worker database unavailable: %v", err)
		} else {
			store = opened
			defer store.Close()
			store.Budget.SetOverageCentsPerMinute(cfg.OverageCentsPerMin)
		}
	}
	var sandboxRunner worker.SandboxRunner
	if store != nil && cfg.SandboxesEnabled && cfg.ArchilAPIKey != "" {
		sandboxRunner = sandbox.NewService(store, sandbox.NewArchilProvider(cfg.ArchilAPIKey, cfg.ArchilRegion, cfg.ArchilControlURL), cfg.ArchilRegion)
	}
	var artifactFetcher worker.ArtifactFetcher
	if store != nil {
		blobs, err := artifacts.New(ctx, artifacts.Options{
			Provider: cfg.ArtifactProvider, Dir: cfg.ArtifactDir,
			S3Endpoint: cfg.S3Endpoint, S3Region: cfg.S3Region, S3Bucket: cfg.S3Bucket,
			S3AccessKey: cfg.S3AccessKey, S3SecretKey: cfg.S3SecretKey, S3SessionToken: cfg.S3SessionToken,
			S3PathStyle: cfg.S3PathStyle,
		})
		if err != nil {
			log.Printf("worker artifacts unavailable: %v", err)
		} else {
			artifactFetcher = worker.NewArtifactFetcher(store, blobs)
		}
	}
	registry := worker.NewRegistryWithServices(cfg, sandboxRunner, artifactFetcher)
	if queueID == "" {
		log.Printf("cadelora-worker %s started for all queues", workerID)
	} else {
		log.Printf("cadelora-worker %s started for queue %s", workerID, queueID)
	}
	var state atomic.Value
	state.Store("active")
	var lastOrg atomic.Value
	lastOrg.Store("")
	hbDone := make(chan struct{})
	go func() {
		beat := func() {
			orgID, _ := lastOrg.Load().(string)
			status, err := sendHeartbeat(ctx, client, cfg, workerID, orgID)
			if err != nil {
				if ctx.Err() == nil {
					log.Printf("heartbeat: %v", err)
				}
				return
			}
			prev, _ := state.Load().(string)
			if status != "" && status != prev {
				state.Store(status)
				log.Printf("worker state changed: %s -> %s", prev, status)
			}
		}
		beat()
		ticker := time.NewTicker(15 * time.Second)
		defer ticker.Stop()
		for {
			select {
			case <-ctx.Done():
				return
			case <-hbDone:
				return
			case <-ticker.C:
				beat()
			}
		}
	}()
	defer close(hbDone)
	for ctx.Err() == nil {
		current, _ := state.Load().(string)
		if current == "stopped" {
			log.Printf("worker %s stopped by workspace admin; exiting", workerID)
			return
		}
		if current == "draining" {
			sleep(ctx, 2*time.Second)
			continue
		}
		w, err := claim(ctx, client, cfg, workerID)
		if err != nil {
			log.Printf("claim: %v", err)
			sleep(ctx, 2*time.Second)
			continue
		}
		if w == nil {
			sleep(ctx, time.Second)
			continue
		}
		if w.OrgID != "" {
			lastOrg.Store(w.OrgID)
		}
		if err := post(ctx, client, cfg, "/api/v1/attempts/"+w.AttemptID+"/start", map[string]any{"fencingToken": w.FencingToken}); err != nil {
			log.Printf("start %s: %v", w.JobID, err)
			continue
		}
		// Keep the lease alive while the handler runs. Losing the fence stops the handler.
		runCtx, cancelRun := context.WithCancel(ctx)
		hbDone := make(chan struct{})
		var hbWG sync.WaitGroup
		hbWG.Add(1)
		go func() {
			defer hbWG.Done()
			ticker := time.NewTicker(20 * time.Second)
			defer ticker.Stop()
			for {
				select {
				case <-hbDone:
					return
				case <-ticker.C:
					if err := post(ctx, client, cfg, "/api/v1/attempts/"+w.AttemptID+"/heartbeat", map[string]any{
						"fencingToken": w.FencingToken, "leaseSeconds": 60,
					}); err != nil {
						log.Printf("heartbeat %s: %v", w.JobID, err)
						if strings.Contains(err.Error(), "HTTP 409") || strings.Contains(err.Error(), "HTTP 401") {
							cancelRun()
							return
						}
					}
				}
			}
		}()
		log.Printf("executing %s (attempt %d, fence %d)", w.Task, w.AttemptNo, w.FencingToken)
		_ = logAttempt(runCtx, client, cfg, w, "info", fmt.Sprintf("handler started: %s", w.Task))
		runErr := registry.Dispatch(runCtx, worker.Job{
			AttemptID: w.AttemptID, JobID: w.JobID, AttemptNo: w.AttemptNo,
			FencingToken: w.FencingToken, Task: w.Task, TaskKind: w.TaskKind, TaskConfig: w.TaskConfig, OrgID: w.OrgID, Payload: w.Payload,
			Log: func(level, line string) error {
				return logAttempt(runCtx, client, cfg, w, level, line)
			},
		})
		close(hbDone)
		hbWG.Wait()
		if runCtx.Err() != nil && ctx.Err() == nil {
			log.Printf("fence lost for %s; handler stopped", w.JobID)
			cancelRun()
			continue
		}
		if runErr != nil && ctx.Err() != nil && (w.Task == "webhook.deliver" || w.Task == "email.send" || w.Task == "notify") {
			// Leave the lease to expire so the reaper holds the side effect for a person.
			log.Printf("shutdown during side-effect %s; leaving lease to expire", w.JobID)
			cancelRun()
			return
		}

		completeCtx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
		payload := map[string]any{"fencingToken": w.FencingToken, "succeeded": runErr == nil}
		if runErr != nil {
			class := worker.ErrorClass(runErr)
			msg := runErr.Error()
			if len(msg) > 1000 {
				msg = msg[:1000]
			}
			payload["errorClass"] = class
			payload["errorMessage"] = msg
			log.Printf("handler %s failed (%s): %v", w.Task, class, runErr)
			_ = logAttempt(completeCtx, client, cfg, w, "error", fmt.Sprintf("handler failed (%s): %s", class, msg))
		} else {
			_ = logAttempt(completeCtx, client, cfg, w, "info", "handler completed")
		}
		if err := post(completeCtx, client, cfg, "/api/v1/attempts/"+w.AttemptID+"/complete", payload); err != nil {
			log.Printf("complete %s: %v", w.JobID, err)
		}
		cancel()
		cancelRun()
	}
}

func logAttempt(ctx context.Context, client *http.Client, cfg config.Config, w *work, level, line string) error {
	return post(ctx, client, cfg, "/api/v1/attempts/"+w.AttemptID+"/logs", map[string]any{
		"fencingToken": w.FencingToken, "level": level, "line": line,
	})
}

func claim(ctx context.Context, client *http.Client, cfg config.Config, workerID string) (*work, error) {
	body, _ := json.Marshal(map[string]any{"queueId": cfg.WorkerQueueID, "workerId": workerID, "leaseSeconds": 60})
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, cfg.WorkerAPIURL+"/api/v1/workers/claim", bytes.NewReader(body))
	if err != nil {
		return nil, err
	}
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("X-Worker-Token", cfg.WorkerToken)
	resp, err := client.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("HTTP %d: %s", resp.StatusCode, readShort(resp.Body))
	}
	var out struct {
		Work *work `json:"work"`
	}
	if err := json.NewDecoder(resp.Body).Decode(&out); err != nil {
		return nil, err
	}
	return out.Work, nil
}

func sendHeartbeat(ctx context.Context, client *http.Client, cfg config.Config, workerID, orgID string) (string, error) {
	body, _ := json.Marshal(map[string]any{"workerId": workerID, "queueId": cfg.WorkerQueueID, "orgId": orgID})
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, cfg.WorkerAPIURL+"/api/v1/workers/heartbeat", bytes.NewReader(body))
	if err != nil {
		return "", err
	}
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("X-Worker-Token", cfg.WorkerToken)
	resp, err := client.Do(req)
	if err != nil {
		return "", err
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return "", fmt.Errorf("HTTP %d: %s", resp.StatusCode, readShort(resp.Body))
	}
	var out struct {
		Status string `json:"status"`
	}
	if err := json.NewDecoder(resp.Body).Decode(&out); err != nil {
		return "", err
	}
	return out.Status, nil
}

func post(ctx context.Context, client *http.Client, cfg config.Config, path string, payload any) error {
	body, _ := json.Marshal(payload)
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, cfg.WorkerAPIURL+path, bytes.NewReader(body))
	if err != nil {
		return err
	}
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("X-Worker-Token", cfg.WorkerToken)
	resp, err := client.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return fmt.Errorf("HTTP %d: %s", resp.StatusCode, readShort(resp.Body))
	}
	return nil
}

func readShort(r io.Reader) string {
	b, _ := io.ReadAll(io.LimitReader(r, 512))
	return strings.TrimSpace(string(b))
}

func sleep(ctx context.Context, d time.Duration) {
	select {
	case <-ctx.Done():
	case <-time.After(d):
	}
}
