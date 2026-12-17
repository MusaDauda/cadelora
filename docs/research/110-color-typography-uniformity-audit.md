# Cadelora Color, Typography & Visual Uniformity Audit

**Scope:** All **177 CD screens** (`CD-001` … `CD-177`) in Figma file `xmKy8npbg2D2zKTY3TxlHh`, across 17 CD pages (03–19), plus the 00 Cover / 01 Foundations / 02 Components frames for token reference.
**Method:** Read-only Figma Plugin API extraction (`create_session` + `use_figma`, no writes) of every node in every CD frame: solid fills, text fills, strokes, stroke weights, corner radii, font family/size/style/line-height/letter-spacing, text color, bound variables, named component geometry (Sidebar, Topbar, Button, Chip, Card, Input, KPI, Table), and per-text-node WCAG contrast against its resolved background (ancestor fills composited over the frame). Cross-checked against `design/COLOR-SYSTEM.md` v3.0, `design/UI-COPY-GUIDE.md`, `research/99-master-design-synthesis.md`, `research/105-ai-slop-audit.md`, the four design skills (ui-ux-pro-max, high-end-visual-design, accessibility, emil-design-eng), and 12 dark-mode reference screens on Mobbin.
**Deliverable:** This report only. **No Figma nodes, variables, or other files were modified.**

---

## 0. Scorecard — key measured metrics

| Dimension | Measured (177 CD frames) | Verdict |
|---|---|---|
| Frame size | 177/177 at **1440×900** | Consistent |
| Text nodes | **19,319** (278,301 characters) | — |
| Shape fills / text fills / strokes | 12,548 / 19,319 / 12,349 | — |
| Distinct colors used | **127 fill hexes, 21 text hexes, 89 stroke hexes** | Fragmented |
| Usage on the 13 core dark tokens | fills **64.4%**, strokes **59.3%**, text **98.9%** | Surfaces/borders untokenized |
| Local styles | **0 text styles, 0 paint styles, 0 effect styles** | No typography/color styles |
| Components / instances | **0 components, 0 instances** (15,141 frames hand-built) | No component system |
| Variables | 19 variables exist (dark + light modes), **0 bindings (0.0% of 31,867 fill/text usages)** | Tokens not wired |
| Distinct font sizes | **35** (7.5 → 38px, incl. 9.6, 9.8, 10.36, 10.8, 14.5, 15.5) | Scale drift |
| Text size distribution | **72.7% of characters < 12px; 42.8% < 11px**; 10.5px alone = 29.5% of all characters (82,155 chars / 5,034 nodes) | Below readable console floor |
| Most common single style | **10.5px / Regular / `#7A7A7A`** = 2,497 nodes (12.9% of all text nodes) | Smallest + lowest-contrast is dominant |
| Ink distribution (nodes) | muted `#7A7A7A` **38.3%**, secondary `#A6A6A6` 29.2%, primary `#FAFAFA` 23.0% | Hierarchy inverted |
| Line-height | **96.8% AUTO** (18,709 of 19,319 scale entries); only 610 explicit | No vertical rhythm |
| Letter-spacing | 14 values; eyebrow tracking drifts 0.4–1.3px | Tracking drift |
| Frames containing ≤9px text | **95 / 177** (minimum 7.5px, CD-155) | P0 readability |
| Frames with no heading ≥18px | **14** (CD-025–033, CD-111, CD-112, CD-116, CD-133, CD-165) | Title hierarchy collapse |
| Distinct corner radii | **18** (1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,24,99) | No radius scale |
| Stroke weights | **6** (1, 1.167, 1.25, 1.333, 1.5, 2) + icon 1.5–2.4 | No stroke scale |
| Button recipes | **47** variants (12 heights 24–48px, radii 6/7/10, 6 font sizes) | Fragmented |
| Status chip recipes | **60** distinct recipes for 7 semantic states | Fragmented |
| Rail width | 212px (153 frames), **300px setup (6)**, none (18) | Drift (setup shell) |
| Topbar height | 46px (153 frames), **64px (6)**, **76px (2)**, none (16) | Drift (portal/public shells) |
| Page title spec | 19/Bold and 20/Bold coexist; x=236 vs 240; y=62/64/66/82/84/86/88; auth 28/Semi Bold vs 32/Semi Bold vs 32/Bold | Drift |
| WCAG AA failures | **29 frames / 39 text nodes** fail (after removing sibling-bg false positives); + 3 disabled labels at 3.0:1 | Real, fixable |
| Status tint shades | success **18**, failed **17**, retry **23**, running **20**, unknown **11**, neutral **5** | Two recipe generations coexist |

---

## 1. What is already strong (keep)

1. **The core palette itself is right.** Obsidian (`#000000 / #0A0A0A / #050505`, ink `#FAFAFA / #A6A6A6 / #7A7A7A`, one blue accent, six status hues) is a mature, Resend/Linear-class monochrome system. Text colors hit core tokens **98.9%** of the time; the problem is surfaces and borders, not ink.
2. **Charts stay monochrome-leaning** on most screens; status colors are consistently *icon + text*, never color alone, which satisfies WCAG 1.4.1.
3. **Every CD frame is 1440×900**; list-page rail (212px) and topbar (46px) are stable across 153 frames, with a consistent 24px content inset (title at x=236 = 212 + 24).
4. **Button hierarchy intent is clear**: white primary (`#FAFAFA` on `#0A0A0A`), outline secondary (`#2C2C2C` border), ghost tertiary — just executed at too many sizes.
5. **No duplicate CD IDs** among the 177 frames (the legacy duplicates flagged in research/105 have been removed from page 13).

---

## 2. Severity-ranked issues

### P0 — blocks review / breaks accessibility or trust

| # | Issue | Evidence | Screens |
|---|---|---|---|
| P0-1 | **Body text is below the readable floor.** 10.5px is the single most-used size (29.5% of characters) and the single most common style is 10.5/Regular/`#7A7A7A` (12.9% of text nodes). 95 frames contain ≤9px text; 42.8% of all characters are <11px. | Tables below §3.3; §6 | All console pages; worst: 13–17, 04, 09, 15 |
| P0-2 | **Muted ink fails WCAG AA on every elevated surface.** `#7A7A7A` passes only on `#000000`–`#0C0C0C` (4.89–4.56). On `#0F0F0F` 4.47, `#111111` 4.40, `#141414` 4.29, `#151515` 4.25, `#191919` 4.10, `#1F1F1F` 3.84, `#2C2C2C` 3.25. **29 frames / 39 nodes fail AA**, plus CD-053 has a `‹` pager chevron at 1.42:1 (`#2C2C2C` on `#0A0A0A`) and CD-099/175/176 have disabled labels at 3.0:1 (`#5E5E5E` on `#0D0D0D`). | §3.2 | CD-023, 032, 044, 049, 050, 053, 056, 062, 091, 096, 099, 101, 103, 104, 114, 115, 118, 122, 125, 127, 132, 137, 144, 146, 166, 169, 175, 176, 177 |
| P0-3 | **Tokens are not wired.** 19 variables exist with dark+light modes, but **0 of 31,867 fill/text usages are bound**; 0 text styles, 0 paint styles, 0 components, 0 instances. Every screen is a one-off absolute-positioned frame, so drift is structural, not accidental. | §3.10 | All 177 |
| P0-4 | **Two generations of status-chip recipe coexist.** Newer pages (CD-081+, CD-130+, CD-133) use the 12% color-mix recipe (`#122019/#1F4533`, `#271616/#562B2B`, `#251F12/#51421E`, `#1A1E25/#354051`, `#1D1C1F/#3D3A42`, `#191919/#333333`); older pages (CD-001–078, 094–099) use 3–8% mixes (`#0E1B15`, `#1D1213`, `#1C1810`, `#111823`, `#17161C`, `#101010`) with darker borders. Result: **60 distinct chip recipes** for 7 states, chip heights 16–34px, font sizes 10/10.5/11/11.5/12. | §3.8 | CD-001–078, 084–099 vs CD-081–086, 128–141 |
| P0-5 | **Semantic status color collision: "Running"/"Live" is green in 7 places and blue in 24.** Token says running = `#8FB4E8` (blue). Green `#4CC38A` chips labelled "Running"/"Live" appear on CD-014, 133, 138, 139, 141 (and "Delivered" green on CD-154). | §3.8 | CD-014, 133, 138, 139, 141, 154 |
| P0-6 | **Title hierarchy collapses on 14 screens.** Run-detail family (CD-025–031), dialogs (CD-032/033/112), CD-111, CD-116, CD-133, CD-165 have **no text above 14–16px** — the page title is either missing or the same size as labels (12.5px). | §3.4 | CD-025, 026, 027, 028, 029, 030, 031, 032, 033, 111, 112, 116, 133, 165 |

### P1 — visible inconsistency across screens

| # | Issue | Evidence | Screens |
|---|---|---|---|
| P1-1 | **Page-title drift.** Console titles are 19/Bold on 86 screens and 20/Bold on 20 screens; x is 236 or 240; y is 62/64/66/82/84/86/88; auth uses 28/Semi Bold (13) vs 32/Semi Bold (2) vs 32/Bold (portal, CD-120) vs 28/Bold (CD-121) vs 30/Bold (CD-153). Weight flips between Semi Bold (auth) and Bold (console). | §3.4 | 44+ frames listed in §3.4; outliers CD-120, 121, 132, 143, 153, 154, 158, 161–167, 174–177 |
| P1-2 | **Surface/border palette is off-token.** 127 fill hexes / 89 stroke hexes; only 64.4% of fills and 59.3% of strokes hit core tokens. Dominant borders are solid `#1A1A1A` (2,440 strokes, 172 frames) and `#2C2C2C` (1,271 strokes, 174 frames) instead of alpha `--hairline` / `--border-strong`. Ad-hoc surfaces `#141414` (407), `#1F1F1F` (351), `#0C0C0C` (292), `#1B1B1B` (176), `#111111` (158), `#191919`, `#151515`, `#121212`, `#0E0E0E`, `#131313`, `#161616` are untokenized elevation steps. | §3.1 | All; worst off-token fills: 03 auth (66%), 15 (49%), 09 (46%), 19 (46%), 14 (44%) |
| P1-3 | **Corner-radius drift.** 18 radii; console controls use **7px** (1,213 nodes) while auth/onboarding use 10px (897), compact controls 6px, cards 8/9/10/12/14, plus 11/13/15/16/24 one-offs. Tables are 9px, KPI cards 8px, other cards 10px — three card radii. | §3.5 | All |
| P1-4 | **Button fragmentation.** 47 recipes: heights 24/26/28/30/32/34/36/38/40/44/46/48, radii 6/7/10, font sizes 10.5/11/11.5/12/13/14. Two danger recipes (solid `#F87171`/`#0A0A0A` vs outline `#2B1818`/`#F87171`/`#6E3535`). Two disabled recipes (`#7A7A7A` vs `#A6A6A6` label, border `#1A1A1A`). | §3.7 | All console pages; auth CD-001–016 |
| P1-5 | **Ink hierarchy is inverted.** Muted ink carries 38.3% of text nodes, more than secondary (29.2%) and primary (23.0%) combined. Body copy is routinely `#7A7A7A` where `#A6A6A6` is the token for body. | §3.3 | All |
| P1-6 | **Line-height and tracking are unspecified.** 96.8% of text uses AUTO line-height; eyebrow tracking has 14 values (0.4–1.3px), so vertical rhythm and label density vary screen to screen. | §3.3 | All |
| P1-7 | **Shell drift.** Setup rail is 300px on CD-011–016 (vs 212px); portal/public shells have topbars 64px (CD-119/120/153/154) or 76px (CD-100–103) vs 46px; CD-099 shifts title to y=130 under a banner. | §3.6 | CD-011–016, 100–103, 119, 120, 153, 154, 099 |
| P1-8 | **Chart series reuse status colors.** CD-114/115/118 use `#E8B84A` (retry), `#8FB4E8` (running), `#A8A0B8` (unknown) as categorical series fills/strokes, so a yellow bar can mean "series 3" or "retrying". | §3.1 | CD-114, 115, 118, 123, 128 |
| P1-9 | **Auth pages use a fourth neutral family.** `#0C0C0C` (25 fills on CD-001), `#131313`, `#161616`, `#2A2A2A`, `#1F1F1F` define auth panels outside the Obsidian tokens; combined with provider brand colors this gives 66–84% off-token fills on CD-001–010. | §3.1 | CD-001–010 |

### P2 — polish

| # | Issue | Evidence |
|---|---|---|
| P2-1 | Fractional sizes from scaling: 9.6, 9.8, 10.36, 10.8px; fractional stroke weights 1.167, 1.333, 0.917, 0.781. | §3.3, §3.5 |
| P2-2 | Decorative breadcrumb `/` and separators use `#1A1A1A` / `#2C2C2C` / `#333333` on `#000000` (1.2–1.7:1); harmless as decoration but should be `--border-strong` glyphs or removed. | 41+23+9 frames |
| P2-3 | KPI cards: padding 14px left / 10px top, radius 8, value 22/Bold, label 10–11px muted — off the 4/8 spacing grid and different from card padding elsewhere. | CD-017, 037, 063, 081, 109, 114, 117, 123, 142, 147, 168, 171, 172 |
| P2-4 | Icon strokes range 1.5–2.4px (scale-scaled) instead of the 2px / 24px grid in COLOR-SYSTEM §4. | All |
| P2-5 | Table header height 32px with 11px labels at x=44 inside a 9px-radius card; text/row baselines vary by ±1px across pages. | CD-017, 048, 063, 081 |
| P2-6 | `--status-cancelled #8A8A8A` is used for Queued/Scheduled as well as Cancelled (per token role), so queued and cancelled are visually identical — acceptable only if icon + label always differ. | CD-048, 129, 132, 133 |

---

## 3. Measured audit tables

### 3.1 Palette usage and off-token colors

**Core token usage**

| Channel | Total usages | On 13 core tokens | Share | Distinct hexes |
|---|---|---|---|---|
| Shape fills | 12,548 | 8,087 | 64.4% | 127 |
| Text fills | 19,319 | 19,106 | 98.9% | 21 |
| Strokes | 12,349 | 7,319 | 59.3% | 89 |

**Text ink distribution (nodes)**

| Token | Hex | Nodes | Share |
|---|---|---|---|
| ink-muted | `#7A7A7A` | 7,400 | 38.3% |
| ink-secondary | `#A6A6A6` | 5,633 | 29.2% |
| ink-primary | `#FAFAFA` | 4,435 | 23.0% |
| status-success | `#4CC38A` | 422 | 2.2% |
| btn-primary-fg | `#0A0A0A` | 409 | 2.1% |
| status-retry | `#E8B84A` | 275 | 1.4% |
| status-failed | `#F87171` | 212 | 1.1% |
| status-cancelled | `#8A8A8A` | 143 | 0.7% |
| status-running | `#8FB4E8` | 123 | 0.6% |
| off-token | `#2C2C2C` (100), `#1A1A1A` (68), `#333333` (16), `#000000` (15), `#5E5E5E` (4), `#8AB4F8` (4), etc. | 213 | 1.1% |

**Top off-token fills (semantic role in practice)**

| Hex | Uses | Frames | Role observed | Recommendation |
|---|---|---|---|---|
| `#1A1A1A` | 1,498 | 175 | Borders, row dividers, table headers, selected rows | Replace borders with `--hairline`/`--border-subtle`; add `--bg-selected: #1A1A1A` |
| `#141414` | 407 | 102 | Hover rows, elevated cards | Add `--bg-hover: #141414` |
| `#1F1F1F` | 351 | 22 | Table header / selected segment | Add `--bg-raised: #1F1F1F` or map to `#1A1A1A` |
| `#0C0C0C` | 292 | 95 | Auth panel surface, inner cards | Add `--bg-panel: #0C0C0C` (or use `#0A0A0A`) |
| `#1B1B1B` | 176 | 85 | Inputs/inset wells on cards | Use `--bg-sunken` or `--bg-inset` |
| `#111111` | 158 | 90 | Inputs, quiet cards, hover | Add `--bg-input: #111111` |
| `#2C2C2C` | 83 | 25 | Strong borders (as fill for 1px lines) | `--border-strong` |
| `#13221B` / `#122019` / `#0E1B15` | 186 / 102 / 81 | 65 / 23 / 36 | Success chip/banner surfaces | Canonical `#122019` (12% mix) |
| `#1D1213` / `#271616` | 49 / 36 | 21 / 15 | Failed surfaces | Canonical `#271616` |
| `#1C1810` / `#251F12` | 51 / 33 | 24 / 18 | Retry surfaces | Canonical `#251F12` |
| `#111823` / `#1B2027` / `#1A1E25` | 42 / 46 / 6 | 22 / 30 / 3 | Running surfaces | Canonical `#1A1E25` |
| `#2B664A` | 54 | 2 | Success progress bar / chart | Map to `--status-success` |

**Top off-token strokes**

| Hex | Uses | Frames | Recommendation |
|---|---|---|---|
| `#1A1A1A` | 2,440 | 172 | `--hairline` / `--border-subtle` |
| `#2C2C2C` | 1,271 | 174 | `--border-strong` |
| `#204936` (success border, 65 fr) / `#1F4533` (22) / `#1F4D38` (37) | 374 total | — | Single `--status-success-border` (`#1F4533` at 30% over card) |
| `#554520` (41) / `#5A4618` (24) / `#51421E` (19) | 164 | — | Single `--status-retry-border` (`#51421E`) |
| `#5A2A2A` (27) / `#5B2D2D` (25) / `#562B2B` (14) / `#6E3535` | 138+ | — | Single `--status-failed-border` (`#562B2B`); danger button border uses `#6E3535` — decide one |
| `#374455` (30) / `#2C4466` (23) / `#354051` (9) | 100 | — | Single `--status-running-border` (`#354051`) |
| `#1E1E1E` (85) / `#242424` (58) / `#363636` (31) / `#333333` (22) | 196 | — | Collapse to `--hairline` / `--border-strong` |

**Status tint families — distinct shades in active use**

| Family | Distinct shades | Canonical (12% over `#0A0A0A`) | Older/off-recipe shades |
|---|---|---|---|
| success | 18 | `#122019` | `#0E1B15`, `#13221B`, `#101B16`, `#111D17`, `#12241C`, `#0F1914`, `#1F4D38` |
| failed | 17 | `#271616` | `#1D1213`, `#291717`, `#2B1818`, `#120B0B`, `#221414`, `#160F0F` |
| retry | 23 | `#251F12` | `#1C1810`, `#17140E`, `#14110A`, `#1A160E`, `#1C180F`, `#322916` |
| running | 20 | `#1A1E25` | `#111823`, `#1B2027`, `#15181C`, `#13161A`, `#1D2229`, `#212935` |
| unknown | 11 | `#1D1C1F` | `#17161C`, `#171618`, `#15131A`, `#1F1E21` |
| neutral (queued/cancelled) | 5 | `#191919` | `#101010`, `#151515`, `#121212`, `#0A0A0A` |

### 3.2 Contrast audit (WCAG 2.2 AA: 4.5:1 normal, 3:1 large)

**Token contrast matrix (dark)**

| fg \ bg | `#000000` | `#050505` | `#0A0A0A` | `#0C0C0C` | `#0F0F0F` | `#111111` | `#141414` | `#151515` | `#191919` | `#1A1A1A` | `#1F1F1F` | `#2C2C2C` |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `#FAFAFA` | 20.12 | 19.53 | 18.97 | 18.74 | 18.36 | 18.09 | 17.65 | 17.50 | 16.84 | 16.67 | 15.79 | 13.38 |
| `#A6A6A6` | 8.63 | 8.37 | 8.13 | 8.04 | 7.87 | 7.76 | 7.57 | 7.50 | 7.22 | 7.15 | 6.77 | 5.74 |
| **`#7A7A7A`** | **4.89** | **4.75** | **4.61** | **4.56** | 4.47 | 4.40 | 4.29 | 4.25 | 4.10 | 4.05 | 3.84 | 3.25 |
| `#4CC38A` | 9.48 | 9.20 | 8.94 | 8.83 | 8.65 | 8.52 | 8.32 | 8.24 | 7.94 | 7.86 | 7.44 | 6.30 |
| `#F87171` | 7.59 | 7.37 | 7.16 | 7.07 | 6.93 | 6.83 | 6.66 | 6.60 | 6.36 | 6.29 | 5.96 | 5.05 |
| `#E8B84A` | 11.39 | 11.05 | 10.73 | 10.61 | 10.39 | 10.24 | 9.99 | 9.90 | 9.53 | 9.44 | 8.94 | 7.57 |
| `#8FB4E8` | 9.86 | 9.57 | 9.30 | 9.19 | 9.00 | 8.87 | 8.65 | 8.58 | 8.26 | 8.17 | 7.74 | 6.56 |
| `#A8A0B8` | 8.39 | 8.14 | 7.91 | 7.81 | 7.65 | 7.54 | 7.36 | 7.29 | 7.02 | 6.95 | 6.58 | 5.58 |
| `#8A8A8A` | 6.08 | 5.90 | 5.73 | 5.67 | 5.55 | 5.47 | 5.34 | 5.29 | 5.09 | 5.04 | 4.77 | 4.05 |
| `#8AB4F8` | 9.96 | 9.67 | 9.39 | 9.28 | 9.10 | 8.96 | 8.74 | 8.67 | 8.34 | 8.26 | 7.82 | 6.63 |

**Reading:** every status hue passes AA on every surface in the system. `#A6A6A6` passes everywhere. Only `#7A7A7A` fails, and it fails on **every surface above `#0C0C0C`** — which is exactly where chips, inputs, hovered rows, and quiet cards live. Raising muted to `#8A8A8A` fixes it up to `#1F1F1F` (4.77) while remaining clearly tertiary.

**Failing pairs found in the file (29 frames, 39 nodes)**

| Pair (fg on bg) | Ratio | Nodes | Screens |
|---|---|---|---|
| `#7A7A7A` on `#141414` | 4.29 | 9 | CD-104, 146, 166, 169, 177 |
| `#7A7A7A` on `#111111` | 4.40 | 6 | CD-032, 125, 177 |
| `#7A7A7A` on `#0F0F0F` | 4.47 | 9 | CD-049, 050, 056, 062, 091, 137 |
| `#7A7A7A` on `#151515` | 4.25 | 3 | CD-122, 127, 132 |
| `#7A7A7A` on `#14110A` | 4.39 | 2 | CD-023, 044 |
| `#7A7A7A` on `#1A160E` | 4.20 | 3 | CD-114, 115, 118 |
| `#7A7A7A` on `#151107` / `#0D1015` / `#171717` | 4.39 / 4.44 / 4.18 | 3 | CD-101, 103, 096 |
| `#7A7A7A` on `#171B20` | 4.03 | 1 | CD-144 |
| `#5E5E5E` on `#0D0D0D` (disabled labels) | 3.00 | 3 | CD-099 "Bulk action", CD-175 "Resume", CD-176 "Set as default" |
| `#2C2C2C` on `#0A0A0A` (pager chevron `‹`) | 1.42 | 1 | CD-053 |
| Decorative `/` separators `#2C2C2C`/`#1A1A1A`/`#333333`/`#0A0A0A` on `#000000` | 1.06–1.66 | 198 | 41+23+9+15 frames — decoration only; tokenize to `--border-strong` |

*False positives removed:* avatar initials "MO"/"AC" (`#0A0A0A` on the sibling `#FAFAFA` disc) and CD-060 "Exponential" (`#0A0A0A` on sibling `#FAFAFA` active segment) are compliant; the extractor resolved only ancestor backgrounds.

### 3.3 Typography scale usage

**Font families:** Inter (UI) + JetBrains Mono (IDs, logs, payloads) — correct and consistent. Weights used: Regular, Medium, Semi Bold, Bold (4).

**Size distribution (characters and nodes)**

| Size | Characters | Share of chars | Nodes | Typical role observed |
|---|---|---|---|---|
| 38 / 36 / 32 / 30 | 346 | 0.1% | 26 | Portal/auth display, auth 32, KPI 38 |
| 28 / 27 / 26 / 24 | 528 | 0.2% | 46 | Auth titles, some KPI values |
| 22 | 522 | 0.2% | 120 | KPI values (Bold) |
| 20 | 490 | 0.2% | 73 | Newer page titles |
| 19 | 1,573 | 0.6% | 135 | Older page titles |
| 18 / 17 / 16 / 15.5 / 15 | 2,970 | 1.1% | 350 | KPI values, card headings, dialog titles |
| 14.5 / 14 / 13.5 / 13 | 11,475 | 4.1% | 748 | Auth body, section headings, 13px body |
| **12.5** | 13,924 | 5.0% | 1,160 | Row titles, labels |
| **12** | 44,254 | 15.9% | 3,357 | Body, table cells |
| **11.5** | 44,225 | 15.9% | 2,659 | Secondary body |
| **11** | 38,872 | 14.0% | 2,374 | Labels, helper |
| 10.8 / 10.5 / 10.36 / 10 | 103,323 | **37.1%** | 6,707 | Captions, helper, chips, table headers, **body** |
| 9.8 / 9.6 / 9.5 / 9 / 8.5 / 8 / 7.5 | 15,843 | **5.7%** | 1,572 | Eyebrows, footnotes, badges — **below floor** |

**Scale pathologies**
- **35 distinct sizes**, including 6 non-integer sizes (9.6, 9.8, 10.36, 10.8, 10.5, 11.5) and half-pixel steps 11.5/12.5/13.5/14.5/15.5 — classic 2×-scaled 1440→720 artifacts baked in.
- **72.7% of characters < 12px; 42.8% < 11px.** Only 27.3% of content is set at 12px or larger.
- **Top single style:** `10.5/Regular/#7A7A7A` — 2,497 nodes (12.9%). Next: 12/Regular/`#A6A6A6` (1,171), 10.5/Regular/`#A6A6A6` (1,134), 9.5/Semi Bold/`#7A7A7A` (841), 11/Regular/`#7A7A7A` (834), 10/Regular/`#7A7A7A` (811).
- **Line-height:** AUTO on 18,709 of 19,319 scale entries (96.8%); explicit values only 13/14/15/16/17/18/19/20/21/22/34/40. No line-height token, so 10.5px AUTO renders at ~13px while the same size elsewhere is 15/16px.
- **Letter-spacing:** 14 values; uppercase eyebrows drift across 0.2/0.4/0.6/0.7/0.8/0.9/1/1.1/1.2/1.3px; titles use -0.2/-0.3/-0.4/-0.5/-0.6/-0.7 ad hoc.
- **Heading weight:** auth titles use Semi Bold; console page titles use Bold 700; KPI values use Bold. Brand wordmark calls for 700, but product headings should be one weight (600).
- **Min-size offenders (≤9px in 95 frames):** 8px: CD-037, 134, 135, 139; 8.5px: CD-030, 069–071, 078, 079, 113, 117, 123, 125, 129, 157; 7.5px: CD-155; 9px: the remaining 80 frames (list in §6).

### 3.4 Title hierarchy drift

**Console page-title specs (177 frames, excluding auth/portal/public shells)**

| Spec | Frames | Screens |
|---|---|---|
| 19/Bold @ x236, y66 | 50 | CD-017–024, 034, 036, 037–040, 047, 048, 057, 063, 067–073, 076–087, 090, 126–128, 136–141, 148, 155, 156 |
| 19/Bold @ x236, y88 | 15 | CD-049–056, 058–062, 088, 089 |
| 19/Bold @ x236, y86 | 13 | CD-035, 041–046, 064–066, 129–131 |
| 19/Bold @ x236, y84 | 7 | CD-134, 135, 149–152, 157 |
| 19/Bold @ x236, y62 | 14 | CD-142, 144–147, 168–169, 171–177 |
| 19/Bold @ x236, y64 | 2 | CD-074, 075 |
| 19/Bold @ x236, y82 | 1 | CD-170 |
| 19/Bold @ x240, y62 | 13 | CD-091–098, 104–108 |
| 19/Bold @ x240, y130 | 1 | CD-099 (banner pushes header down) |
| 19/Bold @ x284, y88 | 1 | CD-143 (back chevron) |
| **20/Bold @ x236, y62** | 11 | CD-109, 110, 123, 125, 158, 161–164, 166, 167 |
| **20/Bold @ x236, y86** | 4 | CD-114, 115, 117, 118 |
| **20/Bold @ x236, y88** | 1 | CD-160 |
| 18/Bold @ x308, y92 | 1 | CD-132 |
| 28/Bold @ x236, y62 | 1 | CD-121 |
| 32/Bold @ x255, y112 | 1 | CD-120 |
| **No heading ≥18px** | 14 | CD-025–033, 111, 112, 116, 133, 165 |
| Auth / portal display titles | 16 + 6 | Auth: 28/Semi Bold @784,124 (8) and @448,156 (5), 32/Semi Bold (CD-004, 006); portal/public: 32/Bold (CD-119, 120), 30/Bold (CD-153), 28/Bold (CD-121), 26/Bold (CD-154), 20/Bold @824,42 (CD-159), 26/Bold @1120,90 (CD-100–103 uptime KPI) |

**Secondary heading scale observed:** 18/Bold KPI values, 22/Bold KPI values, 16/Bold dialog titles, 15/Semi Bold section headings, 14/Semi Bold card headings, 13/Semi Bold list titles — five competing heading weights/sizes for the same level.

### 3.5 Radii, borders, strokes

**Corner radii**

| Radius | Nodes | Frames | Where observed | Verdict |
|---|---|---|---|---|
| 1 | 2,622 | 53 | Hairlines / dividers drawn as frames | Not a radius — use stroke |
| 2 | 450 | 31 | Tab indicators, focus ticks | 2px indicator token |
| 3 / 4 / 5 | 63 / 321 / 217 | 17 / 105 / 39 | Tags, small inputs, checkboxes | Consolidate to 4 |
| 6 | 1,044 | 154 | 24–28px buttons, compact controls, inputs | Keep as `radius-sm` |
| **7** | **1,213** | **160** | Console buttons, inputs, selects, segmented controls | **Outlier → 8** |
| 8 | 527 | 140 | KPI cards, some buttons/inputs | Card or control? pick one role |
| 9 | 175 | 58 | Runs table, some cards | Outlier → 10 |
| **10** | **897** | **156** | Cards, auth buttons/inputs, dialogs | `radius-lg` (cards/dialogs) |
| 11 | 387 | 76 | Cards on pages 13–15, 18–19 | Outlier → 10 |
| 12 | 219 | 110 | Cards/drawers | Outlier → 10 or 14 |
| 13 / 14 / 15 / 16 / 24 | 43 / 33 / 6 / 5 / 2 | 15 / 20 / 5 / 5 / 2 | Auth cards (14), onboarding (14), one-off 24 | Auth `radius-xl` 14; drop 24 |
| 99 | 773 | 85 | Status pills, avatars, tags | Keep `radius-full` |

**Stroke weights:** 1px (6,536 nodes), 1.25 (2,666), 1.167 (1,022), 1.333 (731), 1.5 (414), 2 (116), plus scaled icon values 0.78–2.4. The fractional values are scaled 1px/1.25px strokes and should be snapped to 1px (borders) / 2px (icons).

**Border colors:** `#1A1A1A` (2,440 strokes, 172 frames) and `#2C2C2C` (1,271 strokes, 174 frames) are solid approximations of `--hairline` / `--border-strong`. Topbar/sidebar hairlines are `#1A1A1A` 1×900 and 1228×1 frames named "Sidebar hairline"/"Topbar hairline" — tokenize.

### 3.6 Shell geometry, margins, density

| Element | Measured | Frames | Recommendation |
|---|---|---|---|
| Rail | 212×900, `#050505` bg, 1px `#1A1A1A` hairline | 153 | Keep 212 |
| Setup rail | 300×836, `#050505` bg | 6 (CD-011–016) | Keep as separate `SetupRail 300` token or align to 280; document |
| No rail | Auth, portal, status | 18 | Separate shells (Auth, Portal, Public) |
| Topbar | 46px tall, `#000000` bg, 1px hairline, starts x=213 | 153 | Keep 46 |
| Portal topbar | 64px tall, `#080808`/`#000000` | 6 (CD-119, 120, 153, 154 + 2) | Document Portal shell token |
| Public/status topbar | 76px tall, `#050505` | 2 (CD-100–103) | Document Public shell token |
| Content inset | title x=236 (212 + 24); 240 on 8 frames | 153 | Lock 24px inset; remove x=240 |
| Header y | title y=66 list pages; 86 detail pages; 62/64/82/84/88 outliers | — | 66 / 86 only |
| KPI card | 285×62, radius 8, padding 14/10, value 22/Bold, label 10–11 muted | 80 KPIs | Radius 10, padding 16, value 22/Semi Bold, label 11/Regular |
| Table | radius 9, header 32px, TH 11px at x=44, 1px rows | 14 | Radius 10, header 36, TH 12/Semi Bold sentence case, cell px 16 |
| Inputs | heights 28/30/32/34/36/38/48; radius 7 (console) / 10 (auth); bg `#050505` or `#0A0A0A`; border `#1A1A1A`/`#2C2C2C`/`#3A3A3A` | — | 32px (console) / 48px (auth), radius 8/14, bg `#111111`, border `--border-strong` |

### 3.7 Buttons — 47 variants

| Variant family | Height | Radius | Font | Count | Examples |
|---|---|---|---|---|---|
| Primary (white) | 30 | 7 | 12/Semi Bold | 20 | CD-034, 036 "Run a task" |
| Primary (white) | 32 | 7 | 12/Semi Bold | 38 | CD-032, 034 "Replay run" |
| Primary (white) | 34 | 7 | 12/Semi Bold | 7 | CD-019, 036 |
| Primary (white) | 36 | 7 | 12/Semi Bold | 4 | CD-090, 132 |
| Primary (white) | 46/48 | 10 | 14/Semi Bold | 10+5 | CD-001, 002 auth; CD-011 onboarding |
| Primary (white) | 30 | 7 | 11.5/Semi Bold | 3 | CD-130, 131 |
| Secondary (outline) | 28/30/32/34 | 7 | 11–12/Semi Bold | 45+14+48+11 | CD-024, 027–031, 049, 055 |
| Secondary compact | 24/26 | 6/7 | 10.5/Semi Bold | 10+16 | CD-138, 148, 149 |
| Secondary auth | 44/48 | 10 | 13/14/Semi Bold | 3+8 | CD-001, 002, 008 |
| Ghost | 30–40 | 7/10 | 12–13/Semi Bold | 8 | CD-010, 012, 032, 033 |
| Danger solid | 34 | 7 | 12/Semi Bold | 2 | CD-033, 055 "Cancel run/batch" |
| Danger outline | 30–36 | 7 | 11–12/Semi Bold | 4 | CD-086, 136, 137, 139 |
| Warning | 34 | 7 | 12/Semi Bold | 1 | CD-061 "Pause queue" |
| Disabled | 26–28 | 7 | 12/Semi Bold | 17 | CD-053, 027, 049 — two label colors (`#A6A6A6` / `#7A7A7A`) |

**Recommendation:** 3 variants (primary, secondary, ghost) + danger (one recipe: outline `#2B1818`/`#F87171`/`#6E3535` for destructive-in-context; solid `#F87171` only for terminal confirm) × 3 sizes: sm 28 (radius 6, 11px), md 32 (radius 8, 12px), lg 48 (auth only, radius 14, 14px). Retire 24/26/30/34/36/38/40/44/46.

### 3.8 Chips / status — 60 recipes for 7 states

| State | Canonical recipe (token) | Observed recipe variants (fg / bg / border / height / font) |
|---|---|---|
| Succeeded / active | `#4CC38A` / `#122019` / `#1F4533` / 24 / 11.5 | `#0E1B15`/`#1F4D38` h22 fs10.5; `#122019`/`#1F4533` h22 fs10.5, h22 fs11.5, h24 fs11.5, h22 fs10, h24 fs10.5, h26 fs11; `#0E1B15` h26 fs11.5, h26 fs12; `#13221B` |
| Failed | `#F87171` / `#271616` / `#562B2B` / 22 / 10.5 | `#1D1213`/`#5A2A2A` h22 fs10.5 (48 uses); `#271616`/`#562B2B` h22 fs10.5, h24 fs11.5, h22 fs11.5; `#2B1818`/`#6E3535`; `#1F1010`/`#5A2626`; `#291717` |
| Retry / waiting | `#E8B84A` / `#251F12` / `#51421E` / 22 / 10.5 | `#1C1810`/`#5A4618` h22 fs10.5 (31), h22 fs10, h24 fs10.5; `#251F12`/`#51421E` h24 fs11.5 (13), h22 fs10.5, h22 fs11.5, h22 fs10, h26 fs11, h21 fs10.5; `#0A0A0A`/`#2C2C2C` outline-only warning |
| Running | `#8FB4E8` / `#1A1E25` / `#354051` / 22 / 10.5 | `#111823`/`#2C4466` h22 fs10.5 (38), h22 fs10; `#1A1E25`/`#354051` h22 fs10.5; `#1B2027`/`#374455`; **green `#4CC38A` "Running"/"Live" on CD-014, 133, 138, 139, 141** |
| Unknown / partial | `#A8A0B8` / `#1D1C1F` / `#3D3A42` / 22 / 10.5 | `#17161C`/`#3B3747`; `#1D1C1F`/`#3D3A42`; `#15131A`/`#3A3548` |
| Queued / cancelled | `#8A8A8A` / `#191919` / `#333333` / 22 / 10.5 | `#101010`/`#2C2C2C` (11); `#191919`/`#333333` h21, h22, h24; `#151515`/`#333333`; `#121212`/`#2A2A2A`; `#0A0A0A`/`#1A1A1A` with `#A6A6A6` label |
| Neutral / info / filter pill | `#A6A6A6` / `#0A0A0A` / `#2C2C2C` / 30 / 11 | `#A6A6A6`/`#101010`/`#2C2C2C`; `#A6A6A6`/`#111111`/`#2C2C2C`; `#A6A6A6`/`#0A0A0A`/`#2C2C2C` h32, h34, h22, h26; token tags `#A6A6A6`/`#050505`/`#1A1A1A` h20 r5; count badges h16 |

Chip heights in active use: **16, 20, 21, 22, 24, 26, 28, 30, 32, 34**. Font sizes: **10, 10.5, 11, 11.5, 12**.

### 3.9 Cards and inputs

**Cards:** radius 10 bg `#0A0A0A` border `#1A1A1A` (33), radius 14 (6), radius 8 (6), radius 12 (2), radius 9 (1), radius 10 bg `#050505` (2), radius 14 border `#1F1F1F` (2), radius 10 border `#8AB4F8` (1 focus). Padding is absolute-positioned (14/10 KPI, 16 elsewhere) — no 4/8 grid.

**Inputs/selects/search:** heights 28, 30, 32, 34, 36, 38, 48; radius 7 (console) vs 10 (auth); bg `#050505` vs `#0A0A0A`; border `#1A1A1A`, `#2C2C2C`, `#3A3A3A`; focus `#8AB4F8`. 67 input variants counted.

### 3.10 System hygiene

| Asset type | Count | Used? |
|---|---|---|
| Variables | 19 (`bg/page`, `bg/card`, `bg/sunken`, `ink/primary`, `ink/secondary`, `ink/muted`, `border/hairline`, `border/strong`, `action/primary-bg`, `action/primary-fg`, `action/focus`, `status/*` ×7) | **0 bindings** |
| Text styles | 0 | — |
| Paint styles | 0 | — |
| Effect styles | 0 | — |
| Components | 0 | — |
| Component instances | 0 | — |
| Raw frames inside CD screens | 15,141 | — |

Variables define only the dark hex equivalents; the alpha hairline/strong values, status surfaces/borders, elevation surfaces, radii, spacing, and typography scale are not tokenized anywhere — neither in variables nor in `design/COLOR-SYSTEM.md` v3.0. (Note: `research/92-extracted-site-colors.md` states alpha hairline and status-border tokens were "applied" to COLOR-SYSTEM.md, but the shipped v3.0 file does not contain them — the doc and the file have diverged.)

---

## 4. Recommended token and scale updates (`design/COLOR-SYSTEM.md` → v3.1)

### 4.1 Dark theme — changed and added tokens

| Token | Current | Proposed | Why |
|---|---|---|---|
| `--ink-muted` | `#7A7A7A` | **`#8A8A8A`** | 5.73:1 on card, 5.29 on `#151515`, 4.77 on `#1F1F1F`. Old value fails on every elevated surface. |
| `--ink-disabled` | — | `#5E5E5E` (text, disabled controls only) | Explicit exemption; never used for readable copy. |
| `--bg-hover` | — | `#141414` | Replaces 407 ad-hoc fills |
| `--bg-raised` | — | `#1A1A1A` | Table headers, selected rows (replaces 1,498 fills) |
| `--bg-inset` | — | `#111111` | Inputs, quiet cards (replaces 158 fills) |
| `--bg-panel` | — | `#0C0C0C` | Auth/onboarding panels, inner cards (replaces 292 fills) |
| `--border-subtle` | — | `rgba(255,255,255,.06)` | Row dividers inside cards |
| `--hairline` | `rgba(255,255,255,.09)` | unchanged (bind it) | Replaces 2,440 `#1A1A1A` strokes |
| `--border-strong` | `rgba(255,255,255,.17)` | unchanged (bind it) | Replaces 1,271 `#2C2C2C` strokes |
| `--status-success-surface` | — | `#122019` (12% mix) | Canonical; retires `#0E1B15`, `#13221B`, … |
| `--status-success-border` | — | `#1F4533` (30% mix) | Canonical; retires `#1F4D38`, `#204936` |
| `--status-failed-surface` | — | `#271616` | Canonical; retires `#1D1213`, `#2B1818` |
| `--status-failed-border` | — | `#562B2B` | Canonical; retire `#5A2A2A`, `#6E3535` (use only for danger button border) |
| `--status-retry-surface` | — | `#251F12` | Canonical; retires `#1C1810`, `#17140E` |
| `--status-retry-border` | — | `#51421E` | Canonical; retires `#5A4618`, `#554520` |
| `--status-running-surface` | — | `#1A1E25` | Canonical; retires `#111823`, `#1B2027` |
| `--status-running-border` | — | `#354051` | Canonical; retires `#2C4466`, `#374455` |
| `--status-unknown-surface` | — | `#1D1C1F` | Canonical; retires `#17161C`, `#15131A` |
| `--status-unknown-border` | — | `#3D3A42` | Canonical; retires `#3B3747`, `#3A3548` |
| `--status-cancelled-surface` | — | `#191919` | Canonical; retires `#101010`, `#151515`, `#121212` |
| `--status-cancelled-border` | — | `#333333` | Canonical; retires `#2C2C2C`, `#2A2A2A` |
| `--on-primary` / `--on-status` | — | `#0A0A0A` / `#0A0A0A` | Explicit "on" foreground tokens (research/92 pattern) |
| `--chart-1…5` | — | `#FAFAFA`, `#8AB4F8`, `#A6A6A6`, `#5E7FA8`, `#7A7A7A` | Categorical charts must not borrow status hues |
| `--radius-xs/sm/md/lg/xl/full` | — | `4 / 6 / 8 / 10 / 14 / 999` | Replaces 18 radii: tags 4, compact 6, controls 8, cards 10, auth cards/dialogs 14, pills full |
| `--space-1…10` | — | `4, 8, 12, 16, 20, 24, 32, 40, 48, 64` | Content inset 24, card padding 16, row height 36/40, section gap 24 |
| `--stroke-hairline` / `--stroke-icon` | — | `1px` / `2px` | Snap 6 weights → 2 |

Status recipe to enforce everywhere: `background: color-mix(in srgb, <status> 12%, #0A0A0A)`, `border: 1px solid color-mix(in srgb, <status> 30%, transparent)`, `color: <status>`, chip height 22 (console) / 24 (pill), font 11/Semi Bold, radius full, icon 14px + label. **Running and Live always use `--status-running` blue.**

### 4.2 Typography scale (add a "Typography" section to COLOR-SYSTEM.md)

| Token | Size / LH / Weight / Tracking | Use |
|---|---|---|
| `display-lg` | 32 / 40 / 600 / -0.6 | Auth marketing panel only (CD-001–010) |
| `display` | 28 / 34 / 600 / -0.5 | Auth card title, onboarding title |
| `h1` | 20 / 28 / 600 / -0.2 | Console page title (x=236, y=66 list / y=86 detail); KPI card titles |
| `h2` | 16 / 24 / 600 / -0.1 | Section / dialog title |
| `h3` | 14 / 20 / 600 / 0 | Card / panel heading |
| `body` | 13 / 20 / 400 / 0 | Primary prose, form values |
| `body-sm` | 12 / 18 / 400 / 0 | Table cells, secondary prose, helper |
| `label` | 12 / 16 / 600 / 0 | Buttons (md), field labels, table headers (sentence case) |
| `label-sm` | 11 / 16 / 600 / 0 | Buttons (sm), chips, tabs, compact labels |
| `caption` | 11 / 16 / 400 / 0 | Metadata, timestamps, helper **— hard floor** |
| `eyebrow` | 11 / 16 / 600 / 0.8 | Uppercase section eyebrows only (one tracking value) |
| `mono` | 12 / 18 / 400 / 0 | IDs, logs, payloads (JetBrains Mono) |
| `mono-sm` | 11 / 16 / 400 / 0 | Inline IDs in dense tables |
| `kpi` | 22 / 28 / 600 / -0.2 | KPI values (tabular numerals); label = `caption` |
| `button-lg` | 14 / 20 / 600 / 0 | Auth / onboarding primary only |

Rules: 10 sizes total (down from 35); **no text below 11px**; 10.5px only inside `eyebrow` (uppercase, tracked); explicit line-height on every style (retire AUTO); weights 400/500/600 only (retire Bold 700 from product UI except wordmark/display); sentence case for labels/table headers; `font-variant-numeric` tabular on KPI and table numerics.

**Title normalization:** console `h1` = 20/600 at x=236, y=66 (list) or y=86 (detail with breadcrumb). Auth = 28/600. Onboarding = 28/600. Dialog = 16/600. Portal = 28/600. Retire 19/Bold, 20/Bold, 18/Bold, 28/Bold, 30/Bold, 32/Bold, and x=240/255/284/308/356.

### 4.3 Light theme ("Paper")

No CD frame uses Paper, so no drift measured. Apply the same new tokens derived: `--ink-muted #6E6E6E` is 4.8:1 on `#F7F7F5` and 5.1:1 on `#FFFFFF` — safe; add the same surface/border/status-surface/status-border set computed over `#FFFFFF` and bind variables with mode switching.

---

## 5. Mobbin / real-product benchmark (12 dark screens reviewed)

| Product (screen) | Dark canvas & surfaces | Type / density | What to copy |
|---|---|---|---|
| [Vercel — Analytics](https://mobbin.com/screens/900542f7-c157-4445-8f88-d79dca719c7a) | Pure black canvas, 1px sidebar divider, white primary button, blue only in chart | 12–13px table, 11px muted captions, generous row height | One accent (blue) for data, white for actions; zero chip noise |
| [Linear — Preferences](https://mobbin.com/screens/c968b3b2-82a5-4044-8e4a-0bec5683dec5) | Near-black page + slightly lifted sidebar, alpha hairlines | 13px row title / 12px muted helper, 40–48px rows, single column ~560px | Calm settings density; labels regular/medium, not bold everywhere; one accent for toggles |
| [Neon — Monitoring](https://mobbin.com/screens/cf45e7bf-4a0e-40cc-9db5-a29845b58d4e) | Charcoal panels with 1px borders, mint accent only for live data | 20–24px page title, 12px labels, monospace numerics | Clear H1 → section → label → value ramp; rounded panels with consistent 8–10px radius |
| [Sentry — Frontend](https://mobbin.com/screens/0d36d77b-3d6d-4832-8a28-568583ddab75) | Purple-tinted dark, status colors reserved for badges and charts | Dense 12px table, 11px meta, pill badges only for status | Status colors carry meaning only in badges; table density at 12px, not 10px |
| [StackAI — Project Analytics](https://mobbin.com/screens/03fb91f0-89d0-45e6-ada1-34d533a3febf) | Black canvas, `#111`-class elevated KPI cards, uniform radius | 12px axis labels, 11px metadata, 19–20px KPI values | Uniform KPI card geometry; two-level ink hierarchy |
| [Amplitude — Web Engagement](https://mobbin.com/screens/344eff63-ec06-419c-ae75-246c625357fe) | Navy-dark panels, one blue accent for active nav/tab/selected | 12px labels, 24–26px page title, clear section headings | Single accent used for selection state only |
| [Langdock — Preferences](https://mobbin.com/screens/f2cf1387-4276-41e1-af2b-c17e7a0bd4c3) | Dark charcoal, sidebar + single column form, blue accent | 13px labels, 12px muted helper, 44px rows | Settings page pattern: label + helper left, control right, hairlines between rows |
| [Plain — Appearance](https://mobbin.com/screens/6f315240-783e-460f-a698-2d79df004546) | Near-black with subtle panel lift, indigo accent | 14px row title, 12px helper, large section gaps | Generous section spacing instead of extra dividers |
| [Graphite — Preferences](https://mobbin.com/screens/d72b17de-7e8c-4a18-86a8-b4cd8bfa13d3) | Black canvas + `#111` sidebar, low-contrast hairlines | 13px body, 12px muted, monospace code block 12px | Mono block at 12px; muted text still comfortably readable |
| [Cofounder — Database](https://mobbin.com/screens/76b0bc4b-3577-46a2-9e23-726ec36184f3) | `#0D0D0D` canvas, `#161616` panels, mint accent | 13px nav, 12px table rows, 11px metadata | Two-step elevation only; no 5 shades of gray cards |
| [X — Display settings](https://mobbin.com/screens/e00feb2a-5421-448c-a2af-98f4313c9ab9) | Pure black, `#2F3336` hairlines, blue accent | 15px row title, 13px helper | Hairlines as the only separator; high-contrast body text |
| [SoundCloud — Settings](https://mobbin.com/screens/3cd623f2-de68-4e56-bc38-881691b2d191) | Dark charcoal form, white primary button | 12px labels above 32px inputs | Compact form density done with 12px labels, not 10px |

**Benchmark conclusions**
1. **Mature dark consoles set body/table text at 12–13px and never drop captions below 11px.** Cadelora's 10.5px-dominant scale (and 95 frames with ≤9px) is the clearest gap versus Vercel/Linear/Neon/Sentry.
2. **They use 2–3 surface steps, not 8.** Vercel/Linear/Graphite/Cofounder: canvas, panel, hover — everything else is alpha hairline. Cadelora has `#000/#050505/#0A0A0A/#0C0C0C/#0F0F0F/#111111/#141414/#191919/#1A1A1A/#1F1F1F`.
3. **One accent, reserved for state.** Blue (Vercel/Amplitude/Langdock/X) or indigo (Linear/Plain) marks active/selected/focus only; status hues appear only inside badges. Cadelora's chart series reusing status hues breaks that rule.
4. **Settings/detail pages use a single column with 40–48px rows and 12–13px text**, not two-column 10.5px walls; density comes from spacing discipline, not shrinking type.
5. **Type ramps are 5–6 steps** (title 20–24, section 15–16, body 13, table 12, caption 11, mono 12), with consistent Semi Bold headings — not 35 sizes.

---

## 6. Per-page fix lists with screen IDs

**How to read the tables.** Each row is one CD screen measured in Figma. Columns: current page-title spec (`px/weight @x,y`), dominant text size/style and minimum size used, share of characters below 12px, share of fill/stroke usages that are off the 13 core tokens, count of real AA contrast failures, and the concrete fix list. Flag legend used in the global plan: **T** title drift, **S** sub-11px text, **D** density (<12px dominant), **O** off-token color, **C** contrast, **L** shell drift.

*Caveats:* (a) Auth screens CD-001–010 show high "off-token fills" because auth panels use `#0C0C0C`/`#131313`/`#161616`/`#2A2A2A` plus Google/Microsoft/GitHub brand marks — treat as tokenization candidates, not errors. (b) CD-060's single contrast hit ("Exponential" `#0A0A0A` on `#050505`) is a false positive: the label sits on a sibling `#FAFAFA` active segment. (c) Avatar initials "MO"/"AC" are compliant for the same reason. (d) CD-025–031, 111, 133 show "No page title >14px" because the extractor found no heading ≥18px — the heading is genuinely absent or ≤14px, not a parsing miss.


### 03 - Auth, SSO, MFA & Onboarding — 16 screens

| Screen | Title now | Dominant / min text | <12px | Off-token fills / strokes | Contrast fails | Fix list |
|---|---|---|---|---|---|---|
| CD-001 | 28/Semi Bold@784,124 | 12/Regular / 10.5 | 15% | 84% / 37% | 0 | Off-token fills 84% → bind tokens |
| CD-002 | 28/Semi Bold@784,124 | 12/Regular / 10.5 | 10% | 75% / 33% | 0 | Off-token fills 75% → bind tokens |
| CD-003 | 28/Semi Bold@784,124 | 12/Regular / 10.5 | 8% | 70% / 33% | 0 | Off-token fills 70% → bind tokens |
| CD-004 | 32/Semi Bold@500,248 | 12/Regular / 12 | 0% | 8% / 56% | 0 | Off-token strokes 56% → hairline/border-strong/status-border |
| CD-005 | 28/Semi Bold@784,124 | 13/Regular / 11 | 10% | 74% / 40% | 0 | Off-token fills 74% → bind tokens |
| CD-006 | 32/Semi Bold@360,232 | 12/Regular / 12 | 0% | 8% / 50% | 0 | None — canonical |
| CD-007 | 28/Semi Bold@784,124 | 14/Regular / 10.5 | 7% | 69% / 48% | 0 | Off-token fills 69% → bind tokens |
| CD-008 | 28/Semi Bold@784,124 | 13/Regular / 11 | 9% | 75% / 34% | 0 | Off-token fills 75% → bind tokens |
| CD-009 | 28/Semi Bold@784,124 | 12/Regular / 11 | 4% | 74% / 30% | 0 | Off-token fills 74% → bind tokens |
| CD-010 | 28/Semi Bold@784,124 | 12/Regular / 10.5 | 8% | 74% / 62% | 0 | Off-token fills 74% → bind tokens; Off-token strokes 62% → hairline/border-strong/status-border |
| CD-011 | 28/Semi Bold@448,156 | 11/Regular / 11 | 36% | 30% / 77% | 0 | Off-token strokes 77% → hairline/border-strong/status-border; Rail 300px → 212px |
| CD-012 | 28/Semi Bold@448,156 | 12/Regular / 10 | 12% | 39% / 70% | 0 | Off-token strokes 70% → hairline/border-strong/status-border; Rail 300px → 212px |
| CD-013 | 28/Semi Bold@448,156 | 11.5/Regular / 10 | 37% | 42% / 73% | 0 | Off-token fills 42% → bind tokens; Off-token strokes 73% → hairline/border-strong/status-border; Rail 300px → 212px |
| CD-014 | 28/Semi Bold@448,156 | 11.5/Regular / 10 | 41% | 52% / 67% | 0 | Off-token fills 52% → bind tokens; Off-token strokes 67% → hairline/border-strong/status-border; Rail 300px → 212px |
| CD-015 | 28/Semi Bold@448,156 | 11/Regular / 10 | 32% | 48% / 47% | 0 | Off-token fills 48% → bind tokens; Rail 300px → 212px |
| CD-016 | 28/Semi Bold@448,228 | 12/Regular / 11 | 10% | 76% / 46% | 0 | Off-token fills 76% → bind tokens; Rail 300px → 212px |

### 04 - Runs & Run detail — 20 screens

| Screen | Title now | Dominant / min text | <12px | Off-token fills / strokes | Contrast fails | Fix list |
|---|---|---|---|---|---|---|
| CD-017 | 19/Bold@236,66 | 11/Regular / 9.5 | 79% | 34% / 59% | 0 | Title 19/Bold → 20/Semi Bold; Min 9.5px → 11px floor; 79% chars <12px → trim 10.5px; Off-token strokes 59% → hairline/border-strong/status-border |
| CD-018 | 19/Bold@236,66 | 11.5/Medium / 9.5 | 76% | 27% / 52% | 0 | Title 19/Bold → 20/Semi Bold; Min 9.5px → 11px floor; 76% chars <12px → trim 10.5px; Off-token strokes 52% → hairline/border-strong/status-border |
| CD-019 | 19/Bold@236,66 | 11/Regular / 9.5 | 47% | 13% / 38% | 0 | Title 19/Bold → 20/Semi Bold; Min 9.5px → 11px floor |
| CD-020 | 19/Bold@236,66 | 10.5/Regular / 9.5 | 61% | 66% / 43% | 0 | Title 19/Bold → 20/Semi Bold; Min 9.5px → 11px floor; Off-token fills 66% → bind tokens |
| CD-021 | 19/Bold@236,66 | 11/Regular / 9.5 | 77% | 29% / 54% | 0 | Title 19/Bold → 20/Semi Bold; Min 9.5px → 11px floor; 77% chars <12px → trim 10.5px; Off-token strokes 54% → hairline/border-strong/status-border |
| CD-022 | 19/Bold@236,66 | 11/Regular / 9.5 | 81% | 34% / 60% | 0 | Title 19/Bold → 20/Semi Bold; Min 9.5px → 11px floor; 81% chars <12px → body 12/13px; Off-token strokes 60% → hairline/border-strong/status-border |
| CD-023 | 19/Bold@236,66 | 11/Regular / 9.5 | 61% | 33% / 38% | 2 | Title 19/Bold → 20/Semi Bold; Min 9.5px → 11px floor; Contrast: #7A7A7A on #14110A (4.39); #7A7A7A on #14110A (4.39) |
| CD-024 | 19/Bold@236,66 | 12.5/Regular / 10 | 22% | 24% / 28% | 0 | Title 19/Bold → 20/Semi Bold |
| CD-025 | auth/none | 11/Regular / 9.5 | 83% | 23% / 53% | 0 | No page title >14px: add Page title 20/600; Min 9.5px → 11px floor; 83% chars <12px → body 12/13px; Off-token strokes 53% → hairline/border-strong/status-border |
| CD-026 | auth/none | 11/Regular / 9.5 | 82% | 18% / 52% | 0 | No page title >14px: add Page title 20/600; Min 9.5px → 11px floor; 82% chars <12px → body 12/13px; Off-token strokes 52% → hairline/border-strong/status-border |
| CD-027 | auth/none | 11/Regular / 9.5 | 83% | 25% / 56% | 0 | No page title >14px: add Page title 20/600; Min 9.5px → 11px floor; 83% chars <12px → body 12/13px; Off-token strokes 56% → hairline/border-strong/status-border |
| CD-028 | auth/none | 10.5/Regular / 9.5 | 88% | 26% / 59% | 0 | No page title >14px: add Page title 20/600; Min 9.5px → 11px floor; 88% chars <12px → body 12/13px; Off-token strokes 59% → hairline/border-strong/status-border |
| CD-029 | auth/none | 11/Regular / 9.5 | 83% | 26% / 56% | 0 | No page title >14px: add Page title 20/600; Min 9.5px → 11px floor; 83% chars <12px → body 12/13px; Off-token strokes 56% → hairline/border-strong/status-border |
| CD-030 | auth/none | 11/Regular / 8.5 | 81% | 24% / 58% | 0 | No page title >14px: add Page title 20/600; Min 8.5px → 11px floor; 81% chars <12px → body 12/13px; Off-token strokes 58% → hairline/border-strong/status-border |
| CD-031 | auth/none | 10.5/Regular / 9.5 | 83% | 29% / 56% | 0 | No page title >14px: add Page title 20/600; Min 9.5px → 11px floor; 83% chars <12px → body 12/13px; Off-token strokes 56% → hairline/border-strong/status-border |
| CD-032 | 16/Bold@464,188 | 11/Regular / 9.5 | 83% | 25% / 60% | 1 | Dialog/heading 16/Bold → Heading-3 18/600; Min 9.5px → 11px floor; 83% chars <12px → body 12/13px; Off-token strokes 60% → hairline/border-strong/status-border; Contrast: #7A7A7A on #111111 (4.4) |
| CD-033 | 16/Bold@518,222 | 11/Regular / 9.5 | 80% | 27% / 60% | 0 | Dialog/heading 16/Bold → Heading-3 18/600; Min 9.5px → 11px floor; 80% chars <12px → body 12/13px; Off-token strokes 60% → hairline/border-strong/status-border |
| CD-034 | 19/Bold@236,66 | 11/Regular / 9 | 78% | 39% / 56% | 0 | Title 19/Bold → 20/Semi Bold; Min 9px → 11px floor; 78% chars <12px → trim 10.5px; Off-token strokes 56% → hairline/border-strong/status-border |
| CD-035 | 19/Bold@236,86 | 10.5/Regular / 9.5 | 86% | 46% / 50% | 0 | Title 19/Bold → 20/Semi Bold; y=86 (detail header); Min 9.5px → 11px floor; 86% chars <12px → body 12/13px; Off-token fills 46% → bind tokens |
| CD-036 | 19/Bold@236,66 | 10.5/Regular / 9.5 | 85% | 32% / 64% | 0 | Title 19/Bold → 20/Semi Bold; Min 9.5px → 11px floor; 85% chars <12px → body 12/13px; Off-token strokes 64% → hairline/border-strong/status-border |

### 10 - Settings — 19 screens

| Screen | Title now | Dominant / min text | <12px | Off-token fills / strokes | Contrast fails | Fix list |
|---|---|---|---|---|---|---|
| CD-081 | 19/Bold@236,66 | 12/Regular / 9.5 | 38% | 34% / 44% | 0 | Title 19/Bold → 20/Semi Bold; Min 9.5px → 11px floor |
| CD-082 | 19/Bold@236,66 | 12/Regular / 9.5 | 43% | 32% / 47% | 0 | Title 19/Bold → 20/Semi Bold; Min 9.5px → 11px floor |
| CD-083 | 19/Bold@236,66 | 12/Regular / 9.5 | 19% | 49% / 10% | 0 | Title 19/Bold → 20/Semi Bold; Min 9.5px → 11px floor; Off-token fills 49% → bind tokens |
| CD-084 | 19/Bold@236,66 | 12/Regular / 9.5 | 54% | 29% / 34% | 0 | Title 19/Bold → 20/Semi Bold; Min 9.5px → 11px floor |
| CD-085 | 19/Bold@236,66 | 11.5/Regular / 9.5 | 58% | 28% / 36% | 0 | Title 19/Bold → 20/Semi Bold; Min 9.5px → 11px floor |
| CD-086 | 19/Bold@236,66 | 12/Regular / 9.5 | 49% | 29% / 37% | 0 | Title 19/Bold → 20/Semi Bold; Min 9.5px → 11px floor |
| CD-087 | 19/Bold@236,66 | 10.5/Regular / 9.5 | 60% | 44% / 45% | 0 | Title 19/Bold → 20/Semi Bold; Min 9.5px → 11px floor; Off-token fills 44% → bind tokens |
| CD-088 | 19/Bold@236,88 | 11/Regular / 9.5 | 73% | 15% / 34% | 0 | Title 19/Bold → 20/Semi Bold; y=88 → 66; Min 9.5px → 11px floor; 73% chars <12px → trim 10.5px |
| CD-089 | 19/Bold@236,88 | 10.5/Regular / 9.5 | 62% | 52% / 33% | 0 | Title 19/Bold → 20/Semi Bold; y=88 → 66; Min 9.5px → 11px floor; Off-token fills 52% → bind tokens |
| CD-090 | 19/Bold@236,66 | 10.5/Regular / 9.5 | 64% | 42% / 46% | 0 | Title 19/Bold → 20/Semi Bold; Min 9.5px → 11px floor; Off-token fills 42% → bind tokens |
| CD-091 | 19/Bold@240,62 | 10.5/Regular / 9 | 86% | 71% / 43% | 3 | Title 19/Bold → 20/Semi Bold; x=240 → 236; y=62 → 66; Min 9px → 11px floor; 86% chars <12px → body 12/13px; Off-token fills 71% → bind tokens; Contrast: #7A7A7A on #0F0F0F (4.47) |
| CD-092 | 19/Bold@240,62 | 10.5/Regular / 9 | 73% | 43% / 33% | 0 | Title 19/Bold → 20/Semi Bold; x=240 → 236; y=62 → 66; Min 9px → 11px floor; 73% chars <12px → trim 10.5px; Off-token fills 43% → bind tokens |
| CD-093 | 19/Bold@240,62 | 10.5/Regular / 9 | 74% | 40% / 43% | 0 | Title 19/Bold → 20/Semi Bold; x=240 → 236; y=62 → 66; Min 9px → 11px floor; 74% chars <12px → trim 10.5px |
| CD-094 | 19/Bold@240,62 | 10.5/Regular / 9 | 77% | 40% / 40% | 0 | Title 19/Bold → 20/Semi Bold; x=240 → 236; y=62 → 66; Min 9px → 11px floor; 77% chars <12px → trim 10.5px |
| CD-095 | 19/Bold@240,62 | 10.5/Regular / 9 | 77% | 44% / 43% | 0 | Title 19/Bold → 20/Semi Bold; x=240 → 236; y=62 → 66; Min 9px → 11px floor; 77% chars <12px → trim 10.5px; Off-token fills 44% → bind tokens |
| CD-096 | 19/Bold@240,62 | 10.5/Regular / 9 | 76% | 56% / 40% | 1 | Title 19/Bold → 20/Semi Bold; x=240 → 236; y=62 → 66; Min 9px → 11px floor; 76% chars <12px → trim 10.5px; Off-token fills 56% → bind tokens; Contrast: #7A7A7A on #171717 (4.18) |
| CD-097 | 19/Bold@240,62 | 10.5/Regular / 9 | 80% | 44% / 41% | 0 | Title 19/Bold → 20/Semi Bold; x=240 → 236; y=62 → 66; Min 9px → 11px floor; 80% chars <12px → body 12/13px; Off-token fills 44% → bind tokens |
| CD-098 | 19/Bold@240,62 | 10.5/Regular / 9 | 68% | 46% / 35% | 0 | Title 19/Bold → 20/Semi Bold; x=240 → 236; y=62 → 66; Min 9px → 11px floor; 68% chars <12px → trim 10.5px; Off-token fills 46% → bind tokens |
| CD-099 | 19/Bold@240,130 | 10.5/Regular / 9 | 77% | 49% / 51% | 2 | Min 9px → 11px floor; 77% chars <12px → trim 10.5px; Off-token fills 49% → bind tokens; Off-token strokes 51% → hairline/border-strong/status-border; Contrast: #5E5E5E on #0D0D0D (3) |

### 13 - Differentiators A — 17 screens

| Screen | Title now | Dominant / min text | <12px | Off-token fills / strokes | Contrast fails | Fix list |
|---|---|---|---|---|---|---|
| CD-109 | 20/Bold@236,62 | 10.5/Regular / 9 | 78% | 42% / 42% | 0 | Title 20/Bold → 20/Semi Bold (or 19→20 global); Min 9px → 11px floor; 78% chars <12px → trim 10.5px; Off-token fills 42% → bind tokens |
| CD-110 | 20/Bold@236,62 | 11/Regular / 9 | 84% | 48% / 40% | 0 | Title 20/Bold → 20/Semi Bold (or 19→20 global); Min 9px → 11px floor; 84% chars <12px → body 12/13px; Off-token fills 48% → bind tokens |
| CD-111 | auth/none | 11/Regular / 9 | 80% | 29% / 21% | 0 | No page title >14px: add Page title 20/600; Min 9px → 11px floor; 80% chars <12px → body 12/13px |
| CD-112 | 16/Bold@404,160 | 11/Regular / 9 | 79% | 27% / 24% | 0 | Dialog/heading 16/Bold → Heading-3 18/600; Min 9px → 11px floor; 79% chars <12px → trim 10.5px |
| CD-113 | 28/Bold@354,242 | 10.5/Regular / 8.5 | 83% | 21% / 26% | 0 | Heading weight Bold→Semi Bold, use Display token 28/Bold; Min 8.5px → 11px floor; 83% chars <12px → body 12/13px |
| CD-114 | 20/Bold@236,86 | 10.5/Regular / 9 | 80% | 24% / 37% | 1 | Title 20/Bold → 20/Semi Bold (or 19→20 global); Min 9px → 11px floor; 80% chars <12px → body 12/13px; Contrast: #7A7A7A on #1A160E (4.2) |
| CD-115 | 20/Bold@236,86 | 10.5/Regular / 9 | 83% | 25% / 40% | 1 | Title 20/Bold → 20/Semi Bold (or 19→20 global); Min 9px → 11px floor; 83% chars <12px → body 12/13px; Contrast: #7A7A7A on #1A160E (4.2) |
| CD-116 | auth/none | 10.5/Regular / 9 | 86% | 39% / 36% | 0 | No page title >14px: add Page title 20/600; Min 9px → 11px floor; 86% chars <12px → body 12/13px |
| CD-117 | 20/Bold@236,86 | 10.5/Regular / 8.5 | 80% | 53% / 34% | 0 | Title 20/Bold → 20/Semi Bold (or 19→20 global); Min 8.5px → 11px floor; 80% chars <12px → body 12/13px; Off-token fills 53% → bind tokens |
| CD-118 | 20/Bold@236,86 | 10.5/Regular / 9 | 80% | 25% / 36% | 1 | Title 20/Bold → 20/Semi Bold (or 19→20 global); Min 9px → 11px floor; 80% chars <12px → body 12/13px; Contrast: #7A7A7A on #1A160E (4.2) |
| CD-119 | 38/Bold@449,228 | 12.5/Regular / 12 | 0% | 56% / 42% | 0 | Off-token fills 56% → bind tokens; Topbar 64px → 46px |
| CD-120 | 32/Bold@255,112 | 13/Regular / 12 | 0% | 36% / 44% | 0 | Title 32/Bold outlier → 20/Semi Bold console token; Topbar 64px → 46px |
| CD-121 | 28/Bold@236,62 | 12.5/Regular / 11 | 8% | 27% / 38% | 0 | Title 28/Bold outlier → 20/Semi Bold console token |
| CD-122 | 24/Bold@342,50 | 12.5/Regular / 11 | 7% | 47% / 36% | 1 | Heading weight Bold→Semi Bold, use Display token 24/Bold; Off-token fills 47% → bind tokens; Contrast: #7A7A7A on #151515 (4.25) |
| CD-123 | 20/Bold@236,62 | 11/Regular / 8.5 | 74% | 45% / 33% | 0 | Title 20/Bold → 20/Semi Bold (or 19→20 global); Min 8.5px → 11px floor; 74% chars <12px → trim 10.5px; Off-token fills 45% → bind tokens |
| CD-124 | 20/Bold@356,86 | 10.5/Regular / 9 | 82% | 49% / 30% | 0 | Min 9px → 11px floor; 82% chars <12px → body 12/13px; Off-token fills 49% → bind tokens |
| CD-125 | 20/Bold@236,62 | 10.5/Regular / 8.5 | 74% | 35% / 36% | 2 | Title 20/Bold → 20/Semi Bold (or 19→20 global); Min 8.5px → 11px floor; 74% chars <12px → trim 10.5px; Contrast: #7A7A7A on #111111 (4.4); #7A7A7A on #111111 (4.4) |

### 14 - Differentiators B — 16 screens

| Screen | Title now | Dominant / min text | <12px | Off-token fills / strokes | Contrast fails | Fix list |
|---|---|---|---|---|---|---|
| CD-126 | 19/Bold@236,66 | 11/Regular / 9.5 | 67% | 48% / 29% | 0 | Title 19/Bold → 20/Semi Bold; Min 9.5px → 11px floor; 67% chars <12px → trim 10.5px; Off-token fills 48% → bind tokens |
| CD-127 | 19/Bold@236,66 | 10.5/Regular / 9.5 | 73% | 41% / 36% | 1 | Title 19/Bold → 20/Semi Bold; Min 9.5px → 11px floor; 73% chars <12px → trim 10.5px; Off-token fills 41% → bind tokens; Contrast: #7A7A7A on #151515 (4.25) |
| CD-128 | 19/Bold@236,66 | 11.5/Regular / 9.5 | 82% | 35% / 37% | 0 | Title 19/Bold → 20/Semi Bold; Min 9.5px → 11px floor; 82% chars <12px → body 12/13px |
| CD-129 | 19/Bold@236,86 | 11/Regular / 8.5 | 81% | 37% / 39% | 0 | Title 19/Bold → 20/Semi Bold; y=86 (detail header); Min 8.5px → 11px floor; 81% chars <12px → body 12/13px |
| CD-130 | 19/Bold@236,86 | 10.5/Regular / 9.5 | 82% | 49% / 32% | 0 | Title 19/Bold → 20/Semi Bold; y=86 (detail header); Min 9.5px → 11px floor; 82% chars <12px → body 12/13px; Off-token fills 49% → bind tokens |
| CD-131 | 19/Bold@236,86 | 10.5/Regular / 9.5 | 85% | 45% / 33% | 0 | Title 19/Bold → 20/Semi Bold; y=86 (detail header); Min 9.5px → 11px floor; 85% chars <12px → body 12/13px; Off-token fills 45% → bind tokens |
| CD-132 | 18/Bold@308,92 | 10.5/Regular / 9.5 | 86% | 30% / 35% | 1 | Title 18/Bold → 20/Semi Bold; Min 9.5px → 11px floor; 86% chars <12px → body 12/13px; Contrast: #7A7A7A on #151515 (4.25) |
| CD-133 | auth/none | 10.5/Regular / 9.5 | 85% | 46% / 35% | 0 | No page title >14px: add Page title 20/600; Min 9.5px → 11px floor; 85% chars <12px → body 12/13px; Off-token fills 46% → bind tokens |
| CD-134 | 19/Bold@236,84 | 10.5/Regular / 8 | 79% | 58% / 30% | 0 | Title 19/Bold → 20/Semi Bold; y=84 → 66; Min 8px → 11px floor; 79% chars <12px → trim 10.5px; Off-token fills 58% → bind tokens |
| CD-135 | 19/Bold@236,84 | 10.5/Regular / 8 | 83% | 55% / 29% | 0 | Title 19/Bold → 20/Semi Bold; y=84 → 66; Min 8px → 11px floor; 83% chars <12px → body 12/13px; Off-token fills 55% → bind tokens |
| CD-136 | 19/Bold@236,66 | 10.5/Regular / 9.5 | 78% | 41% / 41% | 0 | Title 19/Bold → 20/Semi Bold; Min 9.5px → 11px floor; 78% chars <12px → trim 10.5px; Off-token fills 41% → bind tokens |
| CD-137 | 19/Bold@236,66 | 10.5/Regular / 9.5 | 72% | 31% / 37% | 2 | Title 19/Bold → 20/Semi Bold; Min 9.5px → 11px floor; 72% chars <12px → trim 10.5px; Contrast: #7A7A7A on #0F0F0F (4.47); #7A7A7A on #0F0F0F (4.47) |
| CD-138 | 19/Bold@236,66 | 10.5/Regular / 9.5 | 77% | 47% / 35% | 0 | Title 19/Bold → 20/Semi Bold; Min 9.5px → 11px floor; 77% chars <12px → trim 10.5px; Off-token fills 47% → bind tokens |
| CD-139 | 19/Bold@236,66 | 10.5/Regular / 8 | 83% | 44% / 34% | 0 | Title 19/Bold → 20/Semi Bold; Min 8px → 11px floor; 83% chars <12px → body 12/13px; Off-token fills 44% → bind tokens |
| CD-140 | 19/Bold@236,66 | 10.5/Regular / 9.5 | 80% | 47% / 37% | 0 | Title 19/Bold → 20/Semi Bold; Min 9.5px → 11px floor; 80% chars <12px → body 12/13px; Off-token fills 47% → bind tokens |
| CD-141 | 19/Bold@236,66 | 11/Regular / 9.5 | 86% | 37% / 34% | 0 | Title 19/Bold → 20/Semi Bold; Min 9.5px → 11px floor; 86% chars <12px → body 12/13px |

### 05 - Schedules — 11 screens

| Screen | Title now | Dominant / min text | <12px | Off-token fills / strokes | Contrast fails | Fix list |
|---|---|---|---|---|---|---|
| CD-037 | 19/Bold@236,66 | 10.5/Regular / 8 | 79% | 53% / 51% | 0 | Title 19/Bold → 20/Semi Bold; Min 8px → 11px floor; 79% chars <12px → trim 10.5px; Off-token fills 53% → bind tokens; Off-token strokes 51% → hairline/border-strong/status-border |
| CD-038 | 19/Bold@236,66 | 10.5/Regular / 9 | 71% | 30% / 42% | 0 | Title 19/Bold → 20/Semi Bold; Min 9px → 11px floor; 71% chars <12px → trim 10.5px |
| CD-039 | 19/Bold@236,66 | 10.5/Regular / 9 | 74% | 27% / 48% | 0 | Title 19/Bold → 20/Semi Bold; Min 9px → 11px floor; 74% chars <12px → trim 10.5px |
| CD-040 | 19/Bold@236,66 | 11/Regular / 9 | 69% | 39% / 43% | 0 | Title 19/Bold → 20/Semi Bold; Min 9px → 11px floor; 69% chars <12px → trim 10.5px |
| CD-041 | 19/Bold@236,86 | 11/Regular / 9 | 81% | 34% / 46% | 0 | Title 19/Bold → 20/Semi Bold; y=86 (detail header); Min 9px → 11px floor; 81% chars <12px → body 12/13px |
| CD-042 | 19/Bold@236,86 | 11.5/Regular / 9 | 58% | 43% / 35% | 0 | Title 19/Bold → 20/Semi Bold; y=86 (detail header); Min 9px → 11px floor; Off-token fills 43% → bind tokens |
| CD-043 | 19/Bold@236,86 | 11.5/Regular / 9 | 53% | 43% / 35% | 0 | Title 19/Bold → 20/Semi Bold; y=86 (detail header); Min 9px → 11px floor; Off-token fills 43% → bind tokens |
| CD-044 | 19/Bold@236,86 | 11.5/Medium / 9 | 86% | 44% / 49% | 1 | Title 19/Bold → 20/Semi Bold; y=86 (detail header); Min 9px → 11px floor; 86% chars <12px → body 12/13px; Off-token fills 44% → bind tokens; Contrast: #7A7A7A on #14110A (4.39) |
| CD-045 | 19/Bold@236,86 | 11/Regular / 9 | 74% | 30% / 47% | 0 | Title 19/Bold → 20/Semi Bold; y=86 (detail header); Min 9px → 11px floor; 74% chars <12px → trim 10.5px |
| CD-046 | 19/Bold@236,86 | 11/Regular / 9 | 76% | 33% / 51% | 0 | Title 19/Bold → 20/Semi Bold; y=86 (detail header); Min 9px → 11px floor; 76% chars <12px → trim 10.5px; Off-token strokes 51% → hairline/border-strong/status-border |
| CD-047 | 19/Bold@236,66 | 11/Regular / 9 | 53% | 30% / 35% | 0 | Title 19/Bold → 20/Semi Bold; Min 9px → 11px floor |

### 06 - Batches — 9 screens

| Screen | Title now | Dominant / min text | <12px | Off-token fills / strokes | Contrast fails | Fix list |
|---|---|---|---|---|---|---|
| CD-048 | 19/Bold@236,66 | 10.5/Regular / 9.5 | 70% | 46% / 49% | 0 | Title 19/Bold → 20/Semi Bold; Min 9.5px → 11px floor; 70% chars <12px → trim 10.5px; Off-token fills 46% → bind tokens |
| CD-049 | 19/Bold@236,88 | 10.5/Regular / 9.5 | 74% | 32% / 41% | 1 | Title 19/Bold → 20/Semi Bold; y=88 → 66; Min 9.5px → 11px floor; 74% chars <12px → trim 10.5px; Contrast: #7A7A7A on #0F0F0F (4.47) |
| CD-050 | 19/Bold@236,88 | 10.5/Regular / 10 | 75% | 32% / 46% | 1 | Title 19/Bold → 20/Semi Bold; y=88 → 66; 75% chars <12px → trim 10.5px; Contrast: #7A7A7A on #0F0F0F (4.47) |
| CD-051 | 19/Bold@236,88 | 10.5/Regular / 9 | 76% | 38% / 44% | 0 | Title 19/Bold → 20/Semi Bold; y=88 → 66; Min 9px → 11px floor; 76% chars <12px → trim 10.5px |
| CD-052 | 19/Bold@236,88 | 11/Regular / 9.5 | 76% | 47% / 48% | 0 | Title 19/Bold → 20/Semi Bold; y=88 → 66; Min 9.5px → 11px floor; 76% chars <12px → trim 10.5px; Off-token fills 47% → bind tokens |
| CD-053 | 19/Bold@236,88 | 11/Regular / 9.5 | 76% | 38% / 63% | 1 | Title 19/Bold → 20/Semi Bold; y=88 → 66; Min 9.5px → 11px floor; 76% chars <12px → trim 10.5px; Off-token strokes 63% → hairline/border-strong/status-border; Contrast: #2C2C2C on #0A0A0A (1.42) |
| CD-054 | 19/Bold@236,88 | 10.5/Regular / 10 | 70% | 35% / 41% | 0 | Title 19/Bold → 20/Semi Bold; y=88 → 66; 70% chars <12px → trim 10.5px |
| CD-055 | 19/Bold@236,88 | 11/Regular / 9.5 | 72% | 45% / 50% | 0 | Title 19/Bold → 20/Semi Bold; y=88 → 66; Min 9.5px → 11px floor; 72% chars <12px → trim 10.5px; Off-token fills 45% → bind tokens |
| CD-056 | 19/Bold@236,88 | 10.5/Regular / 10 | 72% | 30% / 40% | 1 | Title 19/Bold → 20/Semi Bold; y=88 → 66; 72% chars <12px → trim 10.5px; Contrast: #7A7A7A on #0F0F0F (4.47) |

### 07 - Queues — 6 screens

| Screen | Title now | Dominant / min text | <12px | Off-token fills / strokes | Contrast fails | Fix list |
|---|---|---|---|---|---|---|
| CD-057 | 19/Bold@236,66 | 10.5/Regular / 10 | 78% | 35% / 47% | 0 | Title 19/Bold → 20/Semi Bold; 78% chars <12px → trim 10.5px |
| CD-058 | 19/Bold@236,88 | 10.5/Regular / 9.5 | 75% | 38% / 52% | 0 | Title 19/Bold → 20/Semi Bold; y=88 → 66; Min 9.5px → 11px floor; 75% chars <12px → trim 10.5px; Off-token strokes 52% → hairline/border-strong/status-border |
| CD-059 | 19/Bold@236,88 | 10.5/Regular / 9.5 | 77% | 22% / 53% | 0 | Title 19/Bold → 20/Semi Bold; y=88 → 66; Min 9.5px → 11px floor; 77% chars <12px → trim 10.5px; Off-token strokes 53% → hairline/border-strong/status-border |
| CD-060 | 19/Bold@236,88 | 10.5/Regular / 10 | 73% | 25% / 46% | 0 | Title 19/Bold → 20/Semi Bold; y=88 → 66; 73% chars <12px → trim 10.5px |
| CD-061 | 19/Bold@236,88 | 10.5/Regular / 9.5 | 71% | 36% / 55% | 0 | Title 19/Bold → 20/Semi Bold; y=88 → 66; Min 9.5px → 11px floor; 71% chars <12px → trim 10.5px; Off-token strokes 55% → hairline/border-strong/status-border |
| CD-062 | 19/Bold@236,88 | 10.5/Regular / 9.5 | 75% | 41% / 46% | 2 | Title 19/Bold → 20/Semi Bold; y=88 → 66; Min 9.5px → 11px floor; 75% chars <12px → trim 10.5px; Off-token fills 41% → bind tokens; Contrast: #7A7A7A on #0F0F0F (4.47) |

### 08 - Workers — 6 screens

| Screen | Title now | Dominant / min text | <12px | Off-token fills / strokes | Contrast fails | Fix list |
|---|---|---|---|---|---|---|
| CD-063 | 19/Bold@236,66 | 10/Regular / 9 | 78% | 57% / 53% | 0 | Title 19/Bold → 20/Semi Bold; Min 9px → 11px floor; 78% chars <12px → trim 10.5px; Off-token fills 57% → bind tokens; Off-token strokes 53% → hairline/border-strong/status-border |
| CD-064 | 19/Bold@236,86 | 10/Regular / 9 | 86% | 23% / 41% | 0 | Title 19/Bold → 20/Semi Bold; y=86 (detail header); Min 9px → 11px floor; 86% chars <12px → body 12/13px |
| CD-065 | 19/Bold@236,86 | 11/Regular / 9 | 79% | 57% / 37% | 0 | Title 19/Bold → 20/Semi Bold; y=86 (detail header); Min 9px → 11px floor; 79% chars <12px → trim 10.5px; Off-token fills 57% → bind tokens |
| CD-066 | 19/Bold@236,86 | 10.5/Regular / 9 | 86% | 25% / 40% | 0 | Title 19/Bold → 20/Semi Bold; y=86 (detail header); Min 9px → 11px floor; 86% chars <12px → body 12/13px |
| CD-067 | 19/Bold@236,66 | 10/Regular / 9 | 81% | 55% / 55% | 0 | Title 19/Bold → 20/Semi Bold; Min 9px → 11px floor; 81% chars <12px → body 12/13px; Off-token fills 55% → bind tokens; Off-token strokes 55% → hairline/border-strong/status-border |
| CD-068 | 19/Bold@236,66 | 10/Regular / 9 | 82% | 42% / 49% | 0 | Title 19/Bold → 20/Semi Bold; Min 9px → 11px floor; 82% chars <12px → body 12/13px; Off-token fills 42% → bind tokens |

### 09 - Usage & Billing — 12 screens

| Screen | Title now | Dominant / min text | <12px | Off-token fills / strokes | Contrast fails | Fix list |
|---|---|---|---|---|---|---|
| CD-069 | 19/Bold@236,66 | 10.5/Regular / 8.5 | 82% | 53% / 40% | 0 | Title 19/Bold → 20/Semi Bold; Min 8.5px → 11px floor; 82% chars <12px → body 12/13px; Off-token fills 53% → bind tokens |
| CD-070 | 19/Bold@236,66 | 10.5/Regular / 8.5 | 83% | 54% / 39% | 0 | Title 19/Bold → 20/Semi Bold; Min 8.5px → 11px floor; 83% chars <12px → body 12/13px; Off-token fills 54% → bind tokens |
| CD-071 | 19/Bold@236,66 | 10.5/Regular / 8.5 | 77% | 42% / 40% | 0 | Title 19/Bold → 20/Semi Bold; Min 8.5px → 11px floor; 77% chars <12px → trim 10.5px; Off-token fills 42% → bind tokens |
| CD-072 | 19/Bold@236,66 | 10.5/Regular / 8.5 | 85% | 46% / 46% | 0 | Title 19/Bold → 20/Semi Bold; Min 8.5px → 11px floor; 85% chars <12px → body 12/13px; Off-token fills 46% → bind tokens |
| CD-073 | 19/Bold@236,66 | 10.5/Regular / 8.5 | 80% | 51% / 40% | 0 | Title 19/Bold → 20/Semi Bold; Min 8.5px → 11px floor; 80% chars <12px → body 12/13px; Off-token fills 51% → bind tokens |
| CD-074 | 19/Bold@236,64 | 11.5/Regular / 9 | 55% | 39% / 33% | 0 | Title 19/Bold → 20/Semi Bold; y=64 → 66; Min 9px → 11px floor |
| CD-075 | 19/Bold@236,64 | 10.5/Regular / 9 | 59% | 43% / 36% | 0 | Title 19/Bold → 20/Semi Bold; y=64 → 66; Min 9px → 11px floor; Off-token fills 43% → bind tokens |
| CD-076 | 19/Bold@236,66 | 10.5/Regular / 9 | 82% | 39% / 46% | 0 | Title 19/Bold → 20/Semi Bold; Min 9px → 11px floor; 82% chars <12px → body 12/13px |
| CD-077 | 19/Bold@236,66 | 10.5/Regular / 9 | 75% | 54% / 45% | 0 | Title 19/Bold → 20/Semi Bold; Min 9px → 11px floor; 75% chars <12px → trim 10.5px; Off-token fills 54% → bind tokens |
| CD-078 | 19/Bold@236,66 | 10.5/Regular / 8.5 | 81% | 46% / 44% | 0 | Title 19/Bold → 20/Semi Bold; Min 8.5px → 11px floor; 81% chars <12px → body 12/13px; Off-token fills 46% → bind tokens |
| CD-079 | 19/Bold@236,66 | 10.5/Regular / 8.5 | 81% | 38% / 43% | 0 | Title 19/Bold → 20/Semi Bold; Min 8.5px → 11px floor; 81% chars <12px → body 12/13px |
| CD-080 | 19/Bold@236,66 | 10.5/Regular / 9 | 79% | 36% / 41% | 0 | Title 19/Bold → 20/Semi Bold; Min 9px → 11px floor; 79% chars <12px → trim 10.5px |

### 11 - Status — 4 screens

| Screen | Title now | Dominant / min text | <12px | Off-token fills / strokes | Contrast fails | Fix list |
|---|---|---|---|---|---|---|
| CD-100 | 26/Bold@1120,90 | 10.5/Regular / 9 | 83% | 15% / 45% | 0 | Heading weight Bold→Semi Bold, use Display token 26/Bold; Min 9px → 11px floor; 83% chars <12px → body 12/13px; Topbar 64px → 46px |
| CD-101 | 26/Bold@1120,90 | 10.5/Regular / 9 | 84% | 16% / 45% | 1 | Heading weight Bold→Semi Bold, use Display token 26/Bold; Min 9px → 11px floor; 84% chars <12px → body 12/13px; Contrast: #7A7A7A on #151107 (4.39); Topbar 64px → 46px |
| CD-102 | 26/Bold@1120,90 | 10.5/Regular / 9 | 84% | 16% / 45% | 0 | Heading weight Bold→Semi Bold, use Display token 26/Bold; Min 9px → 11px floor; 84% chars <12px → body 12/13px; Topbar 64px → 46px |
| CD-103 | 26/Bold@1120,90 | 10.5/Regular / 9 | 83% | 16% / 49% | 1 | Heading weight Bold→Semi Bold, use Display token 26/Bold; Min 9px → 11px floor; 83% chars <12px → body 12/13px; Contrast: #7A7A7A on #0D1015 (4.44); Topbar 64px → 46px |

### 12 - Global — 5 screens

| Screen | Title now | Dominant / min text | <12px | Off-token fills / strokes | Contrast fails | Fix list |
|---|---|---|---|---|---|---|
| CD-104 | 19/Bold@240,62 | 10.5/Regular / 9 | 86% | 45% / 46% | 1 | Title 19/Bold → 20/Semi Bold; x=240 → 236; y=62 → 66; Min 9px → 11px floor; 86% chars <12px → body 12/13px; Off-token fills 45% → bind tokens; Contrast: #7A7A7A on #141414 (4.29) |
| CD-105 | 19/Bold@240,62 | 10.5/Regular / 9 | 80% | 40% / 41% | 0 | Title 19/Bold → 20/Semi Bold; x=240 → 236; y=62 → 66; Min 9px → 11px floor; 80% chars <12px → body 12/13px |
| CD-106 | 19/Bold@240,62 | 10.5/Regular / 9 | 85% | 34% / 43% | 0 | Title 19/Bold → 20/Semi Bold; x=240 → 236; y=62 → 66; Min 9px → 11px floor; 85% chars <12px → body 12/13px |
| CD-107 | 19/Bold@240,62 | 11.5/Regular / 9 | 89% | 55% / 61% | 0 | Title 19/Bold → 20/Semi Bold; x=240 → 236; y=62 → 66; Min 9px → 11px floor; 89% chars <12px → body 12/13px; Off-token fills 55% → bind tokens; Off-token strokes 61% → hairline/border-strong/status-border |
| CD-108 | 19/Bold@240,62 | 11.5/Regular / 9 | 67% | 34% / 38% | 0 | Title 19/Bold → 20/Semi Bold; x=240 → 236; y=62 → 66; Min 9px → 11px floor; 67% chars <12px → trim 10.5px |

### 15 - AI & Infrastructure — 6 screens

| Screen | Title now | Dominant / min text | <12px | Off-token fills / strokes | Contrast fails | Fix list |
|---|---|---|---|---|---|---|
| CD-142 | 19/Bold@236,62 | 10.5/Regular / 9 | 81% | 63% / 43% | 0 | Title 19/Bold → 20/Semi Bold; y=62 → 66; Min 9px → 11px floor; 81% chars <12px → body 12/13px; Off-token fills 63% → bind tokens |
| CD-143 | 19/Bold@284,88 | 10.5/Regular / 9 | 95% | 46% / 51% | 0 | Min 9px → 11px floor; 95% chars <12px → body 12/13px; Off-token fills 46% → bind tokens; Off-token strokes 51% → hairline/border-strong/status-border |
| CD-144 | 19/Bold@236,62 | 10.5/Regular / 9 | 83% | 38% / 42% | 1 | Title 19/Bold → 20/Semi Bold; y=62 → 66; Min 9px → 11px floor; 83% chars <12px → body 12/13px; Contrast: #7A7A7A on #171B20 (4.03) |
| CD-145 | 19/Bold@236,62 | 10/Regular / 9 | 90% | 52% / 42% | 0 | Title 19/Bold → 20/Semi Bold; y=62 → 66; Min 9px → 11px floor; 90% chars <12px → body 12/13px; Off-token fills 52% → bind tokens |
| CD-146 | 19/Bold@236,62 | 10.5/Regular / 9 | 82% | 43% / 39% | 1 | Title 19/Bold → 20/Semi Bold; y=62 → 66; Min 9px → 11px floor; 82% chars <12px → body 12/13px; Off-token fills 43% → bind tokens; Contrast: #7A7A7A on #141414 (4.29) |
| CD-147 | 19/Bold@236,62 | 10.5/Regular / 9 | 86% | 45% / 48% | 0 | Title 19/Bold → 20/Semi Bold; y=62 → 66; Min 9px → 11px floor; 86% chars <12px → body 12/13px; Off-token fills 45% → bind tokens |

### 16 - Integrated App A — 10 screens

| Screen | Title now | Dominant / min text | <12px | Off-token fills / strokes | Contrast fails | Fix list |
|---|---|---|---|---|---|---|
| CD-148 | 19/Bold@236,66 | 11.5/Regular / 9.5 | 79% | 34% / 46% | 0 | Title 19/Bold → 20/Semi Bold; Min 9.5px → 11px floor; 79% chars <12px → trim 10.5px |
| CD-149 | 19/Bold@236,84 | 11.5/Regular / 9.5 | 78% | 40% / 28% | 0 | Title 19/Bold → 20/Semi Bold; y=84 → 66; Min 9.5px → 11px floor; 78% chars <12px → trim 10.5px |
| CD-150 | 19/Bold@236,84 | 11.5/Regular / 9.5 | 63% | 24% / 30% | 0 | Title 19/Bold → 20/Semi Bold; y=84 → 66; Min 9.5px → 11px floor |
| CD-151 | 19/Bold@236,84 | 11.5/Regular / 9.5 | 78% | 24% / 39% | 0 | Title 19/Bold → 20/Semi Bold; y=84 → 66; Min 9.5px → 11px floor; 78% chars <12px → trim 10.5px |
| CD-152 | 19/Bold@236,84 | 11.5/Regular / 9.5 | 81% | 27% / 42% | 0 | Title 19/Bold → 20/Semi Bold; y=84 → 66; Min 9.5px → 11px floor; 81% chars <12px → body 12/13px |
| CD-153 | 30/Bold@447,218 | 11.5/Regular / 10.5 | 49% | 59% / 43% | 0 | Off-token fills 59% → bind tokens; Topbar 76px → 46px |
| CD-154 | auth/none | 12/Regular / 10.5 | 36% | 32% / 51% | 0 | No page title >14px: add Page title 20/600; Off-token strokes 51% → hairline/border-strong/status-border; Topbar 76px → 46px |
| CD-155 | 19/Bold@236,66 | 10.5/Regular / 7.5 | 71% | 20% / 42% | 0 | Title 19/Bold → 20/Semi Bold; Min 7.5px → 11px floor; 71% chars <12px → trim 10.5px |
| CD-156 | 19/Bold@236,66 | 10.5/Regular / 9.5 | 76% | 46% / 20% | 0 | Title 19/Bold → 20/Semi Bold; Min 9.5px → 11px floor; 76% chars <12px → trim 10.5px; Off-token fills 46% → bind tokens |
| CD-157 | 19/Bold@236,84 | 11.5/Regular / 8.5 | 82% | 53% / 47% | 0 | Title 19/Bold → 20/Semi Bold; y=84 → 66; Min 8.5px → 11px floor; 82% chars <12px → body 12/13px; Off-token fills 53% → bind tokens |

### 17 - Integrated App B — 10 screens

| Screen | Title now | Dominant / min text | <12px | Off-token fills / strokes | Contrast fails | Fix list |
|---|---|---|---|---|---|---|
| CD-158 | 20/Bold@236,62 | 10.5/Regular / 9 | 80% | 58% / 23% | 0 | Title 20/Bold → 20/Semi Bold (or 19→20 global); Min 9px → 11px floor; 80% chars <12px → body 12/13px; Off-token fills 58% → bind tokens |
| CD-159 | 20/Bold@824,42 | 10.5/Regular / 9 | 83% | 48% / 33% | 0 | Min 9px → 11px floor; 83% chars <12px → body 12/13px; Off-token fills 48% → bind tokens |
| CD-160 | 20/Bold@236,88 | 10.5/Regular / 9 | 86% | 39% / 30% | 0 | Title 20/Bold → 20/Semi Bold (or 19→20 global); Min 9px → 11px floor; 86% chars <12px → body 12/13px |
| CD-161 | 20/Bold@236,62 | 10.5/Regular / 9 | 81% | 57% / 31% | 0 | Title 20/Bold → 20/Semi Bold (or 19→20 global); Min 9px → 11px floor; 81% chars <12px → body 12/13px; Off-token fills 57% → bind tokens |
| CD-162 | 20/Bold@236,62 | 10.5/Regular / 9 | 83% | 50% / 31% | 0 | Title 20/Bold → 20/Semi Bold (or 19→20 global); Min 9px → 11px floor; 83% chars <12px → body 12/13px; Off-token fills 50% → bind tokens |
| CD-163 | 20/Bold@236,62 | 10.5/Regular / 9 | 88% | 46% / 32% | 0 | Title 20/Bold → 20/Semi Bold (or 19→20 global); Min 9px → 11px floor; 88% chars <12px → body 12/13px; Off-token fills 46% → bind tokens |
| CD-164 | 20/Bold@236,62 | 10.5/Regular / 9 | 81% | 44% / 27% | 0 | Title 20/Bold → 20/Semi Bold (or 19→20 global); Min 9px → 11px floor; 81% chars <12px → body 12/13px; Off-token fills 44% → bind tokens |
| CD-165 | auth/none | 10.5/Regular / 9 | 83% | 36% / 30% | 0 | No page title >14px: add Page title 20/600; Min 9px → 11px floor; 83% chars <12px → body 12/13px |
| CD-166 | 20/Bold@236,62 | 10.5/Regular / 9 | 81% | 39% / 25% | 1 | Title 20/Bold → 20/Semi Bold (or 19→20 global); Min 9px → 11px floor; 81% chars <12px → body 12/13px; Contrast: #7A7A7A on #141414 (4.29) |
| CD-167 | 20/Bold@236,62 | 10.5/Regular / 9 | 78% | 35% / 26% | 0 | Title 20/Bold → 20/Semi Bold (or 19→20 global); Min 9px → 11px floor; 78% chars <12px → trim 10.5px |

### 18 - Sandboxes & AI compute — 6 screens

| Screen | Title now | Dominant / min text | <12px | Off-token fills / strokes | Contrast fails | Fix list |
|---|---|---|---|---|---|---|
| CD-168 | 19/Bold@236,62 | 10.5/Regular / 9 | 78% | 55% / 41% | 0 | Title 19/Bold → 20/Semi Bold; y=62 → 66; Min 9px → 11px floor; 78% chars <12px → trim 10.5px; Off-token fills 55% → bind tokens |
| CD-169 | 19/Bold@236,62 | 10.5/Regular / 9 | 79% | 27% / 44% | 1 | Title 19/Bold → 20/Semi Bold; y=62 → 66; Min 9px → 11px floor; 79% chars <12px → trim 10.5px; Contrast: #7A7A7A on #141414 (4.29) |
| CD-170 | 19/Bold@236,82 | 11/Regular / 9 | 85% | 53% / 40% | 0 | Title 19/Bold → 20/Semi Bold; y=82 → 66; Min 9px → 11px floor; 85% chars <12px → body 12/13px; Off-token fills 53% → bind tokens |
| CD-171 | 19/Bold@236,62 | 10.5/Regular / 9 | 77% | 39% / 37% | 0 | Title 19/Bold → 20/Semi Bold; y=62 → 66; Min 9px → 11px floor; 77% chars <12px → trim 10.5px |
| CD-172 | 19/Bold@236,62 | 10.5/Regular / 9 | 79% | 41% / 41% | 0 | Title 19/Bold → 20/Semi Bold; y=62 → 66; Min 9px → 11px floor; 79% chars <12px → trim 10.5px; Off-token fills 41% → bind tokens |
| CD-173 | 19/Bold@236,62 | 10.5/Regular / 9 | 82% | 36% / 39% | 0 | Title 19/Bold → 20/Semi Bold; y=62 → 66; Min 9px → 11px floor; 82% chars <12px → body 12/13px |

### 19 - Storage & compute providers — 4 screens

| Screen | Title now | Dominant / min text | <12px | Off-token fills / strokes | Contrast fails | Fix list |
|---|---|---|---|---|---|---|
| CD-174 | 19/Bold@236,62 | 12/Regular / 9 | 69% | 47% / 42% | 0 | Title 19/Bold → 20/Semi Bold; y=62 → 66; Min 9px → 11px floor; 69% chars <12px → trim 10.5px; Off-token fills 47% → bind tokens |
| CD-175 | 19/Bold@236,62 | 11.5/Regular / 9 | 75% | 39% / 43% | 1 | Title 19/Bold → 20/Semi Bold; y=62 → 66; Min 9px → 11px floor; 75% chars <12px → trim 10.5px; Contrast: #5E5E5E on #0D0D0D (3) |
| CD-176 | 19/Bold@236,62 | 12/Regular / 9 | 71% | 56% / 40% | 1 | Title 19/Bold → 20/Semi Bold; y=62 → 66; Min 9px → 11px floor; 71% chars <12px → trim 10.5px; Off-token fills 56% → bind tokens; Contrast: #5E5E5E on #0D0D0D (3) |
| CD-177 | 19/Bold@236,62 | 10.5/Regular / 9 | 77% | 39% / 38% | 4 | Title 19/Bold → 20/Semi Bold; y=62 → 66; Min 9px → 11px floor; 77% chars <12px → trim 10.5px; Contrast: #7A7A7A on #111111 (4.40, 4 nodes) |

---

## 7. Global normalization plan

### 7.1 Principles

1. **Fix the token layer first, then bind, then restyle.** Restyling 177 frames before variables/styles exist guarantees a third generation of drift.
2. **Normalize by role, not by screen.** Every change below maps an observed value to a named token; no screen-specific hexes or sizes survive.
3. **Never shrink to fit.** When a card overflows after raising type, remove content or move it to a drawer/tab (see research/105) — do not drop below 11px.
4. **One canonical spec per role.** List title, detail title, card, button, chip, input, table, rail, topbar, shell — each has exactly one definition in `design/COLOR-SYSTEM.md` and in Figma variables/styles.

### 7.2 Migration maps (apply mechanically)

**A. Color → token**

| Observed | Replace with | Notes |
|---|---|---|
| `#1A1A1A` as border/stroke/divider | `var(--hairline)` (dividers) or `var(--border-subtle)` (row dividers) | 2,440 strokes / 172 frames |
| `#2C2C2C`, `#333333`, `#363636`, `#3A3A3A`, `#1E1E1E`, `#242424`, `#262626` as border | `var(--border-strong)` | 1,271+ strokes |
| `#1A1A1A` as fill (selected/header) | `var(--bg-raised)` | 1,498 fills |
| `#141414` | `var(--bg-hover)` | 407 |
| `#111111` / `#111111` | `var(--bg-inset)` | 158 |
| `#0C0C0C`, `#0F0F0F`, `#131313`, `#161616`, `#1B1B1B`, `#191919`, `#151515`, `#121212`, `#0E0E0E` | `var(--bg-panel)` or `var(--bg-sunken)` — decide per component (auth panel → panel; wells → sunken) | removes 8 gray steps |
| `#1F1F1F`, `#2A2A2A` | `var(--bg-raised)` / `var(--border-strong)` | 351 + 61 |
| `#7A7A7A` text | `var(--ink-muted)` = **`#8A8A8A`** (or `--ink-secondary` for body copy) | 38.3% of text nodes |
| `#2C2C2C`, `#1A1A1A`, `#333333`, `#000000` text (separators) | `var(--border-strong)` decoration or remove glyph; never as text | 198 decorative nodes |
| `#5E5E5E` text | `var(--ink-disabled)` — disabled controls only; use `#7A7A7A` for readable meta | 3 labels |
| `#204936`, `#1F4533`, `#1F4D38`, `#2B664A` | `var(--status-success-border)` | keep `#4CC38A` fg |
| `#554520`, `#5A4618`, `#51421E`, `#3A2F14`, `#483B1C`, `#4D3E1D` | `var(--status-retry-border)` | |
| `#5A2A2A`, `#5B2D2D`, `#562B2B`, `#5D2E2E`, `#512929` | `var(--status-failed-border)` | `#6E3535` reserved for danger button border only |
| `#374455`, `#2C4466`, `#354051`, `#323D4D`, `#2F3A48` | `var(--status-running-border)` | |
| `#3B3747`, `#3D3A42`, `#3A3548`, `#403D45` | `var(--status-unknown-border)` | |
| Status surfaces (`#0E1B15`, `#13221B`, `#1D1213`, `#2B1818`, `#1C1810`, `#17140E`, `#111823`, `#1B2027`, `#17161C`, `#101010`, …) | Canonical 12% surfaces in §4.1 | retires 40+ shades |
| Chart fills using `#E8B84A` / `#8FB4E8` / `#A8A0B8` | `var(--chart-1…5)` | CD-114, 115, 118, 123, 128 |
| Auth provider marks (Google/Microsoft/GitHub) | keep as documented brand exceptions | CD-001–003, 010 |

**B. Radius → token**

| Observed | Replace with |
|---|---|
| 1, 2, 3 | 0 or `--radius-xs` (2 for tab indicator / focus ticks only) |
| 4, 5 | `--radius-xs` 4 |
| 6 | `--radius-sm` 6 |
| **7**, 8 (controls), 9 | `--radius-md` 8 (controls) / `--radius-lg` 10 (cards/tables) |
| 10, 11, 12 | `--radius-lg` 10 |
| 13, 14, 15, 16 | `--radius-xl` 14 (auth cards, onboarding cards, dialogs) |
| 24 | drop → 14 |
| 99 | `--radius-full` |

**C. Type size → token**

| Observed sizes | Token |
|---|---|
| 38, 36, 30, 28, 27, 26 | `display` 28 (or `display-lg` 32 auth only) — KPI 38/30 → `kpi` 22 or `h1` 20 |
| 24, 22 | `kpi` 22 / `h1` 20 |
| 20, 19, 18 | `h1` 20/600 (console), `h2` 16/600 for 18 card headings |
| 17, 16, 15.5, 15 | `h2` 16/600 |
| 14.5, 14, 13.5, 13 | `h3` 14/600 or `body` 13/400 |
| 12.5, 12 | `body-sm` 12/400 or `label` 12/600 |
| 11.5, 11 | `caption` 11/400 or `label-sm` 11/600 |
| 10.8, 10.5, 10.36, 10 | `caption` 11 (body/meta) or `eyebrow` 11/600 tracked — **no plain 10px text** |
| 9.8, 9.6, 9.5, 9, 8.5, 8, 7.5 | `caption` 11 / `label-sm` 11 — **hard floor** |

**D. Title → canonical**

| Current | Canonical |
|---|---|
| 19/Bold @236,66 | 20/Semi Bold @236,66 (list pages) |
| 19/Bold @236,62/64/82/84/86/88 | 20/Semi Bold @236,86 (detail pages with breadcrumb) or @236,66 (list) |
| 19/Bold @240,62/130 | 20/Semi Bold @236,66 (banner pushes header: keep banner outside header block, not shifting title) |
| 20/Bold @236,62/86/88 | 20/Semi Bold @236,66 / 86 |
| 18/Bold @308,92 (CD-132) | 20/Semi Bold @236,66 |
| 28/Bold @236,62 (CD-121), 32/Bold @255,112 (CD-120) | 20/Semi Bold @236,66 (console settings) / 28/Semi Bold @132,104 (portal shell) |
| 28/Semi Bold @784,124 (auth) | keep (auth display) |
| 28/Semi Bold @448,156 (onboarding) | keep (onboarding display) |
| 32/Semi Bold (CD-004, 006) | 28/Semi Bold (same auth card grid) |
| 16/Bold dialog titles (CD-032, 033, 112) | 16/Semi Bold |
| Missing title (CD-025–031, 111, 133, 165) | add `h1` 20/Semi Bold @236,86; CD-116/165 sheet headers 16/Semi Bold |

**E. Component → canonical**

| Component | Canonical spec |
|---|---|
| Button sm | h28, r6, px12, 11/600, primary/secondary/ghost |
| Button md | h32, r8, px14, 12/600 |
| Button lg (auth/onboarding) | h48, r14, px20, 14/600 |
| Danger | outline `#2B1818` / `#F87171` / `#6E3535` everywhere; solid `#F87171`/`#0A0A0A` only in terminal confirm |
| Disabled | label `#5E5E5E`, border `--hairline`, bg transparent; never used for readable content |
| Input / select / search | console h32 r8 px12 bg `--bg-inset` border `--border-strong`, 12/400, focus `#8AB4F8`; auth h48 r14 |
| Status chip | h22 rfull px8, 11/600, icon 14 + label; canonical 12% surface / 30% border; **Running/Live = blue** |
| Filter pill | h28 rfull px10, 12/500, bg `--bg-card`, border `--border-strong`, selected `--bg-raised` |
| Tag / scope token | h20 r4 px6, 11/500, bg `--bg-sunken`, border `--hairline` |
| Card | bg `--bg-card`, border `--hairline`, r10, padding 16; KPI card h64 r10 p16, value 22/600 tabular, label 11/400 muted |
| Table | card r10; header h36 bg `--bg-sunken`, TH 12/600 sentence case, px16; rows h40, divider `--border-subtle`; numeric right-aligned tabular |
| Dialog | r14, padding 24, title 16/600, footer buttons right |
| Rail | 212×900 `--bg-sunken`, 1px hairline; setup rail 300 documented separately |
| Topbar | h46 `--bg-page`, 1px hairline; portal h64; public/status h76 — three named shell tokens |
| Page header | list: title y66; detail: breadcrumb y66 + title y86; content inset x24 (title x236); actions right-aligned at x1412 |

### 7.3 Phased execution

| Phase | Scope | Work | Exit criteria |
|---|---|---|---|
| **0 — Token freeze** (0.5 day) | `design/COLOR-SYSTEM.md` v3.1 + Figma variables | Add §4.1 tokens (surfaces, borders, status surface/border, radius, spacing, chart), typography scale, and 20 text styles + paint styles in Figma; add light-mode values for every new token | Every token in doc exists as variable/style; doc and file match |
| **1 — Bind & fix AA** (2 days) | All 177 frames, mechanical | Bind every fill/stroke/text to variables; lift `--ink-muted` to `#8A8A8A`; replace `#5E5E5E` readable labels; fix CD-053 `‹` chevron to `--ink-muted`; raise disabled labels to `#7A7A7A` on `#0A0A0A`; remove separator glyph colors | **0 off-token fills/strokes**; **0 AA failures** (39 → 0); contrast check passes on every text node |
| **2 — Typography sweep** (3 days) | All 177 frames | Map 35 sizes → 10 styles; apply explicit line-heights; retire Bold 700 from headings; replace 10.5px body with 12/13px; floor all text at 11px (95 frames); add missing titles (14 frames); normalize title spec (135 console titles + 6 portal/auth outliers); collapse tracking to 2 values (0, 0.8 eyebrow) | **0 text <11px**; **0 sizes outside scale**; **1 title spec** for list + 1 for detail; 0 AUTO line-heights |
| **3 — Component & shell sweep** (3 days) | All 177 frames | Snap radii (18 → 6 tokens), stroke weights (6 → 1/2), button variants (47 → 9), chip recipes (60 → 7), inputs (67 → 4), cards (9 variants → 1–2), KPI cards; unify Running/Live to blue; chart palette; shell tokens (rail 212 / setup 300 / topbar 46 / portal 64 / public 76) | **≤6 radii**, **1px/2px strokes**, **9 button variants**, **7 chip recipes**, **0 semantic color collisions** |
| **4 — Component library** (3–4 days) | Page 02 Components | Build 24 real components with variants + text styles: Button, IconButton, Input, Select, Search, Checkbox, Radio, Toggle, Chip (7 states), FilterPill, Tag, Card, KPI, Table (+Header/Cell/Row), Tabs, Dialog, Drawer, Banner, Toast, Tooltip, Pagination, Rail, Topbar, PageHeader; swap repeated frames to instances where the screen is a repeat of the same pattern (e.g. CD-017–024 state variants, CD-037–047, CD-126–141 families) | Components exist, variants match §7.2E, instances used in state-family screens |
| **5 — Verification gate** (continuous) | CI / Figma audit script | Re-run the audit extractor; fail on any threshold in §7.4; publish diff vs baseline | All gates green; baseline re-baselined |

### 7.4 Automated acceptance gates (re-runnable)

| Gate | Threshold | Baseline today |
|---|---|---|
| Text nodes below 11px | 0 | 95 frames / ~4,600 nodes ≤10.5px (5,034 at 10.5 + 1,572 ≤9.5) |
| Characters < 12px | ≤ 20% (currently 72.7%) | 72.7% |
| Distinct font sizes | ≤ 12 | 35 |
| Text styles | 100% of text nodes use a text style | 0% |
| AUTO line-height | 0 | 18,709 |
| Letter-spacing values | ≤ 3 (0, 0.8 eyebrow, negative title) | 14 |
| Off-token fill usages | 0 | 35.6% |
| Off-token stroke usages | 0 | 40.7% |
| Variable binding (fills + text) | 100% | 0.0% |
| Distinct radii | ≤ 6 tokens | 18 values |
| Stroke weights | 1px / 2px only | 6 values |
| Page-title specs (console) | 2 (list y66, detail y86) | 12 |
| Frames without heading ≥18px | 0 | 14 |
| Button variants | ≤ 9 | 47 |
| Status chip recipes | 7 | 60 |
| AA contrast failures | 0 | 29 frames / 39 nodes (+3 disabled at 3.0) |
| Running/Live chip color | always `#8FB4E8` | 7 green exceptions |
| Chart palette reusing status hues | 0 | 5 frames |
| Components / instances | component library exists; state families use instances | 0 / 0 |

**Implementation note for the audit script:** the extraction used for this report is deterministic and read-only (page iteration with `figma.setCurrentPageAsync`, per-frame traversal, ancestor-composited contrast). Keep it as `design/tools/audit-figma-uniformity.js` (not created in this task — read-only mandate) and run it against a saved baseline before/after each phase. Chunk per 4–6 frames to stay under the 64KB tool return limit.

---

## 8. Appendix — method, coverage and caveats

**Coverage.** 177 CD frames: 16 Auth/Onboarding (03), 20 Runs (04), 11 Schedules (05), 9 Batches (06), 6 Queues (07), 6 Workers (08), 12 Usage & Billing (09), 19 Settings (10), 4 Status (11), 5 Global (12), 17 Differentiators A (13), 16 Differentiators B (14), 6 AI & Infrastructure (15), 10 Integrated App A (16), 10 Integrated App B (17), 6 Sandboxes & AI compute (18), 4 Storage & compute providers (19). Reference frames: Cover (1), Foundations (4), Components (1). No duplicate CD IDs.

**What was measured directly in Figma.** Solid fills (with opacity), text fills, strokes and stroke weights, corner radii, corner-radius node samples (bg + size), font family/style/size/line-height/letter-spacing per text node (character-weighted), text color per size/style, bound variable ids, named shell/component geometry (Sidebar, Topbar, hairline, Button, Chip, Card, Input, KPI, Table), root-child coordinates (page title, subtitle, buttons, KPI, tabs, table), per-text-node contrast with ancestor-composited background, and local style/variable inventories.

**Caveats.**
1. Contrast was computed against the nearest ancestor solid background, composited through semi-transparent fills. Backgrounds drawn as *siblings behind* text (avatar discs, the CD-060 segmented control active pill) are not ancestors and were manually verified and excluded. Two such cases were confirmed compliant.
2. `research/92-extracted-site-colors.md` claims alpha hairline and status-border tokens were added to `design/COLOR-SYSTEM.md`; the shipped v3.0 file does not contain them. Treat §4.1 as the reconciliation.
3. "Off-token" classification uses the 13 dark hex tokens in `design/COLOR-SYSTEM.md` §1. Alpha hairline/strong are counted as off-token because the file uses solid approximations (`#1A1A1A`, `#2C2C2C`) and never binds the alpha values.
4. Light ("Paper") theme has no CD screen in the file, so no light-mode drift could be measured; tokens are recommended by derivation.
5. The Mobbin benchmark is a visual review of 12 dark web screens retrieved during this audit (links in §5), complemented by the repo's existing Mobbin research (`90`, `91`, `92`). No Mobbin content was copied.
6. No Figma writes, no variable edits, no other repo files were modified; the only file written is this report.
