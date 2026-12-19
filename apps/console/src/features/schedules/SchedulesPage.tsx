import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@clerk/react'
import { apiFetch, type QueueSummary, type Schedule, type TaskDefinition } from '../../lib/api'
import { PageHeader, StatusChip } from '../../components/Shell'
import { EmptyState, Icon, Menu, Modal, formatDateTime, relativeTime, useConfirm, useToast } from '../../components/ui'
import { useRole } from '../../lib/role'

const cronPresets = [
  { label: 'Every minute', cron: '* * * * *' },
  { label: 'Every hour', cron: '0 * * * *' },
  { label: 'Daily 9am', cron: '0 9 * * *' },
  { label: 'Weekdays 9am', cron: '0 9 * * 1-5' },
]

type FormState = { queueId: string; name: string; task: string; cron: string; timezone: string; payload: string }

export function SchedulesPage() {
  const { getToken } = useAuth()
  const { canOperate } = useRole()
  const confirm = useConfirm()
  const toast = useToast()
  const navigate = useNavigate()
  const [schedules, setSchedules] = useState<Schedule[]>([])
  const [queues, setQueues] = useState<QueueSummary[]>([])
  const [tasks, setTasks] = useState<TaskDefinition[]>([])
  const [loading, setLoading] = useState(true)
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Schedule | null>(null)
  const [form, setForm] = useState<FormState>({ queueId: '', name: '', task: 'echo', cron: '0 9 * * *', timezone: 'UTC', payload: '{}' })
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [previewRuns, setPreviewRuns] = useState<string[]>([])
  const [previewError, setPreviewError] = useState('')

  async function load() {
    setLoading(true)
    setError('')
    try {
      const token = await getToken()
      const [schedData, queueData, taskData] = await Promise.all([
        apiFetch<{ schedules: Schedule[] }>('/api/v1/schedules', token),
        apiFetch<{ queues: QueueSummary[] }>('/api/v1/queues', token),
        apiFetch<{ tasks: TaskDefinition[] }>('/api/v1/tasks', token),
      ])
      setSchedules(schedData.schedules ?? [])
      setQueues(queueData.queues ?? [])
      setTasks(taskData.tasks ?? [])
      setLoaded(true)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't load schedules.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void load() }, [])

  useEffect(() => {
    if (!open) return
    const timer = window.setTimeout(async () => {
      setPreviewError('')
      try {
        const token = await getToken()
        const data = await apiFetch<{ nextRuns: string[] }>('/api/v1/schedules/preview', token, {
          method: 'POST', body: JSON.stringify({ cron: form.cron, timezone: form.timezone || 'UTC', count: 5 }),
        })
        setPreviewRuns(data.nextRuns ?? [])
      } catch (e) {
        setPreviewRuns([])
        setPreviewError(e instanceof Error ? e.message : 'Check the cron expression and timezone.')
      }
    }, 350)
    return () => window.clearTimeout(timer)
  }, [open, form.cron, form.timezone, getToken])

  function startCreate() {
    setEditing(null)
    setForm({ queueId: queues[0]?.id ?? '', name: '', task: 'echo', cron: '0 9 * * *', timezone: 'UTC', payload: '{}' })
    setFormError('')
    setPreviewRuns([])
    setOpen(true)
  }

  function startEdit(s: Schedule) {
    setEditing(s)
    setForm({
      queueId: s.queueId, name: s.name, task: s.task, cron: s.cron, timezone: s.timezone,
      payload: JSON.stringify(s.payload ?? {}, null, 2),
    })
    setFormError('')
    setPreviewRuns([])
    setOpen(true)
  }

  async function save(e: FormEvent) {
    e.preventDefault()
    setFormError('')
    let parsed: unknown
    try {
      parsed = JSON.parse(form.payload || '{}')
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('not an object')
    } catch {
      setFormError('Payload must be a JSON object, for example {"report":"daily"}.')
      return
    }
    setSaving(true)
    try {
      const token = await getToken()
      const body = { name: form.name.trim(), task: form.task, cron: form.cron.trim(), timezone: form.timezone.trim() || 'UTC', payload: parsed }
      if (editing) {
        await apiFetch(`/api/v1/schedules/${editing.id}`, token, { method: 'PUT', body: JSON.stringify(body) })
        toast('Schedule updated')
      } else {
        await apiFetch('/api/v1/schedules', token, { method: 'POST', body: JSON.stringify({ ...body, queueId: form.queueId }) })
        toast('Schedule created')
      }
      setOpen(false)
      await load()
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Couldn't save schedule.")
    } finally {
      setSaving(false)
    }
  }

  async function toggle(s: Schedule) {
    setBusy(s.id)
    try {
      const token = await getToken()
      await apiFetch(`/api/v1/schedules/${s.id}/${s.enabled ? 'pause' : 'resume'}`, token, { method: 'POST' })
      toast(s.enabled ? 'Schedule paused' : 'Schedule resumed')
      await load()
    } catch (e) {
      toast(e instanceof Error ? e.message : "Couldn't update schedule.", 'error')
    } finally {
      setBusy('')
    }
  }

  async function runNow(s: Schedule) {
    setBusy(s.id + 'run')
    try {
      const token = await getToken()
      const data = await apiFetch<{ job: { id: string } }>(`/api/v1/schedules/${s.id}/run`, token, { method: 'POST' })
      toast('Run started')
      navigate(`/runs/${data.job.id}`)
    } catch (e) {
      toast(e instanceof Error ? e.message : "Couldn't start a run.", 'error')
    } finally {
      setBusy('')
    }
  }

  async function remove(s: Schedule) {
    const ok = await confirm({
      title: `Delete ${s.name}?`,
      description: "The schedule stops firing. Runs it already started stay in the queue.",
      confirmLabel: 'Delete schedule',
      tone: 'danger',
    })
    if (!ok) return
    setBusy(s.id + 'delete')
    try {
      const token = await getToken()
      await apiFetch(`/api/v1/schedules/${s.id}`, token, { method: 'DELETE' })
      toast('Schedule deleted')
      await load()
    } catch (e) {
      toast(e instanceof Error ? e.message : "Couldn't delete schedule.", 'error')
    } finally {
      setBusy('')
    }
  }

  const active = schedules.filter((s) => s.enabled).length
  const paused = schedules.length - active
  const nextSchedule = schedules.filter((s) => s.enabled && s.nextRunAt).sort((a, b) => new Date(a.nextRunAt!).getTime() - new Date(b.nextRunAt!).getTime())[0]

  return (
    <>
      <PageHeader title="Schedules" subtitle="Recurring runs evaluated in the schedule's timezone.">
        <button type="button" className="icon-btn" aria-label="Refresh schedules" onClick={() => void load()}><Icon name="refresh" size={15} /></button>
        {canOperate && <button type="button" className="btn primary" onClick={startCreate}><Icon name="plus" size={14} /> New schedule</button>}
      </PageHeader>
      {error && <div className="callout error" role="alert">{error}</div>}
      {schedules.length > 0 && (
      <div className="stat-grid">
        <div className="stat"><span className="stat-icon"><Icon name="schedules" size={15} /></span><div className="label">Active</div><div className="value">{active}</div><div className="muted">firing on schedule</div></div>
        <div className="stat"><span className="stat-icon"><Icon name="pause" size={15} /></span><div className="label">Paused</div><div className="value">{paused}</div><div className="muted">not firing</div></div>
        <div className="stat"><span className="stat-icon"><Icon name="layers" size={15} /></span><div className="label">Total schedules</div><div className="value">{schedules.length}</div><div className="muted">in this workspace</div></div>
        <div className="stat"><span className="stat-icon"><Icon name="clock" size={15} /></span><div className="label">Next run</div><div className="value">{nextSchedule?.nextRunAt ? relativeTime(nextSchedule.nextRunAt) : '—'}</div><div className="muted">{nextSchedule?.name || 'nothing scheduled'}</div></div>
      </div>
      )}
      <div className="card">
        {loading && !loaded ? <div className="empty">Loading schedules…</div>
          : schedules.length === 0 ? (error ? null : (
            <EmptyState
              hero
              icon="schedules"
              title="Run tasks on a schedule"
              description="Pick a task, queue and cron expression in any timezone. Preview the next run times and test-run a schedule before it goes live."
              action={canOperate ? <button type="button" className="btn primary" onClick={startCreate}><Icon name="plus" size={14} /> New schedule</button> : undefined}
              hints={[
                { title: 'Any timezone', subtitle: 'DST-aware cron' },
                { title: 'Next runs preview', subtitle: 'See five upcoming times' },
                { title: 'Run now', subtitle: 'Test before it fires' },
              ]}
            />
          ))
          : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Name</th><th>Task</th><th>Queue</th><th>Schedule</th><th>Next run</th><th>Status</th><th aria-label="Actions" /></tr></thead>
                <tbody>
                  {schedules.map((s) => (
                    <tr key={s.id}>
                      <td><span className="cell-strong">{s.name}</span></td>
                      <td><span className="mono">{s.task}</span></td>
                      <td>{queues.find((q) => q.id === s.queueId)?.name || s.queueId.slice(0, 8)}</td>
                      <td><span className="mono">{s.cron}</span> <span className="muted small">{s.timezone}</span></td>
                      <td title={s.nextRunAt ? formatDateTime(s.nextRunAt) : undefined}>{s.enabled && s.nextRunAt ? relativeTime(s.nextRunAt) : '—'}</td>
                      <td><StatusChip status={s.enabled ? 'active' : 'paused'} /></td>
                      <td>
                        <div className="cell-actions">
                          {canOperate && <button type="button" className="btn sm" disabled={busy === s.id + 'run'} onClick={() => void runNow(s)}>{busy === s.id + 'run' ? 'Starting…' : 'Run now'}</button>}
                          {canOperate && (
                            <Menu items={[
                              { label: 'Edit schedule', icon: 'settings', onClick: () => startEdit(s) },
                              { label: s.enabled ? 'Pause' : 'Resume', icon: s.enabled ? 'pause' : 'play', onClick: () => void toggle(s), disabled: busy === s.id },
                              { label: 'Delete schedule', icon: 'trash', danger: true, onClick: () => void remove(s), disabled: busy === s.id + 'delete' },
                            ]} />
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? 'Edit schedule' : 'New schedule'}
        description="Choose a task, queue and cron. The preview shows the next five run times."
        width={560}
        footer={(
          <>
            <button type="button" className="btn" onClick={() => setOpen(false)}>Cancel</button>
            <button type="submit" form="schedule-form" className="btn primary" disabled={saving || !form.name.trim() || !form.task || (!editing && !form.queueId)}>{saving ? 'Saving…' : editing ? 'Save changes' : 'Create schedule'}</button>
          </>
        )}
      >
        <form id="schedule-form" style={{ display: 'flex', flexDirection: 'column', gap: 12 }} onSubmit={(e) => void save(e)}>
          {formError && <div className="callout error" role="alert">{formError}</div>}
          <div className="form-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <label className="field"><span>Name</span>
              <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nightly invoice sync" required autoFocus />
            </label>
            <label className="field"><span>Queue</span>
              <select className="input" value={form.queueId} onChange={(e) => setForm({ ...form, queueId: e.target.value })} disabled={Boolean(editing)} required>
                {queues.map((q) => <option key={q.id} value={q.id}>{q.name}</option>)}
              </select>
            </label>
          </div>
          <label className="field"><span>Task</span>
            <select className="input" value={form.task} onChange={(e) => setForm({ ...form, task: e.target.value })}>
              {tasks.filter((t) => t.enabled).map((t) => <option key={t.name} value={t.name}>{t.name}{t.builtin ? '' : ' (HTTP)'}</option>)}
            </select>
            {tasks.find((t) => t.name === form.task)?.description && <span className="muted small" style={{ fontWeight: 400 }}>{tasks.find((t) => t.name === form.task)?.description}</span>}
          </label>
          <div>
            <div className="chip-row" style={{ marginBottom: 8 }}>
              {cronPresets.map((p) => <button type="button" key={p.cron} className="btn sm" onClick={() => setForm({ ...form, cron: p.cron })}>{p.label}</button>)}
            </div>
            <div className="form-grid" style={{ gridTemplateColumns: '1fr 160px' }}>
              <label className="field"><span>Cron</span>
                <input className="input mono" value={form.cron} onChange={(e) => setForm({ ...form, cron: e.target.value })} placeholder="0 9 * * *" required />
              </label>
              <label className="field"><span>Timezone</span>
                <input className="input mono" value={form.timezone} onChange={(e) => setForm({ ...form, timezone: e.target.value })} placeholder="UTC" required />
              </label>
            </div>
          </div>
          <div className="callout" style={{ marginBottom: 0 }}>
            {previewError ? <span className="muted">{previewError}</span> : previewRuns.length > 0 ? (
              <div>
                <div className="muted small" style={{ marginBottom: 4 }}>Next runs</div>
                <div className="sandbox-meta">{previewRuns.map((r) => <span className="sandbox-pill" key={r}>{formatDateTime(r)}</span>)}</div>
              </div>
            ) : <span className="muted">Enter a cron expression to preview the next runs.</span>}
          </div>
          <label className="field"><span>Payload (JSON object)</span>
            <textarea className="input mono" rows={3} value={form.payload} onChange={(e) => setForm({ ...form, payload: e.target.value })} spellCheck={false} />
          </label>
        </form>
      </Modal>
    </>
  )
}
