# Cadelora quickstart

A real Node.js project that installs `@cadelora/sdk`, connects to Cadelora, runs a practical `http.request` task and waits for the result.

## 1. Create an API key

In Cadelora open **Settings → API keys → New API key**. Copy the `cdlr_live_...` value.

## 2. Run the demo

```bash
cd examples/quickstart
npm install
export CADELORA_URL=https://svc-cadelora-47anx43s.prod-aws-us-east-1-green.archil.app
export CADELORA_API_KEY=cdlr_live_...
npm start
```

The demo lists your queues and tasks, admits an `http.request` run to `https://example.com`, waits for a worker to finish it, and prints the result. Set `CADELORA_QUEUE_ID` to pick a queue, or override `CADELORA_TASK` / `CADELORA_PAYLOAD` to run another task.

For a local API use `CADELORA_URL=http://localhost:8090` and make sure `cadelora-worker` is running.


## Queue AI work

With the same API key and a worker running with `FIREWORKS_API_KEY` configured:

```bash
export CADELORA_PROMPT="Write a one-sentence release note for a durable job queue."
npm run ai
```

`ai-generate.js` admits an `ai.generate` run, waits for it to finish and prints the result log line (`text`, `model`, `usage`, `finishReason`).
