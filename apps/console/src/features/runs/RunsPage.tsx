import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@clerk/react'
import { apiFetch, type Job, type QueueSummary } from '../../lib/api'
import { PageHeader, StatusChip } from '../../components/Shell'

type Tab = 'all' | 'running' | 'attention' | 'succeeded'
type Counts = { total: number; running: number; attention: number; succeeded: number }

const PAGE_SIZE = 50

export function RunsPage() {
  const { getToken } = useAuth()
  const [jobs, setJobs] = useState<Job[]>([])
  const [queues, setQueues] = useState<QueueSummary[]>([])
  const [counts, setCounts] = useState<Counts>({ total: 0, running: 0, attention: 0, succeeded: 0 })
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState('')
  const [tab, setTab] = useState<Tab>('all')
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const [refreshTick, setRefreshTick] = useState(0)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(query.trim())
      setPage(0)
    }, 250)
    return () => window.clearTimeout(timer)
  }, [query])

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
        const [jobData, queueData] = await Promise.all([
          apiFetch<{ jobs: Job[]; total: number; counts: Counts }>(`/api/v1/jobs?${params.toString()}`, token),
          apiFetch<{ queues: QueueSummary[] }>('/api/v1/queues', token),
        ])
        if (!active) return
        setJobs(jobData.jobs ?? [])
        setTotal(jobData.total ?? 0)
        setCounts(jobData.counts ?? { total: 0, running: 0, attention: 0, succeeded: 0 })
        setQueues(queueData.queues ?? [])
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

  return (
    <>
      <PageHeader title="Runs" subtitle="Every task execution across your workspace, newest first.">
        <button className="btn" onClick={() => setRefreshTick((n) => n + 1)}>Refresh</button>
      </PageHeader>
      <div className="stat-grid">
        <div className="stat"><div className="label">Running now</div><div className="value">{counts.running}</div><div className="muted">active leases</div></div>
        <div className="stat"><div className="label">Succeeded</div><div className="value">{counts.succeeded}</div><div className="muted">of {counts.total} runs</div></div>
        <div className="stat"><div className="label">Needs attention</div><div className="value">{counts.attention}</div><div className="muted">failed, held or dead lettered</div></div>
        <div className="stat"><div className="label">Total runs</div><div className="value">{counts.total}</div><div className="muted">in this workspace</div></div>
      </div>
      <div className="tabs">
        {tabs.map((t) => (
          <button key={t.id} className={`tab ${tab === t.id ? 'active' : ''}`} onClick={() => { setTab(t.id); setPage(0) }}>
            {t.label}<span className="tab-count">{t.count}</span>
          </button>
        ))}
      </div>
      <div className="filter-bar">
        <input className="input search-input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search runs by ID or task…" aria-label="Search runs" />
      </div>
      {error && <div className="callout error" role="alert">{error}</div>}
      <div className="card">
        {loading && !loaded ? <div className="empty">Loading runs…</div>
          : error && !loaded ? <div className="empty error">{error}</div>
          : jobs.length === 0 ? <div className="empty">{counts.total === 0 ? 'No runs yet. Create a batch or admit a job through the API.' : 'No runs match these filters.'}</div>
          : (
            <table>
              <thead><tr><th>Run</th><th>Task</th><th>Queue</th><th>Status</th><th>Attempts</th><th>Created</th></tr></thead>
              <tbody>
                {jobs.map((job) => (
                  <tr key={job.id}>
                    <td><Link className="mono" to={`/runs/${job.id}`}>{job.id.slice(0, 8)}</Link></td>
                    <td>{job.task}</td>
                    <td>{queueMap.get(job.queueId) || job.queueId.slice(0, 8)}</td>
                    <td><StatusChip status={job.status} /></td>
                    <td>{job.attemptCount} of {job.maxAttempts}</td>
                    <td>{new Date(job.createdAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        {loaded && total > 0 && (
          <div className="table-foot">
            <span className="muted small">Showing {start}–{end} of {total} runs</span>
            <div className="pager">
              <button className="btn" disabled={page === 0} onClick={() => setPage((p) => Math.max(0, p - 1))}>Previous</button>
              <button className="btn" disabled={!hasNext} onClick={() => setPage((p) => p + 1)}>Next</button>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
