# Cadelora Mobile-First Design

**Status:** v1 — Figma screens implemented before code port.
**Figma:** file `xmKy8npbg2D2zKTY3TxlHh`, page **`22 - Mobile First: Core Flows`**
**Reference image:** `docs/design/mobile/mobile-core-flows.png`

## Research

Mobbin references studied for mobile patterns:

- **Jira Cloud (iOS):** dark dashboard, underline tabs, compact stat tiles with colored status dots, card-first layout, bottom tab bar.
- **The Outsiders (iOS):** large title, circular actions, segmented pill control, 2×2 stat cards, floating bottom nav.
- **Revolut Business (iOS):** dark cards with charts and quiet metadata.
- **v0 / Mimo / Universe (iOS):** full-screen workspace with top bar, segmented tabs, file list rows, bottom action/keyboard area.
- **BitePal / Suno (iOS):** bottom sheets with drag handle, dimmed scrim, large primary and destructive actions.

Desktop Cadelora already follows the Obsidian v3.1 monochrome system (`docs/design/COLOR-SYSTEM.md`). The mobile design keeps the same tokens, fonts (Inter + JetBrains Mono), status colors and brand icons.

## Mobile rules

### Breakpoints

| Width | Layout |
|---|---|
| ≤ 640px | Single column, cards only, bottom tab bar, bottom sheets, sticky action bars |
| 641–920px | Compact rail, 2-up stat grids, cards/tables hybrid |
| > 920px | Current desktop shell |

Design baseline: **390 × 844** (iPhone 14).

### Navigation

- Bottom tab bar: **Runs, Tasks, Sandboxes, More** (fixed, 88px including home indicator).
- Detail screens (run, sandbox workspace) stack over the tab bar with a top-left back button and a sticky bottom action bar instead of tabs.
- Workspace switcher stays at the top of Runs; search and profile are icon buttons in the top bar.

### Create and confirm

- Every creation flow opens a **bottom sheet** with a drag handle: new run, new schedule, new batch, upload file, new sandbox, worker token.
- Destructive actions use a confirm sheet with the object name and a clear "can't be undone" sentence.
- Primary action is a full-width 46px button at the bottom of the sheet; Cancel is a quiet text button below.

### Lists and density

- Tables become **cards**. Each card shows: leading brand/task icon, title, mono ID, status chip, 2–3 metadata items, and an overflow menu.
- Max **3 stat cards** above a list; stats are hidden when the list is empty.
- Empty dashboards use a hero empty state: 54px icon tile, 21px headline, one paragraph, primary button and three feature hints.
- Status filters become a horizontally scrolling chip row (`All 4`, `Running 1`, `Attention 1`, `Succeeded 1`).

### Sandbox workspace

- Segmented control: **Terminal / Files / Ports**.
- Terminal: quick commands (`Start demo server`, `ls -la`, `node --version`), history card, input bar pinned above the safe area.
- Files: `/workspace` file rows with size, Download and Delete; upload button; 1 MiB limit note.
- Ports: expose input + button, preview card with `:port`, full HTTPS hostname, **Open preview**, Copy and Remove.
- Long-running servers must be started with `setsid` so they survive the exec session.

### Touch and motion

- Minimum 44 × 44px touch targets.
- Page/sheet/panel entrances 180–260ms ease-out; running chip spins; success/failure states do not animate.
- All motion disabled under `prefers-reduced-motion`.

### Typography

| Role | Size / weight |
|---|---|
| Page title | 28 Bold |
| Card title | 14 Semi Bold |
| Body | 13 Regular |
| Meta | 11 Regular |
| Labels | 10 Medium |
| IDs / commands / URLs | JetBrains Mono 10–13 |

## Figma frames

| Frame | Purpose | Desktop equivalent |
|---|---|---|
| M-01 Runs | Run list, stat cards, filter chips, run cards, bottom nav | Runs |
| M-02 New run sheet | Bottom-sheet task picker + payload + primary action | Run a task modal |
| M-03 Run detail | Attempts timeline, error callout, log viewer, sticky Ask Cadelora bar | Run detail |
| M-04 Sandboxes | Sandbox cards with brand logos, status, specs, Open/Resume, overflow | Sandboxes |
| M-05 Sandbox terminal | Segmented workspace, quick commands, terminal history, command bar | Sandbox workspace |
| M-06 Files | `/workspace` file list, upload, download/delete, hints | Files tab |
| M-07 Ports | Expose port, public preview card, Open/Copy/Remove | Ports tab |
| M-08 Mobile rules | Breakpoints, navigation, sheets, density, motion, porting order | — |

## Porting plan (after Figma approval)

1. **Shell:** mobile bottom tab bar, top bar, bottom-sheet component, safe-area padding.
2. **Runs + Run detail:** card list, filter chips, bottom-sheet create, attempts/logs, sticky Ask Cadelora bar.
3. **Sandboxes + workspace:** sandbox cards, segmented Terminal/Files/Ports, command bar, file rows, preview port card.
4. **Tasks + remaining pages:** task cards, schedules/batches cards, settings/workers sections.

No backend changes are required for the mobile port; all screens map to existing endpoints. Keep desktop layout at > 920px and verify with Playwright at 390 × 844, 768 × 1024 and 1440 × 900.
