export class CadeloraError extends Error {
  constructor(message, { status = 0, code = '', body = null } = {}) {
    super(message)
    this.name = 'CadeloraError'
    this.status = status
    this.code = code
    this.body = body
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function errorMessage(body, status) {
  const err = body && typeof body === 'object' ? body.error : null
  if (typeof err === 'string' && err) return err
  if (err && typeof err === 'object' && err.message) return String(err.message)
  return `Cadelora request failed with HTTP ${status}`
}

export class CadeloraClient {
  constructor({ apiKey = process.env.CADELORA_API_KEY, baseUrl = process.env.CADELORA_URL || 'http://localhost:8090', fetchImpl = globalThis.fetch } = {}) {
    if (!apiKey) throw new Error('Cadelora API key is required. Pass apiKey or set CADELORA_API_KEY.')
    if (typeof fetchImpl !== 'function') throw new Error('fetch is not available in this Node runtime.')
    this.apiKey = apiKey
    this.baseUrl = String(baseUrl).replace(/\/+$/, '')
    this.fetchImpl = fetchImpl
  }

  async request(method, path, body) {
    const headers = { Authorization: `Bearer ${this.apiKey}` }
    if (body !== undefined) headers['Content-Type'] = 'application/json'
    const resp = await this.fetchImpl(this.baseUrl + path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    const text = await resp.text()
    let data = null
    if (text) {
      try { data = JSON.parse(text) } catch { data = text }
    }
    if (!resp.ok) {
      const err = data && typeof data === 'object' ? data.error : null
      const code = err && typeof err === 'object' && err.code ? err.code : ''
      throw new CadeloraError(errorMessage(data, resp.status), { status: resp.status, code, body: data })
    }
    return data
  }

  listQueues() {
    return this.request('GET', '/api/v1/queues')
  }

  listTasks() {
    return this.request('GET', '/api/v1/tasks')
  }

  listRuns({ status = '', query = '', limit = 50 } = {}) {
    const params = new URLSearchParams()
    if (status) params.set('status', status)
    if (query) params.set('q', query)
    if (limit) params.set('limit', String(limit))
    const qs = params.toString()
    return this.request('GET', `/api/v1/jobs${qs ? `?${qs}` : ''}`)
  }

  getRun(id) {
    return this.request('GET', `/api/v1/jobs/${encodeURIComponent(id)}`)
  }

  runTask({ queueId, task, payload = {}, idempotencyKey = '' }) {
    return this.request('POST', '/api/v1/jobs', {
      queueId,
      task,
      payload,
      idempotencyKey: idempotencyKey || undefined,
    })
  }

  async waitForRun(id, { timeoutMs = 60000, intervalMs = 1000 } = {}) {
    const deadline = Date.now() + timeoutMs
    const terminal = new Set(['succeeded', 'failed', 'dead_lettered', 'cancelled'])
    while (true) {
      const result = await this.getRun(id)
      if (terminal.has(result.job?.status)) return result
      if (Date.now() >= deadline) {
        throw new Error(`Timed out waiting for run ${id} after ${timeoutMs}ms (last status: ${result.job?.status || 'unknown'})`)
      }
      await sleep(intervalMs)
    }
  }

  cancelRun(id) {
    return this.request('POST', `/api/v1/runs/${encodeURIComponent(id)}/cancel`)
  }

  replayRun(id, reason) {
    return this.request('POST', `/api/v1/runs/${encodeURIComponent(id)}/replay`, { reason })
  }

  createSchedule({ queueId, name, task, cron, timezone = 'UTC', payload = {} }) {
    return this.request('POST', '/api/v1/schedules', { queueId, name, task, cron, timezone, payload })
  }

  listSchedules() {
    return this.request('GET', '/api/v1/schedules')
  }

  runScheduleNow(id) {
    return this.request('POST', `/api/v1/schedules/${encodeURIComponent(id)}/run`)
  }

  createBatch({ queueId, name, task, payloads }) {
    return this.request('POST', '/api/v1/batches', { queueId, name, task, payloads })
  }

  getBatch(id) {
    return this.request('GET', `/api/v1/batches/${encodeURIComponent(id)}`)
  }

  getUsage() {
    return this.request('GET', '/api/v1/usage')
  }

  listWorkers() {
    return this.request('GET', '/api/v1/workers')
  }

  listSandboxes() {
    return this.request('GET', '/api/v1/sandboxes')
  }

  createSandbox({ name, baseImage = 'node:24-bookworm', vcpuCount = 1, memSizeMiB = 1024 }) {
    return this.request('POST', '/api/v1/sandboxes', { name, baseImage, vcpuCount, memSizeMiB })
  }

  runInSandbox(id, command, timeoutSeconds = 30) {
    return this.request('POST', `/api/v1/sandboxes/${encodeURIComponent(id)}/exec`, { command, timeoutSeconds })
  }
}

export default CadeloraClient
