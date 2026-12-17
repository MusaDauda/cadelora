# Cadelora App Chrome Spec — Page 20 (CD-178..185)

**Status:** v2, alignment-corrected (2026-12-17)
**Scope:** Figma page `20 - App Chrome`, frames `CD-178..CD-185` only.
**File key:** `xmKy8npbg2D2zKTY3TxlHh`
**Sources:** `design/figma/chrome-v2-lib.js` (helpers), `design/figma/chrome-v2-runtime.js` (prelude + icons), `design/figma/chrome-v2-178.js` … `chrome-v2-185.js` (frame builders). Build from `design/figma-prelude.js` + `chrome-lib.js` foundations; page-specific fixes live in the `chrome-v2-*` files.
**Companion docs:** `design/COLOR-SYSTEM.md`, `design/UI-COPY-GUIDE.md`.

---

## 1. Frames

All frames are `1440 × 900`, `y = 0`, `x = index × 1500`, in this order with no duplicates:

| # | Frame name | x | Screenshot |
|---|---|---|---|
| 0 | `CD-178 · Topbar & navigation — default` | 0 | `design/verify-chrome-v2-cd178.png` |
| 1 | `CD-179 · Topbar — command search open` | 1500 | `design/verify-chrome-v2-cd179.png` |
| 2 | `CD-180 · Workspace switcher — open` | 3000 | `design/verify-chrome-v2-cd180.png` |
| 3 | `CD-181 · Notifications — panel open` | 4500 | `design/verify-chrome-v2-cd181.png` |
| 4 | `CD-182 · Profile menu — open` | 6000 | `design/verify-chrome-v2-cd182.png` |
| 5 | `CD-183 · Account settings — Profile` | 7500 | `design/verify-chrome-v2-cd183.png` |
| 6 | `CD-184 · Organization settings — Overview` | 9000 | `design/verify-chrome-v2-cd184.png` |
| 7 | `CD-185 · Notification center — full page` | 10500 | `design/verify-chrome-v2-cd185.png` |

Legacy reference screenshots: `design/verify-chrome-cd178.png` … `verify-chrome-cd185.png`.

---

## 2. Alignment rules (apply everywhere)

1. **Optical centering is box centering with explicit line-height.** Every text node in a control, row, chip, button, badge, tab, or table cell sets `lineHeight` in pixels:
   - `textY = round((boxH − lineHeight) / 2)` for single-line text.
   - Multi-line blocks are centered as a block: `top = (boxH − (line1H + gap + line2H)) / 2`.
   - Do not rely on Figma `AUTO` line-height for vertical alignment; Inter's default box is taller than the glyph cap and pushes text high by ~1–1.5 px.
2. **Icon + label is one centered group.** For any chip, button, segmented option, toolbar action, or icon-label row:
   - Measure the real text width (`t.width`), do not estimate `chars × 0.58`.
   - `contentW = iconSize + gap + textWidth` (or just `textWidth` when text-only).
   - `startX = round((boxW − contentW) / 2)`, `iconX = startX`, `textX = startX + iconSize + gap`.
   - `iconY = round((boxH − iconSize) / 2)`, `textY = round((boxH − lineHeight) / 2)`.
   - Never use a fixed width with left-aligned padding. If a width is fixed by layout, center the group inside it; if content exceeds it, grow the box (minimum 12 px horizontal breathing room).
3. **No overflow / clipping.** A control's children must stay within `0..width` and `0..height` (checked by audit across all 8 frames: 0 overflows, 0 text escapes).
4. **Icon sizes are tied to the container**, never arbitrary:
   - 14 px in 22–24 px chips/pills/badges.
   - 16 px in 32–40 px buttons and icon buttons.
   - 15 px in topbar/search/nav/input/select rows; 16 px in sidebar footer and 30–32 px list tiles.
   - 18 px in 44–46 px feature tiles.
5. **Gaps:** icon→label gap is 6 px in chips, buttons, badges, and toolbar actions; 10 px in sidebar nav rows; 4–8 px between adjacent inline controls.
6. **Horizontal padding:** buttons 14 px (auto width) or ≥12 px inside a fixed width; chips 10 px with icon, 9 px text-only, 8 px for 20 px micro-chips, 5–6 px for 18 px count badges.
7. **Stroke alignment:** all borders are 1 px `INSIDE`. Radii: chips/badges full pill (`h/2`), buttons 7, inputs/selects 7, nav rows 7, cards 10, popovers 14, tiles `round(size × 0.26–0.27)`.
8. **Baseline / vertical rhythm in rows:** a leading tile, checkbox, trailing icon, and single-line cell text all share the row's vertical center. Two-line cells center the two-line block; the secondary line sits 2 px below the primary line box.

---

## 3. Color & surface tokens

From `design/COLOR-SYSTEM.md` (Obsidian dark):

| Token | Value | Use |
|---|---|---|
| Page / topbar | `#000000` | Canvas, topbar fill |
| Card / popover base | `#0A0A0A` (`#0B0B0B` popover) | Cards, tables, menus |
| Sunken / sidebar | `#050505` | Sidebar rail, table header, wells |
| Ink / ink-2 / muted | `#FAFAFA` / `#A6A6A6` / `#7A7A7A` | Primary / secondary / tertiary text |
| Hairline / strong | `#1A1A1A` / `#2C2C2C` | Default borders / inputs, hover, buttons |
| Primary button | bg `#FAFAFA`, fg `#0A0A0A` | White primary action |
| Focus | `#8AB4F8` | Focus ring only |
| Status running / success / failed / retry / queued | `#8FB4E8` / `#4CC38A` / `#F87171` / `#E8B84A` / `#8A8A8A` | Chips, tiles, dots |

**Status chip recipe:** fill `mix(status, #0A0A0A, 0.13)`, border `mix(status, #0A0A0A, 0.34)`, text + 14 px icon in the status color. Tile recipe: fill `#111823` etc., border tone, 14–16 px icon tone.
**Neutral chip:** color `#A6A6A6` (roles) or `#7A7A7A` (muted status like `Not set up`); same mix recipe.
**Popover:** fill `#0B0B0B`, border `#2C2C2C`, radius 14, two drop shadows (`0 24 56 rgba(0,0,0,.6)`, `0 4 12 rgba(0,0,0,.4)`), 1 px top inner highlight `#FFFFFF` at 6%.
**Dim overlay:** `#000000` at 55–66% over content below the topbar (`y = 56..900`) when a popover is open.

---

## 4. Typography

Inter; mono is JetBrains Mono. Use explicit `lineHeight`:

| Role | Size | Weight | Line-height |
|---|---|---|---|
| Page title | 20 | Bold | 24 |
| Page subtitle | 12 | Regular | 15 |
| Card title | 13 | Semi Bold | 16 |
| Card subtitle / helper | 11 | Regular | 14 |
| Micro helper | 10.5 | Regular | 13–14 |
| Button label | 12 (compact 11.5) | Semi Bold | 15 (compact 14) |
| Chip label | 11 (micro 10) | Semi Bold | 14 (micro 13) |
| Tab label | 12 | Semi Bold active / Medium rest | 15 |
| Table header | 9.5 | Semi Bold, ls 0.85, uppercase | 12 |
| Table primary | 12 (ids 11.5 mono Medium) | Medium | 15 |
| Table secondary | 10 (mono) | Regular | 12 |
| Section label | 9.5 | Semi Bold, ls 0.85, uppercase | 12 |
| Input value | 12 | Regular / Medium | 15 |
| Mono timestamp / badge | 9.5–10 | Regular / Medium | 12–13 |

---

## 5. Topbar (56 px)

- Frame: `x = 212, y = 0, w = 1228, h = 56`, fill `#000000`, bottom hairline `#1A1A1A` at `y = 55`, 1 px top highlight `#FFFFFF` 4%.
- **Workspace switcher trigger:** `x = 24, y = 10, w = 174, h = 36`, radius 8. Active fill `#161616` / border `#2C2C2C`. Tile 26×26 at `(5,5)` (gradient `#4F6BED → #8B5CF6`, radius 7, 9.5 Semi Bold initials centered). Label `Acme Production` 12 Semi Bold lh 15 at `(39, 10.5)`. Chevron 14 at `(154, 11)` (up when open).
- Vertical divider `1×24` at `x = 208, y = 16`, `#1F1F1F`.
- **Breadcrumbs:** start `x = 222`, vertically centered at `y = 28`: icon 15 at `y = 20.5`; label 12 lh 15 at `y = 20.5` (last item Semi Bold ink; parents Regular ink-2); chevron 12 at `y = 22`. Advance = icon 21 px / text width + 9 px / chevron 18 px. Mono ID label 11.5.
- **Command search:** `x = 612, y = 12, w = 284, h = 32`, radius 8, fill `#0A0A0A`, border `#1E1E1E`. Active: fill `#111111`, border `#3A3A3A`; focus ring 290×38 at `(609, 9)`, radius 10, `#8AB4F8` at 40%. Search icon 15 at `(10, 8.5)`; placeholder/value 11.5 lh 14 at `(32, 9)`; caret 1.5×14 at text end + 2; kbd `⌘K`/`esc` 34×20 at `(240, 6)`.
- **Environment selector:** `x = 904, y = 12, w = 156, h = 32`, radius 8, fill `#0A0A0A`, border `#1E1E1E`. Status ring 12 at `(8,10)` at 16% + dot 6 at `(11,13)`; `production` 11.5 Semi Bold lh 14 at `(24, 9)`; `US East` 10.5 lh 13 at `(97, 9.5)`; chevron 13 at `(133, 9.5)`.
- **Help / Bell icon buttons:** 32×32 at `(1070, 12)` and `(1110, 12)`, radius 8; idle transparent, hover `#141414` border `#242424`, active `#1A1A1A` border `#2C2C2C`; 16 px icon at `(8, 8)`.
- **Bell count badge:** pill `17×17` (single digit) or `21×17` (2 digits), radius 8.5, fill `#FAFAFA`, border `#000000` 1.5, placed inside the button top-right at `x = 32 − w`, `y = 1`; count 9.5 Bold lh 12 `#0A0A0A` centered.
- Vertical divider `1×24` at `x = 1154, y = 16`.
- **Avatar trigger:** 32×32 at `(1168, 12)`, radius 9; active fill `#161616` border `#2C2C2C`. Avatar circle 28 at `(2,2)` (gradient `#5B7CFA → #A855F7`, 1 px white 14% inner stroke, 10.5 Semi Bold lh 13 initials centered at `y = 2 + (28−13)/2 = 9.5`). Presence dot 9 at `(21,21)` with 2 px black ring.
- Right margin to frame edge: 28 px (`avatar ends at 1412`).

---

## 6. Sidebar (212 px)

- Frame: `0, 0, 212, 900`, fill `#050505`, right hairline `#1A1A1A` at `x = 211`.
- **Brand row (56 px):** mark 22 at `(16, 17)`, wordmark `cadelora` 15.5 Bold ls −0.35 lh 19 at `(45, 18.5)`, chevrons 13 at `(182, 21.5)`, bottom hairline at `y = 55`.
- **Section label:** 9.5 Semi Bold ls 0.9 lh 12 at `x = 20`, `y = 74` (`Workspace`), `y = 350` (`Manage`).
- **Nav row:** `x = 8, w = 196, h = 30`, radius 7, step 34 px, starting `y = 94`. Active fill `#121212`, border `#242424`, 2×14 white indicator at `(0, 8)`. Icon 15 at `(11, 7.5)`; label 12 lh 15 at `(36, 7.5)` (active Medium ink, rest Regular ink-2); count 10 mono lh 13 right-aligned in a 180 px box at `x = 0, y = 8.5` (16 px right inset).
- **Footer rows:** hairline at `y = 792`; three 30 px rows at `fy = 808, 838, 868`. Icon 16 at `(18, fy + 7)`; label 12 lh 15 at `(44, fy + 7.5)`; external arrow 11 at `(44 + labelWidth + 8, fy + 9.5)`; shortcut kbd 23×18 at `(156, fy + 6)`.

---

## 7. Buttons

- **Standard height 32 px** (all labeled buttons, including compact card/list actions). Radius 7. Icon 16 px, gap 6 px, label 12 Semi Bold lh 15 (compact 11.5 Semi Bold lh 14), auto width = content + 28 px (14 px each side) or fixed width with group centered and ≥12 px side padding.
- **Variants:** primary `#FAFAFA` fill / `#0A0A0A` text; secondary `#0A0A0A` fill / `#2C2C2C` border / `#FAFAFA` text; ghost no fill/border; danger `#0E0808` fill / `mix(#F87171, card, .45)` border / `#F87171` text; dangerSolid `#F87171` fill / `#1A0505` text.
- Page actions are right-aligned to `x = 1412`, `y = 80`, 8 px gap (`Export` 94, `Run task` 112, `Audit log` 98, `Invite members` 142, `Notification settings` 166, `Mark all read` 126).
- Compact card/list buttons remain 32 px tall: `Upload photo` 122, `Remove photo` 112 ghost, `Upload logo` 112, `Remove` 84, `Manage`/`Change` 76, `Transfer` 84, `Delete` 76 danger, `Replay` 68, `View activity` 122, `Save changes` 124, `Discard` 86.
- Icon buttons: 32×32 standard, 30×30 table toolbar, 28×28 panel header; radius 8; icon 16/15.

---

## 8. Chips, pills, badges, counts

- **Status chip (table/list):** height 24, pill radius 12, icon 14, gap 6, pad-x 10, label 11 Semi Bold lh 14. Auto width = 20 + 14 + 6 + text width. Examples: `Running`, `Failed`, `Succeeded`, `Retry in 2m`, `Queued`.
- **Inline chip (settings, roles, plan, billing):** height 22, radius 11, icon 14 (or text-only), gap 6, pad-x 10 (text-only 10), label 11 Semi Bold lh 14. Auto width. Right-align role/status chips to the card's 16–20 px right inset by computing width first (`x = rightEdge − chip.width`).
- **Micro chip:** height 20, radius 10, pad-x 8, label 10 Semi Bold lh 13 (`Pro plan`, `3 new` panel badge).
- **Count badge (tabs):** height 18, radius 9, pad-x 6 (min 20 wide), label 10 Semi Bold lh 13, centered both axes; sits 7 px after the tab label at `y = labelY − 1.5`; active fill `#1A1A1A` border `#2C2C2C`, rest `#0F0F0F` / `#1E1E1E`.
- **KPI chip:** height 22, text-only, pad-x 9, label 11 Semi Bold lh 14, right-aligned to card inset 16 at `y = 24`.
- **Never** use a fixed width with left-aligned text. `Retry in 2m` previously overflowed a 74 px pill; current pills hug content.

---

## 9. Tabs & filters

- **Tab row:** starts `x = 236`; label 12 lh 15 at `y`; active Semi Bold ink with 2 px underline at `y + 22` spanning label + count badge; inactive Medium muted; step = tab content + 26 px; 1 px hairline at `y + 24` across 1176 px.
- **Filter controls (Runs):** search 180×30 at `(930, 220)` radius 8 (icon 15 at 11,7.5; text 11.5 lh 14 at 34,8); select `All statuses` 118×30 at `(1118,220)` (text 11 lh 14 at 11,8; chevron 13 at 96,8.5); select `Last 24 hours` 134×30 at `(1244,220)` (icon 14 at 10,8; text at 30,8; chevron 13 at 111,8.5); overflow icon button 30×30 at `(1382,220)`.

---

## 10. Inputs & selects

- **Form input/select:** height 36 (compact filter/table selects 30–34), radius 7, fill `#050505`, border `#2C2C2C`. Text 12 lh 15 at `(12, (h−15)/2)`. Leading icon 15 at `(11, (h−15)/2)` and text shifts to `x = 34`. Select chevron 14 at `(w − 25, (h−14)/2)`. Inline trailing labels use right alignment with 12 px inset.
- **Table search / popover search:** 36 px (popover) or 30 px (toolbar), radius 8, fill `#111111`, border `#222222`; icon 15 at 11; placeholder 11.5 lh 14 at 34; optional kbd 20 px tall at right − 12.

---

## 11. Popovers

All use the popover surface in §3, 16 px outer padding, header divider `#1F1F1F`, section labels 9.5 Semi Bold ls 0.85 lh 12.

### 11.1 Command search (CD-179) — `640 × 764` at `(506, 72)`
- Search header 56 px: icon 18 at `(18, 19)`; query 14 Medium lh 18 at `(46, 19)`; caret 1.5×18 at text + 3; `esc` kbd 34×20 at `(590, 18)`; divider at 56.
- Rows `624 × 40` at `x = 8`: tile 26 at `(8,7)` radius 7, icon 14 at `(6,6)`; title 12 lh 15 at `(44, 5.5)`; meta 10.5 lh 13 at `(44, 21.5)`; trailing kbd 26×20 at `(588,10)` or chevron 14 at `(598,13)`. Group label at `(16, y)`, 24 px header, 8 px gap after group.
- Footer 44 px at `y = 720`: kbd 20 px tall at `fy + 12`; labels 10.5 lh 13 at `fy + 15.5`; right link + 13 px arrow at `x = 614/618`.

### 11.2 Workspace switcher (CD-180) — `388 × 502` at `(226, 62)`
- Identity: tile 44 at `(16,16)` radius 12, 15 Semi Bold initials; name 14 Bold lh 18 at `(72,15)`; `Pro plan` micro chip 20 px at `(72,38)`; region `· US East (us-east-1)` 10.5 lh 13 at chip right + 8, `y = 41.5`; check-circle 18 at `(354,15)`.
- Usage: label/value 10.5 lh 13 at `y = 78`; bar 356×4 radius 2 at `y = 99`; caption 10 lh 13 at `y = 109`; divider at 138.
- Search 364×36 at `(12,150)`, `/` kbd 22×20.
- Workspace rows `372 × 54` at `x = 8`, `y = 220 + 56i`: tile 32 at `(12,11)`; name 12.5 Semi Bold lh 16 at `(54,9)`; meta 10.5 lh 13 at `(54,27.5)`; trailing check 16 at `(342,19)` or kbd 26×20 at `(334,17)`.
- Footer rows 42 px at `y = 404, 448`: tile 26 at `(10,8)`; label 12 Medium lh 15 at `(48,13.5)`; chevron 14 at `(346,14)`.

### 11.3 Notifications panel (CD-181) — `408 × 744` at `(1004, 64)`
- Header: title 14 Bold lh 18 at `(16,18)`; `3 new` micro chip 20 px at title right + 8, `y = 17`; `Mark all read` 11 Medium lh 14 right-aligned to `W − 52`, `y = 20`; sliders icon button 28×28 at `(W − 44, 13)` with 15 px icon.
- Tabs: label 11.5 lh 15 at `y = 63`, count badge 18 px at `y = 61.5`, 5 px gap, underline 2 px at `y = 86`, divider at 92.
- Rows: height 80 (86 with action); selected background `8..W−8` × `h−4`, fill `#111111`, border `#222222`, radius 10. Tile 30 at `(16, y+12)` radius 8, icon 16 at `(7,7)`. Title 12 Semi Bold lh 16 at `(58, y+9)` (w 274); body 11 lh 15.5 at `(58, y+28)` (w 264); action 11 Semi Bold lh 14 at `(58, y+61)`; time mono 9.5 lh 12 right-aligned at `(W−16, y+12)`; unread dot 6 at `(W−22, y+31)`; divider at `x = 58` from `y+h−1` to `W−16`.
- Footer 48 px: divider at `H−48`; sliders 15 at `(16, H−31)`; `Notification settings` 11.5 Medium lh 15 at `(39, H−31)`; right link 11.5 Medium lh 15 right-aligned at `W−16`.
- Empty-state example: popover `320 × 218` at `(560, 314)`; header 44 px; 46 px circle at center `y = 64` with bell 18 centered; title 13 Semi Bold lh 16 centered at `y = 124`; body 11 lh 16 centered width 260 at `y = 146`; link 11.5 Medium lh 15 centered at `y = 184`.

### 11.4 Profile menu (CD-182) — `304 × 452` at `(1108, 64)`
- Identity: avatar 44 at `(16,16)`; name 13.5 Semi Bold lh 17 at `(72,14)`; email 11 lh 14 at `(72,33)`; role line 10.5 lh 13 at `(72,50.5)`; divider 80.
- Account links: rows `288 × 36` at `x = 8`, `y = 114 + 38i`; icon 16 at `(10,10)`; label 12 Medium lh 15 at `(38,10.5)`; trailing kbd 28×20 at `x = 250, y = 8`; external icon 14 at `(264,11)`.
- Appearance: segmented container `272 × 36` at `(16,310)`, radius 9, fill `#111111`, border `#242424`; three segments `~89.33 × 32` at `y = 2`; active fill `#242424`, border `#3A3A3A`, radius 7; icon 14 + gap 5 + label 11 lh 14 centered as a group at `y = 9` (active Medium ink, rest Regular muted).
- Sign out row `288 × 40` at `(8,370)`: icon 16 at `(10,12)`; label 12 Medium lh 15 at `(38,12.5)`; kbd `⌘⇧Q` 44×20 at `(234,10)`.
- Footer: divider 414; status dot 6 at `(16,430)`; `All systems normal` 10.5 lh 13 at `(28,426.5)`; version mono 10 lh 13 right-aligned at `(288,426.5)`.

---

## 12. Avatars, tiles, toggles, checkboxes

- **Avatar circle:** sizes 28 (topbar), 30 (lists/members), 44 (profile menu/preview), 72 (profile card). Gradient fill + 1 px white 14% inside stroke. Initials Semi Bold, `fontSize ≈ 0.34–0.36 × size`, `lineHeight = round(fs × 1.25)`, centered at `(size − lh)/2`. Presence dot: diameter `max(9, round(size × 0.3))`, 2 px black ring, bottom-right at `size − d − 1`.
- **Workspace tile:** square, radius `round(size × 0.26)`, gradient fill, 1 px white 16% inside stroke, initials Semi Bold centered with explicit lh. Sizes 26 (topbar), 32 (list), 44 (popover header), 56 (org profile).
- **Status/icon tile:** 26–30 px, radius `round(size × 0.27)`, tinted tone fill/border, icon 14–16 centered by `(size − icon)/2`.
- **Toggle:** 36×20, radius 10, on fill ink with 14 px knob at `x = 19, y = 3`; off fill `#050505` border `#2C2C2C` with `#7A7A7A` knob at `x = 3`. Align toggle center to the adjacent text block center.
- **Checkbox:** 16×16, radius 4, checked fill ink with 12 px check at `(2,2)`; unchecked sunken fill + strong border. In notification rows, checkbox center aligns with the 30 px tile center.

---

## 13. Tables (Runs / notification lists)

- **Table shell:** card radius 10, hairline border, clipped. Header 36 px fill `#050505` with bottom hairline; column labels 9.5 Semi Bold lh 12 at `y = 12`; columns: RUN 20, TASK 260, QUEUE 470, STATUS 590, ATTEMPT 720, DURATION 820, STARTED 930 (compact CD-182 variant: RUN 20, TASK 280, QUEUE 520, STATUS 650, DURATION 820, STARTED 950).
- **Row heights:** 62 px (CD-178/179/180), 70 px (CD-181 background), 76 px (CD-182 compact). Row center = `ry + h/2`.
- **Cells:** tile 26–28 px centered; two-line ID/task block centered as a block (primary lh 15, 2 px gap, secondary lh 12); single-line queue/attempt/duration/started centered with lh 15; status chip h 24 centered; trailing `more` icon 16 centered at `x = 1136`.
- **Footer:** hairline at `y = 532`; `Showing 1–8 of 1,284 runs` 11 lh 14 at `(20, 543)`; pagination buttons 24 px tall at `y = 538`, radius 6, labels 10.5 lh 13 centered, 6 px gap, active fill `#1A1A1A` border `#2C2C2C`.

---

## 14. Settings cards (CD-183 / CD-184)

- Page title 20 Bold lh 24 at `(236, 78)`; subtitle 12 lh 15 at `(236, 107)`; tabs at `y = 134`.
- Card title 13 Semi Bold lh 16 at `(20, 18)`; subtitle 11 lh 14 at `(20, 38)`; content starts `y = 64`.
- Form label 11.5 Medium ink-2 lh 15, vertically centered with its 36 px input/select; helper text 10.5 lh 13–14 aligned to the control's first line.
- Card action buttons are 32 px and vertically centered with their row block.
- Save bar (CD-183): `y = 844`, h 56, fill `#000000`, top hairline; dot 6 at `(236, 869)`; text 11.5 lh 15 at `(250, 864.5)`; buttons 32 px at `y = 856` (`Discard` 86 at 1194, `Save changes` 124 at 1288).
- Danger zone: 32 px `Transfer` (84) and `Delete` (76, danger) buttons centered on their row blocks.

---

## 15. Notification center (CD-185)

- Page actions at `y = 80`: `Notification settings` 166 + `Mark all read` 126 (secondary, icons 16).
- Tabs at `y = 134` with 18 px count badges; 6 tabs.
- Bulk bar `800 × 42` at `(236, 172)`, radius 9, fill `#0D0D0D`, border `#262626`: checkbox 16 at `(14,13)`; `2 selected` 11.5 Medium lh 15 at `(40,13.5)`; divider `1×22` at `(116,10)`; action groups icon 14 + 6 px gap + label 11.5 lh 15 centered vertically (`icon y = 14`, `text y = 13.5`); `Mark as read` at 130/150, `Archive` at 252/272, `Snooze` at 346/366; `Clear selection` right-aligned at 786.
- List `800 × 616` at `(236, 228)`, radius 10, clipped. Group header 30 px fill `#050505` with label 9.5 Semi Bold lh 12 at `(16, y+9)`. Rows 75 px: checkbox 16 at `(16, y+20)`; tile/logo 30 at `(48, y+13)`; title 12.5 Semi Bold lh 16 at `(92, y+10)`; body 11 lh 15 at `(92, y+28)` (w 600); time mono 9.5 lh 12 at `(92, y+50)`; action 11 Semi Bold lh 14 at `x = 92 + timeWidth + 14, y = y+49`; unread dot 6 at `(778, y+15)`; `Replay` button 68×32 at `(716, y+41)`; dividers `#141414`. `Load earlier notifications` 11 Medium lh 15 centered at `y = 593`.
- Right rail cards at `x = 1052`:
  - Preferences `360 × 312` at `y = 228`: title 13 SB lh 16 at `(16,16)`, sub 11 lh 14 at `(16,36)`; 4 rows step 46 from `py = 66`: title 11.5 Medium lh 15 at `(16, py+2)`, desc 10.5 lh 13 at `(16, py+20)`, toggle 36×20 at `(308, py+8)`; divider 260; link 11 lh 14 at `(16,274)`.
  - Channels `360 × 148` at `y = 556`: rows centered at `y = 59.5, 97, 129.5`: icon 15 at `(16, y−7.5)` / logo tile 22 at `(16, 86)`; label 11.5 lh 15 at `(42/46, y−7.5)`; value 11 lh 14 right-aligned at 344; dividers at 78, 116.
  - Quiet hours `360 × 124` at `y = 720`: title 13 SB lh 16 at `(16,16)`, toggle at `(308,14)`; schedule 11.5 Medium lh 15 at `(16,46)`; desc 10.5 lh 13 at `(16,66)`; link 11 lh 14 at `(16,96)`.

---

## 16. Verification

- **Frames audit:** 8 frames on page `20 - App Chrome`; names exact; all `1440 × 900`; `x = 0, 1500, 3000, 4500, 6000, 7500, 9000, 10500`; `y = 0`; no duplicates.
- **Programmatic alignment audit (live Figma nodes):** every `chip/*`, `btn/*`, `kbd/*` checked for child overflow, horizontal centering (left vs right gap ≤1.5 px), and vertical centering (top vs bottom gap ≤1.5 px); every text node checked for escape from its parent frame. Result across all 8 frames: **0 issues** (previous build had 1 overflow — `Retry in 2m` in a 74 px pill — plus icon/text vertical offsets and left-biased fixed-width chips).
- **Visual verification:** screenshots `design/verify-chrome-v2-cd178.png` … `cd185.png` (1440×900 each) reviewed at full size and zoomed crops of buttons, status chips, topbar, sidebar footer, workspace switcher header, notification panel header, profile menu appearance control, settings chips, notification center bulk bar and right rail.
- **Key fixes shipped:**
  - Status chips now hug content with centered 14 px icon + 11 px Semi Bold label; `Retry in 2m` no longer overflows.
  - All fixed-width chips (KPI, `Verified`, `Owner`, `Current`, `Active`, `Required`, `Not set up`, `Auto-pay on`, member roles, `Pro plan`, `3 new`) centered as icon+label groups and right-aligned by computed width.
  - Buttons standardized to 32 px height with 16 px icons, 6 px gap, 12 px Semi Bold labels, centered as a group (Export, Run task, Upload photo, View activity, Audit log, Invite members, Replay, Save/Discard, Manage/Change, Transfer/Delete, notification center actions).
  - Explicit line-heights applied to all controls/rows/cells; fixed topbar breadcrumbs, search, environment pill, bell badge, avatar initials, sidebar nav rows and footer, tab count badges, table cells/pagination, popover rows, segmented control, notification rows, toggles and channel rows.
  - Workspace switcher header chip/region/check alignment; profile menu row/segmented/footer alignment; settings card input/label/chip/button alignment; notification center bulk bar and right rail alignment.
