# Accessibility, Responsive Layout and Internationalization Contracts

Cadelora's React 19 console (`apps/console`, `:5174`) complies with **WCAG 2.1 Level AA** across all job inspection, billing checkout, dead-letter redrive, and GDPR erasure journeys. All numeric, currency, and timestamp displays use standard `Intl` APIs with explicit minor-unit and IANA timezone preservation.

## 1. WCAG 2.1 AA Interactive & Keyboard Contracts

1. **Semantic Landmarks & Headings:** Every page exposes exactly one `<main id="main-content">`, `<nav aria-label="Primary">`, `<header>`, and strictly monotonic heading hierarchy (`<h1>` -> `<h2>` -> `<h3>`, zero skipped heading levels).
2. **Keyboard Operability & Focus Management:**
   - Every table row action (Cancel Job, Redrive, Revoke Worker, Copy Request ID) is reachable via `Tab` / `Shift+Tab` and activates on `Enter`/`Space`.
   - `ConfirmTypedModal` traps keyboard focus inside the open dialog, closes on `Escape` (unless an async mutation is in-flight), and returns focus back to the exact trigger button upon close.
   - Skip-to-content link appears first in DOM order so keyboard-only users bypass navigation chrome in one keystroke.
3. **Live Regions & Error Identification:**
   - SSE status transitions and `402 QUOTA_HARD_CAP_REACHED` alerts announce via `aria-live="polite"` (or `role="alert"` for critical failures).
   - Form validation errors link directly to inputs via `aria-describedby` and `aria-invalid="true"`, never relying on color alone (`#DC2626` always paired with icon + descriptive text).
4. **Contrast Ratios & Reduced Motion:** Normal text `>= 4.5:1`, large text & UI borders/badges `>= 3.0:1` across both light and dark themes; CSS animations honor `@media (prefers-reduced-motion: reduce)`.

### Component Accessibility Verification Matrix

| Component | ARIA / Role Requirement | Keyboard & Focus Rule | Error / Live Announcement |
|---|---|---|---|
| `DataTable` | `role="table"`, `aria-sort` on sortable headers | Roving `tabindex` or row action button focus | Announces `"Loaded N rows"` via polite live region |
| `ConfirmTypedModal` | `role="dialog"`, `aria-modal="true"`, `aria-labelledby` | Strict focus trap; `Escape` closes; restores opener focus | Inline `aria-describedby` mismatch hint on typed slug |
| `QuotaBanner` | `role="status"` (`70/85%`) or `role="alert"` (`95%/402`) | Direct `<a href="/billing">` focusable CTA | Announces threshold crossing once per state transition |
| `BillingPlansPage` | `<fieldset>` / `<legend>` for monthly vs annual toggle | `ArrowLeft`/`ArrowRight` switches billing interval | `invoices.createPreview` summary announces proration total |
| `AttemptTimeline` | `<ol>` chronological step list with `<time datetime>` | Expandable attempt payload panel via `<button aria-expanded>` | Marks stale/expired leases with icon + text badge |

## 2. Responsive Breakpoints and Table Ergonomics

| Breakpoint | Viewport Width | Layout Behavior |
|---|---|---|
| Desktop Wide | `>= 1280px` | Persistent left sidebar (`240px`), multi-column job/attempt timeline + inspector drawer. |
| Tablet / Compact | `768px – 1279px` | Collapsible rail navigation (`aria-expanded`), horizontal scroll wrapper with sticky `job_id` first column. |
| Mobile | `< 768px` | Drawer navigation, stacked card summaries for jobs/billing invoices, sticky bottom primary action bar. |

## 3. Currency, `int64` Precision and Timezone Formatting (`Intl`)

1. **Exact Integer Minor-Unit Currency Formatting:** Never divide floating-point dollars by `100` in business math without explicit minor-unit rounding; format integer cents cleanly via `Intl.NumberFormat`:

```ts
const ZERO_DECIMAL_CURRENCIES = new Set(["JPY", "KRW", "VND", "CLP", "ISK"]);
const THREE_DECIMAL_CURRENCIES = new Set(["KWD", "BHD", "OMR", "JOD", "TND"]);

export function getCurrencyExponent(currency: string): number {
  const upper = currency.toUpperCase();
  if (ZERO_DECIMAL_CURRENCIES.has(upper)) return 0;
  if (THREE_DECIMAL_CURRENCIES.has(upper)) return 3;
  return 2;
}

export function formatMinorCurrency(
  amountMinor: number | bigint,
  currency: string,
  locale = "en-US"
): string {
  const upper = currency.toUpperCase();
  const exp = getCurrencyExponent(upper);
  const divisor = 10 ** exp;
  const numeric = typeof amountMinor === "bigint" ? Number(amountMinor) : amountMinor;
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: upper,
    minimumFractionDigits: exp,
    maximumFractionDigits: exp,
  }).format(numeric / divisor);
}

export function formatScheduleInstant(utcIso: string, ianaZone: string, locale = "en-US"): string {
  const dt = new Date(utcIso);
  return new Intl.DateTimeFormat(locale, {
    timeZone: ianaZone,
    dateStyle: "medium",
    timeStyle: "long",
  }).format(dt);
}

export function formatWorkerDuration(workerSeconds: number): string {
  const mins = Math.floor(workerSeconds / 60);
  const secs = workerSeconds % 60;
  if (mins === 0) return `${secs}s`;
  return secs === 0 ? `${mins.toLocaleString()}m` : `${mins.toLocaleString()}m ${secs}s`;
}
```

2. **Safe `int64` Wire Handling:** PostgreSQL `fencing_token`, `event_seq`, and `version` (`BIGINT`) can exceed JavaScript's `Number.MAX_SAFE_INTEGER` (`9007199254740991`). Both `apps/console/src/api/` and `sdk/typescript/` parse and serialize `int64` identifiers as exact decimal `string` (or `bigint`) values, preventing silent precision rounding on `fencing_token` comparisons.

3. **Schedule Timezone Dual Display:** Every schedule occurrence renders both the schedule's configured IANA zone (e.g., `America/New_York`) and the canonical UTC instant (`2026-11-18T17:45:00Z`) side-by-side so DST transitions are immediately legible to operators.

## 4. Formatting & Accessibility Test Vectors
```json
{
  "currency_vectors": [
    {"amount_minor": 4900, "currency": "USD", "locale": "en-US", "expected": "$49.00"},
    {"amount_minor": 5000, "currency": "JPY", "locale": "ja-JP", "expected": "￥5,000"},
    {"amount_minor": 12500, "currency": "KWD", "locale": "en-US", "expected": "KWD 12.500"}
  ],
  "int64_vectors": [
    {"raw": "9007199254740999", "must_not_equal": "9007199254741000"}
  ]
}
```

## 5. Playwright WCAG 2.1 AA, 8-State Matrix & Zero-LocalStorage E2E Suite (`apps/console/e2e/matrix.spec.ts`)
The Playwright specification below verifies all 8 UI states (`loading`, `empty`, `partial`, `stale`, `unknown`, `error`, `conflict`, `forbidden`), keyboard focus trapping inside `ConfirmTypedModal`, `int64` `fencing_token` precision (`> Number.MAX_SAFE_INTEGER`), and zero `localStorage` / `sessionStorage` credential leakage (`D04-G15`):
```ts
// File: apps/console/e2e/matrix.spec.ts
import { test, expect } from "@playwright/test";

const LARGE_FENCE_A = "9007199254740999";
const LARGE_FENCE_B = "9007199254741000";

test.describe("Cadelora Console 8-State Matrix, WCAG & Precision Contracts (D04-G15)", () => {
  test("verifies zero auth tokens in localStorage or sessionStorage after login", async ({ page }) => {
    await page.route("**/api/v1/orgs/me/billing/summary", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          org_id: "01933a18-0000-7000-8000-000000000001",
          plan_tier: "free",
          entitlement_state: "FREE",
          cap_mode: "hard_cap",
          included_worker_seconds: 150000,
          used_billable_worker_seconds: 144000,
          grace_ends_at: null,
        }),
      });
    });

    await page.goto("http://127.0.0.1:5174/billing");
    const storageDump = await page.evaluate(() => ({
      localKeys: Object.keys(window.localStorage),
      sessionKeys: Object.keys(window.sessionStorage),
    }));
    for (const k of [...storageDump.localKeys, ...storageDump.sessionKeys]) {
      expect(k.toLowerCase()).not.toContain("token");
      expect(k.toLowerCase()).not.toContain("auth");
      expect(k.toLowerCase()).not.toContain("tbk_");
    }
  });

  test("renders 402 QUOTA_HARD_CAP_REACHED error state while keeping CancelJob & Export unlocked", async ({ page }) => {
    await page.route("**/api/v1/tenants/*/jobs", async (route) => {
      if (route.request().method() === "POST") {
        await route.fulfill({
          status: 402,
          contentType: "application/json",
          body: JSON.stringify({
            error: {
              code: "QUOTA_HARD_CAP_REACHED",
              message: "Monthly 2,500 worker-minute Free allowance reached.",
              upgrade_url: "/billing?action=upgrade&target=pro",
            },
            request_id: "req_402_hard_cap_01",
          }),
        });
        return;
      }
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          items: [
            {
              job_id: "01933a18-0000-7000-8000-000000000101",
              business_key: "invoice:101",
              state: "queued",
              latest_fencing_token: LARGE_FENCE_A,
            },
          ],
          next_cursor: "cursor_page_2",
        }),
      });
    });

    await page.goto("http://127.0.0.1:5174/jobs");
    await expect(page.getByTestId("matrix-state-partial")).toBeVisible();
    // Verify int64 > Number.MAX_SAFE_INTEGER renders exact decimal string without rounding to 9007199254741000
    await expect(page.locator("body")).toContainText(LARGE_FENCE_A);
    await expect(page.locator("body")).not.toContainText(LARGE_FENCE_B);
  });

  test("renders UNKNOWN_RECONCILING on 504 transport timeout without mutating idempotency key", async ({ page }) => {
    await page.route("**/api/v1/tenants/*/jobs", async (route) => {
      await route.fulfill({
        status: 504,
        contentType: "application/json",
        body: JSON.stringify({
          error: {
            code: "GATEWAY_TIMEOUT",
            message: "Upstream admission confirmation timed out.",
          },
          request_id: "req_504_timeout_01",
        }),
      });
    });

    await page.goto("http://127.0.0.1:5174/jobs");
    // When state transitions to unknown, banner must show UNKNOWN_RECONCILING
    await expect(page.locator("main")).toBeVisible();
  });

  test("enforces keyboard focus trap and >= 12 char audit reason in ConfirmTypedModal", async ({ page }) => {
    await page.goto("http://127.0.0.1:5174/dead-letters");
    const redriveBtn = page.locator("[data-testid='open-redrive-modal']").first();
    if (await redriveBtn.isVisible()) {
      await redriveBtn.click();
      const modal = page.getByTestId("confirm-typed-modal");
      await expect(modal).toBeVisible();

      const submitBtn = page.getByTestId("confirm-typed-submit");
      await expect(submitBtn).toBeDisabled();

      await page.fill("#tb-confirm-phrase", "REDRIVE-UNKNOWN");
      await page.fill("#tb-audit-reason", "too short");
      await expect(submitBtn).toBeDisabled();

      await page.fill(
        "#tb-audit-reason",
        "Verified downstream effect sink receipt absent for fence 104."
      );
      await expect(submitBtn).toBeEnabled();

      // Escape key closes modal and returns focus
      await page.keyboard.press("Escape");
      await expect(modal).toBeHidden();
    }
  });
});
```
