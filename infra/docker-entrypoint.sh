#!/bin/sh
set -e

cadelora-admin migrate up

cadelora-scheduler &
SCHED_PID=$!
cadelora-worker &
WORKER_PID=$!
cadelora-api &
API_PID=$!

stop_all() {
  kill -TERM "$API_PID" "$SCHED_PID" "$WORKER_PID" 2>/dev/null || true
  wait "$API_PID" "$SCHED_PID" "$WORKER_PID" 2>/dev/null || true
}

shutdown() {
  stop_all
  exit 0
}
trap shutdown TERM INT

while kill -0 "$API_PID" 2>/dev/null && kill -0 "$SCHED_PID" 2>/dev/null && kill -0 "$WORKER_PID" 2>/dev/null; do
  sleep 2
done

echo "a cadelora process exited; stopping service" >&2
stop_all
exit 1
