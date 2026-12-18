import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@clerk/react'
import { apiFetch, type Job, type QueueSummary } from '../../lib/api'
import { PageHeader, StatusChip } from '../../components/Shell'

type Tab = 'all' | 'running' | 'attention' | 'succeeded'

export function RunsPage() {
  const { getToken } = useAuth()
  const [jobs, setJobs] = useState<Job[]>([])
  const [queues, setQueues] = useState<QueueSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tab, setTab] = useState<Tab>('all')
  const [query, setQuery] = useState('')

  async function load() {
    setLoading(true)
    setError('')
    try {
      const token = await getToken()
      const [jobData, queueData] = await Promise.all([
        apiFetch<{ jobs: Job[] }>('/api/v1/jobs', token),
        apiFetch<{ queues: QueueSummary[] }>('/api/v1/queues', token),
      ])
      setJobs(jobData.jobs ?? [])
      setQueues(queueData.queues ?? [])
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load runs.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void load() }, [])

  const stats = useMemo(() => ({
    total: jobs.length,
    running: jobs.filter((j) => j.status === 'leased' || j.status === 'running').length,
    attention: jobs.filter((j) => j.status === 'failed' || j.status === 'dead_lettered' || j.status === 'held').length,
    succeeded: jobs.filter((j) => j.status === 'succeeded').length,
  }), [jobs])

  const filtered = useMemo(() => {
    return jobs.filter((job) => {
      if (tab === 'running' && job.status !== 'leased' && job.status !== 'running') return false
      if (tab === 'attention' && job.status !== 'failed' && job.status !== 'dead_lettered' && job.status !== 'held') return false
      if (tab === 'succeeded' && job.status !== 'succeeded') return false
      if (!query.trim()) return true
      const q = query.trim().toLowerCase()
      return job.id.toLowerCase().includes(q) || job.task.toLowerCase().includes(q)
    })
  }, [jobs, tab, query])

  function queueName(id: string) {
    return queues.find((q) => q.id === id)?.name || id.slice(0, 8)
  }

  const tabs: { id: Tab; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: stats.total },
    { id: 'running', label: 'Running', count: stats.running },
    { id: 'attention', label: 'Needs attention', count: stats.attention },
    { id: 'succeeded', label: 'Succeeded', count: stats.succeeded },
  ]

  return (
    <>
      <PageHeader title="Runs" subtitle="Every task execution across your workspace, newest first.">
        <button className="btn" onClick={() => void load()}>Refresh</button>
      </PageHeader>
      <div className="stat-grid">
        <div className="stat"><div className="label">Running now</div><div className="value">{stats.running}</div><div className="muted">active leases</div></div>
        <div className="stat"><div className="label">Succeeded</div><div className="value">{stats.succeeded}</div><div className="muted">of {stats.total} runs</div></div>
        <div className="stat"><div className="label">Needs attention</div><div className="value">{stats.attention}</div><div className="muted">failed, held or dead lettered</div></div>
        <div className="stat"><div className="label">Total runs</div><div className="value">{stats.total}</div><div className="muted">in this workspace</div></div>
      </div>
      <div className="tabs">
        {tabs.map((t) => (
          <button key={t.id} className={`tab ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
            {t.label}<span className="tab-count">{t.count}</span>
          </button>
        ))}
      </div>
      <div className="filter-bar">
        <input className="input search-input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search runs by ID or task…" aria-label="Search runs" />
      </div>
      <div className="card">
        {loading ? <div className="empty">Loading runs…</div>
          : error ? <div className="empty error">{error}</div>
          : filtered.length === 0 ? <div className="empty">{jobs.length === 0 ? 'No runs yet. Create a batch or admit a job through the API.' : 'No runs match these filters.'}</div>
          : (
            <table>
              <thead><tr><th>Run</th><th>Task</th><th>Queue</th><th>Status</th><th>Attempts</th><th>Created</th></tr></thead>
              <tbody>
                {filtered.map((job) => (
                  <tr key={job.id}>
                    <td><Link className="mono" to={`/runs/${job.id}`}>{job.id.slice(0, 8)}</Link></td>
                    <td>{job.task}</td>
                    <td>{queueName(job.queueId)}</td>
                    <td><StatusChip status={job.status} /></td>
                    <td>{job.attemptCount} of {job.maxAttempts}</td>
                    <td>{new Date(job.createdAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
      </div>
    </>
  )
}
