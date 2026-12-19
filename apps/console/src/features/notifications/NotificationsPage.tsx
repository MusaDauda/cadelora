import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useAuth } from '@clerk/react'
import { apiFetch, type NotificationDelivery, type NotificationEndpoint } from '../../lib/api'
import { PageHeader, StatusChip } from '../../components/Shell'
import { CopyButton, EmptyState, Icon, Modal, formatDateTime, relativeTime, useConfirm, useToast } from '../../components/ui'
import { BrandIcon } from '../../components/BrandIcon'
import { useRole } from '../../lib/role'

const eventOptions = [
  { id: 'run.succeeded', label: 'Run succeeded' },
  { id: 'run.dead_lettered', label: 'Run failed permanently' },
  { id: 'action.pending', label: 'Action needs a check' },
]

export function NotificationsPage() {
  const { getToken } = useAuth()
  const { isAdmin } = useRole()
  const confirm = useConfirm()
  const toast = useToast()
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
  const [createOpen, setCreateOpen] = useState(false)
  const [editing, setEditing] = useState<NotificationEndpoint | null>(null)
  const [editName, setEditName] = useState('')
  const [editTarget, setEditTarget] = useState('')
  const [editEvents, setEditEvents] = useState<string[]>([])
  const [editEnabled, setEditEnabled] = useState(true)
  const [savingEdit, setSavingEdit] = useState(false)
  const [editError, setEditError] = useState('')
  const editReq = useRef(0)
  const [testingId, setTestingId] = useState('')
  const [retryingId, setRetryingId] = useState('')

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
      setCreateOpen(false)
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not create endpoint.')
    } finally {
      setCreating(false)
    }
  }

  async function remove(ep: NotificationEndpoint) {
    const ok = await confirm({
      title: `Delete ${ep.name}?`,
      description: 'Future notifications stop for this endpoint. Delivery history stays in the log.',
      confirmLabel: 'Delete endpoint',
      tone: 'danger',
    })
    if (!ok) return
    setBusy(ep.id)
    setError('')
    try {
      const token = await getToken()
      await apiFetch(`/api/v1/notifications/endpoints/${ep.id}`, token, { method: 'DELETE' })
      toast('Endpoint deleted')
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't delete endpoint.")
    } finally {
      setBusy('')
    }
  }

  function closeEdit() {
    editReq.current++
    setEditing(null)
    setEditError('')
    setSavingEdit(false)
  }

  function openEdit(ep: NotificationEndpoint) {
    setError('')
    setEditError('')
    setSavingEdit(false)
    editReq.current++
    setEditing(ep)
    setEditName(ep.name)
    setEditTarget(ep.target)
    setEditEvents(ep.events)
    setEditEnabled(ep.enabled)
  }

  async function saveEdit(event: FormEvent) {
    event.preventDefault()
    if (!editing) return
    setEditError('')
    setSavingEdit(true)
    const req = ++editReq.current
    try {
      const token = await getToken()
      await apiFetch(`/api/v1/notifications/endpoints/${editing.id}`, token, {
        method: 'PUT',
        body: JSON.stringify({ name: editName, target: editTarget, events: editEvents, enabled: editEnabled }),
      })
      if (req !== editReq.current) return
      toast('Endpoint updated')
      setEditing(null)
      await load()
    } catch (e) {
      if (req !== editReq.current) return
      setEditError(e instanceof Error ? e.message : "Couldn't update endpoint.")
    } finally {
      if (req === editReq.current) setSavingEdit(false)
    }
  }

  async function sendTest(ep: NotificationEndpoint) {
    setTestingId(ep.id)
    setError('')
    try {
      const token = await getToken()
      await apiFetch(`/api/v1/notifications/endpoints/${ep.id}/test`, token, { method: 'POST' })
      toast('Test notification queued')
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't queue test notification.")
    } finally {
      setTestingId('')
    }
  }

  async function retryDelivery(d: NotificationDelivery) {
    const ok = await confirm({
      title: `Retry delivery to ${d.endpointName}?`,
      description: 'Cadelora will try sending it again up to 5 times.',
      confirmLabel: 'Retry delivery',
    })
    if (!ok) return
    setRetryingId(d.id)
    setError('')
    try {
      const token = await getToken()
      await apiFetch(`/api/v1/notifications/deliveries/${d.id}/retry`, token, { method: 'POST' })
      toast('Delivery queued for retry')
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't retry delivery.")
    } finally {
      setRetryingId('')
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
        <button type="button" className="icon-btn" aria-label="Refresh notifications" onClick={() => void load()}><Icon name="refresh" size={15} /></button>
        {isAdmin && <button type="button" className="btn primary" onClick={() => { setError(''); setCreateOpen(true) }}><Icon name="plus" size={14} /> New endpoint</button>}
      </PageHeader>
      {error && <div className="callout error" role="alert">{error}</div>}
      {!isAdmin && <div className="card"><EmptyState icon="lock" title="Only workspace owners and admins can view notification settings" /></div>}
      {secret && (
        <div className="callout success">
          <b>Copy your webhook signing secret now.</b> It is shown only once.
          <div className="key-reveal">
            <code className="code">{secret}</code>
            <CopyButton value={secret} label="Copy signing secret" className="btn sm" />
          </div>
        </div>
      )}
      {isAdmin && <>
      <div className="card">
        {loading && !loaded ? <div className="empty">Loading notifications…</div>
          : endpoints.length === 0 ? (error ? null : (
            <EmptyState
              hero
              icon="notifications"
              title="Get notified when runs finish"
              description="Send a webhook or email when a run succeeds, gives up after all attempts, or needs a person to check an action."
              action={isAdmin ? <button type="button" className="btn primary" onClick={() => setCreateOpen(true)}><Icon name="plus" size={14} /> New endpoint</button> : undefined}
              hints={[
                { title: 'Webhooks', subtitle: 'Signed with HMAC-SHA256' },
                { title: 'Email', subtitle: 'Sent through Resend' },
                { title: 'Retries', subtitle: 'Backoff and delivery log' },
              ]}
            />
          ))
          : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Name</th><th>Type</th><th>Target</th><th>Events</th><th aria-label="Actions" /></tr></thead>
                <tbody>
                  {endpoints.map((ep) => (
                    <tr key={ep.id}>
                      <td><span className="cell-strong">{ep.name}</span>{!ep.enabled && <span className="muted" style={{ marginLeft: 6 }}>· disabled</span>}</td>
                      <td><span className="chip neutral brand-pill"><BrandIcon name={ep.kind === 'email' ? 'email' : 'webhook'} size={12} /> {ep.kind}</span></td>
                      <td className="mono">{ep.target}</td>
                      <td>{ep.events.map((e) => e.replaceAll('.', ' ')).join(', ')}</td>
                      <td><div className="cell-actions">
                        {isAdmin && <button type="button" className="btn sm" disabled={testingId === ep.id} onClick={() => void sendTest(ep)}>{testingId === ep.id ? 'Sending…' : 'Send test'}</button>}
                        {isAdmin && <button type="button" className="btn sm" onClick={() => openEdit(ep)}>Edit</button>}
                        {isAdmin && <button type="button" className="btn sm danger" disabled={busy === ep.id} onClick={() => void remove(ep)}>{busy === ep.id ? 'Deleting…' : 'Delete'}</button>}
                      </div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </div>
      {endpoints.length > 0 && <div className="card">
        <div className="card pad" style={{ border: 0, borderRadius: 0, paddingBottom: 8 }}>
          <h2 style={{ marginBottom: 2 }}>Delivery log</h2>
          <p className="muted">Recent notification attempts and their outcome.</p>
        </div>
        {loading && !loaded ? <div className="empty">Loading deliveries…</div> : deliveries.length === 0 ? <EmptyState icon="notifications" title="No deliveries yet" description="Alerts appear here after a matching run event fires." /> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Event</th><th>Endpoint</th><th>Status</th><th>Attempts</th><th>Last error</th><th>Created</th><th aria-label="Actions" /></tr></thead>
              <tbody>
                {deliveries.map((d) => (
                  <tr key={d.id}>
                    <td>{d.eventType.replaceAll('.', ' ')}</td>
                    <td><span className="brand-pill"><BrandIcon name={d.endpointKind === 'email' ? 'email' : 'webhook'} size={13} /> {d.endpointName}</span></td>
                    <td><StatusChip status={d.status} /></td>
                    <td className="mono">{d.attempts}</td>
                    <td className="muted">{d.lastError || '—'}</td>
                    <td title={formatDateTime(d.createdAt)}>{relativeTime(d.createdAt)}</td>
                    <td><div className="cell-actions">
                      {isAdmin && (d.status === 'failed' || d.status === 'dead') && (
                        <button type="button" className="btn sm" aria-label={`Retry delivery to ${d.endpointName}`} disabled={retryingId === d.id} onClick={() => void retryDelivery(d)}>{retryingId === d.id ? 'Retrying…' : 'Retry'}</button>
                      )}
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>}
      </>}
      <Modal
        open={editing !== null}
        onClose={closeEdit}
        title="Edit endpoint"
        description={editing ? `Change where ${editing.kind === 'email' ? 'emails' : 'webhooks'} go and which events trigger them.` : ''}
        width={480}
        footer={(
          <>
            <button type="button" className="btn" onClick={closeEdit}>Cancel</button>
            <button type="submit" form="notif-edit-form" className="btn primary" disabled={savingEdit || editEvents.length === 0}>{savingEdit ? 'Saving…' : 'Save changes'}</button>
          </>
        )}
      >
        {editing && (
          <form id="notif-edit-form" style={{ display: 'flex', flexDirection: 'column', gap: 12 }} onSubmit={(e) => void saveEdit(e)}>
            {editError && <div className="callout error" role="alert">{editError}</div>}
            <label className="field"><span>Name</span><input className="input" value={editName} onChange={(e) => setEditName(e.target.value)} required autoFocus /></label>
            <label className="field"><span>{editing.kind === 'webhook' ? 'HTTPS URL' : 'Email address'}</span>
              <input className="input" value={editTarget} onChange={(e) => setEditTarget(e.target.value)} required />
            </label>
            <div className="field"><span>Events</span>
              <div className="check-row">
                {eventOptions.map((ev) => (
                  <label key={ev.id} className="check-item">
                    <input type="checkbox" checked={editEvents.includes(ev.id)} onChange={() => setEditEvents((cur) => cur.includes(ev.id) ? cur.filter((e) => e !== ev.id) : [...cur, ev.id])} />
                    {ev.label}
                  </label>
                ))}
              </div>
            </div>
            <label className="check-item"><input type="checkbox" checked={editEnabled} onChange={(e) => setEditEnabled(e.target.checked)} /> Enabled (send matching notifications)</label>
          </form>
        )}
      </Modal>
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="New notification endpoint"
        description="Choose where alerts go and which events trigger them."
        width={480}
        footer={(
          <>
            <button type="button" className="btn" onClick={() => setCreateOpen(false)}>Cancel</button>
            <button type="submit" form="notif-form" className="btn primary" disabled={creating || events.length === 0}>{creating ? 'Creating…' : 'Create endpoint'}</button>
          </>
        )}
      >
        <form id="notif-form" style={{ display: 'flex', flexDirection: 'column', gap: 12 }} onSubmit={(e) => void create(e)}>
          <div className="form-grid" style={{ gridTemplateColumns: '140px 1fr' }}>
            <label className="field"><span>Type</span>
              <select className="input" value={kind} onChange={(e) => setKind(e.target.value as 'webhook' | 'email')}>
                <option value="webhook">Webhook</option>
                <option value="email">Email</option>
              </select>
            </label>
            <label className="field"><span>Name</span><input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="On-call alerts" required autoFocus /></label>
          </div>
          <label className="field"><span>{kind === 'webhook' ? 'HTTPS URL' : 'Email address'}</span>
            <input className="input" value={target} onChange={(e) => setTarget(e.target.value)} placeholder={kind === 'webhook' ? 'https://example.com/hooks/cadelora' : 'ops@example.com'} required />
          </label>
          <div className="field"><span>Events</span>
            <div className="check-row">
              {eventOptions.map((ev) => (
                <label key={ev.id} className="check-item">
                  <input type="checkbox" checked={events.includes(ev.id)} onChange={() => toggleEvent(ev.id)} />
                  {ev.label}
                </label>
              ))}
            </div>
          </div>
        </form>
      </Modal>
    </>
  )
}
