# 109 — Settings, Auth, Billing, Portal & Status UI Audit

**Audit date:** 2026-12-16  
**Scope:** Figma pages `03 - Flow 01` (auth/onboarding), `09 - Flow 07` (Usage & Billing), `10 - Flow 08` (Settings), `11 - Flow 09` (Status), `13 - Differentiators A` (portal/settings/actions), `14 - Differentiators B` (spend/schedules/replay/compliance/freshness), `15 - AI & Infrastructure`.  
**Method:** Read-only Figma metadata + 35 representative screenshots, Mobbin screen review (51 screens across ~44 products), real-site token review (20 sites via `research/92-extracted-site-colors.md`), plus the existing Cadelora system/copy docs and design skills. No Figma frames or other files were edited.  
**Companion docs read:** `design/UI-COPY-GUIDE.md`, `design/COLOR-SYSTEM.md`, `research/105-ai-slop-audit.md`, `research/106-customer-portal-mobbin-redesign.md`, `research/92-extracted-site-colors.md`, `research/100-mobbin-auth-refinement.md`, `ui-ux-pro-max`, `high-end-visual-design`, `emil-design-eng`, `accessibility` skills.

---

## 1. Executive summary

Cadelora's visual craft is already strong on individual screens: the monochrome Obsidian system, split auth layouts, billing meters, settings tables, public status page, customer portal, and share-link modal all read like a shipped product rather than a wireframe. The problems are not "make it prettier" problems. They are **system problems**:

1. **The shell and Settings IA drift between pages and even between frames on the same page.** Sidebar items, workspace avatar, tab labels, tab order, and page geometry change across flows. Settings is currently an 11-tab horizontal strip that cannot scale to the sections Cadelora already has.
2. **Billing/settings data contradicts itself across states.** Usage numbers, plan names, seat counts, prices, renewal dates, invitation counts, expiring-key counts, and approval expiries change from screen to screen. This is the highest-trust-risk category in the audit.
3. **Legacy brand and internal strings are still visible.** `CADELORA_ARTIFACT_BACKEND=archil`, `cdlr_ai_...`, `cdlr_live_...` vs `cdlr_live_...`, `eff_...`, `idem_...`, `HTTP 402 (quota_hard_cap_reached)`, `worker-min`, and a `(soon)` placeholder row.
4. **Third-party identity is missing where users expect recognition.** AI connections and SSO screens use generic line icons instead of Claude/OpenAI/Cursor/Gemini/Okta/Entra/Google logos. The auth screens already do this correctly with Google/Microsoft/GitHub, so the system has the pattern.
5. **Density and minimum type size are below the bar set by the portal redesign.** Several tables are 8 columns at ~9–10px effective type. The portal/106 pass explicitly set "no text below 11.5px"; settings/billing/differentiator screens were not brought up to that standard.
6. **Color hierarchy is mostly disciplined, but there are semantic leaks.** Red `Revoke` buttons repeat on every AI-connection row; blue info callouts are used without a token; green "On track" appears at 78% usage with a projected limit breach; green prerequisite checkmarks read as "already done"; maintenance/degraded/partial statuses have no explicit tokens.
7. **Missing settings surfaces:** no Profile/Account, Notifications, Appearance, or personal Security (passkeys/2FA/sessions) page; no workspace logo/avatar in General; no empty/error/loading/saving/validation states for most settings forms.

### Scorecard (1–10, current Figma)

| Area | Score | Why |
|---|---:|---|
| Visual craft on individual screens | 8 | Strong monochrome composition, good cards, clear primary actions on most screens |
| Shell / IA uniformity | 4 | Sidebar items and Settings tabs differ by page and frame |
| Data integrity across states | 4 | Multiple contradictions in usage, plan, dates, counts, expiry |
| Color hierarchy & contrast | 7 | Good token discipline overall; red/blue/green semantics leak |
| Typography & density | 5 | 9–10px table/caption text on dense settings/billing/diff screens |
| Icon / logo system | 6 | Auth provider logos good; AI/SSO provider logos missing; emoji lock used |
| Form & system states | 5 | Happy paths mostly present; validation, loading, empty, disabled states missing |
| Copy / terminology | 6 | Copy guide is excellent; legacy terms and AI-slop tics remain on pages 13–15 |

---

## 2. Research basis

### 2.1 Mobbin screens viewed (51 screens, ~44 products)

All screens below were opened as images, not inferred from titles.

| Category | Products / screens viewed | What was extracted |
|---|---|---|
| Auth | Stripe Sign in; Notion Mail Login; Jira/Atlassian Log in; Aboard Sign in | Provider order and visual weight; passkey/SSO as first-class options; calm canvas vs split proof panel; inline recovery links |
| Onboarding | Navan Checklist setup; Uxcel Onboarding checklist; Gusto Onboarding; Adaline Get Started | Single active step, progress meter, completed vs pending states, "Review" affordance, compact checklist rows |
| Billing / usage | Zapier Billing and usage; Modal Usage and Billing; Midjourney Manage Subscription; Mintlify Usage; PlanetScale Billing; GitHub Budgets and alerts; OpenAI Platform Organization budget | Plan card + meter + reset date; usage/budget controls; alert thresholds; budget table with progress bars; forecast/overage framing |
| Invoices / payment | Fiverr Billing and payments; Uxcel Payment method; Wix Billing history; Mixpanel Billing & Payment; Stripe Invoices; Pitch Checkout; Proton Payment failed; Slite Subscription incomplete | Invoice table hierarchy, status chips, payment method card, failure banner + retry path, plan-state cards |
| Settings / security | Fireflies Developer Settings; Canny API/Webhooks; Attio OAuth/Webhooks; Copilot API/Webhooks; ChatGPT Security; Coinbase Security 2FA; Gemini 2FA methods; Dropbox Dash Security | Secondary settings sidebar; API key reveal/copy; webhook tables; 2FA/passkey rows with status + action; recent session/activity table |
| Notifications | Linear Email notifications; Surfshark Notification settings; Dropbox Notifications; Reddit Settings Email | Grouped toggles with helper copy; channel sections; "manage essential vs optional" framing |
| Empty / loading | Upwork Weekly summary empty; Peerlist Analytics empty; Snowflake Traces & Logs empty; Hotjar Site overview empty | Empty state = title + reason + next action; preserve filters/controls; avoid generic "No data" |
| AI providers / connections | AirOps API Providers; Braintrust AI providers; Apollo Integrations; Cofounder AI Settings | Provider rows with **real logos**, status/configured state, last updated, connect/configure action; connected vs available split |
| Profile / workspace | Loom Workspace Settings; Unify Profile; Twenty Workspace General; Plain General settings | Grouped workspace settings, logo/avatar upload, profile fields, domain rows, danger zone, save/cancel rhythm |
| Status pages | Better Stack Status; Sentry Uptime monitor; OpenAI Platform Service health; AWS Health Dashboard | Calm status hero, 90-day bars, component rows, incident rail, subscribe block, incident history cards |

### 2.2 Real-site reference review

The existing `research/92-extracted-site-colors.md` fetched and parsed shipped CSS tokens from 20 real sites: Linear, Vercel, Temporal, Inngest, Trigger.dev, Hatchet, PlanetScale, Railway, Render, Supabase, Neon, Fly.io, Upstash, Svix, Hookdeck, Lago, Dub, Clerk, Resend, and CodeRabbit. The relevant validation for this audit:

- **Monochrome + one accent is the norm** in mature dev tools (Linear, Resend, Dub, Vercel). Cadelora's Obsidian direction is aligned.
- **Alpha hairlines and two-tier status tokens** are standard (Vercel/Clerk/Dub/Resend/Hookdeck/Supabase). Cadelora has this in `COLOR-SYSTEM.md`; it needs to be applied to every settings/billing component.
- **White-on-black primary buttons** (Dub, Linear, Resend) match Cadelora's primary button treatment.
- **Status semantics are explicit** (`success`, `warning`, `error`, `info`) in Dub/Supabase/Render; Cadelora has success/failed/retry/running/unknown/cancelled but lacks explicit `maintenance`, `degraded`, `partial`, and `info` tokens.

### 2.3 Patterns Cadelora should keep (and amplify)

- Split auth with real product proof (CD-001/002) is stronger than a centered generic card.
- Workspace preview + region radio cards (CD-009) is best-in-class; keep it.
- Passkey/recovery-code flows (CD-007/008) are clear and trustworthy.
- Onboarding step rail (CD-011…016) is the right structure; it needs layout balance and state separation, not a redesign.
- Billing plan + meter + usage-by-queue table (CD-069) is the right information architecture; it needs data binding and less repetition.
- Settings tables (CD-081/084/087) are clean; the navigation around them is the problem.
- Public status page (CD-100…103) is close to shipped quality; it needs token/legend/label polish.
- Customer portal (CD-119/120) and share-link modal (CD-145) are among the strongest screens in the file.
- Data freshness matrix (CD-141) is an excellent pattern; it should be the reference for status/state colors and panels.

---

## 3. Top 20 fixes ranked

| # | Fix | Screens | Exact change |
|---:|---|---|---|
| 1 | **Unify the global shell (sidebar + topbar + workspace switcher) across every flow.** | CD-069…100, CD-109, CD-119…125, CD-126…141, CD-142…147 | One sidebar component: same nav items (`Runs`, `Actions`, `Schedules`, `Batches`, `Queues`, `Workers`, `Sandboxes`), same counts, same workspace avatar/logo tile, same section label y-position, same active state. Today pages 09/10/11 omit Actions/Customers/Approvals/Sandboxes; page 13 adds Customers/Approvals; page 15 adds Sandboxes on some frames but not CD-147; page 10 workspace switcher has no avatar tile while page 13/15 has one. |
| 2 | **Replace the 11-tab Settings strip with a grouped secondary sidebar + canonical IA.** | CD-081…099, CD-121, CD-125, CD-136, CD-140, CD-142…145, CD-147 | Use a 212–240px secondary settings rail (as in Zapier/Attio/Mistral/Linear/Loom/Twenty/Plain). Canonical groups: **Personal** (Profile, Notifications, Appearance, Security), **Workspace** (General, Members, Roles & permissions, SSO, API keys, Webhooks, AI connections, Approval policies, Storage & files, Customer portal, Data & privacy, Compliance, Incident tools, Audit log), **Billing** stays under Usage & billing. Remove duplicate `Agent access` (CD-136) by folding it into `AI connections`; standardize `Roles & permissions`, `Single sign-on (SSO)`, `Files` (not `Artifacts`), `Spend limits` (not `Spend controls`). |
| 3 | **Fix billing data contradictions across state variants.** | CD-069, CD-070, CD-071, CD-072, CD-073, CD-075, CD-077, CD-098 | Bind all values to one state model: CD-070 right rail still says `19,530 min` while meter says `17,500`; CD-071 says `18,000 worker-minutes projected over remaining 8 days` while already at `21,250`; CD-075 says active until `Dec 28, 2026` while CD-073/CD-077 say next invoice `Feb 1, 2026`; CD-077 sidebar stays `Pro` after Team upgrade and history includes `Team — prorated upgrade`; CD-098 plan card says `$240/month · 12 of 20 seats · renews 1 Jan 2027` vs Pro `$49 · 5 seats · renews Feb 1, 2026`; CD-126 forecast is `November 2026` vs billing cycle February 2026. |
| 4 | **Remove legacy brand/internal strings and placeholders from visible UI.** | CD-011, CD-016, CD-072, CD-109, CD-132, CD-142, CD-144, CD-145, CD-147 | `CADELORA_ARTIFACT_BACKEND=archil` (CD-144) → delete; `cdlr_ai_...` (CD-142) → `cdlr_ai_...` or masked; `cdlr_live_...` (CD-011) → `cdlr_live_...`; `eff_...` (CD-109) → `act_...`; `idem_...` (CD-132) → `req_...`; raw `HTTP 402 (quota_hard_cap_reached)` (CD-072) → `Details`/docs; `Pause queue (soon)` (CD-147) → remove row; `worker-min`/`WORKER-MIN` → `worker minutes`/`Worker min`; `jobs` in CD-126/127 → `runs`. Add a visible-UI allowlist lint in the build process. |
| 5 | **Add real third-party logos for AI providers and identity providers.** | CD-003, CD-092, CD-093, CD-121, CD-142, CD-143 | Replace generic line icons with approved marks: Claude/Anthropic, ChatGPT/OpenAI, Cursor, Codex, Gemini; Okta, Microsoft Entra ID, Google Workspace, OneLogin. Use 20px marks inside 32–36px icon tiles (full color on dark/light where contrast allows, monochrome fallback for disabled states). Keep the good Google/Microsoft/GitHub treatment from CD-001/002. |
| 6 | **Fix layout collisions and visual bugs.** | CD-001, CD-076, CD-077, CD-095, CD-121 | CD-077: `Export CSV`, `Manage billing in Stripe →`, and the white `Change plan` button overlap/clip at the top right — move Export CSV into the invoice table toolbar and keep two header actions max. CD-076: the `Daily spike alert` toggle overlaps the label text (the "Da" is hidden) — use a flex row with 12px gap and `flex-wrap`. CD-001: remove stray lowercase `running` text next to the `Running` chip. CD-095: remove stray dots next to the `Exports` card title. CD-121: increase radio matrix hit areas to at least 24px (44px preferred). |
| 7 | **Raise minimum type size and reduce table density.** | CD-069, CD-091, CD-126, CD-128, CD-134, CD-136, CD-140, CD-142, CD-145 | Set a hard floor of 11.5px for body/caption and 12.5px for table cells. Reduce 8-column tables: CD-091 move `IP address`/`Interface` into a row detail drawer; CD-145 move `Storage`/`Region`/`Integrity` into a file details drawer; CD-142 move `Access key` to a copyable details cell; CD-126/140 split dense cards or move secondary metadata into drawers. Use 44–48px row heights, sticky headers, and 2-line row patterns where needed. |
| 8 | **Clean up color hierarchy and semantic color use.** | CD-069, CD-070, CD-092, CD-125, CD-142, CD-145, CD-147 | CD-142: five red-outline `Revoke` buttons pull the eye from the table — make row actions neutral/ghost and reserve red for the confirm dialog or hover/focus state. Replace blue info callout fills (CD-125, CD-145, CD-147) with neutral sunken panels or a documented `--status-info` token; blue should remain the focus-ring accent. CD-069/070: `On track` green chip is wrong when forecast crosses 100% — use amber `At risk` / `Limit projected`. CD-092: prerequisites use green checkmarks as if completed — use neutral requirement bullets. Add `--status-maintenance`, `--status-degraded`, `--status-partial`, and policy-chip mapping tokens. |
| 9 | **Fix auth/onboarding flow details and counts.** | CD-001, CD-007, CD-009, CD-010, CD-011, CD-016 | CD-001: password checklist needs unmet/weak states, not only all-green; unify provider order with CD-002 (`Google, Microsoft, GitHub` vs `Google, GitHub, Microsoft`). CD-007: remove duplicate dismissal (`Skip for now` top-right + `Not now` button + `Don't ask again` link) — keep one primary skip + one secondary preference. CD-009: remove duplicate `Signed in as… / Switch account` under the CTA (already top-right). CD-010: header says `4 members · 3 invited` but roster shows 2 invited; form pre-fills `maya@northwind.dev` who is already an active member — fix counts and prefill only uninvited emails. CD-011: shows `Create key` button and revealed key/callout simultaneously (pre-create and post-create states collide); split into two states and balance the 1440 layout. CD-016: eyebrow still says `STEP 5 OF 5 · COMPLETE` while all 5 steps are complete; key prefix differs from CD-011. |
| 10 | **Fix billing flow continuity and modal/drawer polish.** | CD-072, CD-073, CD-075, CD-077, CD-079 | CD-072: remove raw `402` bar from primary canvas; `Cancel workspace` should not be promoted under "What still works"; there are two `Upgrade to Team` CTAs plus `Add 5,000 min` — keep one primary (Upgrade), one secondary (Add minutes), one tertiary link. CD-073: modal has ~250px of dead space below the summary — tighten height or add a compact plan comparison. CD-075: align dates/plan state with CD-073/CD-077; say `150,000 worker-minutes included` not `available now` if usage already exists. CD-077: clarify `Paid in 2026` (2 invoices in 2026, $91.27) vs 7 total invoices; add a progress/spinner state to `Generating…`. CD-079: reduce duplicate `Update payment method` (banner + card) to one primary path. |
| 11 | **Add complete form/system states to settings and billing.** | CD-081…099, CD-121, CD-125…127, CD-142 | Every settings form needs default, focused, dirty, saving (`Saving changes…`), saved (receipt/toast + link), validation error (inline + error summary), disabled, and permission-forbidden states. Disable `Save changes` until dirty (CD-095/144 currently show active Save with no changes). Add empty states for Members, API keys, Webhooks, Audit log, Invoices; add loading skeletons that preserve layout. Add `aria-invalid`/`aria-describedby`, focus first error, and `aria-live` for save/test results. |
| 12 | **Add missing settings pages and workspace identity.** | Settings IA; CD-098; CD-081 | Add **Profile/Account** (avatar, name, email, timezone, language), **Notifications** (email/in-app/Slack, grouped toggles + helpers, digest cadence), **Appearance** (theme), **Security** (passkeys, 2FA, recovery codes, active sessions, sign out all), and **Workspace General** with workspace logo/avatar upload. CD-098 currently has name/slug/region/ID/owner but no logo/avatar and no entry in the tab row on other settings pages. |
| 13 | **Fix numeric/table alignment and scanability.** | CD-069, CD-077, CD-079, CD-119, CD-126, CD-128, CD-134, CD-142, CD-145 | Right-align money, counts, percentages, and durations; use `font-variant-numeric: tabular-nums`; align headers with cell edges; keep IDs monospace and truncated in the middle with a copy affordance. CD-077 invoice `AMOUNT` column is left-aligned; CD-079 same; CD-119 `Cost` is left-aligned; CD-126 `CURRENT USE` bars/percent need consistent right alignment; CD-142 `LAST USED` relative times should be right-aligned or consistently left with fixed column. |
| 14 | **Fix settings/billing counts and placeholder data.** | CD-081, CD-084, CD-126, CD-137, CD-142 | CD-081 `3 invitations pending` vs 2 `Invited` rows and `15 of 25 seats used` vs 6 active rows; CD-084 `2 keys expire within 30 days` but only `CI deploy pipeline` expires in 17 days (the other expired 3d ago); CD-142 `ACTIVE CONNECTIONS 4` vs `5 of 5 shown` / 5 rows; CD-137 request header `expires in 3h 12m` vs right rail `Window expires in 3h 56m`; CD-126 abbreviated owner names `Musa A.`, `Lena K.`, etc. Use one fixture/source of truth per flow. |
| 15 | **Improve destructive/read-only state handling.** | CD-099, CD-080, CD-142, CD-086, CD-097/098 | CD-099: `Bulk action`, `Run a task`, and row checkboxes still look enabled during read-only support session; disable/hide them with a visible reason and tooltip, and keep the banner + toast. CD-080: replace emoji 🔒 with line icons; clarify `API keys (read-only)` in the locked list. CD-142: move red Revoke into a row menu/confirm; show one destructive action per row at most. CD-086/097/098 typed confirmations are good; align labels to `Revoke key`, `Erase 3,412 runs`, `Delete Acme Production`. |
| 16 | **Rewrite remaining AI-slop/trust-tics and terminology.** | CD-126, CD-127, CD-136, CD-137, CD-140, CD-141, CD-147, CD-129, CD-133 | Replace: `Set a limit before the bill arrives. Running jobs finish; new work follows your rules.` → `Set a limit on worker minutes. Running runs finish; new runs follow these limits.`; `Agents can look. A person approves every change.` → `AI connections can read this workspace. Changes need a person's approval.`; `Evidence for your controls, generated from real activity.` → `Compliance evidence generated from this workspace.`; `Enforced by Cadelora, never by the AI app` → `Cadelora enforces these rules, not the AI app.`; `DRY RUN REQUIRED` → `Test run required`; `Nothing shifts without notice.` → `Clocks change twice in the next 12 months. Runs that can't happen are skipped.`; `We don't guess a state.` → `Source unreachable. Last known values are shown.`; `Approvals don't expire silently.` → `If anything changes, the request expires and nothing runs.` Also unify `Needs a check` / `Needs review` / `Needs attention`; `Retry` vs `Replay`; `Two-step sign-in` vs `Passkey required`; `Spend controls` vs `Spend limits`; `Artifacts` vs `Files`. |
| 17 | **Fix accessibility fundamentals.** | All target pages, especially CD-081…099, CD-100…103, CD-121, CD-142…147 | Add programmatic labels to placeholder-only inputs (CD-100 subscribe email); real `tablist`/`tab` semantics with arrow-key support for settings tabs (or replace with sidebar links); `fieldset`/`legend` + radio groups for CD-121 visibility matrix; 24×24 minimum targets (44×44 preferred) for tabs, pagination, threshold chips, matrix radios, copy icon buttons; visible `:focus-visible` ring using `--focus` (2px + 2px offset); aria-labels on icon-only buttons; skip link; `aria-live="polite"` for toasts/test results; respect `prefers-reduced-motion`. |
| 18 | **Apply motion/interaction polish consistently.** | Tabs, modals/drawers (CD-073, CD-127, CD-145), toasts (CD-099), popovers/selects | Use the documented curves/timings: 120ms hover, 150ms micro, 200ms control, 280ms overlay; buttons `:active { transform: scale(.97) }` over 100–160ms `cubic-bezier(.23,1,.32,1)`; popovers/selects `transform-origin: var(--transform-origin)` 150–250ms; modals/drawers enter 280ms `cubic-bezier(.32,.72,0,1)`, exit faster ~200ms; modals scale from `.97` + opacity, never `scale(0)`; toasts use transitions not keyframes, 5s countdown bar pauses on hover/focus; no animation on keyboard-initiated tab/command actions. |
| 19 | **Fix portal/customer-facing leakage and polish.** | CD-119, CD-120, CD-121, CD-122 | CD-119: remove or relabel internal `Cost` per run and `$500.00 monthly limit` (customer-facing usage should not expose Cadelora's internal spend limit); rename `Needs attention` → `Needs review` per guide; fix `receipt_rcpt_3a9f.pdf` double prefix; replace initial-only customer logo tile with real uploaded logo or neutral mark. CD-120: `Provider reference msg_8821ac` is internal — move to details or label `Reference`. CD-121: three duplicate preview actions (`Preview as customer` header, `View as customer` preview card, `Preview as customer →` bottom) — keep header primary + preview card link; remove bottom duplicate. CD-122: add create-link loading/error states and copy confirmation; support custom expiry beyond presets if backend allows. |
| 20 | **Polish the public status page.** | CD-100, CD-101, CD-102, CD-103 | Add a visible label for the subscribe email input (placeholder-only today); add a legend/tooltip for uptime bar ticks (green/amber/red/grey) and aria-labels per bar; explain the dark/empty portion of the `Status page` bar in CD-100; use one service name in incidents (`New runs` vs `Run ingestion` vs `Runs API`) and map it to console names; remove `No data has been lost.` trust line (CD-102) → `Runs stay queued and start when service returns.`; add explicit `--status-maintenance` token for CD-103. |

---

## 4. Per-page findings

Severity: **P0** = trust/consistency/blocker on a key screen; **P1** = noticeable quality gap; **P2** = polish.

### 4.1 Page 03 — Flow 01: Auth, SSO, MFA & Onboarding

**Strengths:** Split auth with real product proof is strong; social buttons use real provider logos; focus state on CD-001 password is clear; CD-004 OTP boxes, CD-007 passkey device list, CD-008 recovery codes, CD-009 workspace preview, and CD-010 roster/invite card are all well composed.

| Screen | Severity | Finding | Actionable fix |
|---|---|---|---|
| **CD-001 · Sign up** | P1 | Stray lowercase `running` text node appears next to the `Running` status chip in the preview run list. | Delete the duplicate text node; keep only the `Running` chip. |
| **CD-001 · Sign up** | P1 | Password checklist shows only all-green passed rules; no unmet/weak state. Provider order (`Google, Microsoft, GitHub`) differs from CD-002 (`Google, GitHub, Microsoft`). | Add neutral/unmet states + strength summary; use one provider order across CD-001/002 (recommend `Google, Microsoft, GitHub`). |
| **CD-001 · Sign up** | P2 | `Already have an account? Sign in` sits top-right in the proof panel, detached from the form column on narrow layouts. | Keep contextual link top-right but also place a small `Sign in` text link directly under the primary CTA. |
| **CD-002 · Sign in** | P2 | Strong screen; right proof panel heading wraps to 2 lines (`Your runs kept moving while you / away.`) and trust names are plain text. | Tighten heading to one line or intentional 2-line break; style trust names as consistent wordmarks rather than body text. |
| **CD-002 · Sign in** | P2 | `Device verification keeps your account secure · SOC 2 Type II` is very small/low-emphasis. | Raise to 12px muted or remove; security claim should not be the least readable line. |
| **CD-003 · Enterprise SSO** | P1 | Right panel lists `Okta`, `Microsoft Entra ID`, `Google Workspace`, `OneLogin` as plain text pills without provider marks. | Add real IdP logos in pills or small logo tiles; keep the left domain discovery card. |
| **CD-004 · Verify email** | P2 | Good OTP flow; no `Open Gmail` / `Open Outlook` deep link or "check spam" adjacent helper. | Add optional mail-app deep links (Mobbin: Coda/Felt pattern) and keep resend countdown. |
| **CD-005 · Reset password** | P2 | Email preview is a nice touch; `WHAT TO EXPECT` + email preview + helper is slightly over-explained. | Keep preview; shorten right-rail step copy to one line each. |
| **CD-006 · Two-factor authentication** | P2 | Centered layout works; `Use a passkey instead / Use a recovery code instead / Lost your device?` is a dense link row. | Separate primary fallback (`Use a passkey instead`) from secondary links; ensure 24px target spacing. |
| **CD-007 · Add a passkey** | P1 | Duplicate dismissal: `Skip for now` top-right, `Not now` secondary button, and `Don't ask again on this device` link. | Keep `Not now` as primary dismissal; make `Don't ask again on this device` a checkbox or secondary link; remove top-right duplicate or make it the same action. |
| **CD-008 · Recovery codes** | P2 | Good 2-column mono codes + Copy/Download/Print; warning callout is clear. | Add explicit copy/download success feedback states; ensure `I've saved my codes` remains disabled until a save action or confirmation. |
| **CD-009 · Create your workspace** | P1 | `Signed in as alex@northwind.dev · Switch account` appears both top-right and under the CTA. | Remove the footer duplicate; keep top-right account context. |
| **CD-009 · Create your workspace** | P2 | Region cards are strong; selected border is clear. | Add latency or compliance hint per region if available (`~20 ms from EU`, data residency), keep the immutability note. |
| **CD-010 · Invite teammates** | **P0** | Header says `4 members · 3 invited`; roster shows 4 members with only 2 `Invited` (Jordan, Priya). Left form pre-fills `maya@northwind.dev`, who is already an active member in the roster. | Fix counts to match roster; prefill only uninvited emails; validate duplicate/active-member invites inline. |
| **CD-010 · Invite teammates** | P1 | Email rows look like text fields without visible remove `×` affordance; role dropdowns are compact. | Add explicit remove buttons with 24px targets; add inline validation for invalid/duplicate emails and seat limit. |
| **CD-011 · Onboarding 1 — Create API key** | **P0** | Screen shows the `Create key` button and the revealed key + `Copy this key now` callout at the same time; pre-create and post-create states are merged. | Split into state A (name + Create key) and state B (revealed key + copy + Continue); replace/disable Create key after success. |
| **CD-011 · Onboarding 1 — Create API key** | P1 | Key prefix `cdlr_live_...` contradicts `cdlr_live_...` on CD-016/084/085. | Use `cdlr_live_...` consistently. |
| **CD-011 · Onboarding 1 — Create API key** | P1 | Main card is ~500px wide in a 1440 canvas with a large empty right half; sidebar + card feel left-heavy. | Center the card in the available area or add a compact right rail (quickstart steps, "what this key can do", docs link) to balance 1440. |
| **CD-012…015 · Onboarding 2–5** | P1 | Same left-heavy layout/dead space as CD-011. CD-013 waiting state, CD-014 live output, and CD-015 webhook payload are otherwise clear. | Apply the same balanced onboarding shell; keep one primary action per step; add `Back` where a previous step can be revisited. |
| **CD-016 · Onboarding complete** | P1 | Eyebrow still says `STEP 5 OF 5 · COMPLETE`; completion is repeated in top-right (`All 5 steps complete`), left rail (`5 of 5 complete`), and card. Key example `cdlr_live_7f3k…c21a` differs from CD-011. | Eyebrow → `SETUP COMPLETE`; keep top-right `Go to Runs` and left progress only; unify key prefix/example. |

**Cross-screen auth/onboarding:** Auth screens use a centered 440px column for utility steps and split layout for account steps, which matches Mobbin patterns. Keep that split. The biggest visual gap is onboarding balance (CD-011…015), not auth.

---

### 4.2 Page 09 — Flow 07: Usage & Billing

**Strengths:** CD-069 has a strong plan card + meter + usage-by-queue table + worker-minute explainer; CD-077 invoice summary cards + table are clear; CD-079 past-due timeline is excellent; CD-072/080 state banners are direct and useful.

| Screen | Severity | Finding | Actionable fix |
|---|---|---|---|
| **CD-069 · Usage overview** | **P0** | `On track` green chip appears at 78% used while forecast says limit reached Jan 29 (in about 2 days). Also `Resets Feb 1 · 8 days left` implies Jan 24, making Jan 29 ~5 days away, not 2. | Use amber `At risk`/`Limit projected` when forecast crosses 100%; compute `in about X days` from the same current date as `8 days left`. |
| **CD-069 · Usage overview** | P1 | `What is a worker-minute?` card repeats on CD-069/070/073/078; `View usage docs` + `Estimated next invoice is charged…` duplicate helper. | Keep one inline definition/tooltip and one docs link; remove repeated helper from every billing screen. |
| **CD-069 · Usage overview** | P1 | Table header `WORKER-MIN` abbreviates the product unit inconsistently with `worker-minutes` in prose. | Use `Worker min` in compact table headers and `worker minutes` in prose (one abbreviation only). |
| **CD-070 · Meter at 70%** | **P0** | Right rail says `Used this cycle 19,530 min` while the meter says `17,500 of 25,000 (70%)`. `On track` again conflicts with `reach the limit on Jan 29 (in about 2 days)`. | Bind right-rail values to the same state object as the meter; change status chip to match forecast. |
| **CD-071 · Meter at 85%** | **P0** | Right rail/projection copy says `18,000 worker-minutes projected over the remaining 8 days` while already at `21,250`; reads as if total projected is lower than current usage. | Rewrite as `18,000 more worker-minutes projected over the remaining 8 days` or show projected total at reset. |
| **CD-072 · Limit reached (402)** | **P0** | Bottom bar exposes `Advanced: API requests return HTTP 402 (quota_hard_cap_reached)…` on the primary canvas. `Cancel workspace` is listed under `AVAILABLE` in a limit-reached state. `Upgrade to Team` appears twice (banner + right card) plus `Add 5,000 min`. | Move HTTP/error contract to a developer-details link/docs; remove `Cancel workspace` from `What still works`; one primary `Upgrade to Team`, one secondary `Add 5,000 min`, one link `View usage`. |
| **CD-073 · Change plan — proration** | P1 | Modal has ~250px of dead space below the summary before footer buttons; `Change payment method` is a floating text link mid-modal. | Tighten modal height or add a compact plan comparison/benefits block; make `Change payment method` a clear secondary link/button near payment summary. |
| **CD-074 · Checkout waiting** | P2 | Good waiting state; `Open billing ↗` is clear. | Add slow-state copy after 10s (`Still confirming. Check your connection or open billing.`) per UI copy guide. |
| **CD-075 · Checkout success** | **P0** | `Your plan is active until Dec 28, 2026` / next invoice `Dec 28` contradicts CD-073 `Next invoice · Feb 1, 2026` and CD-077 `Due Feb 1, 2026`. `150,000 worker-minutes available now` may overstate if usage already exists this cycle. | Align billing period dates with CD-073/077; say `150,000 worker-minutes included this cycle` or show remaining. |
| **CD-076 · Spend limit settings** | **P1** | The `Daily spike alert` toggle overlaps the label text (`Da` hidden) in the alert row. Threshold chips `70% 85% 95%` look like static chips with unclear selected state. | Use a flex row with gap/wrap for the spike alert; make threshold chips checkable toggles with visible selected/unselected states and ≥24px targets. |
| **CD-076 · Spend limit settings** | P1 | Right rail repeats the main radio-card explanations (`How limits work`, `Guardrails`) and adds a third summary card; main column + rail are redundant. | Keep `Estimated overage` in rail; collapse `How limits work` to 2 lines or tooltip; move audit-log guardrail note to a single helper line. |
| **CD-077 · Invoices** | **P0** | Top-right `Export CSV`, `Manage billing in Stripe →`, and the white `Change plan` button overlap/clip; the white button is cut off at the frame edge. | Header actions: keep `Change plan` primary + `Manage billing in Stripe` secondary; move `Export CSV` into the invoice table toolbar. |
| **CD-077 · Invoices** | P0 | Plan state contradicts flow: sidebar says `Pro`, `Next invoice $49.00 · Pro monthly`, but history includes `INV-2042 · Team — prorated upgrade` and `Paid in 2026 $91.27` / `2 invoices` while 7 invoices are listed. | Use one post-upgrade state (Team) with matching next invoice/date; label summary as `2 invoices in 2026 · $91.27` (or `7 total invoices`). |
| **CD-077 · Invoices** | P1 | `AMOUNT` values are left-aligned; `PDF` column `Generating…` is amber text without spinner/progress. | Right-align amounts with tabular-nums; add spinner + `Generating PDF…` with disabled download state. |
| **CD-078 · Top-up** | P2 | Pricing math is consistent ($10=2,500; $25=6,250; $50=12,500). `Secure checkout by Stripe` is plain text with no Stripe mark. | Add small Stripe wordmark/mark; keep `Minutes are added as soon as payment succeeds.`; add processing/error states. |
| **CD-079 · Past due (grace)** | P1 | `Update payment method` appears in banner and payment card; `Recent invoices` amounts left-aligned. | Keep banner CTA as primary; make card link secondary/ghost or remove; right-align amounts. Timeline itself is strong. |
| **CD-080 · Restricted mode** | P1 | Locked features use emoji `🔒`; `API keys (read-only)` is confusing in the locked list. | Replace emoji with line lock icon; clarify `API keys` / `Read-only access`; keep `Locked module preview — Runs` table. |

---

### 4.3 Page 10 — Flow 08: Settings

**Strengths:** Individual tables are clean and information-rich: Members, API keys, Webhooks, Audit log, SSO domain verification, and Data & privacy all have clear card structure, status chips, and primary actions. The modal/drawer confirmations for API key reveal/revoke and erasure are strong.

**Structural problem:** Settings is presented as a horizontal tab strip whose label set and order change between frames. This is the main reason the page feels less finished than the rest of the product.

| Screen | Severity | Finding | Actionable fix |
|---|---|---|---|
| **Settings tabs (CD-081…099)** | **P0** | Tab labels/order differ: CD-081 has `Members, Roles & permissions, API keys, Webhooks, Audit log, SSO, Data & privacy`; CD-091 has `General, Members, Roles, API keys, Webhooks, Audit log, SSO, Data & privacy`; CD-121/125 append `Customer portal` / `Approval policies`; CD-136 has `Members, Roles & permissions, API keys, Webhooks, Audit log, SSO, Data & privacy, Agent access, Compliance, Incident tools`; CD-142/147 have `General, Members, Roles, API keys, Webhooks, AI connections, Approval policies, Storage & artifacts, Audit log, SSO, Data & privacy` (11 tabs). | Replace with a grouped secondary settings sidebar; one canonical label/order; `Roles & permissions`, `Single sign-on (SSO)`, `Files`, `AI connections`, `Spend limits`. |
| **CD-081 · Members** | **P0** | Header says `15 of 25 seats used · 3 invitations pending`, but table shows 6 active + 2 invited rows (no pagination/result count). | Reconcile counts with the visible roster or add `Showing 8 of …` + pagination; show pending invitations separately if not in table. |
| **CD-081 · Members** | P1 | Role pills (`Owner`, `Admin`, `Developer`, `Billing`) look like editable inputs but have no chevron/affordance; `2FA` column is plain text. | Make role a clear dropdown/button or a non-interactive chip; add small key/phone icons next to `Passkey`/`Authenticator` for scanning. |
| **CD-081 · Members** | P1 | `Invited` rows show `Resend` + overflow, active rows only overflow; fine, but invite expiry note is far below table. | Keep inline expiry note; add `Revoke invite` in overflow; ensure 24px target for `Resend`. |
| **CD-082 · Invite member** | P1 | Drawer structure is good (emails, role, queue access, 2FA toggle, message, seats remaining). No validation/duplicate/seat-limit/error states; email chips need clear remove affordance. | Add inline validation (invalid email, already member, seat limit), loading button `Sending 2 invitations…`, and remove `×` on chips. |
| **CD-083 · Roles & permissions matrix** | P2 | Dense 6-role × 14-permission matrix is readable but `Release mgr` is abbreviated; checkmarks/`—` need accessible labels. | Use `Release manager`; add `aria-label` (`Allowed`/`Not allowed`) or legend; sticky first column + header on scroll. |
| **CD-084 · API keys** | **P0** | Banner says `2 keys expire within 30 days`, but table has only `CI deploy pipeline` expiring in 17 days (Production 60d, Billing 124d, one expired 3d ago). | Correct count to 1, or change threshold to include expired keys with clearer wording (`1 expires soon · 1 expired`). |
| **CD-084 · API keys** | P1 | `Key permissions` card shows static chips (`Runs: read`, `Runs: write`, `Workers: register`) unrelated to a selected key; `Recommended rotation` 90-day policy vs Production key 60 days. | Tie permissions to selected row or label as example; clarify rotation policy vs expiry. |
| **CD-085 · API key one-time reveal** | P2 | Modal is clear: full key, copy, quick start, checkbox, Create another/Done. | Ensure focus trap, ESC guard, copy success feedback; keep prefix `cdlr_live_...`. |
| **CD-086 · API key revoke confirm** | P2 | Strong destructive pattern: key summary, impact (`14 connected workers lose access within ~30s`), typed key name. | Keep; ensure destructive button is last/right and disabled until typed name matches; add loading state. |
| **CD-087 · Webhooks** | P1 | Strong: 4 KPI cards, endpoint table, failing row highlight, delivery health bars, signing secret. Chart has no legend/tooltips; endpoint rows could use service icons (Slack/PagerDuty). | Add bar legend/tooltip (`succeeded`/`failed`) + aria-label; optional service marks in endpoint rows; keep. |
| **CD-088 · Create webhook** | P1 | Form structure is good (endpoint, events, delivery, payload, signature). No validation/loading/test state; HMAC snippet is long for a primary form. | Add inline URL validation, test-event result state, loading; move full HMAC example behind docs link. |
| **CD-089 · Webhook deliveries** | P2 | Detail drawer is information-rich; raw `502 Bad Gateway`, `x-request-id`, body are appropriate for developer delivery detail but should be collapsed by default. | Collapse response body/headers; keep `The endpoint closed the connection before responding.` as plain explanation. |
| **CD-090 · Webhook test ping** | P2 | Good test state (`Delivered · 200 OK in 184 ms`); response headers block is dense/tiny. | Collapse headers; add `Copy response` affordance. |
| **CD-091 · Audit log** | **P1** | 8 columns (`TIME, ACTOR, ACTION, TARGET, BEFORE → AFTER, INTERFACE, IP ADDRESS`) at ~9–10px effective type; filter row has 5 dropdowns + search; pagination tiny. | Raise type; move `Interface`/`IP address` to row details; use `More filters` for secondary filters; 44px rows, sticky header; keep event code in mono under plain action. |
| **CD-092 · SSO — domain verify** | P1 | Right rail `Before you start` uses green checkmarks for prerequisites that are requirements, not completed actions. IdP logos missing. | Use neutral requirement bullets/icons; add Okta/Entra/Google logos in provider steps; keep stepper. |
| **CD-092 · SSO — domain verify** | P2 | `Check now` primary white, `Copy record` secondary, `Open DNS instructions` link; good. Recent checks table is compact. | Add copy-success state and `Last checked` live region; ensure DNS record values are monospace/copyable. |
| **CD-093 · SSO — provider config** | P1 | Dense but appropriate for admin config; provider card lacks Okta logo; `Saved as draft` state is good. | Add provider logo; group `Service provider details` / `Identity provider details` with clearer section spacing; ensure 11px floor. |
| **CD-094 · SSO — test sign-in** | P2 | Success state is clear; `Assertion ID` raw in advanced line. | Keep raw assertion in a collapsible `Technical details` row; add `Run again` loading state. |
| **CD-095 · Data & privacy** | P1 | Two stray dots appear immediately right of the `Exports` card title. `Save changes` is active white even though `Saved 2 hours ago` and no dirty state. | Remove stray dots; disable Save until dirty or show `3 unsaved changes`; add dirty indicator. |
| **CD-095 · Data & privacy** | P2 | 3 KPI cards + retention card + erasure card + exports table is dense but well organized; `Preparing 64%` chip has no progress bar. | Add thin progress bar or spinner inside the status cell; keep `~40s left` helper. |
| **CD-096/097 · Erasure dry-run/confirm** | P2 | Excellent consequence-first pattern: preview chip, counts, keep/delete table, typed workspace name, receipt note. | Keep; ensure `Erase 3,412 runs` button is disabled until both typed name and checkbox are satisfied; add loading state. |
| **CD-098 · Delete workspace** | **P0** | `Plan & billing` card says `Pro · Active · 12 of 20 seats used · Renews 1 Jan 2027 · $240/month`, contradicting Pro `$49/mo · 5 seats · renews Feb 1, 2026` on CD-069. Also no workspace logo/avatar upload. | Reconcile plan/seat/price/renewal data; add workspace logo/avatar upload and `General` entry in settings nav. |
| **CD-098 · Delete workspace** | P2 | Danger zone + typed confirmation + retention note are strong. | Ensure `Delete workspace` modal uses same confirmation pattern as CD-097; add `Export data first` secondary. |
| **CD-099 · Break-glass banner** | **P1** | Banner and toast are clear, but `Bulk action`, `Run a task`, and row checkboxes still look enabled in read-only mode. | Disable/hide all mutating controls, show tooltip `Unavailable in read-only support session`; keep row lock icons and audit note. |

---

### 4.4 Page 11 — Flow 09: Status

**Strengths:** Best-executed public surface in the audit. Calm hero, single green banner, uptime bars, component table, subscribe card, recent incidents, and incident history cards all fit a calm status page. CD-102 outage state uses red hero/banner/chips well.

| Screen | Severity | Finding | Actionable fix |
|---|---|---|---|
| **CD-100 · Status — operational** | P1 | `Subscribe to updates` email input has only placeholder `you@company.com`, no visible label. | Add visible `Email address` label (or `aria-label` + persistent helper) and error/success state. |
| **CD-100 · Status — operational** | P1 | Uptime bars have no legend/tooltips; the `Status page` bar has a long dark/empty section before green blocks with no explanation. | Add legend (`Operational / Degraded / Outage / Maintenance / No data`), hover tooltips with date + uptime, and label the no-data period. |
| **CD-100 · Status — operational** | P2 | Component rows repeat `Operational` + percentage; strong but slightly repetitive. | Keep; maybe show only non-operational chips expanded and collapse healthy rows into one `All 7 components operational` summary? Optional; current is acceptable. |
| **CD-101 · Status — degraded** | P1 | Incident naming differs between banner (`Degraded performance — New runs`), incident history (`Elevated API latency in us-east-1`), and component (`New runs` degraded). | Use one incident title consistently; map component names to console names (`Runs`, `Queues`, `Workers`). |
| **CD-101 · Status — degraded** | P2 | Good `Investigating` chip + `next update in 15 min`; ensure `Investigating` uses a distinct amber/in-progress token. | Add `--status-degraded`/`--status-investigating` mapping; keep red for major outage only. |
| **CD-102 · Status — incident** | P1 | Trust line `No data has been lost.` is an unsupported reassurance in a major outage. | Replace with behavior: `Runs stay queued and will start when service returns.` |
| **CD-102 · Status — incident** | P2 | Strong red treatment; component `API` degraded + `New runs` major outage; incident history card uses `Run ingestion delays` vs banner `New runs & API`. | Align names; keep `Identified` status chip and next update. |
| **CD-103 · Status — maintenance** | P1 | `Under maintenance` chip has no dedicated token in `COLOR-SYSTEM.md`; maintenance color is undefined. | Add `--status-maintenance` (recommend `#8FB4E8` running-blue or a neutral violet/steel distinct from degraded amber) and document in color system. |
| **CD-103 · Status — maintenance** | P2 | Good copy (`No action is needed on your side`, `Queued runs resume automatically`). | Keep; add maintenance to legend/tooltips; use same component name as console. |

---

### 4.5 Page 13 — Differentiators A: Portal / Settings / Actions

**Strengths:** CD-109 Actions table is well structured; CD-119 portal is visually excellent and the right rail balances the page; CD-121 portal settings has a strong sticky save bar and live preview; CD-125 approval policies is clean two-column editing; CD-122 share modal is strong.

| Screen | Severity | Finding | Actionable fix |
|---|---|---|---|
| **CD-109 · Actions — Needs a check** | P1 | Sidebar adds `Customers` and `Approvals` not present on pages 09/10/14; IDs are `eff_...`; copy uses `Needs a check` vs guide `Needs review`. | Use canonical sidebar; `act_...` IDs; standardize `Needs review` (or update guide if `Needs a check` is chosen); keep table/action button pattern. |
| **CD-110/111/112/113 · Actions detail/dialogs** | **P0** | Prior audit 105 flags raw `fencing_token`, `control_epoch`, `eff_...` IDs, dense proof timeline + three right-rail panels; current page still carries legacy `eff_` IDs. | Hide internals under `Advanced`/copyable diagnostics; `act_...` IDs; reduce detail to timeline + evidence + one rail; keep confirmation dialogs focused. |
| **CD-114/115/116/117/118 · Fair share** | P1 | Dense KPI/chart/table/rail stacks; `Turns banked` term; legacy duplicate frames still on page 13. | Rename `Saved turns`; cut to 2 KPIs + chart + table; delete/archive legacy duplicates; keep simulator as drawer. |
| **CD-123/124 · Approvals** | P1 | `Passkey required` chip on every row; raw action ID `3a7b...`; dense detail + rail. | Keep passkey chip only where step-up is actually required; use `Request ID` `req_...`; reduce rail duplication. |
| **CD-125 · Settings → Approval policies** | P1 | Blue-tinted info callout `While a request is open…` is not a documented token (blue is focus-only in color system). `How policies apply` numbered panel duplicates edit-form explanations. Tabs differ from page 10/15. | Use neutral sunken callout with info icon, or add `--status-info` token; shorten `How policies apply` to 2 rules; unify settings nav. |
| **CD-119 · Customer portal — Home** | **P1** | Exposes internal `Cost` per run (`$0.04`, `$0.12` etc.) and `$500.00 monthly limit` / `48% used` to the customer. `Needs attention` chip vs guide `Needs review`. File name `receipt_rcpt_3a9f.pdf` double-prefixes receipt. Customer logo is just initial `A` tile. | Remove/relabel cost as customer-facing usage or hide; show customer plan/usage only if contractually intended; rename chip; fix filename; use uploaded customer logo or neutral mark. |
| **CD-120 · Customer portal — Run detail** | P1 | `Provider reference msg_8821ac` is an internal provider ID shown to customer; `Share` + `Contact support` are good. | Move provider reference into a collapsed details row or rename `Reference`; keep redacted logs + receipt/files. |
| **CD-121 · Settings → Customer portal** | P1 | Three duplicate preview actions: `Preview as customer` top-right, `View as customer` in preview card, `Preview as customer →` under matrix. Tabs inconsistent. Radio matrix hit areas are small. | Keep header primary `Preview as customer` + preview-card link; remove bottom duplicate. Make matrix radio cells 24px+ (row click preferred). Use canonical settings nav. |
| **CD-121 · Settings → Customer portal** | P2 | `Watermark links` helper wraps awkwardly in narrow rail; `Allowed actions` checkboxes are good but disabled options need clearer muted styling. | Give helper full-width row under label; increase disabled contrast or add `Unavailable on your plan` helper. |
| **CD-122 · Share link — Create & manage** | P2 | Strong modal: expiry presets, watermark, visibility summary, existing links table. No create/revoke loading/error states; no custom expiry. | Add loading/error states, copy-link success feedback, optional custom expiry; keep presets. |

---

### 4.6 Page 14 — Differentiators B: Spend, Schedules, Replay, Compliance, Freshness

**Strengths:** CD-127 spend-limit drawer is well structured; CD-128 usage ledger + why-charged drawer is a genuinely useful pattern; CD-140 compliance evidence cards are scannable; CD-141 data freshness is an excellent state reference.

| Screen | Severity | Finding | Actionable fix |
|---|---|---|---|
| **CD-126 · Billing — Spend controls** | **P0** | Title `Spend controls` vs tab `Spend limit` on page 09; subtitle `Set a limit before the bill arrives. Running jobs finish; new work follows your rules.` is AI-slop and uses `jobs`. Forecast is `November 2026` while page 09 cycle is February 2026. | Rename page `Spend limits`; copy `Set a limit on worker minutes. Running runs finish; new runs follow these limits.`; align cycle dates with page 09; unify at-limit actions to `Pause new runs` / `Block new runs` / `Limit to 1 at a time`; remove `Pause task`. |
| **CD-126 · Billing — Spend controls** | P1 | 6-row table with indentation is good, but owner names abbreviated (`Musa A.`, `Lena K.`), footer plan upsell, and amber `1 limit reached` banner sits at bottom instead of near forecast/table. | Use full names or avatar+name; move `1 limit reached` banner above table or inline on row; remove footer plan sentence; raise table type. |
| **CD-127 · Create spend limit** | P1 | Drawer is strong; `Keep urgent work running` relies on priority 8 concept without explanation; no validation/loading states. | Add helper/tooltip for priority; validate cap against current use; disable Create until valid; add loading state. |
| **CD-128 · Usage ledger — Why charged?** | P1 | Dense 7-column table; `worker-min` abbreviation; `WHY IT WAS FREE` uppercase; right detail drawer is good. | Use `worker minutes` / `Worker min`; sentence case `Why it was free`; raise type; keep drawer. |
| **CD-129 · Schedule — Time changes** | P1 | `Nothing shifts without notice.` trust tic; 12-month grid + table is dense; add legend for `Skipped time` / `Repeated time`. | Replace copy with plain statement; add legend/tooltips to grid; keep local/UTC table and `Skipped`/`Repeated` chips. |
| **CD-130/131 · Schedule — Run history / Add missed run** | P1 | 7-column table; `Catch up · 3`, `Skip · paused`, `Blocked by spend limit` are decent plain terms; `Why? ▴` expansion works. Tiny type; `Add missed run` state not distinct in metadata. | Raise type; keep expansion; ensure CD-131 drawer/confirmation state is visually distinct and has loading/error. |
| **CD-132 · Replay a run** | **P0** | `idem_7f3c19a2` raw Request ID; `worker-min`; `Spend limit $239.98 of $500`; modes still need plain labels (`Dry run / Shadow / Live`). | Use `req_...`; `worker minutes`; plain mode labels `Test run / Safe replay / Live run`; keep replay drawer focused. |
| **CD-133 · Replay history** | P1 | `Why replay history matters` panel; `Dry run / Shadow / Live`; `worker-min`; plan upsell in card. | Remove why-panel; rename modes; remove plan sentence from card (single plan link/tooltip); keep compare diff + retention note. |
| **CD-134 · Batch results** | P1 | 7-column members table; `WORKER-MIN`; `Needs review — 0 members`; otherwise strong failure clusters + throughput chart. | Raise type; `Worker min`; keep `Needs review — none`; collapse less-used columns into details. |
| **CD-135 · Replay failed runs** | P2 | Confirmation modal over dense page; `TYPE REPLAY 5 TO CONFIRM`; plan sentence inside modal. | Move plan sentence out of modal; keep typed confirm + impact summary; add loading state. |
| **CD-136 · Settings — Agent access** | **P0** | Duplicate concept with CD-142 `AI connections`; title/IA `Agent access` + `Approval limits` conflicts with `AI connections` + `Approval policies`. Trust tic `Agents can look. A person approves every change.` Plan upsell inside card. | Fold into `AI connections`; rename `Approval limits` → `Approval policies`; copy `AI connections can read this workspace. Changes need a person's approval.`; move plan availability to one line/tooltip. |
| **CD-137 · Approval request** | **P0** | Header says `expires in 3h 12m`; right rail says `Window expires in 3h 56m`. Raw 32-char action ID; `Est. 60 worker-min`; `Approvals don't expire silently.` tic. | Align expiry timestamps from one source; use `req_...`; `worker minutes`; rewrite trust line to `If anything changes, the request expires and nothing runs.` |
| **CD-138/139 · Reset workers** | P1 | Prior audit 105 flags `failover or a suspected split`, `TYPE RESET WORKERS TO CONFIRM`, long explanation. | Use plain `Reset worker access`; keep blast-radius preview; sentence case typed confirm; shorten helper. |
| **CD-140 · Compliance — Evidence packs** | P1 | Subtitle `Evidence for your controls, generated from real activity.` AI-slop; footer plan upsell; 6 cards + 4 rail cards is dense; `Free-run ledger included`. | Rewrite subtitle `Compliance evidence generated from this workspace.`; move plan availability to one tooltip/link; rename `Usage ledger included`; raise type. |
| **CD-141 · Data freshness states** | P1 | Strong pattern. `We don't guess a state.` tic; `FORBIDDEN` panel repeats `Access needed: view payloads` at bottom; `Unknown`/`Partial` colors need tokens. | Rewrite `Source unreachable. Last known values are shown.`; remove duplicate bottom line; add `--status-partial` token and document `Unknown` purple; keep panel grid. |

---

### 4.7 Page 15 — AI & Infrastructure

**Strengths:** CD-142 AI connections page is now visually strong (4 KPI cards, workspace policy cards, connection table, add-connection rail); CD-143 connection detail is comprehensive; CD-144 storage status + migration banner + usage/cost is well organized; CD-145 share modal is strong; CD-146 sandbox policy is clear; CD-147 approval policies is much improved.

| Screen | Severity | Finding | Actionable fix |
|---|---|---|---|
| **CD-142 · AI connections** | **P0** | Provider icons are generic line icons (chat bubble, sparkle, terminal) instead of real Claude/Anthropic, ChatGPT/OpenAI, Cursor, Codex, Gemini logos. `ACCESS KEY` column shows legacy `cdlr_ai_...`. `ACTIVE CONNECTIONS 4` vs `5 of 5 shown` / 5 rows. | Use real provider marks in 32–36px tiles; rename prefix to `cdlr_ai_...` or mask fully; reconcile count (`4 active` + status column, or `5 connections`). |
| **CD-142 · AI connections** | **P1** | Red-outline `Revoke` button on every row creates a wall of destructive red. Policy labels `Read only / Standard / Strict / Trusted` are internal mode names; copy guide wants plain outcomes. 11 tiny tabs. | Move Revoke into row overflow or neutral ghost; use plain labels `View only / Ask before changes / Ask for every change / Run approved automatically`; replace tabs with settings sidebar. |
| **CD-142 · AI connections** | P1 | `Add connection` rail uses generic icons; no provider logos; `Codex` and `Gemini` say `Access key` while others say `Sign in with…`; helper `Each connection gets one workspace and limited permissions.` | Add logos; explain why access-key vs sign-in differs; add provider status (`Configured` / `Not configured`) as in AirOps/Braintrust. |
| **CD-143 · Claude Desktop connection** | **P0** | Generic chat icon instead of Claude mark; raw `conn_01933a12`; `Access key Valid for 15 minutes` vs `Renewal Rotates every 30 days` is confusing; `ALLOWED ACTIONS · 9 OF 12` lists 12 chips; `Replay runs` description says `Retry failed runs`. | Add Claude logo; clarify access key lifetime vs rotation (two rows with plain labels); show 9 allowed + 3 blocked/approval-required grouping; fix `Replay` vs `Retry`. |
| **CD-143 · Claude Desktop connection** | P1 | `Parallel waits 5`, `Max wait 25 s`, `Rate limit 120/min · 20 changes/min` are developer internals in primary card; `Advanced setup` URL is tiny. | Move parallel waits/rate limit to `Advanced`; keep `Test run by default`, approval policy, and recent activity visible. |
| **CD-144 · Storage & artifacts** | **P0** | `Advanced: CADELORA_ARTIFACT_BACKEND=archil` visible in Storage mode card — wrong brand and internal env var. Raw `archil`, endpoint `s3.green...`, disk IDs, `minio` visible in primary cards/table. | Delete env var; hide endpoint/provider/disk IDs under `Advanced`/details; show plain `Storage provider` only in advanced/billing detail; rename page `Storage & files` or `Files`. |
| **CD-144 · Storage & artifacts** | P1 | `Save changes` is active white with no dirty state; `Pause` in migration banner is ambiguous (pause copy? pause migration?); `Storage mode` offers Archil / Amazon S3 / Local MinIO while current is Archil. | Disable Save until dirty; label `Pause copy` / `Resume copy`; clarify storage mode selector as `New uploads go to` with current/legacy explanation. |
| **CD-145 · Artifacts** | **P0** | Page title `Artifacts` contradicts `Files` used in run tabs/portal and UI copy guide; table has 8 columns (`FILE, RUN, STORAGE, REGION, INTEGRITY, RETENTION, SHARE`) and exposes provider/region/integrity/disk IDs. | Rename to `Files`; reduce table to `File, Run, Size, Expires, Share`; move storage/region/integrity/disk to file details drawer; keep share modal. |
| **CD-145 · Artifacts** | P1 | `Copying to Archil · 62%` at top right has no progress bar; right rail repeats storage usage and share links; blue `Every share link is logged` callout is untokenized. | Add progress bar or remove duplicate status text; use neutral callout or `--status-info`; keep `Private downloads` card. |
| **CD-146 · Sandbox workspace** | P2 | Clear layout; `Advanced: Runs on isolated micro VMs · storage provider: Archil` is acceptable as advanced disclosure; `Sandboxes are on / On by default` repeats state. | Keep advanced details collapsed; remove one of the duplicate on-state labels; ensure pricing copy matches CD-144 usage costs. |
| **CD-147 · Approval policies** | **P0** | `Pause queue (soon)` placeholder row in production table; `DRY RUN REQUIRED` / `6 actions changes check before running` grammar; `Two-step sign-in` vs `Passkey required`; `APPROVAL EXPIRY 5 min` vs `APPROVAL WINDOW 15 min` are easy to confuse. | Remove `(soon)` row or mark `Not yet available` outside table; `Test run required` / `6 actions run a test before changing anything`; `Passkey required for destructive actions`; label `Approval window` vs `Approval valid for` clearly. |
| **CD-147 · Approval policies** | P1 | `Enforced by Cadelora, never by the AI app` trust tic; 11 tabs; right rail `Dry run & guardrails` toggles all on with no grouping; `Only admins can change these policies in the console.` small footer. | Rewrite `Cadelora enforces these rules, not the AI app.`; settings sidebar; group guardrail toggles by `Test run` / `Approval summary` / `Notifications`; raise footer to 12px. |

---

## 5. Color hierarchy, uniformity, icon/logo & system recommendations

### 5.1 Color hierarchy

Cadelora's Obsidian palette is working. The leaks are semantic, not aesthetic.

| Issue | Where | Recommendation |
|---|---|---|
| Green `On track` at 78% with forecast crossing limit | CD-069, CD-070 | Introduce a forecast-aware chip: `On track` only when projected usage < 90%; `Watch` at 90–99%; `At risk` / `Limit projected` at ≥100%; `Limit reached` at 100% actual. Use `--status-retry` amber for watch/at-risk, `--status-failed` red for limit reached. |
| Red destructive action repeated in every table row | CD-142 (`Revoke` ×5), CD-109 (`Resolve` is neutral so okay) | Row-level destructive actions should be neutral ghost/overflow; red only in hover/focus or the confirmation dialog. Keep one red primary only in destructive confirmations. |
| Blue info callouts without a token | CD-125, CD-145, CD-147 (info panels), CD-092 icon tile | Either add a documented `--status-info` token (foreground + 12% fill + 30% border) or use neutral `--bg-sunken` + hairline + icon. If blue stays focus-only per `COLOR-SYSTEM.md`, remove blue fills from info callouts. |
| Green checkmarks on prerequisites | CD-092 `Before you start` | Green check means completed/success. Use neutral bullets/checks or `Required` chips for requirements; reserve green for verified/completed. |
| Missing status tokens | CD-100…103 (`Under maintenance`, `Investigating`, `Degraded`), CD-141 (`Partial`) | Add to `COLOR-SYSTEM.md`: `--status-maintenance` (recommend running blue `#8FB4E8` or steel), `--status-degraded` (amber `#E8B84A`), `--status-partial` (blue/steel or unknown purple with pattern), `--status-info` (only if blue callouts are intentional). Document chip recipe for each. |
| Policy chips rely on color + short label | CD-142, CD-143 | Keep text label, add small icon (`eye` for View only, `check` for Standard, `shield` for Strict, `bolt` for Trusted) and define mapping: Read only = neutral/steel; Standard = green; Strict = amber; Trusted = violet/unknown or neutral with warning; Blocked = red. |
| Chart/uptime bars use color alone | CD-100…103, CD-126, CD-140 | Add legend + hover tooltips + aria-labels; use pattern/dash for maintenance if needed; never rely on bar color alone. |
| Disabled/muted contrast | All dense tables | Verify `--ink-muted #7A7A7A` on `#0A0A0A` is only used at ≥12px; for 11px helper/placeholder use `#8A8A8A` or bump size. Check Paper light theme: `#6E6E6E` on `#EFEFEC` is ~4.6:1; verify small text. |

### 5.2 Uniformity rules to enforce

| Element | Current drift | Canonical rule |
|---|---|---|
| Sidebar | Pages 09/10/11 lack Actions/Customers/Approvals/Sandboxes; page 13 adds Customers/Approvals; page 15 adds Actions/Sandboxes on some frames, not CD-147; workspace avatar present on some, absent on CD-081 | One `Sidebar` component, 212px, workspace switcher with 22px logo/avatar tile + name + region, nav order `Runs, Actions, Schedules, Batches, Queues, Workers, Sandboxes`, section label `WORKSPACE`, `Usage & billing`, `Settings`; footer `Status ↗`, `Docs ↗`, `Light/Dark`; counts right-aligned, active item same style. |
| Topbar | Breadcrumb `Acme Production / Settings / …`; right cluster `production` chip, bell, avatar; x/y shifts between pages | 46–48px topbar; breadcrumb left; right cluster fixed at right padding 24; same chip/avatar sizes (24/28px); no page-specific overrides. |
| Page header | Title y=62 on pages 13/15 vs y=66 on 09/10; content x=236 vs 240; subtitle 1–2 lines | Content x=236 (or 240) everywhere; title y=64; title 24/32 Semi Bold; subtitle 13–14/20 secondary; actions right-aligned, max 2 visible + overflow. |
| Settings nav | 7–11 horizontal tabs, label variants (`Roles` vs `Roles & permissions`, `SSO` vs `Single sign-on`, `Agent access` vs `AI connections`, `Artifacts` vs `Files`, `Spend controls` vs `Spend limits`), y=122/124/131/134/149 | Grouped secondary sidebar (Personal / Workspace / Security / Compliance / Audit). One label per object. Selected item uses white 2px left indicator or filled `#141414` pill. No horizontal tab overflow. |
| Cards | Similar but not identical radii/padding; KPI cards 4-up; some info cards 3-up | `--radius-card 12px`, padding 20–24px, hairline border, `bg-card`; KPI tile min-height 112–132px; section title 16/24; card title 14.5/20. |
| Tables | Row heights ~38–52px; 5–8 columns; header 10–11px; some numeric columns left-aligned | 44–48px rows; header 12px muted; cells 12.5–13px; IDs mono; money/count/percent right-aligned tabular-nums; max 5–6 visible columns; overflow details drawer; sticky header; hover row `--border-strong`. |
| Buttons | Primary white, secondary dark outline, ghost/link; some red outline row buttons | One primary per view; secondary outline; tertiary ghost/link; destructive red only in confirm or single menu item; height 36/40/44; press scale `.97`; focus ring visible. |
| Modals/drawers | CD-073 modal, CD-127 drawer, CD-145 modal, CD-099 toast | Scrim `rgba(0,0,0,.6)`; modal centered max-width 560–720px, scale `.97`+opacity; drawer right 420–500px; 280ms `cubic-bezier(.32,.72,0,1)`; Esc close, focus trap, restore focus. |
| Copy/terminology | `Needs a check` / `Needs review` / `Needs attention`; `Retry` / `Replay`; `Spend controls` / `Spend limits`; `Artifacts` / `Files`; `Agent access` / `AI connections`; `Approval limits` / `Approval policies` | Lock to UI Copy Guide. Add a terminology lint list to CI/design review. |

### 5.3 Icon & logo recommendations

**Current:** Auth social buttons use real Google/Microsoft/GitHub logos (good). AI connections and SSO screens use generic line icons or plain text (weak). Status/status chips mostly use consistent line icons. CD-080 uses emoji 🔒 (bad). Some icon-only buttons (copy, overflow) need accessible names.

| Context | Currently | Should be |
|---|---|---|
| Auth social buttons (CD-001/002) | Real logos, good | Keep; normalize provider order and 20px logo sizing. |
| AI providers (CD-142/143, add-connection rail) | Generic chat/sparkle/terminal line icons | Real brand marks: Claude/Anthropic, ChatGPT/OpenAI, Cursor, Codex, Gemini; 20px mark in 32–36px tile; monochrome fallback only for disabled/unavailable; add `Configured`/`Not configured` status. |
| SSO/IdP (CD-003/092/093) | Text pills, generic globe/provider card | Real Okta, Microsoft Entra ID, Google Workspace, OneLogin marks; 20px in pill/tile; keep domain discovery card. |
| Webhooks endpoints (CD-087) | Text rows only | Optional service marks for Slack/PagerDuty/warehouse; at minimum keep endpoint host mono and status chip. |
| Billing | Visa text `Visa •••• 4242`; Stripe text | Add Visa/Mastercard/Amex marks where card brand is shown; add small Stripe mark next to `Manage billing in Stripe` / `Secure checkout by Stripe`. |
| Storage providers (CD-144/145) | Raw `archil`, `minio`, disk IDs | Hide provider/disk IDs in primary UI; if provider selection remains, use plain provider names + info icon, not brand-dependent decoration. |
| Customer/trust logos (CD-002, CD-119) | Plain text names; portal initial `A` tile | Use consistent wordmark tiles for fictional customers; portal should render uploaded logo (`acme-logo.svg` exists in CD-121) with initial fallback. |
| Status/state icons | Mostly good; emoji lock in CD-080 | Use 24px grid / 2px stroke line icons; no emoji; add `aria-hidden` and accessible labels on icon-only buttons. |
| Avatars | Topbar `MO` 28px; member avatars 24px; workspace `A` inconsistent | Define avatar sizes 24/28/32/36; image + initials fallback; consistent background/border; workspace switcher always shows workspace logo/avatar. |

### 5.4 Typography & density targets

| Role | Current issue | Target |
|---|---|---|
| Page title | 24px on console, 32px on auth/portal; y-position drifts 4px | 32/40 auth/portal, 24/32 console; fixed y=64; tracking -0.02em. |
| Section/card title | 14–17px inconsistent | 16/24 section, 14.5/20 card title. |
| Body/helper | 9–13px; many 9–10.5px captions | Body 13–14/20; helper 12/18; captions 11.5/16; no text below 11.5px. |
| Table | 9–10.5px cells/headers, 8 columns | 12.5–13/18 cells; 12/16 headers; 44–48px rows; max 5–6 columns; tabular-nums. |
| Eyebrow/label | 9–11px uppercase tracked; inconsistent | 11/16 Semi Bold tracked; sentence case except optional tiny eyebrow. |
| Mono | JetBrains Mono used for IDs; some key values tiny | 12–13/18; truncate middle; copy button 24px target. |

### 5.5 Forms, states, accessibility, motion

**State matrix required on every settings/billing/auth screen:**
- Default, hover, focus-visible, pressed, disabled, loading/saving (`Saving changes…`), success receipt/toast + link, inline validation error + error summary, permission-forbidden/read-only, empty, partial, stale/unknown where applicable.
- CD-081/084/087/091/095/121/126/136/140/142 currently show only happy path; add states as components in the Figma component library and apply.

**Accessibility checklist (WCAG 2.2 AA):**
- Every input has a visible/programmatic label; fix CD-100 subscribe input.
- Settings nav is a real tablist with arrow keys or becomes sidebar links; radio matrices use `fieldset`/`legend`; toggle rows use `role="switch"`/`aria-checked`.
- Minimum target 24×24 (44×44 preferred): tabs, pagination, matrix radios, threshold chips, copy/overflow icon buttons.
- Focus ring: `2px solid var(--focus)` + `2px offset`; never `outline: none` without replacement; check on dark and Paper.
- `aria-live="polite"` for save/test/toast; errors `role="alert"`, focus first invalid field; `aria-busy` for loading regions.
- Contrast: verify 11–12px muted text and placeholders; check Paper theme for `--ink-muted`, chip borders, disabled states.
- Reduced motion: all motion collapses; keep opacity/color transitions only.
- Keyboard: modals/drawers trap focus, Esc closes, restore trigger focus; no keyboard traps; skip link to content.

**Motion table (Emil review format):**

| Before | After | Why |
|---|---|---|
| Tabs switch instantly | Indicator `transform`/`clip-path` 180ms `cubic-bezier(.23,1,.32,1)`; content crossfade 150ms | Spatial continuity without delaying keyboard navigation |
| Buttons have no press state | `transform: scale(.97)` on `:active`, 120–160ms `ease-out` | Tactile confirmation; feels responsive |
| Dropdowns/popovers scale from center | `transform-origin: var(--transform-origin)`; 150–250ms `ease-out` | Anchored to trigger; avoids disconnected motion |
| Modals/drawers appear/disappear | Enter 280ms `cubic-bezier(.32,.72,0,1)`, exit ~200ms; modal `scale(.97)+opacity` | Natural deceleration; exit faster than enter; never `scale(0)` |
| Toasts appear with keyframes | CSS transitions, bottom-center pill, 5s countdown bar paused on hover/focus | Interruptible; receipts not celebrations |
| Hover animations on all devices | Gate hover behind `@media (hover: hover) and (pointer: fine)` | Prevents sticky hover on touch |

### 5.6 Missing pages/components (build list)

1. **Settings → Profile/Account:** avatar upload, name, email, timezone, language, linked sign-in methods.
2. **Settings → Notifications:** email/in-app/Slack, digest cadence, incident/approval/billing alert categories, mute, test notification.
3. **Settings → Appearance:** theme (Obsidian/Paper/System), density (comfortable/compact), reduced motion.
4. **Settings → Security:** passkeys list + add/remove, 2FA method + recovery codes regenerate, active sessions table with revoke, sign out all.
5. **Settings → General (workspace):** workspace logo/avatar upload, name, slug, region, workspace ID copy, ownership transfer, delete workspace.
6. **Settings → AI connections:** provider setup modal (API key/OAuth), connection scopes, policy, rate limits; fold `Agent access` into it.
7. **Settings → Files/Storage:** storage provider details, migration progress, retention, share links; keep provider internals in advanced.
8. **Empty/error/loading components:** Members, API keys, Webhooks, Audit log, Invoices, AI connections, Exports, Approval policies; validation states for every form; toast receipt with link.

---

## 6. Appendix — Screen coverage & exact IDs

| Page | Screens reviewed (text + representative screenshots) | Notes |
|---|---|---|
| 03 — Flow 01 | CD-001…CD-016 (screenshots: CD-001, 002, 007, 009, 011, 016) | Key P0s: CD-010 counts/invite existing member; CD-011 pre/post state collision |
| 09 — Flow 07 | CD-069…CD-080 (screenshots: CD-069, 072, 073, 076, 077, 079) | Key P0s: CD-069/070/071 data + On track; CD-072 raw 402; CD-075 dates; CD-077 header overlap/plan state |
| 10 — Flow 08 | CD-081…CD-099 (screenshots: CD-081, 084, 087, 091, 092, 095, 099) | Key P0s: settings nav; CD-081 counts; CD-084 expiry count; CD-098 plan data |
| 11 — Flow 09 | CD-100…CD-103 (screenshots: CD-100, 102) | Key P1s: subscribe label, uptime legend, maintenance token, service naming |
| 13 — Differentiators A | CD-109…CD-125 (screenshots: CD-109, 119, 121, 125) | Key P0s: legacy internals on CD-110/111/112/113; portal leakage CD-119 |
| 14 — Differentiators B | CD-126…CD-141 (screenshots: CD-126, 127, 136, 140, 141) | Key P0s: CD-126 naming/copy/dates; CD-132 `idem_`; CD-136 duplicate IA; CD-137 expiry mismatch |
| 15 — AI & Infrastructure | CD-142…CD-147 (screenshots: CD-142, 143, 144, 145, 147) | Page was edited concurrently during audit; re-read current frame IDs: CD-142 `61:2566`, CD-143 `61:2875`, CD-144 `61:3190`, CD-145 `61:248`, CD-146 `61:675`, CD-147 `37:3183`. Key P0s: provider logos, `cdlr_ai_`, `CADELORA_ARTIFACT_BACKEND`, `(soon)` row |

**Figma frame IDs for other key screens (from metadata):** CD-001 `54:22298`, CD-002 `54:22459`, CD-007 `54:22912`, CD-009 `54:23136`, CD-010 `54:23256`, CD-011 `54:23391`, CD-016 `54:23694`; CD-069 `54:9746`, CD-072 `54:10322`, CD-073 `54:10517`, CD-076 `54:10945`, CD-077 `54:11118`, CD-079 `54:11533`; CD-081 `54:11893`, CD-084 `54:12920`, CD-087 `54:13772`, CD-091 `54:14929`, CD-092 `54:15232`, CD-095 `54:16007`, CD-099 `54:17051`; CD-100 `54:17343`, CD-101 `54:18153`, CD-102 `54:18966`, CD-103 `54:19779`; CD-109 `43:2`, CD-119 `52:2`, CD-120 `52:203`, CD-121 `53:2`, CD-122 `53:304`, CD-125 `43:4790`; CD-126 `40:5093`, CD-127 `40:5379`, CD-136 `40:8613`, CD-140 `40:9892`, CD-141 `40:10227`.

**Research files created:** this file only (`research/109-settings-auth-billing-portal-audit.md`). No Figma frames, design tokens, copy guide, or other files were edited.
