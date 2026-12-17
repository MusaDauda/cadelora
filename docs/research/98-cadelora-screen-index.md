# Cadelora Console — Full Screen Index (CD-001 … CD-1XX)

**Standard (from Relayquill/Biya reference files):** every screen = full 1440×900 frame named `CD-0XX · <Name>`, complete sidebar (workspace switcher + QuickFind + icon nav) on every console screen, dedicated icon-library + component-library pages, every flow designed step-by-step including empty/loading/error/forbidden states, light + dark variants for foundations and key screens.

Design system: Cadelora "Monochrome" — Obsidian (dark, default) / Paper (light). Type: Inter + JetBrains Mono. Icons: Untitled UI v2 guidance (24px grid, 2px stroke, round caps/joins). Language: Hatchet/Trigger.dev plain-English ("Runs", "Replay", "Cancel", "Spend limit", "Fair share"; no DLQ/redrive/fencing jargon in UI).

## Page map (Figma)

| Page | Flow | Screens |
|---|---|---|
| 00 - Cover | Cover, architecture & screen index | 1 |
| 01 - Foundations | 01A Color Obsidian · 01B Color Paper · 01C Typography · **01D Icon Library (36 icons)** · 01E Logo & brand · 01F Grid, spacing & elevation | 6 boards |
| 02 - Components | Buttons (4 variants × 3 states) · Chips (7 × light/dark) · Inputs (5 states) · Select · Checkbox · Toggle · Tabs · Table header/rows · KPI tile · Meter · Toast · Modal shell · Drawer shell · Sidebar (full) · Command palette · Empty states · Skeletons | ~40 components |
| 03 - Flow 01: Auth, SSO, MFA & Onboarding | CD-001 Sign Up · CD-002 Sign In · CD-003 Enterprise SSO · CD-004 Email OTP (6-digit) · CD-005 Password Reset · CD-006 Two-Factor (Authenticator) · CD-007 Passkey Enrollment · CD-008 Recovery Codes · CD-009 Workspace & Region · CD-010 Invite Teammates · CD-011 Onboarding 1 — Create API Key · CD-012 Onboarding 2 — Trigger First Run · CD-013 Onboarding 3 — Start Worker · CD-014 Onboarding 4 — Watch First Run · CD-015 Onboarding 5 — Connect Webhook · CD-016 Onboarding Complete | 16 |
| 04 - Flow 02: Runs & Run detail | CD-017 Runs (default) · CD-018 Runs — Needs attention · CD-019 Runs — Empty · CD-020 Runs — Loading skeleton · CD-021 Runs — Partial · CD-022 Runs — Stale · CD-023 Runs — Error 402 · CD-024 Runs — Forbidden · CD-025 Run detail — Running · CD-026 Run detail — Succeeded · CD-027 Run detail — Failed · CD-028 Run detail — Logs tab · CD-029 Run detail — Payload tab · CD-030 Run detail — Artifacts tab · CD-031 Run detail — Advanced (lease & fence) · CD-032 Replay dialog · CD-033 Cancel run dialog · CD-034 Bulk action panel · CD-035 Bulk action progress · CD-036 Run a task drawer | 20 |
| 05 - Flow 03: Schedules | CD-037 Schedules list · CD-038 Create schedule — basics · CD-039 Create schedule — frequency & timezone · CD-040 Create schedule — DST preview · CD-041 Schedule detail — Overview · CD-042 Schedule detail — Runs · CD-043 Schedule detail — Versions (compare) · CD-044 Schedule detail — Misfires · CD-045 Run now confirm · CD-046 Pause schedule · CD-047 Schedules — Empty | 11 |
| 06 - Flow 04: Batches | CD-048 Batches list · CD-049 New batch — task & inputs · CD-050 New batch — queue & concurrency · CD-051 New batch — estimate & start · CD-052 Batch progress (running) · CD-053 Batch progress — failed items · CD-054 Batch complete summary · CD-055 Cancel batch confirm · CD-056 Export batch results | 9 |
| 07 - Flow 05: Queues | CD-057 Queues overview · CD-058 Queue detail — Overview · CD-059 Queue detail — Fair share · CD-060 Queue detail — Settings · CD-061 Pause queue confirm · CD-062 Queue — no workers state | 6 |
| 08 - Flow 06: Workers | CD-063 Workers list · CD-064 Worker detail — Health · CD-065 Worker detail — Runs · CD-066 Worker detail — Grants · CD-067 Add worker menu · CD-068 Worker stale/lost states | 6 |
| 09 - Flow 07: Usage & Billing | CD-069 Usage overview · CD-070 Meter at 70% · CD-071 Meter at 85% · CD-072 Limit reached (402) · CD-073 Change plan — proration · CD-074 Checkout waiting · CD-075 Checkout success · CD-076 Spend limit settings · CD-077 Invoices · CD-078 Top-up · CD-079 Past due (grace) · CD-080 Restricted mode | 12 |
| 10 - Flow 08: Settings | CD-081 Members · CD-082 Invite member · CD-083 Roles & permissions matrix · CD-084 API keys · CD-085 API key one-time reveal · CD-086 API key revoke confirm · CD-087 Webhooks · CD-088 Create webhook · CD-089 Webhook deliveries · CD-090 Webhook test ping · CD-091 Audit log · CD-092 SSO — domain verify · CD-093 SSO — provider config · CD-094 SSO — test sign-in · CD-095 Data & privacy · CD-096 Erasure dry-run · CD-097 Erasure confirm · CD-098 Delete workspace · CD-099 Break-glass banner | 19 |
| 11 - Flow 09: Status | CD-100 Status — operational · CD-101 Status — degraded · CD-102 Status — incident · CD-103 Status — maintenance | 4 |
| 12 - Global | CD-104 Command palette · CD-105 Notifications · CD-106 Conflict (409) · CD-107 Keyboard HUD · CD-108 Empty states set | 5 |

**Total: ~108 named screens + foundations/components boards ≈ 150 frames** (matches reference scale: Relayquill 136, Biya 156).

## Sidebar (used on every console screen)
Workspace switcher (name + region) · QuickFind search · nav with icons: Runs · Schedules · Batches · Queues · Workers · **Sandboxes** — section "Workspace": Usage & billing · Settings — footer: Status ↗ · Docs ↗ · theme toggle.

**Sandboxes in main nav (CD-168 … CD-173):** **Sandboxes** is a top-level nav item (default-on capability, metered paid add-on). **Create sandbox** (CD-169) opens from Sandboxes; **Sandbox detail — Activity & cost** (CD-170) opens from a sandbox row; **AI action — Run in sandbox** (CD-171) appears in Ask Cadelora/confirm flow; **Sandbox usage** (CD-172) lives under **Usage & billing**; **Sandbox policy** (CD-173) lives under **Settings**. **Provider management** (storage/sandbox providers and routing rules, CD-174 … CD-177) also lives under **Settings** (with Create sandbox's advanced provider/runtime picker). See sections 14 and 15 below.

**Integrated IA update (CD-148 … CD-167):** top-level nav adds **Actions** (with saved view **Needs a check**); **Fair share** lives under **Queues**; **Customer portal**, **AI access**, **AI assistant**, and **Compliance evidence** live under **Settings**; **Spend limits** lives under **Billing**; **Upcoming runs** and **Missed runs** (schedule proof) live under **Schedules**; **Replay preview** lives under **Runs**; **Replay failed only** (batch recovery) lives under **Batches**; **Reset worker access** lives under **Workers**; a global **Data status** indicator is always visible; and **Ask Cadelora** appears on **Run detail** (drawer) and as a global assistant (sidebar / QuickFind). See the integrated screen list below.

## 13 - Flow 12 (integrated): Differentiator surfaces & Ask Cadelora (CD-148 … CD-167)

Earlier differentiator screens (CD-109 … CD-147) remain as built; the screens below integrate the selected differentiator scope (Chapters 78–79) into the main console IA using plain-English names from [UI-COPY-GUIDE.md](../design/UI-COPY-GUIDE.md).

| Screen | Name | Placement / purpose |
|---|---|---|
| CD-148 | Actions — Needs a check | Top-level **Actions** page, default saved view **Needs a check**: items that need a human look (unknown effects, failed runs, missed schedules, batch failures) with plain next steps |
| CD-149 | Action detail — What happened | One action's proof chain: timeline, evidence, links to run/batch/schedule, next step |
| CD-150 | Confirm action dialog | Shared confirmation dialog for destructive actions (console, external agents, Ask Cadelora): server-rendered summary, passkey/step-up when required, receipt + audit link |
| CD-151 | Queue — Fair share | **Queues → Fair share** tab: share of worker time, waiting time, weight, guaranteed share, "Why this order?" |
| CD-152 | Fair share — Simulator | What-if simulator before changing weights; projected share/wait/starvation risk; apply weight with reason |
| CD-153 | Customer portal — Home | Read-only customer-facing home: Running, Queued, Needs attention, Next scheduled run, usage vs limit, recent files |
| CD-154 | Customer portal — Run detail | Customer-facing run detail: plain timeline, redacted logs, files, support link with run ID |
| CD-155 | Settings — Customer portal | Enable portal, domain + branding, field visibility, allowed actions, sessions, **View as customer** preview |
| CD-156 | Billing — Spend limits | **Usage & billing → Spend limits**: caps by org/tenant/queue/handler/schedule, enforcement, alerts, forecast |
| CD-157 | Schedule — Upcoming runs | **Schedules → Upcoming runs**: occurrence ledger of planned runs with local time and timezone |
| CD-158 | Schedule — Missed runs | **Schedules → Missed runs**: skipped/missed/blocked occurrences with reason and **Run missed** action |
| CD-159 | Run detail — Replay preview | **Runs → Replay preview**: test run showing effect safety, version, cost estimate before confirming replay |
| CD-160 | Batch — Replay failed only | **Batches → Replay failed only**: failed-member clusters, selective recovery, no accidental re-runs |
| CD-161 | Settings — AI access | External AI connections/agents: connected apps, permissions, recent actions, workspace AI policy (distinct from in-app assistant) |
| CD-162 | Workers — Reset worker access | **Workers → Reset worker access**: preview blast radius, rotate control epoch, re-enroll worker, receipt |
| CD-163 | Data status states | Global **Data status** indicator states: fresh, stale, partial, degraded, unknown — shown on every console screen |
| CD-164 | Settings — Compliance evidence | Evidence packs, auditor sessions, access review, audit export |
| CD-165 | Run detail — Ask Cadelora | **Run detail → Ask what happened** drawer: seeded run context, streaming answer, timeline, evidence chips, suggested actions |
| CD-166 | Ask Cadelora — Assistant | Global **Ask Cadelora** assistant (sidebar / QuickFind): session list, visible tool activity, plain-English answers with evidence |
| CD-167 | Settings — AI assistant | In-app assistant controls: enable, data access, allowed tools, provider/model, retention, step-up for actions, audit link, delete sessions |

**Integrated IA / navigation changes (summary):**
- **Actions** is a new top-level nav item with saved view **Needs a check** (CD-148/149).
- **Fair share** sits under **Queues** (CD-151/152).
- **Customer portal** settings sit under **Settings** (CD-155); portal screens are standalone customer-facing (CD-153/154).
- **Spend limits** sit under **Billing** (CD-156).
- **Schedule proof** (**Upcoming runs**, **Missed runs**) sits under **Schedules** (CD-157/158).
- **Replay preview** sits under **Runs** (CD-159).
- **Batch recovery** (**Replay failed only**) sits under **Batches** (CD-160).
- **AI access** sits under **Settings** (CD-161) and is separate from **AI assistant** settings (CD-167).
- **Reset worker access** sits under **Workers** (CD-162).
- **Data status** is a global indicator on every screen (CD-163).
- **Compliance evidence** sits under **Settings** (CD-164).
- **Ask Cadelora** appears on **Run detail** (CD-165) and as a global assistant (CD-166).
- **AI assistant** settings sit under **Settings** (CD-167).

**Total added in this integration pass: 20 named screens (CD-148 … CD-167).**

## 14 - Flow 13: Archil Sandboxes — default-on metered capability (CD-168 … CD-173)

Sandboxes are a committed default-on capability for every workspace, metered as a paid add-on above included allowance (Chapter 77). UI copy uses plain English: **Sandbox**, **Short command** / **Persistent VM**, **Network access** / **Allowed sites**, **Cadelora uses secrets on your behalf**, **Estimated cost**, **Sandbox budget**; technical terms (Firecracker, microVM, `/mnt/archil`, vCPU/GiB-hour formulas, egress firewall, credential brokering) stay in Advanced/docs.

| Screen | Name | Placement / purpose |
|---|---|---|
| CD-168 | Sandboxes — Active | Top-level **Sandboxes** nav: active/paused/stopped sandboxes with state, mode (Short command / Persistent VM), size, age, live cost meter, quick pause/stop/delete; empty state with **Create sandbox**; plain-English "What is a sandbox?" explainer; included allowance/budget banner |
| CD-169 | Create sandbox | Create drawer/wizard: mode, image, vCPU/memory, session length, idle pause, workspace mount, allowed sites, optional max cost; live **Estimated cost** panel (rate, max cost, allowance/budget remaining, auto-pause/auto-stop) before **Create**; disabled state when workspace policy or plan blocks, with links to CD-172/CD-173 |
| CD-170 | Sandbox detail — Activity & cost | Tabs **Activity** (commands, files, output, timeline) and **Cost & usage** (vCPU/GiB-hours, exec calls, storage, egress, allowance applied, add-on charges, budget); pause/resume/stop/delete controls; **Ask Cadelora** drawer seeded with sandbox ID; loading/empty/error/forbidden/402/409 states |
| CD-171 | AI action — Run in sandbox | Assistant action card + **Review & confirm** for `create_sandbox` / `run_in_sandbox` / `sandbox_run` proposal: server-rendered cost estimate, allowance/budget remaining, auto-pause/auto-stop, allowed sites, "Suggested by Ask Cadelora" provenance, step-up when required |
| CD-172 | Billing — Sandbox usage | **Usage & billing → Sandbox usage**: included allowance meter, add-on charges by meter (vCPU/GiB-hours, exec calls, storage, egress), per-sandbox/per-workspace breakdown, forecast, budget status, 70/85/95% alerts, invoice line preview, upgrade/budget links |
| CD-173 | Settings — Sandbox policy | Workspace admin: enable sandboxes (default on), allow AI sandboxes, allow persistent VMs / short commands, allowed images, max vCPU/memory/session, idle pause, max concurrent, monthly budget, auto-approve max cost, network access deny-by-default + allowed sites, credential brokering refs, audit link |

**Total added in this pass: 6 named screens (CD-168 … CD-173).**

## 15 - Flow 14 (provider-agnostic storage & sandboxes): Provider management and routing (CD-174 … CD-177)

Cadelora storage and sandboxes are provider-agnostic behind `ArtifactStore` and `SandboxProvider`; **Archil is the reference/default provider**, but operators/customers can replace it or run multiple providers simultaneously (regions, data residency, runtime/GPU, primary + fallback, per-customer routing, cost optimization, outage fallback). Provider management lives under **Settings** (owner/admin), with secrets write-only and held only by `cadelora-api`/`cadelora-admin`. UI hides provider details unless the user opens Advanced or explicitly chooses a provider. See [Chapter 77](../chapters/77-archil-artifact-storage.md) §3–§4 and §8.

| Screen | Name | Placement / purpose |
|---|---|---|
| CD-174 | Settings — Storage providers | **Settings → Storage providers**: registered storage providers (Archil reference/default, S3-compatible AWS S3/R2/GCS interop/MinIO, local filesystem dev), region/residency, capability/health, cost model, credential vault reference (write-only, never shown), enable/disable, test connection, provider usage; note that only `cadelora-api`/`cadelora-admin` hold secrets |
| CD-175 | Settings — Storage routing rules | **Settings → Storage routing rules**: rules by org/customer/region/file type/class/plan, primary + ordered fallbacks, pinned vs automatic, residency/no-cross-region guard, cost-aware toggle, priority, simulation/dry-run preview, audit trail; explains why an artifact routes to a provider |
| CD-176 | Settings — Sandbox providers | **Settings → Sandbox providers**: registered sandbox providers (Archil reference/default, Modal, Fly Machines, E2B, Kubernetes/containerd/custom), region/residency, capability matrix (GPU, pause/resume, max duration, snapshots), health, cost model, credential vault reference (write-only), enable/disable, test connection; AI/workspace allowed-provider policy summary |
| CD-177 | Create sandbox — Provider & runtime | **Create sandbox → Advanced** (or when user chooses a provider): runtime/image family, profile (vCPU/memory/GPU/duration), provider picker limited to allowed/healthy providers with capability match, residency/region, estimated cost, fallback note; defaults to **Automatic** routing policy; provider details hidden in basic flow unless Advanced or user-chosen |

**Total added in this pass: 4 named screens (CD-174 … CD-177).**
