# Cadelora — 4-Minute Demo Script

**Format:** horizontal 16:9 screen recording with human voiceover  
**Live app:** https://mirlify.cv  
**Target:** 4:00–4:30 (recording hard-stops at 5:00)  
**Rule:** Speak live; do not use an AI-generated voice.

---

## Before you hit record

- [ ] Open `https://mirlify.cv` in Chrome and sign in before recording.
- [ ] Close unrelated tabs, notifications, and private information.
- [ ] Use a 1920×1080 window at 100% zoom, light or dark mode (dark looks good on video).
- [ ] Create/start one sandbox beforehand so you don't wait for provisioning on camera.
- [ ] Put `launch-metrics.csv` on the Desktop (content at the bottom of this file).
- [ ] Test microphone and screen sharing. Camera optional; microphone required.
- [ ] Avoid showing Usage & Billing upgrade buttons (Stripe checkout is not configured yet).
- [ ] Don't mention Clerk Development mode.

---

## 0:00–0:25 — Introduce yourself and the problem

**On screen:** Cadelora Runs page, then click into a run detail if available.

**Say:**

> Hi, I'm Musa, and this is Cadelora. Teams running background work and AI agents usually glue together a queue, a worker runner, a sandbox provider, a notification system, and an MCP server. Cadelora puts all of that in one durable orchestration platform: runs with retries and dead-lettering, built-in AI tasks, persistent Linux sandboxes, MCP tools for agents, and an assistant that can actually operate the workspace.

---

## 0:25–1:05 — Design and how I used Nexus

**On screen:** Show the console sidebar and the Runs list.

**Say:**

> I designed Cadelora as a calm operator console rather than a generic dashboard: a neutral dark and paper theme, clear status states, and mobile-first layouts.
>
> I used Nexus as my coding agent partner throughout the build. I gave it the product requirements, constraints, and acceptance criteria, and it inspected the repository, implemented features, ran the test suite and console build, made focused commits, deployed through CI, and verified changes against the live service. For example, it helped ship the MCP OAuth and tool-permission fixes, the built-in Fireworks tasks, the assistant with files and voice, realtime updates, and the custom domain setup.

---

## 1:05–1:50 — Run a real Fireworks-powered task

**On screen:**
1. Click **Runs** → **Run a task**.
2. Task: select `ai.generate`.
3. Paste the plain-text prompt (no JSON needed).
4. Click **Run task**.
5. Open the new run and let the live attempts/logs update.

**Prompt to paste:**

```text
Write a one-sentence release note for Cadelora, a durable job queue and AI agent platform with built-in sandboxes, MCP tools and an assistant.
```

**Say:**

> Here's a real task using the Fireworks Inference API. I select `ai.generate` and just type a plain prompt — no JSON needed. The run is admitted to the queue, picked up by the worker, and on the run detail page the attempts and logs update automatically without refreshing. The result includes the generated text, model, token usage and finish reason.

---

## 1:50–2:45 — Assistant with a real file and output preview

**On screen:**
1. Click **Assistant**.
2. Attach `launch-metrics.csv`.
3. Send the prompt below.
4. Wait for the response and show the generated output file preview/download.
5. Briefly show the **History** panel on the right and the conversation being saved.

**Prompt to paste:**

```text
Summarize this CSV in three short bullets, then create a Markdown report called launch-report.md with a short launch summary and the three bullets.
```

**Say:**

> The assistant is a workspace agent, not just a chat box. I attach a real CSV, and it reads the file content and creates a downloadable Markdown report directly in the conversation. I can preview the output inline, switch between multiple output files with tabs, and the conversation is saved in the History panel on the right. It also supports steering — sending follow-up messages while it's working — and voice input in supported browsers.

---

## 2:45–3:30 — Live sandbox preview and history

**On screen:**
1. Click **Sandboxes**.
2. Open the pre-created running sandbox.
3. Click **Start demo server** (waits for port 8000 and exposes it).
4. On the **Ports** tab, click **Open** on the preview URL.
5. Show the browser tab loading the live page from the sandbox.
6. Go back and show **Sandbox history**, then click **Details** on a deleted sandbox.

**Say:**

> Sandboxes are real persistent Linux machines through Archil. I start a web server inside the sandbox, Cadelora exposes port 8000, and this preview URL is a real public HTTPS endpoint served straight from the sandbox. When I delete a sandbox, its history is retained here with duration, metered cost, timestamps, provider details and who deleted it — so nothing disappears from the audit trail.

---

## 3:30–3:55 — Favorite Fireworks Nexus feature and close

**On screen:** Back on Cadelora Runs or Assistant.

**Say:**

> My favorite feature about Fireworks Nexus is how it turns a product brief into tested, deployed code end to end — for example, I described a durable AI task and it wired the task definition, worker handler, API and MCP support, tests, console experience and live verification in one flow.
>
> Cadelora is live at mirlify.cv, the code is public on GitHub, and the same API and MCP tools are available to agents at `/mcp`. Thanks for watching.

---

## Fallback plan if something is slow or fails

- **Run stays queued:** open an existing succeeded run and narrate its logs/result while the new one finishes.
- **Assistant takes too long:** open **History** and show the saved conversation with the report preview tabs.
- **Sandbox preview fails:** show **Sandbox history → Details** and explain the live preview uses Archil port exposure; don't stop the recording.
- **Any page errors:** say “I’ll show the saved record instead,” then use the History/detail view. Keep moving; you have 5 minutes max.

---

## Sample file: `launch-metrics.csv`

Save this as `launch-metrics.csv` on the Desktop before recording:

```csv
week,signups,activated_runs,failed_runs,worker_minutes
Week 1,120,84,4,310
Week 2,185,141,6,520
Week 3,264,208,5,760
Week 4,341,289,7,1040
```
