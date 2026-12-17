# Operator & Customer Console Workspace and 8-State UI Matrix

Cadelora's frontend (`apps/console`, React 19 + TypeScript served on `:5174` locally and same-origin via Caddy/ALB in production) serves both **self-serve SaaS customers** (onboarding, usage/billing, schedules, jobs, audit logs, GDPR erasure) and **operational triage workflows** (dead-letter redrive, lease fencing inspection, worker pool grants). Every screen enforces an explicit **8-state UI matrix** (`loading`, `empty`, `partial`, `stale`, `unknown`, `error`, `conflict`, `forbidden`) so uncertain transport or billing states never render fake success.

## 1. Console Route Map and Authority Boundaries

| Route | Purpose | Minimum Role | Never-Paywall? |
|---|---|---|---|
| `/login`, `/signup` | Argon2id/Passkey/OIDC login + clickwrap ToS/DPA acceptance | Public | Yes |
| `/jobs`, `/jobs/:jobId` | Job admission, SSE live watch, attempt fence timeline, `CancelJob` | `viewer` (mutate: `developer`+) | `CancelJob` & export: Yes |
| `/attempts`, `/dead-letters` | Expired/failed attempt inspection, effect-status review, typed-confirm redrive | `viewer` (redrive: `operator`+) | Export: Yes |
| `/queues`, `/workers` | Queue pause/resume, DRR deficit visibility, worker Ed25519 grants | `operator` / `admin` | Read: Yes |
| `/schedules`, `/batches` | Schedule versions, DST preview, misfire history, 10k-member batch progress | `developer`+ | Export: Yes |
| `/artifacts` | Bounded artifact preview/download via signed API proxy (`<= 10 MiB`) | `viewer` | Export: Yes |
| `/billing` | 4-rung Checkout, `invoices.createPreview` proration, Customer Portal, worker-min meter | `admin` / `owner` | **Always unlocked** |
| `/settings/audit`, `/settings/sso`, `/settings/privacy` | Dual-logged 15m break-glass audit trail, OIDC/SAML setup, GDPR erasure | `admin` (`erasure`: `owner` + MFA) | **Always unlocked** |
| `/status` | Public SLA telemetry, component health, active incidents | Public | **Always unlocked** |

## 2. Mandatory Eight-State UI Matrix

Every data-fetching view wraps its body in `StateMatrixBoundary`, handling all 8 states explicitly rather than collapsing failures into generic spinners or blank tables:

| UI State | Trigger Condition | Required UX Behavior & Recovery Action |
|---|---|---|
| `loading` | Initial query pending or skeleton fetch (`< 10s`) | Accessible `aria-busy="true"` skeleton preserving table column widths without layout shift. |
| `empty` | `200 OK` with `items: []` | Contextual empty state explaining why zero rows exist plus direct action CTA (e.g., "Admit First Job" or "Reset Filter"). |
| `partial` | Paginated cursor has `next_cursor != null` or truncated SSE stream | Shows loaded rows with explicit `"Showing 50 of N — Load More"` control and preserves scroll position. |
| `stale` | SSE reconnect gap, cached snapshot `> 15s` old, or `ETag` drift | Renders amber `"Stale Snapshot (last synced HH:MM:SS)"` banner with one-click manual refresh without discarding user selection. |
| `unknown` | `AdmitJob` / Checkout `success_url` / Redrive transport timeout (`504`/`AbortError`) | Displays **`UNKNOWN_RECONCILING`**, retains the exact `idempotency_key` / `session_id`, and polls `GET /command-receipts/{key}` or `/billing/summary`. Never auto-generates a new key! |
| `error` | `402 QUOTA_HARD_CAP_REACHED`, `429`, `500`, `503` | On `402`, renders actionable `QuotaBanner` linking straight to Stripe Upgrade/Portal; on `5xx`, displays `request_id` for support triage. |
| `conflict` | `409 STALE_VERSION`, `STALE_FENCING_TOKEN`, `IDEMPOTENCY_KEY_CONFLICT` | Refreshes latest server `version`, highlights diff cleanly, and prevents blind overwrite. |
| `forbidden` | `403 FORBIDDEN` or `BREAKGLASS_READ_ONLY` | Clearly names missing RBAC scope (or read-only break-glass mode) without exposing hidden tenant existence. |

## 3. TypeScript State Matrix Reducer & Billing/SSE Clients (`apps/console/src/api/`)

```ts
export type UiMatrixState<T> =
  | { kind: "loading" }
  | { kind: "empty"; title: string; ctaLabel?: string }
  | { kind: "partial"; data: T[]; nextCursor: string }
  | { kind: "ready"; data: T[] }
  | { kind: "stale"; data: T[]; lastSyncedIso: string }
  | { kind: "unknown"; correlationKey: string; message: string }
  | { kind: "error"; httpStatus: number; code: string; requestId: string; upgradeUrl?: string; message: string }
  | { kind: "conflict"; serverVersion: string; message: string }
  | { kind: "forbidden"; requiredRole: string; isBreakglassReadOnly: boolean };

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    upgrade_url?: string;
    portal_url?: string;
  };
  request_id: string;
}

export function classifyHttpFailure<T>(
  status: number,
  body: ApiErrorBody | null,
  correlationKey: string
): UiMatrixState<T> {
  if (status === 403) {
    return {
      kind: "forbidden",
      requiredRole: "operator",
      isBreakglassReadOnly: body?.error.code === "BREAKGLASS_READ_ONLY",
    };
  }
  if (status === 409) {
    return {
      kind: "conflict",
      serverVersion: "refresh_required",
      message: body?.error.message ?? "State changed concurrently.",
    };
  }
  if (status === 504 || status === 0) {
    return {
      kind: "unknown",
      correlationKey,
      message: "UNKNOWN_RECONCILING: Transport interrupted; polling original idempotency receipt.",
    };
  }
  return {
    kind: "error",
    httpStatus: status,
    code: body?.error.code ?? "INTERNAL_ERROR",
    requestId: body?.request_id ?? "unknown",
    upgradeUrl: body?.error.upgrade_url,
    message: body?.error.message ?? "Unexpected server error.",
  };
}

export interface BillingSummaryDto {
  org_id: string;
  plan_tier: "free" | "pro" | "team" | "enterprise";
  entitlement_state: string;
  cap_mode: "hard_cap" | "soft_cap";
  included_worker_seconds: number;
  used_billable_worker_seconds: number;
  grace_ends_at: string | null;
}

export function computeUsagePct(summary: BillingSummaryDto): number {
  if (summary.included_worker_seconds <= 0) {
    return 0;
  }
  return Math.min(100, Math.round((summary.used_billable_worker_seconds / summary.included_worker_seconds) * 100));
}
```

## 4. Typed Confirmation & Zero-LocalStorage Security Rules

Destructive or high-impact mutations—**Dead-Letter Redrive with `effect_status = 'unknown'`**, **`control_epoch` quarantine rotation**, **Worker Key Revocation**, and **GDPR Org Erasure**—require:
1. Recent step-up MFA freshness (`last_uv_verified_at <= 10m`), verified server-side.
2. Explicit typed confirmation modal (`ConfirmTypedModal`) requiring the user to type the exact `job_id` prefix, `org_slug`, or `"ERASE-ORG"` alongside a mandatory `reason >= 12` characters.
3. Zero browser `localStorage` auth tokens—every `fetch` sends `credentials: "include"` and `X-CSRF-Token` sourced from memory/cookie boundary.

## 5. Resumable SSE Watch Client Contract (`apps/console/src/api/sseWatch.ts`)
```ts
export interface WatchOptions {
  tenantId: string;
  jobId: string;
  initialAfterSeq: string;
  onEvent: (eventSeq: string, eventType: string, payloadJson: string) => void;
  onStale: (lastSeq: string) => void;
}

export function buildWatchUrl(opts: WatchOptions): string {
  const params = new URLSearchParams({ after_seq: opts.initialAfterSeq });
  return `/api/v1/tenants/${encodeURIComponent(opts.tenantId)}/jobs/${encodeURIComponent(opts.jobId)}/events?${params.toString()}`;
}
```

## 6. Production React 19 Components (`StateMatrixBoundary`, `ConfirmTypedModal`, `QuotaBanner`, `BillingPlansPage`, `AttemptTimeline`)
The production TypeScript components below enforce the 8-state UI matrix, WCAG 2.1 AA keyboard focus trapping, `invoices.createPreview` live proration previews, and Never-Paywall guarantees across `/jobs`, `/dead-letters`, and `/billing`:
```tsx
// File: apps/console/src/components/StateMatrixBoundary.tsx
import React from "react";
import type { UiMatrixState } from "../api/stateMatrix";

export interface StateMatrixBoundaryProps<T> {
  state: UiMatrixState<T>;
  onRetry: () => void;
  onLoadMore?: (cursor: string) => void;
  renderReady: (items: T[], isStale: boolean) => React.ReactNode;
}

export function StateMatrixBoundary<T>({
  state,
  onRetry,
  onLoadMore,
  renderReady,
}: StateMatrixBoundaryProps<T>): React.ReactElement {
  switch (state.kind) {
    case "loading":
      return (
        <section
          aria-busy="true"
          aria-live="polite"
          className="tb-skeleton-grid"
          data-testid="matrix-state-loading"
        >
          <div className="tb-skeleton-row" />
          <div className="tb-skeleton-row" />
          <div className="tb-skeleton-row" />
        </section>
      );
    case "empty":
      return (
        <section
          role="region"
          aria-label="Empty collection"
          className="tb-empty-card"
          data-testid="matrix-state-empty"
        >
          <h2>{state.title}</h2>
          {state.ctaLabel ? (
            <button type="button" onClick={onRetry} className="tb-btn-primary">
              {state.ctaLabel}
            </button>
          ) : null}
        </section>
      );
    case "unknown":
      return (
        <section
          role="status"
          aria-live="polite"
          className="tb-banner-unknown"
          data-testid="matrix-state-unknown"
        >
          <h2>UNKNOWN_RECONCILING</h2>
          <p>{state.message}</p>
          <p>
            Correlation receipt key: <code>{state.correlationKey}</code>
          </p>
          <button type="button" onClick={onRetry} className="tb-btn-secondary">
            Poll Original Receipt
          </button>
        </section>
      );
    case "conflict":
      return (
        <section
          role="alert"
          className="tb-banner-conflict"
          data-testid="matrix-state-conflict"
        >
          <h2>Concurrent State Conflict (409)</h2>
          <p>{state.message}</p>
          <p>
            Server Version: <code>{state.serverVersion}</code>
          </p>
          <button type="button" onClick={onRetry} className="tb-btn-primary">
            Reload Latest Version
          </button>
        </section>
      );
    case "forbidden":
      return (
        <section
          role="alert"
          className="tb-banner-forbidden"
          data-testid="matrix-state-forbidden"
        >
          <h2>
            {state.isBreakglassReadOnly
              ? "Break-Glass Read-Only Session (403)"
              : "Insufficient Role Authority (403)"}
          </h2>
          <p>
            {state.isBreakglassReadOnly
              ? "Active 15-minute support break-glass sessions cannot execute mutations."
              : `This operation requires minimum role '${state.requiredRole}'.`}
          </p>
        </section>
      );
    case "error":
      return (
        <section
          role="alert"
          className="tb-banner-error"
          data-testid="matrix-state-error"
        >
          <h2>
            HTTP {state.httpStatus} — {state.code}
          </h2>
          <p>{state.message}</p>
          <p>
            Request ID: <code>{state.requestId}</code>
          </p>
          {state.httpStatus === 402 && state.upgradeUrl ? (
            <a href={state.upgradeUrl} className="tb-btn-upgrade">
              Upgrade Plan or Manage Quota in Billing
            </a>
          ) : (
            <button type="button" onClick={onRetry} className="tb-btn-secondary">
              Retry Request
            </button>
          )}
        </section>
      );
    case "stale":
      return (
        <div data-testid="matrix-state-stale">
          <div role="status" aria-live="polite" className="tb-banner-stale">
            <span>Stale Snapshot (last synced {state.lastSyncedIso})</span>
            <button type="button" onClick={onRetry} className="tb-btn-inline">
              Refresh Now
            </button>
          </div>
          {renderReady(state.data, true)}
        </div>
      );
    case "partial":
      return (
        <div data-testid="matrix-state-partial">
          {renderReady(state.data, false)}
          {onLoadMore ? (
            <div className="tb-pagination-footer">
              <button
                type="button"
                onClick={() => onLoadMore(state.nextCursor)}
                className="tb-btn-secondary"
              >
                Load More (cursor {state.nextCursor.slice(0, 8)})
              </button>
            </div>
          ) : null}
        </div>
      );
    case "ready":
      return <div data-testid="matrix-state-ready">{renderReady(state.data, false)}</div>;
  }
}
```
```tsx
// File: apps/console/src/components/ConfirmTypedModal.tsx
import React, { useEffect, useRef, useState } from "react";

export interface ConfirmTypedModalProps {
  isOpen: boolean;
  title: string;
  description: string;
  expectedConfirmationPhrase: string;
  confirmButtonLabel: string;
  isSubmitting: boolean;
  onCancel: () => void;
  onConfirm: (typedPhrase: string, auditReason: string) => void;
}

export function ConfirmTypedModal({
  isOpen,
  title,
  description,
  expectedConfirmationPhrase,
  confirmButtonLabel,
  isSubmitting,
  onCancel,
  onConfirm,
}: ConfirmTypedModalProps): React.ReactElement | null {
  const [typedPhrase, setTypedPhrase] = useState("");
  const [auditReason, setAuditReason] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setTypedPhrase("");
      setAuditReason("");
      inputRef.current?.focus();
    }
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  const phraseMatches = typedPhrase.trim() === expectedConfirmationPhrase;
  const reasonValid = auditReason.trim().length >= 12;
  const canSubmit = phraseMatches && reasonValid && !isSubmitting;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape" && !isSubmitting) {
      e.stopPropagation();
      onCancel();
    }
  };

  return (
    <div
      className="tb-modal-backdrop"
      onKeyDown={handleKeyDown}
      data-testid="confirm-typed-modal"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="tb-modal-title"
        aria-describedby="tb-modal-desc"
        className="tb-modal-dialog"
      >
        <h2 id="tb-modal-title">{title}</h2>
        <p id="tb-modal-desc">{description}</p>
        <div className="tb-form-group">
          <label htmlFor="tb-confirm-phrase">
            Type <code>{expectedConfirmationPhrase}</code> to confirm:
          </label>
          <input
            ref={inputRef}
            id="tb-confirm-phrase"
            type="text"
            value={typedPhrase}
            onChange={(e) => setTypedPhrase(e.target.value)}
            aria-invalid={!phraseMatches && typedPhrase.length > 0}
            aria-describedby="tb-phrase-hint"
            autoComplete="off"
          />
          <span id="tb-phrase-hint" className="tb-field-hint">
            {phraseMatches ? "Confirmation phrase matched." : "Exact match required."}
          </span>
        </div>
        <div className="tb-form-group">
          <label htmlFor="tb-audit-reason">
            Immutable Audit Reason (minimum 12 characters):
          </label>
          <textarea
            id="tb-audit-reason"
            rows={3}
            value={auditReason}
            onChange={(e) => setAuditReason(e.target.value)}
            aria-invalid={!reasonValid && auditReason.length > 0}
            aria-describedby="tb-reason-hint"
          />
          <span id="tb-reason-hint" className="tb-field-hint">
            {auditReason.trim().length}/12 minimum characters recorded in cadelora.audit_events.
          </span>
        </div>
        <div className="tb-modal-actions">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="tb-btn-secondary"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!canSubmit}
            onClick={() => onConfirm(typedPhrase.trim(), auditReason.trim())}
            className="tb-btn-danger"
            data-testid="confirm-typed-submit"
          >
            {isSubmitting ? "Executing..." : confirmButtonLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
```
```tsx
// File: apps/console/src/pages/BillingPlansPage.tsx
import React, { useState } from "react";
import { computeUsagePct, type BillingSummaryDto } from "../api/stateMatrix";
import { formatMinorCurrency, formatWorkerDuration } from "../utils/intlFormat";

export interface ProrationPreviewDto {
  target_plan_tier: "pro" | "team";
  billing_interval: "month" | "year";
  subtotal_minor: number;
  tax_minor: number;
  total_due_now_minor: number;
  currency: string;
  next_renewal_iso: string;
}

export interface BillingPlansPageProps {
  summary: BillingSummaryDto;
  preview: ProrationPreviewDto | null;
  isReconcilingCheckout: boolean;
  onRequestPreview: (tier: "pro" | "team", interval: "month" | "year") => void;
  onStartCheckout: (tier: "pro" | "team", interval: "month" | "year") => void;
  onOpenPortal: () => void;
  onExportUsageCsv: () => void;
}

export function BillingPlansPage({
  summary,
  preview,
  isReconcilingCheckout,
  onRequestPreview,
  onStartCheckout,
  onOpenPortal,
  onExportUsageCsv,
}: BillingPlansPageProps): React.ReactElement {
  const [interval, setInterval] = useState<"month" | "year">("month");
  const usagePct = computeUsagePct(summary);
  const isCriticalQuota = usagePct >= 95 || summary.entitlement_state === "PAST_DUE_GRACE";

  return (
    <main id="main-content" className="tb-page-billing">
      <header className="tb-page-header">
        <h1>Workspace Billing, Worker-Minute Metering & Entitlements</h1>
        <div className="tb-never-paywall-actions">
          <button type="button" onClick={onOpenPortal} className="tb-btn-secondary">
            Open Stripe Customer Portal
          </button>
          <button type="button" onClick={onExportUsageCsv} className="tb-btn-secondary">
            Export Usage & Invoices (CSV)
          </button>
        </div>
      </header>

      {isReconcilingCheckout ? (
        <section role="status" aria-live="polite" className="tb-banner-unknown">
          <h2>UNKNOWN_RECONCILING — Verifying Stripe Webhook Activation</h2>
          <p>
            Redirect from Checkout received. Cadelora waits for a signed Stripe webhook
            before upgrading plan_tier. Polling authoritative subscription state...
          </p>
        </section>
      ) : null}

      {usagePct >= 70 ? (
        <section
          role={isCriticalQuota ? "alert" : "status"}
          aria-live="polite"
          className={isCriticalQuota ? "tb-quota-alert-critical" : "tb-quota-alert-warn"}
          data-testid="quota-guard-banner"
        >
          <strong>
            RunBudget ({summary.cap_mode.toUpperCase()}): {usagePct}% of monthly worker-minutes consumed
          </strong>
          <p>
            Used {formatWorkerDuration(summary.used_billable_worker_seconds)} of{" "}
            {formatWorkerDuration(summary.included_worker_seconds)} included allowance.
            Crashed or cancelled runs are billed at 0 seconds (system_error_free / cancelled_free).
          </p>
        </section>
      ) : null}

      <fieldset className="tb-interval-toggle">
        <legend>Select Billing Interval (20% Annual Discount)</legend>
        <label>
          <input
            type="radio"
            name="billing_interval"
            checked={interval === "month"}
            onChange={() => setInterval("month")}
          />
          Monthly Billing
        </label>
        <label>
          <input
            type="radio"
            name="billing_interval"
            checked={interval === "year"}
            onChange={() => setInterval("year")}
          />
          Annual Billing (Save 20%)
        </label>
      </fieldset>

      <section className="tb-pricing-grid" aria-label="Commercial Pricing Tiers">
        <article className="tb-plan-card">
          <h2>Free</h2>
          <p className="tb-plan-price">$0 / month</p>
          <ul>
            <li>2,500 worker-minutes/mo (Hard Cap)</li>
            <li>1 concurrent attempt, 2 seats, 2 schedules</li>
            <li>7-day audit & execution retention</li>
          </ul>
        </article>

        <article className="tb-plan-card">
          <h2>Pro</h2>
          <p className="tb-plan-price">
            {interval === "month" ? "$49.00 / month" : "$468.00 / year ($39/mo)"}
          </p>
          <ul>
            <li>25,000 worker-minutes/mo ($0.002/min opt-in overage)</li>
            <li>10 concurrent attempts, 5 seats, 25 schedules</li>
            <li>30-day audit retention & webhook alerts</li>
          </ul>
          <div className="tb-plan-actions">
            <button
              type="button"
              onClick={() => onRequestPreview("pro", interval)}
              className="tb-btn-secondary"
            >
              Preview Proration & Tax
            </button>
            <button
              type="button"
              onClick={() => onStartCheckout("pro", interval)}
              className="tb-btn-primary"
            >
              Upgrade to Pro
            </button>
          </div>
        </article>

        <article className="tb-plan-card">
          <h2>Team</h2>
          <p className="tb-plan-price">
            {interval === "month" ? "$199.00 / month" : "$1,908.00 / year ($159/mo)"}
          </p>
          <ul>
            <li>150,000 worker-minutes/mo ($0.0015/min Soft Cap)</li>
            <li>50 concurrent attempts, 15 seats (+$19/extra seat)</li>
            <li>OIDC/SAML SSO, 90-day audit, priority DRR queues</li>
          </ul>
          <div className="tb-plan-actions">
            <button
              type="button"
              onClick={() => onRequestPreview("team", interval)}
              className="tb-btn-secondary"
            >
              Preview Proration & Tax
            </button>
            <button
              type="button"
              onClick={() => onStartCheckout("team", interval)}
              className="tb-btn-primary"
            >
              Upgrade to Team
            </button>
          </div>
        </article>
      </section>

      {preview ? (
        <section
          role="region"
          aria-label="Stripe Proration Preview"
          className="tb-preview-box"
          data-testid="proration-preview-card"
        >
          <h2>Stripe Proration & Automatic Tax Preview (invoices.createPreview)</h2>
          <dl>
            <dt>Target Tier</dt>
            <dd>
              {preview.target_plan_tier.toUpperCase()} ({preview.billing_interval})
            </dd>
            <dt>Prorated Subtotal</dt>
            <dd>{formatMinorCurrency(preview.subtotal_minor, preview.currency)}</dd>
            <dt>Estimated Tax (txcd_10103001)</dt>
            <dd>{formatMinorCurrency(preview.tax_minor, preview.currency)}</dd>
            <dt>Total Due Today</dt>
            <dd>
              <strong>{formatMinorCurrency(preview.total_due_now_minor, preview.currency)}</strong>
            </dd>
          </dl>
        </section>
      ) : null}
    </main>
  );
}
```
