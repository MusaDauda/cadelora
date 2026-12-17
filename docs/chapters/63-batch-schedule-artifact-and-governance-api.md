# Batch, Schedule, Artifact and Governance HTTP Contracts

This chapter specifies the remaining REST v1 endpoints on `:8090` covering recurring schedules, atomic batches, bounded MinIO artifact transfers, RBAC/API-key administration, worker pool grants, and short-lived human gRPC delegation grants (`POST /api/v1/session/rpc-grants`).

## 1. Schedule and Batch Endpoints

| Method & Path | Scope | Behavior & Invariant |
|---|---|---|
| `POST /api/v1/tenants/{tid}/schedules` | `schedules:write` | Creates schedule + immutable `version_num = 1` (`interval` or IANA `calendar`) |
| `POST /api/v1/tenants/{tid}/schedules/{sid}/versions` | `schedules:write` | Appends immutable `version_num + 1` without mutating historical runs |
| `POST /api/v1/tenants/{tid}/schedules/{sid}/preview` | `schedules:read` | Dry-run returns next 10 UTC + IANA local timestamps (DST gaps/repeats marked) |
| `POST /api/v1/tenants/{tid}/schedules/{sid}/pause` | `schedules:write` | Sets `state = 'paused'` (`expected_version`) |
| `POST /api/v1/tenants/{tid}/schedules/{sid}/resume` | `schedules:write` | Sets `state = 'active'` and applies configured `misfire_policy` |
| `GET /api/v1/tenants/{tid}/schedules/{sid}/occurrences` | `schedules:read` | Keyset-paginated `cadelora.schedule_occurrences` (`admitted`, `skipped_*`, `blocked_quota`) |
| `POST /api/v1/tenants/{tid}/batches` | `batches:write` | Atomic `AdmitBatch` (`1..10000` jobs); checks `RunBudget` before admission |
| `GET /api/v1/tenants/{tid}/batches/{bid}` | `batches:read` | Returns incremental aggregate counters (`queued`, `running`, `succeeded`, `failed`, `unknown_effect`) |
| `POST /api/v1/tenants/{tid}/batches/{bid}/cancel` | `batches:write` | **Never-Paywall** resumable batch cancellation (`250`-member sweep passes) |

### Schedule Create & Preview JSON DTOs

```json
{
  "schedule_key": "daily-settlement-reconcile",
  "queue_id": "01933a10-7b2c-7000-8000-000000000010",
  "handler_id": "01933a10-7b2c-7000-8000-000000000020",
  "recurrence_kind": "calendar",
  "cron_expression": "30 2 * * *",
  "iana_timezone": "America/New_York",
  "dst_repeat_policy": "first_only",
  "misfire_policy": "catchup_bounded",
  "max_catchup_count": 10,
  "default_input_json": {"report_kind": "daily_fx"},
  "default_timeout_s": 120
}
```

```json
{
  "schedule_id": "01933a14-0001-7000-8000-000000000001",
  "version_num": 3,
  "iana_timezone": "America/New_York",
  "cron_expression": "30 2 * * *",
  "dst_repeat_policy": "first_only",
  "upcoming": [
    {"local_display": "2026-11-01 02:30:00 EDT", "utc_instant": "2026-11-01T06:30:00Z", "dst_note": "normal"},
    {"local_display": "2027-03-14 02:30:00", "utc_instant": null, "dst_note": "skipped_dst_gap"}
  ]
}
```

### Batch Admission & Status JSON DTOs

```json
{
  "batch_key": "month-end-invoices-2026-11",
  "members": [
    {
      "queue_id": "01933a10-7b2c-7000-8000-000000000010",
      "handler_id": "01933a10-7b2c-7000-8000-000000000020",
      "handler_version": 2,
      "business_key": "inv:2026-11:0001",
      "input": {"media_type": "application/json", "content_base64": "eyJpZCI6MX0="}
    }
  ]
}
```

```json
{
  "batch_id": "01933a15-0001-7000-8000-000000000001",
  "batch_key": "month-end-invoices-2026-11",
  "state": "completed_with_failures",
  "total_count": 10000,
  "queued_count": 0,
  "running_count": 0,
  "succeeded_count": 9995,
  "failed_count": 5,
  "cancelled_count": 0,
  "unknown_effect_count": 0,
  "version": "10002"
}
```

## 2. Artifact Upload Intent and Download Endpoints

| Method & Path | Scope | Bounds & Security |
|---|---|---|
| `POST /api/v1/tenants/{tid}/artifacts/upload-intents` | `artifacts:write` | Validates `byte_count <= 10485760` (`10 MiB`) and 32-byte `declared_sha256` |
| `PUT /api/v1/tenants/{tid}/artifacts/{aid}/content` | `artifacts:write` | Streams bytes to MinIO staging, verifies SHA-256, transitions `staging -> ready` |
| `GET /api/v1/tenants/{tid}/artifacts/{aid}/content` | `artifacts:read` | Streams verified content from `cadelora-api` (zero raw S3/MinIO URLs leaked) |

```json
{
  "media_type": "application/pdf",
  "byte_count": 245760,
  "declared_sha256_hex": "b94d27b9934d3e08a52e52d7da7dabfac484efe37a5380ee9088f7ace2efcde9"
}
```

## 3. Governance, Worker Grants and Operator RPC Delegation

| Method & Path | Minimum Role | Purpose |
|---|---|---|
| `POST /api/v1/tenants/{tid}/hold` | `admin` + step-up | Places/releases `cadelora.tenants.state = 'held'`, gating admission & claim |
| `POST /api/v1/tenants/{tid}/queues/{qid}/pause` | `operator` | Pauses/resumes queue dispatch while preserving admission durability |
| `POST /api/v1/workers` | `admin` + step-up | Registers worker Ed25519 identity + issues 15m single-use bootstrap token |
| `PUT /api/v1/workers/{wid}/grants` | `admin` + step-up | Grants explicit `(tenant_id, queue_id, handler_id, min..max version)` scope |
| `DELETE /api/v1/workers/{wid}/grants/{gid}` | `admin` + step-up | Revokes grant immediately; blocks future claims for that scope |
| `POST /api/v1/org/members/{uid}/role` | `owner` / `admin` | Serializes `FOR UPDATE` on active admins; rejects `409 LAST_ADMIN_REQUIRED` |
| `POST /api/v1/org/api-keys` | `admin` / `owner` | Issues scoped `tbk_live_...` key; raw secret displayed once, only `SHA-256` stored |
| `POST /api/v1/session/rpc-grants` | Native session + CSRF + UV | Issues `<= 2m` `cadelora.rpc_operator_grants` token bound to `action` + `command_sha256` |
| `POST /api/v1/admin/control-epoch/rotate` | `owner` + step-up MFA | Rotates `cadelora.installation_control.control_epoch` (`reason >= 12` chars) during failover/restore |

### `POST /api/v1/session/rpc-grants` Request & Response DTOs

```json
{
  "schema_version": 1,
  "audience": "cadelora.v1",
  "action": "job.redrive",
  "tenant_id": "01933a10-7b2c-7000-8000-000000000001",
  "canonical_command_sha256_hex": "3a7bd3e2360a3d29eea436fcfb7e44c735d117c42d1c1835420b6b9942dd4f1b",
  "idempotency_key_sha256_hex": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
}
```

```json
{
  "grant_id": "01933a16-0001-7000-8000-000000000088",
  "grant_token": "tbog_ephemeral_runtime_only_never_logged",
  "audience": "cadelora.v1",
  "action": "job.redrive",
  "expires_at": "2026-11-18T17:47:00Z"
}
```
