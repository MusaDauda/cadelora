# 107 · App chrome, navigation, workspace switching, notifications, and profile research

**Scope:** Cadelora console topbar, command search, workspace switcher, notifications, profile menu, account settings, organization overview, notification center.
**Method:** Mobbin MCP (`search_screens` × 8 queries, 44 web screens viewed across 28 products) + live homepage screenshots of 21 real products captured at 1440×900 (`design/mobbin-ref/web/*.png`, contact sheet `design/mobbin-ref-web-sheet.png`).
**Products studied (30+):** Linear, Vercel, Stripe, Notion, Figma, Slack, GitHub, Sentry, Retool, Supabase, Neon, PlanetScale, Modal, Railway, Render, Datadog, Intercom, Atlassian, Cursor, Anthropic/Claude, OpenAI, Dovetail, Tines, Fabric, folk, Plane, Air, Contra, Meetup, Replit, FLORA, Expensify, Luma, Superhuman, Microsoft Loop, n8n, VEED.
**Goal:** Replace the generic topbar/workspace/notification/avatar cluster with a mature, uniform, enterprise-grade chrome in the Obsidian system.

---

## 1. What the best products do (concrete observations)

### 1.1 Top navigation bars

| Product | Observed structure | Takeaway for Cadelora |
|---|---|---|
| **Linear** (linear.app + in-app screenshot) | 56–64px bar on pure black, 1px bottom hairline; logo left; quiet nav links; single high-contrast pill CTA. In-app: breadcrumb row starts with a 20px colored workspace/product glyph, then `Product › Trip summary ★ …`; right side has small 28px ghost icon buttons and compact pill controls (`Autopilot On ⌄`, `Agent`). | Chrome should be quiet and let the content own the contrast. Breadcrumb items are objects with tiny glyphs, not just slash-separated text. Right-side controls are icon-only with hairline hover wells. |
| **Vercel** | 64px header, hairline bottom border, centered nav, compact black/white pill CTA. | Hairline-only separation, no shadows, generous horizontal breathing room. |
| **Stripe** | 64px, logo + left nav, right side text link + outline button; thin divider. | Two-tier emphasis on the right: secondary text action, then primary. |
| **Notion** | Centered compact nav with logo left and a single black pill CTA. | One primary action max in the bar. |
| **Slack** | Purple bar, product dropdowns, two CTAs (outline "Talk to sales", solid "Create a new workspace"). | Pair an outline and solid CTA only in marketing; in-app keep one. |
| **GitHub** | Dark 56px bar, centered search field, right auth links; search is visually recessed. | Search lives as a recessed field, not a bordered box louder than the page. |
| **Supabase / Neon** | Dark bars with docs/product links; GitHub star count as a small numeric chip; one bright pill CTA. | Numeric chips beside icon controls are compact and readable at 11px mono. |
| **Modal / Railway / Render** | 56–64px, logo left, quiet links, "Log in" text + solid CTA right. | Login is a text link, not a button; primary is the only filled element. |
| **Atlassian** | Logo + nav with chevrons, search icon, Log in, filled "Get started". | Chevrons on nav items signal menus; icon-only search on the right. |
| **Anthropic / OpenAI** | Warm/white, centered dropdown nav, search icon, Log in + solid CTA. | Calm type, one accent. |

**In-app patterns from Mobbin (Tines, Dovetail, Fabric, Air, Plane, Superhuman):**
- **Height:** 48–56px for product chrome. Cadelora uses **56px** (up from 46px) — gives controls 32px height with 12px top/bottom padding.
- **Breadcrumbs:** object glyph + name + chevron, current page in `#FAFAFA` Semi Bold, ancestors in `#A6A6A6`; `/` or `›` separators at `#2C2C2C`.
- **Search / command bar:** Tines shows a pill search field with `⌘K` hint; Tines command palette is a 520px floating panel with a top search row, grouped sections, per-row icons, right-aligned kbd hints, and a footer hint strip (`Navigate ↑↓ · Select ↵ · Close esc`).
- **Right cluster order (industry standard):** environment/context selector → help → notifications → divider → avatar. Some add a thin vertical divider before the avatar.
- **Hover/active states:** 32×32 icon buttons with 8px radius; idle is transparent, hover `#141414` + `#242424` hairline, active/pressed `#1A1A1A`. Active trigger (bell open) uses white icon + `#1A1A1A` fill.
- **Avatar:** 28–32px circle; presence is a 9px dot with a 2px `#000` ring at bottom-right. Online = `#4CC38A`, away = `#E8B84A`, offline = `#5E5E5E`.
- **Polish without noise:** 1px bottom hairline `#1A1A1A`, plus a 1px top inner highlight `rgba(255,255,255,0.04)` and a 24px soft black gradient under the bar so content scrolls "under" it. No drop shadows on the bar itself.

### 1.2 Workspace / organization switchers

| Product | Observed pattern | Takeaway |
|---|---|---|
| **Slack** (workspace chooser) | Card list; each row has a 40px rounded-square logo tile (colored gradient with white initials), workspace name, `1 member · Most active` meta line, right chevron. Footer separated by hairline: "Create a new workspace" + "Not seeing your workspace? Try a different email". | **Logo tile + name + one meta line + right chevron** is the canonical row. The switcher is a mini workspace directory, not a dropdown of names. |
| **Plane** (in-app sidebar switcher) | Workspace logo tile + name + chevron in the sidebar header; open menu shows search, workspace list with icons, section labels, and red destructive item at the bottom. | Section labels in 10px muted caps; icon per row; destructive action separated. |
| **folk** | Workspace settings show plan status ("Premium plan free trial"), usage meters as bordered cards with `Used x/y` and `Remaining`. | Show plan + region + usage inside the switcher card itself: this is where trust is built. |
| **Tines** | Composer header has a compact workspace dropdown pill (`Personal workflows ⌄`) inline with the prompt. | Context selector reads as a quiet pill, not a big button. |
| **Linear / Vercel / Supabase** | Organization switcher in sidebar or top-left, with a small square glyph (not a letter circle) and a chevron. | Prefer a **branded/colored glyph tile** over a plain letter circle. |

**Adopt for CD-180:**
- Trigger in topbar: 28px rounded-square workspace tile (gradient + monogram/logo), name in 12px Semi Bold, chevron; on hover a hairline well.
- Popover: 360px wide, `#0A0A0A` fill, `#2C2C2C` border, 14px radius, layered shadow.
  - Header card: 44px logo tile, workspace name, `Pro plan` badge, `us-east-1 · US East` region line, usage mini-meter (`Runs this month 68% · 34,120 / 50,000`) with thin 4px bar.
  - Search field `Find a workspace…` with `⌘1` hint.
  - List: rows 52px, 32px logo tiles (gradient monogram or real brand glyph), name, meta line (`Acme Staging · 3 members`), right check for current, right chevron on hover.
  - Footer: `Create workspace` with plus icon, and `Workspace settings` link.

### 1.3 Notification popovers and centers

| Product | Observed pattern | Takeaway |
|---|---|---|
| **Air** (Mobbin) | 400px rounded popover attached under the bell; header `Notifications` + ellipsis; filter tabs `All 1 · Mentions · Following · Links 1 · News`; rows with a small icon/avatar, 2-line title, `about 6 hours ago`; unread marker is a small dot. | Filters belong in the popover header as quiet text tabs with counts. |
| **Contra** | 380px panel; header `Notifications` with `Unread` toggle; segmented pills `All · Social · Work`; time-grouped list (`6 hours ago`, `a day ago`); rows: 32px avatar, bold title, muted 1-line description, timestamp right-aligned. | Group by time; unread toggle in header; avatars and product icons mixed. |
| **Meetup** | Full page: title `Notifications`, `Mark all as read` link top-right; groups `Today` / `This Week`; 40px rounded-square avatars, unread dot on the right edge. | Full page uses the same row anatomy as the popover, just wider. |
| **Replit** | Centered modal: `Unread | All` segmented control, list rows with icon + text + chevron, "Load more". | Segmented control for unread vs all is cleaner than pills for a 2-state filter. |
| **folk** | Notification panel shows orange avatar for the actor, `Sam Lee mentioned you on …`, timestamp; `1 unread notification` filter. | Actor avatar + action text is the clearest notification sentence. |

**Adopt for CD-181 / CD-185:**
- Popover width **408px**, anchored 8px below the bell, right-aligned to the bell's right edge (not to the viewport edge). Header: `Notifications` 14px Bold, unread count chip, `Mark all read` text button, settings gear icon.
- Groups with 10px muted caps labels and counts: `Needs attention` (2), `Approvals` (1), `Usage` (1), `Team` (2). Earlier group muted (`Earlier`).
- Row anatomy (72px): 32px actor/avatar or 28px tinted status icon tile (`#1D1213`/`#F87171` alert, `#1C1810`/`#E8B84A` approval, `#111823`/`#8FB4E8` usage), title 12px Semi Bold with unread dot on the right, 2-line body 11.5px `#A6A6A6`, timestamp 10.5px mono muted, optional inline action (`Review run` link or button).
- Footer: hairline, `Notification settings` link left, `View all notifications →` right.
- Empty-state example: small inset illustration well with bell icon, "You're all caught up", "New approvals and failed runs will appear here." and a `Notification settings` link.
- Full page CD-185: left rail filters (All, Unread, Approvals, Failures) + top segmented filter, bulk actions bar appears when items selected (`Mark read`, `Archive`), same rows, 380px right column with preferences summary.

### 1.4 Profile menus

| Product | Observed pattern | Takeaway |
|---|---|---|
| **Luma** (Mobbin) | Settings page, 48px avatar circle with initial, name, email; grouped cards with rows. | Avatar + identity block is the anchor. |
| **FLORA** | Settings modal with left nav (Account: Profile, Preferences, Integrations; Workspace: Settings, People & Seats, Usage, API Keys; Plans & Billing); 72px round photo with `Edit`; name fields 2-up; `Delete account` in red as a text link. | Group settings nav with 10px caps labels; destructive is a quiet red text link, not a red button. |
| **Expensify** | Left sidebar with profile avatar, account email; settings list rows with right chevrons; toggles are the only bright element. | Rows 44px, right chevron, toggles use the system ink. |
| **Replit** | Left account menu: `Settings / Notifications / CLI` + `Theme: System` + `Help / Log out`; plan chip at bottom. | Profile menu = identity block + grouped links + theme + sign out. |

**Adopt for CD-182:**
- 300px popover anchored under avatar's right edge. Header identity block: 40px avatar with presence dot, name 13px Semi Bold, email 11px muted, `Owner` role chip; workspace line `Acme Production · Pro`.
- Groups: `Account` (Profile settings, Organization settings, Keyboard shortcuts, Help & docs); `Appearance` (theme segmented `System / Dark / Light` as 3 small segments); footer `Sign out` in muted/red on hover.
- Header row with `⌘K` hint for shortcuts; external-link glyph on Help & docs.

### 1.5 Account settings & organization settings

| Product | Observed pattern | Takeaway |
|---|---|---|
| **FLORA** | Profile photo with Edit; fields in a card; "Secure your account" row with right-aligned action button; red Delete account text link. | Settings are grouped cards with a title, helper text, and right-aligned action — not a flat form. |
| **folk** | Workspace settings: icon upload with `256×256px` guidance, name, timezone; plan status line; 6 usage meters in a 3-column grid with `Used x/y` and `Remaining`; renewal date footnote. | Org overview should show usage as a grid of mini meters, with honest labels. |
| **Expensify** | Full page: avatar block, toggles, list rows with chevrons, language/currency/theme rows. | Preferences read as tidy rows, not a wall of switches. |
| **Luma** | Grouped cards: Profile, Account, Privacy. | Three sections max per screen; each has one job. |
| **Dovetail** | Shortcuts modal: two-column groups with kbd chips. | Keyboard shortcuts use `<kbd>`-style chips (mono 10px, `#141414`, hairline). |

**Adopt for CD-183 (Account settings — Profile):** full console screen, Settings nav active with sub-nav (Profile, Notifications, Security, Sessions, Appearance, API keys). Content 236..1412 split 720px main + 360px side rail (avatar preview/identity card + tips). Save bar sticky at bottom with unsaved-changes text and `Discard` / `Save changes`.
**Adopt for CD-184 (Organization settings — Overview):** logo tile upload, name, URL slug (`cadelora.app/acme-production`), region, plan card with price + renewal, seats/usage meters, members preview (4 avatars + names + roles + `Manage members`), SSO/SCIM status row, billing link, danger zone with transfer/delete.

### 1.6 Icons and logos in chrome, tables, and cards

- **Real brand glyphs appear in tables and pickers, not in the chrome.** Linear/Retool/Modal show provider/integration glyphs inside rows and cards; the chrome itself stays monochrome line icons.
- **Monogram tiles** are the fallback when a workspace has no logo: 32–44px rounded square (r=8–10), gradient fill unique per workspace, white 700 initials at 13–15px. Slack and Plane both use colored tiles with white initials; the gradient reads more premium than a flat gray circle.
- **App/integration logos** (Claude, OpenAI, GitHub, Google, Microsoft, Slack) should be true inline SVG marks inside a 28–32px neutral tile (`#111`, hairline), used in notifications, member rows, integration lists, and org SSO status.
- **Icon style:** 2px stroke, round caps/joins, 24 viewBox, rendered 14–16px in chrome, 18px in empty states. Never fill-only icons except status dots and brand glyphs.

---

## 2. Cadelora chrome spec (what we build)

### 2.1 Topbar (56px, x 212..1440 over sidebar, content grid 236..1412)
- Surface `#000`, bottom hairline `#1A1A1A`; 1px inner top highlight `rgba(255,255,255,0.04)`; 20px gradient fade `#000 → transparent` below for scroll-under.
- Left: workspace switcher trigger (28px gradient tile `AP`, `Acme Production`, chevron) → 1px vertical divider `#1F1F1F` → breadcrumb (`Runs › run_9f3k2a` with object glyphs; last item `#FAFAFA` Semi Bold).
- Center/right: command search field 300×32 (`#0A0A0A`, hairline, r=8, search icon, `Search or jump to…`, right `⌘K` kbd chip), then right cluster: environment pill 32px (`● production` + `US East` + chevron), help icon button 32px, bell icon button 32px with count badge (`3`, `#FAFAFA` bg / `#0A0A0A` text), 1px divider, avatar button 32px (gradient initials `MO` + presence ring `#4CC38A`).
- Icon buttons: 32×32, r=8; idle transparent + `#A6A6A6` icon; hover `#141414` + `#242424` border + `#FAFAFA` icon; active `#1A1A1A`.
- A spec strip below the demo screen (outside the 900px screen) is **not** used; states are shown on-screen via a hover state demo on one control and the active state on the open trigger.

### 2.2 Command palette (CD-179)
- Scrim `rgba(0,0,0,0.62)` over content only (topbar remains visible); palette 640px wide, top at y=72, centered over content grid (center x = (212+1440)/2 ≈ 826 → x=506..1146).
- Search row 52px with search icon, typed query `failed runs in production`, `esc` kbd hint. Below: grouped results `Pages`, `Runs`, `Queues`, `Workers`, `Actions` with 10px caps labels; rows 40px with 28px icon tile, title, secondary meta, right kbd hint (`↵` on selected row), selected row `#161616` + `#2C2C2C` hairline. Recent items group at the bottom of the initial state; footer hint strip with `↑↓ Navigate`, `↵ Open`, `⌘K Close`, plus right `Search docs ↗`.
- Selected result row includes a subtle left 2px accent bar? No — keep monochrome; use `#161616` fill and white title.

### 2.3 Notifications (CD-181) & center (CD-185)
- Bell active state; panel 408px wide, right aligned to content right edge (x=1004..1412), y=64, r=14, `#0A0A0A`, `#2C2C2C` border, shadow.
- Header 52px: `Notifications`, unread chip `3 new`, `Mark all read`; second row: filter tabs `All`, `Needs attention 2`, `Approvals 1`, `Usage`, `Team` (scroll-free: use All / Unread / Approvals / Usage as tabs).
- Rows 76px with group labels. Icons: real Claude/OpenAI/GitHub glyphs for team/integration events; tinted status tiles for failures/approvals/usage.
- Empty state shown as a second inset card at the bottom of the panel? Better: show the empty state as a compact inset preview panel beneath the popover on the scrim? The brief says "empty-state example" within the notification screen. I'll include an inset "When you're caught up" preview card to the left of the panel on the scrimmed content (labeled `Empty state`), so it doesn't clutter the live popover.

### 2.4 Workspace switcher (CD-180)
- Trigger active. Popover 380px anchored at x=236, y=64. Contents: current workspace card with 44px gradient tile + name + `Pro` plan badge + region + usage meter (`Runs this month · 34,120 of 50,000` 68%); search row; `Your workspaces` list (3 rows: Acme Production ✓, Acme Staging, Northwind Labs) each 32px tile (gradient monograms / glyph); footer `Create workspace` + `Workspace settings`.

### 2.5 Profile menu (CD-182)
- 300px popover anchored under avatar right edge (x=1112..1412, y=64). Identity block, role chip, workspace, Account links, Appearance segmented control, Sign out.

### 2.6 Settings screens (CD-183, CD-184)
- Full console: sidebar 212px (existing Cadelora sidebar with Settings active), topbar 56px, settings sub-nav as a horizontal tab row under the page title? Existing settings pages use a tab row (see CD-174). For consistency with other Settings pages, use the same pattern: page title + description + `settingsTabs` with Profile / Notifications / Security / Sessions / Appearance for CD-183; Overview / Members / Authentication / Billing / Audit log for CD-184. Content grid 236..1412.
- Cards: `#0A0A0A`, hairline `#1A1A1A`, r=10–12; section header row with title + helper, right-aligned action; rows 56px separated by hairlines.
- Save bar: full-width bottom bar y=844..900 with hairline top, `#000` fill, left `You have unsaved changes` with amber dot, right `Discard` + `Save changes`.

### 2.7 Accessibility
- Text contrast: primary `#FAFAFA` 20:1, secondary `#A6A6A6` 8.6:1, muted `#7A7A7A` 4.9:1 — all ≥ 4.5:1 on `#000`/`#0A0A0A`.
- Unread state is not color-only: dot + bold title + `3 new` count.
- Status is never color-only: icon + label (`Needs attention`, `Approved`).
- Icon buttons have accessible names (bell = "Notifications, 3 unread", help = "Help and docs", avatar = "Account menu").
- Focus: `#8AB4F8` 2px ring for keyboard focus in the command palette search row and menu items; kbd hints use mono text with ≥ 4.5:1 contrast.
- Touch/click targets: 32px minimum in the topbar (dense desktop chrome), 40–44px rows in popovers; 8px rhythm throughout.

---

## 3. Anti-patterns to avoid (from the audit)
- Plain letter circle for workspace/avatar with flat gray fill → use gradient monogram tiles and gradient initials with presence ring.
- Text-only breadcrumb with `/` → add object glyphs and consistent 8px spacing.
- 28px boxed controls with visible borders on every button → borderless icon buttons that reveal a hairline well on hover/active.
- Unlabeled count badge floating without context → `3` badge on bell with active state and accessible label.
- Settings forms that are one long column of inputs → grouped cards with clear section headers, helper text, and right-aligned actions.
- Notification list without grouping, icons, or empty state → grouped rows, actor/status icons, timestamps, footer links, empty state preview.
- All-caps everywhere or marketing tone in chrome → sentence case, plain verbs (`Save changes`, `Mark all read`, `Create workspace`).

---

## 4. Build and verification notes (Page 20 — App Chrome)

**Figma file:** `xmKy8npbg2D2zKTY3TxlHh` · **Page:** `20 - App Chrome` (created; no other page edited).
**Final page state (verified after build):** 8 frames, 1440×900, y=0, x=0/1500/3000/4500/6000/7500/9000/10500, in order CD-178 → CD-185.
Note: the page was cleared once by concurrent file activity after the first build pass; all 8 screens were rebuilt from source (`design/figma/chrome-lib.js`, `chrome-178-181.js`, `chrome-181.js`, `chrome-182-185.js`) and the final state was re-verified (8 frames, correct names/positions) after screenshots.

| Screen | Frame ID (final) | Verification file |
|---|---|---|
| CD-178 · Topbar & navigation — default | 66:2 | `design/verify-chrome-cd178.png` |
| CD-179 · Topbar — command search open | 66:421 | `design/verify-chrome-cd179.png` |
| CD-180 · Workspace switcher — open | 66:956 | `design/verify-chrome-cd180.png` |
| CD-181 · Notifications — panel open | 66:1423 | `design/verify-chrome-cd181.png` |
| CD-182 · Profile menu — open | 66:1880 | `design/verify-chrome-cd182.png` |
| CD-183 · Account settings — Profile | 66:2209 | `design/verify-chrome-cd183.png` |
| CD-184 · Organization settings — Overview | 66:2505 | `design/verify-chrome-cd184.png` |
| CD-185 · Notification center — full page | 66:2815 | `design/verify-chrome-cd185.png` |

**Issues found in screenshot review and fixed:**
1. Tab count pills clipped 4-digit counts (`1,284` wrapped inside a 22px pill) → count pills now size to their formatted label and use thousands separators. Rebuilt CD-178–180 and CD-185.
2. CD-183: the `Verified` chip overlapped its helper text → email input narrowed to 250px, chip widened to 84px, helper moved to x=558.
3. CD-185: unread dots collided with a redundant `Unread` text label, and the `Load earlier notifications` footer was clipped → removed the redundant label, kept dot + bold title, row height set to 75px so the footer fits.
4. CD-181: empty-state helper wrapped awkwardly and crowded the settings link → widened helper to 260px (single line) and moved the link to y=176.

**Copy check:** sentence case throughout (`Save changes`, `Mark all read`, `Create workspace`, `Review approval`), plain-English consequence copy in destructive rows, no exclamation marks, no jargon in primary UI.
