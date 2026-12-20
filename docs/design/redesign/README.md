# Console redesign verification

Source: Figma `23 - Console redesign · Mobile first` in `xmKy8npbg2D2zKTY3TxlHh`.

## Captured screens (dark and light)

- `desktop-runs-dark.png` / `mobile-runs-dark.png` — Runs list with grouped sidebar, filters and mobile bottom nav.
- `mobile-usage-dark.png` — Usage & billing with monthly allowance and 14-day worker-time chart.
- `desktop-assistant-dark.png` — Assistant page.
- `mobile-workers-dark.png` — Workers cards with mobile data labels.
- `desktop-runs-light.png` — Paper theme.
- `desktop-command-palette.png` / `mobile-command-palette.png` — global command palette and run search.

## Checks run

- Browser layout audit at 320, 360, 375, 390, 414, 430, 768, 1024, 1280, 1440 and 1920px: no horizontal overflow and no unnamed interactive controls.
- Dark and light themes checked on Runs, Usage and Workers.
- Command palette: Ctrl/Cmd+K open, search, Escape close; mobile search button opens bottom-sheet palette.
- Mobile navigation drawer: focus moves into the drawer, Escape closes it and returns focus to the More button.
- Desktop sidebar collapsed state persists after reload.
- Console build has route-level chunks and no >500 kB chunk warning.
