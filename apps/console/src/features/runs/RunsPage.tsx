import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '@clerk/react'
import { apiFetch, type Job, type QueueSummary, type TaskDefinition } from '../../lib/api'
import { PageHeader, StatusChip } from '../../components/Shell'
import { EmptyState, ErrorCallout, Icon, Menu, Modal, TableSkeleton, formatDateTime, handleTabKeys, relativeTime, shortId, useConfirm, useToast } from '../../components/ui'
import { BrandIcon, brandForTask } from '../../components/BrandIcon'
import { useRole } from '../../lib/role'

const filters = [
  { id: 'all', label: 'All', count: 'total' },
  { id: 'running', label: 'Running', count: 'running' },
  { id: 'attention', label: 'Attention', count: 'attention' },
  { id: 'succeeded', label: 'Succeeded', count: 'succeeded' },
] as const
type Counts = { total: number; running: number; attention: number; succeeded: number }

const PAGE_SIZE = 50
const cancellable = ['ready', 'retry_wait', 'leased', 'held', 'scheduled']

export function RunsPage() {
  const { getToken } = useAuth()
  const { canOperate } = useRole()
  const navigate = useNavigate()
  const confirm = useConfirm()
  const toast = useToast()
  const [searchParams, setSearchParams] = useSearchParams()
  const [jobs, setJobs] = useState<Job[]>([])
  const [queues, setQueues] = useState<QueueSummary[]>([])
  const [tasks, setTasks] = useState<TaskDefinition[]>([])
  const [counts, setCounts] = useState<Counts>({ total: 0, running: 0, attention: 0, succeeded: 0 })
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState('')
  const tab = filters.find(f => f.id === searchParams.get('status'))?.id ?? 'all'
  const search = searchParams.get('q')?.trim() ?? ''
  const pageNumber = Number(searchParams.get('page'))
  const page = Number.isInteger(pageNumber) && pageNumber > 0 && Number.isSafeInteger(pageNumber * PAGE_SIZE) ? pageNumber - 1 : 0
  const [refreshTick, setRefreshTick] = useState(0)
  const [createOpen, setCreateOpen] = useState(false)
  const [queueId, setQueueId] = useState('')
  const [task, setTask] = useState('echo')
  const [payload, setPayload] = useState('{}')
  const [creating, setCreating] = useState(false)
  const [createError, setCreateError] = useState('')

  function changePage(nextPage: number, status = tab) {
    const next = new URLSearchParams(searchParams)
    if (status === 'all') next.delete('status')
    else next.set('status', status)
    if (nextPage) next.set('page', String(nextPage + 1))
    else next.delete('page')
    setSearchParams(next)
  }

  useEffect(() => {
    let active = true
    async function loadOptions() {
      const token = await getToken()
      const [queueData, taskData] = await Promise.all([
        apiFetch<{ queues: QueueSummary[] }>('/api/v1/queues', token),
        apiFetch<{ tasks: TaskDefinition[] }>('/api/v1/tasks', token),
      ])
      if (!active) return
      const available = queueData.queues ?? []
      setQueues(available)
      const enabled = (taskData.tasks ?? []).filter(t => t.enabled)
      setTasks(enabled)
      setTask(current => enabled.some(t => t.name === current) ? current : enabled[0]?.name ?? '')
      setQueueId(current => available.some(q => q.id === current) ? current : available[0]?.id ?? '')
    }
    void loadOptions().catch(() => {
      if (active) toast('Could not load queues and tasks. Refresh to try again.', 'error')
    })
    return () => { active = false }
  }, [getToken, refreshTick, toast])

  useEffect(() => {
    let active = true
    async function load() {
      setLoading(true)
      setError('')
      try {
        const token = await getToken()
        const params = new URLSearchParams({ limit: String(PAGE_SIZE), offset: String(page * PAGE_SIZE) })
        if (tab !== 'all') params.set('status', tab)
        if (search) params.set('q', search)
        const jobData = await apiFetch<{ jobs: Job[]; total: number; counts: Counts }>(`/api/v1/jobs?${params}`, token)
        if (!active) return
        setJobs(jobData.jobs ?? [])
        setTotal(jobData.total ?? 0)
        setCounts(jobData.counts ?? { total: 0, running: 0, attention: 0, succeeded: 0 })
        setLoaded(true)
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : 'Could not load runs.')
      } finally {
        if (active) setLoading(false)
      }
    }
    void load()
    return () => { active = false }
  }, [tab, search, page, refreshTick, getToken])

  // Keep the runs list fresh while workers are processing work.
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (!document.hidden) setRefreshTick((n) => n + 1)
    }, 3000)
    return () => window.clearInterval(timer)
  }, [])

  const queueMap = useMemo(() => new Map(queues.map((q) => [q.id, q.name])), [queues])
  const start = total === 0 ? 0 : page * PAGE_SIZE + 1
  const end = Math.min(total, page * PAGE_SIZE + jobs.length)
  const hasNext = (page + 1) * PAGE_SIZE < total

  async function cancelJob(job: Job) {
    const ok = await confirm({
      title: `Cancel run ${shortId(job.id)}?`,
      description: <>Work that hasn't finished will stop. The run keeps its logs and attempts, and it can't be resumed.</>,
      confirmLabel: 'Cancel run',
      tone: 'danger',
    })
    if (!ok) return
    try {
      const token = await getToken()
      await apiFetch(`/api/v1/runs/${job.id}/cancel`, token, { method: 'POST', body: JSON.stringify({ reason: 'Cancelled from console' }) })
      toast('Run cancelled')
      setRefreshTick((n) => n + 1)
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Could not cancel run.', 'error')
    }
  }

  async function submitCreate(e: FormEvent) {
    e.preventDefault()
    setCreateError('')
    let parsedPayload: unknown = undefined
    if (payload.trim()) {
      try {
        const obj = JSON.parse(payload)
        if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
          parsedPayload = obj
        } else if (task === 'ai.generate') {
          parsedPayload = { prompt: payload.trim() }
        } else {
          throw new Error('not an object')
        }
      } catch {
        if (task === 'ai.generate') {
          parsedPayload = { prompt: payload.trim() }
        } else {
          setCreateError('Payload must be a JSON object, for example {"orderId":"123"}.')
          return
        }
      }
    }
    setCreating(true)
    try {
      const token = await getToken()
      const data = await apiFetch<Job>('/api/v1/jobs', token, {
        method: 'POST',
        body: JSON.stringify({ queueId, task: task.trim(), payload: parsedPayload }),
      })
      toast('Run started')
      setCreateOpen(false)
      setTask('echo')
      setPayload('{}')
      navigate(`/runs/${data.id}`)
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : 'Could not create run.')
    } finally {
      setCreating(false)
    }
  }

  return (
    <>
      <PageHeader title="Runs">
        <button type="button" className="icon-btn" title="Refresh runs" aria-label="Refresh runs" onClick={() => setRefreshTick((n) => n + 1)}>
          <Icon name="refresh" size={16} className={loading ? 'spin' : undefined} />
        </button>
        {canOperate && (
          <button type="button" className="btn primary" onClick={() => { setCreateError(''); setCreateOpen(true) }}>
            <Icon name="plus" size={16} /> Run a task
          </button>
        )}
      </PageHeader>
      <div className="run-filters" role="tablist" aria-label="Filter runs by status" onKeyDown={handleTabKeys}>
        {filters.map(f => (
          <button type="button" role="tab" key={f.id} id={`runs-tab-${f.id}`} aria-controls="runs-panel"
            aria-selected={tab === f.id} tabIndex={tab === f.id ? 0 : -1} onClick={() => changePage(0, f.id)}>
            <span>{f.label}</span>
            {!search && <strong>{loaded ? counts[f.count].toLocaleString() : '—'}</strong>}
          </button>
        ))}
      </div>
      {error && <ErrorCallout message={error} onRetry={() => setRefreshTick((n) => n + 1)} />}
      <div className="card" role="tabpanel" id="runs-panel" aria-labelledby={`runs-tab-${tab}`} aria-busy={loading}>
        {loading && !loaded ? <TableSkeleton rows={7} cols={6} />
          : error ? null
          : jobs.length === 0 ? (
            counts.total === 0 && !search && tab === 'all' ? (
              <EmptyState hero icon="runs" title="No runs yet"
                description={canOperate ? 'Choose Run a task to start a run and track its attempts here.' : 'Runs will appear here when someone starts a task.'} />
            ) : (
              <EmptyState icon="search" title="No matching runs"
                description="Try another task name, run ID or status."
                action={<button type="button" className="btn" onClick={() => setSearchParams({})}>Clear filters</button>} />
            )
          ) : (
            <div className="table-wrap">
              <table className="runs-table">
                <thead><tr><th>Task</th><th>Status</th><th>Queue</th><th>Attempts</th><th>Created</th><th aria-label="Actions" /></tr></thead>
                <tbody>
                  {jobs.map((job) => (
                    <tr key={job.id} className="clickable" onClick={() => navigate(`/runs/${job.id}`)}>
                      <td className="run-task">
                        <Link className="cell-main" to={`/runs/${job.id}`} onClick={(e) => e.stopPropagation()}>
                          {brandForTask(job.task) && <BrandIcon name={brandForTask(job.task)!} size={16} />}
                          <span><span className="cell-strong">{job.task}</span><span className="cell-sub mono">{shortId(job.id)}</span></span>
                        </Link>
                      </td>
                      <td className="run-status"><StatusChip status={job.status} /></td>
                      <td className="run-queue">
                        {queueMap.get(job.queueId) || shortId(job.queueId)}
                        <span> · {job.attemptCount}/{job.maxAttempts} attempts</span>
                      </td>
                      <td className="run-attempts">{job.attemptCount} / {job.maxAttempts}</td>
                      <td className="run-time" title={formatDateTime(job.createdAt)}>{relativeTime(job.createdAt)}</td>
                      <td className="run-menu">
                        <div className="cell-actions">
                          <Menu label={`Actions for ${job.task} ${shortId(job.id)}`}
                            items={[
                              { label: 'View details', icon: 'eye', onClick: () => navigate(`/runs/${job.id}`) },
                              { label: 'Copy run ID', icon: 'copy', onClick: () => { void navigator.clipboard.writeText(job.id); toast('Run ID copied') } },
                              ...(canOperate && cancellable.includes(job.status) ? [{ label: 'Cancel run', icon: 'stop' as const, danger: true, onClick: () => void cancelJob(job) }] : []),
                            ]}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        {loaded && !error && jobs.length > 0 && (
          <div className="table-foot">
            <span className="muted small">{start}–{end} of {total} {total === 1 ? 'run' : 'runs'}</span>
            {total > PAGE_SIZE && <div className="pager">
              <button type="button" className="btn sm" disabled={page === 0} onClick={() => changePage(page - 1)}><Icon name="chevronLeft" size={13} /> Previous</button>
              <button type="button" className="btn sm" disabled={!hasNext} onClick={() => changePage(page + 1)}>Next <Icon name="chevronRight" size={13} /></button>
            </div>}
          </div>
        )}
      </div>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Run a task"
        description="Start a new run in one of your queues."
        width={480}
        footer={(
          <>
            <button type="button" className="btn" onClick={() => setCreateOpen(false)}>Cancel</button>
            <button type="submit" form="create-run-form" className="btn primary" disabled={creating || !queueId || !task || !tasks.length}>{creating ? 'Starting…' : 'Run task'}</button>
          </>
        )}
      >
        <form id="create-run-form" className="field-wide" style={{ display: 'flex', flexDirection: 'column', gap: 12 }} onSubmit={(e) => void submitCreate(e)}>
          {createError && <div className="callout error" role="alert" id="create-run-error">{createError}</div>}
          {!queues.length && <p className="muted">A queue is required to start a run. <Link className="link" to="/queues">View queues</Link></p>}
          <label className="field"><span>Queue</span>
            <select className="input" value={queueId} onChange={(e) => setQueueId(e.target.value)} required>
              {queues.map((q) => <option key={q.id} value={q.id}>{q.name}{q.paused ? ' (paused)' : ''}</option>)}
            </select>
          </label>
          <label className="field"><span>Task</span>
            <select className="input" value={task} onChange={(e) => {
              const next = e.target.value
              setTask(next)
              const found = tasks.find((t) => t.name === next)
              if (found?.payloadHint) setPayload(found.payloadHint)
            }}>
              {tasks.map((t) => (
                <option key={t.name} value={t.name}>{t.name}{t.builtin ? '' : ' (HTTP)'}</option>
              ))}
            </select>
            {tasks.find((t) => t.name === task)?.description && <span className="muted small" style={{ fontWeight: 400 }}>{tasks.find((t) => t.name === task)?.description}</span>}
          </label>
          <label className="field"><span>{task === 'ai.generate' ? 'Prompt or payload (JSON)' : 'Payload (JSON object)'}</span>
            <textarea className="input mono" rows={5} value={payload} onChange={(e) => setPayload(e.target.value)} spellCheck={false} placeholder={task === 'ai.generate' ? 'Type a plain prompt, or paste a JSON object…' : undefined} aria-invalid={Boolean(createError)} aria-describedby={createError ? 'create-run-error' : undefined} />
            {tasks.find((t) => t.name === task)?.payloadHint && <span className="muted small" style={{ fontWeight: 400 }}>{task === 'ai.generate' ? 'Plain text is sent as the prompt. Example: ' : 'Example: '}<code className="code-inline">{tasks.find((t) => t.name === task)?.payloadHint}</code></span>}
          </label>
        </form>
      </Modal>
    </>
  )
}
