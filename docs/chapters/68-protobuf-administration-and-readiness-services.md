# Protobuf Administration, Schedules, Batches and Readiness Services

This chapter completes the `cadelora.v1` `.proto` service specifications for `BatchService`, `ScheduleService`, `ArtifactService`, `AdministrationService`, and `OperationsService.Ready` (used by AWS ALB / Kubernetes gRPC health probes).

## 1. `BatchService`, `ScheduleService`, `ArtifactService` & `OperationsService`

```protobuf
syntax = "proto3";

package cadelora.v1;

option go_package = "github.com/cadelora/cadelora/gen/go/cadelora/v1;cadelorav1";

import "google/protobuf/timestamp.proto";
import "cadelora/v1/common.proto";

service BatchService {
  rpc AdmitBatch(AdmitBatchRequest) returns (AdmitBatchResponse);
  rpc GetBatch(GetBatchRequest) returns (GetBatchResponse);
  rpc CancelBatch(CancelBatchRequest) returns (CancelBatchResponse);
}

service ScheduleService {
  rpc CreateSchedule(CreateScheduleRequest) returns (ScheduleResponse);
  rpc PreviewScheduleVersion(PreviewScheduleRequest) returns (PreviewScheduleResponse);
  rpc PauseSchedule(ScheduleStateCmdRequest) returns (ScheduleResponse);
  rpc ResumeSchedule(ScheduleStateCmdRequest) returns (ScheduleResponse);
}

service ArtifactService {
  rpc CreateUploadIntent(CreateUploadIntentRequest) returns (CreateUploadIntentResponse);
  rpc UploadContent(stream UploadContentFrame) returns (UploadContentResponse);
  rpc DownloadContent(DownloadContentRequest) returns (stream DownloadContentFrame);
}

service AdministrationService {
  rpc SetTenantHold(SetTenantHoldRequest) returns (TenantPolicyResponse);
  rpc UpdateQueuePolicy(UpdateQueuePolicyRequest) returns (QueuePolicyResponse);
  rpc SetWorkerGrants(SetWorkerGrantsRequest) returns (WorkerGrantsResponse);
  rpc RotateControlEpoch(RotateControlEpochRequest) returns (RotateControlEpochResponse);
  rpc ResolveUnknownEffect(ResolveUnknownEffectRequest) returns (ResolveUnknownEffectResponse);
}

service OperationsService {
  rpc Ready(ReadyRequest) returns (ReadyResponse);
}

message BatchMemberInput {
  string queue_id = 1;
  string handler_id = 2;
  int64 handler_version = 3;
  string business_key = 4;
  InputEnvelope input = 5;
  JobOptions options = 6;
}

message AdmitBatchRequest {
  RequestContext context = 1;
  TenantScope scope = 2;
  string batch_key = 3;
  repeated BatchMemberInput members = 4;
}

message BatchProjection {
  string batch_id = 1;
  string batch_key = 2;
  string state = 3;
  uint32 total_count = 4;
  uint32 queued_count = 5;
  uint32 running_count = 6;
  uint32 succeeded_count = 7;
  uint32 failed_count = 8;
  uint32 cancelled_count = 9;
  uint32 unknown_effect_count = 10;
  int64 version = 11;
}

message AdmitBatchResponse {
  CommandReceipt receipt = 1;
  BatchProjection batch = 2;
  ServerMetadata meta = 3;
}

message GetBatchRequest {
  RequestContext context = 1;
  TenantScope scope = 2;
  string batch_id = 3;
}

message GetBatchResponse {
  BatchProjection batch = 1;
  ServerMetadata meta = 2;
}

message CancelBatchRequest {
  RequestContext context = 1;
  TenantScope scope = 2;
  string batch_id = 3;
  int64 expected_version = 4;
  string reason = 5;
}

message CancelBatchResponse {
  CommandReceipt receipt = 1;
  BatchProjection batch = 2;
  ServerMetadata meta = 3;
}

message IntervalRecurrence {
  uint32 interval_seconds = 1;
}

message CalendarRecurrence {
  string cron_expression = 1;
  string iana_timezone = 2;
  string dst_repeat_policy = 3;
}

message CreateScheduleRequest {
  RequestContext context = 1;
  TenantScope scope = 2;
  string schedule_key = 3;
  string queue_id = 4;
  string handler_id = 5;
  oneof recurrence {
    IntervalRecurrence interval = 6;
    CalendarRecurrence calendar = 7;
  }
  string misfire_policy = 8;
  uint32 max_catchup_count = 9;
}

message PreviewScheduleRequest {
  RequestContext context = 1;
  TenantScope scope = 2;
  string schedule_id = 3;
  uint32 count = 4;
}

message SchedulePreviewSlot {
  string local_display = 1;
  optional google.protobuf.Timestamp utc_instant = 2;
  string dst_note = 3;
}

message PreviewScheduleResponse {
  repeated SchedulePreviewSlot slots = 1;
  ServerMetadata meta = 2;
}

message ScheduleStateCmdRequest {
  RequestContext context = 1;
  TenantScope scope = 2;
  string schedule_id = 3;
  int64 expected_version = 4;
}

message ScheduleResponse {
  string schedule_id = 1;
  string state = 2;
  uint32 active_version_num = 3;
  optional google.protobuf.Timestamp next_run_at = 4;
  int64 version = 5;
  ServerMetadata meta = 6;
}

message CreateUploadIntentRequest {
  RequestContext context = 1;
  TenantScope scope = 2;
  string media_type = 3;
  bytes declared_sha256 = 4;
  int64 byte_count = 5;
}

message CreateUploadIntentResponse {
  string upload_intent_id = 1;
  google.protobuf.Timestamp expires_at = 2;
  ServerMetadata meta = 3;
}

message UploadContentHeader {
  string upload_intent_id = 1;
  string media_type = 2;
  bytes declared_sha256 = 3;
  int64 byte_count = 4;
}

message UploadContentFrame {
  oneof frame {
    UploadContentHeader header = 1;
    bytes chunk_data = 2;
  }
  uint32 chunk_index = 3;
}

message UploadContentResponse {
  ArtifactReference artifact = 1;
  ServerMetadata meta = 2;
}

message DownloadContentRequest {
  RequestContext context = 1;
  TenantScope scope = 2;
  string artifact_id = 3;
}

message DownloadContentFrame {
  oneof frame {
    ArtifactReference header = 1;
    bytes chunk_data = 2;
  }
  uint32 chunk_index = 3;
}

message SetTenantHoldRequest {
  RequestContext context = 1;
  TenantScope scope = 2;
  bool held = 3;
  string reason = 4;
}

message TenantPolicyResponse {
  string tenant_id = 1;
  string state = 2;
  int64 policy_version = 3;
  ServerMetadata meta = 4;
}

message UpdateQueuePolicyRequest {
  RequestContext context = 1;
  TenantScope scope = 2;
  string queue_id = 3;
  string state = 4;
  uint32 priority_weight = 5;
}

message QueuePolicyResponse {
  string queue_id = 1;
  string state = 2;
  uint32 priority_weight = 3;
  ServerMetadata meta = 4;
}

message WorkerGrantRule {
  string tenant_id = 1;
  string queue_id = 2;
  string handler_id = 3;
  int64 min_handler_version = 4;
  int64 max_handler_version = 5;
}

message SetWorkerGrantsRequest {
  RequestContext context = 1;
  string worker_id = 2;
  repeated WorkerGrantRule grants = 3;
}

message WorkerGrantsResponse {
  string worker_id = 1;
  uint32 active_grant_count = 2;
  ServerMetadata meta = 3;
}

message RotateControlEpochRequest {
  RequestContext context = 1;
  string reason = 2;
}

message RotateControlEpochResponse {
  string control_epoch = 1;
  google.protobuf.Timestamp rotated_at = 2;
  ServerMetadata meta = 3;
}

message ResolveUnknownEffectRequest {
  RequestContext context = 1;
  TenantScope scope = 2;
  string job_id = 3;
  int64 expected_job_version = 4;
  string resolution = 5;
  string external_receipt_ref = 6;
  string reason = 7;
}

message ResolveUnknownEffectResponse {
  JobProjection job = 1;
  ServerMetadata meta = 2;
}

message ReadyRequest {}

message ReadyResponse {
  string status = 1; // "SERVING" | "NOT_SERVING"
  bool postgres_ok = 2;
  bool redis_ok = 3;
  bool draining = 4;
}
```

## 2. `OperationsService.Ready` and ALB gRPC Target Health Matcher

Why not rely solely on TCP port checks or HTTP `/healthz` for the gRPC target group? Because HTTP/2 connections can stay open while PostgreSQL is unreachable or while `cadelora-api` is draining during a `90s` Kubernetes `SIGTERM` window.
- ALB gRPC target group configures `Matcher: { GrpcCode: "0" }` against `/cadelora.v1.OperationsService/Ready`.
- If `postgres_ok == false || redis_ok == false || draining == true`, the server returns gRPC status **`UNAVAILABLE`** (code `14`) **and** `status = "NOT_SERVING"`, causing the ALB to stop routing new gRPC RPCs immediately while letting existing claims finish draining.

## 3. Protobuf Breaking-Change Gate (`buf breaking`)

CI enforces schema compatibility on every pull request modifying `api/proto/cadelora/v1/`:

```yaml
version: v2
modules:
  - path: api/proto
lint:
  use:
    - STANDARD
breaking:
  use:
    - FILE
```

```bash
# Run after implementation from <CADELORA_REPO_ROOT>
buf lint api/proto
buf breaking api/proto --against api/schema/descriptor-baseline.binpb
buf generate api/proto
```
