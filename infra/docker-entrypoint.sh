#!/bin/sh
set -e

cadelora-admin migrate up

(while true; do
  cadelora-scheduler || true
  echo "scheduler exited, restarting" >&2
  sleep 2
done) &
SCHED_PID=$!

(while true; do
  cadelora-worker || true
  echo "worker exited, restarting" >&2
  sleep 2
done) &
WORKER_PID=$!

cadelora-api &
API_PID=$!

shutdown() {
  kill -TERM "$API_PID" "$SCHED_PID" "$WORKER_PID" 2>/dev/null || true
  wait "$API_PID" "$SCHED_PID" "$WORKER_PID" 2>/dev/null || true
  exit 0
}
trap shutdown TERM INT

wait "$API_PID"
