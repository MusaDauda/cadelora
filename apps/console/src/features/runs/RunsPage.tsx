import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@clerk/clerk-react'
import { apiFetch, type Job } from '../../lib/api'
import { PageHeader, StatusChip } from '../../components/Shell'

export function RunsPage() {
  const { getToken } = useAuth()
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function load() {
    setLoading(true)
    setError('')
    try {
      const token = await getToken()
      const data = await apiFetch<{ jobs: Job[] }>('/api/v1/jobs', token)
      setJobs(data.jobs ?? [])
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load runs.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void load() }, [])

  return (
    <>
      <PageHeader title="Runs" subtitle="Every task execution across your workspace, in trigger order.">
        <button className="btn" onClick={() => void load()}>Refresh</button>
      </PageHeader>
      <div className="card">
        {loading ? <div className="empty">Loading runs…</div>
          : error ? <div className="empty error">{error}</div>
          : jobs.length === 0 ? <div className="empty">No runs yet. Admit a job through the API to get started.</div>
          : (
            <table>
              <thead><tr><th>Run</th><th>Task</th><th>Status</th><th>Attempts</th><th>Created</th></tr></thead>
              <tbody>
                {jobs.map((job) => (
                  <tr key={job.id} className="clickable">
                    <td className="mono"><Link to={`/runs/${job.id}`}>{job.id.slice(0, 8)}</Link></td>
                    <td>{job.task}</td>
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
