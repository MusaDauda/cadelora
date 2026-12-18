import { useEffect, useState } from 'react'
import { useAuth } from '@clerk/clerk-react'
import { apiFetch, type WorkerSummary } from '../../lib/api'
import { PageHeader } from '../../components/Shell'

export function WorkersPage() {
  const { getToken } = useAuth()
  const [workers, setWorkers] = useState<WorkerSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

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
    }
  }

  useEffect(() => { void load() }, [])

  return (
    <>
      <PageHeader title="Workers" subtitle="Worker leases and attempt history across your queues.">
        <button className="btn" onClick={() => void load()}>Refresh</button>
      </PageHeader>
      {error && <div className="callout error">{error}</div>}
      <div className="card">
        {loading ? <div className="empty">Loading workers…</div>
          : error ? null
          : workers.length === 0 ? <div className="empty">No workers have claimed work yet.</div>
          : (
            <table>
              <thead><tr><th>Worker</th><th>Status</th><th>Active leases</th><th>Running</th><th>Attempts</th><th>Succeeded</th><th>Failed</th><th>Last seen</th></tr></thead>
              <tbody>
                {workers.map((w) => (
                  <tr key={w.id}>
                    <td className="mono">{w.id}</td>
                    <td>{w.status === 'active' ? <span className="chip running">active</span> : <span className="chip ready">idle</span>}</td>
                    <td>{w.activeLeases}</td>
                    <td>{w.running}</td>
                    <td>{w.totalAttempts}</td>
                    <td>{w.succeeded}</td>
                    <td>{w.failed}</td>
                    <td>{w.lastSeenAt ? new Date(w.lastSeenAt).toLocaleString() : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
      </div>
    </>
  )
}
