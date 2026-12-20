# @cadelora/sdk

Official Node.js client for Cadelora. No dependencies; Node 18+.

```bash
npm install ./sdk/node
```

```js
import { CadeloraClient } from '@cadelora/sdk'

const cadelora = new CadeloraClient({
  apiKey: process.env.CADELORA_API_KEY, // cdlr_live_...
  baseUrl: process.env.CADELORA_URL,    // e.g. https://svc-cadelora-47anx43s.prod-aws-us-east-1-green.archil.app
})

const { queues } = await cadelora.listQueues()
const job = await cadelora.runTask({
  queueId: queues[0].id,
  task: 'http.request',
  payload: { url: 'https://example.com', method: 'GET' },
})
const result = await cadelora.waitForRun(job.id)
console.log(result.job.status)
```

## Methods

- `listQueues()`, `listTasks()`, `listRuns()`, `getRun(id)`
- `runTask({ queueId, task, payload, idempotencyKey })`
- `waitForRun(id, { timeoutMs, intervalMs })`
- `cancelRun(id)`, `replayRun(id, reason)`
- `createSchedule(...)`, `listSchedules()`, `runScheduleNow(id)`
- `createBatch(...)`, `getBatch(id)`
- `getUsage()`, `listWorkers()`
- `listSandboxes()`, `createSandbox(...)`, `runInSandbox(id, command, timeoutSeconds)`

Errors throw `CadeloraError` with `status`, `code`, and `body`.
