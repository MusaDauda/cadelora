# Cadelora UI Copy Guide & Jargon Glossary

**Status:** Definitive, v1.0  
**Audience:** Designers, product managers, engineers, and AI agents writing or auditing Cadelora UI copy.  
**Scope:** All product surfaces in the console, settings, onboarding, customer portal, emails, empty/error states, tooltips, and microcopy. This guide is the source of truth for auditing and rewriting the 147 Figma screens.  
**Companion docs:** `research/97-competitor-language-and-ia.md`, `research/99-master-design-synthesis.md`, `research/101-unique-differentiators.md`, `design/COLOR-SYSTEM.md`.

---

## 0. The 60-second version

### Top 10 rules

1. **Write the outcome, not the mechanism.** Say what the user can see, decide, or do. Keep `fencing_token`, `control_epoch`, `DRR`, `RunBudget`, and `RLS` out of primary UI.
2. **Lead with the object and the action.** Buttons and titles are specific: "Replay 12 runs", "Pause queue invoices", "Create API key". Never "Submit", "Continue", or "Confirm".
3. **Sentence case everywhere.** Headings, tabs, buttons, chips, table headers, and labels. No title case, no ALL CAPS except optional tiny eyebrow labels.
4. **One idea per sentence. One job per paragraph.** Helper text is 1–2 short sentences. If a card needs a paragraph, the card is doing too much.
5. **Say the consequence before the click.** Destructive and high-impact actions name the object, count, scope, what stops, what survives, and whether it can be undone.
6. **Be honest about state.** Never fake success, never render `0` for unknown, never hide stale data. Use `Unknown`, `Stale`, `Partial`, `Conflict`, and `Forbidden` as first-class states.
7. **Numbers need context.** Every metric names its time window, denominator, or definition. "95% of runs wait under 4m 10s" beats "p95 4m 10s".
8. **Progressive disclosure is mandatory.** Primary UI = plain language. `Advanced` = copyable IDs, fence/lease detail, hashes, and operator diagnostics. Docs/API = full technical terms.
9. **Human, not cute. Calm, not salesy.** No "Oops!", "Success!", "Seamlessly", "Supercharge", exclamation marks, or fake enthusiasm. No vague grandeur ("Prove what happened").
10. **Use one name for one thing.** Run, task, attempt, queue, worker, effect, file, workspace, tenant, customer portal. Pick the term in this guide and never alternate for variety.

### Top 10 term replacements

| Don't show in primary UI | Show instead |
|---|---|
| `fencing_token` / fence epoch | "Attempt 2" in the run timeline; "Fence 42" only under **Advanced · Lease & fence** |
| `control_epoch` / rotate epoch | "Worker reset" / "Reset worker access" |
| `effect_key` / effect ledger | "Effect" / "Effects" / "Effect ID" (copyable, in Advanced) |
| `DRR` / deficit / credits / service share | "Fair share", "Behind its fair share", "Share of runs", "Guaranteed share" |
| `RunBudget` / admission / `402` | "Usage limit", "Monthly limit reached", "New runs are paused" |
| `idempotency key` / idempotent | "Request ID", "Duplicate protection", "Safe to retry" |
| `handler` / `run_task` | "Task" / "Run task" |
| `dead-letter` / redrive | "Failed after 5 attempts" / "Needs attention" / "Replay" |
| `dry_run` / confirmation token / four-eyes / quorum | "Preview" / "Approval" / "Two-person approval" / "Requires 2 approvers" |
| `Archil` / disk / mount path | "Storage" / "Files" / "Storage provider: Archil" only in Advanced or billing detail |

---

## 1. Voice

### 1.1 Voice attributes

Cadelora sounds like a senior platform engineer who is calm under pressure and respects the reader's time.

| Attribute | What it means in practice | Sounds like |
|---|---|---|
| **Professional** | No slang, no jokes in failure states, no marketing voice inside the product. | "Monthly limit reached. New runs are paused." |
| **Calm** | State facts. Do not dramatize, apologize excessively, or blame the user. | "We couldn't confirm whether the refund was sent. Review the effect before retrying." |
| **Precise** | Use exact counts, names, timestamps, and scopes. Avoid "some", "several", "soon", "may". | "3 of 12 runs failed. 2 are waiting to retry." |
| **Enterprise-trustworthy** | Explain boundaries, permissions, audit trails, and reversibility. Never imply a guarantee the system cannot keep. | "This approval is for one exact action. If the agent changes anything, the request expires." |
| **Human** | Plain words, active voice, short sentences. Explain jargon once, then use the plain term consistently. | "Runs start in order as capacity allows." |

### 1.2 Voice dials

Use the same voice everywhere, but adjust three dials:

| Surface | Formality | Detail | Warmth |
|---|---|---|---|
| Onboarding, empty states | Medium | Low: one next step | Medium: welcoming, not cute |
| Operator console, run detail | Medium-high | Medium: facts, counts, timestamps | Low: calm and direct |
| Billing, security, destructive actions | High | High: consequences, scope, audit | Low: neutral and exact |
| Customer portal (tenant-facing) | Medium | Low-medium: status and next step | Medium: reassuring, plain |
| Errors and incidents | High | Medium: what happened, what to do, request ID | Low: no blame, no jokes |
| Docs and API reference | Medium | High: technical terms allowed | Low |

### 1.3 Do / Don't

| Do | Don't |
|---|---|
| Use active voice: "Cadelora checks approvals before running the action." | Passive voice: "The action will be validated by the approval system." |
| Name the object: "Cancel run `run_9f3k`?" | Bare verb: "Cancel?" |
| Give the next step: "Update your payment method to keep runs starting." | Dead end: "Payment failed." |
| Use numerals for counts and units: "3 runs", "12 days", "$420.00". | Vague quantifiers: "some runs", "a few days", "soon". |
| Use sentence case: "Create schedule", "Recent deliveries". | Title case or ALL CAPS: "Create Schedule", "RECENT DELIVERIES". |
| Say "can't" in UI; reserve "cannot" for legal or formal notices. | Stiff contractions everywhere: "cannot be processed at this time". |
| Keep helper text to 1–2 sentences. | Write a paragraph inside a settings card. |
| Use "we" only when Cadelora is doing something: "We couldn't confirm the result." | Blame the user: "You entered invalid data." |
| Use "you" for the user's actions: "You can replay this run." | Anthropomorphize the system: "The queue is unhappy." |
| Say "Beta" or "Preview" and name the scope. | Hide maturity: "New!" or "Coming soon" with no context. |
| Use the same term for the same object everywhere. | Alternate "run / job / task / execution" for variety. |

### 1.4 Mechanics

**Capitalization**
- Sentence case for headings, page titles, tabs, buttons, chips, column headers, menu items, and field labels.
- Capitalize proper nouns only: Cadelora, Stripe, Slack, GitHub, Claude, ChatGPT, Cursor, Archil (only when the provider name is needed), and product surface names when referring to the page: Runs, Schedules, Batches, Queues, Workers, Effects, Settings.
- Do not capitalize feature concepts: "fair share", "customer portal", "approval policy", "spend limit", "worker-minutes".
- Status chips use sentence case: `Running`, `Needs attention`, `Confirmed applied`, `Unknown`, `Paused`.

**Punctuation**
- Use periods for full sentences. Omit periods from short labels, buttons, chips, and table headers.
- Use the Oxford comma in lists of three or more: "runs, schedules, and files".
- Avoid em dashes. Use a period, comma, colon, or parentheses. One em dash in a long screen is already too many.
- No exclamation marks in product UI. No ellipsis except for menu items that open a dialog needing more input ("Replay run…") and loading text ("Loading runs…").
- Avoid slashes in UI labels. Write "and" or "or". Slashes are allowed in units (`$0.05/vCPU-hr`) and API paths.
- Use straight quotes in code and IDs; curly quotes are optional in prose. Be consistent within a screen.
- Do not use "etc.", "e.g.", or "i.e." in UI. Say what you mean.

**Numbers, dates, time, units**
- Use numerals for counts and measurements: "1 run", "3 runs", "14 days", "95%".
- Currency: symbol plus two decimals for money the user pays or sees: `$420.00`. Approximate estimates can use whole dollars: "about $40".
- Units: "worker-minutes", "GiB", "MiB", "GB", "vCPU", "req/min". Do not invent mixed units in one table.
- Percent: no space: `85%`. Use a space between number and unit: `12 GiB`, `4m 10s`, `25 s`.
- Time: relative by default ("2 min ago"), absolute on hover or in detail ("Nov 28, 2026, 09:58 UTC"). Always label UTC when showing absolute server time.
- Durations: `12s`, `4m 10s`, `2h 14m`, `3 days`. Use words in prose: "after 5 attempts".
- Dates: `Nov 28, 2026` in UI; `2026-11-28` only in logs, exports, or API contexts.
- Ranges: use "to" in prose ("1 to 7 of 7") and an en dash in compact tables (`1–7`).
- Percentiles: never show bare "p95" without a definition. Prefer "95% of runs wait under 4m 10s". In dense operator charts, "Wait time (p95)" plus tooltip is allowed.

**IDs, code, and monospace**
- Use monospace only for IDs, keys, hashes, code, paths, error codes, and log lines.
- Truncate long IDs in the middle with an ellipsis: `run_9f3k…c21a`. Always pair with a copy button.
- Never put an internal ID in a sentence unless the user needs it to act or support a case: "Run `run_9f3k` failed after 5 attempts." Not "The job with id 01933a12-… failed."
- Never show table or column names (`cadelora.jobs`, `state`, `tenant_id`, `created_at`) in UI.

### 1.5 Reading level and length

- Target: a smart operator who is busy, not necessarily a distributed-systems specialist.
- Page subtitle: one sentence, under 90 characters where possible.
- Helper text: 1–2 sentences, under 160 characters where possible.
- Tooltip: 1 sentence, under 120 characters. Critical information must not live only in a tooltip.
- Button: 1–4 words, verb first.
- Empty state: title + 1 sentence + primary action. Optional secondary link to docs.
- Error: title + 1 sentence + next action + request ID in details.
- Confirmation: title names object; body states consequence in 1–3 short sentences.

### 1.6 Words we use and words we avoid

| Use | Avoid |
|---|---|
| run, task, attempt, queue, worker, schedule, batch, file, effect, workspace, tenant, customer portal | job execution, handler, DLQ, artifact, org, tenant portal (in customer-facing copy), control plane |
| start, queue, pause, resume, replay, cancel, retry, review, approve, reject, resolve | admit, dispatch, fence, redrive, terminate (unless matching a specific product concept), execute |
| usage limit, spend limit, monthly limit, limit reached | RunBudget, hard cap, soft cap, quota throttle, 402 |
| fair share, guaranteed share, share of runs, waiting | DRR, deficit, quantum, service share, credits (for fairness) |
| preview, test run, test replay | dry run, shadow execution, canary |
| approval, approver, two-person approval | four-eyes, quorum, confirmation token, canonical command |
| storage, files, upload, download, share link | Archil, disk, bucket, object key, mount path |
| sign in, passkey, two-factor, single sign-on | step-up UV, MFA assertion, SAML assertion |
| connected app, AI connection, permission, personal access token, API key | MCP server, OAuth grant, PKCE, JWT, scope ceiling, PAT (unexpanded) |
| internal, advanced, technical details | schema, ledger internals, epoch, lease internals |

---

## 2. Copy patterns by surface

### 2.1 Page titles and subtitles

**Pattern:** Title = the object or job of the page. Subtitle = one sentence describing what the user can do or what the page shows.

| Good | Why |
|---|---|
| **Runs** — "Every run in this workspace, newest first." | Object + scope. |
| **Effects** — "External actions from your runs, including the ones we couldn't confirm." | Plain definition of a novel object. |
| **Queues** — "Waiting, running, and failed work by queue." | What the page shows. |
| **AI connections** — "Apps and agents that can act in Acme Production. Each connection has its own permissions." | Scope + safety model. |
| **Storage & files** — "Files created by your runs. Downloads always go through Cadelora after sign-in." | Outcome + trust boundary. |
| **Approval policies** — "Choose which actions need a person to approve them." | Verb-first, no jargon. |

Avoid subtitles that sell: "Prove what happened", "The single source of truth for your operations", "Enterprise-grade durability, built in."

### 2.2 Buttons and links

**Pattern:** Verb + object. Match the object in the title and confirmation. The primary button repeats the action, not "Confirm" or "Submit".

| Context | Good label | Bad label |
|---|---|---|
| Create a schedule | Create schedule | Submit |
| Save settings | Save changes | Save |
| Start a run | Run task / Start run | Execute |
| Replay a failed run | Replay run | Retry job |
| Replay 12 runs | Replay 12 runs | Confirm |
| Cancel a run | Cancel run | Abort / Terminate |
| Pause a queue | Pause queue | Disable |
| Approve a refund | Approve refund | Approve |
| Resolve an unknown effect | Mark as applied / Mark as not applied | Resolve |
| Revoke a key | Revoke key | Delete |
| Copy an ID | Copy ID | Copy |
| Open docs | View docs | Learn more |
| Show advanced details | Show advanced details | Details |

Rules:
- Destructive button label = verb + object + count where relevant: "Delete 3 schedules", "Replay 12 runs".
- Cancel button is always "Cancel". Never "No", "Back", or "Dismiss" in a confirmation.
- Do not use "Click here", "Learn more" alone, or "Submit".
- Ellipsis only when the action opens a dialog that needs more input: "Replay run…".
- Links name their destination: "View audit log", "Open run", "Policy docs". Not "here".

### 2.3 Helper text and tooltips

**Pattern:** Helper text explains what will happen or why it matters. Tooltips define a term or metric. Neither repeats the label.

| Surface | Good helper |
|---|---|
| Spend limit | "Stop new runs when this month's usage reaches the limit. Running runs will finish." |
| Fair share weight | "A higher weight gives this tenant more turns when the queue is busy." |
| Approval policy | "The person who requests an action can't approve it." |
| Share link expiry | "Anyone with the link can download the file until it expires. Every download is logged." |
| Sandbox network | "Sandboxes can't reach private networks, other sandboxes, or cloud metadata." |
| API key creation | "This key can view runs and replay them. It can't change billing or delete data." |
| Storage retention | "Files are deleted 30 days after they are created." |

Tooltip rules:
- One sentence. Start with the plain definition, then why it matters.
- Example: **Wait time (p95)** → "95% of runs start faster than this. The slowest 5% take longer."
- Example: **Worker-minutes** → "One worker-minute is one worker running for one minute."
- Never put the only copy of a warning, limit, or consequence in a tooltip.
- Do not use tooltips to explain internal architecture. Use docs for depth.

### 2.4 Empty states

**Pattern:** Specific title + one sentence explaining why it is empty and what to do next + primary action. Optional secondary link to docs or import. No illustrations that carry the meaning.

| Surface | Title | Body | Primary action |
|---|---|---|---|
| Runs (first use) | No runs yet | Trigger a run with the API or run a task here. | Run a task |
| Runs (filtered) | No runs match these filters | Try a wider time range or clear a filter. | Clear filters |
| Schedules | No schedules yet | Run work on a recurring schedule with timezone and clock-change previews. | Create schedule |
| Batches | No batches yet | Start a batch to run one task across many inputs. | New batch |
| Queues | No queues yet | Create a queue or connect a worker to start processing runs. | Create queue |
| Workers | No workers connected | Start a worker to claim runs from your queues. | Add worker |
| Effects | No effects need review | Every external action has a confirmed result. | View all effects |
| Files | No files yet | Files created by your runs will appear here. | View runs |
| AI connections | No apps connected | Connect Claude, ChatGPT, Cursor, or a CLI token to let an agent act in this workspace. | Add connection |
| API keys | No API keys yet | Create a key to call the API from your code. | Create API key |
| Webhooks | No webhooks yet | Send run events to your endpoint and review recent deliveries here. | Create webhook |
| Customer portal | Portal is off | Give your customers a read-only view of their runs, usage, and files. | Turn on portal |

Rules:
- Name the time window when a filter causes the empty state: "No runs in the last 24 hours."
- Never say "Nothing here", "No data", or "Oops!".
- If the user cannot act because of a plan or role, say so and link to the path: "Ask a workspace owner to enable this" or "Available on Team".
- Keep the primary action visible; do not hide it in a menu.

### 2.5 Loading states

**Pattern:** Preserve layout with skeletons. Add text only when the wait needs explanation or the action is a mutation. Use `aria-busy="true"` and polite live announcements.

| Situation | Copy |
|---|---|
| Initial list load | Skeleton rows; optional "Loading runs…" for screen readers |
| Loading usage | "Checking usage…" |
| Starting a replay | "Starting replay…" |
| Waiting for a worker | "Waiting for your first worker…" |
| Waiting for payment confirmation | "Confirming your payment. This can take a few seconds." |
| Saving settings | "Saving changes…" on the button; keep the page readable |
| Partial data | "Showing 50 of 1,284 runs. Loading more…" |
| Slow request | After 10 seconds: "Still loading. Check your connection or try again." |

Rules:
- Never fake progress. Use indeterminate states unless progress is real.
- Never replace the page with a full-screen spinner for a background refresh.
- Do not say "Loading..." without an object. Say what is loading.
- If a mutation times out, do not say "Failed". Say what is true: "We didn't get a response. We'll keep checking the original request."

### 2.6 Error states

**Pattern:** Title = what failed. Body = what happened and what to do. Include a copyable request ID in details, not in the main sentence. Never show raw error codes or stack traces in the body.

| State | Title | Body | Action |
|---|---|---|---|
| Network | Couldn't load runs | Check your connection and try again. | Try again |
| 402 / limit | Monthly limit reached | New runs are paused. Upgrade your plan or raise the spend limit to start them again. Running runs will finish. | Change plan / Adjust spend limit |
| 403 / role | You don't have access to replay runs | Ask a workspace operator to replay this run. | Request access / View roles |
| 403 / break-glass | Read-only emergency access | You can view this page, but changes are disabled until the session ends at 14:32. | End session |
| 404 | Run not found | It may have been deleted or you may be in the wrong workspace. | Back to runs |
| 409 / stale version | This run changed while you were viewing it | It moved to Succeeded. Refresh to see the latest state before trying again. | Refresh run |
| 409 / duplicate | This request was already sent with different details | Check the original request before trying again. | View original request |
| 429 | Too many requests | Wait a moment and try again. The limit is 120 requests per minute. | Try again |
| 500 / 503 | Cadelora couldn't complete this request | Try again. If it keeps happening, share this request ID with support. | Try again / Copy request ID |
| Unknown outcome | We couldn't confirm the result | We'll keep checking the original request and update this page. Don't start a new one. | View request details |
| Stale data | Showing data from 10:42:03 | Live updates are paused or reconnecting. Refresh to get the latest state. | Refresh |
| Partial data | Some results didn't load | Showing 500 of 1,284 runs. Two shards timed out. | Load remaining |
| Conflict | Someone else changed this first | You edited version 7. Version 8 was saved by Ana 12 seconds ago. Review the difference before saving. | Review changes |

Rules:
- No "Something went wrong", "An error occurred", "Invalid input", "Unknown error", or "Please try again" alone.
- No "Oops", "Uh oh", or blame.
- Do not expose `QUOTA_HARD_CAP_REACHED`, `STALE_FENCING_TOKEN`, `IDEMPOTENCY_KEY_CONFLICT`, or `402` in the body. Put the code behind **Details** with a copy button.
- Always offer a recovery action or a way to get help.
- For unknown outcomes, state that Cadelora is still checking and keep the original request ID. Never encourage a duplicate request.

### 2.7 Confirmations and destructive actions

**Pattern:** Title names the object and action. Body states the consequence, scope, and reversibility. Primary button repeats the action. Cancel is on the left.

Use stronger confirmation as blast radius grows:

| Blast radius | Confirmation |
|---|---|
| Single reversible action (pause a schedule, cancel a queued run) | Simple confirm with consequence sentence |
| Single irreversible action (resolve an unknown effect, revoke a key) | Confirm with consequence + reason or typed confirmation where policy requires |
| Bulk action (replay 12 runs, cancel 1,832 runs) | Show count and scope, explain what is skipped, type count or object name when irreversible |
| Workspace-level action (delete workspace, erasure, worker reset) | Typed confirmation of workspace name or phrase + reason + step-up verification |

Ready-to-use destructive copy:
- **Cancel run:** "Cancel run `run_9f3k`? A running attempt stops at its next check-in. This can't be undone."
- **Pause queue:** "Pause queue invoices? New runs stay queued and won't start until you resume. 14 running runs will finish."
- **Replay 12 runs:** "Replay 12 runs in invoices? This creates 12 new runs from the original inputs. The original runs are unchanged."
- **Cancel batch:** "Cancel 1,832 remaining runs in this batch? Succeeded runs are kept. Running runs stop at their next check-in. Queued runs are cancelled."
- **Revoke API key:** "Revoke key `cdlr_ai_7f3c…9a2e`? Any app using this key will lose access immediately. This can't be undone."
- **Reset worker access:** "Reset worker access? 3 workers will be disconnected. 14 runs they claimed will be released and retried. Workers must re-enroll before taking new work."
- **Resolve effect as applied:** "Mark refund as applied? This records the refund as applied with receipt `rcpt_3a9f`. The run won't call the payment provider again."
- **Resolve effect as absent:** "Mark refund as not applied and replay? Cadelora will start a new attempt for $420.00. The original attempt won't be changed."
- **Delete workspace:** "Delete Acme Production? This removes all runs, schedules, files, keys, and settings. This can't be undone."
- **Erasure:** "Erase workspace data? This removes 3,412 runs, 206 files, and 14 schedules. Billing records are kept for tax reporting. This can't be undone."

Rules:
- Do not use "Are you sure?" as the title or body.
- Do not use red for non-destructive actions. Do not use "Delete" for revoke, cancel, or disable.
- Name what survives: "Succeeded runs are kept", "Billing records are kept for tax reporting", "The original run is unchanged."
- Show scope before count: "12 selected runs" vs "all 1,284 runs matching these filters".
- If the user must type to confirm, show exactly what to type and validate inline. Do not enable the button until it matches.
- After the action, show a receipt: what happened, counts, link to the audit log, and the new object.

### 2.8 Success confirmations and receipts

**Pattern:** Past tense, specific object, next step or link. Toasts are receipts, not celebrations.

| Good | Bad |
|---|---|
| Schedule created | Success! |
| Replay started for 12 runs | Done! |
| Changes saved | Saved successfully! |
| Key revoked. Apps using it lost access immediately. | Deleted. |
| Payment confirmed. You're on Pro until Dec 28. | Payment successful! |
| Run cancelled | Operation completed. |

Rules:
- Include a link to the created or changed object when it exists: "View run", "View audit log".
- One-time secrets: "Copy this key now. You won't see it again." Show a copy button and mask it after dismissal.
- Bulk actions end on a receipt page or toast with counts: "9 replayed, 2 skipped, 1 failed" and a link to skipped items.
- Do not use toast-only errors for conflicts, permissions, or billing limits. Use inline panels with recovery actions.
- Do not say "Success!" or "Done!" without an object.

### 2.9 Metrics, KPIs, and charts

**Pattern:** Label + value + context. The context names the time window, denominator, or definition.

| Good | Why |
|---|---|
| "Unknown effects: 7. Oldest: 2h 14m." | Value plus urgency context. |
| "1,250 of 5,000 worker-minutes used. Resets Dec 1." | Denominator and reset date. |
| "95% of runs wait under 4m 10s." | Plain percentile definition. |
| "12 of 20 slots in use. 8 runs can start now." | Capacity translated into outcome. |
| "At this pace, you'll reach the limit in about 6 hours." | Projection in plain time. |
| "1,284 actions in 24 hours. 7 denied by policy." | Total plus exception count. |
| "Actual share 38% · configured share 40%." | Comparison in plain words. |

Rules:
- Never show a bare number with no label or time window.
- Always pair backlog with throughput and wait time. A count alone cannot tell an operator if the system is healthy.
- Use "Last 24 hours", "Last 7 days", "This billing period" instead of ambiguous "recent".
- Thresholds: label them as "Alert at 70%", "Alert at 85%", "Stop new runs at 100%" rather than "hard cap" and "soft cap".
- Explain the unit on first use. Worker-minutes, GiB, and slots need a tooltip or inline definition.
- Do not color a number without a label. Color is never the only signal.

### 2.10 Tables, filters, and saved views

**Pattern:** Column headers are nouns or noun phrases in sentence case. Filters say what they filter. Counts are explicit. Active filters are removable.

| Element | Good copy |
|---|---|
| Table header | "Run", "Task", "Queue", "Status", "Started", "Duration", "Attempts" |
| Filter placeholder | "Search runs, IDs, or tasks…" |
| Filter chip | "Status: Failed", "Queue: invoices", "Last 24 hours" |
| Result count | "Showing 1–50 of 1,284 runs" |
| Partial | "Showing 500 of 1,284. 2 shards timed out. Load remaining." |
| Saved view | "Needs attention", "Running now", "Failed this week", "Unknown effects over 15 minutes" |
| Bulk selection | "12 runs selected" / "Select all 1,284 runs matching these filters" |
| Empty after filter | "No runs match these filters" + "Clear filters" |
| Relative time toggle | "Relative time" / "Absolute time (UTC)" |

Rules:
- "Showing 1–50 of 1,284" is better than "1–50 of 1,284" alone. Name the object.
- Bulk scope must be explicit: selected items vs all matching filters. Show the count on the button.
- Saved view names describe the work, not the query: "Needs attention" not "status=failed AND unresolved".
- Filters that hide data must say so: "Skipped runs are hidden" with "Show skipped".
- Do not use internal field names as filters. "Task" not "handler_id". "Tenant" only where multi-tenant is meaningful.

### 2.11 Progressive disclosure: primary, Advanced, docs

Use three layers. Every technical term has a home, and the primary UI is never that home.

| Layer | What belongs here | Examples |
|---|---|---|
| **Primary UI** | Outcome, state, action, plain label, counts, timestamps, user-facing names. | "Attempt 2", "Worker w-07 stopped responding", "Unknown effect", "Replay run", "Monthly limit reached". |
| **Advanced** (in-page disclosure, operator detail, tooltips) | Copyable IDs, hashes, fence/lease/epoch values, raw error codes, provider names, request IDs, action fingerprints. Label the section "Advanced" or "Technical details". Pair plain label first, technical value second. | "Advanced · Lease & fence": `fencing_token 42`, `control_epoch 7`, `lease_expires_at 10:42:28Z`. "Technical details": `STALE_FENCING_TOKEN`, `request_id req_9f3k…`. |
| **Docs / API / SDK / audit export** | Full technical vocabulary, schema names, algorithm names, formulas, protocol names. | `fencing_token`, `control_epoch`, DRR, RLS, PKCE, JWT, `effect_key` formula, `QUOTA_HARD_CAP_REACHED`. |

Rules:
- The primary UI never displays a database column, table name, schema field, or algorithm name in a sentence.
- Advanced sections can show technical terms, but the label and the first line are plain: "Lease & fence" then "Fence 42 · generation 7". Do not make the user decode before they can copy.
- Use mono for technical values, never for the label or explanation.
- Put the raw error code behind "Details" with a copy button. Do not put it in the headline.
- If a user must copy a value to support a case, put it in Advanced or a details row, not in prose.
- Tooltips can introduce a technical term only after the plain term: "Fence number (advanced): the order of attempts on this run."

### 2.12 Feature-specific copy rules

#### AI connections and permissions

**Use:** AI connections, connected apps, connection, permission, personal access token, CLI token, API key, approve, deny, revoke, policy, recent actions.
**Avoid:** MCP server, OAuth grant, PKCE, JWT, scope ceiling, tool call (primary), authority_version, CIMD, DCR.

- Page subtitle: "Apps and agents that can act in Acme Production. Each connection has its own permissions."
- Connection row: name + where it came from + last used. Example: "Claude Desktop · claude.ai · Last used 2 min ago".
- Permission summary in plain outcomes: "Can view runs and replay them. Can't change billing or delete data."
- Policy modes as plain choices:
  - `read_only` → **View only** — "Can read runs and usage. Can't make changes."
  - `standard` → **Ask before changes** — "Safe actions run automatically. Changes that can affect customers need approval."
  - `strict` → **Ask for every change** — "Every action that changes data needs approval."
  - `trusted` → **Run approved actions automatically** — "Actions on your allowlist run without asking. Everything else still needs approval."
- Confirmation copy: "Approve refund of $420.00 to Acme? This approval expires in 5 minutes and applies only to this action."
- Revoke copy: "Revoke access for Claude Desktop? Any app using this connection will lose access immediately."
- Audit helper: "Every action is recorded in the audit log, including denied and expired requests."
- Do not show raw scope strings like `jobs:redrive` in the primary table. Show "Replay runs" in a permissions list; put `jobs:redrive` in Advanced or docs.

#### Approvals

**Use:** approval, approver, approve, reject, request, policy, two-person approval, expires, decision note.
**Avoid:** four-eyes, quorum, confirmation token, canonical command, fence-bound, step-up UV.

- Request title: "Approve refund of $420.00 to Acme" (action + amount + object).
- Context line: "Requested by worker w-07 · run `run_9f3k` · expires in 3h".
- Explain both outcomes before the decision:
  - Approve: "The worker resumes and sends the refund. The run moves to Succeeded."
  - Reject: "The run fails. Nothing is sent to the payment provider."
- Policy rule: "Requires 2 approvers. The person who requested it can't approve."
- Expiry: "If no one decides within 24 hours, the request expires and the run fails."
- Exact-action binding: "This approval is for one exact action. If the agent changes the details, the request expires."
- Advanced: "Fence 42 · action fingerprint 7f2c… · policy Refunds over $250".
- Never write "four-eyes is always on for money." Write "Payments always require two approvers."

#### Usage and spend limits

**Use:** usage, plan, monthly limit, spend limit, alert, stop new runs, running runs will finish, reset date, worker-minutes, upgrade.
**Avoid:** RunBudget, hard cap, soft cap, admission, 402, COGS, dunning, entitlement state.

- Meter: "1,250 of 5,000 worker-minutes used (25%). Resets Dec 1."
- Limit explanation: "Stop new runs when this month's usage reaches the limit. Running runs will finish."
- Alert explanation: "We'll email workspace admins at 70%, 85%, and 95%."
- Limit reached: "Monthly limit reached. New runs are paused. Upgrade your plan or raise the spend limit to start them again. Running runs will finish."
- Spend limit vs budget: "A spend limit stops new runs at the limit. An alert only notifies you." This is critical; never imply an alert stops usage.
- Payment failure: "Payment failed. Update your payment method before Nov 28 to avoid interruption. Exports, customer portal, and cancellation stay available."
- Grace period: "Grace period ends in 3 days. Update your payment method to keep new runs starting."
- Plan change: "You'll pay $12.40 today for the rest of this billing period. Your next invoice will be $29.00 on Dec 28." Avoid "proration" in the title; put it in details.
- Zero-charge explanation: "This attempt wasn't billed because the worker stopped before the run started." Use plain reason labels: "System error", "Cancelled before start", "Duplicate replay", "Cached result".

#### Queues and fair share

**Use:** queue, waiting, running, paused, workers, slots in use, fair share, share weight, guaranteed share, wait time, missed runs.
**Avoid:** DRR, deficit, quantum, service share, credits (for fairness), SKIP LOCKED, dispatch deficit, admission.

- Queue health: "Waiting 42 · Running 12 · Failed 3 · Oldest waiting 4m 10s".
- Paused: "Queue paused. New runs stay queued and won't start until you resume."
- No workers: "No workers connected to this queue. Runs will wait until a worker starts."
- Fair share explainer: "Fair share keeps one busy tenant from delaying everyone else. When the queue is busy, tenants take turns based on their share weight."
- Tenant row: "Acme Production · Share weight 2 · Actual share 38% · Behind its fair share · 95% of runs wait under 4m 10s".
- Why this order: "Acme was chosen next because it was furthest behind its fair share."
- Simulator: "Preview how a new weight changes the next 1,000 dispatches. Nothing is saved."
- Guaranteed share: "Guaranteed share reserves slots for this tenant even when the queue is busy."
- Do not show "420 credits" for fairness. Say "Behind its fair share" or "Next turn in 2 dispatches".

#### Customer portal

**Use:** customer portal, customers, read-only view, share link, custom domain, your branding, visible fields.
**Avoid:** tenant portal (in customer-facing copy), white-label, RLS, portal session, TTL token, redaction pipeline.

- Setting: "Customer portal. Give your customers a read-only view of their runs, usage, and files."
- Share link: "Anyone with the link can view this run until it expires. Every view is logged."
- Domain: "Use your own domain. Add a CNAME record for `portal.example.com` pointing to `portal.cadelora.dev`." (CNAME allowed here because it is a DNS record type the user must create.)
- Field visibility: "Choose what customers can see. Hidden fields are removed on the server before the page loads."
- Preview: "View as customer. You'll see exactly what a customer sees, without changing anything."
- Support link: "Need help with this run? Contact Acme Production support." Keep the customer's brand, not Cadelora's internal terms.

#### Files and storage

**Use:** files, storage, upload, download, share link, kept for, deleted after, integrity check, storage region.
**Avoid:** artifact (primary), Archil (primary), disk, bucket, object key, mount path, SHA-256 (primary), checksum (primary).

- Page subtitle: "Files created by your runs. Downloads always go through Cadelora after sign-in."
- Empty: "No files yet. Files created by your runs will appear here."
- Integrity: "Integrity check passed." Advanced: "SHA-256 7c1a9d2e…4f8b".
- Retention: "Kept for 30 days. Deleted automatically after that."
- Share link: "Anyone with the link can download the file until it expires. Creating a link records who made it, which file, how long it lasts, and their IP address."
- Storage settings: "New files are stored in US East. Existing files stay available." If the provider matters, put "Storage provider: Archil" in Advanced or the billing detail, not in the page title.
- Sandbox storage: "Files stay in storage after the sandbox ends." Do not say "mounted disk at /mnt/archil" in primary UI.

#### Security and operations

**Use:** audit log, single sign-on, two-factor, passkey, session, read-only emergency access, retention, export, delete, permission, role.
**Avoid:** break-glass (primary), RLS, dual-write, outbox, reaper, step-up UV, RBAC principal, authority_version.

- Audit log subtitle: "Every change in this workspace, including sign-ins, approvals, and permission changes."
- Break-glass: "Emergency read-only access. You can view this workspace, but changes are disabled. Ends at 14:32. All views are logged."
- SSO: "Require single sign-on for everyone in Acme Production. Workspace owners can keep one emergency sign-in method."
- Step-up: "Confirm it's you with your passkey to approve this refund."
- Erasure: "Preview what will be removed before you confirm. Nothing is deleted yet."
- Role summary: "Operators can replay runs and pause queues. They can't change billing or delete the workspace."
- Incident/status: "Degraded performance. Runs are delayed by up to 2 minutes. We're investigating." No vague "All systems operational" if data is stale; say "Last checked 10:42 UTC".

#### Schedules

**Use:** schedule, run now, pause, resume, timezone, next runs, skipped run, clock change, version, history.
**Avoid:** cron expression manager, DST gap (primary), misfire (primary), schedule occurrence ledger, pinned tzdata.

- Create subtitle: "Run a task on a recurring schedule. Preview the next runs before you save."
- Frequency: "Every weekday at 9:00 AM · Europe/Berlin".
- Clock change: "2:30 AM doesn't exist on Mar 8. This run will start at 3:00 AM."
- Repeated time: "1:30 AM happens twice on Nov 1. This schedule runs at the first 1:30 AM."
- Preview: "Next 5 runs" with local time and timezone.
- Paused: "Schedule paused. Runs won't start until you resume."
- Missed runs: "Missed runs" tab, not "Misfires". Row: "Skipped at 9:00 AM because the schedule was paused. No run was created."
- Run now: "Run now? This creates a run immediately and doesn't change the schedule."
- Versions: "Version 4 is active. Running runs keep the version they started with."

#### Batches

**Use:** batch, runs in this batch, start batch, cancel batch, failed items, export, progress.
**Avoid:** fan-out, batch members (in primary), dense membership, child jobs.

- Wizard: "Choose a task and add inputs. You can paste a list or upload a file."
- Estimate: "This batch will create 10,000 runs. Estimated usage: about 1,250 worker-minutes."
- Progress: "8,412 succeeded · 12 failed · 1,576 running · 0 waiting".
- Failed items: "12 runs failed. Fix the input or replay them individually. Replaying without fixing will fail again."
- Cancel: "Cancel 1,832 remaining runs? Succeeded runs are kept. Running runs stop at their next check-in. Queued runs are cancelled."
- Complete: "Batch complete with failures. 9,988 succeeded, 12 failed."
- Export: "Export results (CSV)". Disabled state explains why: "Export is available when the batch finishes."

#### Replay, retry, and effects

**Use:** attempt, retry, replay, test replay, preview, effect, unknown effect, confirmed applied, confirmed absent, receipt, original input.
**Avoid:** redrive, dead-letter, shadow (primary), dry-run (primary), fencing, canonical hash, idempotency.

- Retry vs replay: **Retry** = automatic or manual re-attempt of the same run under retry policy. **Replay** = create a new run from the original input. Never use them interchangeably.
- Replay dialog: "Replay run. This creates a new run with the same input. The original run is unchanged."
- Version choice: "Use current version" vs "Use the same version as the original run".
- Test replay: "Test replay (shadow). Runs the current version on the original input without sending real requests or changing external systems."
- Preview: "Preview. Shows what would change. Nothing is sent, charged, or saved."
- Unknown effect: "We couldn't confirm whether the refund was sent. Review the evidence before retrying."
- Effect status chips: `Unknown`, `Confirmed applied`, `Confirmed absent`, `Replaying`.
- Resolve copy: "Mark as applied. Records the refund as applied with receipt `rcpt_3a9f`. The run won't call the payment provider again."
- Resolve absent: "Mark as not applied and replay. Starts a new attempt for $420.00. The original attempt is unchanged."
- Replay receipt: "9 replayed, 2 skipped, 1 failed. Skipped runs were already replayed by Ana."
- Advanced: "Effect ID `eff_9f3k_c21a` · Fence 42 · Receipt `rcpt_3a9f`".

#### State matrix copy

Every data view must handle these states with honest copy:

| State | Required copy behavior | Example |
|---|---|---|
| Loading | Preserve layout. Name what is loading if text is needed. | "Loading runs…" |
| Empty | Explain why zero rows exist and give a next step. | "No runs match these filters. Clear filters." |
| Partial | Show loaded rows and state what is missing. | "Showing 500 of 1,284 runs. 2 shards timed out. Load remaining." |
| Stale | Keep data visible, label its age, offer refresh. | "Showing data from 10:42:03. Live updates are paused. Refresh." |
| Unknown | Do not render 0 or success. Say what is unknown and what happens next. | "We couldn't confirm the result. We'll keep checking and update this page." |
| Error | What failed, what to do, request ID in details. | "Couldn't load runs. Check your connection and try again." |
| Conflict | Show both versions and prevent blind overwrite. | "This run changed while you were viewing it. Refresh before trying again." |
| Forbidden | Name the missing permission or read-only mode without leaking hidden data. | "You don't have access to replay runs. Ask a workspace operator." |

### 2.13 Microcopy bank

Ready-to-use labels for common surfaces:

**Navigation and pages:** Runs · Schedules · Batches · Queues · Workers · Effects · Files · Usage & billing · Settings · Audit log · Members · API keys · Webhooks · AI connections · Approval policies · Storage & files · Single sign-on · Data & privacy · Customer portal · Status

**Actions:** Run task · Start run · Cancel run · Replay run · Test replay · Replay 12 runs · Pause queue · Resume queue · Pause schedule · Run now · Create schedule · New batch · Cancel batch · Add worker · Revoke key · Create API key · Copy ID · Add connection · Revoke access · Approve refund · Reject request · Mark as applied · Mark as not applied and replay · Save changes · Clear filters · Load more · Export CSV · View audit log · Request access

**Status chips:** Queued · Running · Waiting to retry · Succeeded · Failed · Cancelled · Paused · Unknown · Stale · Partial · Conflict · Needs attention · Needs review · Confirmed applied · Confirmed absent · Replaying · Connected · Disconnected · Active · Past due · Restricted

**Field labels:** Name · Task · Queue · Status · Attempts · Started · Duration · Last seen · Created · Updated · Owner · Role · Permission · Share weight · Guaranteed share · Actual share · Wait time · Monthly limit · Spend limit · Reset date · Storage region · Kept for · Integrity check · Request ID · Effect ID · File ID · Version

---

## 3. Jargon to plain-English glossary

### 3.1 How to read this table

**Exposure** tells you where the internal term may appear:
- **Never:** do not show in any user-facing UI, including tooltips and Advanced. Docs/API only.
- **Advanced:** allowed only inside an `Advanced` / `Technical details` disclosure, a tooltip after the plain term, or an operator diagnostic.
- **Conditional:** allowed in a specific context, such as security settings, DNS setup, or developer settings, with a plain explanation.
- **Allowed:** accepted product vocabulary; use consistently and define on first use if needed.

### 3.2 Execution and reliability

| Internal term | Exposure | User-facing replacement | Where technical term is allowed | Example sentence |
|---|---|---|---|---|
| `job` (execution record) | Conditional | **Run** in UI. Use "job" only in API/SDK/docs or when quoting a customer's own domain. | API, SDK, docs | "Run `run_9f3k` failed after 5 attempts." |
| `job` / `AdmitJob` | Never | **Start run** / **Queue run** | API, docs | "Start a run from the API or the console." |
| `handler` / `handler_id` | Never | **Task** / task name | API, SDK, code, Advanced when showing function name | "Task: Send refund · version 12." |
| `attempt` | Allowed | **Attempt** | Everywhere | "Attempt 2 started on worker w-07." |
| `lease` | Advanced | **Claim** / **Assignment** / "worker stopped responding" | Advanced · Lease & fence; docs | "Worker w-07 claimed this run." Advanced: "Lease expires at 10:42:28 UTC." |
| `fencing_token` | Advanced | **Attempt** in primary UI; **Fence** number in Advanced | Advanced · Lease & fence; conflict details; docs/API | "Attempt 2 started." Advanced: "Fence 42." |
| `control_epoch` / fence epoch | Advanced | **Worker reset** / "before the reset" | Advanced; docs/API | "2 workers from before the reset are paused." Advanced: "Generation 7." |
| `heartbeat` | Advanced | **Last seen** / **Responding** | Advanced; tooltip; docs | "Worker w-07 last seen 12s ago." |
| `reaper` | Never | **Automatic cleanup** / "Expired runs are released" | Docs/internal | "Runs that stop responding are released after 30 seconds." |
| `outbox` | Never | **Email delivery** / **Queued email** | Docs/internal | "Verification email queued for delivery." |
| `backoff` | Advanced | **Waiting to retry** / **Next retry in 30s** | Advanced; docs/API | "Attempt 2 failed. Next retry in 30 seconds." |
| `dead-letter` / `dead_lettered` | Never | **Failed after 5 attempts** / **Needs attention** | API error code, docs, audit export | "Failed after 5 attempts. Replay to try again with the original input." |
| `redrive` | Never | **Replay** | API (`replay_run`), docs | "Replay 12 failed runs in invoices." |
| `idempotency_key` | Advanced | **Request ID** / **Duplicate protection** | Advanced; API; error details | "This request was already sent with different details. Check the original request before trying again." |
| `idempotent` | Advanced | **Safe to retry** / **Won't run twice** | Docs; Advanced | "Replaying uses the same request ID, so the provider won't charge twice." |
| `effect_key` / effect ledger | Advanced | **Effect** / **Effect ID** / **Effects** page | Advanced; API; docs | "Refund $420.00 to Acme · Unknown since 2h 14m." Advanced: "Effect ID `eff_9f3k_c21a`." |
| `ResolveUnknownEffect` | Never | **Resolve** / **Mark as applied** / **Mark as not applied and replay** | API, docs | "Mark as applied? The run won't call the payment provider again." |
| `non_idempotent_block_unknown` | Never | "We won't retry until someone confirms what happened." | Docs/API | "This action can't be retried safely until we confirm whether it happened." |
| `canonical_command_sha256` / canonical hash | Advanced | **Exact action** / **Action fingerprint** | Advanced approval details; audit export; docs/API | "This approval is for one exact action." Advanced: "Action fingerprint 7f2c…". |
| `confirmation token` | Never | **Approval** / **Confirmation** | API; docs; Advanced | "Approve refund of $420.00 to Acme? This approval expires in 5 minutes." |
| `dry_run` | Advanced | **Preview** / **Test run (no changes)** | API field; Advanced; developer docs | "Preview what will change. Nothing is sent or charged." |
| `shadow` / shadow replay | Advanced | **Test replay** / **Test replay (shadow)** | Advanced; docs/API | "Test replay runs the current version on the original input without sending real requests." |
| `replay` | Allowed | **Replay** | Everywhere | "Replay creates a new run from the original input. The original run is unchanged." |
| `retry` | Allowed | **Retry** | Everywhere | "Attempt 2 failed. Retrying in 30 seconds." |
| `UNKNOWN_RECONCILING` | Never | "We couldn't confirm the result. We'll keep checking." | Error details; docs/API | "We didn't get a response. We'll keep checking the original request and update this page." |

### 3.3 Fairness, capacity, and workers

| Internal term | Exposure | User-facing replacement | Where technical term is allowed | Example sentence |
|---|---|---|---|---|
| `DRR` / Deficit Round-Robin | Never | **Fair share** | Docs; Advanced "How fair share works" | "Fair share keeps one busy tenant from delaying everyone else." |
| `deficit` / `tenant_dispatch_deficits` | Never | **Behind its fair share** / **Next turn** | Docs; Advanced | "Acme is behind its fair share and will get the next available slot." |
| `credits` (fairness units) | Never | **Share** / **Turn** | Docs; Advanced | "Acme is behind its fair share." Not "Behind by 420 credits." |
| `quantum` | Never | **Turn size** (Advanced only) | Docs/Advanced | "Each turn gives a tenant a slice of capacity based on its share weight." |
| `service share` | Advanced | **Share of runs** / **Actual share** | Advanced; docs | "Actual share 38% · configured share 40%." |
| `share weight` | Allowed | **Share weight** | Everywhere, with helper | "A higher weight gives this tenant more turns when the queue is busy." |
| `min_slots` | Advanced | **Guaranteed share** / **Reserved slots** | Advanced; docs/API | "Guaranteed share reserves slots for this tenant even when the queue is busy." |
| `p95` / percentile | Conditional | **95% of runs wait under 4m 10s**; dense charts may use "Wait time (p95)" with tooltip | Operator metrics, Advanced, tooltips, docs | "95% of runs start within 4m 10s." |
| `tenant` | Conditional | **Tenant** for platform admins; **Customer** in customer portal and explanatory copy; **Workspace** for the Cadelora account | Tenant filters/columns when multi-tenant; tooltip on first use; API/docs | "Tenants are the customers or environments that share this queue." "All tenants". |
| `tenant_id` | Never | **Tenant** / **Workspace** | API; Advanced; audit export | "Workspace: Acme Production." Advanced: `tenant_id`. |
| `org_id` / org | Advanced | **Workspace** | API; Advanced; audit export | "Workspace: Acme Production." |
| `RunBudget` | Never | **Usage limits** / **Monthly limit** | Docs/internal | "Monthly limit reached. New runs are paused." |
| `admission` / `AdmitJob` | Never | **Start** / **Queue** / **Accept** | API; docs | "New runs are paused at the monthly limit." |
| `concurrency` / slots | Conditional | **Concurrent runs** / **Slots in use** / "runs that can run at once" | Everywhere with helper; Advanced; docs | "12 of 20 slots in use. 8 runs can start now." |
| `worker` | Allowed | **Worker** | Everywhere | "Add a worker to claim runs from this queue." |
| `worker pool` | Allowed | **Worker pool** | Everywhere, with helper | "Workers in this pool can claim runs from these queues." |
| `rate limit` / token bucket | Conditional | **Rate limit** with plain helper | Everywhere with helper; docs | "Up to 120 requests per minute per connection." |
| `lease expiry` | Advanced | **Worker stopped responding** / **Run released** | Advanced; docs | "Worker w-07 stopped responding. The run was released for retry." |
| `enrollment` / `worker_grants` | Advanced | **Connect a worker** / **Worker access** | Advanced; docs/API | "Workers must re-enroll before taking new work." |

### 3.4 Billing and usage

| Internal term | Exposure | User-facing replacement | Where technical term is allowed | Example sentence |
|---|---|---|---|---|
| `402` / `QUOTA_HARD_CAP_REACHED` | Never in body | **Monthly limit reached** | Error details; API; docs | "Monthly limit reached. Upgrade your plan or raise the spend limit to start new runs." |
| `hard cap` | Advanced | **Stop new runs at limit** | Billing settings Advanced; docs/API | "Stop new runs when this month's usage reaches the limit. Running runs will finish." |
| `soft cap` | Advanced | **Alert me at limit** | Billing settings Advanced; docs/API | "Send an email when usage reaches the limit. Nothing is stopped." |
| `spend limit` / `spend_policies` | Allowed | **Spend limit** | Everywhere | "Set a monthly spend limit for this workspace or tenant." |
| `worker-minutes` / `included_units_month` | Allowed with definition | **worker-minutes** / **included worker-minutes** | Everywhere; tooltip defines unit | "1,250 of 5,000 worker-minutes used. Resets Dec 1." |
| `usage_events` / usage ledger | Never | **Usage** / **Usage history** | API; docs; export | "Usage history shows every billable run and every zero-charge." |
| `zero-charge` / `billed_reason` | Advanced | **Not billed** + plain reason | Advanced; export; docs | "Not billed: the worker stopped before the run started." |
| `dunning` | Never | **Payment failed** / **Payment reminder** | Docs/internal | "Payment failed. Update your payment method before Nov 28." |
| `grace period` / `PAST_DUE_GRACE` | Conditional | **Grace period** / "Grace period ends in 3 days" | Billing settings; docs/API | "Grace period ends in 3 days. Update your payment method to keep new runs starting." |
| `RESTRICTED_DOWNGRADED` | Never | **Restricted mode** / "New runs are paused" | API; docs | "New runs are paused. Exports, customer portal, and cancellation stay available." |
| `proration` / `createPreview` | Advanced | **What you'll pay today** / **Prorated charge** | Billing details; tooltip; docs | "You'll pay $12.40 today for the rest of this billing period." |
| `entitlement_state` | Never | **Plan status** / **Active** / **Past due** / **Restricted** | API; docs | "Plan status: Active. Renews Dec 28." |
| `invoice.paid` / webhook event names | Never | **Payment confirmed** / **Invoice paid** | API; docs; webhook payload | "Payment confirmed. You're on Pro until Dec 28." |
| `subscription` | Allowed | **Plan** / **Subscription** | Everywhere | "Change plan" is preferred over "Change subscription". |

### 3.5 AI connections, auth, and permissions

| Internal term | Exposure | User-facing replacement | Where technical term is allowed | Example sentence |
|---|---|---|---|---|
| `MCP` / MCP server | Conditional | **AI connection** / **Connected app** | Developer docs; Advanced connection detail | "Connect Claude Desktop to Cadelora." Advanced: "MCP endpoint `https://mcp.cadelora.dev/mcp`." |
| `OAuth 2.1` / `PKCE` / `CIMD` / `DCR` | Advanced | **Connect** / **Sign in and allow** | Connection detail Advanced; security docs; API | "Claude Desktop will be able to view runs and replay them." Advanced: "OAuth 2.1 with PKCE." |
| `JWT` / access token / refresh token | Advanced | **Connection** / **Session** | Advanced; docs/API | "This connection expires after 30 days of no use." |
| `scopes` / scope ceiling | Conditional | **Permissions** / **Allowed actions** | Developer settings; Advanced; docs/API | "Allowed actions: view runs, replay runs, read usage." |
| `PAT` / `cdlr_ai_` token | Conditional | **Personal access token** / **CLI token** | Developer settings; Advanced; docs | "Create a CLI token for Codex. Copy it now; you won't see it again." |
| `tool call` / tool invocation | Conditional | **Action** / **Recent actions** | AI connection detail Advanced; developer docs | "1,284 actions in the last 24 hours. 7 denied by policy." |
| `policy mode` / `read_only` / `strict` | Advanced | **View only** / **Ask before changes** / **Ask for every change** / **Run approved actions automatically** | Policy detail Advanced; API; docs | "Ask before changes: safe actions run automatically. Changes that can affect customers need approval." |
| `four-eyes` | Never | **Two-person approval** / "Requester can't approve" | Docs | "Payments always require two approvers." |
| `quorum` | Advanced | **Approvals needed** / **Requires 2 approvers** | Advanced policy editor; API; docs | "Requires 2 approvers. The person who requested it can't approve." |
| `step-up` / `UV` | Advanced | **Confirm it's you** / **Verify with your passkey** | Advanced; security docs | "Confirm it's you with your passkey to approve this refund." |
| `MFA` / `TOTP` / `passkey` | Conditional | **Two-factor authentication** / **Authenticator app** / **Passkey** | Security settings; docs | "Add a passkey to sign in without a password." |
| `SSO` / `SAML` / `OIDC` | Conditional | **Single sign-on (SSO)** / **Identity provider** | Security settings; docs | "Require single sign-on for everyone in Acme Production." |
| `RBAC` / principal / role ceiling | Never | **Role** / **Permissions** | Security docs; Advanced; API | "Operators can replay runs and pause queues. They can't change billing." |
| `authority_version` / `grant_id` | Advanced | **Connection** / **Access** | Advanced connection detail; API; docs | "Access was revoked. Any app using this connection lost access immediately." |
| `CIMD` / `client metadata` | Advanced | **App information** | Advanced; docs/API | "Claude Desktop · claude.ai" |
| `revocation` | Advanced | **Revoke access** | Everywhere (as verb) | "Revoke access for Claude Desktop?" |

### 3.6 Storage and files

| Internal term | Exposure | User-facing replacement | Where technical term is allowed | Example sentence |
|---|---|---|---|---|
| `artifact` | Conditional | **File** in primary UI; **Artifact** acceptable in API/SDK/docs | API; docs; Advanced; developer exports | "Files created by your runs." |
| `artifact_id` / `dsk-` ID | Advanced | **File ID** / **Storage ID** | Advanced; API; docs | "File ID `file_7c1a…4f8b`." |
| `Archil` | Conditional | **Storage** / **Managed storage**; "Storage provider: Archil" in Advanced or billing detail | Advanced storage settings; billing line item; docs | "Files are stored in US East." Advanced: "Storage provider: Archil." |
| `MinIO` / `S3` / bucket | Never | **Storage** | Docs/internal | "Files are stored in US East." |
| `disk` / `mounted disk` | Advanced | **Storage** / **Workspace storage** | Advanced sandbox settings; docs | "Files stay in storage after the sandbox ends." |
| `mount path` / `/mnt/archil` | Advanced | **Files** / **Working folder** | Advanced sandbox settings; docs | "Your files are available inside the sandbox." Advanced: "Mount path `/mnt/archil`." |
| `SHA-256` / `checksum` | Advanced | **Integrity check** / **Verified** | Advanced file details; API; docs | "Integrity check passed." Advanced: "SHA-256 7c1a9d2e…4f8b." |
| `retention` / `retention_days` | Conditional | **Kept for 30 days** / **Deleted after 30 days** | Everywhere with plain wording; API/docs | "Kept for 30 days. Deleted automatically after that." |
| `share link` / signed URL | Allowed | **Share link** | Everywhere | "Anyone with the link can download the file until it expires." |
| `TTL` / one-time token | Advanced | **Expires after 15 minutes** / **Single-use link** | Advanced; docs/API | "This link works once and expires in 15 minutes." |
| `CNAME` | Conditional | **Custom domain** / **DNS record** | DNS setup instructions where record type is required; docs | "Add a CNAME record for `portal.example.com` pointing to `portal.cadelora.dev`." |
| `RLS` / row-level security | Never | **Isolated per tenant** / "Only your workspace can see this" | Security docs; trust page; Advanced | "Each tenant's data is isolated. Only people with access to this workspace can see it." |
| `dual-write` | Never | **Saved in both places** (only if user needs to know) | Docs/internal | "Your changes are saved to the run and the audit log." |
| `staging` / `staged` | Advanced | **Uploading** / **Preparing** | Advanced; API; docs | "Preparing file… This usually takes a few seconds." |
| `GC` / garbage collection | Never | **Automatic cleanup** / **Deleted after 30 days** | Docs/internal | "Unfinished uploads are removed after 15 minutes." |

### 3.7 Security, compliance, and operations

| Internal term | Exposure | User-facing replacement | Where technical term is allowed | Example sentence |
|---|---|---|---|---|
| `break-glass` | Conditional | **Emergency read-only access** | Security settings; Advanced; docs | "Emergency read-only access ends at 14:32. All views are logged." |
| `audit log` / `cadelora_audit_ro` | Allowed | **Audit log** | Everywhere | "Every change is recorded in the audit log." |
| `dual-logged` | Never | **Recorded in the audit log** | Docs | "Starting and ending an emergency session are both recorded in the audit log." |
| `erasure` / `erasure-request` | Conditional | **Erase workspace data** / **Delete workspace data** | Data & privacy; docs/API | "Erase workspace data? This removes 3,412 runs and 206 files. Billing records are kept for tax reporting." |
| `GDPR` | Allowed | **Data & privacy** / **GDPR request** | Data & privacy; docs | "Export or erase workspace data." |
| `DPA` / `ToS` | Conditional | **Data processing agreement** / **Terms of service** | Legal and signup surfaces; docs | "By creating a workspace, you agree to the Terms of Service and Data Processing Agreement." |
| `webhook delivery` / `signing secret` | Allowed | **Recent deliveries** / **Signing secret** | Developer settings; docs/API | "Recent deliveries: 18 succeeded, 2 failed." |
| `outbox` / `NATS` / `JetStream` | Never | **Email delivery** / **Queued** | Docs/internal | "Verification email queued for delivery." |
| `feature flag` / `CADELORA_*` | Never | **Beta** / **Preview** / **Early access** with scope | Release notes; docs; internal | "Beta. Sandboxed execution is available for selected tasks. Trusted workers are unchanged." |
| `Firecracker` / `microVM` | Never | **Sandbox** / **Isolated sandbox** | Security docs; Advanced; architecture docs | "Run untrusted or AI-generated tasks in a separate sandbox." |
| `egress firewall` / `egress` | Advanced | **Network access** / **Allowed sites** / **Outbound access** | Advanced sandbox settings; billing details; docs | "Outbound network is blocked by default. Add the sites this task needs." |
| `credential brokering` | Never | **Cadelora signs in for you** / "Secrets stay outside the sandbox" | Security docs; Advanced; docs | "Cadelora uses secrets on your behalf. They are never copied into the sandbox." |
| `SLO` / `SLA` | Conditional | **Uptime target** / **Response target** | Status page; Enterprise docs; tooltip | "99.9% monthly uptime target. Service credits apply if we miss it." |
| `incident` / `postmortem` | Allowed | **Incident** / **Incident report** | Status page; docs | "Degraded performance. Runs are delayed by up to 2 minutes. We're investigating." |
| `session` / `authority_version` | Advanced | **Session** / **Signed in** | Security settings Advanced; docs/API | "Your session ends in 14:32." Advanced: "Access version 7." |

### 3.8 Schedules, batches, portals, and status

| Internal term | Exposure | User-facing replacement | Where technical term is allowed | Example sentence |
|---|---|---|---|---|
| `cron` / cron expression | Advanced | **Schedule** / "Every weekday at 9:00 AM" | Advanced schedule editor; API; docs | "Every weekday at 9:00 AM · Europe/Berlin." |
| `DST gap` / `skipped_dst_gap` | Advanced | **Clock change** / "This time doesn't exist" | Schedule preview helper; Advanced; API/docs | "2:30 AM doesn't exist on Mar 8. This run will start at 3:00 AM." |
| `misfire` / `skipped_misfire` | Advanced | **Missed run** / **Skipped run** | Advanced; API; docs | "Skipped at 9:00 AM because the schedule was paused. No run was created." |
| `schedule_versions` / pinned version | Advanced | **Version** / "Running runs keep the version they started with" | Schedule detail; Advanced; API/docs | "Version 4 is active. Running runs keep the version they started with." |
| `batch fan-out` / `batch_members` | Never | **Batch** / **Runs in this batch** | API; docs | "10,000 runs in this batch. 8,412 succeeded, 12 failed." |
| `completed_with_failures` | Never | **Completed with failures** | API; docs; export | "Batch complete with failures. 9,988 succeeded, 12 failed." |
| `tenant portal` / `portal_sessions` | Never | **Customer portal** / **Portal session** | API; docs | "Give your customers a read-only view of their runs, usage, and files." |
| `white-label` | Never | **Your branding** / **Custom domain** | Sales docs; Enterprise settings | "Add your logo and use your own domain." |
| `field-visibility matrix` / redaction | Advanced | **What customers can see** | Advanced; docs/API | "Hidden fields are removed on the server before the page loads." |
| `share link` / `cadelora.share_links` | Allowed | **Share link** | Everywhere | "Anyone with the link can view this run until it expires." |
| `overview` / `KPI` | Conditional | **Overview** is acceptable as a section name; use specific labels inside. | Everywhere | "Running 12 · Waiting 42 · Failed 3." |
| `job` in portal | Conditional | **Run** in customer portal. | Customer portal; API/docs | "Your runs and their status." |

### 3.9 Cross-cutting technical terms

| Internal term | Exposure | User-facing replacement | Where technical term is allowed | Example sentence |
|---|---|---|---|---|
| `feature flag` / `flag` | Never | **Beta** / **Preview** / **Early access** | Docs; release notes | "Beta. Sandboxed execution is available for selected tasks." |
| `schema` / table / column names | Never | Plain object name | Docs/API | "Run status" not `cadelora.jobs.state`. |
| `payload` | Conditional | **Input** in primary UI; **Payload** acceptable in developer/Advanced views | Run detail Payload tab; API; docs | "Input: 4 fields, 2.1 KiB." Advanced: "View raw payload." |
| `idempotency` | Advanced | **Duplicate protection** / **Request ID** | Advanced; API; docs | "This request was already sent with different details." |
| `RLS` | Never | **Isolated per tenant** | Security docs; Advanced | "Each tenant's data is isolated." |
| `fencing` / `fence` | Advanced | **Attempt** / **Fence** (Advanced) | Advanced · Lease & fence; docs | "Attempt 2 is running." Advanced: "Fence 42 accepted." |
| `epoch` | Advanced | **Generation** / **Reset** | Advanced; docs/API | "Workers from before the reset are paused." Advanced: "Generation 7." |
| `dual-write` | Never | **Saved in both places** (only when needed) | Docs | "Saved to the run and the audit log." |
| `eventual consistency` / `stale` | Advanced | **Showing data from 10:42:03** / **Stale** | State banners; Advanced; docs | "Showing data from 10:42:03. Refresh to get the latest state." |
| `partial` | Allowed | **Partial** / "Some results didn't load" | State banners; docs | "Showing 500 of 1,284 runs. 2 shards timed out." |
| `unknown` | Allowed | **Unknown** / "We couldn't confirm" | Status chips; effects; errors | "Unknown: we couldn't confirm whether the refund was sent." |
| `conflict` / `409` | Advanced | **Conflict** / "This changed while you were viewing it" | State panels; error details; API | "This run changed while you were viewing it. Refresh before trying again." |
| `forbidden` / `403` | Advanced | **You don't have access** / "Ask a workspace operator" | State panels; error details; API | "You don't have access to replay runs. Ask a workspace operator." |
| `request_id` | Advanced | **Request ID** | Error details; support; audit | "Share this request ID with support: `req_9f3k…`." |
| `trace` / `span` | Advanced | **Activity** / **Timeline** | Advanced; docs | "Run timeline" instead of "span tree". |
| `OTel` / telemetry | Never | **Monitoring** / **Logs** | Docs/internal | "Logs are kept for 7 days." |
| `region` | Allowed | **Region** | Everywhere | "Storage region: US East." |
| `SHA-256` | Advanced | **Integrity check** | Advanced; docs | "Integrity check passed." Advanced: "SHA-256 7c1a…". |
| `CNAME` | Conditional | **Custom domain** | DNS setup only | "Add a CNAME record for `portal.example.com`." |

---

## 4. AI-slop patterns to ban (with before → after rewrites)

### 4.1 Banned patterns

1. **Vague grandeur.** Big claims that sound important but say nothing testable. "Prove what happened." "The source of truth for your operations." "Never double-charge."
2. **Forced contrasts.** "X, not Y." "Built for operators, not dashboards." "Enforced by Cadelora, never by the AI app." Use a direct statement instead.
3. **Repeated triads.** Three parallel clauses in every card or subtitle. One clear sentence beats three balanced fragments.
4. **Over-explaining every card.** Every card does not need an explainer paragraph. If the label and value are clear, stop.
5. **Em-dash overuse.** More than one em dash on a screen is a smell. Use periods, commas, or colons.
6. **Generic SaaS superlatives.** Seamlessly, supercharge, effortless, unlock, elevate, transform, revolutionary, game-changing, powerful, robust, best-in-class.
7. **Research-report phrasing.** "Evidence-derived", "thesis", "moat", "proof surface", "paradigm", "in this report", "we found that". Product UI is not a strategy deck.
8. **Internal schema in body copy.** `fencing_token`, `control_epoch`, `effect_key`, `canonical_command_sha256`, `tenant_dispatch_deficits`, `QUOTA_HARD_CAP_REACHED`, `cadelora.jobs`. These belong in Advanced, docs, or API.
9. **Giant explanatory paragraphs.** A settings card with 4 lines of prose. Split into a short helper and a docs link.
10. **False certainty or false urgency.** "Done!" before confirmation. "Always" or "Never" when policy can change. "Immediately" when propagation takes seconds.
11. **Cute or apologetic voice.** "Oops!", "Uh oh!", "Hang tight!", "We're sorry for the inconvenience." State the fact and the next step.
12. **Blame and dead ends.** "Invalid input." "Something went wrong." "Unknown error." Name the problem, the fix, and the support path.
13. **Noun-only or generic buttons.** "Submit", "Continue", "Confirm", "Resolve", "Process". Use verb + object.
14. **Title case and shouting.** "Create Schedule", "RECENT DELIVERIES", "SUCCESS!". Use sentence case.
15. **Marketing CTAs in product.** "Unlock insights", "Get started for free", "Upgrade now!" inside operational screens. Use the task's real next step.

### 4.2 Before → after rewrite bank

| Before (ban) | After (use) |
|---|---|
| "Prove what happened. Resolve unknown effects without guessing." | "Review unknown effects and confirm what happened before retrying." |
| "Every side effect, with the evidence that proves it." | "A record of every external action and its receipt." |
| "Cadelora stays in control." | "Cadelora handles retries, approvals, and limits." |
| "Enforced by Cadelora, never by the AI app." | "Cadelora checks approvals before running the action." |
| "The sandbox never controls billing or run state." | "Billing and run state stay in Cadelora." |
| "Commands stop after 5 minutes. Files stay on the mounted disk, not inside the sandbox." | "Commands stop after 5 minutes. Files stay in storage after the sandbox ends." |
| "Secrets are added outside the sandbox only when needed. API keys and customer secrets never enter the sandbox." | "Cadelora uses secrets on your behalf. They are never copied into the sandbox." |
| "Approvers must not be the requester — four-eyes is always on for money." | "The person who requests an action can't approve it. This always applies to payments." |
| "2 workers on epoch 3 are quarantined — their completions are rejected and their leases were released. Re-enroll them to resume work." | "2 workers from before the reset are paused. Their results are rejected and their runs are released. Re-enroll them to resume work." |
| "14 active leases on epoch e-4 will be fenced. Their workers' next completion is rejected as stale." | "14 runs claimed by workers from before the reset will be released. Those workers' next results will be rejected." |
| "Behind by 420 credits · p95 wait 4m 10s" | "Behind its fair share · 95% of runs wait under 4m 10s" |
| "Applies to 14 runs/day on average · 2 handlers" | "Applies to about 14 runs a day across 2 tasks." |
| "At cap, new work in queue invoices waits in the queue. Running jobs finish. 3,400 worker-minutes remain before the cap." | "When the limit is reached, new runs in invoices wait. Running runs finish. 3,400 worker-minutes remain." |
| "Canonical command" | "Exact action" |
| "Bound to this exact command. If the agent changes the scope, this proposal expires." | "This approval is for one exact action. If the agent changes anything, the request expires." |
| "If nobody decides within 24 hours, the request expires and the run fails with approval_expired." | "If no one decides within 24 hours, the request expires and the run fails." |
| "Copying to Archil · 62%" | "Copying files · 62%" |
| "dsk-4f8a…3d16 · US East" | "Storage · US East" (put the storage ID in Advanced) |
| "Storage keys never reach the browser." | "Downloads always go through Cadelora after sign-in." |
| "Fresh isolated sandbox per command with your files at /mnt/archil." | "A new sandbox for each command, with your files available." |
| "Run untrusted or AI-generated tasks in an isolated environment." | "Run untrusted or AI-generated tasks in a separate sandbox." |
| "Cadelora runs your background jobs with fair-share queues, automatic retries, and replay from the exact payload." | "Run background jobs with fair queues, automatic retries, and replay." |
| "Your customers see the truth — without you building a console." | "Give customers a read-only view of their runs and usage." |
| "Never double-charge. Know exactly what happened." | "See which external actions happened, and resolve the uncertain ones." |
| "No stale green. Ever." | "Shows when data is out of date." |
| "Seamlessly connect your AI tools." | "Connect Claude, ChatGPT, or Cursor." |
| "Supercharge your workflows with powerful automation." | "Run schedules and batches without managing workers." |
| "Something went wrong. Please try again." | "Couldn't load runs. Check your connection and try again." |
| "Invalid input." | "Add a task name to continue." |
| "Oops! No runs here." | "No runs yet. Trigger your first run to see it here." |
| "Are you sure?" | "Replay 12 runs in invoices?" |
| "Submit" | "Save changes" / "Create schedule" |
| "Success!" | "Schedule created" |
| "Coming soon" | "Not available in your plan" or "In development" with a specific scope |
| "Failed to fetch" | "Couldn't load runs. Request ID: `req_9f3k…`." |
| "Unknown error" | "We couldn't confirm the result. We'll keep checking and update this page." |
| "Please be aware that deleting this will..." | "Deleting this removes 3 schedules and their run history. This can't be undone." |
| "This action is not reversible, so please continue with caution." | "This can't be undone." |
| "We're sorry for the inconvenience." | Remove. State what happened and the next step. |
| "Approval required for Cancel run and Run batch · changes start as a dry run · 120 requests/min" | "Cancel run and Run batch need approval. Changes start with a preview. Limit: 120 requests per minute." |

### 4.3 Word and phrase blacklist

**Never use in product UI:** seamlessly, supercharge, effortless, unlock, elevate, transform, revolutionary, game-changing, best-in-class, world-class, cutting-edge, next-generation, robust, powerful, leverage, synergy, paradigm, holistic, frictionless, delight, magical, oops, uh oh, hang tight, success!, ta-da, voila.

**Never use in primary UI (Advanced/docs only):** fencing_token, control_epoch, effect_key, canonical_command_sha256, tenant_dispatch_deficits, RunBudget, DRR, deficit, quantum, admission, AdmitJob, idempotency_key, RLS, dual-write, outbox, reaper, dead-letter, redrive, shadow (unexplained), four-eyes, quorum, confirmation token, Firecracker, microVM, egress firewall, credential brokering, CNAME (outside DNS setup), SHA-256 (outside Advanced), Archil (outside Advanced/billing), disk (outside Advanced), mount path (outside Advanced), handler (outside code/Advanced), p95 (without definition).

### 4.4 The em-dash, contrast, and triad test

Before shipping a sentence, check:

1. **Em-dash test:** If the sentence has an em dash, rewrite it with a period, comma, colon, or parentheses. If it still reads well, keep the rewrite.
2. **Contrast test:** If the sentence says "X, not Y" or "never Y", ask what the direct positive statement is. Use the positive statement unless the contrast prevents a real, common mistake.
3. **Triad test:** If the sentence has three balanced clauses, cut one. Keep the two that carry meaning.
4. **Paragraph test:** If a card has more than two sentences of helper text, move the third sentence to docs or an Advanced disclosure.
5. **Jargon test:** If a sentence contains a word from the glossary's "Never" list, rewrite it with the plain replacement and put the technical value in Advanced if the user needs it.

---

## 5. Screen audit checklist for the 147 Figma screens

### 5.1 Severity

| Severity | Definition | Examples | Action |
|---|---|---|---|
| **P0** | Misleading, unsafe, or exposes internal implementation in primary UI. | Raw `fencing_token` in a heading, "Success" before confirmation, missing consequence on delete, `402` in body copy, "budget stops usage" false claim, raw schema field, duplicate action encouraged on unknown outcome. | Must fix before handoff. |
| **P1** | Breaks voice, consistency, or clarity. | "Submit", "Are you sure?", vague empty state, orphan metric, inconsistent term (run/job/task mixed), missing next step in error, title case. | Fix in the same pass. |
| **P2** | Polish. | Em dash, triad, slightly long helper, inconsistent punctuation, minor tone. | Fix if touching the screen. |

### 5.2 Twelve-point screen checklist

For every screen, answer yes or no:

1. Does the page title name the object or job of the page, and does the subtitle state the outcome in one sentence?
2. Does every button use verb + object, and does the primary button match the action in the confirmation?
3. Is every internal term from the "Never" list absent from primary UI?
4. Are technical values (IDs, fence, epoch, hashes, error codes) inside **Advanced** / **Technical details**, in mono, with a copy button?
5. Does every metric name its time window, denominator, or definition?
6. Does every empty state explain why it is empty and give one clear next action?
7. Does every error state say what failed, what to do, and include a request ID in details?
8. Do destructive actions name the object, count, scope, consequence, and reversibility?
9. Does the screen handle loading, empty, partial, stale, unknown, error, conflict, and forbidden states honestly?
10. Is sentence case used for headings, tabs, buttons, chips, and column headers?
11. Are AI-slop patterns absent (vague grandeur, forced contrasts, triads, em dashes, generic superlatives, long paragraphs)?
12. Is the same term used for the same object everywhere on the screen and across linked screens?

### 5.3 Search patterns for the audit

Run these searches across Figma text layers and copy files. Treat matches as candidates, not automatic failures: some are allowed in Advanced, docs, or DNS setup.

**Jargon regex:**
```
fencing_token|control_epoch|effect_key|canonical|DRR|deficit|RunBudget|admission|AdmitJob|\b402\b|idempoten|RLS|CNAME|PKCE|JWT|\bPAT\b|dry_run|dry run|four-eyes|quorum|Firecracker|microVM|egress|broker|SHA-256|checksum|dual-write|feature flag|Archil|mount path|heartbeat|\blease\b|dead-letter|redrive|\bshadow\b|\boutbox\b|\breaper\b|\bp95\b|handler|tenant_id|org_id|epoch|\bfence\b|quantum|service share|credits|reconcil|authority_version|schema|tb\.
```

**AI-slop regex:**
```
seamless|supercharge|effortless|unlock|elevate|transform|revolution|game-chang|best-in-class|world-class|robust|powerful|leverage|frictionless|delight|oops|uh oh|hang tight|success!|coming soon|prove what|not .*, but|never .*—|—|Submit\b|Are you sure|Something went wrong|Invalid input|Unknown error|Please try again|Sorry for the inconvenience
```

**Consistency checks:**
- `\bjob\b|\bJob\b` in UI: should be "run" unless API/SDK/docs or the customer's own term.
- `\btask\b` vs `handler`: primary UI should use "task".
- `\borg\b|\borganization\b`: primary UI should use "workspace" unless quoting legal/Stripe terms.
- `\btenant portal\b`: customer-facing UI should use "customer portal".
- `dead letter|DLQ|redrive`: should be "failed" / "needs attention" / "replay".
- `handler` in table headers: should be "task".
- `ALL CAPS` in labels/buttons/chips: sentence case.
- `p95` without a tooltip or plain definition: rewrite.
- `402` or error codes in body: move to details.

### 5.4 Rewrite workflow

1. **Classify the screen:** primary user surface, operator surface, developer/Advanced surface, or docs/API.
2. **List the objects and actions** on the screen. Match each to the glossary's canonical term.
3. **Rewrite titles and buttons first.** The rest of the copy follows the action labels.
4. **Rewrite the state copy:** loading, empty, partial, stale, unknown, error, conflict, forbidden. Every data view needs the ones that can occur.
5. **Rewrite destructive confirmations.** Name the object, count, scope, consequence, and what survives.
6. **Move technical values to Advanced.** Keep plain label first, technical value second, mono, copyable.
7. **Run the banned-pattern and jargon searches.**
8. **Check cross-screen consistency:** the same action has the same label everywhere (Replay run, Cancel run, Pause queue, Reset worker access, Approve refund).
9. **Mark severity** for remaining issues and record the decision in the screen notes.

### 5.5 Common screen fixes

| Screen type | Common problem | Fix |
|---|---|---|
| Runs list | "No data" empty state; "Job ID" column; "Status: dead_lettered" | "No runs match these filters" + Clear filters; "Run" column; "Failed" status with "Needs attention" saved view |
| Run detail | Raw `fencing_token` in header; "Attempt 2 leased"; "Unknown" shown as 0 | Header: "Attempt 2 of 5 · started 12s ago". Timeline: "Attempt 2 started on worker w-07". Advanced: "Fence 42 · lease expires 10:42:28 UTC". Unknown: "We couldn't confirm the result." |
| Effects | "Prove what happened"; "Canonical command"; "Resolve unknown effect" as bare button | "Review unknown effects"; "Exact action"; buttons "Mark as applied" / "Mark as not applied and replay" |
| Queues / Fair share | "DRR deficit 420 credits"; "p95 4m 10s"; "RunBudget held" | "Behind its fair share"; "95% of runs wait under 4m 10s"; "Waiting for capacity" |
| AI connections | "MCP OAuth 2.1 CIMD"; "Scope matrix"; "Tool calls"; raw policy modes | "Connected apps"; "Permissions"; "Recent actions"; "View only / Ask before changes / Ask for every change / Run approved actions automatically" |
| Approval policies | "Four-eyes"; "Quorum"; "Canonical command"; "Approval expired" | "Two-person approval"; "Requires 2 approvers"; "Exact action"; "The request expired" |
| Storage & files | "Archil disk dsk-…"; "SHA-256"; "Mount path /mnt/archil" | "Storage · US East"; "Integrity check passed" + hash in Advanced; "Your files are available inside the sandbox" + mount path in Advanced |
| Sandbox | "MicroVM", "egress firewall", "credential brokering", "Cadelora stays in control" | "Sandbox", "Network access", "Cadelora uses secrets on your behalf", "Cadelora handles retries, approvals, and limits" |
| Billing | "402", "RunBudget hard cap", "dunning", "proration" | "Monthly limit reached", "Stop new runs at limit", "Payment failed", "What you'll pay today" |
| Workers | "Heartbeat stale", "Lease expired", "Epoch 3 quarantined" | "Last seen 12s ago", "Worker stopped responding", "Workers from before the reset are paused" |
| Schedules | "Misfires", "DST gap", "cron expression" | "Missed runs", "Clock change", "Every weekday at 9:00 AM · Europe/Berlin" |
| Customer portal | "Tenant portal", "RLS-scoped", "white-label", "TTL token" | "Customer portal", "Only your customers can see their data", "Your branding", "Link expires after 15 minutes" |
| Errors | "Something went wrong", "Invalid input", "Unknown error", raw codes | What failed + what to do + request ID in details; plain 402/403/409/429/5xx copy |

---

## 6. Research appendix: 40 verbatim examples

**Method:** Mobbin MCP screen searches on web (visual inspection of real screens) plus official product docs and help centers. Examples are quoted verbatim from the source. Patterns are distilled for Cadelora; some source products use em dashes or jargon we would not copy.

| # | Category | Source | Verbatim copy | Pattern to copy |
|---:|---|---|---|---|
| 1 | AI connections & permissions | [Linear, API settings](https://mobbin.com/screens/fc41ba13-34f5-429c-8f96-d37e18311c2d) | "Members of your workspace can create API keys to interact with the Linear API on their behalf." | Explains who can do what, in one sentence, without "RBAC" or "scope". |
| 2 | AI connections & permissions | [Linear, API settings](https://mobbin.com/screens/fc41ba13-34f5-429c-8f96-d37e18311c2d) | "Manage your organization's OAuth applications." | Short verb + object; "OAuth" is acceptable here because it is the object the admin is managing. |
| 3 | AI connections & permissions | [Claude Help Center, connectors](https://support.claude.com/en/articles/11176164-what-are-connectors-and-how-do-i-use-them) | "Claude inherits each person's permissions from the connected service. If someone can't access a specific file, channel, or record in the source system, the connector can't reach it from Claude either." | States the security boundary as a plain cause and effect. No "RLS" or "scopes". |
| 4 | AI connections & permissions | [Supabase, API keys](https://mobbin.com/screens/be92baa4-eee6-4ae2-90df-7583d21780a6) | "This key is safe to use in a browser" / "Secret keys allow privileged access" | Groups credentials by risk and explains the consequence in plain words. |
| 5 | AI connections & permissions | [Hex, API keys](https://mobbin.com/screens/38c4b6f2-6fd6-408e-bb86-d186bc06823a) | "Make sure to copy your token now. You won't be able to see it again." | One-time secret warning: direct, no drama, states the irreversible fact. |
| 6 | AI connections & permissions | [OpenAI Platform, limits](https://mobbin.com/screens/ae83234c-fb04-4797-994b-8c8ae46381ee) | "Resets in 4 days." / "80% usage alert" / "100% usage alert" | Budget context and thresholds live next to the number; no legend needed. |
| 7 | AI connections & permissions | [GitHub, who has access](https://mobbin.com/screens/f33c072d-07fb-4e8b-8198-2e07c436e914) | "1 has access to this repository. 0 collaborators. 1 invitation." | Direct counts, no vague "manage access" prose. |
| 8 | Approvals | [GitHub Docs, environments](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments) | "Enter up to 6 people or teams. Only one of the required reviewers needs to approve the job for it to proceed." | Makes the rule unambiguous: how many, who, and how many approvals are needed. |
| 9 | Approvals | [GitHub Docs, environments](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments) | "Prevent self-review" | Two-word toggle that states the policy in plain English. |
| 10 | Approvals | [GitHub Docs, environments](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments) | "Deleting an environment will delete all secrets and protection rules associated with the environment. Any jobs currently waiting because of protection rules from the deleted environment will automatically fail." | Names the object and spells out both deletions and downstream failures. |
| 11 | Usage & spend limits | [Vercel Docs, Spend Management](https://vercel.com/docs/spend-management) | "Setting a budget does not stop usage on its own. To stop incurring costs above the budget amount, turn on Pause production deployments on a team or project budget so Vercel pauses your projects when spend reaches the budget amount." | Corrects the dangerous assumption that a budget automatically stops spend. |
| 12 | Usage & spend limits | [Vercel Docs, Spend Management](https://vercel.com/docs/spend-management) | "Deleting a budget keeps its alert history." | One line tells the user what survives a destructive action. |
| 13 | Usage & spend limits | [Railway Docs, usage limits](https://docs.railway.com/reference/usage-limits) | "Usage Limits allow you to set a maximum limit on your usage for a billing cycle. If your resource usage for the billing cycle exceeds the limit you configured, we will shut down your workloads to prevent them from incurring further resource usage." | Defines the limit and its consequence in one paragraph. |
| 14 | Usage & spend limits | [Railway Docs, usage limits](https://docs.railway.com/reference/usage-limits) | "Set Usage Limits" / "Custom email alert" / "Hard limit" | Verb + object for the action; plain mode names. |
| 15 | Usage & spend limits | [Claude, usage limits](https://mobbin.com/screens/ea02c392-d84c-4ce0-81bb-66d7bda183b3) | "Turn on extra usage to keep using Claude if you hit a limit." | Outcome-first helper: what to do and why. |
| 16 | Usage & spend limits | [Browserbase, usage & billing](https://mobbin.com/screens/e53c8b1d-85e9-4bde-a820-97da8cbf0720) | "Your usage is shared across all projects and counts toward a single organization limit." | States the scope of a shared limit before the user hits it. |
| 17 | Usage & spend limits | [Vercel, usage](https://mobbin.com/screens/fd0e54a5-45cc-4a47-be0d-3fdb7e804ec7) | "Included Credit $1.25 / $20.00" | Puts used and included amounts in the same line; no orphan percentage. |
| 18 | Queues & fairness | [Trigger.dev Docs, concurrency](https://trigger.dev/docs/queue-concurrency) | "the run waits in a queue and runs start in trigger order as capacity allows." | Explains queue behavior in one human sentence, no algorithm name. |
| 19 | Queues & fairness | [Trigger.dev Docs, concurrency](https://trigger.dev/docs/queue-concurrency) | "Each key gets its own concurrency limit, so one busy tenant can't run more than its own limit." | States the mechanism and the fairness benefit together. |
| 20 | Queues & fairness | [Hatchet Docs, concurrency](https://docs.hatchet.run/home/features/concurrency) | "Concurrency limits how many runs happen at once." | Defines a core term in nine words. |
| 21 | Queues & fairness | [Hatchet Docs, concurrency](https://docs.hatchet.run/home/features/concurrency) | "a task that needs more units than are left stays queued until the limit resets." | Explains what happens at the limit, not just the limit number. |
| 22 | Queues & fairness | [Cloudflare Docs, Queues](https://developers.cloudflare.com/queues/) | "Redirect your messages when a delivery failure occurs." | Explains a dead-letter queue without the term "dead-letter". |
| 23 | Customer portals | [Stripe Docs, customer portal](https://docs.stripe.com/customer-management) | "Create a customer portal so your customers can manage their account, such as updating their billing information, payment methods, and subscription status." | Verb + object + concrete examples of what the customer can do. |
| 24 | Storage & files | [Render Docs, persistent disks](https://render.com/docs/disks) | "If you don't attach a persistent disk, any changes you make to a service's local files are lost every time the service redeploys or restarts." | States the consequence of not acting, in concrete terms. |
| 25 | Storage & files | [Modal Docs, secrets](https://modal.com/docs/guide/secrets) | "Securely provide credentials and other sensitive information to your Modal Functions with Secrets." | Defines the object and its purpose in one sentence. |
| 26 | Storage & files | [Railway Docs, volumes](https://docs.railway.com/reference/volumes) | "When mounting a volume to a service, a volume is made available to the service on the specified mount path." | Plain definition of a technical object; "mount path" is explained by context. |
| 27 | Storage & files | [Cloudflare Docs, R2](https://developers.cloudflare.com/r2/) | "Create bucket scoped tokens for granular control over who can access your data." | Links a technical control to the user's goal. |
| 28 | Security & operations | [GitHub Docs, re-running workflows](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/re-run-workflows-and-jobs) | "Re-runs use the privileges of the actor who initially triggered the workflow, not the privileges of the actor who initiated the re-run." | Precise security rule; the contrast is necessary because it prevents a real mistake. |
| 29 | Security & operations | [Vercel, usage](https://mobbin.com/screens/fd0e54a5-45cc-4a47-be0d-3fdb7e804ec7) | "Take action to secure your projects from critical vulnerabilities." | Alert copy names the outcome and the action, not the scanner internals. |
| 30 | Security & operations | [Tailscale, keys](https://mobbin.com/screens/c297c1a1-5541-444d-98f2-0df39369d55f) | "2 recently invalidated auth keys" | Collapsed disclosure names the count and state without hiding it. |
| 31 | Security & operations | [Temporal Docs, Web UI](https://docs.temporal.io/web-ui) | "If no Workers are polling, an error displays." | Explicit no-worker state instead of an empty table. |
| 32 | Replay, retry & batches | [Trigger.dev Docs, runs](https://trigger.dev/docs/runs) | "Replaying will create a new run in the selected environment." | States the consequence of replay before the user confirms. |
| 33 | Replay, retry & batches | [Trigger.dev Docs, runs](https://trigger.dev/docs/runs) (quoted in `research/01-orchestration-platforms.md`) | "All runs matching your filters" / "You have individually selected 2 runs to be Replayed" / "Runs processed 2 / 2" | Explicit bulk scope, preview sentence, and progress receipt. |
| 34 | Replay, retry & batches | [GitHub Docs, re-running workflows](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/re-run-workflows-and-jobs) | "Re-run all jobs" / "Re-run failed jobs" | Scope is in the button label; no ambiguity about what will run. |
| 35 | Replay, retry & batches | [Inngest Docs, inspecting runs](https://www.inngest.com/docs/platform/monitor/inspecting-function-runs) | "Before any recovery action, identify which side effects completed. A rerun or replay can execute them again." | Safety warning that explains the risk in plain words before replay. |
| 36 | Replay, retry & batches | [Svix, webhook monitoring](https://www.svix.com/) (quoted in `research/01-orchestration-platforms.md`) | "Still failing? Next tries at +5h, +10h, +10h." | Human recovery copy that forecasts what happens next. |
| 37 | Empty, error & loading | [Zapier, Zap runs](https://mobbin.com/screens/aaa90d9c-8a47-4117-9c20-bc57b310bb2c) | "There are no runs for this time period." | Empty state names the active time window. |
| 38 | Empty, error & loading | [Render, overview empty state](https://mobbin.com/screens/63958e19-2913-4d0e-85d9-39c9654e106b) | "You haven't created any services yet. Deploy in just a few minutes. Spin up web services, static sites, cron jobs, and more." | Friendly, direct empty state that leads into action cards. |
| 39 | Empty, error & loading | [Browserbase, usage & billing](https://mobbin.com/screens/e53c8b1d-85e9-4bde-a820-97da8cbf0720) | "No invoices found." | Short, neutral empty state for a secondary table. |
| 40 | Empty, error & loading | [Vercel, account settings](https://mobbin.com/screens/f7fa6448-4b6f-4e83-88de-7ef445dcfee5) | "Permanently remove your Personal Account and all of its contents from the Vercel platform. This action is not reversible, so please continue with caution." | Names the object, scope, and irreversibility before the destructive button. |

### 6.1 Additional sources consulted

**Mobbin screens viewed during this research:** Stripe payment methods and invoice screens, Zapier Zap history and Zap runs, GitHub Actions run and access screens, Linear general/API settings, Vercel usage/settings, Claude usage limits, OpenAI Platform limits, Retool workflow logs, Render empty state, Hex API keys, Supabase API keys, Tailscale keys, Browserbase usage, WorkOS onboarding, Stripe Apps empty state.

**Web docs and help centers:** Stripe Customer Portal, Vercel Spend Management, Railway usage limits and volumes, GitHub re-run workflows and environments, Claude connectors, Temporal Web UI, Trigger.dev concurrency and runs, Hatchet concurrency and rate limits, Inngest run inspection, Cloudflare Queues and R2, Render persistent disks, Modal secrets and volumes, OpenAI rate limits, Linear API keys.

**Internal research reused:** `research/01-orchestration-platforms.md`, `research/02-queue-dashboards.md`, `research/03-dev-platform-consoles.md`, `research/90-mobbin-findings.md`, `research/91-mobbin-findings-part2.md`, `research/97-competitor-language-and-ia.md`, `research/99-master-design-synthesis.md`, `research/101-unique-differentiators.md`.

---

## 7. Quick reference card

**Say this:**
- Run, task, attempt, queue, worker, schedule, batch, file, effect, workspace, tenant, customer portal.
- Replay, retry, pause, resume, cancel, review, approve, reject, resolve.
- Usage limit, monthly limit, spend limit, fair share, share weight, guaranteed share.
- Preview, test replay, approval, two-person approval, request ID, exact action.
- Storage, files, share link, integrity check, worker reset, fence (Advanced only).
- "We couldn't confirm the result." "New runs are paused." "This can't be undone." "The original run is unchanged."

**Not this:**
- `fencing_token`, `control_epoch`, `effect_key`, `canonical_command_sha256`, `tenant_dispatch_deficits`.
- `RunBudget`, `DRR`, deficit, quantum, admission, `402`, `idempotency_key`, `RLS`.
- `dead-letter`, `redrive`, `shadow`, `dry_run`, `four-eyes`, `quorum`, `confirmation token`.
- `handler`, `org`, `tenant_id`, `cadelora.jobs`, `payload` in primary UI.
- `Firecracker`, `microVM`, `egress firewall`, `credential brokering`, `Archil` in primary UI.
- "Prove what happened", "Seamlessly", "Supercharge", "Oops!", "Success!", "Something went wrong", "Are you sure?", "Submit".

**Before you ship a screen, ask:**
1. Is the object named?
2. Is the action verb + object?
3. Is the consequence stated?
4. Is the technical term in Advanced or docs?
5. Is the state honest?
6. Does it sound like a calm senior engineer?

---

*End of guide. For exceptions or new terms, add a row to the glossary rather than inventing a one-off label in a screen.*
