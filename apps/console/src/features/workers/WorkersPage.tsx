import { useEffect, useState } from 'react'
import { useAuth } from '@clerk/react'
import { apiFetch, type WorkerSummary } from '../../lib/api'
import { PageHeader, StatusChip } from '../../components/Shell'
import { EmptyState, Icon, relativeTime, shortId } from '../../components/ui'

export function WorkersPage() {
  const { getToken } = useAuth()
  const [workers, setWorkers] = useState<WorkerSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [loaded, setLoaded] = useState(false)

  async function load() {
    setLoading(true)
    setError('')
    try {
      const token = await getToken()
      const data = await apiFetch<{ workers: WorkerSummary[] }>('/api/v1/workers', token)
      setWorkers(data.workers ?? [])
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load workers.')
    } finally {
      setLoading(false)
      setLoaded(true)
    }
  }

  useEffect(() => { void load() }, [])

  return (
    <>
      <PageHeader title="Workers" subtitle="Workers that claimed work and their attempt history.">
        <button type="button" className="icon-btn" aria-label="Refresh workers" onClick={() => void load()}><Icon name="refresh" size={15} /></button>
      </PageHeader>
      {error && <div className="callout error" role="alert">{error}</div>}
      {workers.length > 0 && (
      <div className="stat-grid">
        <div className="stat"><span className="stat-icon"><Icon name="workers" size={15} /></span><div className="label">Workers</div><div className="value">{workers.length}</div><div className="muted">{workers.filter((w) => w.status === 'active').length} active</div></div>
        <div className="stat"><span className="stat-icon"><Icon name="activity" size={15} /></span><div className="label">Active runs</div><div className="value">{workers.reduce((n, w) => n + w.activeLeases, 0)}</div><div className="muted">across all workers</div></div>
        <div className="stat"><span className="stat-icon"><Icon name="runs" size={15} /></span><div className="label">Running now</div><div className="value">{workers.reduce((n, w) => n + w.running, 0)}</div><div className="muted">attempts in flight</div></div>
        <div className="stat"><span className="stat-icon"><Icon name="check" size={15} /></span><div className="label">Attempts</div><div className="value">{workers.reduce((n, w) => n + w.totalAttempts, 0)}</div><div className="muted">{workers.reduce((n, w) => n + w.succeeded, 0)} succeeded</div></div>
      </div>
      )}
      <div className="card">
        {loading && !loaded ? <div className="empty">Loading workers…</div>
          : workers.length === 0 ? (error ? null : <EmptyState hero icon="workers" title="No workers yet" description="Workers claim runs from your queues and report heartbeats here. Start a worker with WORKER_API_TOKEN to see it appear after its first run." hints={[{ title: 'All queues', subtitle: 'One worker serves every queue' }, { title: 'Fenced leases', subtitle: 'Stale workers cannot finish work' }, { title: 'Attempt history', subtitle: 'Success and failure counts' }]} />)
          : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Worker</th><th>Status</th><th>Active runs</th><th>Running</th><th>Attempts</th><th>Succeeded</th><th>Failed</th><th>Last seen</th></tr></thead>
                <tbody>
                  {workers.map((w) => (
                    <tr key={w.id}>
                      <td className="mono" title={w.id}>{shortId(w.id, 16)}</td>
                      <td><StatusChip status={w.status === 'active' ? 'running' : 'ready'} /></td>
                      <td className="mono">{w.activeLeases}</td>
                      <td className="mono">{w.running}</td>
                      <td className="mono">{w.totalAttempts}</td>
                      <td className="mono">{w.succeeded}</td>
                      <td className="mono">{w.failed}</td>
                      <td title={w.lastSeenAt ? new Date(w.lastSeenAt).toLocaleString() : undefined}>{relativeTime(w.lastSeenAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </div>
    </>
  )
}
