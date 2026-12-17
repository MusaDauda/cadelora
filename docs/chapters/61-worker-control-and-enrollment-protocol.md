# Worker Enrollment, Claim, Heartbeat and Completion Wire Protocol

Workers communicate with `cadelora-api` over authenticated gRPC (`:18090`) or equivalent worker HTTP endpoints (`:8090`). Workers hold **zero PostgreSQL credentials** and **zero tenant admin cookies**; every worker capability scope is server-owned in `cadelora.worker_grants`.

## 1. Worker Lifecycle and Control Endpoints

| Operation | HTTP Equivalent (`:8090`) | Primary gRPC RPC (`:18090`) | Auth Credential |
|---|---|---|---|
| Complete Registration | `POST /api/v1/workers/registrations/complete` | `WorkerService.CompleteRegistration` | Single-use bootstrap token + Ed25519 sig |
| Create Session Challenge | `POST /api/v1/workers/sessions/challenge` | `WorkerService.CreateSessionChallenge` | `worker_id` |
| Exchange Possession Proof | `POST /api/v1/workers/sessions` | `WorkerService.CreateInstanceSession` | Ed25519 signature over server nonce |
| Claim Work (Long-Poll) | `POST /api/v1/workers/claims` | `WorkerService.ClaimWork` | Worker instance bearer session token |
| Start Attempt | `POST /api/v1/workers/attempts/{id}/start` | `WorkerService.StartAttempt` | Worker instance token + `fencing_token` |
| Renew Lease Heartbeat | `POST /api/v1/workers/attempts/{id}/heartbeat` | `WorkerService.Heartbeat` | Worker instance token + `fencing_token` |
| Complete / Fail / Cancel Ack | `POST /api/v1/workers/attempts/{id}/complete` | `WorkerService.CompleteAttempt` | Worker instance token + `fencing_token` |
| Graceful Drain | `POST /api/v1/workers/instances/{id}/drain` | `WorkerService.DrainInstance` | Worker instance token |

## 2. Ed25519 Possession Handshake and Ephemeral `instance_id`

1. Worker starts up, loads its local Ed25519 private key from KMS/secret mount (never committed to source or logged), and calls `CreateSessionChallenge(worker_id)`.
2. Server generates a 32-byte random nonce stored in Redis (`TTL = 60s`) and returns `{ challenge_id, nonce_base64, control_epoch }`.
3. Worker signs `"cadelora-worker-session-v1:" || worker_id || ":" || challenge_id || ":" || nonce_bytes` and sends the signature to `CreateInstanceSession`.
4. Server verifies the signature against `cadelora.workers.ed25519_public_key` (`state = 'active'`), inserts a fresh `cadelora.worker_instances` row bound to the current `control_epoch`, and returns an opaque runtime `instance_session_token` (`TTL = 15m`, auto-refreshed by healthy heartbeats).
5. Restarting the worker process generates a **brand new** `instance_id`; the server rejects any attempt by the restarted process to claim or heartbeat leases belonging to the previous `instance_id`.

### Challenge & Session Exchange JSON Payloads

```json
{
  "worker_id": "01933a11-0001-7000-8000-000000000010",
  "challenge_id": "01933a11-0002-7000-8000-000000000020",
  "nonce_base64": "q83vEjRWeJq83vEjRWeJq83vEjRWeJq83vEjRWeJq80=",
  "control_epoch": "8c1e2a40-9b1f-4d2e-a123-000000000001",
  "expires_in_seconds": 60
}
```

```json
{
  "worker_id": "01933a11-0001-7000-8000-000000000010",
  "challenge_id": "01933a11-0002-7000-8000-000000000020",
  "pool_id": "default",
  "max_local_slots": 8,
  "capability_version": 3,
  "signature_base64": "YWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYQ=="
}
```

## 3. Claim, Start, Heartbeat and Completion Payloads

### `ClaimWork` Response (`VALID` vs. `EXPIRED` Recovery)

```json
{
  "claim_request_id": "01933a12-0001-7000-8000-000000000001",
  "claim_state": "ASSIGNED",
  "assignments": [
    {
      "job_id": "01933a10-8811-7000-8000-000000000502",
      "attempt_id": "01933a12-0002-7000-8000-000000000002",
      "tenant_id": "01933a10-7b2c-7000-8000-000000000001",
      "queue_id": "01933a10-7b2c-7000-8000-000000000010",
      "handler_id": "01933a10-7b2c-7000-8000-000000000020",
      "handler_version": 2,
      "fencing_token": "105",
      "control_epoch": "8c1e2a40-9b1f-4d2e-a123-000000000001",
      "lease_expires_at": "2026-11-18T17:45:30.000000Z",
      "attempt_deadline_at": "2026-11-18T17:46:15.000000Z",
      "validity": "VALID"
    }
  ]
}
```

### `StartAttempt` & `Heartbeat` DTOs

```json
{
  "instance_id": "01933a12-0000-7000-8000-000000000099",
  "fencing_token": "105",
  "heartbeat_sequence": 3,
  "observed_attempt_version": "2",
  "progress": {
    "phase": "rendering_pdf",
    "percent_basis_points": 6500,
    "completed_units": 13,
    "total_units": 20,
    "counters": {
      "pages_rendered": 13
    }
  }
}
```

### `CompleteAttempt` Payload with Effect Evidence

```json
{
  "instance_id": "01933a12-0000-7000-8000-000000000099",
  "fencing_token": "105",
  "observed_job_version": "2",
  "observed_attempt_version": "4",
  "outcome": {
    "kind": "success_inline",
    "media_type": "application/json",
    "content_base64": "eyJzdGF0dXMiOiJyZW5kZXJlZCJ9",
    "output_sha256_hex": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
  },
  "effect_evidence": {
    "effect_key": "eff_inv_2026_9914",
    "effect_started": true,
    "effect_confirmed": true,
    "target_status_code": 200
  }
}
```

## 4. Worker Session Token Verification & Grace-Drain in Go

```go
package auth

import (
	"context"
	"crypto/sha256"
	"errors"
	"time"
)

var ErrWorkerEpochMismatch = errors.New("WORKER_CONTROL_EPOCH_MISMATCH")
var ErrWorkerSessionRevoked = errors.New("WORKER_SESSION_REVOKED")
var ErrWorkerDraining = errors.New("WORKER_INSTANCE_DRAINING")

type WorkerSessionRecord struct {
	InstanceID   string
	WorkerID     string
	OrgID        string
	PoolID       string
	ControlEpoch string
	ExpiresAt    time.Time
	State        string
}

type WorkerSessionStore interface {
	LookupByTokenHash(ctx context.Context, tokenSHA256 [32]byte) (WorkerSessionRecord, string, error)
}

func AuthenticateWorkerToken(ctx context.Context, store WorkerSessionStore, rawToken string, allowDraining bool) (WorkerSessionRecord, error) {
	sum := sha256.Sum256([]byte(rawToken))
	rec, activeEpoch, err := store.LookupByTokenHash(ctx, sum)
	if err != nil {
		return WorkerSessionRecord{}, err
	}
	if rec.State == "draining" && !allowDraining {
		return WorkerSessionRecord{}, ErrWorkerDraining
	}
	if rec.State != "active" && rec.State != "draining" {
		return WorkerSessionRecord{}, ErrWorkerSessionRevoked
	}
	if time.Now().UTC().After(rec.ExpiresAt) {
		return WorkerSessionRecord{}, ErrWorkerSessionRevoked
	}
	if rec.ControlEpoch != activeEpoch {
		return WorkerSessionRecord{}, ErrWorkerEpochMismatch
	}
	return rec, nil
}
```
