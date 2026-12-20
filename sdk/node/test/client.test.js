import test from 'node:test'
import assert from 'node:assert/strict'
import { CadeloraClient, CadeloraError } from '../index.js'

test('runTask sends bearer auth and JSON body', async () => {
  const calls = []
  const client = new CadeloraClient({
    apiKey: 'cdlr_live_test',
    baseUrl: 'https://cadelora.test/',
    fetchImpl: async (url, init) => {
      calls.push({ url, init })
      return new Response(JSON.stringify({ id: 'run_1', task: 'echo', status: 'ready' }), { status: 201 })
    },
  })
  const job = await client.runTask({ queueId: 'q1', task: 'echo', payload: { a: 1 }, idempotencyKey: 'k1' })
  assert.equal(job.id, 'run_1')
  assert.equal(calls[0].url, 'https://cadelora.test/api/v1/jobs')
  assert.equal(calls[0].init.headers.Authorization, 'Bearer cdlr_live_test')
  assert.equal(calls[0].init.headers['Content-Type'], 'application/json')
  assert.deepEqual(JSON.parse(calls[0].init.body), { queueId: 'q1', task: 'echo', payload: { a: 1 }, idempotencyKey: 'k1' })
})

test('waitForRun polls until terminal status', async () => {
  let polls = 0
  const client = new CadeloraClient({
    apiKey: 'cdlr_live_test',
    baseUrl: 'https://cadelora.test',
    fetchImpl: async () => {
      polls++
      const status = polls === 1 ? 'running' : 'succeeded'
      return new Response(JSON.stringify({ job: { id: 'run_1', status }, attempts: [] }), { status: 200 })
    },
  })
  const result = await client.waitForRun('run_1', { timeoutMs: 2000, intervalMs: 5 })
  assert.equal(result.job.status, 'succeeded')
  assert.equal(polls, 2)
})

test('API errors become CadeloraError with code and status', async () => {
  const client = new CadeloraClient({
    apiKey: 'cdlr_live_test',
    baseUrl: 'https://cadelora.test',
    fetchImpl: async () => new Response(JSON.stringify({ error: { code: 'RUN_BUDGET_LIMIT_REACHED', message: 'Monthly usage limit reached.' } }), { status: 402 }),
  })
  await assert.rejects(
    () => client.runTask({ queueId: 'q1', task: 'echo' }),
    (err) => err instanceof CadeloraError && err.status === 402 && err.code === 'RUN_BUDGET_LIMIT_REACHED' && /Monthly usage/.test(err.message),
  )
})

test('missing api key fails fast', () => {
  const prev = process.env.CADELORA_API_KEY
  delete process.env.CADELORA_API_KEY
  try {
    assert.throws(() => new CadeloraClient(), /API key is required/)
  } finally {
    if (prev !== undefined) process.env.CADELORA_API_KEY = prev
  }
})
