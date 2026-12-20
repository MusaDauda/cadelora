import { CadeloraClient } from '@cadelora/sdk'

const client = new CadeloraClient({
  apiKey: process.env.CADELORA_API_KEY,
  baseUrl: process.env.CADELORA_URL || 'http://localhost:8090',
})

const { queues } = await client.listQueues()
if (!queues.length) throw new Error('No queues found in this workspace.')
const queueId = process.env.CADELORA_QUEUE_ID || queues[0].id
const queue = queues.find((q) => q.id === queueId)
if (!queue) throw new Error(`Queue ${queueId} was not found.`)

const { tasks } = await client.listTasks()
console.log(`Workspace ready. Queue: ${queue.name} (${queue.id})`)
console.log(`Tasks: ${tasks.map((t) => t.name).join(', ')}`)

const task = process.env.CADELORA_TASK || 'http.request'
const payload = JSON.parse(process.env.CADELORA_PAYLOAD || '{"url":"https://example.com","method":"GET"}')
const job = await client.runTask({
  queueId,
  task,
  payload,
  idempotencyKey: `quickstart-${Date.now()}`,
})
console.log(`Started run ${job.id} (${job.task})`)

const result = await client.waitForRun(job.id, { timeoutMs: 60000, intervalMs: 1500 })
console.log(`Run ${result.job.status} after ${result.job.attemptCount} of ${result.job.maxAttempts} attempts`)
if (result.job.status !== 'succeeded') {
  console.error(JSON.stringify(result.attempts, null, 2))
  process.exitCode = 1
}
