import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@clerk/react'
import { apiFetch, type Action } from '../../lib/api'
import { PageHeader, StatusChip } from '../../components/Shell'
import { CopyButton, EmptyState, ErrorCallout, Icon, TableSkeleton, relativeTime, shortId } from '../../components/ui'
import { useRole } from '../../lib/role'
import { useLiveRefresh } from '../../lib/live'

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

  useLiveRefresh(load, 2000)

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
  const visible = useMemo(() => actions.filter((a) => tab === 'all' || (tab === 'pending' ? a.status === 'pending' : a.status !== 'pending')), [actions, tab])

  return (
    <>
      <PageHeader title="Actions" subtitle="Check what happened before a run retries.">
        <button type="button" className="icon-btn" aria-label="Refresh actions" onClick={() => void load()}><Icon name="refresh" size={15} /></button>
      </PageHeader>
      {message && <div className="callout success">{message}</div>}
      {error && <ErrorCallout message={error} onRetry={() => void load()} />}
      <div className="tabs" role="group" aria-label="Filter actions">
        {(['all', 'pending', 'resolved'] as const).map((id) => (
          <button type="button" key={id} className={`tab ${tab === id ? 'active' : ''}`} aria-pressed={tab === id} onClick={() => setTab(id)}>
            {{ all: 'All', pending: 'Pending', resolved: 'Resolved' }[id]}
            {loaded && <span className="tab-count">{{ all: actions.length, pending, resolved: actions.length - pending }[id]}</span>}
          </button>
        ))}
      </div>
      <div className="card">
        {loading && !loaded ? <TableSkeleton rows={6} cols={5} />
          : visible.length === 0 ? (error ? null : (
            actions.length === 0 ? (
              <EmptyState
                hero
                icon="actions"
                title="Nothing needs a decision"
                description="When a run pauses for a person, it appears here so you can confirm what happened before it retries."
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
                      <td data-label="Action"><span className="cell-main"><span className="mono">{shortId(a.id)}</span><CopyButton value={a.id} label="Copy action ID" /></span></td>
                      <td data-label="Run"><Link className="mono" to={`/runs/${a.jobId}`}>{shortId(a.jobId)}</Link></td>
                      <td data-label="Summary"><span className="cell-strong">{a.summary || a.kind}</span><div className="cell-sub">{a.createdAt ? relativeTime(a.createdAt) : ''}</div></td>
                      <td data-label="Status"><StatusChip status={a.status} /></td>
                      <td data-label="Decision">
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
