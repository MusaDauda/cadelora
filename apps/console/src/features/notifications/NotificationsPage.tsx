import { useEffect, useState, type FormEvent } from 'react'
import { useAuth } from '@clerk/react'
import { apiFetch, type NotificationDelivery, type NotificationEndpoint } from '../../lib/api'
import { PageHeader } from '../../components/Shell'
import { useRole } from '../../lib/role'

const eventOptions = [
  { id: 'run.succeeded', label: 'Run succeeded' },
  { id: 'run.dead_lettered', label: 'Run failed permanently' },
  { id: 'action.pending', label: 'Action needs a check' },
]

export function NotificationsPage() {
  const { getToken } = useAuth()
  const { isAdmin } = useRole()
  const [endpoints, setEndpoints] = useState<NotificationEndpoint[]>([])
  const [deliveries, setDeliveries] = useState<NotificationDelivery[]>([])
  const [loading, setLoading] = useState(true)
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')
  const [creating, setCreating] = useState(false)
  const [kind, setKind] = useState<'webhook' | 'email'>('webhook')
  const [name, setName] = useState('')
  const [target, setTarget] = useState('')
  const [events, setEvents] = useState<string[]>(['run.dead_lettered', 'action.pending'])
  const [secret, setSecret] = useState('')
  const [copied, setCopied] = useState(false)

  async function load() {
    if (!isAdmin) {
      setLoading(false)
      setLoaded(true)
      return
    }
    setLoading(true)
    setError('')
    try {
      const token = await getToken()
      const [epData, delData] = await Promise.all([
        apiFetch<{ endpoints: NotificationEndpoint[] }>('/api/v1/notifications/endpoints', token),
        apiFetch<{ deliveries: NotificationDelivery[] }>('/api/v1/notifications/deliveries', token),
      ])
      setEndpoints(epData.endpoints ?? [])
      setDeliveries(delData.deliveries ?? [])
      setLoaded(true)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load notifications.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void load() }, [isAdmin])

  function toggleEvent(id: string) {
    setEvents((current) => current.includes(id) ? current.filter((e) => e !== id) : [...current, id])
  }

  async function create(event: FormEvent) {
    event.preventDefault()
    setError('')
    setCreating(true)
    try {
      const token = await getToken()
      const data = await apiFetch<{ endpoint: NotificationEndpoint; secret?: string }>('/api/v1/notifications/endpoints', token, {
        method: 'POST', body: JSON.stringify({ kind, name, target, events }),
      })
      setSecret(data.secret || '')
      setCopied(false)
      setName('')
      setTarget('')
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not create endpoint.')
    } finally {
      setCreating(false)
    }
  }

  async function remove(ep: NotificationEndpoint) {
    setBusy(ep.id)
    setError('')
    try {
      const token = await getToken()
      await apiFetch(`/api/v1/notifications/endpoints/${ep.id}`, token, { method: 'DELETE' })
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not delete endpoint.')
    } finally {
      setBusy('')
    }
  }

  async function copySecret() {
    try {
      await navigator.clipboard.writeText(secret)
      setCopied(true)
    } catch {
      setError('Copy failed. Select the secret and copy it manually.')
    }
  }

  return (
    <>
      <PageHeader title="Notifications" subtitle="Send webhook or email alerts when runs finish or need a decision.">
        <button className="btn" onClick={() => void load()}>Refresh</button>
      </PageHeader>
      {error && <div className="callout error" role="alert">{error}</div>}
      {!isAdmin && <div className="card"><div className="empty">Only workspace owners and admins can view notification settings.</div></div>}
      {secret && (
        <div className="callout success">
          <b>Copy your webhook signing secret now.</b> It is shown only once.
          <div className="key-reveal">
            <code className="code">{secret}</code>
            <button className="btn" onClick={() => void copySecret()}>{copied ? 'Copied' : 'Copy'}</button>
          </div>
        </div>
      )}
      {isAdmin && (<>
        <form className="card pad form-card" onSubmit={(e) => void create(e)}>
          <h2>New endpoint</h2>
          <div className="form-grid">
            <label className="field"><span>Type</span>
              <select className="input" value={kind} onChange={(e) => setKind(e.target.value as 'webhook' | 'email')}>
                <option value="webhook">Webhook</option>
                <option value="email">Email</option>
              </select>
            </label>
            <label className="field"><span>Name</span><input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="On-call alerts" required /></label>
            <label className="field"><span>{kind === 'webhook' ? 'HTTPS URL' : 'Email address'}</span>
              <input className="input" value={target} onChange={(e) => setTarget(e.target.value)} placeholder={kind === 'webhook' ? 'https://example.com/hooks/cadelora' : 'ops@example.com'} required />
            </label>
            <div className="field field-wide"><span>Events</span>
              <div className="check-row">
                {eventOptions.map((ev) => (
                  <label key={ev.id} className="check-item">
                    <input type="checkbox" checked={events.includes(ev.id)} onChange={() => toggleEvent(ev.id)} />
                    {ev.label}
                  </label>
                ))}
              </div>
            </div>
          </div>
          <div className="form-actions"><button className="btn primary" disabled={creating || events.length === 0}>{creating ? 'Creating…' : 'Create endpoint'}</button></div>
        </form>
      </>)}
      {isAdmin && <>
      <div className="card">
        {loading && !loaded ? <div className="empty">Loading notifications…</div>
          : endpoints.length === 0 ? (error ? null : <div className="empty">No notification endpoints yet.</div>)
          : (
            <table>
              <thead><tr><th>Name</th><th>Type</th><th>Target</th><th>Events</th><th></th></tr></thead>
              <tbody>
                {endpoints.map((ep) => (
                  <tr key={ep.id}>
                    <td>{ep.name}</td>
                    <td><span className="chip ready">{ep.kind}</span></td>
                    <td className="mono">{ep.target}</td>
                    <td>{ep.events.map((e) => e.replaceAll('.', ' ')).join(', ')}</td>
                    <td>{isAdmin && <button className="btn" disabled={busy === ep.id} aria-busy={busy === ep.id} onClick={() => void remove(ep)}>{busy === ep.id ? 'Deleting…' : 'Delete'}</button>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
      </div>
      <div className="card">
        <table>
          <thead><tr><th>Event</th><th>Endpoint</th><th>Status</th><th>Attempts</th><th>Last error</th><th>Created</th></tr></thead>
          <tbody>
            {loading && !loaded ? <tr><td colSpan={6}><div className="empty">Loading deliveries…</div></td></tr> : deliveries.length === 0 ? <tr><td colSpan={6}><div className="empty">No deliveries yet.</div></td></tr> : deliveries.map((d) => (
              <tr key={d.id}>
                <td>{d.eventType.replaceAll('.', ' ')}</td>
                <td>{d.endpointName}</td>
                <td>{d.status === 'delivered' ? <span className="chip succeeded">delivered</span> : d.status === 'dead' ? <span className="chip failed">dead</span> : d.status === 'failed' ? <span className="chip retry">failed</span> : <span className="chip running">{d.status}</span>}</td>
                <td>{d.attempts}</td>
                <td className="muted">{d.lastError || '—'}</td>
                <td>{new Date(d.createdAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      </>}
    </>
  )
}
