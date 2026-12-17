# Recurrence, Batch Fan-Out and Artifact Verification Algorithms

This chapter specifies the deterministic calendar cron evaluator, bounded batch cancellation sweep, and streaming MinIO artifact verification pipeline executed across `cadelora-scheduler` and `cadelora-api`.

## 1. DST-Safe Calendar Recurrence Evaluation and Cron Stepper

Calendar schedules evaluate 5-field cron expressions (`minute hour dom month dow`) in the schedule's pinned `iana_timezone` and store canonical UTC timestamps in `cadelora.schedule_occurrences`.

```go
package scheduling

import (
	"fmt"
	"strconv"
	"strings"
	"time"
)

type DSTRepeatPolicy string

const (
	DSTFirstOnly DSTRepeatPolicy = "first_only"
	DSTBoth      DSTRepeatPolicy = "both"
)

// EvaluateOccurrenceKey generates a globally deterministic UTC key so
// fall-back repeated local times (e.g. 01:30 EDT vs 01:30 EST) never collide
// unless explicitly configured as first_only.
func EvaluateOccurrenceKey(scheduleID string, versionNum int, slotUTC time.Time) string {
	return fmt.Sprintf("sched:%s:v%d:utc%d", scheduleID, versionNum, slotUTC.UTC().Unix())
}

// IsSpringForwardGap returns true when local time skips over wall-clock hour
// during a DST transition (e.g., 02:30 America/New_York on spring-forward Sunday).
func IsSpringForwardGap(loc *time.Location, year int, month time.Month, day, hour, minute int) (time.Time, bool) {
	t := time.Date(year, month, day, hour, minute, 0, 0, loc)
	if t.Hour() != hour || t.Minute() != minute {
		return time.Time{}, true
	}
	return t.UTC(), false
}

type CronMatcher struct {
	Minutes [60]bool
	Hours   [24]bool
}

func ParseSimpleDailyCron(expr string) (CronMatcher, error) {
	parts := strings.Fields(strings.TrimSpace(expr))
	if len(parts) != 5 {
		return CronMatcher{}, fmt.Errorf("expected 5 cron fields, got %d", len(parts))
	}
	var m CronMatcher
	if parts[0] == "*" {
		for i := range m.Minutes {
			m.Minutes[i] = true
		}
	} else {
		val, err := strconv.Atoi(parts[0])
		if err != nil || val < 0 || val > 59 {
			return CronMatcher{}, fmt.Errorf("invalid minute %q", parts[0])
		}
		m.Minutes[val] = true
	}
	if parts[1] == "*" {
		for i := range m.Hours {
			m.Hours[i] = true
		}
	} else {
		val, err := strconv.Atoi(parts[1])
		if err != nil || val < 0 || val > 23 {
			return CronMatcher{}, fmt.Errorf("invalid hour %q", parts[1])
		}
		m.Hours[val] = true
	}
	return m, nil
}
```

### Bounded Misfire Expansion Loop

1. `cadelora-scheduler` selects due active schedules (`LIMIT 100 FOR UPDATE SKIP LOCKED`).
2. Computes up to `max_catchup_count + 1` overdue UTC instants from `last_evaluated_at` up to `now()`.
3. Under `skip`, records missed slots with `status = 'skipped_misfire'` in `cadelora.schedule_occurrences` and advances `next_run_at`.
4. Under `catchup_bounded`, admits up to `max_catchup_count` (`<= 50`) jobs atomically, checking `RunBudget` first (`blocked_quota` if over hard cap).

```sql
-- Atomic occurrence claim + job admission inside scheduler tick
INSERT INTO cadelora.schedule_occurrences (
  occurrence_id, org_id, schedule_id, version_num, occurrence_key, scheduled_for_utc, status, job_id
) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
ON CONFLICT (schedule_id, occurrence_key) DO NOTHING
RETURNING occurrence_id;
```

## 2. Atomic Batch Seal and Resumable Cancellation Sweep

1. **Admission (`AdmitBatch`):** Validates `1 <= len(members) <= 10000`, inserts `cadelora.batches (state = 'running', total_count = N, queued_count = N)` and `cadelora.jobs` + `cadelora.batch_members` in index order.
2. **Incremental Counter Update:** Whenever any member job enters `succeeded`, `dead_lettered`, or `cancelled`, the same transaction locks `cadelora.batches` (rank 5, strictly before `cadelora.jobs` rank 6!) and updates `queued_count`, `running_count`, `succeeded_count`, `failed_count`, `cancelled_count`, and `unknown_effect_count`. When `queued_count + running_count == 0`, `cadelora.batches.state` transitions automatically to `completed` (if `failed_count == 0 && cancelled_count == 0`), `cancelled`, or `completed_with_failures`.
3. **Resumable Batch Cancellation (`CancelBatch`):**
   - HTTP/gRPC `CancelBatch` marks `cadelora.batches.cancel_requested = true, state = 'cancelling'` immediately (instant `<20ms` response).
   - `cadelora-scheduler` processes `cadelora.batch_members` in `250`-row chunks (`WHERE batch_id = $1 AND member_index >= cancel_cursor_index ORDER BY member_index LIMIT 250`):
     - `queued` / `scheduled` / `retry_wait` jobs transition immediately to `cancelled` (`cancelled_free`, `0` worker-seconds).
     - `running` jobs transition to `cancel_requested` so active workers observe `should_cancel = true` on their next `Heartbeat`.
   - Advances `cancel_cursor_index` atomically until all `total_count` members are processed.

```sql
-- Bounded 250-row resumable batch cancellation pass
SELECT bm.member_index, j.job_id, j.state, j.version
FROM cadelora.batch_members bm
JOIN cadelora.jobs j ON j.job_id = bm.job_id
WHERE bm.batch_id = $1
  AND bm.member_index >= $2
ORDER BY bm.member_index ASC
LIMIT 250
FOR UPDATE OF j;
```

## 3. Bounded MinIO Artifact Upload and Streaming Verification

```go
package artifacts

import (
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"io"
)

const MaxArtifactBytes = 10 * 1024 * 1024 // 10 MiB baseline ceiling
const StreamChunkBytes = 256 * 1024       // 256 KiB per gRPC UploadContent/DownloadContent frame

var ErrChecksumMismatch = errors.New("ARTIFACT_SHA256_MISMATCH")
var ErrSizeLimitExceeded = errors.New("ARTIFACT_SIZE_EXCEEDED")

// CopyAndVerifyStream copies src into dst while enforcing MaxArtifactBytes
// and verifying the full SHA-256 digest against declaredHex.
func CopyAndVerifyStream(dst io.Writer, src io.Reader, declaredHex string) (int64, string, error) {
	limited := io.LimitReader(src, MaxArtifactBytes+1)
	h := sha256.New()
	n, err := io.Copy(io.MultiWriter(dst, h), limited)
	if err != nil {
		return 0, "", err
	}
	if n > MaxArtifactBytes {
		return 0, "", ErrSizeLimitExceeded
	}
	actualHex := hex.EncodeToString(h.Sum(nil))
	if actualHex != declaredHex {
		return 0, "", ErrChecksumMismatch
	}
	return n, actualHex, nil
}
```

### Artifact Integrity Lifecycle

1. Client or worker requests `CreateUploadIntent(declared_sha256, byte_count, media_type)` -> inserts `cadelora.artifacts (state = 'staging')`.
2. `UploadContent` streams `<= 256 KiB` chunks through `cadelora-api` directly to MinIO staging key `staging/{org_id}/{artifact_id}` via `CopyAndVerifyStream`.
3. Only after full stream completion, byte count parity, and SHA-256 verification does `cadelora-api` promote the object to `artifacts/{org_id}/{artifact_id}` and update `cadelora.artifacts SET state = 'ready', verified_sha256 = $sha`. Partial/aborted streams remain `staging` and are swept after 15 minutes.
4. `DownloadContent` re-checks current org/tenant RBAC, streams in `<= 256 KiB` frames, and verifies `verified_sha256` before emitting completion metadata.
