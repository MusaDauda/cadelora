# HTTP API Foundation, Envelope, Pagination and Job Admission

Cadelora exposes its REST/JSON v1 API on **`127.0.0.1:8090`** (`internal/transport/http`). All JSON mutations reject unknown fields strictly (`DisallowUnknownFields`), enforce bounded body sizes (`1 MiB` for control requests; `10 MiB` via dedicated `/artifacts` streaming), and share identical domain semantics with gRPC (`:18090`).

## 1. Standard Error Envelope, Pagination and Headers

Every non-2xx HTTP response returns a deterministic JSON error envelope without leaking stack traces, SQL strings, or cross-tenant IDs:

```json
{
  "error": {
    "code": "IDEMPOTENCY_KEY_CONFLICT",
    "message": "Idempotency-Key was already committed with a different canonical command payload.",
    "retryable": false,
    "details": {
      "field": "idempotency_key",
      "existing_job_id": "01933a10-7b2c-7000-8000-000000000101"
    }
  },
  "request_id": "req_01933a1109ff",
  "control_epoch": "8c1e2a40-9b1f-4d2e-a123-000000000001"
}
```

### HTTP Status Mapping Table

| HTTP Status | Canonical Error `code` | Retryable? | Trigger |
|---|---|---|---|
| `400 Bad Request` | `INVALID_ARGUMENT` / `INVALID_JSON` | No | Malformed JSON, unknown field, invalid UUID/SHA-256, `> 64 KiB` inline payload |
| `401 Unauthorized` | `UNAUTHENTICATED` | No | Missing/expired/revoked session cookie, API key, or invalid Stripe signature |
| `402 Payment Required` | `QUOTA_HARD_CAP_REACHED` | After upgrade | Org hit Free/Pro `hard_cap` worker-minute ceiling or `DISPUTE_HOLD` |
| `403 Forbidden` | `FORBIDDEN` / `BREAKGLASS_READ_ONLY` | No | Insufficient RBAC scope or write attempted during 15m read-only break-glass |
| `404 Not Found` | `NOT_FOUND` | No | Resource absent or belongs to another org/tenant (uniform non-disclosure) |
| `409 Conflict` | `STALE_VERSION` / `STALE_FENCING_TOKEN` / `BUSINESS_KEY_ACTIVE` | Refresh/Re-read | Optimistic version mismatch, expired worker fence, or active `business_key` duplicate |
| `429 Too Many Requests` | `RATE_LIMITED` / `CONCURRENCY_LIMIT_REACHED` | Yes (`Retry-After`) | Per-org concurrency cap or Sybil signup rate limit exceeded |
| `503 Service Unavailable` | `DEPENDENCY_UNAVAILABLE` | Yes | PostgreSQL pool unreachable or transient connection saturation |

### Cursor Pagination & Security Headers

List endpoints (`GET /api/v1/jobs`, `GET /api/v1/events`, `GET /api/v1/audit`) use opaque base64url keyset cursors (`?limit=50&cursor=...`, `1 <= limit <= 200`), returning `{ "items": [...], "page_info": { "next_cursor": "...", "has_more": true } }`. Offset pagination (`OFFSET N`) is forbidden on high-volume tables. Every response emits `X-Request-ID`, `X-Content-Type-Options: nosniff`, `Cache-Control: no-store` (on authenticated routes), and `Strict-Transport-Security` behind TLS.

## 2. Job Admission, Inspection, Cancellation and Redrive Endpoints

| Method & Path | Scope | Description |
|---|---|---|
| `POST /api/v1/tenants/{tenantId}/jobs` | `jobs:write` | Idempotent `AdmitJob`; requires `Idempotency-Key` header |
| `GET /api/v1/tenants/{tenantId}/jobs` | `jobs:read` | Keyset-paginated job listing filtered by `state`, `queue_id`, `batch_id`, `schedule_id` |
| `GET /api/v1/tenants/{tenantId}/jobs/{jobId}` | `jobs:read` | Returns `JobProjection` (metadata, state, `last_fencing_token`, versions — no raw payload) |
| `GET /api/v1/tenants/{tenantId}/jobs/{jobId}/input` | `jobs:data:read` | Separate data-read permission for raw input bytes / artifact reference |
| `GET /api/v1/tenants/{tenantId}/jobs/{jobId}/result` | `jobs:data:read` | Separate data-read permission for terminal output bytes / failure diagnostics |
| `GET /api/v1/tenants/{tenantId}/jobs/{jobId}/attempts` | `jobs:read` | Lists all attempts, fences, heartbeats, and `billable_seconds` |
| `GET /api/v1/tenants/{tenantId}/jobs/{jobId}/events` | `jobs:read` | Monotonic `event_seq` execution timeline + SSE `Accept: text/event-stream` watch |
| `POST /api/v1/tenants/{tenantId}/jobs/{jobId}/cancel` | `jobs:write` | **Never-Paywall** `CancelJob` (`expected_job_version`, `reason_code`) |
| `POST /api/v1/tenants/{tenantId}/jobs/{jobId}/redrive` | `jobs:redrive` | Dead-letter redrive; requires explicit `ack_unknown_effect: true` if `effect_status == 'unknown'` |

### `POST /api/v1/tenants/{tenantId}/jobs` Request & Response DTOs

```json
{
  "queue_id": "01933a10-7b2c-7000-8000-000000000010",
  "handler_id": "01933a10-7b2c-7000-8000-000000000020",
  "handler_version": 2,
  "business_key": "invoice-pdf:inv_2026_9914",
  "input": {
    "media_type": "application/json",
    "schema_id": "invoice.render.v2",
    "schema_version": 2,
    "content_base64": "eyJpbnZvaWNlX2lkIjoiaW52XzIwMjZfOTkxNCJ9",
    "declared_content_sha256_hex": "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08"
  },
  "options": {
    "maximum_attempts": 5,
    "attempt_timeout_seconds": 45,
    "retry_policy_version": "exp_jitter_v1"
  }
}
```

```json
{
  "receipt": {
    "receipt_id": "01933a10-8811-7000-8000-000000000501",
    "resource_kind": "job",
    "resource_id": "01933a10-8811-7000-8000-000000000502",
    "accepted_at": "2026-11-18T17:45:00.123456Z",
    "accepted_version": 1
  },
  "job": {
    "job_id": "01933a10-8811-7000-8000-000000000502",
    "state": "queued",
    "effect_status": "none",
    "attempt_count": 0,
    "last_fencing_token": "0",
    "version": "1",
    "admitted_at": "2026-11-18T17:45:00.123456Z"
  }
}
```

### `POST /api/v1/tenants/{tenantId}/jobs/{jobId}/cancel` & `/redrive` DTOs

```json
{
  "expected_job_version": "2",
  "reason_code": "operator_requested_abort",
  "note": "Superseded by customer invoice revision #2"
}
```

```json
{
  "expected_job_version": "3",
  "ack_unknown_effect": true,
  "reason": "Confirmed downstream payment did not settle; safe to re-execute."
}
```

## 3. OpenAPI 3.1 Job Admission Excerpt (`api/openapi/taskbrae-v1.yaml`)

```yaml
openapi: 3.1.0
info:
  title: Cadelora Control Plane API
  version: 1.0.0
paths:
  /api/v1/tenants/{tenantId}/jobs:
    post:
      operationId: admitJob
      parameters:
        - name: tenantId
          in: path
          required: true
          schema:
            type: string
            format: uuid
        - name: Idempotency-Key
          in: header
          required: true
          schema:
            type: string
            minLength: 8
            maxLength: 128
      responses:
        "201":
          description: Job durably admitted
        "402":
          description: QuotaGuard hard cap reached (QUOTA_HARD_CAP_REACHED)
        "409":
          description: Idempotency or active business key conflict
```

## 4. Go Strict JSON Decoder & Middleware Chain

```go
package httpapi

import (
	"encoding/json"
	"io"
	"net/http"
)

const MaxControlJSONBytes = 1048576 // 1 MiB

func DecodeStrictJSON(r *http.Request, dst any) error {
	dec := json.NewDecoder(io.LimitReader(r.Body, MaxControlJSONBytes))
	dec.DisallowUnknownFields()
	if err := dec.Decode(dst); err != nil {
		return err
	}
	if dec.More() {
		return io.ErrUnexpectedEOF
	}
	return nil
}

func WriteJSONError(w http.ResponseWriter, status int, code, message, requestID string) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(map[string]any{
		"error": map[string]any{
			"code":    code,
			"message": message,
		},
		"request_id": requestID,
	})
}
```
