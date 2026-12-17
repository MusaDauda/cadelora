package domain

import "testing"

func TestJobTransitions(t *testing.T) {
	cases := []struct {
		from, to JobStatus
		want     bool
	}{
		{JobScheduled, JobReady, true},
		{JobReady, JobLeased, true},
		{JobLeased, JobSucceeded, true},
		{JobLeased, JobRetryWait, true},
		{JobRetryWait, JobReady, true},
		{JobSucceeded, JobReady, false},
		{JobFailed, JobLeased, false},
		{JobCancelled, JobSucceeded, false},
	}
	for _, tc := range cases {
		if got := CanTransitionJob(tc.from, tc.to); got != tc.want {
			t.Errorf("CanTransitionJob(%q -> %q) = %v, want %v", tc.from, tc.to, got, tc.want)
		}
	}
}

func TestAttemptTransitions(t *testing.T) {
	cases := []struct {
		from, to AttemptStatus
		want     bool
	}{
		{AttemptLeased, AttemptRunning, true},
		{AttemptRunning, AttemptSucceeded, true},
		{AttemptRunning, AttemptFailed, true},
		{AttemptRunning, AttemptLeaseExpired, true},
		{AttemptSucceeded, AttemptRunning, false},
		{AttemptFailed, AttemptSucceeded, false},
	}
	for _, tc := range cases {
		if got := CanTransitionAttempt(tc.from, tc.to); got != tc.want {
			t.Errorf("CanTransitionAttempt(%q -> %q) = %v, want %v", tc.from, tc.to, got, tc.want)
		}
	}
}
