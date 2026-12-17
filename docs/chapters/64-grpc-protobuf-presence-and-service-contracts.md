# gRPC, Protobuf Presence and Service Contracts (`cadelora.v1`)

Cadelora's gRPC server (`127.0.0.1:18090`, `internal/transport/grpc`) is a first-class transport over the exact same `internal/application` commands as REST HTTP (`:8090`). Both transports share identical idempotency hashing, authorization checks, `RunBudget` enforcement, and microsecond-precision timestamps.

## 1. Transport Configuration, Message Ceilings and Health Checks

1. **Package & Module:** `syntax = "proto3"; package cadelora.v1;` with `option go_package = "github.com/cadelora/cadelora/gen/go/cadelora/v1;cadelorav1";`.
2. **Message Bounds:** Server enforces `grpc.MaxRecvMsgSize(6 * 1024 * 1024)` (`6 MiB`) and disables default compression on control RPCs to prevent zip-bomb amplification. Large artifacts (`<= 10 MiB`) stream via bounded `256 KiB` chunks in `ArtifactService`.
3. **Production Reflection Disabled:** `reflection.Register` is gated off by default in production (`CADELORA_GRPC_REFLECTION=false`).
4. **ALB Readiness (`OperationsService.Ready`):** Exposes both `grpc.health.v1.Health` and `cadelora.v1.OperationsService/Ready`, verifying PostgreSQL `cadelora_api` pool ping, Redis `PING`, and non-draining server state before returning `SERVING`.

## 2. Core Protobuf Schema (`api/proto/cadelora/v1/common.proto` & `jobs.proto`)

Note that `proto3` scalar defaults conflate omitted fields with explicit zero (`0`). Every optional override (`not_before`, `deadline_at`, `maximum_attempts`, `observed_policy_version`) MUST use `optional` explicit field presence so retries preserve exact command identity.

```protobuf
syntax = "proto3";

package cadelora.v1;

option go_package = "github.com/cadelora/cadelora/gen/go/cadelora/v1;cadelorav1";

import "google/protobuf/timestamp.proto";

message RequestContext {
  uint32 schema_version = 1;
  string idempotency_key = 2;
  string request_id = 3;
  uint32 protocol_minor = 4;
}

message TenantScope {
  string tenant_id = 1;
  optional int64 observed_policy_version = 2;
}

message InputEnvelope {
  string media_type = 1;
  string schema_id = 2;
  uint32 schema_version = 3;
  bytes content = 4;
  optional bytes declared_content_sha256 = 5;
}

message OutputEnvelope {
  string media_type = 1;
  string schema_id = 2;
  uint32 schema_version = 3;
  bytes content = 4;
  optional bytes declared_content_sha256 = 5;
}

message JobOptions {
  optional google.protobuf.Timestamp not_before = 1;
  optional google.protobuf.Timestamp deadline_at = 2;
  optional uint32 maximum_attempts = 3;
  optional uint32 attempt_timeout_seconds = 4;
  optional string retry_policy_version = 5;
}

message ArtifactReference {
  string artifact_id = 1;
  bytes content_sha256 = 2;
  int64 byte_count = 3;
  string schema_id = 4;
  optional uint32 schema_version = 5;
  string media_type = 6;
}

message CommandReceipt {
  string receipt_id = 1;
  string resource_kind = 2;
  string resource_id = 3;
  google.protobuf.Timestamp accepted_at = 4;
  optional int64 accepted_version = 5;
}

message PageRequest {
  uint32 page_size = 1;
  bytes cursor = 2;
}

message PageInfo {
  bytes next_cursor = 1;
  optional int64 total = 2;
}

message ServerMetadata {
  string request_id = 1;
  uint32 response_schema_version = 2;
  google.protobuf.Timestamp observed_at = 3;
  string control_epoch = 4;
}

enum JobState {
  JOB_STATE_UNSPECIFIED = 0;
  JOB_STATE_SCHEDULED = 1;
  JOB_STATE_QUEUED = 2;
  JOB_STATE_RUNNING = 3;
  JOB_STATE_RETRY_WAIT = 4;
  JOB_STATE_CANCEL_REQUESTED = 5;
  JOB_STATE_SUCCEEDED = 6;
  JOB_STATE_DEAD_LETTERED = 7;
  JOB_STATE_CANCELLED = 8;
}

enum EffectStatus {
  EFFECT_STATUS_UNSPECIFIED = 0;
  EFFECT_STATUS_NONE = 1;
  EFFECT_STATUS_STARTED = 2;
  EFFECT_STATUS_CONFIRMED = 3;
  EFFECT_STATUS_UNKNOWN = 4;
}
```

## 3. Authentication Metadata and Domain-to-gRPC Status Mapping

1. **Client API Keys:** `authorization: Bearer tbk_live_...` in gRPC incoming metadata.
2. **Worker Sessions:** `authorization: Bearer tbw_sess_...` bound to `cadelora.worker_instances` (`control_epoch` verified on every RPC). Workers are forbidden from calling `JobService.AdmitJob` or `AdministrationService` using a worker token.
3. **Human Operator Delegation (`cadelora.rpc_operator_grants`):** Browser users acquire a 2-minute single-command grant via `POST /api/v1/session/rpc-grants` and attach `authorization: Bearer tbog_...`. Mutation grants are consumed atomically inside the accepted PostgreSQL command transaction.

| Domain Error | gRPC Status Code | `google.rpc.ErrorInfo.reason` | Retryable? |
|---|---|---|---|
| Invalid payload, unknown enum `0`, non-microsecond timestamp | `INVALID_ARGUMENT` | `INVALID_ARGUMENT` | No |
| Missing/expired/revoked API key, worker token, or RPC grant | `UNAUTHENTICATED` | `UNAUTHENTICATED` | Refresh credential |
| Missing RBAC permission or read-only break-glass write attempt | `PERMISSION_DENIED` | `FORBIDDEN` / `BREAKGLASS_READ_ONLY` | No |
| Scoped resource absent or belongs to another org | `NOT_FOUND` | `NOT_FOUND` | No |
| `RunBudget` hard cap (`402`) or org concurrency limit | `RESOURCE_EXHAUSTED` | `QUOTA_HARD_CAP_REACHED` | After plan upgrade / slot release |
| Idempotency payload mismatch or active `business_key` conflict | `ALREADY_EXISTS` | `IDEMPOTENCY_KEY_CONFLICT` / `BUSINESS_KEY_ACTIVE` | No |
| Stale `fencing_token`, `version`, or `control_epoch` mismatch | `ABORTED` | `STALE_FENCING_TOKEN` / `STALE_VERSION` | Re-read state |
| Tenant `held`, incompatible handler version, or `effect_status=unknown` | `FAILED_PRECONDITION` | `TENANT_HELD` / `EFFECT_OUTCOME_UNKNOWN` | Operator resolution |
| PG pool outage or MinIO transient failure | `UNAVAILABLE` | `DEPENDENCY_UNAVAILABLE` | Yes (with backoff) |

## 4. gRPC Deadline Isolation vs. Durable Job Deadline

Transport context deadlines (`ctx.Deadline()`) govern only the single RPC hop:
- Ordinary reads/mutations default to **`5s`** client deadline.
- `WorkerService.ClaimWork` long-poll uses **`25s`** transport budget (`max wait = 20s`).
- `WatchService` streams and `ArtifactService` transfers use **`60s`** bounded windows.

**Critical Invariant:** A client cancelling a `JobService.AdmitJob` RPC or hitting `DEADLINE_EXCEEDED` does **NOT** roll back an already-committed PostgreSQL admission, and cancelling `WatchJob` does **NOT** invoke `CancelJob`. SDKs surface `acceptance_unknown` and recover safely by re-issuing `AdmitJob` with the **identical** `idempotency_key` and `business_key`.

## 5. Go gRPC Error Mapper Implementation

```go
package grpcapi

import (
	"errors"

	"google.golang.org/genproto/googleapis/rpc/errdetails"
	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/status"
)

var (
	ErrQuotaHardCap  = errors.New("QUOTA_HARD_CAP_REACHED")
	ErrStaleFence    = errors.New("STALE_FENCING_TOKEN")
	ErrTenantHeld    = errors.New("TENANT_HELD")
	ErrBreakglassRO  = errors.New("BREAKGLASS_READ_ONLY")
)

func MapDomainError(err error, requestID string) error {
	var code codes.Code
	var reason string

	switch {
	case errors.Is(err, ErrQuotaHardCap):
		code = codes.ResourceExhausted
		reason = "QUOTA_HARD_CAP_REACHED"
	case errors.Is(err, ErrStaleFence):
		code = codes.Aborted
		reason = "STALE_FENCING_TOKEN"
	case errors.Is(err, ErrTenantHeld):
		code = codes.FailedPrecondition
		reason = "TENANT_HELD"
	case errors.Is(err, ErrBreakglassRO):
		code = codes.PermissionDenied
		reason = "BREAKGLASS_READ_ONLY"
	default:
		code = codes.Internal
		reason = "INTERNAL_ERROR"
	}

	st := status.New(code, reason)
	detailed, detErr := st.WithDetails(&errdetails.ErrorInfo{
		Reason:   reason,
		Domain:   "cadelora.v1",
		Metadata: map[string]string{"request_id": requestID},
	})
	if detErr != nil {
		return st.Err()
	}
	return detailed.Err()
}
```

## 6. Proto3 Presence & Timestamp Microsecond Validation in Go

```go
package grpcapi

import (
	"errors"
	"time"

	"google.golang.org/protobuf/types/known/timestamppb"
)

var ErrSubMicrosecondPrecision = errors.New("TIMESTAMP_NANOS_MUST_DIVIDE_BY_1000")

// ValidatePgTimestamp converts google.protobuf.Timestamp to UTC time.Time
// and rejects sub-microsecond nanoseconds so HTTP/gRPC command hashes match PG TIMESTAMPTZ.
func ValidatePgTimestamp(ts *timestamppb.Timestamp) (*time.Time, error) {
	if ts == nil {
		return nil, nil
	}
	if err := ts.CheckValid(); err != nil {
		return nil, err
	}
	if ts.Nanos%1000 != 0 {
		return nil, ErrSubMicrosecondPrecision
	}
	t := ts.AsTime().UTC()
	return &t, nil
}
```
