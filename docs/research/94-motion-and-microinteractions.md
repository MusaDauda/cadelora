# Motion, Micro-interactions & Transitions — Extracted Evidence

Research date: 2026-12-16. Companion to `../design/COLOR-SYSTEM.md` and `99-master-design-synthesis.md`.
**Method:** `tools/extract-motion.mjs` — fetched 14 competitor/reference sites' CSS and extracted transition/animation durations, `cubic-bezier` easings, `@keyframes` names, and motion custom properties. Plus Mobbin screen research (Part 2 §17 command palettes, §8 empty states, §9 webhooks toasts) for *where* motion appears.

---

## 1. What the industry actually ships (measured)

| Metric | Evidence across 14 sites | Cadelora token |
|---|---|---|
| **Default micro transition** | `.15s` is the near-universal default (`--default-transition-duration: .15s` on Vercel, PlanetScale, Supabase, Railway, Render, Resend, Clerk, Fly, Trigger.dev, Neon, CodeRabbit) | `--dur-micro: 150ms` |
| Hover/focus micro | 80–150ms (Clerk ships 80ms; CodeRabbit 120–150ms) | `--dur-hover: 120ms` |
| Controls / chips / tabs | 200–250ms | `--dur-control: 200ms` |
| Overlays (modal, drawer, popover, toast) | 250–350ms (Trigger.dev `--cc-modal-transition-duration: .35s`; Dub dialog 300ms; Render accordion) | `--dur-overlay: 280ms` |
| Large / layout / page | 400–500ms | `--dur-page: 420ms` |
| **Standard ease** | `cubic-bezier(0.4, 0, 0.2, 1)` — most frequent easing on the web (PlanetScale's own default!) | `--ease-standard` |
| **Enter ease (swift-out)** | `cubic-bezier(0.16, 1, 0.3, 1)` — Vercel, Dub, Trigger.dev, Render, Neon | `--ease-out-expo` |
| **Exit ease** | `cubic-bezier(0.4, 0, 1, 1)` / `cubic-bezier(0, 0, 0.2, 1)` | `--ease-out` / `--ease-in` |
| Spring-ish | `cubic-bezier(0.23, 1, 0.32, 1)` (Fly, CodeRabbit), `cubic-bezier(0.175, 0.885, 0.32, 1.1)` (Clerk — slight overshoot) | use sparingly for drag/confirm |

## 2. Keyframe vocabulary the industry actually uses (from `@keyframes` extraction)

- **Enter/exit:** `fade-in`, `fade-out`, `slide-in-from-right` (drawer), `slideUpAndFade` / `slideDownAndFade` (radix popovers/tooltips), `dialog-in` / `popover-in` (Dub), `overlayContentShow`.
- **Disclosure:** `accordion-slide-down` / `accordion-slide-up` (Render, Trigger.dev).
- **Feedback:** `rejected-shake` (Resend — form error), `flash` (Railway), `shine` / `shimmer` / `text-shimmer` (loading + AI states), `pulse` / `ping` (live indicator), `spin` (loading).
- **Status:** `opacity-pulse`, `pulse`, `breathe` (Hatchet), `dot-cycle`.

## 3. Where motion belongs in Cadelora (grounded in Mobbin + this data)

| Surface | Motion | Duration / curve |
|---|---|---|
| Hover / focus ring / row tint | color + ring only; **no movement** | 120ms `--ease-standard` |
| Button press | 1px translate-y + brightness (≤ 0.98 scale) | 90ms out, 150ms back |
| Status chip state change (e.g. Queued→Running→Succeeded) | cross-fade color, **no layout shift**; live dot pulses only while `Running` | 200ms standard; pulse 2s infinite (static text under reduced-motion) |
| SSE live pill | dot pulse (`opacity-pulse`); `Reconnecting` = amber steady (no blink — avoids anxiety) | pulse 2s |
| Toast / receipt | slide-in from bottom-right 12px + fade; auto-dismiss 5s with pause-on-hover | 220ms `--ease-out-expo` in / 160ms out |
| Drawer / slide-over (attempt detail, redrive preview) | slide-in-from-right 16px + fade; backdrop fades 160ms | 280ms `--ease-out-expo` in / 200ms `--ease-in` out |
| Modal (typed-confirm, proration preview) | fade + 4px scale from 0.98 (never bounce) | 200ms in / 150ms out |
| Popover / dropdown / command palette | fade + 4px slide from trigger side | 150ms out |
| Skeleton loading | shimmer sweep 1.6s linear infinite; respects reduced-motion (static gray) | 1.6s |
| Attempt/fence timeline new event | new row fades in + 4px rise; "3 new events ↓" pill slides up | 240ms out-expo |
| Log viewer new lines | appear instantly when Live (no per-line animation — terminal semantics); "jump to latest" pill animates | 150ms |
| Error validation | input border → oxide + **shake once** (4px, 240ms) + inline message (never color alone) | 240ms |
| Destructive confirm | confirm button enables with color fill transition; no shake on disabled | 150ms |
| Page/route change | none (instant). Content swap = 120ms fade only. | 120ms |

**Hard rules**
1. **Reduced motion:** `@media (prefers-reduced-motion: reduce)` → all transforms/shimmer/pulse become instant or static; nothing informational is conveyed by motion alone.
2. **Never animate layout-affecting properties** (height/width/top/left) except accordion (grid-template-rows / transform with measured height); prefer `transform` + `opacity`.
3. **No animation on data tables while streaming** (rows arriving) — avoids the "slot machine" effect; only fade new rows in place.
4. **No looping decoration** anywhere (no float/marquee/breathe on console surfaces — those are marketing-only).
5. **Motion must not delay input** — interactive feedback starts on `pointerdown`/`focus` (≤ 50ms perceived).

## 4. Token block (drop-in CSS)

```css
:root {
  --dur-hover: 120ms;
  --dur-micro: 150ms;
  --dur-control: 200ms;
  --dur-overlay: 280ms;
  --dur-page: 420ms;
  --ease-standard: cubic-bezier(0.4, 0, 0.2, 1);
  --ease-out: cubic-bezier(0, 0, 0.2, 1);
  --ease-in: cubic-bezier(0.4, 0, 1, 1);
  --ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-spring: cubic-bezier(0.23, 1, 0.32, 1);
  --transition-color: color var(--dur-micro) var(--ease-standard),
                      background-color var(--dur-micro) var(--ease-standard),
                      border-color var(--dur-micro) var(--ease-standard);
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }
}
```
