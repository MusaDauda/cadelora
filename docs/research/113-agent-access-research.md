# Connected apps, AI connectors & agent access — product research

**Scope:** How leading products present connected apps, AI connectors, and agent access settings; what Cadelora's `CD-161 · Settings — AI access` and `CD-167 · Settings — AI assistant` should adopt.
**Method:** Mobbin MCP (`search_screens`, web platform, 16 queries) — 51 screens across 15 products, downloaded and viewed as contact sheets in `research/mobbin-113/` (index: `research/mobbin-113.json`). Real product documentation also read: Claude Help Center "Getting started with custom connectors using remote MCP", OpenAI Help Center "Connected apps in ChatGPT", GitHub Docs "Reviewing and modifying installed GitHub Apps", Vercel Docs "Integrations".
**Date:** 2026-12-17

---

## 1. Products and screens viewed

| Product | Screens viewed | What the screen actually shows | Takeaway |
|---|---|---|---|
| **Claude** | 4 (Settings → Connectors list; Directory modal ×2; Figma connector detail) | Settings list: title + 1-line helper, rows of logo + name + 1-line descriptor, right-side `Connected` / `Configure` / `Connect`, one `Add custom connector` button. Detail: logo + name + `Disconnect` top-right, one short paragraph, `Tool permissions` grouped into collapsible `Interactive tools` / `Read-only tools` with per-tool `Always allow` selects. | Summary-first list; detail keeps a single primary object, then grouped permissions behind sections. No policy chips, no metrics wall. |
| **ChatGPT** | 6 (Settings dialog → Enabled apps; General; Apps directory; app connect modal; app listing; MCP consent) | Settings dialog uses a left nav (General, Notifications, Apps, …); `Enabled apps` is a simple row list with logo + chevron + `Add more`; `Advanced settings` is one row. Directory is a 2-column grid of logo + name + 1-line description. Consent modal lists the requested capability in one bullet before `Allow & Allow Access`. | Navigation lives in one place (left nav), content is a list; consent copy is 1–2 short lines, not a paragraph. |
| **Cursor** | 4 (Integrations list; Integrations + User API keys; GitHub integration settings; Slack plugin detail) | `Integrations` is a single card of 4 rows: logo, name, 1-line description, one right action (`Manage` or `Connect ↗`). Below it, a `User API keys` section with a short helper and a compact table. Plugin detail: header with logo, name, one `Add to Cursor` button, 1-line description, MCP row. | Two sections maximum on an integrations page; one action per row; settings that are not needed stay on their own detail page. |
| **Vercel** | 4 (Integrations installed list; Marketplace ×3) | Installed list: header + `Browse Marketplace` primary, search, rows of logo + name + `Installed by Vercel` + one-line description + `Updated Apr 30 · Manage`. Marketplace uses category filters and 2–3 line cards. | Installed state is a quiet list, not cards inside cards; marketplace is a separate destination. |
| **Linear** | 4 (Slack integration detail; Slack connected workspace; Integrations directory; Connected accounts) | Detail page is a narrow centered column: logo + name + 1-line description, small meta row (installed by, date, docs), `Connections` with one workspace row and `Connected ▾`, `Settings` with 2-line helper + toggle, `Links`. Connected accounts list is logo + name + 1-line description + `Connect` / `Connect workspace ▾`. | Narrow column, very few controls, progressive disclosure for secondary links; no KPI tiles or status matrices. |
| **Slack** | 4 (Settings & Permissions ×3; 2FA settings) | Tabs (`Settings`, `Permissions`, `Authentication`, `Attachments`); each setting is a title + 1–2 line description + `Expand` control. Only a few controls are open at once. | Progressive disclosure at page scale: collapsed by default, expand only what you edit. |
| **Notion** | 4 (Connections page; Connections + AI tools; Notion AI agent settings ×2) | Connections: title + 1-line subtitle, 3 discovery cards, 6 external AI tool cards (logo, name, 2-line description, `Connect`). Agent settings: `Tools and access`, one toggle for Web access, per-connection rows with access dropdowns (`Can edit ▾`, `Can view ▾`, `Read & write ▾`), `+ Add connection`, collapsed `Advanced`, `Model`, `Help`. | Best match for Cadelora: grouped capabilities, per-connection access dropdowns, one collapsed Advanced section. |
| **Stripe** | 3 (Profile settings; Customer portal settings; Business settings) | Settings are plain sections with short titles, helper text and one action (`Add a passkey`, `Add authentication method`). Portal settings show toggles and a live preview. | One idea per row; the control is the focus, not the explanation. |
| **Zapier** | 3 (Gmail app connections; Apps list; Apps list) | App detail: logo + name, `My connections` table with account + connection count + Zap count + `…`, primary `+ Add connection` top-right. Apps list: rows with icon, name, connection count, Zap count, chevron. | Connected-app rows show only counts and one primary add action. |
| **Supabase** | 3 (Integrations ×2; Extend your database grid) | Integration sections: logo tile + name + 1-line description on the left; `How does … work?` with short paragraph and one `Connect` button on the right. Installed items get an `Installed` badge and `…` menu. | Description is short and scoped to one integration; no repeated global explainer. |
| **Figma** | 3 (Security settings; 2FA enabled dialog; Security settings again) | Security dialog has short sections: Password, Two-factor authentication, Sessions, Personal access tokens, and `Connected apps` with a short helper + `Revoke access` links. | Connected-apps management can be a compact list at the bottom of a settings section, with revoke as a plain action. |
| **Cal.com** | 3 (Apps settings ×3) | Left nav of installed apps; `Available apps` list with logo + name + 1-line description + `+ Add`. Empty state is 2 lines + one button. | Empty and available states are lists with one button per row. |
| **Railway** | 2 (Account settings; Project settings → Integrations) | `Account Integrations` is a small 2-column grid of cards: logo + name + 1-line description + `Connect` / `Connected`. Danger zone is a separate section. | Integrations are secondary settings: small, quiet, no big hero or summary card. |
| **Retool** | 3 (Resources; Resource type picker; Configure Stack) | Resource config: name + description, grouped multi-select for scopes, `Connect with OAuth`, collapsed `Advanced options` for region overrides. | Scopes are grouped into one control; advanced options stay collapsed. |
| **Loom** | 1 (Workspace Settings → Integrations tab) | Rows with logo, name, 1-line description, action button (`Connect`, `Upgrade plan`). | Integration settings can be one quiet list under a tab. |

Representative Mobbin links (full list in `research/mobbin-113.json`):
- Claude connector detail: https://mobbin.com/screens/2eb6c9a1-64f2-46a8-9cf8-ba9b1897ba86
- ChatGPT Enabled apps: https://mobbin.com/screens/4449d389-273f-4120-9bbf-67875cd33790
- Cursor Integrations: https://mobbin.com/screens/abcc7d0b-e2d2-4b18-942b-a3333bc23182
- Linear Slack detail: https://mobbin.com/screens/e64c901c-4ada-4f0a-b3a0-89a6ccf490da
- Notion AI agent tools & access: https://mobbin.com/screens/cf5e63d0-c13a-417f-aa0d-29c77c0fa8b0
- Zapier Gmail connections: https://mobbin.com/screens/8778a3da-d92d-4458-8d93-9a1ad40cf7b0
- Figma Security → Connected apps: https://mobbin.com/screens/1ba7a2c1-746f-4bd6-abdb-a8812c7aeca1
- Railway Account Integrations: https://mobbin.com/screens/2b826de5-1789-405b-98a2-196e4e3aedb2

---

## 2. Patterns that repeat across the best screens

1. **Summary-first header.** Title + one line of context + at most two actions (one primary). Counts live as quiet metadata (`5 connected`), not as a KPI row or banner.
2. **2–3 blocks, not 6.** The best pages are one list plus one or two supporting cards; several products (Cursor, Loom, Figma) get by with a single list and one secondary section.
3. **One row = logo + name + one-line descriptor + one action.** The descriptor says *who/what* (e.g. `Claude Desktop · Ada`) or *what it can do*; the action is `Manage`, `Configure`, `Connect`, or `Revoke`. No chip columns, no policy walls.
4. **Plain access levels, not scope matrices.** Notion shows per-connection dropdowns (`Can edit ▾`, `Read & write ▾`); Retool groups scopes into one control; Claude hides tool lists inside `Interactive tools` / `Read-only tools`. None of the reviewed screens shows a 10-row requested/granted/role-limit matrix in the default view.
5. **Progressive disclosure for anything technical.** Slack uses `Expand` per setting; Notion collapses `Advanced`; Retool collapses `Advanced options`; Claude collapses tool groups. Endpoints, IDs, and rule lists belong behind one collapsed `Advanced` block.
6. **Toggles/selects beat checkmark walls.** Web access, notifications, preview-before-run, retention, and per-action permissions are toggles or selects. Checkmark matrices are reserved for full role editors (not shown here).
7. **Short, literal helper copy.** One sentence explains a control; no repeated "how this works" paragraphs. Empty/blocked states are 1–2 lines + one action.
8. **Local tabs only when there are 2–4 siblings.** Slack's 4 tabs, Loom's settings tabs, ChatGPT's left nav. No reviewed product uses a 15-tab strip inside a settings page.
9. **Destructive action is a quiet per-row action, not a competing red button.** `Revoke` / `Disconnect` sits at row end or top-right of the detail; the screen keeps one primary action (`Add connection`, `Add to Cursor`).
10. **Trust copy is short and placed next to the control.** "Your data isn't used to train models", "Approvals are required for changes", one line each. No disclaimers repeated in three places.

## 3. Anti-patterns in the old Cadelora screens

- 15-tab settings strip; the tab itself was doing navigation work that belongs to a section switcher or sidebar.
- Connected-apps table with a `PERMISSIONS` column containing 2–3 sentence paragraphs and a `POLICY` chip column (`Read only`, `Ask before changes`, `Strict approvals`, `Trusted`) that duplicated the separate `Policy modes` card.
- A `Policy modes` card that was a legend (all four modes explained) rather than a control.
- An `Advanced` card with endpoint + a 2-line explanation + a `Pending request` block, duplicating the header chip `1 waiting for approval`.
- AI assistant screen with a banner card + 4 content cards + an audit card = 6 blocks; `What it can read` had 5 checkboxes each with its own helper line; `What it can't do` repeated the same limits as helper text; `Action permissions` mixed rows, helpers and chips; `Data and model` repeated retention/model notes; audit was duplicated in header button, footer card, and a "Last entry" line.
- The same "Answers use …" trust sentence appeared four times across Ask Cadelora (page subtitle, card header, answer meta, footer).

## 4. What was applied in Cadelora (pages 16/17)

**CD-161 · Settings — AI access (rebuilt)**
- Header: title + 1-line subtitle + `View audit log` (secondary) + `Add connection` (primary).
- 2-tab local switcher: `AI access` / `AI assistant` (replaces the 15-tab strip on these two AI screens).
- Slim amber pending-approval notice: `Claude is waiting to replay run_66e2…1b4d. Expires in 4 min.` + `Review`.
- Card 1 `Connected apps`: 5 rows (Claude, ChatGPT, Codex, Cursor, Gemini) with real logos, `name · who connected it`, one-line access summary, last used, `Revoke`. Header shows green dot + `5 connected`.
- Card 2 `Default access for new apps`: 3 radio options with 3–5 word helpers (`Read only`, `Ask before changes`, `Trusted`), replacing the 4-row policy legend.
- Card 3 `Advanced` (expanded, quiet): connection endpoint in a copyable field + one line (`Paste this URL into your AI app.`).
- Result: 260 → 136 content words (−48%), 62 → 48 content text nodes, 4 cards → 2 cards + slim notice, 15 tabs → 2.

**CD-167 · Settings — AI assistant (rebuilt)**
- Header: title + 1-line subtitle + `View audit log`.
- Card 1 `Ask Cadelora`: icon tile, name, `Beta`, one-line description, `On` toggle.
- Card 2 `What it can read` (3 grouped toggles: Runs and logs / Queues and usage / Help docs) beside `What it can't do` (4 short bullets, `Always on. These cannot be changed.`).
- Card 3 `Action permissions` (3 rows with selects: `Allowed` / `Needs approval`) beside `Data and model` (`Keep conversations` select, `Quote log lines in answers` toggle, `Model: OpenAI · US`, one trust line).
- Footer: single audit line + `Last entry 2 min ago`.
- Result: 244 → 134 content words (−45%), 54 → 34 content text nodes, 5 blocks → 3 cards, 15 tabs → 2.

**CD-165 / CD-166 · Ask Cadelora (trimmed)**
- Removed duplicate "Answers use …" sentences (drawer subtitle, card header, left-panel footer, duplicate disclaimer).
- Shortened answer paragraph, timeline descriptions, likely-cause line, and kept one disclaimer per surface (`Answers can be wrong. Actions need your approval.` / `Reads runs, logs, queues, usage, and docs. Can't change billing or delete data.`).
- CD-165: ~355 → 307 content words (−48); CD-166: ~277 → 228 content words (−49).

## 5. Out of scope / left untouched

- `CD-136 · Settings — Agent access` and `CD-137 · Approval request` live on page **14 - Differentiators B**; not edited.
- `CD-142 · AI connections`, `CD-143 · Claude Desktop connection`, `CD-147 · Approval policies` live on page **15 - AI & Infrastructure**; not edited in this pass.
- `CD-155 · Settings — Customer portal` and `CD-164 · Settings — Compliance evidence` on pages 16/17 are not AI/agent screens and were not edited; they still use the legacy multi-tab strip and are the natural follow-up for the same simplification.
