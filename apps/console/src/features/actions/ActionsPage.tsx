import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@clerk/clerk-react'
import { apiFetch, type Action } from '../../lib/api'
import { PageHeader, StatusChip } from '../../components/Shell'
import { useRole } from '../../lib/role'

export function ActionsPage() {
  const { getToken } = useAuth()
  const { isOperator } = useRole()
  const [actions, setActions] = useState<Action[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reasons, setReasons] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState<string>('')
  const [message, setMessage] = useState('')

  async function load() {
    setLoading(true)
    setError('')
    try {
      const token = await getToken()
      const data = await apiFetch<{ actions: Action[] }>('/api/v1/actions', token)
      setActions(data.actions ?? [])
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load actions.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void load() }, [])

  async function resolve(action: Action, resolution: 'applied' | 'absent') {
    const reason = (reasons[action.id] || '').trim()
    if (reason.length < 4) {
      setError('Add a short reason before resolving this action.')
      return
    }
    setBusy(action.id)
    setError('')
    setMessage('')
    try {
      const token = await getToken()
      await apiFetch(`/api/v1/actions/${action.id}/resolve`, token, {
        method: 'POST', body: JSON.stringify({ resolution, reason }),
      })
      setMessage(resolution === 'applied' ? 'Action marked as applied. The run was completed without re-running it.' : 'Action marked as absent. The run is ready to replay.')
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not resolve action.')
    } finally {
      setBusy('')
    }
  }

  return (
    <>
      <PageHeader title="Actions" subtitle="External actions that need a person to confirm what happened.">
        <button className="btn" onClick={() => void load()}>Refresh</button>
      </PageHeader>
      {message && <div className="callout success">{message}</div>}
      {error && <div className="callout error">{error}</div>}
      <div className="card">
        {loading ? <div className="empty">Loading actions…</div>
          : error ? null
          : actions.length === 0 ? <div className="empty">No actions need a check.</div>
          : (
            <table>
              <thead><tr><th>Action</th><th>Run</th><th>Summary</th><th>Status</th><th>Decision</th></tr></thead>
              <tbody>
                {actions.map((a) => (
                  <tr key={a.id}>
                    <td className="mono">{a.id.slice(0, 8)}</td>
                    <td className="mono"><Link to={`/runs/${a.jobId}`}>{a.jobId.slice(0, 8)}</Link></td>
                    <td>{a.summary || a.kind}</td>
                    <td><StatusChip status={a.status} /></td>
                    <td>
                      {a.status === 'pending' ? (isOperator ? (
                        <div className="decision">
                          <input className="input" placeholder="Reason (required)" value={reasons[a.id] || ''} onChange={(e) => setReasons({ ...reasons, [a.id]: e.target.value })} />
                          <button className="btn" disabled={busy === a.id} onClick={() => void resolve(a, 'applied')}>It happened</button>
                          <button className="btn" disabled={busy === a.id} onClick={() => void resolve(a, 'absent')}>It didn't happen — replay</button>
                        </div>
                      ) : <span className="muted">Needs an operator</span>) : <span className="muted">{a.resolvedBy ? `by ${a.resolvedBy}` : 'resolved'}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
      </div>
    </>
  )
}
