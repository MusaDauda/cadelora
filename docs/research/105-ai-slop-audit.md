# Cadelora AI-Slop, Jargon & UX Copy Audit

**Scope:** Every Cadelora screen in Figma (`fileKey xmKy8npbg2D2zKTY3TxlHh`), CD-001 … CD-147 across pages 03–15.  
**Method:** Read-only extraction of every visible TEXT node per CD frame, keyword/jargon scan, and screenshot review of the densest screens. Pages 13–15 were being edited concurrently; those pages were re-extracted after the edits, and remaining legacy duplicates are called out separately.  
**Deliverable:** This report only. No Figma frames were edited.

---

## 1. Executive summary

Cadelora’s visual language is strong and consistent. The main quality problem is **copy and information density**, not visual craft.

The worst issues are:

1. **Internal implementation terms still visible in primary UI**, especially on the new Actions and Approval screens: `fencing_token`, `control_epoch`, `eff_…` Action IDs, `idem_…` Request IDs, raw HTTP/error codes, and raw provider/storage internals.
2. **AI-slop headline patterns** on high-traffic screens: “Prove what happened…”, “Ask a human before money moves.”, “Set a limit before the bill arrives.”, “Nothing shifts without notice.”, “No stale green.”, forced contrasts and repeated “we won’t guess / nothing was lost / never silently” trust language.
3. **Overstuffed page templates on pages 13–15**: four KPI cards + a banner + a primary table + two or three right-rail panels + a footer upsell sentence, often at 9–10.5px type. The result is a wall of small text that hides the one action the user came to take.
4. **Terminology drift** between old and new versions of the same concepts: Effects vs Actions, Tenants vs Customers vs Workspaces, Handlers vs Tasks, Artifacts vs Files, Spend controls vs Spend limits, Approval policies vs Approval limits, Reset vs Epoch/Fence, Turns banked vs credits/deficit.
5. **Legacy duplicates are still on page 13**: old `CD-109`–`CD-117`, `CD-120` and `CD-122` frames still exist alongside the rewritten frames. Those old frames still contain the worst jargon (“Effects”, “Tenant 360”, “Deficit ledger”, `fencing_token`, `control_epoch`, “p95”, “credits”). Until deleted or archived, they remain embarrassing offenders.

### Worst 15 screens (ranked, current effective frames unless noted)

| Rank | Screen | Why it is a worst offender |
|---|---|---|
| 1 | **CD-111 · Action detail — History** | Raw `fencing_token 7f2c… · control_epoch 7` visible under “Advanced”; `eff_9f3k_c21a` Action ID; very dense proof timeline plus three right-rail panels. |
| 2 | **CD-112 · Resolve action dialog** | Same raw `fencing_token` / `control_epoch` in the background; `eff_` ID; modal sits over an already dense page. |
| 3 | **CD-113 · Action receipt preview** | Same raw internal fields; `eff_` ID; certificate overlay duplicates the whole detail page behind it. |
| 4 | **CD-124 · Approval detail** | Raw `fencing_token 7f2c… · control_epoch 7`; `eff_9f3k_c21a` as Action ID; payload diff plus three right-rail blocks and “Advanced” internals. |
| 5 | **CD-144 · Storage & artifacts** | Wrong-brand env var visible in UI: `Advanced: TASKBRAE_ARTIFACT_BACKEND=archil`; exposes `Archil`, S3 endpoint, disk IDs, and dual-store migration details. |
| 6 | **CD-023 · Runs — Error 402** | `Error 402 · QUOTA_HARD_CAP_REACHED · Requests return Retry-After when the limit resets` in the table footer. Raw API contract in a product screen. |
| 7 | **CD-072 · Limit reached (402)** | Raw JSON error body and `Admissions return HTTP 402 (quota_hard_cap_reached)`; “admissions” used throughout. |
| 8 | **CD-025 · Run detail — Running** | `FENCE EPOCH`, `QUOTAGUARD`, `Idempotency key`, lease/heartbeat/fence-epoch details in the default summary view. |
| 9 | **CD-026 · Run detail — Succeeded** | Same fence/epoch/QUOTAGUARD/idempotency exposure on a success screen; `Lease acquired … fence epoch 1`. |
| 10 | **CD-027 · Run detail — Failed** | Same internals, plus **“Cancel run” is still offered on a terminal failed run**. |
| 11 | **CD-125 · Settings → Approval policies** | Headline “Ask a human before money moves.” is textbook AI-slop; dense two-column policy editor with repeated “no self-approval / two people” explanations. |
| 12 | **CD-126 · Billing → Spend controls** | “Set a limit before the bill arrives. Running jobs finish; new work follows your rules.”; “Spend controls” page vs “Spend limits” section vs “Create limit”; cap actions use five different verbs. |
| 13 | **CD-114 · Queues → Fair share** | Four KPIs + chart + warning card + “Next turns” + “How turns are decided” + full table; “Turns banked”, “Largest share”, “Typical wait” need a glossary to parse. |
| 14 | **CD-115 · Fair share — Simulator** | Repeats the entire dense CD-114 page behind a drawer; “Turns banked”, “Largest share”, “Typical wait”, “Fair share simulator”. |
| 15 | **CD-117 · Customer 360** | Five KPI cards + five panels + right rail; “Turns banked”, “Needs a check”, “Fair-share position”, “On track”; too much for one 1440×900 view. |

**Also urgent (just outside the top 15):** CD-132 (Shadow replay / dry run / `idem_`), CD-133 (Why replay history matters + shadow modes), CD-136 (Agent access / AI connection / `ags_` IDs), CD-138 (failover runbook / suspected split / reset), CD-145 (Artifacts 8-column table + Archil + disk IDs), CD-119 (customer portal exposes internal fair-share and usage limit), CD-129 (“Nothing shifts without notice” / “instead of guessing”), CD-147 (“DRY RUN REQUIRED”, broken line “6 actions changes check before running”).

**Legacy duplicate warning:** Page 13 still contains old frames `32:16543` (CD-109 Effects), `32:16840` (CD-110 Effects), `32:17168` (CD-111 Proof chain), `32:17406` (CD-112 Resolve effect), `32:17688` (CD-113 Certificate), `32:18065` (CD-114 Fair share control room), `32:18396` (CD-115 Simulator drawer), `32:18810` (CD-116 Why this order), `32:19065` (CD-117 Tenant 360), `32:6121` (old CD-120), `32:6591` (old CD-122). These still show `Effects`, `Tenant 360`, `Deficit ledger`, `credits`, `p95`, `fencing_token`, `control_epoch`, and “Prove what happened”. Delete/archive them before any review.

---

## 2. Terminology inconsistencies

| Concept | Terms currently visible | Where | Recommended single term |
|---|---|---|---|
| Side effects | **Actions** (new frames), **Effects** (legacy duplicates), `eff_…` ID prefix, “side effect” in old copy | CD-109–113, legacy CD-109–117 | **Actions** in UI; `act_…` IDs; keep “side effect” only in API docs |
| Account entity | **Customers** (new), **Tenants/Tenants** (legacy + old sidebar), **Workspaces** (old queue fair-share screens), **Organisation** (old spend controls) | CD-109–117, CD-059/060, legacy duplicates | **Customers** for accounts in Cadelora; **Workspace** for the user’s own workspace. Never “tenant” in UI |
| Unit of work | **Tasks** (new), **Handlers** (legacy + old spend screens), **Jobs** (marketing/auth copy), **work** | CD-126/127, CD-142/143/147, CD-001/009/126 | **Tasks** in product; **runs** for executions; reserve “jobs” for marketing |
| Output files | **Files** (run tabs, portal, customer portal settings), **Artifacts** (page title, nav, settings tab), **Artifact** (old run tabs) | CD-030, CD-116/119–122, CD-144/145 | Pick **Files** for end-user UI; use **Artifacts** only for API/storage objects |
| Spend controls | **Spend controls** (page title/nav), **Spend limits** (section), **Create limit** (button), **Hold new work / Block new runs / Throttle to 1 slot / Pause task / Run one at a time** | CD-126, CD-127, CD-130, CD-023 | Page **Spend limits**; object **limit**; unify cap actions to **Pause new runs**, **Block new runs**, **Limit to 1 at a time** |
| Approvals | **Approval policies** (page), **Approval limits** (links on CD-136/137), **Approval request**, **Waiting on me / All open** | CD-123–125, CD-136/137, CD-147 | **Approval policies**; **approval request** for individual items |
| Incident reset | **Reset** (new), **Epoch / Fence / Rotate fence epoch** (legacy), raw `fencing_token` / `control_epoch` | CD-138/139, legacy CD-138/139, CD-111/112/113/124 | **Reset** in UI; hide raw token/epoch fields behind an Advanced disclosure or copyable diagnostics |
| Fair-share units | **Turns banked** (new), **credits** (legacy), **deficit** (legacy), **share / weight / turns** | CD-114–119, legacy CD-114–118 | **Saved turns** (or “extra turns”); define once in a tooltip; never “credits”/“deficit” in UI |
| Billing unit | **worker-minutes**, **worker-min**, **worker-minutes / month**, **min**, **WORKER-MIN** | CD-069–080, CD-126/127, CD-132–135, CD-145/146 | **worker minutes** in prose; **worker-min** only in compact table headers; keep one abbreviation |
| Request identifiers | **Action ID** (`eff_…`), **Action ID** (`act_…` on CD-141), **Request ID** (`idem_…`), **Idempotency key** | CD-111/112/113, CD-116, CD-122, CD-124, CD-132, CD-141 | One prefix per object: `act_…` for actions, `req_…` for requests; remove “idempotency key” from primary UI |
| Review status | **Needs a check** (Actions), **Needs review** (Batch results), **Needs attention** (Runs, notifications) | CD-109/117, CD-134, CD-018, CD-105 | **Needs review** everywhere; reserve “attention” for infrastructure health |
| Security confirmation | **Passkey required**, **step-up** (legacy), **Two-step sign-in**, **Confirm with your passkey or authenticator**, **Passkey** | CD-123/124, CD-139, CD-147, legacy CD-124/137 | **Passkey required** in buttons/badges; **Confirm with your passkey** in helper text |
| AI surfaces | **AI connections**, **Agent identities**, **Agents**, **AI app**, **Claude Desktop**, **Claude Code (AI)** | CD-136/137, CD-142/143, CD-147 | **AI connections** for the integration; **agent** for the identity that acts through it |
| Replay modes | **Dry run**, **Shadow**, **Live**, **Shadow replay**, **Replay from shadow (live)** | CD-132, CD-133, CD-147, CD-143 | **Test run** (nothing runs), **Safe replay** (outside actions blocked), **Live run**; remove “shadow” from UI |
| Missed schedule runs | **Misfires**, **missed run**, **skipped — late**, **overflow** | CD-044, CD-130/131, legacy CD-130 | **Missed run**; “Late” and “Overflow” can be reasons, not product nouns |
| Support access | **Break-glass**, **Break-glass session**, **Exit break-glass** | CD-099, CD-092 | **Support session** / **End support session** |
| SSO naming | Page title **Single sign-on**, nav **SSO**, “SSO” everywhere else | CD-092–094, nav | **SSO** in nav, **Single sign-on (SSO)** on first mention |

---

## 3. Per-page / per-screen audit

Severity: **P0** = embarrassing jargon or bloat on a key screen; **P1** = noticeable; **P2** = minor / polish.

### Page 03 — Auth, SSO, MFA & Onboarding

| CD | Severity | Problematic copy / jargon | Suggested rewrite |
|---|---|---|---|
| CD-001 | P1 | “Every run, every retry, in one place.”; “RUN ENGINE · BUILT FOR PRODUCTION”; “replay from the exact payload”; “p50 queue latency” | “Run background jobs without babysitting them.” / “Reliable queues, retries, and replays.” / “Median queue latency” or remove the metric |
| CD-002 | P1 | “anything that needs a nudge”; “Queue payments is at 72% of fair share”; “TRUSTED BY TEAMS SHIPPING MILLIONS OF RUNS”; “Protected by device verification” | “Sign in to see live throughput, retries, and items that need attention.” / “Queue payments is using 72% of its share.” / “Trusted by teams running millions of jobs.” |
| CD-003 | P2 | “SSO your security team will approve.”; SCIM/SAML/OIDC/SIEM/HIPAA BAA block | “Single sign-on for your whole team.” / “Connect Okta, Entra ID, or Google Workspace. SCIM keeps members in sync.” Keep protocol details in a secondary panel |
| CD-004 | P2 | “Codes can take up to 60 seconds to arrive. Check spam or promotions before resending.” (fine, slightly long) | “Codes can take up to 60 seconds. Check spam before resending.” |
| CD-005 | P2 | “A link, a new password, and you’re back.”; “WHAT HAPPENS NEXT” over-explains the email flow | “Reset your password” / “We’ll email you a one-time link.” |
| CD-006 | P2 | “This extra step protects your runs, API keys, and billing data.” | “Two-factor authentication protects your workspace.” |
| CD-007 | P1 | “Phishing-resistant by design.”; “Nothing to remember, nothing to type, nothing to phish.”; “Sign-in completes in under a second — no password is sent.” | “Sign in with your device.” / “Use Face ID, Touch ID, or Windows Hello instead of a password.” / “No password to remember or type.” |
| CD-008 | P2 | “Treat them like spare house keys.”; “A recovery code is as powerful as your password and authenticator combined.”; “WHERE TO KEEP THEM” | “Save your recovery codes.” / “Each code works once if you lose your authenticator.” |
| CD-009 | P1 | “Your new home for background jobs.”; “Everything your team needs to ship reliable background work — scoped to one workspace.”; repeated “Replay any run from its exact payload” | “Create your workspace.” / “Runs, schedules, queues, and team settings live here.” |
| CD-010 | P2 | “Everyone in one workspace.” flat; “Seats are unlimited during your 14-day trial.” (fine) | “Invite your team.” / “Teammates share runs, schedules, queues, and alerts.” |
| CD-011 | P2 | “Your workers and SDKs use this key to talk to Cadelora.” (fine); `CADELORA_API_KEY` and curl are appropriate here | Keep; shorten “Give it a name you will recognize” to “Name this key.” |
| CD-012 | P2 | “Runs start in trigger order as capacity allows.”; “Tip: you can also trigger runs from a schedule, a batch, or the API.” | “Pick a task and run it. You can edit the input first.” / “Runs start as capacity allows.” |
| CD-013 | P2 | “Workers are the processes that claim and run your tasks. Start one with Docker — it takes about 10 seconds.” | “Workers run your tasks. Start one with Docker in about 10 seconds.” |
| CD-014 | P2 | “This updates as the worker reports back. No refresh needed.” (fine) | “Updates automatically as the worker reports back.” |
| CD-015 | P2 | “We will send a signed POST to your endpoint whenever a run succeeds or fails.” (developer-appropriate) | Keep; “signed POST” is fine for webhook setup |
| CD-016 | P2 | “Everything is running. Here is what you just set up.” (false if steps were skipped) | “Setup complete. Here’s what you configured.” |

### Page 04 — Runs & Run detail

| CD | Severity | Problematic copy / jargon | Suggested rewrite |
|---|---|---|---|
| CD-017 | P1 | `p95 duration`; “Every task execution across your workspace. Runs start in trigger order as capacity allows.” | “95% of runs finish faster than” or “Slowest 5% duration”; “Every run in your workspace.” |
| CD-018 | P1 | “Worker heartbeat lost · outcome unknown”; “Next retry in 30s · backoff 2 of 5”; `p95 duration` | “Worker stopped responding · result unknown”; “Retrying in 30s (attempt 2 of 5)”; plain “95th percentile duration” |
| CD-019 | P2 | “an API call admits a task” | “an API call creates a run” |
| CD-020 | P2 | “Runs start in trigger order as capacity allows.” | “Every run in your workspace.” |
| CD-021 | P1 | “some storage shards are still loading”; `p95 duration` | “Showing 1,200 of 1,284 runs — older runs are still loading.” |
| CD-022 | P2 | “Data freshness: last updated 10:42:03 · auto-refresh paused” (fine) | Keep; “Paused — showing last known state” is good |
| CD-023 | **P0** | `Error 402 · QUOTA_HARD_CAP_REACHED · Requests return Retry-After when the limit resets`; “quota limit” | “You’ve reached your plan’s run limit. New runs start when the limit resets or you upgrade.” Move status/error code to a developer details link |
| CD-024 | P1 | `403 FORBIDDEN · missing permission runs:read` | “You need Developer access to view runs.” Remove the raw permission key |
| CD-025 | **P0** | `FENCE EPOCH`; “Lease held by worker w-07 · expires in 2m 10s”; “Lease acquired … 3 heartbeats · fence epoch 4”; “Fence: epoch 4 accepted ✓ Stale epoch 3 rejected ✕”; `QUOTAGUARD`; `Idempotency key idem_7c2f9a41` | Default view: “Worker w-07 · attempt 2 of 5 · started 10:42:03”. Move lease/fence/epoch/QUOTAGUARD/idempotency to an Advanced/API drawer |
| CD-026 | **P0** | Same fence/epoch/QUOTAGUARD/idempotency exposure; “Lease acquired 10:40:11 · fence epoch 1” | Default: “Succeeded on worker w-03 in 3.2s”. Hide internal fields under Advanced |
| CD-027 | **P0** | Same internals; **“Cancel run” shown on a terminal failed run**; “Step render_pdf · error class UpstreamTimeout” | Remove Cancel on terminal states; default “Renderer timed out after 30s”; move error class/exit code to Error details |
| CD-028 | P1 | Log lines contain `(fence epoch 2/3/5)`; `QUOTAGUARD`; `FENCE EPOCH` | Keep raw logs optional; label sidebar “Usage limit” instead of QUOTAGUARD; remove fence epoch from default log view |
| CD-029 | P1 | `FENCE EPOCH`; `QUOTAGUARD`; `Idempotency key`; “Inherits workspace payload policy” | “Uses workspace payload rules”; hide fence/QUOTAGUARD/idempotency from primary metadata |
| CD-030 | P1 | `FENCE EPOCH`; `QUOTAGUARD`; `Idempotency key` | Same as CD-029 |
| CD-031 | P1 | “a late completion from epoch 3 was rejected (3 < 4)”; “completion from epoch 3 rejected — stale epoch 3 < 4”; “Lease ID” | Since this is Advanced: “An older attempt was rejected after a newer worker took over.” Keep numeric detail in a copyable diagnostic |
| CD-032 | P1 | `FENCE EPOCH`; `QUOTAGUARD`; `Idempotency key`; “Reuse the original idempotency key” | “Reuse the original request ID”; hide internal metadata |
| CD-033 | P1 | “The worker stops at its next heartbeat — usually within 10 seconds.”; “1 run unit stays held until the lease is released.” | “The worker stops within about 10 seconds. The run will be marked Cancelled.” / “This run stays counted until it stops.” |
| CD-034 | P1 | `p95 duration`; “3 run units are available before your spend limit.” | “You have 3 runs available before your monthly limit.” |
| CD-035 | P1 | “Bulk action ba_7c2e91”; “Audit log: bulk.replay · ba_7c2e91” | “Replay started by ada@acme.dev”; show internal event ID only in audit details |
| CD-036 | P1 | “Reuse a key to avoid creating a duplicate run. Deduplicates against runs created in the last 5 minutes.”; “A run unit is reserved…”; “Idempotency key (optional)” | “Prevent duplicate runs (optional): reuse the same request ID within 5 minutes.” / “This run counts against your monthly limit.” |

### Page 05 — Schedules

| CD | Severity | Problematic copy / jargon | Suggested rewrite |
|---|---|---|---|
| CD-037 | P1 | “Recurring task definitions.”; “1 misfiring” | “Schedules run a task on a repeating cadence.” / “1 needs attention” |
| CD-038 | P1 | “Each schedule version pins one task version.”; “Runs join this queue and share its concurrency limit and fair-share weight.” | “Each version uses a fixed task version.” / “Runs use this queue’s limits and fair-share settings.” |
| CD-039 | P2 | “Follows IANA rules, including daylight saving changes.” (technical but relevant) | “Uses your timezone’s daylight saving rules.” |
| CD-040 | P2 | “Recorded in Misfires — no run is created” | “Recorded as a missed run — no run is created” |
| CD-041 | P2 | “Raised task timeout from 15m to 30m and added 2 retries with 30s backoff.” | “Raised timeout to 30m and added 2 retries, starting 30s apart.” |
| CD-042 | P2 | No material copy issue | Keep |
| CD-043 | P2 | “in-flight run pinned to v3”; “Pinned rollup_ledger@v2” | “Running run still on v3”; “Uses rollup_ledger v2” |
| CD-044 | P1 | “misfire”; “admitted on time”; “Fair-share slots were full at the tick.”; “A new leader took over after the tick.” | “missed run”; “started on time”; “The queue was at capacity.”; “Another scheduler instance took over.” |
| CD-045 | P2 | No material copy issue | Keep |
| CD-046 | P1 | “While paused, scheduled ticks are skipped silently and do not appear as misfires.” | “While paused, scheduled runs are skipped and don’t appear as missed runs.” |
| CD-047 | P1 | “records every misfire”; “Each run is pinned to the task version it starts with.” | “records every missed run”; “Each run keeps the task version it started with.” |

### Page 06 — Batches

| CD | Severity | Problematic copy / jargon | Suggested rewrite |
|---|---|---|---|
| CD-048 | P2 | “Fan out one task over many inputs and track progress as one operation.” | “Run one task across many inputs and track them as one batch.” |
| CD-049 | P1 | “All 4,820 runs are admitted together when you press Start.” | “All 4,820 runs start together when you press Start.” |
| CD-050 | P1 | “Runs wait in the queue once 25 are running.”; “The queue limit is 600 starts per minute.”; “Fair share across workspaces still applies.”; “Max runs from this batch in flight at once” | “Runs wait in the queue once 25 are running.” / “The queue allows up to 600 starts per minute.” / “Fair share still applies.” / “Max runs at once” |
| CD-051 | P1 | “All inputs are admitted together in one step.”; “Either all 4,820 runs are admitted or none are. If admission fails…” | “All 4,820 runs start together. If the batch can’t start, nothing is charged.” |
| CD-052 | P2 | “In flight & waiting · 12 running · 1,820 queued” | “Running & waiting” |
| CD-053 | P1 | “Billing provider returned 402 card_declined”; “Billing API returned 404 customer_missing”; “Validation failed: amount_cents must be positive” | “Card declined”; “Customer not found”; “Amount must be positive” |
| CD-054 | P2 | “Failed runs keep their logs and payload for 30 days.” | “Failed runs keep their logs and input for 30 days.” |
| CD-055 | P1 | “running runs stop at their next heartbeat” | “running runs stop within a few seconds” |
| CD-056 | P2 | “Include input payload” | “Include input data” |

### Page 07 — Queues

| CD | Severity | Problematic copy / jargon | Suggested rewrite |
|---|---|---|---|
| CD-057 | P1 | `p95 wait`; “Rate limited · 512 of 600 starts/min”; “New runs wait durably.” | “Typical wait” or “95% of runs start within”; “Rate limited — retrying automatically”; “New runs wait safely.” |
| CD-058 | P1 | “p95 wait · target under 60s”; “Partner Sandbox is behind by 2 turns and goes next.” | “Typical wait · target under 60s”; “Partner Sandbox is next in line.” |
| CD-059 | P1 | “Each workspace gets a turn at the queue based on its weight.”; “Workspaces waiting more than 2 turns”; “A round is one pass through the workspaces…” | Use “customer” consistently: “Each customer gets turns based on weight.” / “Customers waiting more than 2 turns” / “A round is one pass through customers with runs waiting.” |
| CD-060 | P1 | “Share this queue fairly across workspaces”; “Turns are weighted per workspace.” | “Share this queue fairly across customers”; “Turns are weighted per customer.” |
| CD-061 | P2 | “Runs already in flight keep going and finish normally.” | “Running runs finish normally.” |
| CD-062 | P1 | “Pick one of the two ways to start claiming runs from this queue.”; “Keeps 12 slots open for documents.” | “Choose how this queue takes runs.” / “Keeps 12 slots available for documents.” |

### Page 08 — Workers

| CD | Severity | Problematic copy / jargon | Suggested rewrite |
|---|---|---|---|
| CD-063 | P1 | “Median heartbeat”; `p95 3.4s`; “Active leases”; `LEASES`; `LAST HEARTBEAT`; “sorted by last heartbeat” | “Last seen”; “Runs in progress”; “Median check-in”; remove p95/leases from the primary table |
| CD-064 | P1 | “Every heartbeat renews leases and reports free slots.”; `HEARTBEAT`; `LEASES RENEWED`; “Heartbeat age”; “Slots busy on this worker, sampled every 60 seconds” | “The worker checks in and reports available capacity.” / “Check-ins”; “Runs in progress”; “Capacity” |
| CD-065 | P2 | “runs claimed by worker-07” | “runs run by worker-07” |
| CD-066 | P1 | “Grants decide which queues and actions this worker may use. Changes… take effect at the next heartbeat (≤ 5s).”; “Changes apply to new leases. In-flight runs finish normally.” | “Permissions decide which queues this worker can use. Changes apply within 5 seconds. Running runs finish normally.” |
| CD-067 | P1 | “Claims work until drained.”; “sorted by last heartbeat” | “Takes work until you pause it.” / “sorted by last seen” |
| CD-068 | P1 | “heartbeats stopped”; “Leases held by stale workers are released after 2 minutes”; “after lease expiry”; `LEASES AT RISK`; “rejoins the fleet automatically”; “Token revoked … agent v1.4.2” | “Workers stopped checking in”; “Runs held by offline workers are reassigned after 2 minutes”; “Runs at risk”; “reconnects automatically” |

### Page 09 — Usage & Billing

| CD | Severity | Problematic copy / jargon | Suggested rewrite |
|---|---|---|---|
| CD-069 | P2 | “worker-minutes” is a product unit; fine once explained | Keep “worker minutes”; use the explanation once, not on every billing screen |
| CD-070 | P2 | “If overage stays off, new runs pause at 25,000.” (fine) | Keep; shorten duplicate projection sentences |
| CD-071 | P1 | “Admissions return 402 until capacity is added.” | “New runs wait in the queue until you add capacity.” |
| CD-072 | **P0** | “Admissions return HTTP 402 (quota_hard_cap_reached)”; raw JSON body `402 {"error":"quota_hard_cap_reached"...}`; “API admissions return 402” | “You’ve reached your monthly limit. New runs wait in the queue until you upgrade or add minutes.” Put the HTTP example in a developer details expander |
| CD-073 | P2 | “Overage is off — new runs wait at the cap.” (fine) | Keep; remove repeated “worker-minute” explainer from every billing screen |
| CD-074 | P2 | “We’re waiting for Stripe to confirm your change to Team.” | “We’re confirming your change to Team. This usually takes a few seconds.” |
| CD-075 | P2 | No material copy issue | Keep |
| CD-076 | P1 | “API admissions return 402”; “Only new admissions pause when the cap is reached.”; “Applies to the next admission after saving.”; “Not dollars — so a slow queue cannot surprise you.” | “New runs wait in the queue; nothing is lost.” / “Applies to new runs after saving.” / “Limits are measured in worker minutes, not dollars.” |
| CD-077 | P2 | No material copy issue | Keep |
| CD-078 | P2 | “Completed credit purchases are confirmed after payment succeeds.” | “Minutes are added as soon as payment succeeds.” |
| CD-079 | P2 | “Your bank declined the last charge (code: card_declined).” | “Your bank declined the charge.” |
| CD-080 | P2 | “Locked modules stay visible so you can see what resumes after payment.” | “Locked features stay visible so you can see what resumes after payment.” |

### Page 10 — Settings

| CD | Severity | Problematic copy / jargon | Suggested rewrite |
|---|---|---|---|
| CD-081 | P2 | “11 of 12 active members use a passkey or authenticator app.” | Keep; “11 of 12 members use a passkey or authenticator.” |
| CD-082 | P2 | No material copy issue | Keep |
| CD-083 | P2 | “map it from your SSO groups” (acceptable) | Keep; “Assign it to people or map it from SSO groups.” |
| CD-084 | P1 | “Scopes & least privilege”; `SCOPES`; “All scopes (test mode)”; “Scope keys to only what each service needs…” | Developer screen, so keep “scopes” but shorten: “Give each key only the permissions it needs.” Remove the long repeated explainer from every key screen |
| CD-085 | P2 | Same repeated scope explainer; “Store it in your secret manager as CADELORA_API_KEY.” (fine) | Keep; remove repeated “Treat them like passwords” and scope explainer |
| CD-086 | P2 | “14 connected workers lose access within about 30 seconds” (fine) | Keep |
| CD-087 | P1 | `p95 response time`; long HMAC-SHA256 verification paragraph | “95th percentile response time”; move the HMAC example to a “Verify signatures” docs link |
| CD-088 | P2 | HMAC-SHA256 paragraph is appropriate for webhook setup, but long | Shorten: “Each request is signed. Verify the signature using your signing secret.” Link to example |
| CD-089 | P2 | “upstream closed connection before headers” | “The endpoint closed the connection before responding.” |
| CD-090 | P2 | Same as CD-087/088 | Keep test-ping content; shorten signature explainer |
| CD-091 | P2 | `Erasure dry-run completed`; `sso.enforcement_enabled` | Audit event codes are acceptable in the log; add a plain-language description column if not already present |
| CD-092 | P2 | “Break-glass owners keep access.” | “Emergency owner accounts keep access.” |
| CD-093 | P2 | “Read from the signed SAML assertion.”; SHA256 fingerprint (expected on SSO config) | Keep technical details; shorten helper copy |
| CD-094 | P2 | “We sent a test SAML assertion through Okta…” (appropriate) | Keep |
| CD-095 | P2 | “Each request runs anonymize → schedule → purge.” | “Each request anonymizes data, schedules deletion, then deletes it.” |
| CD-096 | P2 | “replaces identifiers with a hash”; `usr_8c2e…41f9` | “replaces identifying details with a secure code”; keep user ID in a details row |
| CD-097 | P2 | No material copy issue | Keep |
| CD-098 | P2 | No material copy issue | Keep |
| CD-099 | P1 | “Read-only mode · Break-glass session active”; “Exit break-glass”; “incident INC-2041” | “Read-only support session”; “End support session”; “Incident 2041” |

### Page 11 — Status

| CD | Severity | Problematic copy / jargon | Suggested rewrite |
|---|---|---|---|
| CD-100 | P2 | “Share of successful 1-minute synthetic checks from 3 regions… The same numbers power SLA credits in Billing.” | “Based on checks every minute from 3 regions. These numbers also determine SLA credits.” |
| CD-101 | P1 | “Runs API p95 latency is 4.2s, up from 1.1s”; “database connection pool saturation”; “Run ingestion” | “The Runs API is slower than usual (4.2s, up from 1.1s).” / “database connection limits” / “New runs” |
| CD-102 | P1 | “worker lease table lock after a schema migration”; “run ingestion is unavailable”; “runs are queuing but not being dispatched” | “A database lock during an upgrade delayed new runs. We’re rolling it back.” |
| CD-103 | P2 | “rolling upgrade of 14 workers in us-east-1”; “Workaround: none needed” | “We’re upgrading workers in us-east-1.” / “No action needed.” |

### Page 12 — Global

| CD | Severity | Problematic copy / jargon | Suggested rewrite |
|---|---|---|---|
| CD-104 | P2 | “Stop a running run at its next heartbeat” | “Stop a running run” |
| CD-105 | P1 | “No heartbeat for 3m 12s. It still holds 2 leases that will be retried automatically.” | “A worker hasn’t checked in for 3m. Its 2 runs will be retried automatically.” |
| CD-106 | P1 | `Version 7 → 8 · If-Match "run_9f3k-v7" no longer matches` | “This run changed while you were viewing it. Reload to see the latest version.” |
| CD-107 | P2 | No material copy issue | Keep |
| CD-108 | P2 | “Ask an owner to grant you Queues · View in Acme Production” | “Ask an owner for access to Queues in Acme Production.” |

### Page 13 — Differentiators A (current effective frames)

| CD | Severity | Problematic copy / jargon | Suggested rewrite |
|---|---|---|---|
| CD-109 | P1 | `eff_9f3k_c21a` Action ID; “Confirm what happened when a run is interrupted.” (fine); `send_refund`; “Across 4 customers” | Use `act_…` IDs consistently; “Confirm what happened when a run was interrupted.” |
| CD-110 | P1 | `eff_` IDs; “Every action your runs take, with proof it happened.” | `act_` IDs; “Every action your runs take, with a record of what happened.” |
| CD-111 | **P0** | `fencing_token 7f2c… · control_epoch 7` visible; `eff_9f3k_c21a`; “Picked up by worker w-07 · time limit 30s”; `rec_4f8a2c` | Remove raw fencing_token/control_epoch from visible UI; use `act_…`; “Worker w-07 started this attempt”; move internals to a copyable diagnostics row |
| CD-112 | **P0** | Same raw `fencing_token` / `control_epoch`; `eff_` ID; modal over dense page | Same as CD-111; keep only “It went through / It didn’t go through — replay”, receipt reference, reason |
| CD-113 | **P0** | Same raw fields; `eff_` ID; “Integrity check Passed · 9f3c41d8…c21a”; `rec_4f8a2c` | Hide raw fields; show “Receipt ID rec_4f8a2c” and “Verified by Cadelora”; move hash to advanced/export only |
| CD-114 | P1 | “Turns banked”; “Largest share”; “Typical wait”; “95% of runs wait under”; “How turns are decided”; 4 KPIs + chart + warning + next turns + table | Rename “Turns banked” → “Saved turns”; cut “How turns are decided” to one tooltip; reduce to 2 KPIs + chart + table |
| CD-115 | P1 | Repeats CD-114 background; “Turns banked”; “Fair share simulator”; “Largest share”; “Typical wait” | Keep simulator drawer; collapse background details; use “Saved turns”; cut duplicate KPIs inside drawer |
| CD-116 | P1 | “Turns banked”; `idem_2b7d91e0` as Request ID; “USAGE LIMIT”; “Worker w-07” | “Saved turns”; use `req_…` for Request ID; “Usage limit” |
| CD-117 | P1 | “Turns banked”; “Needs a check”; “Fair-share position”; “On track”; 5 KPI cards + 5 panels | “Saved turns”; “Needs review”; cut to 3 KPIs; move portal/upcoming/recent activity to tabs |
| CD-118 | P1 | “Turns banked”; “Fair-share report”; dense report overlay over dense page; “42,180 turns” | “Saved turns”; keep report as a focused modal or separate page; remove duplicate background panels |
| CD-119 | P1 | Customer portal exposes “Your fair share”, “34% of turns in payments”, “2 turns banked”, “Usage limit $239.80 of $500”; four “Download” nodes in extraction (layout risk) | Customer portal should show “Your work / Recent runs / Next scheduled run”; hide internal fair-share mechanics and internal usage limit; verify Download column layout |
| CD-120 | P2 | “Run run_9f3k”; “Provider ref msg_8821ac” | “Run 9f3k” or just the run ID; “Provider reference” |
| CD-121 | P1 | “SSL active · managed by Cadelora”; “Field visibility” HIDDEN/REDACTED/VISIBLE; “Run details · Internal scheduling details”; “Worker ID” | “HTTPS enabled”; “Fields customers can see”; “Queue and worker details”; “Worker” |
| CD-122 | P1 | `idem_2b7d91e0` as Request ID; “Provider ref”; “Worker w-07” | `req_…` Request ID; “Provider reference”; keep worker only in advanced details |
| CD-123 | P2 | “Passkey required”; “Claude Code (AI)”; “Replays over 10 runs”; “Deleting archived runs” (all mostly plain) | Keep; standardize “Approval required” badge if passkey is not always required |
| CD-124 | **P0** | `fencing_token 7f2c… · control_epoch 7`; `eff_9f3k_c21a` Action ID; “Action status Needs a check”; “Payload changes” diff | Remove raw token/epoch; `act_` ID; “Needs review”; label diff “What will change” |
| CD-125 | P1 | “Ask a human before money moves.”; “No self-approval”; “two people”; “The most specific rule wins: run, then queue, then workspace.” | “Choose which actions need approval before they run.” / “The requester can’t approve their own request.” / “The most specific rule wins.” |
| CD-126 | P1 | “Set a limit before the bill arrives. Running jobs finish; new work follows your rules.”; “Spend controls” vs “Spend limits” vs “Create limit”; “Hold new work / Block new runs / Throttle to 1 slot / Pause task / Run one at a time” | “Set limits on usage. Running jobs finish; new runs follow these limits.” / unify page and section naming / use “Pause new runs”, “Block new runs”, “Limit to 1 at a time” |
| CD-127 | P1 | “Runs with priority 8 or higher still start at the limit.”; “Keep urgent work running”; dense drawer over dense table | “Urgent runs can still start at the limit.”; explain priority in a tooltip; simplify drawer to 3 fields + impact summary |
| CD-128 | P1 | “WHY IT WAS FREE”; “Free”; “worker-min billed this cycle”; “0.0 worker-minutes billed”; “Served from cache”; “Duplicate skipped” | “Why this run was free”; “No charge”; “Worker minutes billed this cycle”; keep plain reasons |
| CD-129 | P1 | “Nothing shifts without notice.”; “Cadelora marks the run skipped instead of guessing.”; “Skipped time / Repeated time”; dense 12-month grid + table | “Clocks change twice in the next 12 months. Runs that can’t happen are marked skipped.” / “Cadelora marks the run skipped.” |
| CD-130 | P2 | “Catch up · 3”; “Skip · paused”; “Blocked — spend limit”; “Runs started this month” | “Catch up (3)”; “Skipped — paused”; “Blocked by spend limit”; keep |
| CD-131 | P2 | “Detected at 08:14:22 UTC · 44m 22s late”; “TYPE ADD TO CONFIRM”; “attributed to you (Musa Adeyemi)” | “Found at 08:14 UTC (44m late)”; keep confirmation; “created in your name” |
| CD-132 | P1 | “Shadow replay”; “Dry run / Shadow / Live”; “outside actions”; “Reuse completed actions”; `idem_7f3c19a2` Request ID; “Shadow and bulk replay are on Team and above. Dry run is on every plan.” | “Test run” / “Safe replay” / “Live run”; “blocks outside actions”; `req_…`; move plan upsell to a single link |
| CD-133 | P1 | “Why replay history matters” panel; “Dry run / Shadow / Live”; “Original vs shadow output”; “Replay from shadow (live)”; “worker-min”; “by agent claude-code” | “Replay history”; “Test run / Safe replay / Live run”; “Original vs safe replay output”; “worker minutes”; remove “Why this matters” panel |
| CD-134 | P2 | “Needs review — 0 members”; `WORKER-MIN`; “Action / File” columns | “Needs review — none”; “Worker min”; keep table columns but shorten headers |
| CD-135 | P2 | “TYPE REPLAY 5 TO CONFIRM”; “Replaying failed runs and exports are included on every plan.”; “worker-min” | Keep confirmation; move plan sentence out of modal; “worker minutes” |
| CD-136 | P1 | “Agent identities”; “AI connection”; `ags_71c2`; “read, propose replay”; “CAN READ / CAN SUGGEST”; “Agents can look.”; “Approval limits” link | “AI connections” / “Agents”; “Agents can read data and suggest changes.”; “Approval policies” link; keep session IDs in a details column |
| CD-137 | P1 | “Agent claude-code wants to replay 12 runs”; “Action ID 3a7b91c4d0e2f6a8…e8f2”; “Impact 48% of per-approval limit”; “Approval limits” link; “Window” | “Claude Code wants to replay 12 runs”; “Request ID”; “Impact”; “Approval policies” link; “Expires” |
| CD-138 | P1 | “failover or a suspected split”; “Failover runbook”; “Last restore drill”; “Last recovery test”; “Worker versions v2.4.1 (3) · v2.4.3 (12)”; “Reset 4” | “Pause and reset workers during failover or if two workers claim the same work.” / “Recovery runbook” / “Last recovery test” / “Reset 4” (keep reset as product noun) |
| CD-139 | P1 | “Pause / Reset / Verify”; “Old reset 4 · permanently retired”; “Runs held by old workers return to their queues and restart under reset 5”; “Actions without a confirmed result are marked unknown in Actions”; “TYPE RESET WORKERS TO CONFIRM” | Keep flow; shorten “Runs held by old workers return to their queues and restart.” / “Actions with no confirmed result move to Actions for review.” |
| CD-140 | P2 | “Evidence for your controls, generated from real activity.”; “SOC 2 control evidence”; “manifest”; “DPA”; “Free-run ledger included” | “Evidence generated from your workspace activity.”; keep compliance terms; “Free-run ledger included” → “Usage ledger included” |
| CD-141 | P2 | “Freshness badges”; “Stale 45s”; “Partial — 2 of 3 sources”; “Unknown — last known 10:40”; “Degraded — 1 component”; “Action ID act_2b7c…91” | Keep; “Action ID” prefix now `act_` — align CD-109/111/124 to `act_` too; shorten badge helper copy |
| CD-142 | P2 | “Apps and agents that can work in Acme Production.”; “WORKSPACE POLICY”; “ACCESS KEY tbk_ai_…” | Keep; “Apps and agents connected to Acme Production.”; “Access key” |
| CD-143 | P1 | “App ID / Access ID”; “confirmation rules”; “Rate limit 120/min · 20 changes/min”; “Parallel waits / Max wait 25 s”; “Dry run by default”; “changes start as a dry run” | Keep connection detail but plain-label “Approval rules”; “Concurrent approvals” or remove “Parallel waits”; “Test run by default”; “120 requests/min” |
| CD-144 | **P0** | `Advanced: TASKBRAE_ARTIFACT_BACKEND=archil`; `Endpoint s3.green.us-east-1.aws.prod.archil.com · mode archil`; “New files are saved to both stores during the move”; `Archil` provider | Remove env var and internal endpoint from UI; “Files are being copied to new storage. New files are saved to both while the move runs.” Show provider only in advanced/storage details |
| CD-145 | P1 | 8-column table (FILE/RUN/STORAGE/REGION/INTEGRITY/RETENTION/SHARE) + usage rail; “Copying to Archil · 62%”; “Archil”; “dsk-4f8a…3d16”; “Egress · 7.4 GB”; “Storage keys never reach the browser” | Reduce table to File / Run / Size / Expires / Share; move storage provider, region, integrity, disk ID to a details drawer; “Copying files · 62%” |
| CD-146 | P1 | “Sandboxed execution”; “On-demand / Persistent sandbox”; “/mnt/archil”; “1 vCPU / 2 GiB”; “$0.055/vCPU-hr + $0.020/GiB-hr”; “Egress”; “api.stripe.com signs in for you”; “cloud metadata” | Keep sandbox page for developers but add a plain summary at top: “Run untrusted tasks in an isolated environment.” Move pricing formula, mount paths, metadata details into expandable sections |
| CD-147 | P1 | `DRY RUN REQUIRED`; `DRY RUN & GUARDRAILS`; “Require a dry run before changes”; “Create action IDs automatically”; “6 actions changes check before running” (grammar); “Two-step sign-in is required for destructive actions.” | “Test run required”; “Test run & guardrails”; “Run a test before changes”; “Create action IDs automatically”; “6 actions run a test before changing anything”; “Passkey required for destructive actions.” |

### Legacy duplicates still present on page 13 (must delete/archive)

| Old node | Old frame name | Severity | Why it still matters |
|---|---|---|---|
| `32:16543` | CD-109 · Effects — Needs resolution | **P0** | “Prove what happened. Resolve unknown effects without guessing.”; `Effects`, `effect key`, `tenant`, `handler`, `fence`, “4 tenants · 6 handlers” |
| `32:16840` | CD-110 · Effects — All / Resolved | **P0** | “Every side effect, with the evidence that proves it.”; `tenant`, `handler`, `fence`, `eff_` IDs |
| `32:17168` | CD-111 · Effect detail — Proof chain | **P0** | “Proof chain”; `fencing_token`, `control_epoch`, `tenant`, `fence`, `epoch`, “Lease expired”, “Worker stopped heartbeating” |
| `32:17406` | CD-112 · Resolve effect dialog | **P0** | Same raw internals; “Resolve effect”; “fence 43”; `control_epoch` |
| `32:17688` | CD-113 · Effect certificate preview | **P0** | “Effect certificate”; `sha256`, `ed25519`, `control_epoch`, `fence`, `epoch` |
| `32:18065` | CD-114 · Queues → Fair share (Control room) | **P0** | “Deficit ledger”; “credits”; `p95 wait`; “Starvation risk”; `tenant`-style customer labels |
| `32:18396` | CD-115 · Fair share — Simulator drawer | **P0** | Same “Deficit ledger”, “credits”, `p95 wait`, “Starvation risk” |
| `32:18810` | CD-116 · Why this order? drawer | **P0** | `QUOTAGUARD`; “fence epoch”; `idem_`; “credits” |
| `32:19065` | CD-117 · Tenant 360 | **P0** | “Tenant t_acme”; “Fair-share deficit”; “80 credits”; “Unknown effects”; `p95 wait` |
| `32:6121` | CD-120 · Customer portal — Runs / Run detail | P1 | Old title and old “Artifacts” wording; replaced by new CD-120 |
| `32:6591` | CD-122 · Share link create/manage | P1 | Old title and old copy; replaced by new CD-122 |

---

## 4. Global patterns to fix across all screens

### 4.1 Repeated template bloat on pages 13–15
Almost every new screen uses the same stack: page title + helper line + banner + four KPI cards + primary table + two or three right-rail panels + footer upsell sentence. At 1440×900 this forces 9–10.5px body text and makes every screen feel equally important.

**Fix:** one primary job per screen. Keep at most **two** KPI cards, one primary table, and one secondary panel. Move the rest into tabs, a details drawer, or a “How this works” link. Raise minimum body copy to 11px and table text to 11px where possible.

### 4.2 Trust-language tic (AI-slop cadence)
Repeated constructions:
- “Prove what happened… without guessing.” / “We don’t guess a state.” / “instead of guessing.”
- “No stale green.” / “Nothing shifts without notice.” / “Nothing was rejected or lost.” / “No data is copied, restored or deleted.”
- “We won’t re-run this action until someone confirms what happened.”
- “We won’t retry this action until someone confirms what happened.”
- “Never silently…” / “Nothing fires twice or silently shifts.”

These read as a brand trying to sound trustworthy rather than simply stating behavior. **Fix:** state the behavior once in plain language: “If a worker stops mid-task, the action pauses until someone confirms what happened.” Do not repeat the trust claim in the banner, card, dialog, and footer on the same screen.

### 4.3 Forced contrasts and triads
Examples:
- “New runs are held, not lost.”
- “Not dollars — so a slow queue cannot surprise you.”
- “Nothing to remember, nothing to type, nothing to phish.”
- “No shared secret to leak or reuse.”
- “No data is copied, restored or deleted.”
- “Approvals never expire silently.”
- “Original run and logs stay unchanged.”

**Fix:** replace with direct statements. “New runs wait in the queue.” “Limits are measured in worker minutes.” “No password to remember.” “The original run and logs stay as they are.”

### 4.4 Plan/upsell footer repeated on every screen
“Spend limits, alerts, and the usage ledger are included on every plan. Forecast is on Pro and above.”; “Dry run is on every plan; shadow and bulk replay are Team and above.”; “Missed runs and run history are included on every plan.”; “Evidence packs and auditor sessions are Enterprise features.”; “Read-only AI access is on Pro and above.”; “Multi-timezone comparison is included on Team and above.”; “Alerts are included on every plan.”

This appears on nearly every page 13–15 screen and reads like a pricing table pasted into the footer. **Fix:** remove from page bodies; put plan availability in a single “Plan & usage” panel or a tooltip next to the feature name. If a feature is gated, disable the control and show one short line next to it.

### 4.5 “Why this matters / How it works” helper panels
Examples: “How turns are decided” (CD-114/115/118), “Why replay history matters” (CD-133), “How policies apply” (CD-125), “What happened” timeline (CD-111/112/113), “How agent access works” (CD-136), “Cadelora stays in control” (CD-146), “How this line was calculated” (CD-128).

**Fix:** keep one short sentence or a tooltip. Remove multi-step explainer panels from the main canvas unless this is an onboarding or empty state.

### 4.6 Raw internals in visible UI
Banned or gated terms still visible:
- `fencing_token`, `control_epoch`, `fence`, `epoch`, `QUOTAGUARD`, `idempotency key`, `idem_`, `eff_`, `act_`, `ags_`, `dsk_`, `tbk_ai_`, `conn_`, `rec_`, `sha256`, `ed25519`, `manifest sha`, `TASKBRAE_ARTIFACT_BACKEND=archil`.
- HTTP/error codes: `402`, `403`, `409`, `QUOTA_HARD_CAP_REACHED`, `Retry-After`, `If-Match`, `card_declined`, `customer_missing`, `amount_cents`.
- Infra terms: `p95`, `p50`, `tenant`, `handler`, `admission`, `lease`, `heartbeat`, `split-brain`, `egress`, `storage shards`, `worker-min`, `microVM` (where present).

**Fix:** define a **visible-UI allowlist**. Raw identifiers and protocol fields belong in an “Advanced” disclosure, a copyable diagnostics block, or API docs. If a raw field must be shown for support, pair it with a plain label: “Attempt token (for support)”.

### 4.7 Terminology sweep
Create a one-page glossary and apply it across all 147 screens. The table in section 2 is the starting point. Highest-impact replacements:
- Effects → **Actions** (and delete legacy Effects frames).
- Tenant → **Customer**; Organisation → **Workspace**.
- Handler → **Task**.
- Deficit / credits → **Saved turns** (or “extra turns”).
- Fence epoch / rotate epoch → **Reset** / **Reset workers**.
- Dry run / Shadow → **Test run** / **Safe replay**.
- Misfire → **Missed run**.
- Break-glass → **Support session**.
- Spend controls / Spend limits → **Spend limits**.
- Approval limits → **Approval policies**.

### 4.8 Inconsistent labels and casing
- “Needs a check” vs “Needs review” vs “Needs attention”.
- “Create limit” vs “Create spend limit”; “Add connection” vs “Add agent identity”; “Create share link” vs “Share this run”; “Add run” vs “Add missed run”.
- “Read only” vs “Read-only”; “Two people” vs “2 approvers”; “DRY RUN” vs “Dry run”; “Passkey required” vs “Two-step sign-in”.
- Mixed sentence case and Title Case in table headers and badges.

**Fix:** sentence case everywhere; buttons are verb + object; badges are adjectives or short noun phrases; table headers are uppercase only at 9–10px with consistent abbreviations.

### 4.9 Em dash and mid-dot overuse
The copy relies on em dashes and `·` separators for rhythm: “held, not lost — they start…”, “No shared secret —”, “Sign-in completes in under a second — no password is sent.”, “The worker stops at its next heartbeat — usually within 10 seconds.”, plus nearly every metadata row uses `·`.

**Fix:** allow one em dash per screen at most; use periods for separate ideas; keep `·` only for compact metadata rows.

### 4.10 Visual density and table overload
Observed:
- CD-145 Artifacts: 8 columns + right usage rail + modal.
- CD-111/112/113: proof timeline + details + provider reply + activity + receipt in one view.
- CD-114/115/118: 4 KPIs + chart + warning card + next turns + explainer + table.
- CD-126/127: forecast card + spike card + 6-row table + warning banner + drawer.
- CD-136/143: identity table + right policy rail + sessions table; 9-row permission matrix + 5 activity rows.

**Fix:** cap visible columns at 5–6; move secondary fields to a row-expand or details drawer. Use one warning/banner per screen. Remove duplicate summaries of the same number in KPI + table + callout + footer.

### 4.11 Duplicate old frames on page 13
Old `Effects`, `Tenant 360`, `Deficit ledger`, `Proof chain`, `Resolve effect`, `Effect certificate`, old CD-120 and old CD-122 are still present alongside new frames. They create contradictory copy and will be mistaken for current work.

**Fix:** delete or move to an “Archive — do not review” page before the next design review.

### 4.12 Third-party and wrong-brand names in UI
- `TASKBRAE_ARTIFACT_BACKEND=archil` on CD-144 is a wrong-brand/env leak.
- `Archil` appears as user-facing storage provider on CD-144/145/146.
- `Stripe` on CD-074 is probably fine, but “Confirming your subscription change with Stripe” can be “Confirming your change”.
- `MinIO`, `dsk-…`, S3 endpoint, `cloud metadata`, `api.stripe.com signs in for you` are implementation details.

**Fix:** remove Cadelora env var immediately. Show provider names only where the user configured them (e.g., storage backend settings, advanced details). Use generic labels in default views: “Primary storage”, “US East”, “Encrypted”.

---

## 5. Recommended fix order (batches)

### Batch 0 — Cleanup before any other edit
1. Delete/archive the 11 legacy duplicates on page 13 (`32:16543`, `32:16840`, `32:17168`, `32:17406`, `32:17688`, `32:18065`, `32:18396`, `32:18810`, `32:19065`, `32:6121`, `32:6591`).
2. Add the glossary from section 2 to the design system docs so future frames use one term per concept.
3. Freeze new page 13–15 copy changes until Batch 1 and Batch 2 land, to avoid re-introducing old terms.

### Batch 1 — P0 jargon purge (key screens)
1. **CD-111 / CD-112 / CD-113 / CD-124:** remove `fencing_token` and `control_epoch` from visible UI; replace `eff_` with `act_`; move raw fields to a copyable “Diagnostics” row or remove entirely.
2. **CD-144:** remove `TASKBRAE_ARTIFACT_BACKEND=archil` and internal S3 endpoint; replace “Archil” in default view with “Primary storage”; rewrite dual-store migration copy in plain language.
3. **CD-023 / CD-072:** remove `QUOTA_HARD_CAP_REACHED`, `Retry-After`, raw JSON body, and “admissions”; use “You’ve reached your monthly limit. New runs wait in the queue…”.
4. **CD-025 / CD-026 / CD-027:** remove `FENCE EPOCH`, `QUOTAGUARD`, `Idempotency key`, lease/heartbeat/fence-epoch details from the default summary; remove “Cancel run” from terminal failed runs.
5. **CD-031 / CD-032 / CD-033 / CD-036:** keep technical detail only in Advanced; replace “run unit”, “idempotency key”, “lease”, “heartbeat” with plain equivalents.

### Batch 2 — AI-slop headline and trust-language rewrite
Rewrite in this order:
1. CD-125 “Ask a human before money moves.”
2. CD-126 “Set a limit before the bill arrives. Running jobs finish; new work follows your rules.”
3. CD-129 “Nothing shifts without notice.” / “instead of guessing.”
4. CD-109/110/111 “Prove what happened…” / “proof it happened” (and remove old duplicate copy).
5. CD-007 “Phishing-resistant by design.” / “Nothing to remember, nothing to type, nothing to phish.”
6. CD-001 “Every run, every retry, in one place.” / “RUN ENGINE · BUILT FOR PRODUCTION”.
7. CD-003 “SSO your security team will approve.”
8. CD-005 “A link, a new password, and you’re back.”
9. CD-009 “Your new home for background jobs.”
10. Sweep all pages for: “Nothing shifts without notice”, “We don’t guess”, “No stale green”, “held, not lost”, “not dollars”, “never silently”, “Nothing was rejected or lost”.

### Batch 3 — Density reduction on pages 13–15
1. CD-114 / CD-115 / CD-118: remove “How turns are decided” panel and one KPI row; rename “Turns banked” → “Saved turns”; reduce background duplication in simulator/report.
2. CD-117: cut from 5 KPI cards + 5 panels to 3 KPIs + 2 panels; move portal/upcoming/activity into tabs.
3. CD-132 / CD-133: rename modes to Test run / Safe replay / Live run; remove “Why replay history matters”; collapse duplicate preview and activity.
4. CD-136 / CD-137: rename “Agent identities” → “AI connections / Agents”; remove `ags_` IDs from primary rows; fix “Approval limits” links to “Approval policies”.
5. CD-145 / CD-146: reduce table to 5 columns; move provider/disk/integrity/egress/pricing internals to details drawers.
6. CD-147: fix “6 actions changes check before running”; replace “dry run” labels with “test run”; remove repeated guardrail explainers.
7. Remove plan/upsell footer sentences from all page bodies; replace with one contextual link.

### Batch 4 — Terminology sweep pages 03–12
1. Replace “p95/p50” with plain labels or “95th percentile” where space allows.
2. Replace “tenant/handler/organisation” with “customer/task/workspace”.
3. Replace “misfire” with “missed run”; “admitted/admission” with “started/start”; “lease/heartbeat” with “worker check-in/runs in progress” in default views.
4. Replace “break-glass” with “support session”; “run unit” with “run”; “worker-min” with “worker minutes” in prose.
5. Unify “Needs a check / Needs review / Needs attention” → “Needs review”.
6. Unify “Spend controls / Spend limits” and “Approval policies / Approval limits”.

### Batch 5 — Secondary P1/P2 polish
1. CD-018, CD-021, CD-024, CD-028–030, CD-034–035, CD-037–038, CD-044, CD-046–047, CD-049–053, CD-055, CD-057–060, CD-062–064, CD-066–068, CD-071, CD-076, CD-084, CD-087, CD-099, CD-101–102, CD-105–106.
2. CD-119–122, CD-128, CD-130–131, CD-134–135, CD-138–139, CD-143.
3. Replace raw error strings and internal IDs with plain messages plus optional developer details.
4. Fix inconsistent button labels and sentence case.

### Batch 6 — Verification
1. Run a scripted text lint across all CD frames for banned terms: `fencing_token`, `control_epoch`, `fence`, `epoch`, `QUOTAGUARD`, `idempotency`, `idem_`, `p95`, `p50`, `tenant`, `handler`, `deficit`, `credits`, `admission`, `402`, `403`, `409`, `QUOTA_HARD_CAP`, `Retry-After`, `If-Match`, `dry run`, `shadow`, `break-glass`, `misfire`, `Archil`, `TASKBRAE`, `worker-min`.
2. Verify zero hits in visible UI except an explicit allowlist for developer/advanced panels.
3. Re-screenshot the worst 15 screens after fixes and compare density/legibility.
4. Confirm page 13 has no legacy duplicates and all new frames use `act_` IDs consistently.
