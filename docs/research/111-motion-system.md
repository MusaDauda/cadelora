# Cadelora Motion System — Spec v1.0

**Status:** Definitive motion spec for the Cadelora console.
**Date:** 2026-12-16
**Supersedes:** nothing. Consolidates and extends `94-motion-and-microinteractions.md`, `95-mobbin-motion-animations.md`, and `design/COLOR-SYSTEM.md` §5.
**Companion preview:** `design/cadelora-motion-preview.html` (interactive, reduced-motion toggle, dark/light).
**Scope:** Product console, settings, onboarding, customer portal. Marketing site may use richer motion; this spec is what ships inside the product.

---

## 0. The one-paragraph version

Cadelora's motion is **quiet, fast, and directional**. Every animation answers a question the operator just asked: *did my click land, where did this panel come from, is this run still alive, what changed?* Hover and focus are color-only (120ms). Controls settle in 150–200ms. Overlays enter with a swift-out curve at 280ms and leave faster than they arrived. Keyboard-initiated and high-frequency surfaces (command palette, tab arrows, list navigation, log lines) do not animate. Status motion is semantic: only a `Running` dot pulses (2s), and it stops the moment the run ends. Everything collapses cleanly under `prefers-reduced-motion` to opacity/color changes, and nothing informational is carried by motion alone.

---

## 1. Research basis (what we measured and observed)

### 1.1 Measured on real sites (from `94`, `tools/extract-motion.mjs`)

| Signal | Evidence | What Cadelora takes |
|---|---|---|
| Universal default micro-transition | `.15s` on Vercel, PlanetScale, Supabase, Railway, Render, Resend, Clerk, Fly, Trigger.dev, Neon, CodeRabbit | `--dur-micro: 150ms` |
| Fastest hover feedback | Clerk ships `80ms`; CodeRabbit `120–150ms` | `--dur-hover: 120ms` (fast enough, still perceivable) |
| Control / chip / tab | 200–250ms | `--dur-control: 200ms` |
| Overlays | Trigger.dev modal `350ms`; Dub dialog `300ms`; most 250–350ms | `--dur-overlay: 280ms` |
| Large / layout | 400–500ms | `--dur-page: 420ms` (used rarely) |
| Most common easing | `cubic-bezier(0.4, 0, 0.2, 1)` — also PlanetScale's default | `--ease-standard` |
| Enter easing | `cubic-bezier(0.16, 1, 0.3, 1)` — Vercel, Dub, Trigger.dev, Render, Neon | `--ease-out-expo` |
| Exit easing | `cubic-bezier(0.4, 0, 1, 1)` / `cubic-bezier(0, 0, 0.2, 1)` | `--ease-in` / `--ease-out` |
| Spring-ish | `cubic-bezier(0.23, 1, 0.32, 1)` (Fly, CodeRabbit); Clerk uses slight overshoot | `--ease-spring` — **no visible overshoot** in console |

### 1.2 Observed patterns on reference consoles

Durations below are the ones those products actually ship or that are visible in their interaction patterns; where a value is an observation rather than an extracted number it is marked *(obs.)*.

| Product | Pattern worth copying | Pattern to avoid |
|---|---|---|
| **Linear** | 120–200ms everywhere; instant keyboard surfaces; sidebar active = fill + hairline, no movement; progress bars ease `transform` only; command menu opens in one frame *(obs.)* | Occasional scale-in on cards — too playful for dense tables |
| **Vercel** | `150ms` default; underline tab indicator is a shared-layout slide; toasts bottom-right; zero route animation; dropdowns 150ms from trigger | Layout-animated tabs caused dropped frames under load → they moved to CSS; we use CSS transform indicator |
| **Stripe** | Calm 200ms fades, charts animate once on mount (300–400ms) *(obs.)*; dense tables have no hover motion | Long staggered card entrances on dashboard |
| **Raycast** | **No open/close animation on the command palette**; hover bg ~100ms; instant selection highlight | Animated palette = feels broken at keyboard speed |
| **Arc** | Sidebar hover 150ms; soft spring on tab switching *(obs.)* | Springy tab bounce — wrong for enterprise |
| **Notion** | 120ms hover, instant page changes, command menu ~150ms fade | Block-level layout animation (causes reflow) |
| **Height** | 100–150ms hover, instant filter pills, 150ms status toggle *(obs.)* | Aggressive view-transition choreography |
| **Figma** | 150ms hover, 200ms panel slide; multiplayer cursors spring | Cursor springs are collaborative-only |
| **Framer** | 200–300ms polished marketing motion | Anything above 300ms in a tool UI |
| **Modal** | Drawer 300ms slide, command palette 150ms | Heavy blur/backdrop filters |
| **Railway** | `150ms` default; deploy log "flash" keyframe; building status pulse | Flash on every log line (visual noise) |
| **Supabase** | `150ms` default, 200ms dropdowns, simple toasts | — |
| **Retool** | 150ms controls, table row selection tint, 250ms drawers *(obs.)* | Dense property panels that slide on every selection |
| **Datadog** | 150–200ms, live-tail pulse, chart transitions ~300ms *(obs.)* | Blinking alerts; continuous dashboard animation |
| **Sentry** | 150–200ms, new issue stream fades in place, no row movement | Row "slot machine" on live streams |
| **PostHog** | 150ms controls; slightly playful tone in marketing | Playful bounce in console |
| **Attio** | 150–200ms, crisp hover, command palette 150ms fade | — |
| **Cron / Notion Calendar** | Instant view switch, minimal chrome motion; drag snaps | Long view-transition wipes |

### 1.3 Mobbin (state patterns)

Mobbin captures are stills, so they establish **what surfaces exist and what intermediate state looks like**; timings come from §1.1 and `95`.

- **Toast / receipt:** Square and Laravel Cloud both use a bottom-center dark pill with a leading status icon, a close `×`, and a **thin countdown line along the bottom edge** ([Square](https://mobbin.com/screens/33520ce1-1c8b-4e94-8f45-946f785b8b23), [Laravel Cloud](https://mobbin.com/screens/684ce324-959b-4d75-8602-316048037ee3)). Cadelora adopts this as the receipt pattern (5s timer made visible, pauses on hover/focus).
- **Drawer:** Klaviyo and Maze use a right slide-over with a dimmed scrim, sticky footer, `×`/Esc dismissal ([Klaviyo](https://mobbin.com/screens/6abc652e-fed3-415b-8935-4a6432dd70e1), [Maze](https://mobbin.com/screens/98c5699d-743b-49c3-9523-f3f3511c0962)).
- **Skeleton:** Square mirrors the final table column-for-column; Midday mirrors card anatomy ([Square](https://mobbin.com/screens/09371ef3-f0d0-4fc9-8ab1-607ab3d0e4ab), [Midday](https://mobbin.com/screens/2eb9ba1f-d0e6-44c9-a6b9-c5b498a4e625)). Skeletons must be layout-preserving — no content jump when data lands.
- **Command palette (spot check):** Dovetail and Tines show a single centered search sheet with grouped results and a shortcut hint row; the sheet is visually stable and the list selection is a flat tint — consistent with a fade-only open.
- **Marketing-only:** Webflow scroll-parallax, MANA "press space to jump", Framer Motion showcases. None of this enters the console.

---

## 2. Principles

1. **Motion explains change; it never decorates it.** Every animation must pass the purpose test: feedback, spatial continuity, state indication, or preventing a jarring cut. If the answer is "it looks nice", it doesn't ship.
2. **Frequency decides animation.** 100+×/day (command palette, keyboard shortcuts, list navigation, log lines): **no animation**. Tens of times/day (hover, row selection): **color only, ≤120ms**. Occasional (drawer, modal, toast): **standard animation**. Rare (empty state, onboarding): a little more care is allowed, never bounce.
3. **Fast in, faster out.** Entrances use `--ease-out-expo` (swift start, long settle). Exits use `--ease-in` at ~70% of the enter duration. Hover/color uses `--ease-standard`. Progress uses `linear`.
4. **Direction is information.** Drawers come from the right and return right. Popovers scale from their trigger (`transform-origin: var(--transform-origin)`). Toasts rise from the bottom edge and leave the same way. Modals stay centered. Nothing teleports or appears from `scale(0)`.
5. **Only `transform`, `opacity`, and color.** No animated `height`, `width`, `top`, `left`, `margin`, or `padding` (accordion uses `grid-template-rows`; meters use `scaleX`). Layout must not move while the user is reading.
6. **Motion never delays input.** Feedback starts on `pointerdown`/`:active`/`:focus-visible` (perceived ≤50ms). Press states are 90ms. No animation is allowed to block the next keystroke or click; overlays are interruptible and can be re-triggered mid-flight.
7. **Status motion is semantic.** Only `Running` pulses (2s opacity). `Retry` is steady amber, `Reconnecting` is steady amber, `Succeeded`/`Failed`/`Unknown` are static. No looping decoration anywhere in the console.
8. **Reduced motion is a first-class mode, not an afterthought.** Movement, shimmer, pulse, count-ups, and stagger collapse to instant or static; opacity/color transitions remain. The same state is always legible from text, icon, and layout.
9. **Keyboard is sacred.** Keyboard-initiated changes (palette open, tab arrow navigation, list highlight, theme switch) do not animate transforms. Only opacity (≤120ms) or nothing.
10. **Restraint compounds.** One small, correctly placed detail (a 1px press, a 4px popover lift, a 12px toast rise) repeated across 147 screens feels like quality. Ten flashy ones feel like a demo.

---

## 3. Motion tokens

Drop-in CSS (also embedded in the preview). Names are stable; do not introduce one-off durations in components.

```css
:root {
  /* Durations */
  --dur-instant: 0ms;
  --dur-hover: 120ms;      /* hover, focus, row tint, selection */
  --dur-micro: 150ms;      /* popovers, tooltips, color/control state, palette fade */
  --dur-control: 200ms;    /* tabs, chips, switches, modal enter, status crossfade */
  --dur-overlay: 280ms;    /* drawer, modal scrim choreography, meter settle */
  --dur-page: 420ms;       /* route content swap (rare), chart first mount */
  --dur-toast-in: 220ms;
  --dur-toast-out: 160ms;
  --dur-tooltip: 125ms;
  --dur-press: 90ms;       /* :active down */
  --dur-count: 800ms;      /* number count-up (600–900ms) */
  --dur-pulse: 2000ms;     /* live dot, infinite */
  --dur-shimmer: 1600ms;   /* skeleton sweep, infinite */
  --dur-spin: 700ms;       /* spinner rotation, infinite */

  /* Easings */
  --ease-standard: cubic-bezier(0.4, 0, 0.2, 1);   /* color, hover, tabs, layout-light state */
  --ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);  /* entrances: drawer, modal, popover, toast, press release */
  --ease-out: cubic-bezier(0, 0, 0.2, 1);          /* exits, small fades */
  --ease-in: cubic-bezier(0.4, 0, 1, 1);           /* exits that leave the screen */
  --ease-spring: cubic-bezier(0.23, 1, 0.32, 1);   /* drag/drop settle, confirm fill — no overshoot */
  --ease-linear: linear;                           /* progress, countdown, shimmer, spinner */
}
```

### 3.1 Distances, scales, and stagger

| Movement | Value | Used by |
|---|---|---|
| Press | `scale(0.98)` primary buttons, `scale(0.96)` icon buttons, `translateY(1px)` optional | buttons, icon buttons, row checkboxes |
| Popover / dropdown / menu | `translateY(4px)` (or `-4px` from top) + `scale(0.98)` → `1`, origin at trigger | popover, notification panel, select, menu |
| Tooltip | `scale(0.97)` + `3px` toward trigger | tooltips |
| Modal | `translateY(4px)` + `scale(0.98)` → `1` (centered origin) | dialogs, typed confirm |
| Drawer | panel `translateX(100%)` → `0`; scrim opacity `0 → 1` | attempt detail, replay preview, non-renewal |
| Toast | `translateY(12px)` in, `translateY(6px)` out | receipt, settings saved |
| New timeline event | `translateY(4px)` + fade | attempt/fence timeline, "3 new events ↓" pill |
| Meter / bar | `scaleX(0 → value)`, origin left | progress, usage meters, chart bars (`scaleY`) |
| Stagger | `16ms` per item, max 5 items, first mount only | KPI tiles, chart bars, onboarding checklist — **never** tables, lists, or keyboard surfaces |

### 3.2 Springs (JS / Motion / Framer only)

CSS is the default. When a spring is genuinely needed (drag, interruptible gesture, drawer with swipe-to-dismiss), use these and keep overshoot ≤2%:

| Spring | stiffness | damping | mass | Feel |
|---|---|---|---|---|
| `ui-standard` | 420 | 38 | 0.8 | Crisp, settles ~260ms, no visible overshoot — replaces 200–280ms transitions |
| `ui-overlay` | 380 | 40 | 0.9 | Drawer/modal with interruption, settles ~320ms |
| `drag` | 320 | 30 | 1.0 | Drag release / reorder settle; small overshoot allowed |

No spring with visible bounce (damping ratio < 0.8) ships in the console. Bounce is a marketing-surface choice.

### 3.3 Semantic motion aliases

| Alias | Composition | Example |
|---|---|---|
| `--motion-hover` | `background-color, color, border-color 120ms standard` | sidebar item, table row |
| `--motion-control` | `background-color, border-color, color 150ms standard` | buttons, inputs, chips |
| `--motion-enter` | `opacity 200ms out-expo, transform 200ms out-expo` | modal, popover |
| `--motion-overlay-enter` | `opacity 200ms out-expo, transform 280ms out-expo` | drawer |
| `--motion-exit` | `opacity 150ms ease-in, transform 150ms ease-in` | overlays closing |
| `--motion-press` | `transform 90ms ease-out` (release: `transform 160ms out-expo`) | buttons |

---

## 4. Component interaction specs

Format: **Trigger → animation → duration/easing → reduced-motion fallback.**
Reduced-motion fallback applies both to `@media (prefers-reduced-motion: reduce)` and to the in-app "Reduce motion" preference (persisted, default = system).

### 4.1 Navigation — page, sidebar, topbar

| # | Surface | Trigger | Animation | Duration · Easing | Reduced motion |
|---|---|---|---|---|---|
| 1.1 | **Route change** | Navigate between Runs / Queues / Workers | No exit animation. Old content swaps, new content fades in; page header stays anchored. No slide, no wipe, no progress bar. | `120ms · ease-out` (opacity only) | Instant swap |
| 1.2 | **Sidebar item hover** | Pointer over nav row | Background tint `--hover-tint`, icon + label `--ink2 → --ink`. **No movement, no scale.** | `120ms · standard` | Instant color |
| 1.3 | **Sidebar active** | Select nav row | Active fill `--card` + inset hairline; optional 2px left indicator `scaleY(0 → 1)` from center; label weight 600. Text color 120ms. | `200ms · out-expo` (indicator), `120ms · standard` (color) | Color only, no indicator animation |
| 1.4 | **Sidebar collapse** (if shipped) | Toggle | Width changes via grid track `200ms standard`; labels fade out `100ms`; no per-item stagger. | `200ms · standard` | Instant |
| 1.5 | **Topbar search trigger** | Hover / focus / click | Border `--hairline → --bstrong`; shortcut `kbd` stays fixed. Click opens command palette (§4.6). | `150ms · standard` | Same |
| 1.6 | **Topbar icon button** | Hover / press | Hover bg `--hover-tint` 120ms; press `scale(0.96)` 90ms, release 160ms out-expo. | `120ms` / `90ms · ease-out` | Hover color only; no scale |
| 1.7 | **Workspace / env switcher** | Open | Popover from trigger, origin top-left (§4.5). | `150ms · out-expo` | Fade 120ms |
| 1.8 | **Notification bell** | New notification arrives | Badge dot scales `0.9 → 1` + fades in; no bounce. Bell does not shake. | `150ms · out-expo` | Fade only |

### 4.2 Buttons, inputs, toggles

| # | Surface | Trigger | Animation | Duration · Easing | Reduced motion |
|---|---|---|---|---|---|
| 2.1 | **Primary / ghost button hover** | Pointer over | Background / border color shift; ghost gets `--hover-tint`. No lift, no shadow grow, no icon nudge. | `150ms · standard` | Instant color |
| 2.2 | **Button press** | `pointerdown` / `:active` | `scale(0.98)` (icon-only `0.96`). Down 90ms; release back to 1 over 160ms out-expo. Applies to any pressable element (rows' checkbox, chips). | `90ms · ease-out` / `160ms · out-expo` | No scale; darker pressed tint only |
| 2.3 | **Button loading** | Click async action | Label crossfades to spinner + "Replaying…"; **button width is locked** (min-width measured before swap, no width animation). Spinner rotates 700ms linear. | `120ms · standard` (swap) | Spinner replaced by static "Working…" text or static glyph |
| 2.4 | **Button success** | Action resolves | Spinner → check glyph 150ms; label returns to idle after 1.6s; toast carries the receipt. | `150ms · out-expo` | Instant swap |
| 2.5 | **Button disabled** | State change | Opacity `1 → .45`, no transform, no pointer feedback. Disabled destructive confirm never shakes. | `120ms · standard` | Instant |
| 2.6 | **Input focus** | `:focus-visible` | Border → `--focus`; 3px ring `color-mix(focus 28%)`. Ring appears **instantly** (0ms) so focus is never ambiguous. | `0ms` ring; `150ms · standard` border | Same (focus ring is never removed) |
| 2.7 | **Validation error** | Submit invalid | Input border → failed color; optional **one** 4px horizontal shake (never loop); inline message fades in. | `240ms · standard` (shake, once); `120ms` message | No shake; color + icon + message |
| 2.8 | **Switch / checkbox** | Toggle | Thumb `translateX` 150ms out-expo; track color 150ms; check mark draws with `scale(0.9→1)` + fade 120ms. | `150ms · out-expo` | Color + glyph swap, no thumb slide |
| 2.9 | **Destructive confirm** | Typed text becomes valid | Confirm button color fills from muted to failed; no shake, no pulse, no scale. | `150ms · standard` | Same |

### 4.3 Tabs, filters, segmented controls

| # | Surface | Trigger | Animation | Duration · Easing | Reduced motion |
|---|---|---|---|---|---|
| 3.1 | **Tab indicator** | Click tab | 2px underline slides and resizes to the new tab via `transform: translateX() scaleX()` (FLIP, CSS transition, no layout animation). Text color 150ms. | `200ms · out-expo` | Instant position, color only |
| 3.2 | **Tab panel** | Tab change | Content crossfades 120ms, no horizontal slide, no height animation. Keep container height stable when possible. | `120ms · ease-out` | Instant |
| 3.3 | **Keyboard arrow navigation** | `←` / `→` on tablist | Focus moves instantly; indicator moves with 0ms (or 120ms color only). High-frequency = no motion. | `0ms` | `0ms` |
| 3.4 | **Filter chip toggle** | Click | Background + border color 150ms; count badge crossfades 120ms; no chip scale, no row stagger. Table rows re-render without animation. | `150ms · standard` | Instant |
| 3.5 | **Segmented control** | Select option | Thumb translates via `translateX` 200ms out-expo; labels color 150ms. | `200ms · out-expo` | Instant thumb, color only |

### 4.4 Tables, rows, live data

| # | Surface | Trigger | Animation | Duration · Easing | Reduced motion |
|---|---|---|---|---|---|
| 4.1 | **Table row hover** | Pointer over row | Background → `--hover-tint`; action buttons fade from 60% to 100% opacity. **No translate, no shadow, no lift.** | `120ms · standard` | Instant color |
| 4.2 | **Row selection** | Click row / checkbox | Row bg → `--sel-tint` + 2px left accent bar `scaleY(0→1)` from center; checkbox fills and check scales 0.9→1. Bulk action bar fades in (no height animation; reserve space or overlay). | `120ms · standard` (row), `150ms · out-expo` (check) | Color + check glyph, no bar/scale |
| 4.3 | **New rows while streaming** | SSE inserts rows | **No enter animation.** Rows appear in place. A "3 new events ↓" pill slides up 4px + fades to announce pending rows; clicking it jumps and fades the pill out. | `240ms · out-expo` (pill) | Instant |
| 4.4 | **Row status change** | Queued → Running → Succeeded | Chip background/color crossfade 200ms; dot starts/stops pulsing; text label swaps without width jump (min-width on chip). No row flash, no row reorder animation. | `200ms · standard` | Crossfade 0–120ms, dot static |
| 4.5 | **Live run pulse** | While `Running` | Dot opacity `1 → .35 → 1`, 2s ease-in-out infinite. **Only** while running. `Retry` and `Reconnecting` are steady amber (never blink). | `2000ms · ease-in-out · infinite` | Static dot + "Running" label |
| 4.6 | **Attempt / fence timeline** | New event appended | New row fades in + 4px rise. Only the new row animates; existing rows never move. | `240ms · out-expo` | Fade 120ms |
| 4.7 | **Log viewer** | New lines while Live | Lines appear **instantly** (terminal semantics). "Jump to latest" pill animates like 4.3. | `150ms · ease-out` (pill only) | Instant |
| 4.8 | **Sort / paginate** | Click header or pager | Content crossfades 120ms; no row stagger, no slide. | `120ms · ease-out` | Instant |

### 4.5 Overlays — drawer, modal, popover, tooltip

| # | Surface | Trigger | Animation | Duration · Easing | Reduced motion |
|---|---|---|---|---|---|
| 5.1 | **Drawer (slide-over)** | Open attempt detail / replay preview | Scrim fades in; panel slides from right (`translateX(100%) → 0`). Content does not stagger. Close via `×`, Esc, scrim click. Focus moves to panel title; focus trapped; return focus to trigger. | Enter: `280ms · out-expo`; scrim `160ms · ease-out`; exit: `200ms · ease-in` | Fade only (`120ms`), no slide |
| 5.2 | **Modal** | Replay 12 runs, typed confirm | Scrim fades in; dialog fades + `scale(0.98 → 1)` + `translateY(4px → 0)`, origin center. Never bounce. Focus trapped; Esc closes; return focus to trigger. | Enter: `200ms · out-expo`; exit: `150ms · ease-in` | Fade 120ms, no scale |
| 5.3 | **Popover / dropdown / menu** | Click trigger | Fade + `scale(0.98 → 1)` + 4px toward trigger; `transform-origin` set to trigger side (top-left, top-right, bottom-left, bottom-right). Close on outside click / Esc. | Enter: `150ms · out-expo`; exit: `120ms · ease-in` | Fade 100ms |
| 5.4 | **Tooltip** | Hover / focus after 400ms | Fade + `scale(0.97 → 1)` + 3px. **Subsequent tooltips in the same group appear instantly** (no delay, no animation). | Enter: `125ms · out-expo`; exit: `80ms · ease-out` | Fade 80ms |
| 5.5 | **Notification panel** | Bell click | Popover anchored top-right, origin top-right; rows static, unread dot fades out when read. | `150ms · out-expo` | Fade |
| 5.6 | **Scrim** | Any overlay | Opacity 0 → 1. Click closes. No blur (backdrop-filter only on fixed header, never on scrolling content). | `160ms · ease-out` | `120ms` |

### 4.6 Command palette

| # | Surface | Trigger | Animation | Duration · Easing | Reduced motion |
|---|---|---|---|---|---|
| 6.1 | **Open** | `⌘K` / `Ctrl+K` / search click | **Keyboard:** appears in one frame (0ms), or a single 100ms opacity fade maximum. **Pointer:** same. No scale, no slide, no backdrop blur ramp. The palette is used 100+ times a day; any entrance delays typing. | `0–100ms · linear/ease-out` (opacity only) | `0ms` |
| 6.2 | **Close** | Esc / select / outside click | Instant (0ms). | `0ms` | `0ms` |
| 6.3 | **Result highlight** | `↑` / `↓` / pointer hover | Background tint swaps instantly (or ≤60ms color). No sliding indicator, no row scale. | `0ms` (keyboard), `60ms` (pointer) | Same |
| 6.4 | **Query filter** | Typing | Results update instantly; no layout animation, no per-row stagger. | `0ms` | `0ms` |
| 6.5 | **Group labels** | Scroll | Sticky labels, no animation. | — | — |

### 4.7 Feedback — toasts, receipts, notifications

| # | Surface | Trigger | Animation | Duration · Easing | Reduced motion |
|---|---|---|---|---|---|
| 7.1 | **Toast enter** | Action completes | Bottom-center dark pill rises `translateY(12px → 0)` + fades in. Stack: newest at bottom; existing toasts shift with `transform` only (no height animation). | `220ms · out-expo` | Fade 120ms, no rise |
| 7.2 | **Toast exit** | 5s elapsed / close | Fade out + `translateY(6px)`; collapses without layout jump (container uses fixed stack / transform). | `160ms · ease-in` | Fade 100ms |
| 7.3 | **Toast countdown** | While visible | 2px progress line along the bottom edge, `scaleX(1 → 0)` from the left origin over 5s **linear**. Pauses on hover/focus and when the tab is hidden; resumes from remaining time. | `5000ms · linear` | Same (informational; not motion) |
| 7.4 | **Toast content** | Repeated same action | Message text crossfades 120ms; timer resets; toast does not re-enter. | `120ms · standard` | Instant |
| 7.5 | **Receipt** | Replay / pause / revoke succeeds | Toast with action link ("View run") + copyable ID in mono. No confetti, no checkmark burst. | Same as 7.1 | Same |
| 7.6 | **Inline banner** | Limit reached / degraded | Fades in 150ms; no slide, no pulse. | `150ms · ease-out` | Instant |

### 4.8 Data display — meters, charts, skeletons, numbers

| # | Surface | Trigger | Animation | Duration · Easing | Reduced motion |
|---|---|---|---|---|---|
| 8.1 | **Determinate meter / progress** | Value change | Fill scales from left via `transform: scaleX(value)`; percentage text updates with tabular-nums. Initial mount animates once from 0; live updates use the same 280ms settle. | `280ms · out-expo` | Instant width/scale, no animation |
| 8.2 | **Indeterminate progress** | Unknown-length op | A 30% segment translates across the track, 1.2s linear infinite; the track keeps its size. | `1200ms · linear · infinite` | Static "Working…" label + striped static bar |
| 8.3 | **KPI count-up** | First mount / filter change | Number counts from previous value to new value (ease-out), **never on polling refreshes** — live updates crossfade the changed digits 150ms. Tabular-nums prevents jitter. | `800ms · out-expo` | Instant final value |
| 8.4 | **Chart first mount** | View enters | Line path draws via `stroke-dashoffset` (once); bars grow via `scaleY` from baseline with 16ms stagger (max 5). Axes/labels are static. | `420ms · out-expo` | Instant |
| 8.5 | **Chart live update** | New data point | Path/bar settles to new value 200ms; no draw-on every update, no animated ticker. | `200ms · standard` | Instant |
| 8.6 | **Chart tooltip** | Hover / focus | Fade + 4px lift, origin at point. Crosshair follows pointer with no lag animation. | `120ms · out-expo` | Fade |
| 8.7 | **Skeleton loading** | Route / table loading | Layout-preserving blocks (same columns/rows as final). Shimmer sweep across blocks, 1.6s linear infinite; then skeleton crossfades to content 150ms. No spinner for tables/pages. | `1600ms · linear · infinite`; crossfade `150ms` | Static gray blocks, no shimmer |
| 8.8 | **Spinner** | Button / refresh only | 700ms linear rotation, 14–16px, 1.5px stroke. | `700ms · linear · infinite` | Static glyph / "Working…" |
| 8.9 | **Drag & drop (reorder)** | Pointer drag | Lift `scale(1.01)` + border highlight 150ms; drop settles 200ms `--ease-spring`; no rotation, no tilt. Keyboard "Move up/down" alternative is mandatory. | `150ms` / `200ms · spring` | No lift; drop target outline only |

### 4.9 Focus

| # | Surface | Trigger | Animation | Duration · Easing | Reduced motion |
|---|---|---|---|---|---|
| 9.1 | **Focus ring** | `:focus-visible` | 2px solid `--focus`, 2px offset (or 3px box-shadow ring at 28%). Appears **instantly** — never fades in. Contrast ≥3:1 against adjacent colors. | `0ms` | Same |
| 9.2 | **Focus movement** | Tab / arrows | No smooth-scroll on focus. `scroll-margin-block` keeps focused rows clear of sticky topbar/footer. | `0ms` | Same |

---

## 5. Do / Don't

| Do | Don't |
|---|---|
| `transition: background-color 120ms var(--ease-standard)` | `transition: all 300ms` |
| Press feedback `scale(0.98)` over 90ms, release 160ms | Bounce, jelly, or `scale(0.9)` on press |
| Popover `scale(0.98)` + 4px from trigger origin | Popover scaling from center |
| Drawer `translateX(100%) → 0` at 280ms out-expo | Drawer with `ease-in-out` or >400ms |
| Toast rise 12px, 220ms, 5s linear countdown, pause on hover | Toast that auto-dismisses in 2s without pause, or confetti |
| Skeleton that mirrors final layout | Skeleton that swaps to content with a layout jump |
| Count-up once on mount, 800ms | Count-up on every 5s poll (slot-machine numbers) |
| Running dot pulse 2s, stop on terminal state | Blinking amber "reconnecting" (anxiety) |
| Command palette opens in one frame | Palette with 300ms spring scale |
| `@media (prefers-reduced-motion: reduce)` collapses transforms | Leaving shimmer/pulse running under reduced motion |
| CSS transitions for interruptible UI (toasts, toggles, popovers) | Keyframe animations for things that can be re-triggered rapidly |
| Animate `transform`/`opacity`/color only | Animate `height`, `width`, `top`, `left`, `margin`, `box-shadow` spread |
| Stagger 16ms × 5 max on chart bars | Staggering table rows as data streams in |
| Gate hover motion behind `@media (hover: hover) and (pointer: fine)` | Sticky hover transforms on touch devices |
| Error shake once, 4px, 240ms, with text + icon | Looping shake or color-only error |
| Focus ring instant, 2px, offset 2px | Animating focus rings in, or `outline: none` |

---

## 6. Performance notes

- **Compositor-only properties.** Animate `transform` and `opacity`; color transitions are paint-only on small surfaces and are fine at 120–200ms. Never animate layout properties. If something seems to need height animation (accordion), use `grid-template-rows: 0fr → 1fr` with `overflow: hidden` or a measured transform — never keyframe `height: auto`.
- **CSS beats JS under load.** Predetermined transitions (drawer, modal, toast, tabs) are CSS transitions; they keep running on the compositor while the main thread parses new data. Reserve JS/WAAPI for programmatic, interruptible, or value-driven motion (count-ups, meter values, FLIP measurements).
- **Transitions over keyframes for interruptible UI.** Toasts can stack, toggles can be re-clicked, drawers can be closed mid-open. CSS transitions retarget from the current computed value; keyframes restart from zero. Use keyframes only for infinite loops (pulse, shimmer, spinner) and one-shot validation shake.
- **No `will-change` carpet-bombing.** Apply `will-change: transform, opacity` only while an overlay is animating (add on open, remove on `transitionend`), or omit it — modern browsers promote transitioning layers automatically.
- **`backdrop-filter` only on the fixed/sticky topbar and overlay scrims.** Never on scrolling tables, cards, or drawers with long lists. Blur on scrolling content is the #1 cause of dropped frames on mid-range laptops.
- **No CSS variable animation on containers.** Updating a custom property on a parent recalculates styles for the whole subtree (a drawer with 100 rows). Set `transform` directly on the moving element.
- **Timers respect the tab.** Pause toast countdown and shimmer when `document.hidden`; resume from remaining time. A toast that expires while the tab is hidden is a lost receipt.
- **FLIP for the tab indicator and segmented control.** Measure `getBoundingClientRect()` once on change, apply `transform` + `scaleX`, transition, then clear inline styles on `transitionend`. Avoids width/left layout thrash and stays crisp on resize.
- **Count-ups via rAF, cancelled on re-trigger.** ~60fps, ease-out cubic on the numeric value; update `textContent` (tabular-nums) rather than re-rendering rows. For values > 1,000, keep thousands separators stable to avoid width flicker.
- **Budget.** 120–200ms controls; 280ms overlays; only one infinite loop visible at a time per surface (a single running pulse, a single shimmer region). Total moving elements at once: ≤5.
- **Test matrix.** Chrome/Edge/Safari/Firefox current, 60Hz and 120Hz displays, 4× CPU throttle in DevTools, `prefers-reduced-motion: reduce`, touch device (`hover: none`), keyboard-only.

---

## 7. Accessibility notes (WCAG 2.2 AA)

| Requirement | Implementation |
|---|---|
| **2.3.3 Animation from Interactions** | Reduced-motion mode removes all non-essential transform/scale/slide/stagger and infinite loops except the semantic running pulse (static fallback). No parallax, no auto-playing motion. |
| **2.2.2 Pause, Stop, Hide** | Toast countdown pauses on hover/focus and when the tab is hidden; toast can be dismissed with `×` and is announced via `role="status"` / `aria-live="polite"`. Nothing loops indefinitely without a static state. |
| **2.4.7 Focus Visible** | `:focus-visible` ring appears instantly (no fade), 2px `--focus` with 2px offset, ≥3:1 contrast on all surfaces. Never removed. |
| **2.4.11 Focus Not Obscured** | Drawers/modals trap focus inside and keep it in view; sticky topbar/footer respected via `scroll-margin-block`. |
| **2.5.7 Dragging Movements** | Any drag-reorder has keyboard/button alternatives ("Move up", "Move down", "Move to…"). Drag is never the only path. |
| **2.5.8 Target Size** | Pressable controls ≥24×24px (rows/checkbox hit area ≥32px; primary actions 44px on touch). |
| **4.1.3 Status Messages** | Toasts, save receipts, and live status changes are announced via `aria-live="polite"` (or `role="status"`); `aria-busy` on loading regions; skeleton containers have `aria-hidden="true"` and an accessible "Loading runs…" label. |
| **1.4.1 Use of Color** | Every motion-cued state also has text/icon: status chips carry label + dot/glyph; selected rows carry a check; errors carry message + icon; live state carries the word "Running". |
| **Reduced motion default** | `prefers-reduced-motion: reduce` is honored on first load. An in-app "Reduce motion" switch persists the choice and mirrors the same CSS/JS behavior. Under reduced motion: opacity/color transitions stay (they aid comprehension); transform, shimmer, pulse, count-ups, and stagger are removed; overlays fade in place. |
| **Keyboard surfaces** | Command palette, tab arrow navigation, list navigation, and log lines do not animate. Palette opens instantly, focus moves to input, Esc returns focus to the trigger. |
| **Screen reader noise** | Count-ups render the final value in the accessibility tree (visual tween is `aria-hidden` or the node carries the final `aria-label`); pulsing dots are `aria-hidden` and never announced repeatedly. |

---

## 8. Implementation guidance

### 8.1 CSS architecture

```css
/* Tokens once, in :root. Components reference aliases only. */
.btn {
  transition:
    background-color var(--dur-micro) var(--ease-standard),
    border-color var(--dur-micro) var(--ease-standard),
    color var(--dur-micro) var(--ease-standard),
    transform var(--dur-press) var(--ease-out);
}
.btn:active { transform: scale(0.98); }
@media (hover: hover) and (pointer: fine) {
  .btn:hover { background: color-mix(in srgb, var(--btn-primary-bg) 88%, var(--btn-primary-fg)); }
}

/* Overlay: data-state driven, CSS transitions (interruptible). */
.drawer {
  transform: translateX(100%);
  transition: transform var(--dur-control) var(--ease-in), opacity var(--dur-micro) var(--ease-out);
}
.drawer[data-state="open"] {
  transform: translateX(0);
  transition: transform var(--dur-overlay) var(--ease-out-expo), opacity var(--dur-overlay) var(--ease-out-expo);
}
.scrim { opacity: 0; transition: opacity 160ms var(--ease-out); }
.scrim[data-state="open"] { opacity: 1; }
```

Reduced motion — one global block plus JS-aware helpers:

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
  .pulse-dot { animation: none !important; opacity: 1 !important; }
  .skeleton { animation: none !important; }
}
/* In-app preference mirrors the same rules: */
:root[data-reduced-motion="true"] *, :root[data-reduced-motion="true"] *::before, :root[data-reduced-motion="true"] *::after {
  animation-duration: 0.01ms !important;
  animation-iteration-count: 1 !important;
  transition-duration: 0.01ms !important;
}
```

Prefer a slightly gentler reduced-motion mode where opacity/color transitions remain 120ms and only movement is killed — if you do that, drop the global `transition-duration` override and target `transform`, `animation`, and `scroll-behavior` instead. The preview ships the strict version for parity with the existing template, plus JS that skips count-ups and palette fades.

### 8.2 React / Motion mapping

| Spec | CSS | Motion (Framer) |
|---|---|---|
| Popover | CSS transition on `[data-state]` | `initial={{opacity:0, scale:.98, y:4}} animate={{opacity:1, scale:1, y:0}} transition={{duration:.15, ease:[.16,1,.3,1]}}` |
| Drawer | CSS transition `translateX` | `transition={{type:"spring", stiffness:380, damping:40, mass:.9}}` (interruptible) |
| Toast stack | CSS transition + `@starting-style` | `<AnimatePresence>` with `initial={{opacity:0, y:12}}`; never animate `height` |
| Tabs indicator | CSS FLIP transform | `layoutId` only if it uses CSS/transform (prefer measured CSS FLIP for perf) |
| Count-up | rAF hook | `useMotionValue` + `animate()`; skip when `useReducedMotion()` |
| Live dot | CSS keyframes | CSS keyframes (don't run a JS loop for a 2s opacity pulse) |

Use `@starting-style` for entry of toasts/popovers where supported; fall back to `data-mounted` attribute toggling for older browsers. Use `data-state="open|closed"` (Radix/Base UI convention) so CSS and JS share one source of truth.

### 8.3 Figma implementation

- **Page:** `21 - Motion System` (new page; do not modify 03–15 screens).
- **Frames (3–4):**
  1. `Motion / Tokens` — duration ladder (120 / 150 / 200 / 280 / 420), easing curve cards (Standard, Out-expo, Out, In, Spring), distance/scale swatches (press 0.98, popover 4px + 0.98, drawer 100%, toast 12px, stagger 16ms).
  2. `Motion / Overlays` — three side-by-side states: Drawer (closed → open, 280ms out-expo), Modal (98% → 100%, 200ms), Popover (origin-aware, 150ms), with red annotation lines for distance and a motion-spec caption under each.
  3. `Motion / Console states` — Runs table with row hover/selected/running pulse, tab indicator, skeleton, toast with 5s countdown bar, meter, count-up, live pulse. Annotate each with trigger → duration/easing → reduced-motion fallback.
  4. `Motion / Do-Don't` — 6 paired cards (press scale, popover origin, toast rise, skeleton layout, pulse semantics, command palette instant).
- **Built board (2026-12-16):** page `21 - Motion System` in `fileKey xmKy8npbg2D2zKTY3TxlHh` now contains four 1440px frames, left to right: `Motion / Tokens` (durations, easing curves, distances), `Motion / Overlays` (drawer, modal, popover with ghost states and origin annotations), `Motion / Console states` (Runs table states, state specs 01–06, toast, meter, skeleton), `Motion / Do-Don't` (8 pairs + reduced-motion note). No other pages were modified.
- **Figma variables:** create a number collection `Motion / Duration` (`hover 120`, `micro 150`, `control 200`, `overlay 280`, `page 420`, `toast-in 220`, `toast-out 160`, `pulse 2000`, `shimmer 1600`, `count 800`) and a string collection `Motion / Easing` (`standard cubic-bezier(.4,0,.2,1)`, `out-expo cubic-bezier(.16,1,.3,1)`, `out`, `in`, `spring`). Figma cannot store cubic-bezier as a typed easing variable, so also name easing styles in the spec captions and mirror them in code.
- **Smart Animate recipes:**
  - Drawer: two frames, panel x = +width → 0, scrim opacity 0 → 100%; set prototype easing `Ease out` with custom curve `0.16, 1, 0.3, 1` (Figma custom spring/cubic in Smart Animate), duration 280ms. Keep layer names identical and avoid changing layer order.
  - Modal: scale 98% → 100%, y +4 → 0, opacity 0 → 100%, 200ms.
  - Popover: set layer origin at trigger corner (top-right for bell), scale 98% → 100%, y −4 → 0, 150ms.
  - Toast: y +12 → 0, opacity 0 → 100%, 220ms; countdown bar is a separate frame with a 5s linear Smart Animate from 100% to 0% width (document that code uses `scaleX`/width-free transform).
  - Tabs: matching indicator layer, x/width change 200ms out-expo.
- **Interactive components:** use component variants `State=Default/Hover/Pressed/Disabled/Loading` with After delay 90ms on Pressed → Default. For hover, Figma prototype hover triggers are not frame-accurate; annotate durations in the spec card instead of pretending it is a live demo.
- **Reduced motion variants:** each overlay frame gets a sibling `Reduced` variant (fade only, 120ms) and a note on the frame. The board documents that production honors the OS setting and an in-app preference.
- **Naming/handoff:** `Motion/Duration/*`, `Motion/Ease/*`, spec captions in the format `Trigger → Animation → Duration · Easing → Reduced`. Link the code tokens and the HTML preview (`design/cadelora-motion-preview.html`) in the page description.

### 8.4 Dev acceptance checklist

- [ ] No `transition: all` anywhere in console CSS.
- [ ] Every overlay enters from its correct edge/origin and exits faster than it enters.
- [ ] Command palette opens in ≤100ms opacity (or instant) and keyboard navigation has zero animation.
- [ ] Only `Running` dots animate; `Retry` / `Reconnecting` are steady; terminal states are static.
- [ ] Toast has 5s linear countdown, pauses on hover/focus/tab-hidden, dismissible, `role="status"`.
- [ ] Skeleton matches final layout and crossfades to content without a jump.
- [ ] Count-ups run once on mount/filter, never on live polling.
- [ ] Focus ring is instant, visible, ≥3:1, never obscured.
- [ ] `prefers-reduced-motion: reduce` and in-app Reduce motion both: no transforms/shimmer/pulse/count-up; opacity/color remain; state still legible.
- [ ] Hover motion gated behind `(hover: hover) and (pointer: fine)`.
- [ ] Tab indicator and meters animate `transform`, not `width`/`left`.
- [ ] Drag-reorder has a non-drag keyboard alternative.

---

## 9. Quick reference card

| Surface | Enter | Easing | Reduced |
|---|---|---|---|
| Hover / focus / row tint | 120ms color | standard | instant |
| Button press | 90ms down, 160ms up | ease-out / out-expo | tint only |
| Tabs | 200ms indicator | out-expo | instant |
| Popover / menu / tooltip | 150ms (125ms tooltip) | out-expo | fade 100ms |
| Modal | 200ms in / 150ms out | out-expo / ease-in | fade 120ms |
| Drawer | 280ms in / 200ms out | out-expo / ease-in | fade 120ms |
| Toast | 220ms in / 160ms out | out-expo / ease-in | fade 120ms |
| Command palette | 0–100ms opacity | linear | 0ms |
| Live pulse | 2000ms infinite (Running only) | ease-in-out | static |
| Skeleton shimmer | 1600ms infinite | linear | static |
| Count-up | 800ms once | out-expo | instant |
| Meter | 280ms | out-expo | instant |
| Route content | 120ms fade | ease-out | instant |

---

*End of spec. Interactive reference: `design/cadelora-motion-preview.html` (self-contained; verified in Chrome with zero console errors; includes reduced-motion and Obsidian/Paper toggles). Figma board: page `21 - Motion System`.*
