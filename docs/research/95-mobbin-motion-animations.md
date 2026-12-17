# Mobbin Motion & Animation Study — Cadelora Console

Research date: 2026-12-16. Companion to `94-motion-and-microinteractions.md` (CSS extraction) and `../design/COLOR-SYSTEM.md` §7.

**Method:** Mobbin MCP (`search_screens`, `search_sections`) with task intent "Researching UI/UX motion, micro-animations and transitions for Cadelora's job orchestration console". Screens are still captures — they reveal **state patterns** (what surfaces animate, intermediate frames, overlays), while the durations/eases come from the CSS extraction in `94`.

---

## 1. Console-level patterns observed (product UI)

### 1.1 Toast — bottom-center dark pill with countdown bar
- **Square — "Notification settings updated"** ([screen](https://mobbin.com/screens/33520ce1-1c8b-4e94-8f45-946f785b8b23)): bottom-center **dark rounded bar** with green check-circle, white text, `×` close, and a **thin countdown progress line along the bottom edge** (auto-dismiss timer made visible). Also a top-left onboarding progress bar ("Complete your setup 60%").
- **Laravel Cloud — "Notification settings successfully updated."** ([screen](https://mobbin.com/screens/684ce324-959b-4d75-8602-316048037ee3)): same bottom-center dark pill, green check in colored dot, white message; appears over the settings page without shifting layout.
- **Adopt:** Cadelora toast = `--toast-bg` pill, bottom-center (or bottom-right on wide screens), leading state icon, message, `×`, 5s linear countdown bar (`--toast-progress`) that pauses on hover/focus. Enter 220ms `--ease-out-expo` from +12px.

### 1.2 Drawer / slide-over — right panel + scrim
- **Klaviyo — "Edit social links group"** ([screen](https://mobbin.com/screens/6abc652e-fed3-415b-8935-4a6432dd70e1)): right slide-over (~32% width), full height, white panel, title + `×`, form body, sticky footer `Save` / `Cancel`; background page dimmed with a scrim.
- **Maze — "Session details"** ([screen](https://mobbin.com/screens/98c5699d-743b-49c3-9523-f3f3511c0962)): right drawer over a **visibly dimmed backdrop** (dark scrim), sectioned content (Recruitment / Screener / Export), small chips (`SCHEDULED`, `QUALIFIED`), per-row download actions.
- **Adopt:** attempt detail, redrive preview, and non-renewal drawers = right slide-over, scrim `--scrim` fades 160ms, panel slides 280ms `--ease-out-expo`, sticky footer, close via `×`/Esc/scrim click.

### 1.3 Skeletons — layout-preserving blocks
- **Square** ([screen](https://mobbin.com/screens/09371ef3-f0d0-4fc9-8ab1-607ab3d0e4ab)): page skeleton = title blocks, a wide banner block, then a **table skeleton** (header line + row blocks in 4 columns) — mirrors the final layout exactly.
- **Midday** ([screen](https://mobbin.com/screens/2eb9ba1f-d0e6-44c9-a6b9-c5b498a4e625)): card-grid skeleton — avatar circle + 3 text lines + 2 button blocks per card, 3×3 grid.
- **Adopt:** `/jobs` skeleton = KPI tiles + filter bar + table rows in column widths; card views = avatar + lines + action blocks. Shimmer 1.6s linear on `--skeleton-base`/`--skeleton-shine`; static under reduced motion.

### 1.4 Marketing-only (not copied into console)
- **Webflow** scroll-parallax scroll actions panel ([section](https://mobbin.com/sites/sections/070a1bd7-e485-487e-88d4-fda163f5375b)), **MANA Yerba Maté** interactive "Press Space to jump" ([section](https://mobbin.com/sites/sections/1bdcc550-68a0-4c2b-b010-473839dbf7bc)), **Framer** Motion docs ([section](https://mobbin.com/sites/sections/acad53de-9ffe-4307-96bb-7325c2c04236)), **Opacity / Anima** loading + hover showcases.
- Lesson: scroll-linked and playful motion belongs to marketing surfaces only; the console stays quiet (120–280ms feedback, no loops, no parallax).

---

## 2. Updates applied to the final color system

Added to `design/COLOR-SYSTEM.md` §7:
- **Motion tokens:** `--dur-hover 120ms`, `--dur-micro 150ms`, `--dur-control 200ms`, `--dur-overlay 280ms`, `--dur-toast 220/160ms`, `--dur-page 420ms`; `--ease-standard`, `--ease-out-expo`, `--ease-out`, `--ease-in`.
- **Interaction-state color tokens:** `--tint-hover`, `--tint-selected`, `--tint-pressed`, `--scrim` (light `rgb(13 27 42 / 35%)`, dark `rgb(0 0 0 / 55%)`), `--skeleton-base`/`--skeleton-shine`, `--toast-bg`/`--toast-fg`/`--toast-progress`, `--live-pulse`, `--focus-ring`.
- **Motion rules:** toast countdown bar, drawer + scrim timings, layout-preserving skeletons, no row animation on streaming tables, one-shot validation shake, reduced-motion collapse.

Updated `design/FINAL-DESIGN-APPROVAL.html` motion lab with the scrim drawer demo, countdown toast, and state tokens.
