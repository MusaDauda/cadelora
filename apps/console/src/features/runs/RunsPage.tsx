import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '@clerk/react'
import { apiFetch, type Job, type QueueSummary, type TaskDefinition } from '../../lib/api'
import { PageHeader, StatusChip } from '../../components/Shell'
import { EmptyState, Icon, Menu, Modal, TableSkeleton, formatDateTime, handleTabKeys, relativeTime, shortId, useConfirm, useToast } from '../../components/ui'
import { BrandIcon, brandForTask } from '../../components/BrandIcon'
import { useRole } from '../../lib/role'

type Tab = 'all' | 'running' | 'attention' | 'succeeded'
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
  const [tab, setTab] = useState<Tab>('all')
  const [query, setQuery] = useState(searchParams.get('q') ?? '')
  const [search, setSearch] = useState(searchParams.get('q') ?? '')
  const [page, setPage] = useState(0)
  const [refreshTick, setRefreshTick] = useState(0)
  const [createOpen, setCreateOpen] = useState(false)
  const [queueId, setQueueId] = useState('')
  const [task, setTask] = useState('echo')
  const [payload, setPayload] = useState('{}')
  const [creating, setCreating] = useState('')
  const [createError, setCreateError] = useState('')

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const next = query.trim()
      setSearch(next)
      setPage(0)
      setSearchParams((prev) => {
        const params = new URLSearchParams(prev)
        if (next) params.set('q', next)
        else params.delete('q')
        return params
      }, { replace: true })
    }, 250)
    return () => window.clearTimeout(timer)
  }, [query, setSearchParams])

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
        const [jobData, queueData, taskData] = await Promise.all([
          apiFetch<{ jobs: Job[]; total: number; counts: Counts }>(`/api/v1/jobs?${params.toString()}`, token),
          apiFetch<{ queues: QueueSummary[] }>('/api/v1/queues', token),
          apiFetch<{ tasks: TaskDefinition[] }>('/api/v1/tasks', token),
        ])
        if (!active) return
        setJobs(jobData.jobs ?? [])
        setTotal(jobData.total ?? 0)
        setCounts(jobData.counts ?? { total: 0, running: 0, attention: 0, succeeded: 0 })
        setQueues(queueData.queues ?? [])
        setTasks(taskData.tasks ?? [])
        setQueueId((current) => current || queueData.queues?.[0]?.id || '')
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

  const tabs: { id: Tab; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: counts.total },
    { id: 'running', label: 'Running', count: counts.running },
    { id: 'attention', label: 'Needs attention', count: counts.attention },
    { id: 'succeeded', label: 'Succeeded', count: counts.succeeded },
  ]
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
        if (!obj || typeof obj !== 'object' || Array.isArray(obj)) throw new Error('not an object')
        parsedPayload = obj
      } catch {
        setCreateError('Payload must be a JSON object, for example {"orderId":"123"}.')
        return
      }
    }
    setCreating('1')
    try {
      const token = await getToken()
      const data = await apiFetch<Job>('/api/v1/jobs', token, {
        method: 'POST',
        body: JSON.stringify({ queueId, task: task.trim(), payload: parsedPayload }),
      })
      toast('Run started')
      setCreateOpen(false)
      setTask('')
      setPayload('{}')
      navigate(`/runs/${data.id}`)
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : 'Could not create run.')
    } finally {
      setCreating('')
    }
  }

  return (
    <>
      <PageHeader title="Runs" subtitle="Every task execution across your workspace, newest first.">
        <button type="button" className="icon-btn" aria-label="Refresh runs" onClick={() => setRefreshTick((n) => n + 1)}>
          <Icon name="refresh" size={15} />
        </button>
        {canOperate && (
          <button type="button" className="btn primary" onClick={() => { setCreateError(''); setCreateOpen(true) }}>
            <Icon name="plus" size={14} /> Run a task
          </button>
        )}
      </PageHeader>
      {counts.total > 0 && (
      <div className="stat-grid cols-3">
        <div className="stat">
          <span className="stat-icon"><Icon name="activity" size={15} /></span>
          <div className="label">Running now</div>
          <div className="value">{counts.running}</div>
          <div className="muted">in progress</div>
        </div>
        <div className="stat">
          <span className="stat-icon"><Icon name="alert" size={15} /></span>
          <div className="label">Needs attention</div>
          <div className="value">{counts.attention}</div>
          <div className="muted">failed, held or gave up</div>
        </div>
        <div className="stat">
          <span className="stat-icon"><Icon name="check" size={15} /></span>
          <div className="label">Succeeded</div>
          <div className="value">{counts.succeeded}</div>
          <div className="muted">of {counts.total} runs</div>
        </div>
      </div>
      )}
      <div className="tabs" role="tablist" aria-label="Filter runs by status" onKeyDown={handleTabKeys}>
        {tabs.map((t) => (
          <button type="button" role="tab" id={`runs-tab-${t.id}`} aria-controls="runs-panel" aria-selected={tab === t.id} key={t.id} className={`tab ${tab === t.id ? 'active' : ''}`} onClick={() => { setTab(t.id); setPage(0) }}>
            {t.label}<span className="tab-count">{t.count}</span>
          </button>
        ))}
      </div>
      <div className="filter-bar">
        <div className="search-wrap">
          <Icon name="search" size={14} />
          <input className="input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by run ID or task…" aria-label="Search runs" />
          {query && <button type="button" className="search-clear" aria-label="Clear search" onClick={() => setQuery('')}><Icon name="close" size={12} /></button>}
        </div>
        <span className="muted small" style={{ marginLeft: 'auto' }}>{loading ? 'Refreshing…' : total > 0 ? `${total} run${total === 1 ? '' : 's'}` : ''}</span>
      </div>
      {error && <div className="callout error" role="alert">{error}</div>}
      <div className="card" role="tabpanel" id="runs-panel" aria-labelledby={`runs-tab-${tab}`}>
        {loading && !loaded ? <TableSkeleton rows={7} cols={6} />
          : error && !loaded ? <div className="empty error">{error}</div>
          : jobs.length === 0 ? (
            counts.total === 0 ? (
              <EmptyState
                hero
                icon="runs"
                title="Run your first task"
                description="Start a run from the console, API, schedule or batch. Every attempt is tracked with retries, logs and a full audit trail."
                action={canOperate ? <button type="button" className="btn primary" onClick={() => setCreateOpen(true)}><Icon name="plus" size={14} /> Run a task</button> : undefined}
                hints={[
                  { title: 'Built-in tasks', subtitle: 'echo, sleep, webhook' },
                  { title: 'HTTP tasks', subtitle: 'Call your own API' },
                  { title: 'Schedules', subtitle: 'Run on a cron' },
                ]}
              />
            ) : (
              <EmptyState
                icon="runs"
                title="No runs match these filters"
                description="Try a different search or status tab."
                action={<button type="button" className="btn" onClick={() => { setQuery(''); setTab('all') }}>Clear filters</button>}
              />
            )
          ) : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Run</th><th>Task</th><th>Status</th><th>Attempts</th><th>Created</th><th aria-label="Actions" /></tr></thead>
                <tbody>
                  {jobs.map((job) => (
                    <tr key={job.id} className="clickable" onClick={() => navigate(`/runs/${job.id}`)}>
                      <td>
                        <Link className="mono" to={`/runs/${job.id}`} onClick={(e) => e.stopPropagation()}>{shortId(job.id)}</Link>
                      </td>
                      <td>
                        <span className="cell-main">{brandForTask(job.task) && <BrandIcon name={brandForTask(job.task)!} size={14} />}<span className="cell-strong">{job.task}</span></span>
                        <div className="cell-sub">{queueMap.get(job.queueId) || shortId(job.queueId)}</div>
                      </td>
                      <td><StatusChip status={job.status} /></td>
                      <td><span className="mono">{job.attemptCount} / {job.maxAttempts}</span></td>
                      <td title={formatDateTime(job.createdAt)}>{relativeTime(job.createdAt)}</td>
                      <td>
                        <div className="cell-actions">
                          <Menu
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
        {loaded && total > 0 && (
          <div className="table-foot">
            <span className="muted small">Showing {start}–{end} of {total} runs</span>
            <div className="pager">
              <button type="button" className="btn sm" disabled={page === 0} onClick={() => setPage((p) => Math.max(0, p - 1))}><Icon name="chevronLeft" size={13} /> Previous</button>
              <button type="button" className="btn sm" disabled={!hasNext} onClick={() => setPage((p) => p + 1)}>Next <Icon name="chevronRight" size={13} /></button>
            </div>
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
            <button type="submit" form="create-run-form" className="btn primary" disabled={Boolean(creating) || !queueId || !task.trim()}>{creating ? 'Starting…' : 'Run task'}</button>
          </>
        )}
      >
        <form id="create-run-form" className="field-wide" style={{ display: 'flex', flexDirection: 'column', gap: 12 }} onSubmit={(e) => void submitCreate(e)}>
          {createError && <div className="callout error" role="alert" id="create-run-error">{createError}</div>}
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
              {tasks.filter((t) => t.enabled).map((t) => (
                <option key={t.name} value={t.name}>{t.name}{t.builtin ? '' : ' (HTTP)'}</option>
              ))}
            </select>
            {tasks.find((t) => t.name === task)?.description && <span className="muted small" style={{ fontWeight: 400 }}>{tasks.find((t) => t.name === task)?.description}</span>}
          </label>
          <label className="field"><span>Payload (JSON object)</span>
            <textarea className="input mono" rows={5} value={payload} onChange={(e) => setPayload(e.target.value)} spellCheck={false} aria-invalid={Boolean(createError)} aria-describedby={createError ? 'create-run-error' : undefined} />
            {tasks.find((t) => t.name === task)?.payloadHint && <span className="muted small" style={{ fontWeight: 400 }}>Example: <code className="code-inline">{tasks.find((t) => t.name === task)?.payloadHint}</code></span>}
          </label>
        </form>
      </Modal>
    </>
  )
}
