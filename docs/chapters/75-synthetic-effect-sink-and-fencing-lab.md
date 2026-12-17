# Synthetic Effect Sink (`:19094`) and Fencing Verification Lab

Because real external side effects (sending customer emails, charging cards, mutating third-party CRMs) cannot be verified safely during local stress tests, Cadelora provides an isolated synthetic HTTP receiver (`fixtures/effect-sink/`, port **`19094`**) backed by its own local ledger. It proves monotonic `fencing_token` enforcement and `effect_key` idempotency under lost replies, slow handlers, and `control_epoch` failovers.

## 1. Complete Synthetic Effect Sink Server (`fixtures/effect-sink/main.go`)

Every outbound call from a fenced Cadelora handler includes `X-Cadelora-Tenant-ID`, `X-Cadelora-Effect-Key`, `X-Cadelora-Fence`, `X-Cadelora-Control-Epoch`, and an optional synthetic fault header `X-Sink-Mode` (`ok`, `drop_reply_after_commit`, `slow_45s`, `fail_500`):

```go
package main

import (
	"encoding/json"
	"log"
	"net/http"
	"strconv"
	"sync"
	"time"
)

type SinkRecord struct {
	EffectKey    string `json:"effect_key"`
	HighestFence int64  `json:"highest_fence"`
	ControlEpoch string `json:"control_epoch"`
	ApplyCount   int    `json:"apply_count"`
}

type FenceLedger struct {
	mu      sync.Mutex
	records map[string]*SinkRecord
}

func NewFenceLedger() *FenceLedger {
	return &FenceLedger{records: make(map[string]*SinkRecord)}
}

func (l *FenceLedger) Apply(tenantID, effectKey, epoch string, fence int64) (accepted bool, stale bool, rec SinkRecord) {
	l.mu.Lock()
	defer l.mu.Unlock()
	k := tenantID + ":" + effectKey
	existing, exists := l.records[k]
	if !exists {
		created := &SinkRecord{
			EffectKey:    effectKey,
			HighestFence: fence,
			ControlEpoch: epoch,
			ApplyCount:   1,
		}
		l.records[k] = created
		return true, false, *created
	}
	if fence < existing.HighestFence {
		return false, true, *existing
	}
	if fence == existing.HighestFence {
		return true, false, *existing
	}
	existing.HighestFence = fence
	existing.ControlEpoch = epoch
	return true, false, *existing
}

func main() {
	ledger := NewFenceLedger()
	mux := http.NewServeMux()
	mux.HandleFunc("/effects", func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodPost {
			http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
			return
		}
		tenantID := r.Header.Get("X-Cadelora-Tenant-ID")
		effectKey := r.Header.Get("X-Cadelora-Effect-Key")
		epoch := r.Header.Get("X-Cadelora-Control-Epoch")
		fence, err := strconv.ParseInt(r.Header.Get("X-Cadelora-Fence"), 10, 64)
		if err != nil || tenantID == "" || effectKey == "" {
			http.Error(w, "missing fencing headers", http.StatusBadRequest)
			return
		}

		mode := r.Header.Get("X-Sink-Mode")
		if mode == "slow_45s" {
			time.Sleep(45 * time.Second)
		}
		if mode == "fail_500" {
			http.Error(w, "synthetic upstream 500", http.StatusInternalServerError)
			return
		}

		accepted, stale, rec := ledger.Apply(tenantID, effectKey, epoch, fence)
		if stale || !accepted {
			w.Header().Set("Content-Type", "application/json")
			w.WriteHeader(http.StatusConflict)
			_ = json.NewEncoder(w).Encode(map[string]any{
				"error":         "STALE_FENCING_TOKEN",
				"highest_fence": rec.HighestFence,
			})
			return
		}

		if mode == "drop_reply_after_commit" {
			if hj, ok := w.(http.Hijacker); ok {
				conn, _, err := hj.Hijack()
				if err == nil {
					_ = conn.Close()
					return
				}
			}
		}

		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusOK)
		_ = json.NewEncoder(w).Encode(rec)
	})
	log.Fatal(http.ListenAndServe("127.0.0.1:19094", mux))
}
```

## 2. Negative Verification Modes (`D04-G07`, `D04-G08`)

| Mode | Simulated Fault | Expected Cadelora + Effect Sink Behavior |
|---|---|---|
| `drop_reply_after_commit` | Sink commits mutation then closes raw socket before returning `200 OK` | Worker times out -> reaper marks `effect_status = 'unknown'` -> `non_idempotent_block_unknown` halts automatic replay into `dead_lettered` for operator inspection |
| `slow_45s` | Worker pauses 45s (>30s lease), successor claims higher fence `F+1`, old worker wakes up | Sink accepts `F+1`; late `F` receives `409 STALE_FENCING_TOKEN`; `CompleteAttempt(F)` rejected with `ABORTED` |
| `epoch_quarantine` | Operator rotates `control_epoch` during restored-backup drill | All pre-rotation worker sessions and stale fences fail `StartAttempt` and `CompleteAttempt` |

> **Honesty Boundary:** `fixtures/effect-sink` is strictly a deterministic test fixture on `127.0.0.1:19094`—never shipped inside production images and never counted as production payment/CRM integration.
