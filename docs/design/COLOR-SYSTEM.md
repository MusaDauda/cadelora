# Cadelora Color & Interface System — "Monochrome" v3.1

**Status:** v3.1 — 2026-12-16. Supersedes v3.0. Consolidates research 110 (color, typography & uniformity audit) and research 111 (motion system).
**Themes:** **Obsidian** (dark, default) and **Paper** (derived warm light). **Fonts:** Inter (UI) + JetBrains Mono (identifiers, logs, code).
**Rule:** one accent (focus blue), status hues only for state, everything else monochrome. Tokens below are mirrored in Figma variables (`Cadelora Tokens`, modes Obsidian / Paper) and on pages `01 - Foundations` and `02 - Components`.

---

## 1. Dark theme — Obsidian

### Surfaces, ink, borders

| Token | Value | Role |
|---|---|---|
| `--bg-page` | `#000000` | Canvas |
| `--bg-sunken` | `#050505` | Rail, wells, table headers |
| `--bg-card` | `#0A0A0A` | Cards, tables |
| `--bg-panel` | `#0C0C0C` | Panels, auth/onboarding inner cards |
| `--bg-inset` | `#111111` | Inputs, quiet wells |
| `--bg-hover` | `#141414` | Row hover, ghost hover |
| `--bg-raised` | `#1A1A1A` | Selected rows, active segments |
| `--ink` | `#FAFAFA` | Primary text |
| `--ink-secondary` | `#A6A6A6` | Body, secondary text |
| `--ink-muted` | **`#8A8A8A`** | Captions, metadata (v3.1 correction) |
| `--ink-disabled` | `#5E5E5E` | Disabled labels only (never readable copy) |
| `--border-subtle` | `rgba(255,255,255,.06)` | Row dividers inside cards |
| `--hairline` | `rgba(255,255,255,.09)` | 1px card / shell borders |
| `--border-strong` | `rgba(255,255,255,.17)` | Inputs, hovered rows, overlay edges |
| `--focus` | `#8AB4F8` | Focus ring only (single chromatic accent) |
| `--on-primary` | `#0A0A0A` | Text on white primary actions |

### Actions

| Token | Value | Role |
|---|---|---|
| `--btn-primary-bg` | `#FAFAFA` | Primary button |
| `--btn-primary-bg-hover` | `#E6E6E6` | Hover |
| `--btn-primary-bg-pressed` | `#CFCFCF` | Pressed |
| `--btn-primary-fg` | `#0A0A0A` | Label / icon on primary |
| `--btn-secondary-bg` | `#0A0A0A` | Outline button |
| `--btn-secondary-border` | `#2C2C2C` | Outline button border |
| `--btn-danger-bg` | `#1A1011` | Destructive in context (outline) |
| `--btn-danger-border` | `#6E3535` | Danger outline border |
| `--btn-danger-fg` | `#F87171` | Danger label / icon |
| `--btn-danger-solid-bg` | `#F87171` | Terminal confirm only |
| `--btn-disabled-bg` | `#111111` | Disabled button |
| `--btn-disabled-fg` | `#5E5E5E` | Disabled label |
| `--btn-disabled-border` | `#1F1F1F` | Disabled border |

### Status colors (canonical 12% tint / 30% border over card)

| Token | Color | Surface | Border | Default icon |
|---|---|---|---|---|
| `--status-success` | `#4CC38A` | `#122019` | `#1E4230` | `check-circle` |
| `--status-failed` | `#F87171` | `#271616` | `#512929` | `alert-triangle` |
| `--status-retry` | `#E8B84A` | `#251F12` | `#4D3E1D` | `refresh` |
| `--status-running` | `#8FB4E8` | `#1A1E25` | `#323D4D` | `loader` |
| `--status-unknown` | `#A8A0B8` | `#1D1C1F` | `#39373E` | `help-circle` |
| `--status-cancelled` | `#8A8A8A` | `#191919` | `#303030` | `clock` |
| `--status-info` | `#7CB7F5` | `#181F26` | `#2C3E51` | `info` |
| `--status-maintenance` | `#C9A6F0` | `#211D26` | `#43394F` | `wrench` |
| `--status-degraded` | `#F2A65A` | `#261D14` | `#503922` | `alert-circle` |

`--status-running` is always blue. "Running" and "Live" never use green. `--status-info`, `--status-maintenance` and `--status-degraded` are new in v3.1. Surfaces/borders are `color-mix(in srgb, <status> 12%/30%, <card>)`.

### Charts (never borrow status hues)

`--chart-1 #FAFAFA` · `--chart-2 #8AB4F8` · `--chart-3 #A6A6A6` · `--chart-4 #5E7FA8` · `--chart-5 #7A7A7A`

---

## 2. Light theme — Paper (derived, not inverted)

| Token | Value | Role |
|---|---|---|
| `--bg-page` | `#F7F7F5` | Warm paper canvas |
| `--bg-sunken` | `#EFEFEC` | Rail, wells |
| `--bg-card` | `#FFFFFF` | Cards, tables |
| `--bg-panel` | `#FFFFFF` | Panels |
| `--bg-inset` | `#FFFFFF` | Inputs |
| `--bg-hover` | `#F0F0EE` | Hover |
| `--bg-raised` | `#E9E9E5` | Selected / active segments |
| `--ink` | `#0A0A0A` | Primary text |
| `--ink-secondary` | `#525252` | Body |
| `--ink-muted` | **`#686868`** | Captions (passes on paper, white and sunken) |
| `--ink-disabled` | `#A0A0A0` | Disabled labels only |
| `--border-subtle` | `rgba(10,10,10,.05)` | Row dividers |
| `--hairline` | `rgba(10,10,10,.08)` | Card borders |
| `--border-strong` | `rgba(10,10,10,.16)` | Inputs, hovered rows |
| `--focus` | `#0B6EC5` | Focus ring |
| `--btn-primary-bg` / `--btn-primary-fg` | `#0A0A0A` / `#FFFFFF` | Primary button (hover `#262626`, pressed `#3A3A3A`) |
| `--btn-secondary-bg` / border / fg | `#FFFFFF` / `#D2D2CC` / `#0A0A0A` | Outline button |
| `--btn-danger-bg` / border / fg | `#FFF5F4` / `#E3B4B0` / `#B3261E` | Danger outline; solid `#B3261E` / `#FFFFFF` for terminal confirm |
| `--btn-disabled-bg` / fg / border | `#EFEFEC` / `#9A9A9A` / `#E2E2DE` | Disabled |

### Paper status colors

| Token | Color | Surface | Border |
|---|---|---|---|
| `--status-success` | `#1F7840` | `#E4EFE8` | `#BCD7C6` |
| `--status-failed` | `#B3261E` | `#F6E5E4` | `#E8BEBC` |
| `--status-retry` | `#8A5A00` | `#F1EBE0` | `#DCCEB3` |
| `--status-running` | `#2F5FA8` | `#E6ECF5` | `#C1CFE5` |
| `--status-unknown` | `#5E5878` | `#ECEBEF` | `#CFCDD7` |
| `--status-cancelled` | `#646464` | `#ECECEC` | `#D1D1D1` |
| `--status-info` | `#1B5E9E` | `#E4ECF3` | `#BBCFE2` |
| `--status-maintenance` | `#6A3FA0` | `#EDE8F4` | `#D2C5E3` |
| `--status-degraded` | `#A3520B` | `#F4EAE2` | `#E3CBB6` |

Charts: `#0A0A0A`, `#0B6EC5`, `#525252`, `#7C9BC4`, `#8A8A8A`.

---

## 3. Contrast notes (WCAG 2.2 AA)

- **Dark muted `#8A8A8A`** — page 6.08:1 · card 5.73 · inset 5.47 · hover 5.34 · raised 5.04 · `#1F1F1F` 4.77. Passes on every surface through `#1F1F1F`; old `#7A7A7A` failed above `#0C0C0C` and is retired.
- **Dark secondary `#A6A6A6`** — 8.63 on page, 6.77 on `#1F1F1F`; body text default.
- **Light muted `#686868`** — page 5.19 · white 5.57 · sunken 4.84. Old `#6E6E6E` failed on `#EFEFEC` (4.43).
- **Status chips** — dark 5.09–8.87 on their 12% surface; light 4.66–6.16 on their surface. All pass AA with icon + label.
- **Focus** — `#8AB4F8` 9.96 on page; `#0B6EC5` 4.83 on paper. Focus ring is never removed.
- **Disabled `#5E5E5E` / `#9A9A9A`** — exempt only for disabled controls; never use for readable copy. Decorative separators use `--border-strong`, not text tokens.

---

## 4. Typography scale (v3.1, 11px hard floor)

| Token | Size / line-height / weight / tracking | Use |
|---|---|---|
| `display-lg` | 32 / 40 / 600 / -0.6 | Cover, auth marketing panel |
| `display` | 28 / 34 / 600 / -0.5 | Auth card title, onboarding, board titles |
| `page-title` | **24 / 32 / 600 / -0.4** | Console page title (retires 19/20 bold) |
| `kpi` | 22 / 28 / 600 / -0.2 | KPI values, tabular numerals |
| `section` | 18 / 24 / 600 / -0.2 | Section heading, dialog title |
| `section-sm` | 16 / 24 / 600 / -0.1 | Card group / panel heading |
| `card-title` | 14 / 20 / 600 / 0 | Card, row-group, drawer heading |
| `body` | 14 / 22 / 400 / 0 | Primary prose, form values |
| `body-sm` | 13 / 20 / 400 / 0 | Table cells, secondary prose, helper |
| `label` | 12 / 16 / 600 / 0 | Buttons 32, field labels, table headers |
| `label-sm` | 11 / 16 / 600 / 0 | Chips, tabs, compact labels |
| `caption` | 11 / 16 / 400 / 0 | Metadata, timestamps, helper — **hard floor** |
| `eyebrow` | 11 / 16 / 600 / 0.8 uppercase | Section eyebrows only |
| `mono` | 12 / 18 / 400 / 0 | IDs, logs, payloads (JetBrains Mono) |
| `mono-sm` | 11 / 16 / 400 / 0 | Inline IDs in dense tables |
| `button-lg` | 14 / 20 / 600 / 0 | Auth / onboarding primary only |

Rules: **no text below 11px**; every style has an explicit line-height (AUTO retired); weights 400 / 500 / 600 only (Bold 700 reserved for wordmark and display); sentence case for labels, tabs, chips and table headers; `font-variant-numeric: tabular-nums` on KPI and table numerics; two tracking values only (0 and eyebrow 0.8px) plus negative title tracking.

---

## 5. Spacing, grid, radii, elevation

**Spacing (4px base, 8px rhythm):** `4` icon-to-label · `8` control gap · `12` compact padding · `16` card padding · `24` content inset / section gap · `32` page section gap. Larger layout gaps are sums (48, 64). Never use off-grid values.

**Shell grid:** rail 212px (`--bg-sunken`, 1px hairline); topbar 56px (`--bg-page`, 1px hairline); content inset 24px; 12-column content grid, 24px gutter; actions right-aligned to the content edge.

**Radii:** `6` tag / checkbox · `8` 32px controls · `10` default buttons (36/40), inputs, cards, tables · `12` nested panels / large inputs · `14` dialogs, popovers, auth cards · `999` pills, chips, avatars. Retire 7, 9, 11, 13, 15, 16, 24.

**Elevation:** `flat` = page canvas; `card` = `--bg-card` + 1px `--hairline`; `overlay` = `--bg-panel` + 1px `--border-strong` + shadow `0 20px 52px rgba(0,0,0,.5)` (Paper: `rgba(10,10,10,.14)`) over a `rgba(0,0,0,.6)` scrim. Strokes: 1px borders, 2px icons/focus. No shadows on cards.

---

## 6. Button recipes

**Geometry:** icon + text in one horizontal row, vertically centered inside the box; label line-height is explicit; padding is symmetric; width is content-driven (min-width only) so text never leaves the box.

| Size | Height | Padding X | Radius | Label | Icon | Gap |
|---|---|---|---|---|---|---|
| 32 | 32 | 12 | 8 | 12 / 16 / 600 | 14 | 6 |
| 36 | 36 | 14 | 10 | 13 / 20 / 600 | 16 | 8 |
| 40 | 40 | 16 | 10 | 13 / 20 / 600 | 16 | 8 |

**Variants (Obsidian / Paper):** Primary `#FAFAFA`/`#0A0A0A` (hover `#E6E6E6`, pressed `#CFCFCF`) / `#0A0A0A`/`#FFFFFF`. Secondary `#0A0A0A` + `#2C2C2C` border / `#FFFFFF` + `#D2D2CC`. Ghost transparent, `#A6A6A6` → hover `#141414` + `#FAFAFA` / transparent, `#525252` → hover `#EFEFEC` + `#0A0A0A`. Danger outline `#1A1011` + `#6E3535` + `#F87171` (hover `#271616`) / `#FFF5F4` + `#E3B4B0` + `#B3261E`; solid danger is for terminal confirmation only. Disabled `#111111` + `#1F1F1F` + `#5E5E5E` / `#EFEFEC` + `#E2E2DE` + `#9A9A9A`.

**States:** hover 120–150ms color only; pressed `scale(.98)` 90ms down / 160ms up; focus ring 2px `--focus` + 2px offset (3px 28% ring), instant; loading locks width and swaps label for spinner + verb ("Replaying…"); disabled no pointer feedback. Icon-only buttons use the same heights/radii with a 16px icon and a required accessible name.

---

## 7. Status chip recipe

`height 24` · `radius 999` · `padding 0 10 0 7` · `icon 14 (2px stroke)` · `gap 6` · `label 11/16/600` · `background: color-mix(in srgb, <status> 12%, <card>)` · `border: 1px solid color-mix(in srgb, <status> 30%, <card>)` · `color: <status>`. Icon and label are vertically centered (`icon y=(24-14)/2=5`, `label y=(24-16)/2=4`), chip width is content-driven, never fixed. Icon + label always; never color alone. Running pulses only while running (2s opacity), all other states are static.

**Other pills:** filter pill h28 r999 px10 12/16/500, card bg + strong border, selected `--bg-raised`; tag/scope h20 r6 px6 11/16/500 sunken bg + hairline; count badge h18 r999 10/16/600; avatar sizes 20/24/28/32/40.

---

## 8. Icons, mark & third-party logos

- **Icons:** 24×24 viewBox, **2px stroke**, round caps/joins, `currentColor`; render at 14, 16, 20 or 24px. Style reference: Untitled UI Icons v2. 84 icons in the library on page `01 - Foundations`.
- **Cadelora mark:** 24-grid open ring ("C") with a 3.4px trigger node in the gap; stroke 2 at 24px scale. Files: `design/brand/cadelora-mark.svg`, `cadelora-lockup-dark.svg`.
- **Wordmark:** `cadelora` lowercase, Inter Semi Bold / Bold, letter-spacing -0.02em. Clear space ≥ 0.25× mark size; minimum mark 24px, lockup 96px wide.
- **Third-party logos:** 26 marks from `design/logos/` (Simple Icons CC0 + custom Archil/E2B), 24px viewBox, inside 28–36px tiles (`#141414` fill, `#242424` border, radius 8). Use brand color sparingly; monochrome `#FAFAFA` is the default on Obsidian. Never redraw a partner mark by hand.

---

## 9. Motion tokens (from research 111)

**Durations:** `instant 0ms` · `hover 120ms` · `tooltip 125ms` · `micro 150ms` · `control 200ms` · `overlay 280ms` · `page 420ms` · `toast-in 220ms` · `toast-out 160ms` · `press 90ms` · `count 800ms` · `pulse 2000ms` · `shimmer 1600ms` · `spin 700ms`.
**Easings:** `standard cubic-bezier(.4,0,.2,1)` · `out-expo cubic-bezier(.16,1,.3,1)` · `out cubic-bezier(0,0,.2,1)` · `in cubic-bezier(.4,0,1,1)` · `spring cubic-bezier(.23,1,.32,1)` (no overshoot) · `linear`.
**Distances:** press `scale(.98)` (icon `.96`) · popover `translateY(4px) + scale(.98)` from trigger origin · tooltip `scale(.97) + 3px` · modal `translateY(4px) + scale(.98)` centered · drawer `translateX(100% → 0)` · toast `translateY(12px → 0)` · stagger `16ms` max 5 items, first mount only.
**Semantic aliases:** `--motion-hover` color 120ms standard · `--motion-control` color/border 150ms standard · `--motion-enter` opacity/transform 200ms out-expo · `--motion-overlay-enter` opacity 200ms + transform 280ms out-expo · `--motion-exit` opacity/transform 150ms in · `--motion-press` transform 90ms out.
**Rules:** animate only transform, opacity, color; keyboard surfaces and command palette open instantly; only Running pulses; skeletons are layout-preserving; reduced-motion removes transforms, shimmer, pulse, count-ups and stagger while keeping opacity/color and legible static states. Full spec: `research/111-motion-system.md` and page `21 - Motion System`.
