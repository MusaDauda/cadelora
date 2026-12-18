import { useEffect, useState, type FormEvent } from 'react'
import { useAuth } from '@clerk/react'
import { apiFetch, type AuditEntry } from '../../lib/api'
import { PageHeader } from '../../components/Shell'
import { useRole } from '../../lib/role'

export function AuditPage() {
  const { getToken, orgId } = useAuth()
  const { isAdmin } = useRole()
  const [entries, setEntries] = useState<AuditEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState('')
  const [action, setAction] = useState('')
  const [actor, setActor] = useState('')

  async function load(actionFilter = action, actorFilter = actor) {
    if (!isAdmin) {
      setLoading(false)
      setLoaded(true)
      return
    }
    setLoading(true)
    setError('')
    try {
      const token = await getToken()
      const params = new URLSearchParams()
      if (actionFilter.trim()) params.set('action', actionFilter.trim())
      if (actorFilter.trim()) params.set('actor', actorFilter.trim())
      const data = await apiFetch<{ entries: AuditEntry[] }>(`/api/v1/audit?${params.toString()}`, token)
      setEntries(data.entries ?? [])
      setLoaded(true)
    } catch (e) {
      setEntries([])
      setError(e instanceof Error ? e.message : 'Could not load audit log.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    setAction('')
    setActor('')
    setEntries([])
    setLoaded(false)
    void load('', '')
  }, [isAdmin, orgId])

  function submit(event: FormEvent) {
    event.preventDefault()
    void load()
  }

  return (
    <>
      <PageHeader title="Audit log" subtitle="Who changed what, and when.">
        <button className="btn" onClick={() => void load()}>Refresh</button>
      </PageHeader>
      {error && <div className="callout error" role="alert">{error}</div>}
      {!isAdmin ? <div className="card"><div className="empty">Only workspace owners and admins can view the audit log.</div></div> : (
        <>
          <form className="card pad form-card" onSubmit={submit}>
            <div className="form-grid">
              <label className="field"><span>Action</span>
                <input className="input" value={action} onChange={(e) => setAction(e.target.value)} placeholder="queue.paused" />
              </label>
              <label className="field"><span>Actor ID</span>
                <input className="input" value={actor} onChange={(e) => setActor(e.target.value)} placeholder="user_..." />
              </label>
              <div className="form-actions"><button className="btn primary">Filter</button></div>
            </div>
          </form>
          <div className="card">
            {loading && !loaded ? <div className="empty">Loading audit log…</div>
              : entries.length === 0 ? (error ? null : <div className="empty">No matching audit entries.</div>)
              : (
                <table>
                  <thead><tr><th>When</th><th>Actor</th><th>Action</th><th>Target</th><th>Details</th></tr></thead>
                  <tbody>
                    {entries.map((e) => (
                      <tr key={e.id}>
                        <td>{new Date(e.createdAt).toLocaleString()}</td>
                        <td><div>{e.actorId || 'system'}</div><div className="muted small">{e.actorType}</div></td>
                        <td><span className="chip ready">{e.action}</span></td>
                        <td className="mono">{e.targetType ? `${e.targetType} ${e.targetId?.slice(0, 8) || ''}` : '—'}</td>
                        <td className="muted small">{e.metadata && Object.keys(e.metadata as object).length > 0 ? JSON.stringify(e.metadata) : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
          </div>
        </>
      )}
    </>
  )
}
