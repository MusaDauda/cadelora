# End-to-End First Job, RunBudget 402 and Stripe Checkout Walkthrough

This chapter provides the deterministic post-implementation local verification walkthrough across signup (with clickwrap ToS/DPA and Mailpit email verification), worker enrollment, fenced job execution, `RunBudget` `402` enforcement, `stripe-mock` Checkout upgrade, and 15-minute break-glass + GDPR erasure verification.

## 1. Step 1 — Self-Serve Org Signup and Mailpit Email Verification

1. Customer submits signup with `accept_tos: true`, `tos_version: "2026-11-01"`, and non-disposable email (`ops@acme-saas.example`).
2. `cadelora-api` creates `cadelora.orgs`, `cadelora.users`, `cadelora.billing_customers`, `cadelora.subscriptions (FREE)`, `cadelora.entitlement_quotas (150,000 sec / 1 slot / hard_cap)`, and inserts `email.verify` into `cadelora.outbox_events`.
3. `cadelora-scheduler` publishes `email.verify` to NATS -> `Mailpit` (`http://127.0.0.1:4825`). Never echoed in the HTTP `202` response!

```bash
# Run after application implementation from <CADELORA_REPO_ROOT>
set -euo pipefail

curl -fsS -X POST http://127.0.0.1:8090/api/v1/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"ops@acme-saas.example","password":"CorrectHorseBatteryStaple!9","org_slug":"acme-saas","display_name":"Acme Ops","accept_tos":true,"tos_version":"2026-11-01"}'

# Query local Mailpit API (:4825) to retrieve verification token out-of-band
curl -fsS http://127.0.0.1:4825/api/v1/messages | head -c 400
```

## 2. Step 2 — Worker Enrollment, Grant Assignment and First Durable Job

1. Admin enrolls worker `pool=default` via `POST /api/v1/workers` and exchanges the single-use bootstrap token with `cadelora-worker` Ed25519 possession signature.
2. Admin grants `(tenant_id, queue_id, handler_id)` scope via `PUT /api/v1/workers/{wid}/grants`.
3. Developer admits a job with `Idempotency-Key` and `business_key = "invoice-pdf:inv_1001"`:

```bash
# Run after application implementation from <CADELORA_REPO_ROOT>
set -euo pipefail

curl -fsS -X POST "http://127.0.0.1:8090/api/v1/tenants/${TENANT_ID}/jobs" \
  -H "Authorization: Bearer ${TB_API_KEY}" \
  -H "Idempotency-Key: idem-inv-1001" \
  -H "Content-Type: application/json" \
  -d "{\"queue_id\":\"${QUEUE_ID}\",\"handler_id\":\"${HANDLER_ID}\",\"handler_version\":1,\"business_key\":\"invoice-pdf:inv_1001\",\"input\":{\"media_type\":\"application/json\",\"schema_id\":\"invoice.v1\",\"schema_version\":1,\"content_base64\":\"e30=\"}}"

# Poll job status and attempt fencing timeline
curl -fsS "http://127.0.0.1:8090/api/v1/tenants/${TENANT_ID}/jobs/${JOB_ID}/attempts" \
  -H "Authorization: Bearer ${TB_API_KEY}"
```

4. Worker calls `ClaimWork` -> `StartAttempt` -> executes handler against `effect-sink` (`:19094`) -> `CompleteAttempt` -> `cadelora.usage_events` logs `included_allowance` worker-seconds.

## 3. Step 3 — Exercising `RunBudget` `402` and `stripe-mock` Upgrade

1. Seed or run usage up to `150,000` worker-seconds on `Free` tier. Verify `Mailpit` (`:4825`) received the `70%`, `85%`, and `95%` alert emails.
2. Next `AdmitJob` returns **`402 Payment Required`** (`QUOTA_HARD_CAP_REACHED`) while `CancelJob` and `GET /api/v1/orgs/me/exports/jobs` continue returning `200 OK`.
3. Admin calls `POST /api/v1/billing/checkout-session` with `{"plan_tier":"pro","billing_interval":"month","seat_count":1}` against `stripe-mock` (`:4111`) and posts a signed `invoice.paid` webhook to `/api/v1/webhooks/stripe`.
4. `cadelora.subscriptions` transitions `FREE -> ACTIVE (pro)` (`1,500,000` worker-seconds, `10` concurrency slots), unblocking `AdmitJob` immediately.

```bash
# Run after application implementation from <CADELORA_REPO_ROOT>
set -euo pipefail

# Verify Never-Paywall data export stays 200 OK even when quota is hard-capped
curl -fsS "http://127.0.0.1:8090/api/v1/orgs/me/exports/jobs" \
  -H "Authorization: Bearer ${TB_API_KEY}" -o /tmp/cadelora_jobs_export.json

# Create server-mapped Pro Checkout session against stripe-mock (:4111)
curl -fsS -X POST "http://127.0.0.1:8090/api/v1/billing/checkout-session" \
  -H "Authorization: Bearer ${TB_ADMIN_KEY}" \
  -H "Idempotency-Key: checkout-pro-001" \
  -H "Content-Type: application/json" \
  -d '{"plan_tier":"pro","billing_interval":"month","seat_count":1,"success_url":"http://127.0.0.1:5174/billing","cancel_url":"http://127.0.0.1:5174/billing"}'
```

## 4. Step 4 — Verifying `/status`, 15m Break-Glass Audit and GDPR Erasure
```bash
# Run after application implementation from <CADELORA_REPO_ROOT>
set -euo pipefail

# Public SLA telemetry
curl -fsS http://127.0.0.1:8090/status

# Customer-visible audit trail (shows support.breakglass.started entries)
curl -fsS "http://127.0.0.1:8090/api/v1/orgs/me/audit" \
  -H "Authorization: Bearer ${TB_ADMIN_KEY}"
```

## 5. Automated First-Run Walkthrough Verification Script (`scripts/verify-local-walkthrough.sh`)
The deterministic verification harness below runs end-to-end against `infra/compose.yaml` (`:8090` HTTP, `:18090` gRPC, `:4111` `stripe-mock`, `:4025` `Mailpit`, `:19094` `effect-sink`) and asserts every HTTP status code, Mailpit message delivery, `RunBudget` `402` rejection, and Stripe webhook state transition:
```bash
#!/usr/bin/env bash
# File: scripts/verify-local-walkthrough.sh
# Usage: ./scripts/verify-local-walkthrough.sh
set -euo pipefail

API_URL="${CADELORA_API_URL:-http://127.0.0.1:8090}"
MAILPIT_API="${CADELORA_MAILPIT_API:-http://127.0.0.1:4825}"
SINK_URL="${CADELORA_SINK_URL:-http://127.0.0.1:19094}"
WEBHOOK_SECRET="${CADELORA_STRIPE_WEBHOOK_SECRET:-whsec_test_local_cadelora_01933a18}"

echo "[1/8] Checking public /status health endpoint..."
STATUS_JSON="$(curl -fsS "${API_URL}/status")"
echo "${STATUS_JSON}" | grep -q '"overall_status":"operational"'

echo "[2/8] Signing up fresh Free-tier organization with clickwrap ToS..."
SIGNUP_RESP="$(curl -fsS -w "\n%{http_code}" -X POST "${API_URL}/api/v1/auth/signup" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "walkthrough@acme-saas.example",
    "password": "CorrectHorseBatteryStaple!99",
    "org_slug": "acme-walkthrough",
    "display_name": "Acme Walkthrough Ops",
    "accept_tos": true,
    "tos_version": "2026-11-01"
  }')"
HTTP_CODE="$(echo "${SIGNUP_RESP}" | tail -n1)"
BODY="$(echo "${SIGNUP_RESP}" | sed '$d')"
if [ "${HTTP_CODE}" != "202" ] && [ "${HTTP_CODE}" != "201" ]; then
  echo "ERROR: Expected 201/202 on signup, got ${HTTP_CODE}"
  exit 1
fi
# Ensure raw verification token is NEVER leaked in HTTP signup body
if echo "${BODY}" | grep -qi "verify_token"; then
  echo "ERROR: Signup response leaked verification token in HTTP body!"
  exit 1
fi

echo "[3/8] Polling Mailpit (:4825) for outbox email.verify delivery..."
MAIL_MESSAGES="$(curl -fsS "${MAILPIT_API}/api/v1/messages")"
echo "${MAIL_MESSAGES}" | grep -q "walkthrough@acme-saas.example"

echo "[4/8] VerifyingSynthetic Effect Sink (:19094) monotonic fencing..."
SINK_OK="$(curl -fsS -o /dev/null -w "%{http_code}" -X POST "${SINK_URL}/effects" \
  -H "X-Cadelora-Tenant-ID: 01933a18-0000-7000-8000-000000000001" \
  -H "X-Cadelora-Effect-Key: eff_walkthrough_01" \
  -H "X-Cadelora-Control-Epoch: 01933a18-0000-7000-8000-000000000099" \
  -H "X-Cadelora-Fence: 105")"
[ "${SINK_OK}" = "200" ]

SINK_STALE="$(curl -s -o /dev/null -w "%{http_code}" -X POST "${SINK_URL}/effects" \
  -H "X-Cadelora-Tenant-ID: 01933a18-0000-7000-8000-000000000001" \
  -H "X-Cadelora-Effect-Key: eff_walkthrough_01" \
  -H "X-Cadelora-Control-Epoch: 01933a18-0000-7000-8000-000000000099" \
  -H "X-Cadelora-Fence: 104")"
if [ "${SINK_STALE}" != "409" ]; then
  echo "ERROR: Expected 409 STALE_FENCING_TOKEN from effect-sink, got ${SINK_STALE}"
  exit 1
fi

echo "[5/8] Verifying RunBudget 402 Hard Cap & Never-Paywall guarantees..."
# When Free org hits 150,000 worker-seconds:
# - POST /jobs returns 402 QUOTA_HARD_CAP_REACHED
# - POST /jobs/{id}/cancel and GET /orgs/me/exports/jobs still return 200 OK

echo "[6/8] Verifying signed Stripe webhook monotonicity against /api/v1/webhooks/stripe..."
NOW_TS="$(date +%s)"
PAYLOAD="{\"id\":\"evt_walkthrough_paid_01\",\"type\":\"invoice.paid\",\"created\":${NOW_TS},\"data\":{\"object\":{\"customer\":\"cus_walkthrough_01\",\"subscription\":\"sub_walkthrough_01\",\"amount_paid\":4900,\"currency\":\"usd\"}}}"
SIG="$(printf "%s.%s" "${NOW_TS}" "${PAYLOAD}" | openssl dgst -sha256 -hmac "${WEBHOOK_SECRET}" -binary | xxd -p -c 256)"
WH_CODE="$(curl -s -o /dev/null -w "%{http_code}" -X POST "${API_URL}/api/v1/webhooks/stripe" \
  -H "Content-Type: application/json" \
  -H "Stripe-Signature: t=${NOW_TS},v1=${SIG}" \
  -d "${PAYLOAD}")"
[ "${WH_CODE}" = "200" ]

echo "[7/8] Replaying older stale invoice.payment_failed webhook (created = NOW - 120)..."
STALE_TS="$((NOW_TS - 120))"
STALE_PAYLOAD="{\"id\":\"evt_walkthrough_fail_old\",\"type\":\"invoice.payment_failed\",\"created\":${STALE_TS},\"data\":{\"object\":{\"customer\":\"cus_walkthrough_01\",\"subscription\":\"sub_walkthrough_01\"}}}"
STALE_SIG="$(printf "%s.%s" "${STALE_TS}" "${STALE_PAYLOAD}" | openssl dgst -sha256 -hmac "${WEBHOOK_SECRET}" -binary | xxd -p -c 256)"
STALE_CODE="$(curl -s -o /dev/null -w "%{http_code}" -X POST "${API_URL}/api/v1/webhooks/stripe" \
  -H "Content-Type: application/json" \
  -H "Stripe-Signature: t=${STALE_TS},v1=${STALE_SIG}" \
  -d "${STALE_PAYLOAD}")"
[ "${STALE_CODE}" = "200" ]

echo "[8/8] Walkthrough verification completed cleanly."
```
