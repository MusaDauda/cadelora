# Required Acceptance Gate Matrices (`D04-G01` through `D04-G15`)

Cadelora defines **15 blocking acceptance gates** (`D04-G01` through `D04-G15`) partitioned cleanly into **`12` `local_standalone` gates** (verifiable offline using Docker Compose with PostgreSQL 18 `:55004`, Redis 7 `:4379`, NATS `:4422`, MinIO `:4900`, `stripe-mock` `:4111`, `Mailpit` `:4025`, and `effect-sink` `:19094`) and **`3` `env_gated` gates** (requiring EKS/AWS RDS Multi-AZ, populated WAL PITR backup targets, or external Temporal CLI / live Stripe sandbox).

During blueprint authoring, every gate remains **`status: "not_run"`** with **`evidence: []`**. No gate may be marked `passed` until the corresponding application suite executes and stores synthetic verification records under `evidence/day-04/`.

## 1. Summary Matrix (`local_standalone` & `env_gated`)

| Gate ID | Category | Title | Owning Chapters | Future Evidence Path |
|---|---|---|---|---|
| `D04-G01` | `local_standalone` | Standalone Bootstrap & Zero Cross-Day Dependencies | `20, 21, 70, 73` | `evidence/day-04/d04-g01/result.json` |
| `D04-G02` | `local_standalone` | Forward Migration & Checksum Refusal | `30, 33, 82` | `evidence/day-04/d04-g02/result.json` |
| `D04-G03` | `local_standalone` | Five-Role PostgreSQL Isolation & `FORCE ROW LEVEL SECURITY` | `30, 33, 35` | `evidence/day-04/d04-g03/result.json` |
| `D04-G04` | `local_standalone` | Browser Passkeys, Last-Admin Lock & Worker Ed25519 Possession | `31, 34, 61, 66` | `evidence/day-04/d04-g04/result.json` |
| `D04-G05` | `local_standalone` | Narrowed Worker Grants, Tenant Hold & Queue Pause | `11, 31, 40, 66` | `evidence/day-04/d04-g05/result.json` |
| `D04-G06` | `local_standalone` | Idempotent Admission, Claim Recovery & Capacity Conservation | `10, 30, 40` | `evidence/day-04/d04-g06/result.json` |
| `D04-G07` | `local_standalone` | Monotonic Lease Fencing, Reaper & Synthetic Effect Sink (`:19094`) | `10, 41, 45, 75` | `evidence/day-04/d04-g07/result.json` |
| `D04-G08` | `local_standalone` | Cancellation Race Arbitration & Weighted DRR Fairness | `10, 11, 40, 41` | `evidence/day-04/d04-g08/result.json` |
| `D04-G09` | `local_standalone` | `RunBudget` `402` Hard Cap, Zero-Charge & 70/85/95% Alerts | `00, 42, 45, 74` | `evidence/day-04/d04-g09/result.json` |
| `D04-G10` | `local_standalone` | Stripe Checkout/Tax/Portal, Monotonic Webhooks & 7-Day Dunning | `10, 35, 44, 62` | `evidence/day-04/d04-g10/result.json` |
| `D04-G11` | `local_standalone` | Go-Live Ops: Email Outbox, 15m Break-Glass, `/status` & GDPR Erasure | `36, 45, 50, 62` | `evidence/day-04/d04-g11/result.json` |
| `D04-G12` | `local_standalone` | DST Schedules, 10k Batches, MinIO Artifacts & HTTP/gRPC/SDK Parity | `11, 32, 43, 64, 65, 67, 68` | `evidence/day-04/d04-g12/result.json` |
| `D04-G13` | `env_gated` | EKS `restricted` PSS, `NetworkPolicy`, ALB gRPC Readiness & `90s` Drain | `68, 81, 83` | `evidence/day-04/d04-g13/result.json` |
| `D04-G14` | `env_gated` | Populated WAL PITR Restore, `control_epoch` Quarantine & Reconciliation | `82, 84, 86` | `evidence/day-04/d04-g14/result.json` |
| `D04-G15` | `env_gated` | Temporal Functional Comparison & Console Playwright WCAG/8-State E2E | `50, 51, 80` | `evidence/day-04/d04-g15/result.json` |

## 2. Detailed Gate Pass Criteria & Forbidden Outcomes

### `D04-G01` through `D04-G04` (Infrastructure, Migrations, Isolation & Identity)
- **`D04-G01` Pass Condition:** `docker compose -f infra/compose.yaml up -d --wait` plus API (`8090`/`18090`), Scheduler, Worker, Console (`5174`), and `effect-sink` (`19094`) pass health checks with `requires_days: []`. **Forbidden:** Starting sibling Day services or stubbing Postgres/Redis.
- **`D04-G02` Pass Condition:** `cadelora-admin migrate up` installs `0001..0008` once; modifying any applied SQL file aborts boot with `MIGRATION_CHECKSUM_MISMATCH`. **Forbidden:** Silently ignoring altered migrations.
- **`D04-G03` Pass Condition:** `cadelora_api`, `cadelora_scheduler`, `cadelora_billing`, `cadelora_audit_ro` have `NOBYPASSRLS`, fail DDL, and return `0` rows without `SET LOCAL app.current_org_id`; workers hold zero PG DSNs. **Forbidden:** Connecting runtime services as `postgres` superuser.
- **`D04-G04` Pass Condition:** Concurrent last-owner demotions serialize via `FOR UPDATE` (`409 LAST_ADMIN_REQUIRED`); restarted worker allocates new `instance_id` via Ed25519 signature and cannot claim old leases. **Forbidden:** Inheriting prior worker sessions on restart.

### `D04-G05` through `D04-G08` (Grants, Idempotency, Fencing & Fairness)
- **`D04-G05` Pass Condition:** Empty `cadelora.worker_grants` yields `0` claims; revoked grant stops claims immediately; paused queue admits without dispatching; held tenant returns `409 TENANT_HELD`. **Forbidden:** Treating empty grants as wildcard access.
- **`D04-G06` Pass Condition:** Duplicate `Idempotency-Key` with same payload returns original receipt; altered payload returns `409 IDEMPOTENCY_KEY_CONFLICT`; `claim_request_id` retry recovers original assignment with zero slot leak. **Forbidden:** Allocating a second attempt on network retry.
- **`D04-G07` Pass Condition:** Stale attempt `F` rejected by `effect-sink` (`409 STALE_FENCING_TOKEN`) and `CompleteAttempt` (`ABORTED`); dropped reply under `non_idempotent_block_unknown` enters `dead_lettered` (`effect_status = 'unknown'`). **Forbidden:** Blindly replaying uncertain non-idempotent side effects.
- **`D04-G08` Pass Condition:** `CancelJob` racing completion resolves deterministically without batch counter drift; Tenant B receives dispatch within 2 claim cycles despite 50,000 Tenant A jobs. **Forbidden:** Unbounded FIFO starvation under `SKIP LOCKED`.

### `D04-G09` through `D04-G12` (`RunBudget` `P0-C3`, Stripe Billing, Go-Live Ops & Protocols)
- **`D04-G09` Pass Condition:** Free workspace hitting `150,000` worker-seconds receives `402 QUOTA_HARD_CAP_REACHED` while `CancelJob`, portal, and exports stay `200 OK`; system errors log `billable_units = 0` (`system_error_free`); 70/85/95% + 3x spike alerts land in `Mailpit`. **Forbidden:** Charging customers for worker crashes or paywalling exports/cancellations.
- **`D04-G10` Pass Condition:** Checkout uses server-mapped `price_id`, `automatic_tax`, `tax_id_collection`, and `txcd_10103001`; `success_url` alone never upgrades `plan_tier`; stale webhook logs `IGNORED_STALE`; 7-day grace runs Day 1/3/5/7 dunning -> `RESTRICTED_DOWNGRADED`. **Forbidden:** Accepting client `price_id` or regressing state on out-of-order webhooks.
- **`D04-G11` Pass Condition:** Outbox -> NATS -> Mailpit delivers verification/dunning with zero OTP in HTTP bodies; `GET /status` reports live health; 15m break-glass (`reason >= 12`) enforces `403` on writes and dual-logs to `/settings/audit`; GDPR cascade purges Redis/MinIO/PG and keeps 7yr anonymized tax ref. **Forbidden:** Silent support impersonation or leaving orphan S3 objects after erasure.
- **`D04-G12` Pass Condition:** Spring-forward DST gaps skipped (`skipped_dst_gap`); 10,000-member batch cancels cleanly in 250-row sweeps; `10 MiB` MinIO artifacts verify SHA-256; HTTP & gRPC yield identical `canonical_cmd_sha256`; TypeScript preserves `int64 > Number.MAX_SAFE_INTEGER`. **Forbidden:** Rounding 64-bit fences to IEEE-754 float.

### `D04-G13` through `D04-G15` (Environment-Gated Cloud, PITR & E2E)
- **`D04-G13` Pass Condition:** EKS pods pass PSS `restricted`, `NetworkPolicy` blocks worker egress to RDS/Redis, `BeforeConnect` refreshes RDS IAM tokens, and `OperationsService.Ready` flips `NOT_SERVING` for 90s ALB drain.
- **`D04-G14` Pass Condition:** Populated PG 18 WAL restore + `control_epoch` rotation invalidates old worker tokens, quarantines in-flight unknown effects, and reconciles S3 + live Stripe subscriptions.
- **`D04-G15` Pass Condition:** Independent Temporal comparison produces COGS + feature matrix without wrapping Temporal; Playwright verifies all 8 UI states, WCAG focus traps, and zero `localStorage` tokens.

## 3. Gate Evidence Record Schema

Every executed gate writes a structured JSON artifact conforming to `Implementation/templates/evidence-record.json` referencing synthetic run timestamps, commit SHAs, and sanitized test logs (zero credentials or PII):

```json
{
  "check_id": "D04-G09",
  "category": "local_standalone",
  "status": "not_run",
  "recorded_at": null,
  "reviewer": null,
  "source_commit": null,
  "evidence": [],
  "notes": "Blueprint authoring stage only; RunBudget 402 and Mailpit threshold assertions remain unexecuted."
}
```

## 4. Production Gate Runner & Evidence Validator (`cmd/cadelora-admin/gate_runner.go`)
The Go verification runner below executes each local standalone (`D04-G01..D04-G12`) and environment-gated (`D04-G13..D04-G15`) check when the application repository is built, writing schema-validated evidence records under `evidence/day-04/` and enforcing zero credential leakage in evidence files:
```go
package main

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"time"
)

type GateEvidenceItem struct {
	Type        string `json:"type"` // "test_output" | "sql_assertion" | "http_trace" | "playwright_report"
	Path        string `json:"path"`
	SHA256      string `json:"sha256"`
	Description string `json:"description"`
}

type GateExecutionRecord struct {
	CheckID      string             `json:"check_id"`
	Category     string             `json:"category"` // "local_standalone" | "env_gated"
	Status       string             `json:"status"`   // "not_run" | "passed" | "failed"
	RecordedAt   *string            `json:"recorded_at"`
	Reviewer     *string            `json:"reviewer"`
	SourceCommit *string            `json:"source_commit"`
	Evidence     []GateEvidenceItem `json:"evidence"`
	Notes        string             `json:"notes"`
}

type GateVerificationSpec struct {
	ID                   string
	Category             string
	Name                 string
	FutureEvidencePath   string
	RequiredObservations []string
	VerifyFn             func(ctx context.Context) ([]GateEvidenceItem, error)
}

var ForbiddenEvidenceSubstrings = []string{
	"rk_live_",
	"rk_test_",
	"sk_live_",
	"sk_test_",
	"whsec_",
	"tbk_live_",
	"tbw_boot_",
	"tbog_",
}

// ValidateGateRecordHonesty enforces that a gate record never claims "passed" with empty evidence
// and never stores raw Stripe or Cadelora secrets inside evidence notes or paths.
func ValidateGateRecordHonesty(rec GateExecutionRecord) error {
	switch rec.Status {
	case "not_run":
		if len(rec.Evidence) != 0 {
			return fmt.Errorf("gate %s has status=not_run but non-empty evidence", rec.CheckID)
		}
	case "passed":
		if len(rec.Evidence) == 0 {
			return fmt.Errorf("gate %s cannot claim status=passed with empty evidence", rec.CheckID)
		}
		if rec.RecordedAt == nil || rec.SourceCommit == nil {
			return fmt.Errorf("gate %s status=passed requires recorded_at and source_commit", rec.CheckID)
		}
	case "failed":
		// Failed gates may attach diagnostic logs
	default:
		return fmt.Errorf("gate %s has invalid status %q", rec.CheckID, rec.Status)
	}

	rawBytes, err := json.Marshal(rec)
	if err != nil {
		return err
	}
	payloadStr := string(rawBytes)
	for _, secretPrefix := range ForbiddenEvidenceSubstrings {
		if strings.Contains(payloadStr, secretPrefix) {
			return fmt.Errorf("gate %s evidence record contains forbidden credential prefix %q", rec.CheckID, secretPrefix)
		}
	}
	return nil
}

func WriteGateEvidenceRecord(repoRoot string, spec GateVerificationSpec, rec GateExecutionRecord) error {
	if err := ValidateGateRecordHonesty(rec); err != nil {
		return err
	}
	outPath := filepath.Join(repoRoot, filepath.FromSlash(spec.FutureEvidencePath))
	if err := os.MkdirAll(filepath.Dir(outPath), 0o755); err != nil {
		return err
	}
	formatted, err := json.MarshalIndent(rec, "", "  ")
	if err != nil {
		return err
	}
	formatted = append(formatted, '\n')
	return os.WriteFile(outPath, formatted, 0o644)
}

func RunSelectedGateSuite(
	ctx context.Context,
	repoRoot string,
	sourceCommit string,
	reviewer string,
	includeEnvGated bool,
	specs []GateVerificationSpec,
) ([]GateExecutionRecord, error) {
	results := make([]GateExecutionRecord, 0, len(specs))
	var firstErr error

	for _, spec := range specs {
		if spec.Category == "env_gated" && !includeEnvGated {
			rec := GateExecutionRecord{
				CheckID:  spec.ID,
				Category: spec.Category,
				Status:   "not_run",
				Evidence: []GateEvidenceItem{},
				Notes:    "Skipped env_gated check during local_standalone verification run.",
			}
			results = append(results, rec)
			continue
		}

		if spec.VerifyFn == nil {
			return nil, errors.New("missing VerifyFn for gate " + spec.ID)
		}

		items, err := spec.VerifyFn(ctx)
		nowISO := time.Now().UTC().Format(time.RFC3339)
		rec := GateExecutionRecord{
			CheckID:      spec.ID,
			Category:     spec.Category,
			RecordedAt:   &nowISO,
			Reviewer:     &reviewer,
			SourceCommit: &sourceCommit,
			Evidence:     items,
		}
		if err != nil {
			rec.Status = "failed"
			rec.Notes = "Gate failed: " + err.Error()
			if firstErr == nil {
				firstErr = fmt.Errorf("%s failed: %w", spec.ID, err)
			}
		} else {
			rec.Status = "passed"
			rec.Notes = fmt.Sprintf("Verified %d required observations for %s.", len(spec.RequiredObservations), spec.ID)
		}

		if wErr := WriteGateEvidenceRecord(repoRoot, spec, rec); wErr != nil && firstErr == nil {
			firstErr = wErr
		}
		results = append(results, rec)
	}
	return results, firstErr
}
```
