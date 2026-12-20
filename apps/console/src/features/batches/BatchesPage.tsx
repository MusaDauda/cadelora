import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useAuth } from '@clerk/react'
import { Link } from 'react-router-dom'
import { apiFetch, type Batch, type Job, type QueueSummary, type TaskDefinition } from '../../lib/api'
import { PageHeader, StatusChip } from '../../components/Shell'
import { EmptyState, ErrorCallout, Icon, Modal, TableSkeleton, useConfirm, useToast } from '../../components/ui'
import { useRole } from '../../lib/role'
import { useLiveRefresh } from '../../lib/live'

export function BatchesPage() {
  const { getToken } = useAuth()
  const { canOperate } = useRole()
  const confirm = useConfirm()
  const toast = useToast()
  const [batches, setBatches] = useState<Batch[]>([])
  const [queues, setQueues] = useState<QueueSummary[]>([])
  const [tasks, setTasks] = useState<TaskDefinition[]>([])
  const [loading, setLoading] = useState(true)
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')
  const [creating, setCreating] = useState(false)
  const [queueId, setQueueId] = useState('')
  const [name, setName] = useState('')
  const [task, setTask] = useState('echo')
  const [payloads, setPayloads] = useState('[{"item":1},{"item":2}]')
  const [createOpen, setCreateOpen] = useState(false)
  const [detail, setDetail] = useState<Batch | null>(null)
  const [detailJobs, setDetailJobs] = useState<Job[]>([])
  const [detailLoading, setDetailLoading] = useState(false)
  const [detailError, setDetailError] = useState('')
  const detailReq = useRef(0)
  const detailIdRef = useRef<string | null>(null)

  async function load() {
    setLoading(true)
    setError('')
    try {
      const token = await getToken()
      const [batchData, queueData, taskData] = await Promise.all([
        apiFetch<{ batches: Batch[] }>('/api/v1/batches', token),
        apiFetch<{ queues: QueueSummary[] }>('/api/v1/queues', token),
        apiFetch<{ tasks: TaskDefinition[] }>('/api/v1/tasks', token),
      ])
      setBatches(batchData.batches ?? [])
      setQueues(queueData.queues ?? [])
      setTasks(taskData.tasks ?? [])
      setQueueId((current) => current || queueData.queues?.[0]?.id || '')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load batches.')
    } finally {
      setLoading(false)
      setLoaded(true)
    }
  }

  useLiveRefresh(load, 2000)

  useEffect(() => { void load() }, [])

  function closeDetail() {
    detailReq.current++
    detailIdRef.current = null
    setDetail(null)
    setDetailJobs([])
    setDetailError('')
    setDetailLoading(false)
  }

  async function openBatch(batch: Batch) {
    const req = ++detailReq.current
    detailIdRef.current = batch.id
    setDetail(batch)
    setDetailJobs([])
    setDetailError('')
    setDetailLoading(true)
    try {
      const token = await getToken()
      const data = await apiFetch<{ batch: Batch; jobs: Job[] }>(`/api/v1/batches/${batch.id}`, token)
      if (req !== detailReq.current) return
      setDetail(data.batch)
      setDetailJobs(data.jobs ?? [])
    } catch (e) {
      if (req !== detailReq.current) return
      setDetailError(e instanceof Error ? e.message : 'Could not load batch runs.')
    } finally {
      if (req === detailReq.current) setDetailLoading(false)
    }
  }

  async function refreshDetail() {
    if (!detail) return
    const req = ++detailReq.current
    setDetailLoading(true)
    setDetailError('')
    try {
      const token = await getToken()
      const data = await apiFetch<{ batch: Batch; jobs: Job[] }>(`/api/v1/batches/${detail.id}`, token)
      if (req !== detailReq.current) return
      setDetail(data.batch)
      setDetailJobs(data.jobs ?? [])
      await load()
    } catch (e) {
      if (req !== detailReq.current) return
      setDetailError(e instanceof Error ? e.message : 'Could not load batch runs.')
    } finally {
      if (req === detailReq.current) setDetailLoading(false)
    }
  }

  async function create(event: FormEvent) {
    event.preventDefault()
    setError('')
    let parsed: unknown
    try {
      parsed = JSON.parse(payloads)
    } catch {
      if (task === 'ai.generate') {
        parsed = payloads.split('\n').map((line) => line.trim()).filter(Boolean).map((prompt) => ({ prompt }))
      } else {
        setError('Payloads must be a valid JSON array.')
        return
      }
    }
    if (Array.isArray(parsed) && task === 'ai.generate') {
      parsed = parsed.map((item) => typeof item === 'string' ? { prompt: item } : item)
    }
    if (!Array.isArray(parsed) || parsed.length === 0) {
      setError(task === 'ai.generate' ? 'Enter one prompt per line, or a non-empty JSON array.' : 'Payloads must be a non-empty JSON array.')
      return
    }
    setCreating(true)
    try {
      const token = await getToken()
      await apiFetch('/api/v1/batches', token, {
        method: 'POST',
        body: JSON.stringify({ queueId, name, task, payloads: parsed }),
      })
      setName('')
      setCreateOpen(false)
      toast('Batch created')
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not create batch.')
    } finally {
      setCreating(false)
    }
  }

  async function cancel(batch: Batch) {
    const ok = await confirm({
      title: `Cancel ${batch.name}?`,
      description: "Runs that haven't finished will be cancelled. This can't be undone.",
      confirmLabel: 'Cancel batch',
      tone: 'danger',
    })
    if (!ok) return
    setBusy(batch.id)
    setError('')
    const detailOpen = detailIdRef.current === batch.id
    try {
      const token = await getToken()
      await apiFetch(`/api/v1/batches/${batch.id}/cancel`, token, { method: 'POST' })
      toast('Batch cancelled')
      await load()
      if (detailIdRef.current === batch.id) await refreshDetail()
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Could not cancel batch.'
      if (detailOpen && detailIdRef.current === batch.id) setDetailError(msg)
      else setError(msg)
    } finally {
      setBusy((cur) => cur === batch.id ? '' : cur)
    }
  }

  const running = batches.filter((b) => b.status === 'running').length
  const completed = batches.filter((b) => b.status === 'completed').length
  const failed = batches.filter((b) => b.status === 'completed_with_failures').length

  return (
    <>
      <PageHeader title="Batches">
        <button type="button" className="icon-btn" aria-label="Refresh batches" onClick={() => void load()}><Icon name="refresh" size={15} /></button>
        {canOperate && <button type="button" className="btn primary" onClick={() => { setError(''); setCreateOpen(true) }}><Icon name="plus" size={14} /> New batch</button>}
      </PageHeader>
      {error && <ErrorCallout message={error} onRetry={() => void load()} />}
      {batches.length > 0 && (
      <div className="stat-grid">
        <div className="stat"><div className="label">Running</div><div className="value">{running}</div><div className="muted">batches in progress</div></div>
        <div className="stat"><div className="label">Completed</div><div className="value">{completed}</div><div className="muted">all members succeeded</div></div>
        <div className="stat"><div className="label">With failures</div><div className="value">{failed}</div><div className="muted">finished with failed runs</div></div>
        <div className="stat"><div className="label">Total batches</div><div className="value">{batches.length}</div><div className="muted">in this workspace</div></div>
      </div>
      )}
      <div className="card">
        {loading && !loaded ? <TableSkeleton rows={6} cols={5} />
          : batches.length === 0 ? (error ? null : (
            <EmptyState
              hero
              icon="batches"
              title="Run one task across many payloads"
              description="Run a task for each item in a list. You can cancel items that haven’t started."
            />
          ))
          : (
            <div className="table-wrap">
            <table>
              <thead><tr><th>Name</th><th>Task</th><th>Status</th><th>Total</th><th>Ready</th><th>Running</th><th>Succeeded</th><th>Failed</th><th>Cancelled</th><th></th></tr></thead>
              <tbody>
                {batches.map((b) => (
                  <tr key={b.id}>
                    <td data-label="Name"><button type="button" className="link-btn" onClick={() => void openBatch(b)}>{b.name}</button></td>
                    <td data-label="Task">{b.task}</td>
                    <td data-label="Status"><StatusChip status={b.status} /></td>
                    <td data-label="Total">{b.total}</td>
                    <td data-label="Ready">{b.ready}</td>
                    <td data-label="Running">{b.running}</td>
                    <td data-label="Succeeded">{b.succeeded}</td>
                    <td data-label="Failed">{b.failed + b.deadLettered}</td>
                    <td data-label="Cancelled">{b.cancelled}</td>
                    <td><div className="cell-actions">{canOperate && b.status === 'running' && <button type="button" className="btn sm danger" disabled={busy === b.id} onClick={() => void cancel(b)}>{busy === b.id ? 'Cancelling…' : 'Cancel batch'}</button>}</div></td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          )}
      </div>
      <Modal
        open={detail !== null}
        onClose={closeDetail}
        title={detail ? detail.name : 'Batch'}
        description={detail ? `${detail.task} · ${detail.total} runs · created ${new Date(detail.createdAt).toLocaleString()}` : ''}
        width={860}
        footer={(
          <>
            <button type="button" className="btn" onClick={() => void refreshDetail()} disabled={detailLoading}>{detailLoading ? 'Refreshing…' : 'Refresh'}</button>
            {canOperate && detail?.status === 'running' && (
              <button type="button" className="btn danger" disabled={busy === detail.id} onClick={() => detail && void cancel(detail)}>{busy === detail.id ? 'Cancelling…' : 'Cancel batch'}</button>
            )}
            <button type="button" className="btn primary" onClick={closeDetail}>Done</button>
          </>
        )}
      >
        {detail && (
          <>
            {detailError && <div className="callout error" role="alert">{detailError}</div>}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <StatusChip status={detail.status} />
              <span className="muted">{detail.succeeded} succeeded · {detail.failed + detail.deadLettered} failed · {detail.cancelled} cancelled · {detail.ready + detail.running} pending</span>
            </div>
            <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={detail.total} aria-valuenow={detail.succeeded + detail.failed + detail.deadLettered + detail.cancelled} aria-label="Batch completion">
              <div className="bar" style={{ width: `${detail.total ? Math.round(((detail.succeeded + detail.failed + detail.deadLettered + detail.cancelled) / detail.total) * 100) : 0}%` }} />
            </div>
            <div className="table-wrap" style={{ marginTop: 14, maxHeight: 420, overflowY: 'auto' }}>
              <table>
                <thead><tr><th>Run</th><th>Status</th><th>Attempts</th><th>Payload</th><th>Created</th></tr></thead>
                <tbody>
                  {detailLoading && detailJobs.length === 0 ? <tr><td colSpan={5} className="muted">Loading runs…</td></tr>
                    : detailJobs.length === 0 ? <tr><td colSpan={5} className="muted">No runs in this batch.</td></tr>
                    : detailJobs.map((j) => (
                      <tr key={j.id}>
                        <td data-label="Run"><Link className="mono" to={`/runs/${j.id}`} onClick={closeDetail}>{j.id.slice(0, 8)}</Link></td>
                        <td data-label="Status"><StatusChip status={j.status} /></td>
                        <td data-label="Attempts">{j.attemptCount} / {j.maxAttempts}</td>
                        <td data-label="Payload"><code className="mono" style={{ fontSize: 11 }}>{JSON.stringify(j.payload ?? {}).slice(0, 80)}</code></td>
                        <td data-label="Created" className="muted">{new Date(j.createdAt).toLocaleString()}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </Modal>
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="New batch"
        description="Run one task across many payloads. Each item becomes its own run."
        width={520}
        footer={(
          <>
            <button type="button" className="btn" onClick={() => setCreateOpen(false)}>Cancel</button>
            <button type="submit" form="batch-form" className="btn primary" disabled={creating || !queueId}>{creating ? 'Creating…' : 'Create batch'}</button>
          </>
        )}
      >
        <form id="batch-form" style={{ display: 'flex', flexDirection: 'column', gap: 12 }} onSubmit={(e) => void create(e)}>
          <div className="form-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <label className="field"><span>Queue</span>
              <select className="input" value={queueId} onChange={(e) => setQueueId(e.target.value)} required>
                {queues.map((q) => <option key={q.id} value={q.id}>{q.name}</option>)}
              </select>
            </label>
            <label className="field"><span>Task</span>
              <select className="input" value={task} onChange={(e) => setTask(e.target.value)}>
                {tasks.filter((t) => t.enabled).map((t) => <option key={t.name} value={t.name}>{t.name}{t.builtin ? '' : ' (HTTP)'}</option>)}
              </select>
            </label>
          </div>
          <label className="field"><span>Name</span><input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Import November invoices" required autoFocus /></label>
          <label className="field"><span>{task === 'ai.generate' ? 'Prompts (one per line) or JSON array' : 'Payloads (JSON array of objects, one run per item)'}</span>
            <textarea className="input mono" rows={5} value={payloads} onChange={(e) => setPayloads(e.target.value)} placeholder={task === 'ai.generate' ? 'Write a launch tweet\nSummarize this support ticket' : undefined} required />
          </label>
        </form>
      </Modal>
    </>
  )
}
