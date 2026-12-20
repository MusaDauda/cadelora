import { useEffect, useState, type FormEvent } from 'react'
import { useAuth } from '@clerk/react'
import { apiFetch, type AuditEntry } from '../../lib/api'
import { PageHeader } from '../../components/Shell'
import { EmptyState, ErrorCallout, Icon, TableSkeleton, formatDateTime, relativeTime, shortId } from '../../components/ui'
import { BrandIcon, brandForAuditAction } from '../../components/BrandIcon'
import { useRole } from '../../lib/role'
import { useLiveRefresh } from '../../lib/live'

function actionLabel(action: string) {
  return action.replaceAll('_', ' ').replaceAll('.', ' · ')
}
function metadataSummary(metadata: unknown) {
  if (!metadata || typeof metadata !== 'object') return '—'
  const entries = Object.entries(metadata as Record<string, unknown>)
  if (entries.length === 0) return '—'
  return entries.map(([k, v]) => `${k.replaceAll('_', ' ')}: ${typeof v === 'string' ? v : JSON.stringify(v)}`).join(' · ')
}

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
      <PageHeader title="Audit log">
        <button type="button" className="icon-btn" aria-label="Refresh audit log" onClick={() => void load()}><Icon name="refresh" size={15} /></button>
      </PageHeader>
      {error && <ErrorCallout message={error} onRetry={() => void load()} />}
      {!isAdmin ? <div className="card"><EmptyState icon="lock" title="Only workspace owners and admins can view the audit log" /></div> : (
        <>
          <form className="filter-bar" onSubmit={submit}>
            <div className="search-wrap">
              <Icon name="search" size={14} />
              <input className="input" value={action} onChange={(e) => setAction(e.target.value)} placeholder="Filter by action, e.g. queue.paused" aria-label="Filter by action" />
            </div>
            <div className="search-wrap">
              <Icon name="search" size={14} />
              <input className="input" value={actor} onChange={(e) => setActor(e.target.value)} placeholder="Filter by actor ID" aria-label="Filter by actor" />
            </div>
            <button type="submit" className="btn">Filter</button>
          </form>
          <div className="card">
            {loading && !loaded ? <TableSkeleton rows={8} cols={5} />
              : entries.length === 0 ? (error ? null : <EmptyState icon="audit" title="No matching audit entries" description="Try clearing the action or actor filter." />)
              : (
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>When</th><th>Actor</th><th>Action</th><th>Target</th><th>Details</th></tr></thead>
                    <tbody>
                      {entries.map((e) => (
                        <tr key={e.id}>
                          <td data-label="When" title={formatDateTime(e.createdAt)}>{relativeTime(e.createdAt)}</td>
                          <td data-label="Actor"><div className="cell-strong">{e.actorId || 'system'}</div><div className="cell-sub">{e.actorType}</div></td>
                          <td data-label="Action"><span className="chip neutral brand-pill" title={e.action}>{brandForAuditAction(e.action) && <BrandIcon name={brandForAuditAction(e.action)!} size={12} />}{actionLabel(e.action)}</span></td>
                          <td data-label="Target" className="mono">{e.targetType ? `${e.targetType} ${shortId(e.targetId)}` : '—'}</td>
                          <td data-label="Details" className="muted small" style={{ maxWidth: 320, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={e.metadata ? JSON.stringify(e.metadata) : undefined}>{metadataSummary(e.metadata)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
          </div>
        </>
      )}
    </>
  )
}
