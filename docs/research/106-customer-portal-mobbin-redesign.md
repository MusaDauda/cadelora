# 106 — Customer portal Mobbin research & redesign notes (CD-119..CD-122)

Date: 2026-12-16 · Scope: Figma page `13 - Differentiators A` · frames CD-119..CD-122.

## Why this pass exists

The v2 portal rebuild used the right tokens but was still too timid: 9.5–12px text,
24–30px page titles, 20px header logo, 10.5px captions, and cards that stopped at
~860px height on the right rail leaving dead space. It read like a wireframe of a
portal, not a product a platform company would ship to its own customers.

This pass re-grounds the four frames in real shipped customer-facing portals,
detail pages, billing pages, status pages, settings pages and share dialogs viewed
in Mobbin (36 screens across 36 products, all actually viewed as images).

## Products & screens actually viewed

| Product | Screen viewed | What to take |
|---|---|---|
| Gumloop | Usage & limits with credit chart + usage log table | Usage page = chart + dense log table; filters on the right; tabular rows 40–44px |
| Mistral AI | API usage page (admin left rail, cost split, chart card) | Admin shell 240px rail; two-card overview; big total value |
| Cofounder | Usage page: Spend overview / Plan & limits + billing receipt | Split summary cards with progress meter + "62.7% used" label; receipt-style line items |
| Browserbase | Usage & billing: 4-tile metric grid + past invoices | 2×2 stat tiles with hairline dividers; "Plan resets" as a tile |
| Cursor | Usage chart with area gradient + model table | Large chart card; row-per-event table with type/model/cost columns |
| Framer | Usage credits page with line chart + breakdown bars | Progress bars inside tables (feature/model rows with fill bars) |
| Modal | Function detail: tabs, logs, containers table, dark console | Dark console density; tab underline; status table |
| Vercel | Deployment detail: build logs viewer with line timestamps, warning/error highlight rows | Monospace log viewer with colored line highlights; copy / find / line count controls |
| Hume AI | Job detail: timeline (Created/Started/Ended), request config, outputs with download buttons | Two-column detail: left timeline + artifacts, right meta; file rows with download icon buttons |
| Retool | Agent run log table | Timestamp + event rows, status per row |
| Laravel Cloud | Deployment detail: grouped step lists (Build logs / Deployment logs) with durations and Finished/Skipped states | Step rows with right-aligned duration and state; grouped cards |
| StackAI | Run detail: horizontal step timeline + right input/output panel | Left timeline with durations, right JSON/detail panel |
| Airtable | All workspaces + invite popover | Card grids, share popover with copy link |
| Dropbox | Admin console dashboard with usage rings and tool rows | Dark rail + light content; big radial usage; list of action rows |
| Webflow | Workspace dashboard table | Clean table with role/team/sites columns |
| Coda | Workspace home with resource cards + doc list | Resource card row + recent list with icons |
| Typeform | Workspace list with form rows | Row density and hoverable list items |
| QuickBooks | Customer Hub overview | Summary card + task table with empty state |
| Better Stack | Public status page | Calm status hero, service card with uptime bar |
| OpenAI Platform | Status page: uptime hero chart, metrics cards, incident history sidebar | Big uptime metric + full-width chart + right incident rail |
| Sentry | Uptime monitor detail | Two-column detail: checks table left, config key/value right |
| Google Workspace | Admin service status table | Admin table with service icons, status text, actions |
| incident.io | Public status page: system status bars + calendar | Calendar/status grid, timeline of incidents |
| Wix | Uptime & security dashboard | Big availability card with 90-day bars |
| Featurebase | Custom domain settings | Focused single-column form card with inline Save; helper copy under label |
| Stitch | Settings modal with usage meters and checkboxes | Progress rows, checkbox list, save button aligned right |
| Mistral AI | Preferences with toggles in 2 columns + privacy cards | Two-column toggle grid; full-width toggle cards for sensitive options |
| incident.io | Status page settings → custom domain | Numbered setup steps 1-2-3 with inline input + Save |
| Dropbox Dash | Settings: theme radios, extension toggles, data & security rows | Grouped setting sections with hairlines; destructive/manage rows right-aligned |
| Base44 | Domains settings: free URL, custom domain, redirects, emails | Section cards with title + description + right action |
| Air | Share link modal: version, permissions, security & privacy toggles, link + copy | Modal with grouped option rows, toggles right-aligned, URL + copy button footer |
| ClickUp | Share task modal: public link, expire, embed, privacy | Expiry as compact dropdown row; copy link primary button |
| HoneyBook | Share file modal: full access / view only link cards + email code toggle | Two-tier access cards with URL + copy per tier |
| Superhuman Docs | Share modal with per-person roles + copy link + toast | Copy link confirmation state |
| 1Password | Share link to item modal: expiry select, availability select, view-once checkbox, copy | Compact modal, selects in one row, checkbox below |
| Dropbox | Share settings modal: link expiry, password, downloads toggle, save | Toggle list with helper text, Save settings primary right |

## Concrete patterns adopted

1. **Header (portal):** 64px full-bleed bar, brand lockup 24px mark + 18px wordmark, 1px divider,
   32px customer logo tile, two-line customer identity (15px name + 12px context), centered 14px
   nav with 2px active underline sitting on the header hairline, right-side live status pill,
   36px secondary "Contact support" button and 32px avatar. Same rhythm as Stripe/Linear marketing-adjacent
   consoles and the Cadelora admin topbar.
2. **Type scale:** page title 32/700 (-0.8 tracking), section title 16/600, card titles 14.5–15/600,
   body 13.5–14, table cells 13–13.5, captions 12–12.5, mono 12–13. No text below 11.5px anywhere.
3. **Stat cards:** 4-up grid, 283×132, label 13 muted top-left, 36px tinted icon tile top-right,
   36–38px bold value, 12.5px context line with status dot. Consistent with Cursor/Cofounder/Browserbase
   summary tiles but larger and calmer.
4. **Two-column balance:** 748 / 24 / 408 grid inside 1180 content (130px margins). Both columns
   run to y=860 so the canvas is filled edge-to-edge with no dead bottom-right corner.
5. **Tables (Recent runs):** 58px rows, 12px muted column headers, mono run IDs, status chips 26px
   with tinted fill + border + 14px icon, two-line "time ago / UTC" cell, cost column, chevron affordance.
   Footer with auto-refresh note. Modeled on Gumloop/Cursor/Retool tables.
6. **Needs attention callout:** tinted amber card (8% fill, 34% border), icon + 15px title + 2-line plain
   explanation + inline "View run →". No exclamation marks or drama.
7. **Upcoming / schedules:** two rows with 36px icon tiles, 14px title, 12.5px meta, hairline divider.
8. **Usage card:** 30px value, right-aligned percent, 8px progress meter, forecast line ("On track ·
   about $462.00 by Jan 1") — from Cofounder's Spend/Plan card and Framer's usage bars.
9. **Files rows:** 36px icon tile, filename 13.5 semibold, meta 12 muted (type · size · source · age),
   download button right. Same row pattern as Hume AI outputs and Dropbox file lists.
10. **Run detail:** 4 stat tiles (Task / Started / Finished / Duration), timeline with left mono time
    column, 12px nodes on a 2px rail, 14px step titles + 13px descriptions + right-aligned step durations
    (Laravel Cloud / Hume AI / StackAI). Result as 4-column key/value strip. Logs as a sunken well with
    18px line-height mono, green success line, copy button + Redacted chip (Vercel log viewer).
    Right rail: Details key/value list, Files with icon-button downloads, compact help card.
11. **Settings:** admin shell unchanged (212 sidebar + 46 topbar). Content 236..1412 split 760 / 400.
    Grouped cards with 17px titles and 13px helper text; visibility matrix as a compact table with
    segmented radio columns; allowed actions as checkbox list; preview card with live mini portal;
    sticky 60px save bar with unsaved-count + Discard/Save. From Mistral Preferences, Dropbox Dash
    and Base44 settings.
12. **Share modal:** 912px centered dialog on dimmed run detail. Resource summary row, 4 expiry preset
    cards (207×76) with selected check, watermark toggle row, visibility chips, link preview + copy
    and primary Create link, permissions note, existing links table with revoke buttons. From Air,
    HoneyBook, 1Password and Dropbox share dialogs.
13. **Color/contrast:** Obsidian tokens only. Status colors used at 12–13% tint on cards, 34% borders,
    full color for icon/text. Primary text #FAFAFA, secondary #A6A6A6, muted #7A7A7A (all ≥4.5:1 on #0A0A0A).
    Hairlines #1A1A1A; strong #2C2C2C. No gradients, no glows.
