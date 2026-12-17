# Protobuf Service and Message Field Catalog (`jobs`, `workers`, `batches`, `schedules`)

To lock wire stability before code generation (`buf generate`), this catalog defines the authoritative `proto3` RPC services and numbered fields across `jobs.proto`, `workers.proto`, `batches.proto`, `schedules.proto`, and `artifacts.proto`. Field numbers `1..N` MUST NEVER be reused or retyped after publication.

## 1. `JobService` and `WatchService` Protobuf Definitions

```protobuf
syntax = "proto3";

package cadelora.v1;

option go_package = "github.com/cadelora/cadelora/gen/go/cadelora/v1;cadelorav1";

import "google/protobuf/timestamp.proto";
import "cadelora/v1/common.proto";

service JobService {
  rpc AdmitJob(AdmitJobRequest) returns (AdmitJobResponse);
  rpc GetJob(GetJobRequest) returns (GetJobResponse);
  rpc ListJobs(ListJobsRequest) returns (ListJobsResponse);
  rpc GetJobInput(GetJobInputRequest) returns (GetJobInputResponse);
  rpc GetJobResult(GetJobResultRequest) returns (GetJobResultResponse);
  rpc ListAttempts(ListAttemptsRequest) returns (ListAttemptsResponse);
  rpc GetAttempt(GetAttemptRequest) returns (GetAttemptResponse);
  rpc ListJobEvents(ListJobEventsRequest) returns (ListJobEventsResponse);
  rpc CancelJob(CancelJobRequest) returns (CancelJobResponse);
  rpc RedriveJob(RedriveJobRequest) returns (RedriveJobResponse);
}

service WatchService {
  rpc WatchJob(WatchJobRequest) returns (stream WatchJobEvent);
  rpc WatchBatch(WatchBatchRequest) returns (stream WatchBatchEvent);
}

message AdmitJobRequest {
  RequestContext context = 1;
  TenantScope scope = 2;
  string queue_id = 3;
  string handler_id = 4;
  int64 handler_version = 5;
  string business_key = 6;
  InputEnvelope input = 7;
  JobOptions options = 8;
}

message JobProjection {
  string job_id = 1;
  string tenant_id = 2;
  string queue_id = 3;
  string handler_id = 4;
  int64 handler_version = 5;
  string business_key = 6;
  JobState state = 7;
  EffectStatus effect_status = 8;
  uint32 attempt_count = 9;
  uint32 max_attempts = 10;
  int64 last_fencing_token = 11;
  int64 version = 12;
  google.protobuf.Timestamp admitted_at = 13;
  optional google.protobuf.Timestamp deadline_at = 14;
  optional google.protobuf.Timestamp completed_at = 15;
}

message AdmitJobResponse {
  CommandReceipt receipt = 1;
  JobProjection job = 2;
  ServerMetadata meta = 3;
}

message GetJobRequest {
  RequestContext context = 1;
  TenantScope scope = 2;
  string job_id = 3;
}

message GetJobResponse {
  JobProjection job = 1;
  ServerMetadata meta = 2;
}

message JobFilters {
  optional string queue_id = 1;
  optional string handler_id = 2;
  repeated JobState states = 3;
  optional string batch_id = 4;
  optional string schedule_id = 5;
  optional google.protobuf.Timestamp from_admitted_at = 6;
  optional google.protobuf.Timestamp until_admitted_at = 7;
}

message ListJobsRequest {
  RequestContext context = 1;
  TenantScope scope = 2;
  PageRequest page = 3;
  JobFilters filters = 4;
}

message ListJobsResponse {
  repeated JobProjection items = 1;
  PageInfo page_info = 2;
  ServerMetadata meta = 3;
}

message GetJobInputRequest {
  RequestContext context = 1;
  TenantScope scope = 2;
  string job_id = 3;
}

message GetJobInputResponse {
  oneof source {
    InputEnvelope inline = 1;
    ArtifactReference artifact = 2;
  }
  ServerMetadata meta = 3;
}

message GetJobResultRequest {
  RequestContext context = 1;
  TenantScope scope = 2;
  string job_id = 3;
}

message GetJobResultResponse {
  oneof result_source {
    OutputEnvelope inline = 1;
    ArtifactReference artifact = 2;
  }
  ServerMetadata meta = 3;
}

message AttemptProjection {
  string attempt_id = 1;
  string job_id = 2;
  uint32 attempt_number = 3;
  string worker_instance_id = 4;
  int64 fencing_token = 5;
  string state = 6;
  int64 heartbeat_sequence = 7;
  int64 billable_seconds = 8;
  google.protobuf.Timestamp claimed_at = 9;
  optional google.protobuf.Timestamp started_at = 10;
  google.protobuf.Timestamp lease_expires_at = 11;
}

message ListAttemptsRequest {
  RequestContext context = 1;
  TenantScope scope = 2;
  string job_id = 3;
  PageRequest page = 4;
}

message ListAttemptsResponse {
  repeated AttemptProjection items = 1;
  PageInfo page_info = 2;
  ServerMetadata meta = 3;
}

message GetAttemptRequest {
  RequestContext context = 1;
  TenantScope scope = 2;
  string job_id = 3;
  string attempt_id = 4;
}

message GetAttemptResponse {
  AttemptProjection attempt = 1;
  ServerMetadata meta = 2;
}

message ExecutionEvent {
  int64 event_seq = 1;
  string event_id = 2;
  string job_id = 3;
  optional string attempt_id = 4;
  string event_type = 5;
  string actor_kind = 6;
  string payload_json = 7;
  google.protobuf.Timestamp occurred_at = 8;
}

message ListJobEventsRequest {
  RequestContext context = 1;
  TenantScope scope = 2;
  string job_id = 3;
  int64 after_event_seq = 4;
  uint32 page_size = 5;
}

message ListJobEventsResponse {
  repeated ExecutionEvent events = 1;
  int64 next_event_seq = 2;
  ServerMetadata meta = 3;
}

message CancelJobRequest {
  RequestContext context = 1;
  TenantScope scope = 2;
  string job_id = 3;
  int64 expected_job_version = 4;
  string reason_code = 5;
}

message CancelJobResponse {
  CommandReceipt receipt = 1;
  JobProjection job = 2;
  bool already_succeeded = 3;
  bool cancel_requested = 4;
  ServerMetadata meta = 5;
}

message RedriveJobRequest {
  RequestContext context = 1;
  TenantScope scope = 2;
  string job_id = 3;
  int64 expected_job_version = 4;
  bool ack_unknown_effect = 5;
  string reason = 6;
}

message RedriveJobResponse {
  CommandReceipt receipt = 1;
  JobProjection job = 2;
  ServerMetadata meta = 3;
}

message WatchJobRequest {
  RequestContext context = 1;
  TenantScope scope = 2;
  string job_id = 3;
  int64 after_event_seq = 4;
}

message WatchJobEvent {
  ExecutionEvent event = 1;
  optional JobProjection terminal_snapshot = 2;
}

message WatchBatchRequest {
  RequestContext context = 1;
  TenantScope scope = 2;
  string batch_id = 3;
  int64 after_event_seq = 4;
}

message WatchBatchEvent {
  int64 event_seq = 1;
  string batch_id = 2;
  string state = 3;
  uint32 succeeded_count = 4;
  uint32 failed_count = 5;
  uint32 cancelled_count = 6;
}
```

## 2. `WorkerService` Protobuf Definitions (`api/proto/cadelora/v1/workers.proto`)

```protobuf
syntax = "proto3";

package cadelora.v1;

option go_package = "github.com/cadelora/cadelora/gen/go/cadelora/v1;cadelorav1";

import "google/protobuf/timestamp.proto";
import "cadelora/v1/common.proto";

service WorkerService {
  rpc CompleteRegistration(CompleteRegistrationRequest) returns (CompleteRegistrationResponse);
  rpc CreateSessionChallenge(CreateSessionChallengeRequest) returns (CreateSessionChallengeResponse);
  rpc CreateInstanceSession(CreateInstanceSessionRequest) returns (CreateInstanceSessionResponse);
  rpc ClaimWork(ClaimWorkRequest) returns (ClaimWorkResponse);
  rpc StartAttempt(StartAttemptRequest) returns (StartAttemptResponse);
  rpc Heartbeat(HeartbeatRequest) returns (HeartbeatResponse);
  rpc CompleteAttempt(CompleteAttemptRequest) returns (CompleteAttemptResponse);
  rpc DrainInstance(DrainInstanceRequest) returns (DrainInstanceResponse);
}

enum ClaimState {
  CLAIM_STATE_UNSPECIFIED = 0;
  CLAIM_STATE_ASSIGNED = 1;
  CLAIM_STATE_EMPTY = 2;
  CLAIM_STATE_QUOTA_THROTTLED = 3;
}

enum AssignmentValidity {
  ASSIGNMENT_VALIDITY_UNSPECIFIED = 0;
  ASSIGNMENT_VALIDITY_VALID = 1;
  ASSIGNMENT_VALIDITY_EXPIRED = 2;
  ASSIGNMENT_VALIDITY_SUPERSEDED = 3;
}

message ClaimWorkRequest {
  RequestContext context = 1;
  string instance_id = 2;
  string pool_id = 3;
  int64 capability_version = 4;
  uint32 maximum_count = 5;
  uint32 wait_timeout_seconds = 6;
}

message Assignment {
  string job_id = 1;
  string attempt_id = 2;
  string tenant_id = 3;
  string queue_id = 4;
  string handler_id = 5;
  int64 handler_version = 6;
  int64 fencing_token = 7;
  google.protobuf.Timestamp lease_expires_at = 8;
  google.protobuf.Timestamp attempt_deadline_at = 9;
  optional google.protobuf.Timestamp job_deadline_at = 10;
  InputEnvelope input = 11;
  string effect_policy = 12;
  int64 job_version = 13;
  int64 attempt_version = 14;
  AssignmentValidity validity = 15;
  string control_epoch = 16;
}

message ClaimWorkResponse {
  string claim_request_id = 1;
  ClaimState state = 2;
  repeated Assignment assignments = 3;
  ServerMetadata meta = 4;
}

message StartAttemptRequest {
  RequestContext context = 1;
  string instance_id = 2;
  string job_id = 3;
  string attempt_id = 4;
  int64 fencing_token = 5;
  int64 expected_job_version = 6;
  int64 expected_attempt_version = 7;
}

message StartAttemptResponse {
  CommandReceipt receipt = 1;
  bool should_execute = 2;
  bool should_cancel = 3;
  google.protobuf.Timestamp lease_expires_at = 4;
  ServerMetadata meta = 5;
}

message Progress {
  string phase = 1;
  optional uint32 percent_basis_points = 2;
  int64 completed_units = 3;
  optional int64 total_units = 4;
  map<string, int64> counters = 5;
}

message HeartbeatRequest {
  RequestContext context = 1;
  string instance_id = 2;
  string job_id = 3;
  string attempt_id = 4;
  int64 fencing_token = 5;
  int64 heartbeat_sequence = 6;
  optional int64 observed_attempt_version = 7;
  optional Progress progress = 8;
}

message HeartbeatResponse {
  int64 accepted_sequence = 1;
  google.protobuf.Timestamp lease_expires_at = 2;
  bool should_cancel = 3;
  string control_reason = 4;
  ServerMetadata meta = 5;
}

message SafeFailure {
  string code = 1;
  string classifier_hint = 2;
  string message = 3;
  bool retryable = 4;
}

message CancellationAck {
  string reason = 1;
}

message EffectEvidence {
  string effect_key = 1;
  bool effect_started = 2;
  bool effect_confirmed = 3;
  optional int32 target_status_code = 4;
}

message CompleteAttemptRequest {
  RequestContext context = 1;
  string instance_id = 2;
  string job_id = 3;
  string attempt_id = 4;
  int64 fencing_token = 5;
  optional int64 observed_job_version = 6;
  optional int64 observed_attempt_version = 7;
  oneof outcome {
    OutputEnvelope success_inline = 10;
    ArtifactReference success_artifact = 11;
    SafeFailure known_failure = 12;
    CancellationAck cancellation_ack = 13;
  }
  optional EffectEvidence effect_evidence = 20;
}

message CompleteAttemptResponse {
  CommandReceipt receipt = 1;
  JobState job_state = 2;
  EffectStatus effect_status = 3;
  string next_action = 4;
  ServerMetadata meta = 5;
}
```
