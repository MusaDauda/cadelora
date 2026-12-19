import { useEffect, useState } from 'react'
import { useAuth } from '@clerk/react'
import { apiFetch, type QueueSummary } from '../../lib/api'
import { PageHeader, StatusChip } from '../../components/Shell'
import { EmptyState, Icon, relativeTime } from '../../components/ui'
import { useRole } from '../../lib/role'

export function QueuesPage() {
  const { getToken } = useAuth()
  const { isOperator } = useRole()
  const [queues, setQueues] = useState<QueueSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')

  async function load() {
    setLoading(true)
    setError('')
    try {
      const token = await getToken()
      const data = await apiFetch<{ queues: QueueSummary[] }>('/api/v1/queues', token)
      setQueues(data.queues ?? [])
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load queues.')
    } finally {
      setLoading(false)
      setLoaded(true)
    }
  }

  useEffect(() => { void load() }, [])

  async function toggle(queue: QueueSummary) {
    setBusy(queue.id)
    setError('')
    try {
      const token = await getToken()
      const action = queue.paused ? 'resume' : 'pause'
      await apiFetch(`/api/v1/queues/${queue.id}/${action}`, token, { method: 'POST' })
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not update queue.')
    } finally {
      setBusy('')
    }
  }

  const active = queues.filter((q) => !q.paused).length
  const waiting = queues.reduce((n, q) => n + q.ready + q.retryWait, 0)
  const running = queues.reduce((n, q) => n + q.running, 0)

  return (
    <>
      <PageHeader title="Queues" subtitle="Waiting, running and failed work by queue.">
        <button type="button" className="icon-btn" aria-label="Refresh queues" onClick={() => void load()}><Icon name="refresh" size={15} /></button>
      </PageHeader>
      {error && <div className="callout error" role="alert">{error}</div>}
      <div className="stat-grid">
        <div className="stat"><div className="label">Queues</div><div className="value">{queues.length}</div><div className="muted">{active} active · {queues.length - active} paused</div></div>
        <div className="stat"><div className="label">Runs waiting</div><div className="value">{waiting}</div><div className="muted">across all queues</div></div>
        <div className="stat"><div className="label">Running now</div><div className="value">{running}</div><div className="muted">across all queues</div></div>
        <div className="stat"><div className="label">Needs a check</div><div className="value">{queues.reduce((n, q) => n + q.pendingActions, 0)}</div><div className="muted">pending actions</div></div>
      </div>
      {loading && !loaded ? <div className="card"><EmptyState icon="queues" title="Loading queues…" /></div>
        : queues.length === 0 ? (error ? null : <div className="card"><EmptyState icon="queues" title="No queues yet" description="Queues are created with each workspace." /></div>)
        : (
          <div className="queue-grid">
            {queues.map((q) => (
              <section className="queue-card" key={q.id}>
                <div className="queue-head">
                  <div>
                    <div className="queue-name">{q.name}</div>
                    <div className="muted mono">{q.id}</div>
                  </div>
                  <StatusChip status={q.paused ? 'paused' : 'active'} />
                </div>
                <div className="queue-stats">
                  <div><div className="queue-value">{q.ready + q.retryWait}</div><div className="muted small">Waiting</div></div>
                  <div><div className="queue-value">{q.running}</div><div className="muted small">Running</div></div>
                  <div><div className="queue-value">{q.succeeded}</div><div className="muted small">Succeeded</div></div>
                  <div><div className="queue-value">{q.failed + q.deadLettered}</div><div className="muted small">Failed</div></div>
                </div>
                <div className="queue-foot">
                  <span className="muted small">{q.pendingActions > 0 ? `${q.pendingActions} waiting for a check` : q.paused ? 'Paused' : 'No pending actions'}</span>
                  {isOperator && <button className="btn" disabled={busy === q.id} aria-busy={busy === q.id} onClick={() => void toggle(q)}>{busy === q.id ? 'Saving…' : q.paused ? 'Resume' : 'Pause'}</button>}
                </div>
              </section>
            ))}
          </div>
        )}
    </>
  )
}
