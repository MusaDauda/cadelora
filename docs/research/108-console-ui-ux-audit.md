# 108 — Cadelora Console UI/UX Audit: Design Quality, Color Hierarchy, Uniformity & Small Details

**Date:** 2026-12-16
**Scope:** 103 frames across Figma pages `03 - Flow 01` (auth/onboarding), `04 - Flow 02` (Runs & run detail), `05 - Flow 03` (Schedules), `06 - Flow 04` (Batches), `07 - Flow 05` (Queues), `08 - Flow 06` (Workers), `12 - Global`, `16 - Integrated App A`, `17 - Integrated App B`, `18 - Sandboxes & AI compute`, `19 - Storage & compute providers`.
**File:** `xmKy8npbg2D2zKTY3TxlHh` — read-only. No Figma nodes, variables, or pages were edited; no other repo files were touched.
**Method:** Figma read-only extraction via `create_session` + `use_figma` (all TEXT nodes, font sizes, fills/strokes/radii, shell dimensions, frame trees), 18 full-resolution screenshots inspected, plus Mobbin (36 real screens viewed across 33 products) and live product sites. Prior context read: `design/UI-COPY-GUIDE.md`, `design/COLOR-SYSTEM.md`, `research/105-ai-slop-audit.md`, `research/106-customer-portal-mobbin-redesign.md`, `research/90-mobbin-findings.md`, `research/99-master-design-synthesis.md`, `research/98-cadelora-screen-index.md`, and the five requested design skills.

> **Live-file caveat:** the Figma file was being edited concurrently during this audit. Page 18/19 frame node IDs changed mid-extraction, and by the end of extraction the pages were temporarily empty (new pages `20 - App Chrome` and `21 - Motion System` appeared). Node IDs below are from the extraction snapshot; **use CD numbers as the canonical key** and re-verify IDs before editing. Screenshots and measurements reflect the snapshot captured during the audit.

---

## 1. Executive summary

Cadelora has a genuinely strong foundation: the Obsidian/Paper monochrome token set is disciplined, the auth split layout and onboarding wizard are close to shippable, the customer portal and Sandboxes flows show what the console could feel like, and the copy guide is unusually specific. The gap is not taste; it is **system enforcement and small-detail consistency**.

### Headline measurements

| Metric | Result | Implication |
|---|---:|---|
| Frames audited | **103** | 11 target pages |
| TEXT nodes extracted | **10,424** | — |
| Text nodes **below 11px** | **4,241 (40.7%)** | Console pages are miniature; Workers is 65.7% <11px, Integrated B 53.1%, Sandboxes 53.3% |
| Distinct font sizes in use | **31** (7.5, 8, 8.5, 9, 9.5, 9.6, 9.8, 10, 10.5, 10.8, 11, 11.5, 12, 12.5, 13, 13.5, 14, 14.5, 15, 16, 17, 18, 19, 20, 22, 24, 26, 28, 30, 32, 36) | No type scale; half-pixel one-offs everywhere |
| App shell variants | **2** | Shell A (logo + plain nav, 212px) on pages 04, 06, 07, 16; Shell B (workspace tile + bordered nav rows, 46px topbar) on pages 05, 08, 12, 17, 18, 19 |
| Nav IA variants | **2+** | Shell A pages omit **Actions** and **Sandboxes**; Shell B pages include them |
| Settings tab bars | **4+ different sets** (9 / 10 / 11 / 12 tabs) | Same Settings area, different tabs, labels and order per screen |
| Unicode glyph pseudo-icons | **~500+** (`▾` 132, `→` 118, `↗` 97, `⌘` 91, `⋯` 74, `✓` 48, `✕` 46, `●` 37, plus `🔒`, `❚❚`, `!`) | Mixed with real SVG icons and brand logos |
| Mid-dot separators (`·`) | **855** | Metadata rows read as dot soup |
| Page titles (console) | **19px** on pages 04/06/07/16, **20px** on pages 17/18/19; 28–32px portal/auth | Title hierarchy is flat in the console |
| KPI values | **18px** (pages 04/06/07/16), **22px** (pages 05/08/17/18), **30px** (portal) | Same component, three sizes |
| KPI strip template | **4 cards on almost every screen** | Includes zero-value cards (`0 Customers waiting more than 2 turns`, `0 Other errors`) |

### What is working (keep and spread)

1. **Monochrome token discipline** — no gradients, no glow, no off-palette brand color. Status hues are restrained and always paired with text.
2. **Auth (CD-001…CD-010)** — real Google/Microsoft/GitHub logos, clear 32px form titles, password requirement checklist, right-hand product proof panel.
3. **Onboarding (CD-011…CD-016)** — 300px setup rail + 600px card, copyable API key, real curl snippet, clear step counts.
4. **Customer portal (CD-153/154)** — best type scale and card rhythm in the file: 28px page title, 30px KPI values, 36px tinted icon tiles, 58px table rows, calm header.
5. **Sandboxes create/detail (CD-169/170)** — live cost estimate before start, command-output well, files, timeline, Advanced disclosure.
6. **Provider routing (CD-175/176)** — top-to-bottom rules, migration progress, preview-a-file, recent provider health, real toggle switches.
7. **Empty-state templates (CD-047, CD-108)** — Schedules empty state with cron templates is the best empty state in the file; reuse it.
8. **Command palette (CD-104)** — correct anatomy (tabs with counts, quick actions, saved queries, footer key hints) even though details need fixing.

### The 10 most important gaps

1. **Two app shells and two nav IAs coexist**, sometimes across adjacent pages (page 16 vs 17) and even inside one page (CD-156 vs CD-148/151/155/157).
2. **40.7% of text is below 11px**, with 31 font sizes including 7.5–10.8px. Workers is 65.7% sub-11px.
3. **Tables overload**: 7–8 columns plus 2–3 inline buttons per row; numerics left-aligned; no sort indicators, column controls, or consistent pagination; run IDs truncated without copy.
4. **Settings navigation is fragmented** into 9-, 10-, 11-, and 12-tab horizontal strips with different labels/order.
5. **Color semantics break in charts**: CD-059 uses white as a data series (reads as empty track), and amber/blue (status colors) as customer series; charts lack axes/gridlines/tooltips.
6. **Button hierarchy is not enforced**: multiple white primaries (CD-023, CD-168, CD-011), equal-weight decision pairs (CD-148, CD-149), red Delete in the page header (CD-170).
7. **KPI template is applied indiscriminately**: 4 cards everywhere, zero-value cards, duplicated numbers (CD-063 "37/48 slots" + "37 runs in progress"), wrong-scope KPI (CD-041 "Active schedules 9" on a single schedule), inconsistent value sizes.
8. **Pseudo-icons and missing brand marks**: Unicode/emoji glyphs stand in for icons; providers, AI apps, and runtimes have no recognizable logos.
9. **Data integrity in mock content**: counts that don't add up (CD-017, CD-037, CD-057, CD-059, CD-063, CD-104, CD-148, CD-151), dates from 2025/2026/2027 mixed, `Page 1 of 1` on 7 rows, "Showing 3 of 1,284" on a filtered view.
10. **Accessibility debt**: low-contrast control borders (hairline .09 / strong .17 are ~1.2–1.5:1 vs 3:1 required for UI boundaries), 14px checkboxes, 24px icon targets, 9.5px muted text, missing focus/hover specs, ALL-CAPS 9px table headers conflicting with the sentence-case copy guide.

---

## 2. Research: Mobbin + real product sites

### 2.1 Mobbin — 36 screens viewed (33 products)

All screens were opened and visually inspected, not just read from metadata. Links are canonical Mobbin links.

| # | Product | Screen viewed | What to take for Cadelora |
|---|---|---|---|
| 1 | [Databricks](https://mobbin.com/screens/c2906fac-d2b5-461d-a72a-0d01d690e233) | Jobs & Pipelines → Job runs | Status histogram above table; "Top 5 error codes" clickable facets; provenance column (Manual vs Scheduler); 8-col table with kebab only; pagination right; create cards above. |
| 2 | [n8n](https://mobbin.com/screens/aa1c8a64-fd1a-442b-8a86-246dc495b1b4) | Executions | Left list + right detail; filter popover; row status icon+text; explicit "no more executions" footer; trial pill in top bar. |
| 3 | [Zapier](https://mobbin.com/screens/9a0d3026-2f86-4e69-a601-392eb5ba9a89) | Zap history | Multi-select status filter with colored dots + counts; removable filter chips; "Clear all"; autoplay toggle. |
| 4 | [LangChain](https://mobbin.com/screens/99966c64-a44c-4553-bf93-b6f51aac0958) | Tracing runs | Dense table with saved view dropdown, `Add filter ()`, latency pill with threshold color, table/tree toggle. |
| 5 | [Databricks](https://mobbin.com/screens/7444dd7f-2985-442d-a68d-27566d343c01) | Job run detail | Graph / Timeline / List tabs; Gantt bars colored by state; right inspector with grouped Job run details + Compute + Environments. |
| 6 | [StackAI](https://mobbin.com/screens/bb0174f4-60aa-4e30-ac5f-73679b160f38) | Run details | Horizontal flow progress bars with ms labels; left node list with green checks; right panel with key/value meta, tokens, input/output copy. |
| 7 | [Hume AI](https://mobbin.com/screens/3208b90f-1e53-4613-a14e-76b9095cc708) | Job detail | Centered timeline (Created/Started/Ended), request config block, outputs list with download icon buttons. |
| 8 | [Base44](https://mobbin.com/screens/e1f9a72a-c361-417a-a1f1-17361aeec142) | Workflow run detail | Run log card with Running pill, Cancel run; trigger/action canvas with live spinner on active node. |
| 9 | [Slack](https://mobbin.com/screens/f3717f74-913e-476e-ad8f-ed4e98b6d1b5) | On a schedule modal | Small focused dialog: starts-on date/time row, timezone select, frequency select, Cancel/Continue right-aligned. |
| 10 | [Snowflake](https://mobbin.com/screens/03db048c-2f64-43a2-9ce5-fd1f19b467d9) | Schedule a notebook task | Frequency dropdown with live human description; timezone; task/role/warehouse grouped fields. |
| 11 | [Wise](https://mobbin.com/screens/a0ddb2db-7349-44d3-bbf1-8401148cc7c1) | Scheduled/recurring transfer | Two-tier actions (solid Set schedule, tonal Send now instead); date + repeats + end date stack. |
| 12 | [Kajabi](https://mobbin.com/screens/4aee4b8b-a584-45b4-b277-1909c713cfe4) | Create event | Single-column card form; repeat toggle reveals interval; Save top-right + bottom. |
| 13 | [Jira](https://mobbin.com/screens/58b43a1e-81f2-4808-b7eb-af8a5104fa91) | Bulk operation progress | Dedicated progress page: progress bar, % complete, elapsed, Refresh; shows async bulk as its own object. |
| 14 | [OpenAI Platform](https://mobbin.com/screens/012bdbf4-f102-496c-95bd-81f4e4fec126) | Batches | Left batch list + right detail; status/errors/created/endpoint/completion window; request counts; Files section; event timeline. |
| 15 | [Databricks](https://mobbin.com/screens/2a53f9eb-b8e1-4958-afb7-f441acbdf414) | Sample pipeline run | Pipeline graph + right details; event log table with severity filters (All/Info/Warning/Error) and search. |
| 16 | [Gumloop](https://mobbin.com/screens/f65590b4-be93-42d7-9de6-960f6e5ddcc6) | Tasks | Tabs All/Completed/Approval required/Failed; table with Name/Source/Credits/Status/Date; filter popover; rows-per-page control. |
| 17 | [Snowflake](https://mobbin.com/screens/60e50432-95a6-40b3-8d01-6409aa384587) | Compute pools | Filter row (search + instance family + state); Columns control; right-aligned numeric columns. |
| 18 | [Laravel Cloud](https://mobbin.com/screens/742e6e1b-5d3f-4ef5-a8c9-9c4d13fcbc2f) | Environment overview | Grouped resource cards (Network / App cluster / Worker cluster / Database) with compact key/value rows; tabs at top. |
| 19 | [Tailscale](https://mobbin.com/screens/df8e39bc-0025-4b45-916b-a620ca633c91) | Machines | Fleet table: machine name + owner, addresses, version/OS, last seen; filters; export; add-device cards below. |
| 20 | [Neon](https://mobbin.com/screens/5ef153ce-65c6-44a3-9471-07d2eccaef23) | Branches | Summary strip (5/10, 3.59/100 CU-hrs, storage, network); table with compute badges and inline resource icons. |
| 21 | [AWS](https://mobbin.com/screens/26a22ac4-fe6b-426a-84da-ea037ed7d1b5) | EC2 instances | Master-detail split: table top + detail pane bottom; status check column; state filter; actions grouped. |
| 22 | [Neon](https://mobbin.com/screens/9b5b1374-c015-495b-abcb-9cce659c741b) | Computes loading | Layout-preserving skeleton rows + header placeholders. |
| 23 | [Render](https://mobbin.com/screens/76bf2ace-29c2-4e7d-8378-7dfbf5c3ef61) | Project overview | Environment grouping (Production/Staging) with counts; service rows with status chips; empty staging state with CTA. |
| 24 | [Databricks](https://mobbin.com/screens/1fd16908-89b8-4221-83e4-e929f52479c3) | Compute apps | Multi-filter row (keyword, owned by me, compute status, creator, last updated) + result count; create button right. |
| 25 | [Apollo](https://mobbin.com/screens/4d8f6c81-5562-4a49-ae10-49f830806ee7) | Integrations | Connected vs Available sections; real app logos; category select + search; row action Disconnect. |
| 26 | [WRITER](https://mobbin.com/screens/d9d0750a-13a8-4b5c-b9b2-139bed17d420) | Connectors | Connector table: Connector/Status/Managed by/Tools enabled/Access/Added on; search + status filter; New connector primary. |
| 27 | [Sentry](https://mobbin.com/screens/783e512c-5ec6-4e67-b218-34d29583e3e5) | Integrations | Real brand logos; category tags on right; status "Not installed" with dot; filter/search; primary Create new integration. |
| 28 | [Obvious](https://mobbin.com/screens/efa1fe81-88a8-4f05-8dd0-ef994c014951) | Connectors | 3-column connector card grid with logo, description, connected count, Connect button; tabs Connectors/Secrets. |
| 29 | [Supabase](https://mobbin.com/screens/0a974bcb-4067-49eb-872f-425ca36f0d85) | Table editor empty | Empty table body with centered message + import CSV button + drop hint; full toolbar retained. |
| 30 | [Zapier](https://mobbin.com/screens/9fb0b917-eff7-437a-9d16-24a27db70f4a) | No results | Centered icon, "No results found", guidance, Refresh data primary; filters/columns remain visible. |
| 31 | [Eventbrite](https://mobbin.com/screens/de3d9013-245f-4b31-bb34-bc2a2700bd0f) | Audit report empty | Filter chips, 4 summary tiles, group-by/columns controls, empty illustration + "Nothing matched your search". |
| 32 | [v0](https://mobbin.com/screens/845ae1bd-e832-40ba-90bf-23d72b31bbf3) | No tables | Split empty states: sidebar empty + detail empty with clear next action. |
| 33 | [Railway](https://mobbin.com/screens/3b76fe18-ec45-402f-b902-ae363a7a4db4) | Command palette | Centered modal, single input, grouped suggestions with icons + chevrons, "Empty Service" footer action. |
| 34 | [Basedash](https://mobbin.com/screens/4d9c42f0-01f4-4fb5-98d6-6de335ec0d15) | Command palette | Grouped sections (Organization / Macdash), inline shortcut hints, footer arrow-key help. |
| 35 | [Better Stack](https://mobbin.com/screens/5a17a91b-e40a-46bc-b93f-57e720abd6dc) | Command palette | Search + recent items + nested groups; Esc chip; compact width. |
| 36 | [n8n](https://mobbin.com/screens/28338d7a-25d5-4fd0-8357-9a770b30ac00) | Command palette | Grouped actions (AI Assistant / Projects / Workflows), icons per row, "Open workflow" footer. |

### 2.2 Real product sites checked

Live pages verified (title/meta/theme-color): **Vercel Geist** (design system), **Linear Method** (`theme-color #08090a`), **Modal**, **Resend** (`theme-color #000000`), **Neon**, **Railway**. Combined with the Mobbin views of Render, Neon, Railway, Tailscale, Better Stack, Modal, Sentry, Supabase, Databricks, OpenAI, Snowflake and others, the patterns below are grounded in shipped products.

### 2.3 Patterns to adopt

1. **Single shell, single nav** — every product above has one chrome; navigation counts are quiet and consistent; the active item is a single clear state.
2. **Type scale minimums** — shipped developer consoles keep body/table text at 12.5–14px; 11px is the floor for metadata; nothing at 9–10px.
3. **Tables as a system** — one table component: sticky header, sortable columns, column show/hide, density control, filter row + result count, row hover/focus, kebab actions, pagination with page size, copyable IDs (Databricks, Snowflake, Gumloop, Tailscale, LangChain).
4. **Status chips + filters** — status is always icon + label + optional count; filters carry counts; active filters are removable chips (Zapier, ClickUp, incident.io).
5. **Run detail = header + stat strip + timeline + tabs + inspector** — right rail is compact key/value, not repeated KPIs (Databricks, StackAI, Hume, Base44, Laravel Cloud).
6. **Async progress is a first-class page** — dedicated progress with counts, rate, ETA, affected items (Jira Bulk Operation, Trigger.dev pattern).
7. **Integrations use real logos** — Apollo, Sentry, Obvious, WRITER all lead with recognizable app marks in 28–36px tiles; monochrome consoles can use white/mono brand marks.
8. **Command palette is instant and grouped** — no animation on keyboard open, grouped results with icons, shortcut hints, empty state (Railway, Basedash, Better Stack, n8n).
9. **Empty states keep the toolbar and teach** — Supabase keeps table chrome and offers import; Render offers action cards; Cadelora's CD-047 already does this well.
10. **Charts have axes, gridlines and direct labels** — avoid color-only series; state segments use status colors + patterns.

### 2.4 Anti-patterns observed (do not copy)

- 3 buttons in every table row (Cadelora CD-168/CD-174) — creates a wall of outlines.
- Repeating the same status chip in every row of a filtered view (Cadelora CD-148).
- White or status hues as categorical chart series (Cadelora CD-059).
- 12 horizontal tabs (Cadelora CD-174).
- "Page 1 of 1" / "Showing 7 of 1,284" with no pagination.
- Placeholder-feeling values in charts without y-axis or scale (CD-057/058/059 sparklines and bars).
- Multiple white primary buttons on one screen.

---

## 3. Top 20 fixes (ranked)

| # | Fix | Where | Why | Reference |
|---|---|---|---|---|
| 1 | **Unify the app shell and nav IA.** Pick Shell B (workspace tile + bordered nav rows) or Shell A, then delete the other. Add Actions and Sandboxes to the single nav on every console screen. Standardize topbar height (46–52px), breadcrumb position, search width, environment chip, notifications, avatar. | Pages 04, 06, 07, 16 (Shell A) vs 05, 08, 12, 17, 18, 19 (Shell B); CD-156 vs CD-148/151/155/157 on same page | Two shells on adjacent pages make the product look stitched together; nav items appear/disappear between pages. | Every shipped console in research (Linear, Vercel, Render, Tailscale) |
| 2 | **Rebuild the type scale; ban text below 11px.** Replace 31 sizes with 8 tokens (see §5). Raise table/body to 12.5–13px, metadata 12px, minimum 11.5px; table headers 11px sentence case. | All 103 frames; worst: CD-063…068 (65.7% <11px), CD-158…167 (53.1%), CD-168…173 (53.3%), CD-155 (7.5px text) | 40.7% of text is sub-11px; 9.5px muted text is unreadable at 1440 and fails good-practice minimums. | Linear/Vercel/Geist consoles; Mobbin Gumloop/Neon/Tailscale |
| 3 | **Standardize the table component.** Max 6 visible columns (secondary fields → row expand or drawer); 52px rows (44 dense); right-align numerics with tabular-nums; sort chevrons; column show/hide + density; row kebab only; pagination everywhere; copy button on every ID. | CD-017/018/037/048/057/063/148/168/174/176 and all table screens | 7–8 columns + 2–3 inline buttons; left-aligned numbers; no sort/pagination; truncated IDs without copy. | Databricks Job runs, Snowflake Compute pools, Tailscale Machines, Gumloop Tasks |
| 4 | **One Settings IA.** Replace the 9/10/11/12-tab strips with a grouped secondary nav (or one tab bar with overflow). Same tab set, order and labels on every Settings screen. | CD-155 (9 tabs), CD-161/173 (11), CD-174/175/176/177 (12); billing tabs CD-156 (4) vs CD-172 (5) | Users cannot build a mental model; 12 tabs at 11px is cramped and unscannable. | Apollo/Sentry settings nav; WRITER connectors |
| 5 | **Fix color hierarchy.** Status hues only for state; charts get a sequential neutral/blue ramp + patterns, never white/amber/green as series; add gridlines, axis labels, tooltips; raise control borders to ≥3:1; slightly lift card surfaces. | CD-059 (white/blue/amber series), CD-057/058 sparklines, CD-052 donut, CD-022/023 banners, all inputs/checkboxes | White series reads as empty track; amber means retry elsewhere; borders ~1.2–1.5:1 fail non-text contrast. | Vercel Geist, Linear dark palette, Databricks charts |
| 6 | **Enforce one primary action per screen + destructive hierarchy.** Secondary = outline; tertiary = text/icon; danger = outline red + menu/danger zone; never red Delete in page header next to Pause/Stop. Row actions: one visible + kebab. | CD-023 (Upgrade + Run a task), CD-011 (Create key + Continue), CD-168 (New sandbox + Resume in row), CD-148/149 (equal decision pair), CD-170 (Delete in header) | Competing primaries flatten hierarchy and increase mis-clicks on destructive actions. | Wise two-tier actions; Databricks Repair run / Delete in menu |
| 7 | **KPI discipline.** Max 3 KPI cards on list pages (2 on detail); consistent 28px value + 12px label + 12px context; remove zero/redundant cards; add subtle 32px icon tile (or remove from portal too). | CD-017…024, CD-037, CD-048, CD-057/059, CD-063, CD-148/151, CD-168, CD-172; portal CD-153 | 4-card template everywhere; zero-value cards; duplicated 37s; wrong-scope KPI on CD-041. | Browserbase/Cofounder stat tiles; portal CD-153 |
| 8 | **Replace glyph/emoji pseudo-icons with one SVG icon system; add brand marks.** Untitled UI v2 24px grid, 2px stroke, 16px UI size, 14px chips, 20px table leading. Add monochrome logos for providers, AI apps, runtimes. | All frames (500+ glyphs); CD-174/176 providers; CD-161/168/170 AI apps; CD-169/173 runtimes; CD-003 SSO providers | Mixed Unicode, emoji (`🔒`), and SVG reads unfinished; missing logos hurt scan speed. | Apollo/Sentry/Obvious integrations; auth CD-001 logos |
| 9 | **Fix count math, pagination and footers.** Make tabs sum to totals; filtered views show filtered counts; remove `Page 1 of 1`; add pagination to CD-017; remove orphan/duplicate footers. | CD-017 (1,288 vs 1,284), CD-018 (3 rows vs 37), CD-037 (Active 8 vs 7+1), CD-057 (3 vs 2 needs attention), CD-059/151 (1 waiting vs 3), CD-063 (Draining unfiltered), CD-104 (counts sum 7 vs 9), CD-148, CD-168, CD-023 | Broken arithmetic erodes trust in an operations console more than any visual flaw. | n8n "no more executions"; Databricks pagination |
| 10 | **Freeze one sample date and derive everything from it.** Use a single "today" (e.g., Wed Dec 16, 2026, 10:42 UTC) across all screens; regenerate relative times, DST dates, reset dates, billing periods. | CD-023 (`Jan 1, 2026`), CD-038–046 (Dec 2025 / Mar 2026), CD-058–068 (Dec 2025 / Jan 2026), CD-172 (Nov 1–30), CD-157 (Dec 2026–Nov 2027) | 2025/2026/2027 coexist in one product; "Today" contradicts dates. | — |
| 11 | **Table toolbar + filters.** Search + 2–3 dropdown filters + saved view dropdown + removable active-filter chips + result count + export; show "Bulk action" only on selection; add bulk bar with count and actions. | CD-017/018, CD-037, CD-048, CD-057, CD-063, CD-148 | Current filter row mixes pills and controls; "Bulk action" visible with zero selection; saved view unclear. | Zapier/ClickUp/LangChain |
| 12 | **Run detail hierarchy.** H1 = task + short run ID with copy; status chip; action group (Replay only when terminal, Cancel only when active); 4 stat tiles max; timeline; log toolbar (search, wrap, download, copy, live pause); right rail only provenance + linked objects. | CD-025/026/027/028/031/032/033/036; CD-159/165 | Replay shown on running run; Cancel still on failed CD-027; "Counts as 1 run until it finishes" on succeeded CD-026; no log toolbar. | Databricks Job run detail, Hume AI, Laravel Cloud, Vercel log viewer |
| 13 | **Charts as a component.** Gridlines rgba(255,255,255,.06), y-axis labels, x ticks, legend with values, direct labels, hover/tooltip spec, "No data" dashed state, accessible table alternative. | CD-052, CD-057, CD-058, CD-059, CD-064, CD-151, CD-175 | Bars/sparklines currently have no scale or labels; colors collide with status. | Databricks histogram, OpenAI usage, Jira overview |
| 14 | **Clean remaining jargon and AI-slop.** See §8 table: Archil/micro VM/egress, grants/claim, lease/heartbeat, worker-min, SSL, Run it now, Workspaces, cap verbs, plus "babysitting", "Nothing shifts without notice", "nothing is lost" repeats. | CD-173/174/176/177, CD-064/066/162, CD-031, CD-051/054/056/156/159/165, CD-155, CD-158, CD-059, CD-156, CD-001, CD-157, CD-062 | Contradicts the UI Copy Guide and undermines the "plain language" positioning. | UI-COPY-GUIDE §0, §2.12 |
| 15 | **Dialog & confirmation polish.** One explanation per state, one primary, typed-confirm for destructive bulk, focus trap, `aria-describedby`, footer Cancel-left/Primary-right. | CD-106 (triple explanation), CD-149 (equal decision), CD-150, CD-170, CD-032/033/045/046/055/056/061/152 | Repetition and equal-weight buttons slow decisions; Delete in header is risky. | Air/HoneyBook share dialogs (106); Slack/Wise dialogs |
| 16 | **Auth/onboarding polish.** Fix hero copy/testimonial/SLA label on CD-001; single CTA state on CD-011 after key reveal; completed-step checkmarks; provider logos on SSO; consistent card width and sticky footer. | CD-001, CD-003, CD-011…016 | These are the first impression; CD-011 currently has Create key + Continue simultaneously and no completed state. | WorkOS onboarding, Stripe/Linear auth |
| 17 | **Portal fixes.** Remove "Your fair share" from CD-153; remove duplicate "Next scheduled run" card; files Download buttons → icon buttons with aria-label; "Updated 12s ago" neutral pill. | CD-153, CD-154 | Internal fair-share concept leaks to customers; duplicate fact; button wall. | 106 portal research (Gumloop/Cofounder/Hume) |
| 18 | **Sandboxes/providers density.** Remove redundant "Your price" column (all identical) or merge; 3 row buttons → 1 + kebab; move pricing footer to billing link; remove duplicate limit cards; Delete to overflow. | CD-168, CD-170, CD-172, CD-174, CD-176 | 7–8 columns + 3 buttons; repeated prices and limits; destructive button in header. | Tailscale/AWS/Render tables |
| 19 | **Accessibility pass.** Control borders ≥3:1; checkboxes/labels 24px targets; focus-visible ring on every interactive; aria-sort/aria-selected/aria-live; reduced-motion; sentence-case table headers; contrast-safe muted text. | All frames; esp. CD-063…068, CD-155, CD-037, CD-174 | Current controls are low contrast and tiny; several WCAG 2.2 AA risks. | Accessibility skill checklist |
| 20 | **State coverage polish.** CD-023 remove orphan footer & disable Run a task; CD-024 SVG lock; CD-019 remove duplicate CTAs and add template cards; CD-020 skeleton mirrors 7 columns; add partial/stale/unknown to CD-108; implement persistent topbar data-status pill from CD-163. | CD-019, CD-020, CD-023, CD-024, CD-108, CD-163 + all topbars | States exist but small details break the illusion; CD-163's global indicator is not present anywhere. | Supabase/Zapier/Eventbrite empty states; Neon skeleton |

---

## 4. Per-page findings and fixes

### 4.1 Page 03 — Auth, SSO, MFA & Onboarding (CD-001…CD-016)

**What works:** split auth layout, real Google/Microsoft/GitHub logos, 32px form titles, password requirement checklist, onboarding 300px step rail + 600px card, one-time key reveal + curl snippet, setup completion screen.

| Screen (node ID at extraction) | Finding | Fix |
|---|---|---|
| CD-001 Sign up (54:22298) | Hero "Run background work without babysitting it." still colloquial; 28px hero is smaller than 32px form title (inverted hierarchy); "99.99% Delivery SLA" and "38ms Median queue latency" lack time window/denominator; fake testimonial quote/name; mock Runs card text is 9–10px. | Make form title and hero both 32/40 (or hero 36); rewrite hero to "Run background jobs without babysitting them" or "Reliable queues, retries, and replays"; label metrics "99.99% delivery SLA (90 days)", "38ms median queue wait (24h)"; remove invented quote or mark as sample; raise mock card to 11–12px. |
| CD-002 Sign in (54:22459) | "12,480" metric with "Welcome back" is fine, but no context for the number; "Queue payments is using 72% of its share" is internal fair-share copy on a login screen. | Replace with product-level proof ("12,480 runs today") or remove; plain sentence about live throughput. |
| CD-003 Enterprise SSO (54:22614) | Protocol block (SAML/OIDC/SCIM/SIEM/HIPAA BAA) competes with the form; no Okta/Entra/Google logos even though named. | Add provider logo rows (Okta, Microsoft Entra ID, Google Workspace) as selectable cards or a compact logo strip; move protocol detail into a secondary panel/accordion. |
| CD-004…CD-008 (54:22727…54:23025) | Good focused cards; recovery codes/passkey need explicit Download/Print/Copy hierarchy; check 32px titles and consistent card width; QR code size/contrast on CD-006. | Add a three-action row (Download, Copy, Print) with one primary; verify QR quiet zone and 160px+ size; keep one primary per screen. |
| CD-009/010 (54:23136, 54:23256) | Workspace preview and invite step are clean; invite step has no visible "Skip for now"; role explanation is long. | Add secondary "Skip for now"; shorten role helper to one sentence; show invited list with pending chips. |
| CD-011…CD-016 onboarding (54:23391…54:23694) | CD-011 shows "Create key" (white primary) and "Continue" (full-width outlined) simultaneously and still shows "Create key" after the key is revealed; no completed checkmarks on steps 1–5; "0 of 5 complete" is 10.5px; step body/code is 10px; card width 600px but top-right "Step 1 of 5 · Skip setup" competes with card eyebrow. | Single state machine: before creation → primary "Create key"; after creation → replace with key reveal + "Continue" primary, hide "Create key"; add checkmarks + progress bar in rail; raise rail meta to 12px and code to 12px; move Skip setup into rail footer. |
| CD-015 webhook (54:23626) | 29 text nodes, 7 icons; signing secret likely needs reveal/copy; check secret masking. | Use one-time secret row with Copy + "You won't see it again"; add "Send test event" secondary. |
| CD-016 complete (54:23694) | Good ending; "Go to Runs" primary; verify summary reflects skipped steps honestly. | If steps skipped, say "3 of 5 steps completed"; add secondary "Open setup guide". |

**Missing states:** password visibility toggle (present), SSO IdP logos, passkey unsupported/error state, expired verification link state.

---

### 4.2 Page 04 — Runs & Run detail (CD-017…CD-036)

**What works:** status tabs with counts, saved views, filters, icon+text status chips, full state coverage (empty/loading/partial/stale/402/forbidden), run detail timeline + tabs + inspector, command palette. **Main gaps:** Shell A only, 37.7% text <11px, 19px title, 18px KPIs, table overload, counts/pagination, duplicated actions, jargon in default views.

| Screen (node ID at extraction) | Finding | Fix |
|---|---|---|
| CD-017 Runs (54:23768) | Tabs sum 23+37+12+4+1,212 = **1,288 vs All 1,284**; only 7 rows shown with "Showing 7 of 1,284 runs" and **no pagination** (CD-104 has pagination behind the modal); "Bulk action" visible with zero selection; checkboxes 14px; DURATION/ATTEMPTS left-aligned; truncated run IDs `run_9f3k…c21a` with **no copy button**; headers ALL CAPS 9px (copy guide says sentence case); KPI "1,284 Runs · last 24h" vs "All 1,284" ambiguous scope; "Needs attention" pill and "Saved: Failed this week" pill look like controls. | Fix counts; add pagination (page size 50 + "Showing 1–50 of 1,284"); show Bulk action only on selection; 16px checkbox with 40px cell; right-align Attempts/Duration with tabular-nums; add copy affordance to run IDs (row hover + detail header); sentence-case 11px headers; clarify KPI window ("1,284 runs · last 24h" → "1,284 runs · last 24h (all time 12,840)" or just "Runs · last 24h"); restyle saved views as dropdown + chips. |
| CD-018 Needs attention (54:23977) | Banner says "37 runs need attention: 25 failed, 12 retrying" but table shows **3 rows** and "Showing 3 of 1,284 runs"; "Retry all" does not name count; Unknown row included without explanation; tabs still show Failed 37 vs banner 25 failed. | Filter table to the 37 (or 25+12) items and show "Showing 1–37 of 37"; button "Retry 25 failed runs"; explain Unknown ("1 result unknown — review before retrying"); align banner counts with tab definitions. |
| CD-019 Runs — Empty (54:24144) | Three duplicate actions: header "Run a task" + "Read the docs", body "Run a task" + "Read the docs" + "Try a sample task"; no templates. | Keep one primary "Run a task" and one secondary "Read the docs"; remove header duplicates in empty state or body duplicates; add 2–3 template cards like CD-047 (Invoice run, Webhook retry, Daily digest) plus copyable curl snippet. |
| CD-020 Loading skeleton (54:24266) | Only 57 text nodes; verify skeleton matches KPI strip + tabs + 7-column table + pagination; "Bulk action" should be disabled; no reduced-motion spec. | Build layout-preserving skeleton (4 KPI blocks, tab row, 7 rows × 7 cols), shimmer 1.2s linear, reduced-motion → static 8% fill; `aria-busy="true"` + "Loading runs…". |
| CD-021 Partial (54:24444) | Banner says "Showing 1,200 of 1,284 runs" but table footer says "Showing 4 of 1,284 runs"; "Retry loading" in header competes with "Run a task". | Show loaded rows with "Showing 4 of 1,200 loaded (1,284 total)"; make "Load remaining" the banner action; keep Run a task secondary while partial. |
| CD-022 Stale (54:24623) | "Resume live" in header and again in banner; freshness repeated in banner and bottom-right footer; status color for stale should be unknown/neutral, not amber if stale ≠ retry. | One banner with "Showing data from 10:42:03 · Resume live"; remove header duplicate; footer keeps only "Auto-refresh paused"; use `--status-unknown` (#A8A0B8) for stale, not amber. |
| CD-023 Error 402 (54:24837) | Duplicate copy: banner + orphan footer at y≈880 ("Monthly limit reached. New runs start when…"); **4 CTAs** (Upgrade plan primary, View usage & billing, header View usage, header Run a task white); "Run a task" is primary while limit reached; date `Jan 1, 2026` conflicts with Dec 2026 elsewhere; "Waiting runs (4)" table header row has 7 columns; banner body wraps to 2 lines at 12px. | Upgrade plan = sole primary; "View usage & billing" secondary; header "Run a task" disabled with tooltip "New runs are paused at the monthly limit"; delete orphan footer; fix date to Jan 1, 2027 (or current+6 days); keep waiting table + "These start automatically…" once. |
| CD-024 Forbidden (54:24968) | Uses emoji `🔒` instead of SVG lock; "Go to Queues" is an odd recovery path; body says "Your role (Viewer) can see schedules and queues" — verify actual role matrix. | Replace with 40px lock icon in neutral tinted tile; primary "Request access", secondary "View roles"; link "Back to Queues". |
| CD-025 Run detail — Running (54:25053) | Header shows truncated `run_9f3k…c21a` with no copy button and no task H1; **Replay** button shown on a running run (should be hidden/disabled until terminal); right rail "Usage limit" + "Provenance" + "Activity"; 6 stat tiles at 9.5px labels; log panel has no search/wrap/download/copy controls; "Live · connected" + "Live output · streaming" duplicate live indicators; "Advanced details →" appears both under Attempts and as a tab. | H1 "send_invoice · run_9f3k…c21a" + copy icon; actions = Cancel run (danger outline) + kebab (Replay disabled with reason "Available when the run finishes"); 4 stat tiles (Started, Duration, Attempts, Worker) with 12px labels; add log toolbar (search, wrap, download, copy, pause live); remove duplicate live pill; remove duplicate Advanced link (keep tab). |
| CD-026 Run detail — Succeeded (54:25225) | Right rail "Usage limit" says **"Counts as 1 run until it finishes."** on a finished run (wrong tense); Activity includes "Live watch ended" noise; "Result" section + log output repeat receipt data; "Spend limit $239.98 of $500" card repeated on every detail screen. | Change to "Counted as 1 run · finished 3.2s"; remove "Live watch ended" row; merge Result into a 4-column key/value strip; move spend limit to tooltip/link or remove from detail rail. |
| CD-027 Run detail — Failed (54:422) | Per copy audit, still offers **Cancel run** on a terminal failed run; raw `fence epoch` in default log lines; error class shown as "UpstreamTimeout" in primary meta. | Hide Cancel on terminal states; actions = Replay run (primary) + kebab (Copy run ID, View logs); default error line "Renderer timed out after 30s", raw class under Error details; remove fence epoch from default logs. |
| CD-028 Logs tab (54:614) | 150 text nodes; no visible log toolbar (search/find, wrap, download, copy, line count), no empty/hung state ("no new output for 60s"). | Add Vercel/Render-style toolbar (search with match count, wrap toggle, download, copy, live pause, line count); add "Waiting for worker output…" and "No new output for 60s — the run may be hung"; 12px/18px mono. |
| CD-029 Payload / CD-030 Artifacts (54:850, 54:1072) | CD-030 frame/tab still called "Artifacts" (copy guide → Files); JSON needs copy/wrap/redaction chip; CD-030 min font 8.5px. | Rename tab Files; add copy + wrap + "Redacted" chip; raise JSON/meta to 12px; show file rows with icon tile, size, source run, download icon button. |
| CD-031 Advanced (54:1275) | Raw `fencing_token`/`control_epoch`/lease/heartbeat visible but this is the Advanced tab (allowed); make values copyable and clearly labeled "For support". | Keep under Advanced; add copy buttons; plain label first ("Attempt token"), technical value second; ensure default views never show these. |
| CD-032 Replay dialog (54:1471) | Good consequence copy; check version choice + "Replay run" primary; no count in title for bulk. | Title "Replay run_9f3k…c21a?"; footer Cancel left / Replay run right; show version policy + "Original run unchanged" line once. |
| CD-033 Cancel run dialog (54:1698) | Good; verify consequence sentence names attempt/worker and timing. | "Cancel run run_9f3k…c21a? The worker stops at its next check-in (usually within 10s). This can't be undone." |
| CD-034 Bulk action panel (54:1899) | 137 text nodes; 19px title; mixed selection states; ensure count on every action. | Floating bottom bar "12 runs selected · Replay 12 · Cancel 12 · Clear"; show scope toggle "Selected 12 / All 1,284 matching filters". |
| CD-035 Bulk action progress (54:2139) | Good async page; title "Replaying 7 runs" 19px; add determinate progress + per-item status + receipt counts. | 24px title; progress bar + "9 replayed · 2 skipped · 1 failed"; link to audit log + skipped items; stop auto-refresh when terminal. |
| CD-036 Run a task drawer (54:2333) | 168 text nodes (densest on page); 9.5px fields; likely long single column with JSON input; no sticky footer. | Split into Task & input / Options (Advanced) accordion; 12.5px fields; sticky footer with "Run task" primary; show validation inline; keyboard Esc hint. |

---

### 4.3 Page 05 — Schedules (CD-037…CD-047)

**What works:** 3-step wizard with right rail "At a glance / What happens next", DST preview table with clear outcomes, schedule detail tabs, strong empty state with templates. **Main gaps:** Shell B (different from Runs), 38.1% <11px, count mismatches, tab-label drift, 2025/2026 dates.

| Screen (node ID at extraction) | Finding | Fix |
|---|---|---|
| CD-037 Schedules list (54:2607) | Cron expression + human text crammed into 9px in NAME cell; TIMEZONE repeats "UTC · UTC · no DST" across 5 rows; tabs **Active 8** but rows = 7 Active + 1 Needs attention + 1 Paused; footer says "8 active · 1 paused · 1 needs attention" (=10 > 9); "Bulk action" always visible; 8 columns + play + kebab; owner initials 20px with 8px letters; footer "Updated 10:42 UTC · Auto-refresh off" collides with bottom row at 900px; no column sort indicators. | Split NAME cell: name 13px semibold + human cadence 12px muted (cron only in detail/Advanced); drop redundant timezone second line or show only `America/New_York` with offset tooltip; fix counts (tab "Needs attention 1" separate from Active 7 or make Active include attention with a dot); footer "9 schedules · 7 active · 1 paused · 1 needs attention"; hide Bulk action until selection; 6 columns (Name, Status, Next run, Last run, Version, Owner) + kebab; play/Run now in kebab or hover; move updated/auto-refresh to table toolbar right; add sort chevrons. |
| CD-038…CD-040 wizard (54:3022, 54:3185, 54:3383) | Strong right rail; "Continue: Frequency & timezone" too long; "Back" tiny; starts Dec 19, 2025 while DST is Mar 8, 2026 and other pages are Dec 2026; 6 frequency pills at 11px; timezone select not searchable; DST table 5 cols at 9px; "Create schedule" footer not sticky. | Button labels "Continue" / "Back" (context in step header); freeze dates to Dec 2026 → Mar 2027; make timezone searchable with UTC offset; raise DST table to 12px; sticky 60px footer with Back left, step summary center, Continue/Create schedule right. |
| CD-041 Schedule detail — Overview (54:3576) | KPI card says **"Active schedules 9"** on a single-schedule page (list-level metric — wrong scope); "Timezone America/New_York (EST, UTC−5)" long meta line; right rail repeats "Usage impact" + "Spend limit" used on every detail screen; "Pause" button lacks icon/confirm affordance. | KPI: "Success rate · last 36 runs 97.2%" / "Next run" / "Active version v4" (3 cards); shorten meta; move spend limit to tooltip; Pause with pause icon + confirmation; keep Next 5 runs list. |
| CD-042 Runs / CD-043 Versions (54:3768, 54:3896) | Tab labels differ from CD-157/CD-158; version diff needs clear active badge + in-flight pinning note; check empty states. | Use one tab set across all schedule screens: Overview · Runs · Upcoming runs · Missed runs · Versions · Settings; active version chip; "Running runs keep v3" note. |
| CD-044 Missed runs (54:4025) | Frame still named "Misfires" (copy guide says missed runs); explanation banner + "Why runs are missed" panel duplicate; 6-column table with long prose cells; "Export CSV ↓" tiny link. | Rename frame; keep one short intro sentence + tooltip; 4 columns (Scheduled for, Reason, Resulting run, What happened) with row expand; "Export CSV" secondary button. |
| CD-045 Run now / CD-046 Pause confirm (54:4245, 54:4454) | Good consequence copy; verify dialog width and primary label ("Run now", "Pause schedule"). | Keep Cancel left / primary right; add scope line "Creates 1 run immediately; schedule unchanged." |
| CD-047 Schedules — Empty (54:4668) | Best empty state in file: primary "Create your first schedule", "Import cron", 3 template cards with cron + description, docs link. | Reuse this exact pattern for Runs, Batches, Queues, Workers, Sandboxes; raise template description to 12px. |

---

### 4.4 Page 06 — Batches (CD-048…CD-056)

**What works:** clear batch list with progress column, 3-step wizard with column mapping + preview + templates, dedicated progress page with donut + throughput + live activity, failed-items view with error-class cards, export modal with format options. **Main gaps:** Shell A, 29.8% <11px, duplicate sections/actions, repeated row buttons, zero-value card, date scope.

| Screen (node ID at extraction) | Finding | Fix |
|---|---|---|
| CD-048 Batches list (54:4793) | Good progress column (count + % + bar) but 7 columns + kebab; "Failed items to review 28" red number; no pagination (6 rows); footer retention note + "Learn about batches" compete; progress bar state segments rely on color (green/red/blue). | 6 columns (Batch, Task, Progress, Status, Started, Duration) + kebab; right-align numbers; add pagination footer; keep retention note in toolbar tooltip; add text counts beside bar segments. |
| CD-049 New batch — task & inputs (54:5007) | Good upload card + column mapping + preview table + templates rail; "Cancel" appears top-right and bottom-left; right rail is very long (How batches work + limits + templates); preview table 9px. | Keep one Cancel (bottom-left) + "Continue" bottom-right sticky; collapse "How batches work" to 3-line summary; raise preview table to 12px with horizontal scroll if needed. |
| CD-050 New batch — queue & concurrency (54:5234) | Likely form + rail; ensure concurrency control has plain explanation and impact estimate. | Add helper "Max runs at once" + "Runs wait in queue once 25 are running"; show cost/latency impact inline. |
| CD-051 New batch — estimate & start (54:5430) | 4 summary values 20px; primary likely "Start batch" — should name count; 9px meta. | Primary "Start 4,820 runs"; show estimate breakdown (worker minutes, $, duration) + spend-limit impact; 12px labels. |
| CD-052 Batch progress (54:5629) | Strong donut + counts + bar chart + live activity + latest runs; issues: "2,988 / 4,820" mixes 18px and 12px; Live pill + "Live · updates every 2s" duplicate; latest runs 8 columns at 9.5px; donut gray queued low contrast; tiny red/blue slivers at 62%; progress bar color-only; chart bars no y-axis/values. | Single "Live · updates every 2s" indicator; latest runs 5 columns (Status, Run, Input, Duration, Worker) + kebab; raise queued segment to #4A4A4A with label; add tooltip/values to chart; donut center "62% processed · 2,988 of 4,820" at 12px. |
| CD-053 Failed items (54:5873) | 4 error-class cards including **"0 Other errors"** (wasted space); every row has an inline "Retry" button; banner + footer repeat "Succeeded runs are not re-run…"; "Showing 8 of 28" + pagination good. | Show 3 non-zero classes (or fold zero into "Other 0"); select rows + bulk "Retry 28 failed" + kebab per row; remove duplicate footer sentence; keep pagination. |
| CD-054 Batch complete (54:6127) | Duplicate outcome: KPI strip (17m 42s / 4,792 / 28 / $18.42) + "Outcome" card repeats 4,792/28/99.4% + "Runs processed 4,820 of 4,820"; duplicate actions (header Retry 28 failed + Export results, and "What you can do now" card); `!` glyph as status icon; cost block (Estimate vs Final, $0.18 under) is excellent. | Keep KPI strip + cost card; delete Outcome card (keep one progress line); delete "What you can do now" card; status chip "Completed with failures" with warning icon; primary "Retry 28 failed", secondary "Export results". |
| CD-055 Cancel batch confirm (54:6343) | Good consequence copy; 154 text nodes — verify typed confirm? Bulk cancel doesn't need typing but button should name count; check dialog width/scroll. | Button "Cancel 1,832 remaining runs"; state what survives ("4,792 succeeded runs are kept"); focus trap + Esc. |
| CD-056 Export modal (54:6627) | Good format cards (CSV/JSONL), include filters, options, email copy, retention note; 29 icons; check modal height/scroll at 900px; "Export CSV" primary names format. | Keep; add size estimate per format; disable Export when no rows selected; ensure option checkboxes 24px targets. |

---

### 4.5 Page 07 — Queues (CD-057…CD-062)

**What works:** queue cards decompose depth (Waiting / Running / Failed 24h / Throughput) + sparkline + oldest/typical wait + Open; conditional status chips (Active/Paused/Rate limited/No workers); strong no-workers state with setup commands. **Main gaps:** Shell A, 41.4% <11px, count mismatch, chart color/series issues, legend card redundancy, dense detail page.

| Screen (node ID at extraction) | Finding | Fix |
|---|---|---|
| CD-057 Queues overview (54:6900) | KPI "6 Queues · 3 active · 3 need attention" vs tabs Active 3 / Paused 1 / Needs attention 2 (paused counted as attention in KPI); bottom "Queue states" legend card repeats chip labels and eats 100px; sparklines have no axis/tooltips; status chips use `❚❚`, `↻`, `!` glyphs; queue ID `q_payments` 10px mono under title; "Fair share settings" secondary. | Fix KPI to "6 queues · 3 active · 1 paused · 2 need attention"; remove bottom legend (put definitions in tooltip); add sparkline hover tooltip + 24h label; SVG icons in chips; 11px mono ID or move to tooltip; keep New queue primary. |
| CD-058 Queue detail — Overview (54:7228) | Dense: 4 KPIs + "Depth over time" chart + "Queue health" list + Recent runs table (7 cols in ~740px) + right rail Fair share snapshot; chart only legend Waiting/Running, y labels 40/20/0, no values; recent runs text 9px. | 3 KPIs (Waiting, Running, Typical wait); chart full width with gridlines/tooltips; Queue health as compact 2-col definition list; Recent runs 5 columns (Status, Run, Task, Duration, Started) or full-width below; keep Fair share snapshot card with "Open →". |
| CD-059 Queue detail — Fair share (54:7473) | **Color semantics break:** "Share over the last hour" stacked bars use white for Acme, light blue for Acme Staging, amber for Partner Sandbox — white reads as empty track and amber means retry elsewhere; no y-axis/gridlines; table SHARE mini bars repeat white/blue/amber; KPI "0 Customers waiting more than 2 turns" is a zero-value card; header says "Workspaces sharing this queue" while copy says customers; "Workspaces" table header; "Why this order?" appears twice (link + panel title) and "How turns are decided" duplicates the explainer; "Fair" green chip on 2 rows. | Replace series palette with sequential neutral/blue ramp (e.g., #FAFAFA@90, #8FB4E8, #5F86B8) or grayscale tints + labels/patterns; add y-axis 0/25/50/75/100%, gridlines, tooltip, value labels; drop zero-value KPI → 3 cards (Customers sharing, Top share, Average round length); use "Customers" consistently; delete duplicate "Why this order?" link or panel; collapse "How turns are decided" into a tooltip/link; show "Behind its share" amber, "On time" neutral/green, and separate weight from status. |
| CD-060 Settings (54:7698) | Check settings form: queue concurrency/rate limit/retry policy/fair share weight; ensure sticky save bar with unsaved count + Discard/Save; 9.5px helper text. | Reuse grouped card form pattern (106 settings); 12px helpers; sticky save bar; inline validation. |
| CD-061 Pause confirm (54:7881) | Good consequence copy; check button "Pause queue" primary/amber? Pause is not destructive; don't use red. | Keep neutral primary "Pause queue"; state "14 running runs will finish; new runs stay queued." |
| CD-062 No workers (54:8159) | Strong state: setup commands for long-lived vs ephemeral + "What still works" list; issues: uses "claims up to 4 runs" (copy guide → takes); "Runs stay queued — nothing is lost." repeated 3 times (banner, table footer, footer card); command cards 11px; "Last worker seen w-11 · 3d ago" internal ID. | Change to "takes up to 4 runs"; say "nothing is lost" once; raise commands to 12px mono with Copy buttons; hide worker ID or put in tooltip; keep View setup guide. |

---

### 4.6 Page 08 — Workers (CD-063…CD-068)

**What works:** fleet table with TYPE pills, SLOTS used/total + mini bar, LAST SEEN, status chips; dedicated stale/lost state with clear reassignment explanation; Add worker popover with two worker types; grants matrix + audit list. **Main gaps:** Shell B, **65.7% <11px (worst page)**, 19px title, duplicated KPI, missing Draining filter, jargon (grants/claim/lease), tiny checkboxes.

| Screen (node ID at extraction) | Finding | Fix |
|---|---|---|
| CD-063 Workers list (54:8359) | 8 columns + kebab at 9.5px; TYPE pills "general/batch/ephemeral" (good) but status "Draining" (worker-11) has no tab/filter (tabs All 14 / Healthy 12 / Stale 1 / Lost 1) and is counted in Healthy; KPI "Slots in use 37/48" and "Runs in progress 37" repeat the same 37; "Showing 8 of 14 workers" + Previous/Next without page size/number; worker address mono? no copy; "Agent / OS" combined column; no worker/OS icon; "Worker logs" button lacks icon; title 19px. | Add "Draining 1" tab or move Draining to a status chip inside Healthy with filter; replace duplicate KPI with "Oldest check-in" or "Version skew (2 versions)"; 6 columns (Worker, Type, Queues, Slots, Last seen, Status) + kebab, move address/agent/OS to row expand/drawer; add copy on address; pagination "Showing 1–8 of 14 · 10 per page"; raise all to 12px; add server icon tile. |
| CD-064 Worker detail — Health (54:8628) | Header shows internal `w_7f3a92c1` in primary meta; "Drain / Restart" both outlined (Restart is disruptive, needs confirm/menu); tabs Health/Runs/Grants/Logs/Details (5); "Capacity — last 60 minutes" stats line at 9px; "Recent check-ins" table 5 cols at 9px; "grants" jargon; "Runs renewed" jargon; "Queue poll" jargon. | Move `w_7f3a92c1` to Advanced/copy row; Restart into kebab with confirm; 4 tabs (Health, Runs, Permissions, Logs) + Details in overflow; chart with axes/gridlines and "No data" state; rename "Runs renewed" → "Runs checked in", "Queue poll" → "Queues checked", "grants" → "permissions"; 12px table. |
| CD-065 Worker detail — Runs (54:8852) | Reuses Runs table; ensure same columns/actions as CD-017; check empty state. | Apply unified table component; empty "No runs on this worker in the last 24h"; link to filtered Runs. |
| CD-066 Worker detail — Grants (54:9011) | Permission matrix 4 checkbox columns (CLAIM / RUN / CHECK IN / DRAIN) with tiny checkboxes (<24px); internal verbs "claim"/"grant"; "Enrollment token prod-workers-81" shown in clear (should be masked/copy); "How grants work" link; "Discard / Save changes" bottom (good). | Rename matrix columns to plain outcomes: "Take runs", "Run tasks", "Check in", "Drain"; 24px checkbox targets with row label; rename page section "Permissions" and link "How permissions work"; mask token `prod-…-81` + Copy; keep sticky save bar. |
| CD-067 Add worker menu (54:9240) | Good popover: Long-lived worker vs Ephemeral executor with descriptions + Compare/Docs links + Esc hint; background table remains visible (good). | Keep; add command snippets or "Next" panel; ensure focus trap and 32px rows; add icons (server / zap). |
| CD-068 Stale/lost states (54:9520) | Strong dedicated state (banner + 4 KPI cards + Stale table + Lost table); duplicate table headers; row actions "Drain worker" / "Remove" are destructive without menu/confirm; 9px text; "lease" wording appears in copy; two tables repeat 6 columns. | Merge into one table grouped by state (section rows) or keep 2 sections with one shared header style; move Remove into kebab + confirm ("Remove worker-09 from list? It will not reconnect unless re-enrolled."); raise to 12px; replace remaining "lease" wording with "runs held"; keep "Runs at risk 2 · expire within 1 minute" red. |

---

### 4.7 Page 12 — Global (CD-104…CD-108)

**What works:** command palette anatomy (tabs, quick actions, runs, saved queries, go-to, key hints), notifications list with actions, conflict side-by-side, keyboard HUD, empty-state set. **Main gaps:** Shell B, 46.9% <11px, count mismatches, palette details, missing persistent data-status indicator.

| Screen (node ID at extraction) | Finding | Fix |
|---|---|---|
| CD-104 Command palette (54:20586) | Tabs All / Runs 3 / Queues 2 / Workers 1 / Schedules 1 = **7, not 9**; query "replay run_9f3k" shows both "Replay" and "Cancel" quick actions (Cancel shouldn't rank); run results have no column headers/alignment; no matched-substring highlight; no resource icons; footer shows unrelated counts "1,284 runs · 9 schedules · 6 queues"; palette 760×580 at y=80; tabs text 11px. | Fix tab counts; rank verb intent (Replay first, Cancel under "More actions"); add leading icons per result type; highlight query matches; align status chips to fixed x; footer shows "↑↓ navigate · ↵ open · esc close" only; add "No results for …" empty state with docs link; 12px rows. |
| CD-105 Notifications (54:20980) | 159 text nodes; panel over Runs (background not dimmed enough?); tabs All / Unread 3 / Runs 2 / Workspace 4; 6 notifications; unread hierarchy not obvious; actions "View run · Replay" inline; "Mark all as read". | Add unread dot + bold title; group by Today / Yesterday; 12.5px body; primary action per row as button/link, secondary in kebab; panel width 380–420px, right-anchored under bell; dim background slightly; Esc closes; "View all notifications" footer. |
| CD-106 Conflict (54:21351) | Triple explanation: title "This run was already replayed" + "The run changed on the server." + footer "This run changed while you were viewing it. Reload to see the latest version."; side-by-side YOU SAW / NOW is excellent; 3 actions (Copy run ID, Close, View queued run); uppercase 9px labels. | Keep title + side-by-side; delete duplicate body sentence and footer; primary "View queued run", secondary "Copy run ID", close X; 11px labels "You saw" / "Now" sentence case; highlight changed fields. |
| CD-107 Keyboard HUD (54:21684) | 207 text nodes; dense; check grouping (Global / Navigation / Runs / Tables), keycap consistency (⌘ vs Ctrl), search/filter; no "press ? to close" hint. | 2-column grouped list, max 20 rows, keycaps as styled `<kbd>` 24px high, platform switch (⌘/Ctrl), search field, Esc/? close hint, footer "Open full shortcuts". |
| CD-108 Empty states set (54:22106) | Good 6 variants; missing partial/stale/unknown/conflict/402/forbidden; copy "Nothing has run yet" vs guide "No runs yet"; "Your data is safe" trust line; "Select runs to take action" card good. | Align titles to guide ("No runs yet", "No runs match these filters", "No workers connected"); add partial/stale/unknown/conflict/402/forbidden variants; add 32px icon tile + one primary; keep docs link secondary. |
| CD-163 Data status states (47:6868) | Defines fresh/stale/partial/degraded/unknown, but **no persistent global indicator exists in any topbar** across the 103 frames; only ad-hoc banners (CD-021/022). | Add compact topbar pill next to environment chip: dot + "Live" / "Stale 45s" / "Partial" / "Degraded" / "Unknown"; click opens popover with last updated + Refresh; reuse same tokens/banner component on CD-021/022. |

---

### 4.8 Page 16 — Integrated App A (CD-148…CD-157)

**What works:** Actions timeline/evidence/decision model; portal home/run detail (best visual quality); preview-as-customer; schedule upcoming calendar; fair-share simulator concept. **Main gaps:** Shell A while page 17 is Shell B; 19px title/18px KPI; 38.7% <11px; actions table button wall; fair-share count/color issues; CD-155 has 7.5px text; CD-156 uses old shell.

| Screen (node ID at extraction) | Finding | Fix |
|---|---|---|
| CD-148 Actions — Needs a check (45:3925) | Banner + 4 KPIs + tabs + filters + 8-column table + **two outlined buttons per row** ("Confirm it happened" / "It didn't happen"); every row repeats "Needs a check" chip (redundant on a filtered view); both buttons equal weight; tabs "All actions" and "Resolved" have no counts; footer "7 actions need a check. Showing 1–7 of 7." + "Page 1 of 1"; "Export CSV" is only header action (primary-looking outline). | Remove STATUS column on filtered view (or replace with Waiting age/severity); row click opens detail; keep one visible action per row ("Review") + kebab, or make "Confirm it happened" primary text button and "It didn't happen" ghost; add counts to all tabs; footer "Showing 1–7 of 7" only; remove Page 1 of 1; header actions: Export CSV secondary + nothing else; 6 columns (Action, Run, Customer, Task, Impact, Waiting). |
| CD-149 Action detail — What happened (45:4196) | Strong timeline (10:12:04 Started … 10:14:30 Paused for review), Evidence card, right rail Linked run + What you're deciding; header two equal buttons "It didn't happen" / "Confirm it happened"; action ID shown with copy at bottom (good) but not in header; "Waiting for a decision for 2h 14m" good. | Put action ID + copy in header under title; primary "Confirm it happened" (opens confirm dialog), secondary "It didn't happen" (ghost); keep "Nothing is sent again until you choose what happened." once; raise timeline body to 12.5px; right rail sticky. |
| CD-150 Confirm action dialog (47:14092) | Shared confirm dialog; verify passkey step-up, server-rendered summary, receipt + audit link, focus trap, typed confirm only when required. | Keep 480–560px width; summary rows 12.5px; primary names action ("Confirm refund of $420.00"); receipt view after success with audit link. |
| CD-151 Fair share (47:14258) | KPI "Customers sharing 4 · 3 active · 1 waiting" vs table waiting values Beta 14 / Gamma 9 / Delta 4 (= 3 waiting); "Largest share 34%" vs Gamma 32%; "Longest wait 12m Beta" vs table Beta typical wait 4m 10s; WEIGHT values Normal/Low/High/Guaranteed as plain text; STATUS "Guaranteed" conflates weight with status; "Beta is waiting" callout repeats table + Next turns; "Why this order?" link + panel title duplicate; 4 series chart colors; "Fair-share report October 2026". | Fix counts ("4 customers · 3 with waiting runs"); align KPI definitions (Largest share = configured weight share, not actual); render weight as chip/weight bar (1×/2×/3×/Guaranteed) and status only as On time / Behind its share / Guaranteed slot; remove duplicate "Why this order?"; collapse callout to one line under table; chart sequential palette + axis; date "last 30 days". |
| CD-152 Simulator (47:14552) | 186 text nodes; repeats dense background; drawer must clearly state nothing saved + reset/apply; check projected vs current diff and reason field. | Keep drawer 480px; 3 inputs (weights) + projected table (share, wait, turns) + diff column; footer "Discard / Apply weights" (primary names change); hide background detail under scrim blur; 12.5px. |
| CD-153 Customer portal — Home (47:14924) | Best visual quality: 28px title, 4 stat cards with 36px tinted icon tiles, 30px values, Recent runs 58px rows, calm header; issues: **"Your fair share" card exposes internal fair-share mechanics** (copy audit 105); duplicate "Next scheduled run" tile in KPI row and bottom-right card; files list has 4 outlined "Download" buttons (noise); "Updated 12s ago" green pill uses success color for freshness. | Remove "Your fair share" card (replace with "Next scheduled run" detail or support card); remove duplicate bottom-right Next scheduled run card; replace Download buttons with 32px icon buttons + aria-label; make freshness pill neutral (dot + text) or blue for live, green only for success; keep Recent runs + callout. |
| CD-154 Customer portal — Run detail (46:9756) | Good timeline, Result strip, Files, Logs (Redacted chip), Details rail, help card; "Provider ref msg_8821ac" internal-ish; "Share" + "Contact support" both outlined; 42s vs 3.2s sample mismatch with CD-026 for same run? (different run id `run_8d21` vs CD-026 `run_8d21…77be` duration 42s vs 3.2s — inconsistent sample data). | Rename "Provider ref" → "Provider reference" or hide; make Share primary or secondary with icon; align run duration with console sample (3.2s or update both); add copy on run ID. |
| CD-155 Settings — Customer portal (47:15114) | **Min font 7.5px in file**; 9-tab settings strip differs from other settings pages; "SSL active · managed by Cadelora" jargon; visibility matrix HIDDEN/REDACTED/VISIBLE (copy guide says "Fields customers can see"); "Preview as customer" card + "Open full preview" duplicate; share links table with Copy/Revoke buttons repeated; 118 text nodes. | Raise all text to ≥11.5px (12px body); move to unified settings nav; "HTTPS enabled"; matrix columns "Hidden / Redacted / Visible" with sentence-case 11px headers + radio columns; remove duplicate preview CTA (keep one "Preview as customer" button + inline mini preview); share links as rows with one Copy + kebab (Revoke in menu); sticky save bar. |
| CD-156 Billing — Spend limits (47:9686) | Uses **Shell A** while CD-148/151/155/157 on same page use Shell A but different content? (Shell A confirmed; nav includes Actions/Sandboxes). Billing tabs "Usage / Invoices / Spend limits / Payment" (4) vs CD-172 (5 with Sandbox usage); forecast card "Over the limit" + "1 limit reached" callout + 6-col limits table; cap verbs inconsistent (Hold new runs / Stop new runs / Run one at a time / Pause task); "Create limit" should be "Create spend limit"; "How limits work" explainer repeats definitions; 9.5px table. | Unify billing tabs across CD-156/172: Usage · Invoices · Spend limits · Sandbox usage · Payment; unify cap actions to Pause new runs / Block new runs / Limit to 1 at a time / Pause task (with tooltips); keep forecast + callout but drop duplicate explainer; "Create spend limit"; 12px table with 5 columns (Applies to, Limit, Used, At limit, Alerts) + owner in expand. |
| CD-157 Upcoming runs (47:12707) | AI-slop "Nothing shifts without notice."; 12-month calendar grid with every cell repeating "02:30" (low information density); 8.5px text; right rail repeats "Next clock change" + "What happens on Mar 14" explanation; tab labels differ from CD-041; "Showing 10 of 12"; "New York (ET) ▾". | Replace calendar with compact 12-month strip highlighting only exception months (Mar 14 clock change, Nov 7 repeated) + full month grid with day cells; remove "Nothing shifts without notice."; one timezone comparison panel + one explanation sentence; unify tabs; 12px table; "Showing 10 of 12 · Load remaining". |

---

### 4.9 Page 17 — Integrated App B (CD-158…CD-167)

**What works:** missed-run explanation per row, replay preview, batch replay failed clusters, reset-worker blast radius, data-status state definitions, compliance evidence, Ask Cadelora drawer/assistant. **Main gaps:** Shell B (different from page 16), 53.1% <11px, 20px titles (vs 19), settings tabs drift, missing provider/AI logos.

| Screen (node ID at extraction) | Finding | Fix |
|---|---|---|
| CD-158 Missed runs (47:5397) | "Run it now" vs "Run now" (CD-041/157) inconsistent; right rail "Next 3 runs · New York · Sun, Nov 29 · 02:30 UTC" labels New York but shows UTC times; table has long prose cells (WHAT HAPPENED / WHAT TO DO) making tall rows; repeats "Missed runs don't use worker time." twice; dates have no year; tab labels differ (Overview / Missed runs / Run history / Versions / Settings). | Standardize "Run now"; show local time + UTC clearly in Next 3 runs (or label "UTC"); 4 columns (Scheduled for, Why it didn't start, Resulting run, Action) with row expand for prose; say "Missed runs don't use worker time" once; unify tabs with CD-041/157. |
| CD-159 Replay preview (47:5608) | 138 text nodes, 40 icons; check version choice, effect safety, cost estimate, primary "Replay run"; ensure preview vs confirm distinction. | Single primary "Replay run" (or "Replay 12 runs"), secondary "Cancel"; show diff/preview clearly; no fake progress; 12.5px. |
| CD-160 Batch — Replay failed only (47:5922) | 133 text nodes; 4 KPI cards (1,000 / 988 / 5 / 7) + clusters; verify counts sum (988+5+7=1,000 good); check selection of clusters and primary "Replay 5 failed". | Keep; 6-col max; cluster rows with expand; primary names count. |
| CD-161 Settings — AI access (47:6197) | Settings tabs 10 (differs from CD-155/174); connected app rows lack Claude/ChatGPT/Cursor real logos; permissions need plain outcome text; "View audit log" + "Add connection". | Unified settings nav; 28px brand mark tiles; permissions as 2-line plain outcomes ("Can view runs and replay them. Can't change billing."); keep Add connection primary. |
| CD-162 Workers — Reset worker access (47:6601) | 16 workers / 14 / 2 / 42 blast-radius cards; typed confirm; good; check destructive button hierarchy and wording ("Reset worker access" vs epoch/fence jargon). | Keep 4-card blast radius; red outline confirm only at final step; plain copy "Workers must re-enroll before taking new work."; remove any epoch/lease from primary. |
| CD-163 Data status states (47:6868) | See §4.7: definitions exist but no persistent implementation. | Add topbar pill component + reuse banners. |
| CD-164 Settings — Compliance evidence (47:7079) | 112 text nodes; verify table density, export, evidence pack rows; 9px text. | 12px body; grouped evidence cards + table; export secondary; plan note as link. |
| CD-165 Run detail — Ask Cadelora (47:7348) | Drawer seeded with run context, streaming answer, timeline/evidence chips, suggested actions; 130 text nodes; 9px text; ensure focus trap, aria-live, stop/regenerate, copy. | 480px drawer; 12.5px answer; streaming caret + aria-live polite; evidence chips link to sections; suggested actions as buttons; Esc closes; preserve scroll. |
| CD-166 Ask Cadelora — Assistant (47:7634) | Session list + tool activity + plain answers; 90 text nodes; check empty state, model/provider attribution, delete session. | Empty state with 3 example prompts; visible tool activity collapsed; model label with provider icon; session list grouped Today/Previous; 12.5px. |
| CD-167 Settings — AI assistant (47:7860) | Settings tabs 11; provider/model picker should use brand icons; "Delete" session action needs danger treatment; retention controls. | Unified settings nav; provider/model select with logos; danger zone for delete sessions; 12px helpers. |

---

### 4.10 Page 18 — Sandboxes & AI compute (CD-168…CD-173)

**What works:** live cost estimate before creation, cost cap presets, command output well, files, timeline, billing breakdown, policy option cards, recent AI requests. **Main gaps:** Shell B, 53.3% <11px, 3 row buttons + row primary, pricing footer, duplicate limit cards, Archil/microVM jargon, tab drift.

| Screen (node ID at extraction) | Finding | Fix |
|---|---|---|
| CD-168 Sandboxes — Active (61:1124; earlier 48:33541) | 7 columns + **3 buttons per row** (Open / Pause / Stop) and a white primary **Resume** inside the paused row competing with page primary "New sandbox"; "Started by" plain text (Claude Desktop / Codex / Gemini) with no brand icons; footer 3-line pricing paragraph ("Sandboxes are on for every workspace. Pro includes 2 hours…"); KPI "Longest time left 23h 48m" is an odd metric; cost math across KPI and rows should be verified; status chips use glyphs. | Columns: Sandbox (name + one-line purpose), Type, Status, Started by (icon + name), Time left, Cost → 6 + kebab; row actions: one contextual action (Pause/Resume) + kebab (Open, Stop, Copy ID); make Resume outlined/tonal, not solid white; add Claude/OpenAI/Gemini/Cursor brand icons; move pricing to "View sandbox billing →" + tooltip; replace "Longest time left" with "Spend today vs budget" or "Active sandboxes"; fix KPI/row sum; SVG chip icons. |
| CD-169 Create sandbox (61:1424) | Strong flow: purpose field, 2 mode cards, runtime tiles, 3 setting cards, live cost panel, cost cap presets, "On by default" checklist; runtime tiles lack Node/Python/Go/Ubuntu logos; "Advanced options" collapsed at bottom; 9px helper text; "Start sandbox" header primary — sticky footer missing. | Add runtime logos (Node/Python/Go/Ubuntu) in tiles; raise helpers to 12px; sticky footer "Cancel / Start sandbox" + estimated cost recap; move "On by default" checklist into tooltip or compact 2-col list; keep cost panel 360px sticky. |
| CD-170 Sandbox detail (61:1648) | Red **Delete** button in page header next to Pause/Stop; "Created by Claude Desktop" uses "CD" initials avatar instead of brand icon; duplicate timing ("Stops on its own in 2m 20s" + "Stops in 2m 20s"); duplicate output status ("Exit code 0 · command finished cleanly" + "Done in 1m 12s · waiting for the next command"); timeline text 10px; cost progress track low contrast. | Move Delete into kebab/danger zone with typed confirm; use Claude brand mark; state timing once in Details; keep one output status line; raise timeline to 12px; progress track #2A2A2A + visible fill. |
| CD-171 AI action — Run in sandbox (61:1877) | Action card + review/confirm; verify server-rendered cost estimate, allowance/budget remaining, auto-pause/stop, allowed sites, "Suggested by Ask Cadelora" provenance, step-up. | Keep; use same confirm dialog pattern (CD-150); provider/model icons; 12.5px. |
| CD-172 Billing — Sandbox usage (61:2086) | 5 billing tabs (vs 4 on CD-156); KPI "Sandbox limit $40.00 88% used" repeated in right rail "Sandbox limit $35.04 of $40.00"; "By customer" table includes workspace row "Acme Production | Workspace"; "Egress $0.15 per GB" jargon; Prices card duplicates KPI/meter rates; 4 KPI + breakdown + table + 3 rail cards = dense. | Unify billing tabs with CD-156; remove duplicate limit card (keep right-rail meter + KPI cost this month); label table "By customer and workspace" or split workspace row; rename Egress → "Data transfer"; replace Prices card with "View pricing" link; 12px table; "Resets Dec 1" consistent with sample date. |
| CD-173 Settings — Sandbox policy (61:2310) | Settings tabs 11 (differs); **ADVANCED copy exposes "micro VMs with storage from Archil"** (violates copy guide); "Who can create sandboxes" 3 option cards good; allowed runtime chips lack logos; "What this means" panel repeats; 9px text. | Unified settings nav; move "micro VMs / Archil" out of visible UI (docs/Advanced only) → "Sandboxes run in isolated environments."; add runtime logos; remove "What this means" duplicate or collapse to one line; 12px. |

---

### 4.11 Page 19 — Storage & compute providers (CD-174…CD-177)

**What works:** default provider hero card, connected providers table with status/region/usage, routing rules top-to-bottom with provider icon tiles, migration progress, preview-a-file, sandbox provider toggles + recent health strip, create-sandbox provider picker. **Main gaps:** Shell B, 44.4% <11px, 12 settings tabs, generic provider icons (no brand marks), repeated row buttons, redundant price column, jargon.

| Screen (node ID at extraction) | Finding | Fix |
|---|---|---|
| CD-174 Storage providers (61:3662; earlier 48:13071) | **12 settings tabs in one row** at 11px (General … Data & privacy), cramped with no overflow; default card "Archil" + Healthy + Default chips good; table 6 columns + **3 buttons per row** (15 buttons); provider icons are generic line glyphs (no S3/R2/GCS/MinIO/Archil brand marks); "Storage is $0.50 per GiB-month · egress $0.15 per GB" in table footer; trust line "Cadelora never shows keys…" repeats the card body; 9px table text. | Unified settings nav (grouped vertical or overflow tab bar); 6 columns (Provider, Status, Region, Used, Files, Actions) with one primary row action + kebab (Set as default, Test connection, Configure); add 28px provider mark tiles (white/mono logos or lettermarks); remove pricing/egress from table footer (link to billing); shorten trust card to one sentence; 12px table. |
| CD-175 Storage routing rules (61:3965; earlier 48:13374) | Strong screen; rule number column unlabeled; provider cell is two lines (name + region) without a region header; migration card shows both Pause and Resume buttons; 9px helper/table text; "First match wins · 4 rules" good. | Label "#" column or merge number into row; split "Provider / Region" into two columns or show region as muted second line with header "Provider · region"; show Pause OR Resume based on state (toggle); 12px text; keep preview + how-it-works cards. |
| CD-176 Sandbox providers (61:4225; earlier 48:14905) | 7–8 columns (Provider, Capabilities, Your price, Status, Region, Enabled, Actions); **"YOUR PRICE" all $0.24/hr** (redundant column); generic icons instead of Modal/Fly.io/E2B/Archil marks; repeated "Configure / Set as default" per row; toggles are 32×18 (small); "Recent provider health" 4-up strip is excellent; 9px text. | Drop "Your price" column (state "Same price on every provider" once in subtitle/tooltip); add real brand marks; row actions: "Configure" + kebab (Set as default); keep ENABLED toggle (increase to 36×20 + 24px hit area); 6 columns (Provider, Capabilities, Status, Region, Enabled, Actions); 12px. |
| CD-177 Create sandbox — Provider & runtime (48:15218 at start) | Cost "$0.19" 30px good; provider picker must show allowed/healthy/capability match/region/cost; defaults to Automatic; "Advanced" disclosure; check real provider logos and disabled-provider explanation. | Provider cards with brand marks + capability chips + health + price; disabled state with reason ("Not allowed by workspace policy"); keep Automatic default and fallback note; sticky footer with "Create sandbox". |

---

## 5. Typography, spacing & density recommendations

### 5.1 Proposed type scale (replace 31 sizes with 8)

| Token | Size / line-height | Weight | Use |
|---|---|---|---|
| `display` | 32 / 40 | 600, -0.02em | Auth/onboarding hero, portal page title (28/36 portal) |
| `title` | 24 / 32 | 600, -0.02em | Console page title (currently 19/20) |
| `section` | 15 / 22 | 600 | Card titles, drawer/modal titles (currently 16–19 mixed) |
| `body` | 13 / 20 | 400 | Prose, form fields, table cells (dense table 12.5/18) |
| `meta` | 12 / 16 | 400 | Helper text, timestamps, captions, chip text (min 11.5) |
| `label` | 11 / 16 | 500, +0.02em | Table headers, eyebrows (sentence case per copy guide; no 9px ALL CAPS) |
| `mono` | 12 / 18 | 400 (JetBrains Mono) | IDs, code, logs, payloads |
| `kpi` | 28 / 32 | 600, tabular-nums | Console KPI values (portal 36/40) |

**Hard rules:** no text below 11px anywhere (including badges/eyebrows/table headers); no half-pixel sizes; table cells 12.5px minimum; log/code 12px/18px; buttons 13px; chip text 11px; line-height ≥1.4 for body.

### 5.2 Density & spacing

- **Page shell:** topbar 48px, content max-width 1200px inside 212px rail (or 1228 content at 1440), 32px page padding, 24px between major sections, 16px card padding (20px on portal/detail cards), 12px table cell horizontal padding.
- **Page title block:** 24px title + 13px subtitle + 24px gap; actions right-aligned on same baseline; breadcrumb 12px muted above.
- **KPI strip:** 3 cards max (list) / 2–3 (detail); card height 104–112px; label 12px, value 28px, context 12px; 16px gap; one optional 32px icon tile top-right.
- **Table:** header 38px sticky; rows 52px (44 dense); checkbox cell 40px; kebab cell 40px; max 6 columns; pagination footer 48px; filter toolbar 48px with 8px gaps.
- **Cards:** radius 12px, 1px border, 16px padding; controls radius 8px; chips radius 999px; eliminate 6/7/9/10 one-offs.
- **Dialogs/drawers:** dialog 480–560px, drawer 480px, radius 14px, 24px padding, sticky footer 64px.

### 5.3 Uniformity rules to encode in components

1. **One shell component** with a single nav list (Runs, Actions, Schedules, Batches, Queues, Workers, Sandboxes; Workspace: Usage & billing, Settings; footer Status, Docs, Theme). Counts only when >0; active item = 1px white left bar + #141414 fill.
2. **One Settings navigation** with grouped sections: General · Members & roles · Access (API keys, Webhooks, SSO) · AI (AI connections, AI assistant, Approval policies) · Infrastructure (Storage providers, Sandbox providers) · Security & data (Audit log, Data & privacy, Compliance, Customer portal). Same order everywhere.
3. **One billing tab set:** Usage · Invoices · Spend limits · Sandbox usage · Payment.
4. **One schedule detail tab set:** Overview · Runs · Upcoming runs · Missed runs · Versions · Settings.
5. **One table component** (anatomy in §3 #3) and one filter toolbar.
6. **One button hierarchy:** primary (solid white), secondary (1px outline), tertiary (text/icon), danger (red outline, only in context/menu or final confirm). Max one primary per screen; max one visible row action + kebab.
7. **One status chip** (icon + label + optional count, 11px, 12% fill, 34% border, 26px height); no status column in a view filtered to that status.
8. **One KPI card** (label / value / context / optional icon tile) at one size per breakpoint.
9. **One chart component** (axes, gridlines, legend with values, tooltip, no-data state, accessible table).
10. **One mock-data contract:** one "now" timestamp, consistent IDs, counts that add up, same run duration across console and portal, years only 2026/2027 where future.

---

## 6. Color hierarchy & contrast recommendations

### 6.1 Keep

- Obsidian: `#000` page, `#0A0A0A` card, `#050505` sunken, `#FAFAFA` ink, `#A6A6A6` secondary, `#7A7A7A` muted, status tokens as defined. Paper: derived warm paper. Status chips: 11–13% tint fill, 30–34% border, status text + icon.
- Focus ring `#8AB4F8` only for focus (never links/brand). No gradients/glows.

### 6.2 Change

| Issue | Current | Recommendation |
|---|---|---|
| Card/table boundary separation | `#0A0A0A` on `#000` with `rgba(255,255,255,.09)` hairline (~1.2:1) | Lift card to `#0D0D0D` and card/table border to `rgba(255,255,255,.12)`; add `inset 0 1px 0 rgba(255,255,255,.04)` top highlight; keep internal dividers at `.08`. |
| Control boundaries | Inputs `rgba(255,255,255,.17)` (~1.5:1) | Interactive borders ≥3:1 vs adjacent: use `#5E5E5E` (or `rgba(255,255,255,.38)`) for input/checkbox/toggle outlines; hover `#7A7A7A`; disabled `#2A2A2A`. Keep table row dividers subtle. |
| Muted text at small sizes | `#7A7A7A` at 9.5–10.5px (4.9:1 borderline) | Use `#8A8A8A` for meta ≤12px, `#7A7A7A` only for ≥12px secondary captions; never put essential labels at 9.5px. |
| Chart series | White/blue/amber as categorical series (CD-059), green/red/blue donut (CD-052) | Categorical series: single-hue blue ramp `#DCE8FA → #B7CFF3 → #8FB4E8 → #5F86B8` or neutral grayscale `#FAFAFA@90 / 65 / 40 / 22%`; never white as a series; never reuse status hues (amber/green/red) for categories. State segments: status colors + patterns (hatch unknown/partial, dotted no-data). |
| Progress tracks | Dark gray that vanishes (CD-170 cost bar, CD-052 queued) | Track `#242424` with 1px inner border; fill status/neutral white; add numeric value + % text beside bar. |
| Charts chrome | None (CD-057/058/059/064) | 1px horizontal gridlines `rgba(255,255,255,.06)`, y-axis labels 11px `#7A7A7A`, x ticks 11px, legend with values, hover crosshair + tooltip, "No data for this period" dashed baseline. |
| Destructive color | Red outline on Cancel run/Cancel batch/Delete; red "Delete" in header (CD-170) | Keep red outline only for destructive confirmations/danger zone; neutral for Pause/Stop; Delete in kebab/danger zone; never solid red fill except final confirm button. |
| Semantic colors for non-status | Green "Updated 12s ago" pill (CD-153), red number for "Failed items to review" (CD-048), amber "Needs attention" used for generic warnings | Freshness pill neutral/blue; counts use ink + status dot/icon; amber only for warning states, with icon. |
| Links | Monochrome text + arrow; no clear link affordance | Consistent link style: `#FAFAFA` medium with underline `rgba(255,255,255,.35)` offset 3px on hover; external arrow icon 12px; focus ring only blue. |
| Selection/hover | Not specified | Row hover `#111111`; selected `#15191F` + 2px left `#8FB4E8` bar; checkbox checked white fill + black check; focus ring 2px `#8AB4F8` offset 2px. |

### 6.3 Button & chip hierarchy spec

| Level | Fill | Border | Text | Use |
|---|---|---|---|---|
| Primary | `#FAFAFA` | none | `#0A0A0A` 600 | One per view: Run a task, New schedule, Create schedule, Upgrade plan (402), Add worker |
| Secondary | transparent | 1px `#3A3A3A` | `#FAFAFA` 500 | Secondary page actions, Cancel in dialogs |
| Tertiary/ghost | transparent | none | `#A6A6A6` → `#FAFAFA` hover | Table row actions, links, "Open →" |
| Danger | transparent | 1px `#F87171` 40% | `#F87171` | Destructive actions in context / confirm |
| Danger solid | `#F87171` | none | `#0A0A0A` | Only final destructive confirm (typed confirm) |

Status chip: 26px height, 11px/500, icon 14px, 12% tint fill, 34% border, full status color text; counts use tabular-nums; no ALL CAPS.

---

## 7. Icon & logo recommendations

### 7.1 One icon system

- **Style:** Untitled UI v2 guidance from `COLOR-SYSTEM.md` — 24px grid, 2px stroke, round caps/joins, `currentColor`, 16px default UI size, 14px in chips, 20px in table leading tiles, 32–40px in empty-state tiles.
- **Replace every glyph pseudo-icon** with the corresponding SVG:
  `▾` ChevronDown · `⋯` MoreHorizontal · `↗` ArrowUpRight · `↓` ArrowDown · `→` ArrowRight (12px in links) · `▷` Play · `↻` RefreshCw · `✕` X · `✓` Check · `●` Dot · `○` Circle · `⊘` Ban · `◐` Sun/Moon · `‹ ›` ChevronLeft/Right · `↑ ↓` ArrowUp/Down · `↵` CornerDownLeft · `⌘` Command (styled keycap) · `🔒` Lock · `!` AlertTriangle · `❚❚` Pause · `◔ ◷` CircleDashed/Loader.
  Keycaps should be a `<kbd>` component (24px high, 1px border, radius 6px, mono 11px), not raw glyphs.
- **Nav/resource icons:** Runs `play-circle`, Actions `shield-check`, Schedules `calendar`, Batches `layers`, Queues `list`, Workers `server`, Sandboxes `terminal/box`, Usage `credit-card`, Settings `sliders`, Status `pulse`, Docs `book`, Search, Bell. Use the same icon in nav, page header, command palette results, empty states, and table leading tiles so users build spatial memory.
- **Table leading tiles:** 20–24px neutral `#141414` tile with 14px icon for resource type (run/schedule/batch/queue/worker/sandbox/provider), or status icon for state; do not mix icon tiles and bare text in the same column.

### 7.2 Brand marks (monochrome where needed)

| Surface | Add | Notes |
|---|---|---|
| CD-003 Enterprise SSO | Okta, Microsoft Entra ID, Google Workspace marks | Provider rows or logo strip; monochrome/white on dark, full color only if used as identity buttons like CD-001. |
| CD-161 AI access / CD-165/166 Ask Cadelora / CD-167 | Claude, OpenAI/Codex, Gemini, Cursor marks | 28px tile + app name + origin ("claude.ai · Last used 2m ago"); matches CD-001 provider buttons. |
| CD-168/170/171 Sandboxes | Claude Desktop, Codex, Gemini, Cursor marks | "Started by" column and "Created by" card currently plain text/initials ("CD"). |
| CD-174/175 Storage providers | Archil, Amazon S3, Cloudflare R2, Google Cloud Storage, MinIO | 28px white/mono marks or distinctive monograms; replaces generic cloud/database glyphs. |
| CD-176/177 Sandbox providers | Archil, Modal, Fly.io, E2B | Same tile treatment; E2B needs attention state still shows mark + status chip. |
| CD-169/173 Runtimes | Node, Python, Go, Ubuntu | Runtime tiles/chips with small logo + version. |
| KPI cards | Subtle 32px neutral icon tile on console (match portal CD-153) or remove from portal | Choose one; portal tiles are 36px tinted — make console 32px neutral/tinted per KPI category. |
| Empty states | 40px icon tile above title (same icon as nav item) | CD-047/108; keep one primary. |

**Logo rules:** never draw look-alikes; use official simplified marks in white/monochrome for dark surfaces; keep 28–36px tile with 6–8px radius; no logo-only rows without text; ensure 3:1 contrast of mark against tile.

---

## 8. Copy, terminology & sample-data cleanup (design-visible remnants)

| Term / issue | Screens | Fix |
|---|---|---|
| `Archil` in default provider views, `micro VMs`, `egress` | CD-173 (ADVANCED copy), CD-174/175/176/177, CD-172 | Keep provider names only where the user is choosing/ configuring a provider; replace "micro VMs with storage from Archil" with "Sandboxes run in isolated environments."; "Egress" → "Data transfer"; `Archil` on CD-174/176 is acceptable as the settings object, but keep out of default sandbox policy/usage copy. |
| `grant` / `claim` | CD-064, CD-066, CD-162, CD-062 | "Permissions", "Take runs", "Runs taken"; CD-062 "takes up to 4 runs". |
| `lease` / `heartbeat` / `fence` | CD-031 (Advanced OK), CD-068, CD-162 | Default copy "runs held", "worker stopped checking in"; keep lease/fence only under Advanced with copy buttons. |
| `worker-min` hyphenated | CD-051, CD-054, CD-056, CD-156, CD-159, CD-165 | "worker minutes" in prose; "worker min" only in compact table headers if needed. |
| `SSL active · managed by Cadelora` | CD-155 | "HTTPS enabled". |
| `Run it now` vs `Run now` | CD-158 vs CD-041/157 | "Run now" everywhere. |
| `Workspaces` vs `Customers` | CD-059 (KPI/table/header), CD-151, CD-148, CD-172 | One model: Workspace = your own account; Customer = tenant sharing a queue. In fair-share table, use "Customers" consistently; if your workspace is included, label "Acme Production · Your workspace". |
| Cap action verbs | CD-156 | Unify: Pause new runs / Block new runs / Limit to 1 at a time / Pause task; add tooltip definitions once. |
| `Misfires` frame name | CD-044 | Rename frame "Missed runs"; copy already says missed runs. |
| `Artifacts` tab | CD-030 | Rename "Files". |
| AI-slop / trust repeats | CD-001 "babysitting"; CD-157 "Nothing shifts without notice."; CD-062 "nothing is lost" ×3; CD-174 "Cadelora never shows keys…"; CD-108 "Your data is safe"; CD-106 triple explanation; CD-023 repeated limit copy | State behavior once, plainly; no slogan sentences; remove footer repeats. |
| Date drift | CD-023 (Jan 1, 2026), CD-038–046 (Dec 2025/Mar 2026), CD-058–068 (Dec 2025/Jan 2026), CD-172 (Nov 1–30), CD-157 (Dec 2026–Nov 2027) | Freeze one "today" (e.g., Dec 16, 2026, 10:42 UTC) and regenerate all relative/absolute dates, DST dates, reset dates, billing periods. |
| Count arithmetic | CD-017 (1,288 vs 1,284), CD-018 (3 rows vs 37), CD-037 (Active 8 vs 7+1; footer sums 10), CD-057 (3 vs 2 attention), CD-059/151 (1 waiting vs 3), CD-063 (Draining uncounted), CD-104 (7 vs 9), CD-148 (tab counts missing), CD-151 (waiting counts), CD-168 (verify cost sum) | Add a scripted check or manual pass; every tab/KPI/footer/table must agree; filtered views show filtered counts. |
| Sample cross-screen consistency | CD-026 (run_8d21…77be, 3.2s) vs CD-154 (run_8d21, 42s); CD-168 cost rows vs KPI; CD-041 "Active schedules 9" on detail | Use one fixture set shared by console and portal; one duration per run ID; remove list-level KPI from detail. |
| Duplicate actions/CTAs | CD-019, CD-023, CD-049, CD-054, CD-149, CD-155, CD-168 | One primary per view; secondary/tertiary elsewhere; row actions behind kebab. |
| Footer/orphan text | CD-023 bottom-left "Monthly limit reached…" at y=880; CD-037 footer overlapping right meta; CD-052 "Showing 8 of 28" + footer duplicate; CD-054 "What you can do now" | Remove orphans; keep one footer line; ensure 24px bottom padding at 900px height. |

---

## 9. Accessibility & interaction details

1. **Contrast:** raise control borders to ≥3:1 (`#5E5E5E` on `#0A0A0A`), keep hairline for dividers only. Muted `#7A7A7A` is 4.9:1 on `#0A0A0A` — acceptable only at ≥12px; never 9.5px. Status chips verified 5.0–8.7:1; raise chip text from 10px to 11px. Verify Paper theme contrast for hairlines/status chips too.
2. **Targets:** checkboxes 14px → 16px visual with 40px cell label (24px min target); row kebab 24px → 32px hit area; icon buttons 32px min; toggles 36×20 with 24px hit; buttons 30px → 32px (desktop) / 44px touch; inputs 30px → 34px.
3. **Focus:** define `:focus-visible` 2px `#8AB4F8` offset 2px for buttons, links, tabs, table rows, checkboxes, toggles, palette results, dialog close; `scroll-margin-top` for sticky header; skip link to main content.
4. **Keyboard:** command palette opens instantly (no entrance animation — keyboard-initiated per Emil), arrow navigation, Enter open, Cmd+Enter new tab, Esc close; dialogs/drawers focus trap + restore + Esc; tabs arrow keys; table rows Enter opens; `?` opens keyboard HUD.
5. **Semantics:** `<table>` with `scope="col"`, `aria-sort` on sortable headers; tabs `role="tablist"`/`aria-selected`; `aria-busy="true"` on skeletons; `aria-live="polite"` for run state changes, toasts, streaming answers; `role="alert"` for errors; icon-only buttons get `aria-label` ("Actions for run run_9f3k…c21a", "Copy run ID"); heading order h1 once per page.
6. **Motion:** reduced-motion disables shimmer, pulsing live dot, sparkline transitions, drawer slide (opacity only), count-up; toast 5s with pause on hover/focus; drawer 280ms `--ease-out-expo`; hover 120ms; button active scale .97–.98; no animation on keyboard-initiated surfaces.
7. **Content:** sentence-case table headers per copy guide (replace 9px ALL CAPS); min 11.5px body; error states include recovery action + request ID in details; unknown/stale never render as 0/green.
8. **Charts:** provide accessible data table toggle or aria description; never color-only; patterns for unknown/partial; legend text matches series labels.

---

## 10. Suggested implementation order

**Batch 0 — decisions (½ day):** choose shell (A or B), settings IA, billing tabs, schedule tabs, type scale, icon set, chart palette. Update `design/COLOR-SYSTEM.md` + component library pages `02 - Components` with the chosen shell, table, KPI card, chip, button hierarchy, chart.

**Batch 1 — global chrome & type (P0):** replace shell on pages 04/06/07/16 to match 05/08/12/17/18/19; add Actions + Sandboxes nav everywhere; apply 8-step type scale to all frames; replace 500+ glyph icons; add persistent data-status pill (CD-163).

**Batch 2 — core tables & settings (P0):** unify table component on CD-017/037/048/057/063/148/168/174/176; add pagination/sort/copy/column controls; fix counts and dates; unify settings nav on CD-155/161/173/174–177; unify billing tabs CD-156/172.

**Batch 3 — detail & flow polish (P1):** CD-025/026/027/028 (run detail header/log toolbar/terminal actions), CD-011 (single CTA state), CD-023 (402 hierarchy/orphan footer), CD-149/150 (decision hierarchy), CD-170 (Delete to menu), CD-153 (portal cleanup), CD-059/151 (fair-share chart + counts), CD-169/173/176 (provider logos/prices).

**Batch 4 — small details & states (P1/P2):** CD-019/020/024/108 states, CD-052/054 duplicates, CD-106 triple copy, CD-157 calendar, CD-158 tabs/timezones, empty-state templates, footer collisions, accessibility pass (contrast/targets/focus/aria).

**Batch 5 — verification:** scripted Figma lint:
- fail text `fontSize < 11` (allow only explicit code/log tokens at 11.5+);
- distinct font sizes ≤ 8 per page;
- every console frame contains the single shell component ID and nav list;
- settings frames share identical tab list/order;
- no banned glyph strings used as icons (`▾ ⋯ ↗ ▷ ↻ ✕ ✓ ● ○ ⊘ ◐ ☀ 🔒 ❚❚`);
- banned jargon list (`Archil` outside provider settings/Advanced, `micro VM`, `egress`, `grant`, `claim`, `lease`, `heartbeat`, `worker-min`, `SSL`, `Misfires`, `Run it now`);
- button audit: ≤1 primary solid white per frame; no red Delete in header; row action count ≤1 + kebab;
- KPI card count ≤3 (list) / ≤3 (detail); table visible columns ≤6;
- count checks (tabs sum = total; filtered footer = filtered count; no `Page 1 of 1`);
- date whitelist (single current year + future DST year only);
- contrast check tokens (control border ≥3:1; muted text ≥4.5:1 at its size).

---

## 11. Appendix — files read & evidence

- **Design docs read:** `design/UI-COPY-GUIDE.md`, `design/COLOR-SYSTEM.md`, `research/105-ai-slop-audit.md`, `research/106-customer-portal-mobbin-redesign.md`, `research/90-mobbin-findings.md`, `research/98-cadelora-screen-index.md`, `research/99-master-design-synthesis.md`.
- **Skills read:** `ui-ux-pro-max/SKILL.md`, `high-end-visual-design/SKILL.md`, `emil-design-eng/SKILL.md`, `accessibility/SKILL.md`, `design-taste-frontend/SKILL.md`.
- **Figma screenshots inspected (18):** CD-001, CD-011, CD-017, CD-023, CD-025, CD-037, CD-052, CD-057, CD-059, CD-063, CD-104, CD-148, CD-153, CD-168, CD-170, CD-174, CD-175, CD-176.
- **Figma extraction snapshot node IDs** (captured during extraction; file was live-edited afterwards — re-verify before editing):
  - 03: CD-001 54:22298 · 002 54:22459 · 003 54:22614 · 004 54:22727 · 005 54:22774 · 006 54:22863 · 007 54:22912 · 008 54:23025 · 009 54:23136 · 010 54:23256 · 011 54:23391 · 012 54:23450 · 013 54:23509 · 014 54:23565 · 015 54:23626 · 016 54:23694
  - 04: CD-017 54:23768 · 018 54:23977 · 019 54:24144 · 020 54:24266 · 021 54:24444 · 022 54:24623 · 023 54:24837 · 024 54:24968 · 025 54:25053 · 026 54:25225 · 027 54:422 · 028 54:614 · 029 54:850 · 030 54:1072 · 031 54:1275 · 032 54:1471 · 033 54:1698 · 034 54:1899 · 035 54:2139 · 036 54:2333
  - 05: CD-037 54:2607 · 038 54:3022 · 039 54:3185 · 040 54:3383 · 041 54:3576 · 042 54:3768 · 043 54:3896 · 044 54:4025 · 045 54:4245 · 046 54:4454 · 047 54:4668
  - 06: CD-048 54:4793 · 049 54:5007 · 050 54:5234 · 051 54:5430 · 052 54:5629 · 053 54:5873 · 054 54:6127 · 055 54:6343 · 056 54:6627
  - 07: CD-057 54:6900 · 058 54:7228 · 059 54:7473 · 060 54:7698 · 061 54:7881 · 062 54:8159
  - 08: CD-063 54:8359 · 064 54:8628 · 065 54:8852 · 066 54:9011 · 067 54:9240 · 068 54:9520
  - 12: CD-104 54:20586 · 105 54:20980 · 106 54:21351 · 107 54:21684 · 108 54:22106
  - 16: CD-148 45:3925 · 149 45:4196 · 150 47:14092 · 151 47:14258 · 152 47:14552 · 153 47:14924 · 154 46:9756 · 155 47:15114 · 156 47:9686 · 157 47:12707
  - 17: CD-158 47:5397 · 159 47:5608 · 160 47:5922 · 161 47:6197 · 162 47:6601 · 163 47:6868 · 164 47:7079 · 165 47:7348 · 166 47:7634 · 167 47:7860
  - 18: CD-168 61:1124 · 169 61:1424 · 170 61:1648 · 171 61:1877 · 172 61:2086 · 173 61:2310 (IDs changed mid-audit; earlier 48:33541/15474/12850/9186/16493/17378)
  - 19: CD-174 61:3662 · 175 61:3965 · 176 61:4225 · 177 48:15218 (earlier 48:13071/13374/14905/15218)
- **Mobbin usage notice (as returned by the MCP tool):**

  ---

  **Your Mobbin AI usage is high this month**

  Usage is unlimited during beta. If your usage stays at this level, you may need to purchase more credits once limits take effect. [View usage and plan options](https://mobbin.com/settings/billing-and-usage?utm_source=other&utm_medium=ai-assistant&utm_source_platform=mcp)
