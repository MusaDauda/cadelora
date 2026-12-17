# 112 — AI connection detail & connected-app screen research

**Date:** 2026-12-17  
**Scope:** How leading products present connected apps, AI connectors, integration detail, permissions, and disconnect flows. Used to simplify Cadelora Figma page `15 - AI & Infrastructure` (CD-142, CD-143, CD-147; light audit of CD-144/145/146).  
**Method:** Mobbin MCP (`search_screens`, web platform, deep mode) with every returned screen image opened and inspected; 45+ screens across 21 products. Plus real product docs/settings patterns already captured in `research/92-extracted-site-colors.md`, `research/99-master-design-synthesis.md`, `research/105-ai-slop-audit.md`, `research/109-settings-auth-billing-portal-audit.md`.

---

## 1. Screens viewed

All screens below were inspected as images, not inferred from titles.

| Product | Screens viewed | Mobbin reference |
|---|---|---|
| **Claude** | Settings → Connectors list (GitHub connected / Figma & Slack configure / Drive connect); Customize → Connectors directory with filters; Figma MCP connector detail with Tool permissions groups and per-tool allow/ask/block; empty Skills screen | [Claude connectors](https://mobbin.com/screens/e6ade293-ed67-4901-8d3c-4196c31b842e) · [Figma connector detail](https://mobbin.com/screens/b77733cb-f80c-4f1f-b697-2283f0517227) |
| **ChatGPT** | Enabled apps list (Figma, GitHub, Advanced settings); Apps directory with category tabs + 1-line descriptions; Notifications settings (grouped rows with dropdowns) | [ChatGPT enabled apps](https://mobbin.com/screens/4449d389-273f-4120-9bbf-67875cd33790) |
| **Linear** | Integration detail (Slack: header, Enabled by meta, Connections card, Settings toggles); Integration detail pre-connect (preview image, Overview, Enable); Integrations directory; Coding tools list with toggles | [Linear Slack integration](https://mobbin.com/screens/e64c901c-4ada-4f0a-b3a0-89a6ccf490da) |
| **Vercel** | Integrations list (search, filter, installed row); Neon integration detail (Overview/Usage/Invoices/Settings tabs, Installed products, Details rail); Marketplace; Usage empty state | [Vercel Neon integration](https://mobbin.com/screens/9325bfbd-2dce-4ed4-834b-83ca28dc6ad3) |
| **Stripe** | App install modal (Churnkey: 4 collapsible permission groups, Read-only / Read and write on right); expanded full permission list; event destination flow | [Stripe app permissions](https://mobbin.com/screens/a73823f4-15bd-4458-8b60-e4b7b4283225) |
| **Notion** | Connections page (Notion MCP: 6 external AI tool cards with 1-line description + Connect); Agent settings → Tools and access (per-app rows with access dropdown: Can edit content / Can view / Read & Write); collapsed Advanced (Model, Trusted URLs); Help row | [Notion connections](https://mobbin.com/screens/587b57d1-eb56-4f4a-b517-5e1fdfb160a2) |
| **Slack** | Workspace settings → Permissions (collapsible Settings/Expand sections); Account types permission matrix (admin only); Messaging section with dropdowns + Save | [Slack settings & permissions](https://mobbin.com/screens/60279f8d-04d7-4b99-83bc-661d77557075) |
| **Zapier** | Apps list (logo, name, connection count, Zap count, chevron); app detail (logo, name, View 1 Zap, Add connection); My connections 1 row with added time + ⋯ menu | [Zapier app connections](https://mobbin.com/screens/8778a3da-d92d-4458-8d93-9a1ad40cf7b0) |
| **Figma** | Add context dialog (Connected card + Featured grid); Manage connector view (Read tools / Write tools tabs, tool list with allow/ask/block icons, full-width Disconnect); Security → Connected apps empty state | [Figma manage connector](https://mobbin.com/screens/0d9e921c-54bc-426b-933a-ee939bffb8e2) |
| **Supabase** | Connect to project panel (Framework / Direct / ORM / MCP tabs, Client select, Read-only toggle, Feature groups select); Account → Preferences with Connections section | [Supabase connect panel](https://mobbin.com/screens/548812fb-7cfa-4b43-90b8-5145573d14e2) |
| **Cal.com** | Installed Apps empty state; App Store detail (Google Meet: logo, name, publisher, Connect/Disconnect, 1-line description, links); Event-type Apps tab with single toggle + available apps list | [Cal.com app detail](https://mobbin.com/screens/d08ecd60-fd89-41ba-8d72-d75fb2d930e0) |
| **Apollo** | Connected integrations table (3 rows, plain Disconnect) + Available list with short descriptions + Connect; settings secondary sidebar | [Apollo integrations](https://mobbin.com/screens/4d8f6c81-5562-4a49-ae10-49f830806ee7) |
| **Canva** | Your apps list (search, filter, Google Drive Reconnect, Slack, ⋯ menus) | [Canva Your apps](https://mobbin.com/screens/64beb61a-4b8f-4249-98dc-1597da1add43) |
| **Loom** | Workspace Settings → Integrations (Salesforce, Zoom, Google Workspace contacts: logo, name, 2-line description, Learn more, Connect/Upgrade) | [Loom integrations](https://mobbin.com/screens/23d40019-9f42-450b-9d80-f8c3fd3875cd) |
| **Otter.ai** | Apps & Integrations (Slack connected with nested sync row, Salesforce/HubSpot/Zoom rows) | [Otter integrations](https://mobbin.com/screens/670aa621-89da-4567-abfa-a663858b989a) |
| **User Interviews** | Integrations cards (logo, name, 2-line description, Disconnect/Connect, learn more) | [User Interviews integrations](https://mobbin.com/screens/a663fa43-1fbe-4f01-a1cc-3525a6b75e70) |
| **Bolt.new** | Applications modal (Supabase, Netlify, Figma, GitHub cards with Connect) | [Bolt.new applications](https://mobbin.com/screens/fdbfce80-5eff-43fd-97b7-7b1f3acdc85c) |
| **Flodesk** | Integrations list (logo, name, description, toggle or Connect) | [Flodesk integrations](https://mobbin.com/screens/35892c9d-0dd0-42e5-a3bf-250a322df3b4) |
| **7shifts** | Integrations table (single connected row, Connected chip, ⋯) | [7shifts integrations](https://mobbin.com/screens/2964fca2-e7dc-4152-965d-f24da26f76e4) |

**Not found on Mobbin:** GitHub authorized OAuth apps (search returned no web screens). Pattern confirmed from GitHub docs: app name, permissions list ("This application will be able to: …"), and one Revoke button in a simple list. **Railway, Retool:** no useful web screens returned in the same queries; their published patterns (integration tiles with Connect/Manage, service cards) match Linear/Vercel/Cal.com and were not counted toward the 12-product minimum.

---

## 2. Patterns adopted

### 2.1 Header: identity first, one meta line, two actions max
- **Claude / Linear / Cal.com / Vercel:** logo tile + product name + one-line description (or publisher), then at most one primary and one secondary/menu action.
- **Linear:** meta info lives in one compact row ("Enabled by Alex Smith · Apr 7 · Support · Docs"), not spread across multiple cards.
- **Cadelora CD-143:** logo 44px + "Claude Desktop" + `Connected` chip; single meta line "Acme Production · Added by ada@acme.dev · Last used 2 min ago"; right side `Disconnect` (outline danger) + `⋯` overflow. No "Sign-in" chip, no second breadcrumb row, no duplicated workspace/approver/date fields.

### 2.2 Two or three main cards, not a dashboard of cards
- **Linear integration detail:** 2 cards (Connections, Settings). **Zapier app detail:** 1 card (My connections). **Vercel detail:** 1 main card + Details rail. **Cal.com app detail:** 1 info rail + preview.
- **Cadelora CD-143:** 2 left cards (`What Claude Desktop can do`, `Rules & limits` + collapsed `Advanced details`) + 2 right cards (`Connection`, `Recent activity`). Removed: Access & security card, 8-row permission matrix, allowed-actions chip wall, policy & confirmation card, preview & limits card, duplicate ID copy button.
- **Cadelora CD-142:** removed 4 KPI cards, workspace-policy option-card row, and separate Audit & safety card. Now: compact workspace-policy bar, one connections list, one Add connection card. Safety facts live in the list footer.
- **Cadelora CD-147:** removed 4 KPI cards, 8-row × 6-column matrix, duplicate approval-rules / approval-expiry cards, and the Audit card. Now: one grouped actions card with per-action policy selects, one compact approval-window card, one guardrails card, one pending-approvals card.

### 2.3 Grouped permissions with toggles/selects, not matrices or chip walls
- **Claude:** groups tools into "Interactive tools" / "Read-only tools", each with one group-level "Always allow" dropdown; individual tools stay collapsed under the group.
- **Stripe:** permission groups are collapsible rows with the access level (`Read-only`, `Read and write`) right-aligned. Users scan group names, not every scope.
- **Notion agent settings:** each connected app is one row with an access-level dropdown (`Can view`, `Can edit content`, `Read & Write`).
- **Linear coding tools:** one toggle per tool, name + one short helper.
- **Cadelora CD-143:** three plain-English permission groups with toggles: **View** ("Runs, logs, schedules, and usage"), **Run** ("Start runs and batches"), **Manage** ("Replay runs and edit schedules", off). One note line: "Cadelora enforces these permissions. Claude can't access billing, members, or delete anything."
- **Cadelora CD-147:** each action is one row with name + short description + one plain-language policy select (`No approval`, `1 approver`, `2 approvers`, or `Blocked`). Risk/notify/preview columns folded into guardrails or removed.

### 2.4 Progressive disclosure for technical detail
- **Slack:** every settings section is collapsed to a title + one line with `Expand`.
- **Notion:** `Advanced` disclosure (Model, Trusted URLs) is closed by default; Help sits at the bottom as a single row.
- **Claude:** full tool list is nested under tool groups; description paragraph is secondary to the permission controls.
- **Cadelora CD-143:** `Advanced details` collapsed row holds connection ID detail, access key/rotation internals, allowed actions, approval rules, and limits. One line explains what is inside.
- **Cadelora CD-142 / CD-147:** technical scopes and per-action matrices are gone from the primary canvas.

### 2.5 Short helper text (1 line, max 2)
- **ChatGPT app directory:** 3–5 word descriptions ("Edit, style, refine images").
- **Zapier app rows:** name + count + chevron only.
- **Linear toggles:** one sentence explaining the effect, never a paragraph.
- **Cadelora:** every card subtitle/helper is one short sentence. Removed "Applies to all connections unless changed", "Granted = requested, limited by role and policy", "Hidden actions are not shown to the AI app", "Approval requests are single-use and expire after 5 minutes" duplicates, "Each connection gets one workspace and limited permissions", "Every action is logged: allowed, blocked, or waiting" repeated notes.

### 2.6 Action placement and color discipline
- **Apollo / Canva / Zapier:** destructive row action is neutral text or tucked in `⋯`; red is reserved for the confirmation step.
- **Figma / Cal.com / User Interviews:** Disconnect is an outline action near the identity block, not repeated in bright red on every row.
- **Cadelora CD-142:** row actions are neutral ghost `Disconnect` (no red wall); page primary is `Add connection`; `Audit log` is secondary.
- **Cadelora CD-143:** `Disconnect` outline at header right + `⋯` menu; `Revoke` access key is a small outline button inside the Connection card's key block.
- **Cadelora CD-147:** `Save changes` primary + `Audit log` secondary; pending approvals keep `Approve` primary / `Deny` secondary.

### 2.7 Plain-language labels
- Prefer "Connected" / "Disconnected", "Connection", "Access", "What X can do", "Rules & limits", "Advanced details".
- Avoid: "Scope ceiling", "OAuth grant", "Access ID", "confirmation rules", "Parallel waits", "Dry run", "DRY RUN REQUIRED", "Agents can look", "Enforced by Cadelora, never by the AI app".
- Use "Test run" (not dry run), "Disconnect" (not Revoke all), "Expires in 14 min" (not "Valid for 15 minutes" + "Rotates every 30 days" as separate fields).

---

## 3. Before → after simplification summary

| Screen | Before | After |
|---|---|---|
| **CD-142 · AI connections** | 130 text nodes: 4 KPI cards, 4-option policy card row, 7-column table with 2-line scopes + 5 red Revoke buttons, Add connection card + Audit & safety card (3 icon notes + 2 links) | Compact policy bar (title + 1-line helper + select), 5-column connections list with 1-line access + neutral Disconnect, Add connection card (5 provider rows), 1-line footer safety note |
| **CD-143 · Claude Desktop connection** | 157 text nodes: header + 2 meta rows, 4 left cards (Connection details, Access & security, 8-row permission matrix, 9-chip allowed actions), 4 right cards (Policy & approval, Preview & limits, Recent activity, plus 4 confirmation chips) | Header + 1 meta line, 2 left cards (3 permission toggles, Rules & limits with collapsed Advanced), 2 right cards (Connection with copy ID + access key block, 4-line Recent activity) |
| **CD-147 · Approval policies** | 159 text nodes: 4 KPI cards, 8×6 matrix with chips, duplicate rules + expiry cards, 4 right cards (toggles, pending, audit) | 1 grouped actions card (6 rows + blocked row, plain policy selects), 1 approval-window card (segmented 1/5/15 min), 1 guardrails card (3 toggles), 1 pending-approvals card (2 items); audit link in header; 1-line admin note |
| **CD-144 · Storage & artifacts** | Exposed `Advanced: CADELORA_ARTIFACT_BACKEND=archil` + raw endpoint | Raw env var and endpoint removed; single `Advanced settings →` link (P0 from audit 105/109) |
| **CD-145 / CD-146** | Checked | CD-145 already uses "Files" and a clean share modal; CD-146 is dense but developer-appropriate. No structural rewrite. |

---

## 4. Figma verification (2026-12-17)

**Page:** `15 - AI & Infrastructure` (fileKey `xmKy8npbg2D2zKTY3TxlHh`) — 6 frames, ordered by x, no duplicates, all `1440×900`, `y = 0`:

| # | Frame | x | Text nodes (total incl. shell) | Screenshot |
|---|---|---|---:|---|
| 0 | `CD-142 · AI connections` | 0 | 103 | `design/verify-simplify-cd142.png` |
| 1 | `CD-143 · Claude Desktop connection` | 1500 | 88 | `design/verify-simplify-cd143.png` |
| 2 | `CD-144 · Storage & artifacts` | 3000 | 129 | `design/verify-simplify-cd144.png` |
| 3 | `CD-145 · Artifacts` | 4500 | 175 | `design/verify-simplify-cd145.png` |
| 4 | `CD-146 · Sandbox workspace` | 6000 | 112 | `design/verify-simplify-cd146.png` |
| 5 | `CD-147 · Approval policies` | 7500 | 99 | `design/verify-simplify-cd147.png` |

**Checks:**
- Text node reduction: CD-143 157 → 88, CD-147 159 → 99, CD-142 130 → 103 (counts include the shared sidebar/topbar shell, ~45 nodes).
- Overflow audit: 0 text nodes outside frame or parent bounds on CD-142/143/144/147.
- Legacy strings removed from page 15: `CADELORA_ARTIFACT_BACKEND`, `Advanced: https://api.cadelora.dev/ai`, `Advanced: s3.green…archil.com`, `cdlr_ai_`, `Pause queue (soon)`, `DRY RUN`, `Agents can look`, `Granted = requested`, `ALLOWED ACTIONS`, `CONFIRMATION RULES`, `APPROVAL EXPIRY` (left only: CD-146's legitimate `Advanced: working folder /workspace · input up to 100 KiB · output up to 4 MiB each` developer line).
- Every changed screen was screenshotted from Figma and visually inspected at 1440px; chips/buttons/toggles are centered via the shared `chip`/`btn`/`toggle` helpers.
- Source builders: `design/figma/aiinfra-simplify.js` (CD-142, CD-143, CD-144, CD-147).
