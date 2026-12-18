import { useEffect, useState } from 'react'
import { useAuth } from '@clerk/clerk-react'
import { apiFetch, type QueueSummary } from '../../lib/api'
import { PageHeader } from '../../components/Shell'
import { useRole } from '../../lib/role'

export function QueuesPage() {
  const { getToken } = useAuth()
  const { isOperator } = useRole()
  const [queues, setQueues] = useState<QueueSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')
  const [loaded, setLoaded] = useState(false)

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

  return (
    <>
      <PageHeader title="Queues" subtitle="Pause a queue to stop new work from being claimed while runs finish.">
        <button className="btn" onClick={() => void load()}>Refresh</button>
      </PageHeader>
      {error && <div className="callout error" role="alert">{error}</div>}
      <div className="card">
        {loading && !loaded ? <div className="empty">Loading queues…</div>
          : queues.length === 0 ? (error ? null : <div className="empty">No queues yet.</div>)
          : (
            <table>
              <thead><tr><th>Queue</th><th>Status</th><th>Ready</th><th>Running</th><th>Succeeded</th><th>Failed</th><th>Dead lettered</th><th>Needs a check</th><th></th></tr></thead>
              <tbody>
                {queues.map((q) => (
                  <tr key={q.id}>
                    <td>{q.name}<div className="muted mono">{q.id}</div></td>
                    <td>{q.paused ? <span className="chip retry">paused</span> : <span className="chip succeeded">active</span>}</td>
                    <td>{q.ready + q.retryWait}</td>
                    <td>{q.running}</td>
                    <td>{q.succeeded}</td>
                    <td>{q.failed}</td>
                    <td>{q.deadLettered}</td>
                    <td>{q.pendingActions}</td>
                    <td>{isOperator && <button className="btn" disabled={busy === q.id} aria-busy={busy === q.id} onClick={() => void toggle(q)}>{busy === q.id ? 'Saving…' : q.paused ? 'Resume' : 'Pause'}</button>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
      </div>
    </>
  )
}
