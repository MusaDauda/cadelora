import { useEffect, useState, type FormEvent } from 'react'
import { useAuth } from '@clerk/react'
import { apiFetch, type TaskDefinition } from '../../lib/api'
import { PageHeader, StatusChip } from '../../components/Shell'
import { EmptyState, ErrorCallout, Icon, Modal, TableSkeleton, relativeTime, useConfirm, useToast } from '../../components/ui'
import { BrandIcon, brandForTask } from '../../components/BrandIcon'
import { useRole } from '../../lib/role'
import { useLiveRefresh } from '../../lib/live'

type FormState = { id: string; name: string; description: string; method: string; url: string; headers: string; timeout: number; enabled: boolean }

const blankForm: FormState = { id: '', name: '', description: '', method: 'POST', url: '', headers: '{}', timeout: 10, enabled: true }

const taskPresets = [
  { label: 'API request', name: 'api-request', description: 'Calls my API with the run payload.', method: 'POST', url: 'https://api.example.com/events', headers: '{\n  "Authorization": "Bearer <token>"\n}', timeout: 10 },
  { label: 'Health check', name: 'health-check', description: 'Checks that my API is healthy.', method: 'GET', url: 'https://api.example.com/health', headers: '{}', timeout: 10 },
  { label: 'Slack alert', name: 'slack-alert', description: 'Posts the run payload to a Slack webhook.', method: 'POST', url: 'https://hooks.slack.com/services/<workspace>/<channel>/<secret>', headers: '{}', timeout: 10 },
  { label: 'Discord alert', name: 'discord-alert', description: 'Posts the run payload to a Discord webhook.', method: 'POST', url: 'https://discord.com/api/webhooks/<id>/<token>', headers: '{}', timeout: 10 },
  { label: 'OpenAI call', name: 'openai-call', description: 'Sends the run payload to an OpenAI endpoint.', method: 'POST', url: 'https://api.openai.com/v1/chat/completions', headers: '{\n  "Authorization": "Bearer <openai-key>"\n}', timeout: 30 },
]

export function TasksPage() {
  const { getToken } = useAuth()
  const { canOperate } = useRole()
  const confirm = useConfirm()
  const toast = useToast()
  const [tasks, setTasks] = useState<TaskDefinition[]>([])
  const [loading, setLoading] = useState(true)
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState('')
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<FormState>(blankForm)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState('')

  async function load() {
    setLoading(true)
    setError('')
    try {
      const token = await getToken()
      const data = await apiFetch<{ tasks: TaskDefinition[] }>('/api/v1/tasks', token)
      setTasks(data.tasks ?? [])
      setLoaded(true)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't load tasks.")
    } finally {
      setLoading(false)
    }
  }

  useLiveRefresh(load, 5000)

  useEffect(() => { void load() }, [])

  function startCreate() {
    setForm(blankForm)
    setFormError('')
    setOpen(true)
  }

  function startEdit(task: TaskDefinition) {
    setForm({
      id: task.id ?? '', name: task.name, description: task.description ?? '', method: task.config?.method ?? 'POST',
      url: task.config?.url ?? '', headers: JSON.stringify(task.config?.headers ?? {}, null, 2), timeout: task.config?.timeoutSeconds ?? 10, enabled: task.enabled,
    })
    setFormError('')
    setOpen(true)
  }

  async function save(e: FormEvent) {
    e.preventDefault()
    setFormError('')
    let headers: Record<string, string> = {}
    try {
      const parsed = JSON.parse(form.headers || '{}')
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('not an object')
      headers = parsed
    } catch {
      setFormError('Headers must be a JSON object, for example {"Authorization":"Bearer …"}.')
      return
    }
    setSaving(true)
    try {
      const token = await getToken()
      const body = {
        name: form.name.trim(), description: form.description.trim(),
        config: { url: form.url.trim(), method: form.method, headers, timeoutSeconds: form.timeout },
        enabled: form.enabled,
      }
      if (form.id) {
        await apiFetch(`/api/v1/tasks/${form.id}`, token, { method: 'PUT', body: JSON.stringify({ description: body.description, config: body.config, enabled: body.enabled }) })
        toast('Task updated')
      } else {
        await apiFetch('/api/v1/tasks', token, { method: 'POST', body: JSON.stringify(body) })
        toast('Task created')
      }
      setOpen(false)
      await load()
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Couldn't save task.")
    } finally {
      setSaving(false)
    }
  }

  async function remove(task: TaskDefinition) {
    if (!task.id) return
    const ok = await confirm({
      title: `Delete ${task.name}?`,
      description: "New runs can't use this task. Runs already in the queue finish or fail with an unknown task error.",
      confirmLabel: 'Delete task',
      tone: 'danger',
    })
    if (!ok) return
    setBusy(task.id)
    try {
      const token = await getToken()
      await apiFetch(`/api/v1/tasks/${task.id}`, token, { method: 'DELETE' })
      toast('Task deleted')
      await load()
    } catch (e) {
      toast(e instanceof Error ? e.message : "Couldn't delete task.", 'error')
    } finally {
      setBusy('')
    }
  }

  const custom = tasks.filter((t) => !t.builtin)

  return (
    <>
      <PageHeader title="Tasks">
        <button type="button" className="icon-btn" aria-label="Refresh tasks" onClick={() => void load()}><Icon name="refresh" size={15} /></button>
        {canOperate && <button type="button" className="btn primary" onClick={startCreate}><Icon name="plus" size={14} /> New HTTP task</button>}
      </PageHeader>
      {error && <ErrorCallout message={error} onRetry={() => void load()} />}
      <div className="card">
        <h2 className="task-heading">HTTP tasks</h2>
        {loading && !loaded ? <TableSkeleton rows={5} cols={4} />
          : custom.length === 0 ? (
            <EmptyState icon="tasks" title="No custom tasks yet" description="Point a task at your API, then start runs, schedules or batches that call it." />
          ) : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Name</th><th>Request</th><th>Description</th><th>Status</th><th>Updated</th><th aria-label="Actions" /></tr></thead>
                <tbody>
                  {custom.map((t) => (
                    <tr key={t.id || t.name}>
                      <td data-label="Name"><span className="cell-main"><span className="sandbox-card-icon" style={{ width: 24, height: 24 }}><BrandIcon name={brandForTask(t.name, t.kind) ?? 'http'} size={14} /></span><span className="cell-strong mono">{t.name}</span></span></td>
                      <td data-label="Request"><span className="chip neutral">{t.config?.method ?? 'POST'}</span> <span className="mono">{t.config?.url}</span></td>
                      <td data-label="Description" className="muted">{t.description || '—'}</td>
                      <td data-label="Status"><StatusChip status={t.enabled ? 'active' : 'disabled'} /></td>
                      <td data-label="Updated">{t.createdAt ? relativeTime(t.createdAt) : '—'}</td>
                      <td>
                        <div className="cell-actions">
                          {canOperate && <button type="button" className="btn sm" onClick={() => startEdit(t)}>Edit</button>}
                          {canOperate && <button type="button" className="btn sm danger" disabled={busy === t.id} onClick={() => void remove(t)}>Delete</button>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </div>

      {tasks.some(t => t.builtin) && (
        <section className="card">
          <h2 className="task-heading">Built-in tasks</h2>
          <div className="sandbox-list">
            {tasks.filter((t) => t.builtin).map((t) => (
              <div className="sandbox-row" key={t.name}>
                <div className="sandbox-card-icon"><BrandIcon name={brandForTask(t.name) ?? 'http'} size={17} /></div>
                <div className="sandbox-main">
                  <div className="sandbox-head"><span className="sandbox-name mono">{t.name}</span></div>
                  <div className="muted">{t.description}</div>
                  {t.payloadHint && <details className="task-example"><summary>Example payload</summary><code>{t.payloadHint}</code></details>}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={form.id ? 'Edit HTTP task' : 'New HTTP task'}
        description="Cadelora sends the run payload as the JSON body for POST, PUT, PATCH and DELETE requests."
        width={540}
        footer={(
          <>
            <button type="button" className="btn" onClick={() => setOpen(false)}>Cancel</button>
            <button type="submit" form="task-form" className="btn primary" disabled={saving || !form.name.trim() || !form.url.trim()}>{saving ? 'Saving…' : form.id ? 'Save task' : 'Create task'}</button>
          </>
        )}
      >
        <form id="task-form" style={{ display: 'flex', flexDirection: 'column', gap: 12 }} onSubmit={(e) => void save(e)}>
          {formError && <div className="callout error" role="alert">{formError}</div>}
          {!form.id && (
            <div className="field"><span>Start from a preset</span>
              <div className="chip-row">
                {taskPresets.map((preset) => (
                  <button type="button" key={preset.label} className="btn sm" onClick={() => setForm({ ...blankForm, ...preset })}>{preset.label}</button>
                ))}
              </div>
            </div>
          )}
          <div className="form-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <label className="field"><span>Name</span>
              <input className="input mono" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="charge-card" disabled={Boolean(form.id)} required autoFocus />
            </label>
            <label className="field"><span>Timeout</span>
              <select className="input" value={form.timeout} onChange={(e) => setForm({ ...form, timeout: Number(e.target.value) })}>
                {[5, 10, 20, 30].map((n) => <option key={n} value={n}>{n} seconds</option>)}
              </select>
            </label>
          </div>
          <label className="field"><span>Description</span>
            <input className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Charges the customer card through billing API" />
          </label>
          <div className="form-grid" style={{ gridTemplateColumns: '130px 1fr' }}>
            <label className="field"><span>Method</span>
              <select className="input" value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })}>
                {['POST', 'GET', 'PUT', 'PATCH', 'DELETE'].map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </label>
            <label className="field"><span>URL</span>
              <input className="input mono" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://api.example.com/charge" required />
            </label>
          </div>
          <label className="field"><span>Headers (JSON object)</span>
            <textarea className="input mono" rows={3} value={form.headers} onChange={(e) => setForm({ ...form, headers: e.target.value })} spellCheck={false} />
          </label>
          {form.id && (
            <label className="check-item"><input type="checkbox" checked={form.enabled} onChange={(e) => setForm({ ...form, enabled: e.target.checked })} /> Enabled for new runs</label>
          )}
        </form>
      </Modal>
    </>
  )
}
