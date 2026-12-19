import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@clerk/react'
import { apiFetch, type Action } from '../../lib/api'
import { PageHeader, StatusChip } from '../../components/Shell'
import { CopyButton, EmptyState, Icon, relativeTime, shortId } from '../../components/ui'
import { useRole } from '../../lib/role'

type Tab = 'all' | 'pending' | 'resolved'

export function ActionsPage() {
  const { getToken } = useAuth()
  const { isOperator } = useRole()
  const [actions, setActions] = useState<Action[]>([])
  const [loading, setLoading] = useState(true)
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState('')
  const [reasons, setReasons] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState<string>('')
  const [message, setMessage] = useState('')
  const [rowErrors, setRowErrors] = useState<Record<string, string>>({})
  const [tab, setTab] = useState<Tab>('all')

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
      setLoaded(true)
    }
  }

  useEffect(() => { void load() }, [])

  async function resolve(action: Action, resolution: 'applied' | 'absent') {
    const reason = (reasons[action.id] || '').trim()
    if (reason.length < 4) {
      setRowErrors((current) => ({ ...current, [action.id]: 'Add a short reason before resolving this action.' }))
      return
    }
    setRowErrors((current) => ({ ...current, [action.id]: '' }))
    setBusy(action.id)
    setError('')
    setMessage('')
    try {
      const token = await getToken()
      await apiFetch(`/api/v1/actions/${action.id}/resolve`, token, {
        method: 'POST', body: JSON.stringify({ resolution, reason }),
      })
      setMessage(resolution === 'applied' ? 'Action marked as applied.' : 'Action marked as absent. The run will replay once all pending actions are resolved.')
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not resolve action.')
    } finally {
      setBusy('')
    }
  }

  const pending = actions.filter((a) => a.status === 'pending').length
  const applied = actions.filter((a) => a.status === 'applied').length
  const absent = actions.filter((a) => a.status === 'absent').length
  const visible = useMemo(() => actions.filter((a) => tab === 'all' || (tab === 'pending' ? a.status === 'pending' : a.status !== 'pending')), [actions, tab])

  return (
    <>
      <PageHeader title="Actions" subtitle="External actions that need a person to confirm what happened.">
        <button type="button" className="icon-btn" aria-label="Refresh actions" onClick={() => void load()}><Icon name="refresh" size={15} /></button>
      </PageHeader>
      {message && <div className="callout success">{message}</div>}
      {error && <div className="callout error" role="alert">{error}</div>}
      {actions.length > 0 && (
      <div className="stat-grid">
        <div className="stat"><div className="label">Needs a check</div><div className="value">{pending}</div><div className="muted">waiting for a decision</div></div>
        <div className="stat"><div className="label">Applied</div><div className="value">{applied}</div><div className="muted">completed without replay</div></div>
        <div className="stat"><div className="label">Absent</div><div className="value">{absent}</div><div className="muted">safe to replay</div></div>
        <div className="stat"><div className="label">Total</div><div className="value">{actions.length}</div><div className="muted">in this workspace</div></div>
      </div>
      )}
      <div className="tabs">
        <button className={`tab ${tab === 'all' ? 'active' : ''}`} onClick={() => setTab('all')}>All<span className="tab-count">{actions.length}</span></button>
        <button className={`tab ${tab === 'pending' ? 'active' : ''}`} onClick={() => setTab('pending')}>Pending<span className="tab-count">{pending}</span></button>
        <button className={`tab ${tab === 'resolved' ? 'active' : ''}`} onClick={() => setTab('resolved')}>Resolved<span className="tab-count">{applied + absent}</span></button>
      </div>
      <div className="card">
        {loading && !loaded ? <div className="empty">Loading actions…</div>
          : visible.length === 0 ? (error ? null : (
            actions.length === 0 ? (
              <EmptyState
                hero
                icon="actions"
                title="Nothing needs a decision"
                description="When a run pauses for a person, it appears here so you can confirm what happened before it retries."
                hints={[
                  { title: 'It happened', subtitle: 'Finish the run without retrying' },
                  { title: "It didn't happen", subtitle: 'Queue the run for another try' },
                  { title: 'Always audited', subtitle: 'Reason and actor recorded' },
                ]}
              />
            ) : (
              <EmptyState icon="actions" title="No actions match this filter" description="Try a different tab." />
            )
          ))
          : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Action</th><th>Run</th><th>Summary</th><th>Status</th><th>Decision</th></tr></thead>
                <tbody>
                  {visible.map((a) => (
                    <tr key={a.id}>
                      <td><span className="cell-main"><span className="mono">{shortId(a.id)}</span><CopyButton value={a.id} label="Copy action ID" /></span></td>
                      <td><Link className="mono" to={`/runs/${a.jobId}`}>{shortId(a.jobId)}</Link></td>
                      <td><span className="cell-strong">{a.summary || a.kind}</span><div className="cell-sub">{a.createdAt ? relativeTime(a.createdAt) : ''}</div></td>
                      <td><StatusChip status={a.status} /></td>
                      <td>
                        {a.status === 'pending' ? (isOperator ? (
                          <div className="decision">
                            <input className="input" aria-label="Resolution reason" placeholder="Reason (required)" value={reasons[a.id] || ''} onChange={(e) => setReasons({ ...reasons, [a.id]: e.target.value })} />
                            <button type="button" className="btn sm" disabled={busy === a.id} onClick={() => void resolve(a, 'applied')}>It happened</button>
                            <button type="button" className="btn sm" disabled={busy === a.id} onClick={() => void resolve(a, 'absent')}>It didn't happen, replay</button>
                            {rowErrors[a.id] && <div className="field-error">{rowErrors[a.id]}</div>}
                          </div>
                        ) : <span className="muted">Needs an operator</span>) : <span className="muted">{a.resolvedBy ? `by ${a.resolvedBy}` : 'resolved'}{a.resolvedAt ? ` · ${relativeTime(a.resolvedAt)}` : ''}</span>}
                      </td>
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
