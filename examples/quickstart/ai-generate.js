import { CadeloraClient } from '@cadelora/sdk'

const client = new CadeloraClient({
  apiKey: process.env.CADELORA_API_KEY,
  baseUrl: process.env.CADELORA_URL || 'http://localhost:8090',
})

const { queues } = await client.listQueues()
if (!queues.length) throw new Error('No queues found in this workspace.')
const queueId = process.env.CADELORA_QUEUE_ID || queues[0].id

const job = await client.runTask({
  queueId,
  task: 'ai.generate',
  payload: {
    prompt: process.env.CADELORA_PROMPT || 'Write a one-sentence status update for a job that just completed successfully.',
    system: 'You are a concise operations assistant.',
    max_tokens: 120,
    temperature: 0.2,
  },
  idempotencyKey: `quickstart-ai-${Date.now()}`,
})
console.log(`Queued ai.generate run ${job.id}`)

const run = await client.waitForRun(job.id, { timeoutMs: 90000, intervalMs: 1500 })
console.log(`Run ${run.job.status} after ${run.job.attemptCount} of ${run.job.maxAttempts} attempts`)
if (run.job.status !== 'succeeded') {
  console.error(JSON.stringify(run.attempts, null, 2))
  process.exitCode = 1
} else {
  const line = [...(run.logs || [])].reverse().find((entry) => entry.line?.startsWith('result: '))
  if (!line) {
    console.error('Run succeeded but no result log line was found.')
    process.exitCode = 1
  } else {
    console.log(JSON.stringify(JSON.parse(line.line.slice('result: '.length)), null, 2))
  }
}
