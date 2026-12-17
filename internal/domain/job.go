package domain

import "errors"

type JobStatus string

const (
	JobScheduled    JobStatus = "scheduled"
	JobReady        JobStatus = "ready"
	JobLeased       JobStatus = "leased"
	JobRetryWait    JobStatus = "retry_wait"
	JobSucceeded    JobStatus = "succeeded"
	JobFailed       JobStatus = "failed"
	JobCancelled    JobStatus = "cancelled"
	JobDeadLettered JobStatus = "dead_lettered"
	JobHeld         JobStatus = "held"
)

type AttemptStatus string

const (
	AttemptLeased       AttemptStatus = "leased"
	AttemptRunning      AttemptStatus = "running"
	AttemptSucceeded    AttemptStatus = "succeeded"
	AttemptFailed       AttemptStatus = "failed"
	AttemptLeaseExpired AttemptStatus = "lease_expired"
	AttemptCancelled    AttemptStatus = "cancelled"
)

type ActionStatus string

const (
	ActionPending  ActionStatus = "pending"
	ActionApplied  ActionStatus = "applied"
	ActionAbsent   ActionStatus = "absent"
	ActionReplayed ActionStatus = "replayed"
	ActionFailed   ActionStatus = "failed"
)

var ErrInvalidTransition = errors.New("invalid state transition")

func CanTransitionJob(from, to JobStatus) bool {
	switch from {
	case JobScheduled:
		return to == JobReady || to == JobCancelled || to == JobHeld
	case JobReady:
		return to == JobLeased || to == JobCancelled || to == JobHeld
	case JobLeased:
		return to == JobSucceeded || to == JobRetryWait || to == JobFailed || to == JobCancelled || to == JobDeadLettered
	case JobRetryWait:
		return to == JobReady || to == JobCancelled || to == JobDeadLettered
	case JobHeld:
		return to == JobReady || to == JobCancelled
	default:
		return false
	}
}

func CanTransitionAttempt(from, to AttemptStatus) bool {
	switch from {
	case AttemptLeased:
		return to == AttemptRunning || to == AttemptLeaseExpired || to == AttemptCancelled
	case AttemptRunning:
		return to == AttemptSucceeded || to == AttemptFailed || to == AttemptLeaseExpired || to == AttemptCancelled
	default:
		return false
	}
}
