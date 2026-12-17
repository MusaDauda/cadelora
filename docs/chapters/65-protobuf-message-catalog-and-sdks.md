# Canonical Command Hashing, Go/Python/TS SDKs and Watch Resumption

Cadelora ships official typed SDKs in **Go** (`pkg/client/`), **Python 3.12+** (`sdk/python/`), and **TypeScript/Node 22+** (`sdk/typescript/`). All three SDKs share identical canonical command hashing, transport retry safety (`acceptance_unknown`), 64-bit integer precision, and resumable `WatchJob` / `WatchBatch` streaming.

## 1. Canonical Command Hashing Rules (HTTP & gRPC Parity)

Why not use `proto.MarshalOptions{Deterministic: true}` as the canonical command hash? Because protobuf binary encoding omits unset `proto3` defaults differently across versions and cannot match JSON HTTP requests byte-for-byte. Instead, both HTTP (`:8090`) and gRPC (`:18090`) validate into a single `CanonicalAdmitCommand` struct, normalize explicitly, and serialize a fixed domain byte frame into `SHA-256`:

```go
package domain

import (
	"crypto/sha256"
	"encoding/binary"
)

type CanonicalAdmitInput struct {
	TenantID          string
	QueueID           string
	HandlerID         string
	HandlerVersion    int64
	BusinessKey       string
	MediaType         string
	SchemaID          string
	SchemaVersion     uint32
	PayloadBytes      []byte
	HasNotBefore      bool
	NotBeforeMicros   int64
	HasDeadlineAt     bool
	DeadlineAtMicros  int64
	HasMaxAttempts    bool
	MaxAttempts       uint32
	HasTimeoutSeconds bool
	TimeoutSeconds    uint32
}

func HashCanonicalAdmit(in CanonicalAdmitInput) [32]byte {
	h := sha256.New()
	writeLenStr := func(s string) {
		var b [4]byte
		binary.BigEndian.PutUint32(b[:], uint32(len(s)))
		h.Write(b[:])
		h.Write([]byte(s))
	}
	writeI64 := func(v int64) {
		var b [8]byte
		binary.BigEndian.PutUint64(b[:], uint64(v))
		h.Write(b[:])
	}
	writeOptU32 := func(present bool, v uint32) {
		if !present {
			h.Write([]byte{0})
			return
		}
		var b [5]byte
		b[0] = 1
		binary.BigEndian.PutUint32(b[1:], v)
		h.Write(b[:])
	}

	writeLenStr("taskbrae.admit.v1")
	writeLenStr(in.TenantID)
	writeLenStr(in.QueueID)
	writeLenStr(in.HandlerID)
	writeI64(in.HandlerVersion)
	writeLenStr(in.BusinessKey)
	writeLenStr(in.MediaType)
	writeLenStr(in.SchemaID)
	writeOptU32(true, in.SchemaVersion)
	var plen [4]byte
	binary.BigEndian.PutUint32(plen[:], uint32(len(in.PayloadBytes)))
	h.Write(plen[:])
	h.Write(in.PayloadBytes)
	if in.HasNotBefore {
		h.Write([]byte{1})
		writeI64(in.NotBeforeMicros)
	} else {
		h.Write([]byte{0})
	}
	if in.HasDeadlineAt {
		h.Write([]byte{1})
		writeI64(in.DeadlineAtMicros)
	} else {
		h.Write([]byte{0})
	}
	writeOptU32(in.HasMaxAttempts, in.MaxAttempts)
	writeOptU32(in.HasTimeoutSeconds, in.TimeoutSeconds)

	var out [32]byte
	copy(out[:], h.Sum(nil))
	return out
}
```

## 2. Go Native Retry-Safe Client (`pkg/client/client.go`)

```go
package client

import (
	"context"
	"errors"
	"time"

	"google.golang.org/grpc"
	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/metadata"
	"google.golang.org/grpc/status"
)

type CredentialProvider func(ctx context.Context) (string, error)

type Client struct {
	conn         *grpc.ClientConn
	credProvider CredentialProvider
	maxRetries   int
}

func NewClient(conn *grpc.ClientConn, cp CredentialProvider) *Client {
	return &Client{conn: conn, credProvider: cp, maxRetries: 3}
}

func (c *Client) WithAuthMetadata(ctx context.Context) (context.Context, error) {
	token, err := c.credProvider(ctx)
	if err != nil {
		return nil, err
	}
	return metadata.AppendToOutgoingContext(ctx, "authorization", "Bearer "+token), nil
}

// RetryIdempotent preserves the caller's original Idempotency-Key across transient
// UNAVAILABLE or DEADLINE_EXCEEDED responses without inventing a fresh command identity.
func (c *Client) RetryIdempotent(ctx context.Context, fn func(context.Context) error) error {
	var lastErr error
	backoff := 100 * time.Millisecond
	for attempt := 0; attempt <= c.maxRetries; attempt++ {
		callCtx, cancel := context.WithTimeout(ctx, 5*time.Second)
		err := fn(callCtx)
		cancel()
		if err == nil {
			return nil
		}
		lastErr = err
		st, ok := status.FromError(err)
		if !ok || (st.Code() != codes.Unavailable && st.Code() != codes.DeadlineExceeded) {
			return err
		}
		if errors.Is(ctx.Err(), context.Canceled) {
			return ctx.Err()
		}
		time.Sleep(backoff)
		backoff *= 2
	}
	return lastErr
}
```

## 3. Python 3.12+ SDK (`sdk/python/src/taskbrae_client/`)

The Python client wraps both HTTP and gRPC transport, preserves exact `bytes` payloads, decodes `google.rpc.ErrorInfo`, and **never** generates a new `idempotency_key` on retry:

```python
from __future__ import annotations

from dataclasses import dataclass
import hashlib
import time
from typing import Callable, Optional, TypeVar

T = TypeVar("T")


@dataclass(frozen=True)
class AdmitJobOptions:
    not_before_unix_us: Optional[int] = None
    deadline_at_unix_us: Optional[int] = None
    maximum_attempts: Optional[int] = None
    attempt_timeout_seconds: Optional[int] = None
    retry_policy_version: Optional[str] = None


class CadeloraTransportError(Exception):
    def __init__(self, code: str, reason: str, acceptance_unknown: bool, request_id: str) -> None:
        super().__init__(f"{code}: {reason} (request_id={request_id})")
        self.code = code
        self.reason = reason
        self.acceptance_unknown = acceptance_unknown
        self.request_id = request_id


def compute_sha256_bytes(payload: bytes) -> bytes:
    if not isinstance(payload, (bytes, bytearray)):
        raise TypeError("payload must be exact bytes")
    return hashlib.sha256(bytes(payload)).digest()


def is_safe_same_key_retry(err: CadeloraTransportError) -> bool:
    return err.acceptance_unknown or err.code in {"UNAVAILABLE", "DEADLINE_EXCEEDED"}


def execute_with_same_key_retry(fn: Callable[[], T], max_attempts: int = 3) -> T:
    delay_s = 0.1
    for attempt in range(max_attempts):
        try:
            return fn()
        except CadeloraTransportError as exc:
            if not is_safe_same_key_retry(exc) or attempt == max_attempts - 1:
                raise
            time.sleep(delay_s)
            delay_s *= 2
    raise RuntimeError("unreachable")
```

## 4. TypeScript SDK (`sdk/typescript/src/`) — `int64` Safety & `ErrorInfo` Decode

In TypeScript/JavaScript, numbers larger than `Number.MAX_SAFE_INTEGER` (`9007199254740991`) lose precision if coerced into IEEE-754 `number`. The TypeScript SDK represents `fencing_token`, `event_seq`, and `version` strictly as `bigint` (serialized as decimal strings in JSON and `int64` in Protobuf):

```ts
export interface CadeloraDomainError {
  grpcCode: number;
  httpStatus: number;
  reason: string;
  acceptanceUnknown: boolean;
  requestId: string;
  retryable: boolean;
}

export function parseInt64Decimal(raw: string | bigint): bigint {
  if (typeof raw === "bigint") {
    return raw;
  }
  if (!/^-?\d+$/.test(raw)) {
    throw new Error(`Invalid int64 decimal string: ${raw}`);
  }
  return BigInt(raw);
}

export function formatInt64Decimal(val: bigint): string {
  return val.toString(10);
}

export function classifyTransportOutcome(grpcStatusCode: number, reason: string, requestId: string): CadeloraDomainError {
  const acceptanceUnknown = grpcStatusCode === 4 || grpcStatusCode === 14;
  let httpStatus = 503;
  if (grpcStatusCode === 8) httpStatus = 402;
  else if (grpcStatusCode === 10) httpStatus = 409;
  else if (grpcStatusCode === 7) httpStatus = 403;
  else if (grpcStatusCode === 16) httpStatus = 401;
  return {
    grpcCode: grpcStatusCode,
    httpStatus,
    reason,
    acceptanceUnknown,
    requestId,
    retryable: acceptanceUnknown,
  };
}
```

## 5. Resumable `WatchJob` and `WatchBatch` Backpressure Protocol

1. Clients invoke `WatchJob(job_id, after_event_seq)` (gRPC server stream) or `GET /api/v1/tenants/{tid}/jobs/{jid}/events?after_seq=N` (`Accept: text/event-stream`).
2. Server enforces a `60s` bounded stream window (`<= 2m` max if backed by an operator RPC grant) and buffers at most `256` pending events per slow subscriber; exceeding `256` closes the stream cleanly with `RESOURCE_EXHAUSTED / WATCH_BACKPRESSURE_EXCEEDED`, instructing the client to reconnect with `after_event_seq = last_seen_seq`.
3. Every `60s` stream rotation or disconnect requires re-checking current RBAC/org revocation on reconnect so a removed user cannot hold an indefinite stale watch stream.
4. Terminal job states (`succeeded`, `dead_lettered`, `cancelled`) emit a final `TerminalSnapshot` frame and close cleanly.

## 6. Cross-Language Compatibility Test Vectors (`fixtures/vectors/grpc_presence_int64.json`)

```json
{
  "vectors": [
    {
      "name": "explicit_zero_attempt_timeout_rejected",
      "attempt_timeout_seconds_present": true,
      "attempt_timeout_seconds": 0,
      "expected_grpc_code": "INVALID_ARGUMENT"
    },
    {
      "name": "omitted_options_uses_handler_default",
      "attempt_timeout_seconds_present": false,
      "expected_grpc_code": "OK"
    },
    {
      "name": "int64_above_max_safe_integer",
      "fencing_token_decimal": "9007199254740999",
      "must_preserve_exact_decimal": true
    },
    {
      "name": "unknown_job_state_enum_rejected_not_mapped_to_succeeded",
      "job_state_enum": 99,
      "expected_sdk_behavior": "UNSUPPORTED_ENUM_STATE"
    }
  ]
}
```
