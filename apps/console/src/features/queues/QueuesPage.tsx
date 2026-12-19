import { useEffect, useState, type FormEvent } from 'react'
import { useAuth } from '@clerk/react'
import { apiFetch, type QueueSummary } from '../../lib/api'
import { PageHeader, StatusChip } from '../../components/Shell'
import { CopyButton, EmptyState, Icon, Modal, relativeTime, useConfirm, useToast } from '../../components/ui'
import { useRole } from '../../lib/role'

export function QueuesPage() {
  const { getToken } = useAuth()
  const { isOperator } = useRole()
  const confirm = useConfirm()
  const toast = useToast()
  const [queues, setQueues] = useState<QueueSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')
  const [createOpen, setCreateOpen] = useState(false)
  const [newName, setNewName] = useState('')
  const [creating, setCreating] = useState(false)
  const [createError, setCreateError] = useState('')
  const [editing, setEditing] = useState<QueueSummary | null>(null)
  const [editName, setEditName] = useState('')
  const [editMaxAttempts, setEditMaxAttempts] = useState('5')
  const [editError, setEditError] = useState('')
  const [savingEdit, setSavingEdit] = useState(false)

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

  async function createQueue(e: FormEvent) {
    e.preventDefault()
    setCreating(true)
    setCreateError('')
    try {
      const token = await getToken()
      await apiFetch('/api/v1/queues', token, { method: 'POST', body: JSON.stringify({ name: newName.trim() }) })
      toast('Queue created')
      setNewName('')
      setCreateOpen(false)
      await load()
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : "Couldn't create queue.")
    } finally {
      setCreating(false)
    }
  }

  function openEdit(q: QueueSummary) {
    setEditError('')
    setEditing(q)
    setEditName(q.name)
    setEditMaxAttempts(String(q.maxAttempts))
  }

  function closeEdit() {
    setEditing(null)
    setEditError('')
    setSavingEdit(false)
  }

  async function saveEdit(e: FormEvent) {
    e.preventDefault()
    if (!editing) return
    const attempts = Number(editMaxAttempts)
    if (!Number.isInteger(attempts) || attempts < 1 || attempts > 50) {
      setEditError('Max attempts must be a whole number between 1 and 50.')
      return
    }
    setEditError('')
    setSavingEdit(true)
    try {
      const token = await getToken()
      await apiFetch(`/api/v1/queues/${editing.id}`, token, {
        method: 'PUT',
        body: JSON.stringify({ name: editName.trim(), maxAttempts: attempts }),
      })
      toast('Queue updated')
      setEditing(null)
      await load()
    } catch (err) {
      setEditError(err instanceof Error ? err.message : "Couldn't update queue.")
    } finally {
      setSavingEdit(false)
    }
  }

  async function deleteQueue(q: QueueSummary) {
    const ok = await confirm({
      title: `Delete ${q.name}?`,
      description: 'Only empty queues can be deleted. Runs, schedules and batches must be removed first.',
      confirmLabel: 'Delete queue',
      tone: 'danger',
    })
    if (!ok) return
    setBusy(q.id + 'delete')
    try {
      const token = await getToken()
      await apiFetch(`/api/v1/queues/${q.id}`, token, { method: 'DELETE' })
      toast('Queue deleted')
      await load()
    } catch (e) {
      toast(e instanceof Error ? e.message : "Couldn't delete queue.", 'error')
    } finally {
      setBusy('')
    }
  }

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

  const active = queues.filter((q) => !q.paused).length
  const waiting = queues.reduce((n, q) => n + q.ready + q.retryWait, 0)
  const running = queues.reduce((n, q) => n + q.running, 0)

  return (
    <>
      <PageHeader title="Queues" subtitle="Waiting, running and failed work by queue.">
        <button type="button" className="icon-btn" aria-label="Refresh queues" onClick={() => void load()}><Icon name="refresh" size={15} /></button>
        {isOperator && <button type="button" className="btn primary" onClick={() => { setCreateError(''); setCreateOpen(true) }}><Icon name="plus" size={14} /> New queue</button>}
      </PageHeader>
      {error && <div className="callout error" role="alert">{error}</div>}
      {queues.length > 0 && (
      <div className="stat-grid">
        <div className="stat"><div className="label">Queues</div><div className="value">{queues.length}</div><div className="muted">{active} active · {queues.length - active} paused</div></div>
        <div className="stat"><div className="label">Runs waiting</div><div className="value">{waiting}</div><div className="muted">across all queues</div></div>
        <div className="stat"><div className="label">Running now</div><div className="value">{running}</div><div className="muted">across all queues</div></div>
        <div className="stat"><div className="label">Needs a check</div><div className="value">{queues.reduce((n, q) => n + q.pendingActions, 0)}</div><div className="muted">pending actions</div></div>
      </div>
      )}
      {loading && !loaded ? <div className="card"><EmptyState icon="queues" title="Loading queues…" /></div>
        : queues.length === 0 ? (error ? null : <div className="card"><EmptyState hero icon="queues" title="Group work into queues" description="Queues let you pause intake, watch waiting and running work, and tune capacity independently." action={isOperator ? <button type="button" className="btn primary" onClick={() => setCreateOpen(true)}><Icon name="plus" size={14} /> New queue</button> : undefined} hints={[{ title: 'Pause intake', subtitle: 'In-flight runs finish' }, { title: 'Live counts', subtitle: 'Waiting, running, failed' }, { title: 'Independent', subtitle: 'One queue per workflow' }]} /></div>)
        : (
          <div className="queue-grid">
            {queues.map((q) => (
              <section className="queue-card" key={q.id}>
                <div className="queue-head">
                  <div>
                    <div className="queue-name">{q.name}</div>
                    <div className="muted mono mono-id">{q.id}<CopyButton value={q.id} label="Copy queue ID" /></div>
                  </div>
                  <StatusChip status={q.paused ? 'paused' : 'active'} />
                </div>
                <div className="queue-stats">
                  <div><div className="queue-value">{q.ready + q.retryWait}</div><div className="muted small">Waiting</div></div>
                  <div><div className="queue-value">{q.running}</div><div className="muted small">Running</div></div>
                  <div><div className="queue-value">{q.succeeded}</div><div className="muted small">Succeeded</div></div>
                  <div><div className="queue-value">{q.failed + q.deadLettered}</div><div className="muted small">Failed</div></div>
                </div>
                <div className="queue-foot">
                  <span className="muted small">Max {q.maxAttempts} attempts · {q.pendingActions > 0 ? `${q.pendingActions} waiting for a check` : q.paused ? 'Paused' : 'No pending actions'}</span>
                  {isOperator && (
                    <div className="cell-actions">
                      <button type="button" className="btn sm" aria-label={`Edit queue ${q.name}`} onClick={() => openEdit(q)}>Edit</button>
                      <button type="button" className="btn sm danger" disabled={busy === q.id + 'delete'} onClick={() => void deleteQueue(q)}>{busy === q.id + 'delete' ? 'Deleting…' : 'Delete'}</button>
                      <button type="button" className="btn sm" disabled={busy === q.id} onClick={() => void toggle(q)}>{busy === q.id ? 'Saving…' : q.paused ? 'Resume' : 'Pause'}</button>
                    </div>
                  )}
                </div>
              </section>
            ))}
          </div>
        )}
      <Modal
        open={editing !== null}
        onClose={closeEdit}
        title="Edit queue"
        description="Rename the queue and choose how many attempts new runs get."
        width={420}
        footer={(
          <>
            <button type="button" className="btn" onClick={closeEdit}>Cancel</button>
            <button type="submit" form="queue-edit-form" className="btn primary" disabled={savingEdit || !editName.trim()}>{savingEdit ? 'Saving…' : 'Save changes'}</button>
          </>
        )}
      >
        {editing && (
          <form id="queue-edit-form" style={{ display: 'flex', flexDirection: 'column', gap: 12 }} onSubmit={(e) => void saveEdit(e)}>
            {editError && <div className="callout error" role="alert">{editError}</div>}
            <label className="field"><span>Name</span>
              <input className="input" value={editName} onChange={(e) => setEditName(e.target.value)} required autoFocus />
            </label>
            <label className="field"><span>Max attempts per run</span>
              <input className="input" type="number" min={1} max={50} step={1} value={editMaxAttempts} onChange={(e) => setEditMaxAttempts(e.target.value)} required />
            </label>
            <p className="muted small" style={{ margin: 0 }}>New runs admitted to this queue use this limit. Existing runs keep their current limit.</p>
          </form>
        )}
      </Modal>
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="New queue"
        description="Queues group work and let you pause or tune capacity independently."
        width={420}
        footer={(
          <>
            <button type="button" className="btn" onClick={() => setCreateOpen(false)}>Cancel</button>
            <button type="submit" form="queue-form" className="btn primary" disabled={creating || !newName.trim()}>{creating ? 'Creating…' : 'Create queue'}</button>
          </>
        )}
      >
        <form id="queue-form" style={{ display: 'flex', flexDirection: 'column', gap: 12 }} onSubmit={(e) => void createQueue(e)}>
          {createError && <div className="callout error" role="alert">{createError}</div>}
          <label className="field"><span>Name</span>
            <input className="input" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="payments" required autoFocus />
          </label>
        </form>
      </Modal>
    </>
  )
}
