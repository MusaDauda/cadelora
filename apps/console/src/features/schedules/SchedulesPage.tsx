import { useEffect, useState, type FormEvent } from 'react'
import { useAuth } from '@clerk/react'
import { apiFetch, type QueueSummary, type Schedule } from '../../lib/api'
import { PageHeader, StatusChip } from '../../components/Shell'
import { EmptyState, Icon, formatDateTime, relativeTime } from '../../components/ui'
import { useRole } from '../../lib/role'

export function SchedulesPage() {
  const { getToken } = useAuth()
  const { canOperate } = useRole()
  const [schedules, setSchedules] = useState<Schedule[]>([])
  const [queues, setQueues] = useState<QueueSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')
  const [creating, setCreating] = useState(false)
  const [queueId, setQueueId] = useState('')
  const [name, setName] = useState('')
  const [task, setTask] = useState('echo')
  const [cron, setCron] = useState('0 9 * * *')
  const [timezone, setTimezone] = useState('UTC')
  const [payload, setPayload] = useState('{}')

  async function load() {
    setLoading(true)
    setError('')
    try {
      const token = await getToken()
      const [schedData, queueData] = await Promise.all([
        apiFetch<{ schedules: Schedule[] }>('/api/v1/schedules', token),
        apiFetch<{ queues: QueueSummary[] }>('/api/v1/queues', token),
      ])
      setSchedules(schedData.schedules ?? [])
      setQueues(queueData.queues ?? [])
      setQueueId((current) => current || queueData.queues?.[0]?.id || '')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load schedules.')
    } finally {
      setLoading(false)
      setLoaded(true)
    }
  }

  useEffect(() => { void load() }, [])

  async function toggle(schedule: Schedule) {
    setBusy(schedule.id)
    setError('')
    try {
      const token = await getToken()
      await apiFetch(`/api/v1/schedules/${schedule.id}/${schedule.enabled ? 'pause' : 'resume'}`, token, { method: 'POST' })
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not update schedule.')
    } finally {
      setBusy('')
    }
  }

  async function create(event: FormEvent) {
    event.preventDefault()
    setError('')
    let parsedPayload: unknown
    try {
      parsedPayload = JSON.parse(payload || '{}')
    } catch {
      setError('Payload must be valid JSON.')
      return
    }
    setCreating(true)
    try {
      const token = await getToken()
      await apiFetch('/api/v1/schedules', token, {
        method: 'POST',
        body: JSON.stringify({ queueId, name, task, cron, timezone, payload: parsedPayload }),
      })
      setName('')
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not create schedule.')
    } finally {
      setCreating(false)
    }
  }

  const active = schedules.filter((s) => s.enabled).length
  const paused = schedules.length - active
  const nextSchedule = schedules.filter((s) => s.enabled && s.nextRunAt).sort((a, b) => new Date(a.nextRunAt!).getTime() - new Date(b.nextRunAt!).getTime())[0]
  const nextRunLabel = nextSchedule?.nextRunAt ? new Date(nextSchedule.nextRunAt).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'

  return (
    <>
      <PageHeader title="Schedules" subtitle="Recurring runs evaluated in the schedule's timezone.">
        <button type="button" className="icon-btn" aria-label="Refresh schedules" onClick={() => void load()}><Icon name="refresh" size={15} /></button>
      </PageHeader>
      {error && <div className="callout error" role="alert">{error}</div>}
      <div className="stat-grid">
        <div className="stat"><div className="label">Active</div><div className="value">{active}</div><div className="muted">firing on schedule</div></div>
        <div className="stat"><div className="label">Paused</div><div className="value">{paused}</div><div className="muted">not firing</div></div>
        <div className="stat"><div className="label">Total schedules</div><div className="value">{schedules.length}</div><div className="muted">in this workspace</div></div>
        <div className="stat"><div className="label">Next run</div><div className="value">{nextRunLabel}</div><div className="muted">soonest scheduled</div></div>
      </div>
      {canOperate && <form className="card pad form-card" onSubmit={(e) => void create(e)}>
        <h2>New schedule</h2>
        <div className="form-grid">
          <label className="field"><span>Queue</span>
            <select className="input" value={queueId} onChange={(e) => setQueueId(e.target.value)} required>
              {queues.length === 0 && <option value="">No queues yet</option>}
              {queues.map((q) => <option key={q.id} value={q.id}>{q.name}</option>)}
            </select>
          </label>
          <label className="field"><span>Name</span><input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Nightly sync" required /></label>
          <label className="field"><span>Task</span><input className="input" value={task} onChange={(e) => setTask(e.target.value)} required /></label>
          <label className="field"><span>Cron</span><input className="input" value={cron} onChange={(e) => setCron(e.target.value)} required /></label>
          <label className="field"><span>Timezone</span><input className="input" value={timezone} onChange={(e) => setTimezone(e.target.value)} required /></label>
          <label className="field"><span>Payload (JSON)</span><input className="input" value={payload} onChange={(e) => setPayload(e.target.value)} /></label>
        </div>
        <div className="form-actions"><button className="btn primary" disabled={creating || !queueId}>{creating ? 'Creating…' : 'Create schedule'}</button></div>
      </form>}
      <div className="card">
        {loading && !loaded ? <div className="empty">Loading schedules…</div>
          : schedules.length === 0 ? (error ? null : <EmptyState icon="schedules" title="No schedules yet" description="Create a schedule above to run a task on a recurring cron." />)
          : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Name</th><th>Task</th><th>Queue</th><th>Cron</th><th>Next run</th><th>Status</th><th aria-label="Actions" /></tr></thead>
                <tbody>
                  {schedules.map((s) => (
                    <tr key={s.id}>
                      <td><span className="cell-strong">{s.name}</span></td>
                      <td>{s.task}</td>
                      <td>{queues.find((q) => q.id === s.queueId)?.name || s.queueId.slice(0, 8)}</td>
                      <td className="mono">{s.cron} <span className="muted">{s.timezone}</span></td>
                      <td title={s.nextRunAt ? formatDateTime(s.nextRunAt) : undefined}>{s.nextRunAt ? relativeTime(s.nextRunAt) : '—'}</td>
                      <td><StatusChip status={s.enabled ? 'active' : 'paused'} /></td>
                      <td><div className="cell-actions">{canOperate && <button type="button" className="btn sm" disabled={busy === s.id} onClick={() => void toggle(s)}>{busy === s.id ? 'Saving…' : s.enabled ? 'Pause' : 'Resume'}</button>}</div></td>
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
