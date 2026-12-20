# Cadelora: 4-minute demo script

**Format:** horizontal 16:9 screen recording with your own voice  
**Live app:** https://mirlify.cv  
**Target:** 4:00-4:30 (the recorder stops at 5:00)  
**Rule:** speak live. Do not use an AI-generated voice.

## Before you hit record

- [ ] Open `https://mirlify.cv` in Chrome and sign in before recording.
- [ ] Close unrelated tabs, notifications, and anything private.
- [ ] Use a 1920×1080 window at 100% zoom. Dark mode looks good on video.
- [ ] Create and start one sandbox beforehand so you don't wait for provisioning on camera.
- [ ] Put `launch-metrics.csv` on the Desktop. The contents are at the bottom of this file.
- [ ] Test your microphone and screen sharing. Camera is optional; microphone is required.
- [ ] Avoid showing Usage & Billing upgrade buttons. Stripe checkout is not configured yet.
- [ ] Don't mention Clerk Development mode.

## 0:00-0:25: Introduce yourself and the problem

**On screen:** the Cadelora Runs page, then open a run detail if you have one.

**Say:**

> Hi, I'm Musa, and this is Cadelora. If you run background jobs and AI agents, you usually end up wiring together a queue, a worker runner, a sandbox provider, notifications, and an MCP server. Cadelora puts those pieces in one place: durable runs with retries and dead-lettering, built-in AI tasks, persistent Linux sandboxes, MCP tools, and an assistant that can operate the workspace for you.

## 0:25-1:05: Design and how I used Nexus

**On screen:** show the console sidebar and the Runs list.

**Say:**

> I wanted the console to feel quiet and readable, so I used a neutral dark and paper theme, clear status labels, and layouts that work on phones.
>
> I used Nexus as my coding partner for the whole build. I wrote the requirements and acceptance checks, and Nexus inspected the repo, made changes, ran the tests and console build, committed, deployed, and checked the live site. It helped with the MCP OAuth and tool-permission fixes, the built-in Fireworks tasks, the assistant with files and voice, live updates, and the custom domain.

## 1:05-1:50: Run a real Fireworks-powered task

**On screen:**

1. Click **Runs** → **Run a task**.
2. Select `ai.generate` as the task.
3. Paste the plain-text prompt. No JSON needed.
4. Click **Run task**.
5. Open the new run and let the attempts and logs update.

**Prompt to paste:**

```text
Write a one-sentence release note for Cadelora, a durable job queue and AI agent platform with built-in sandboxes, MCP tools and an assistant.
```

**Say:**

> Here's a real task using the Fireworks Inference API. I select `ai.generate` and type a plain prompt. The run goes into the queue, the worker picks it up, and the run detail page updates the attempts and logs without me refreshing. The result includes the generated text, model, token usage, and finish reason.

## 1:50-2:45: Assistant with a real file and output preview

**On screen:**

1. Click **Assistant**.
2. Attach `launch-metrics.csv`.
3. Send the prompt below.
4. Wait for the response and show the generated output preview and download.
5. Briefly show the **History** panel on the right and the saved conversation.

**Prompt to paste:**

```text
Summarize this CSV in three short bullets, then create a Markdown report called launch-report.md with a short launch summary and the three bullets.
```

**Say:**

> The assistant works across the workspace. I attach a real CSV, and it reads the file and creates a Markdown report I can download from the conversation. I can preview the report inline and switch between multiple output files with the tabs. The conversation is saved in the History panel on the right. I can also send follow-up messages while it works, and voice input works in supported browsers.

## 2:45-3:30: Live sandbox preview and history

**On screen:**

1. Click **Sandboxes**.
2. Open the pre-created running sandbox.
3. Click **Start demo server**. It waits for port 8000 and exposes it.
4. On the **Ports** tab, click **Open** on the preview URL.
5. Show the browser tab loading the page from the sandbox.
6. Go back to **Sandbox history** and click **Details** on a deleted sandbox.

**Say:**

> Sandboxes are real persistent Linux machines running through Archil. I start a web server inside the sandbox, Cadelora exposes port 8000, and this preview URL is a public HTTPS endpoint served straight from the sandbox. When I delete a sandbox, its record stays in Sandbox history with the duration, metered cost, timestamps, provider details, and who deleted it.

## 3:30-3:55: Favorite Fireworks Nexus feature and close

**On screen:** back on Cadelora Runs or Assistant.

**Say:**

> My favorite feature about Fireworks Nexus is how it turns a product brief into tested, deployed code. For example, I described a durable AI task, and it wired the task definition, worker handler, API and MCP support, tests, console UI, and live verification in one pass.
>
> Cadelora is live at mirlify.cv, the code is public on GitHub, and agents can use the same API and MCP tools at `/mcp`. Thanks for watching.

## Fallback plan if something is slow or fails

- **Run stays queued:** open an existing succeeded run and talk through its logs and result while the new one finishes.
- **Assistant takes too long:** open **History** and show the saved conversation with the report preview tabs.
- **Sandbox preview fails:** show **Sandbox history → Details** and explain that live preview uses Archil port exposure. Keep recording.
- **Any page errors:** say "I'll show the saved record instead," then use the History or detail view. Keep moving. You have 5 minutes max.

## Sample file: `launch-metrics.csv`

Save this as `launch-metrics.csv` on the Desktop before recording:

```csv
week,signups,activated_runs,failed_runs,worker_minutes
Week 1,120,84,4,310
Week 2,185,141,6,520
Week 3,264,208,5,760
Week 4,341,289,7,1040
```
