import { useEffect, useState } from 'react'
import { useAuth } from '@clerk/clerk-react'
import { apiFetch, type UsageEvent, type UsageSummary } from '../../lib/api'
import { PageHeader } from '../../components/Shell'

function minutes(seconds: number) { return Math.round(seconds / 60) }

export function UsageBillingPage() {
  const { getToken } = useAuth()
  const [summary, setSummary] = useState<UsageSummary | null>(null)
  const [events, setEvents] = useState<UsageEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState('')

  async function load() {
    setLoading(true)
    setError('')
    try {
      const token = await getToken()
      const data = await apiFetch<{ summary: UsageSummary; events: UsageEvent[] }>('/api/v1/usage', token)
      setSummary(data.summary)
      setEvents(data.events ?? [])
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load usage.')
    } finally {
      setLoading(false)
      setLoaded(true)
    }
  }

  useEffect(() => { void load() }, [])

  const usedPercent = summary && summary.includedSeconds > 0
    ? Math.min(100, Math.round((summary.usedSeconds / summary.includedSeconds) * 100))
    : 0

  return (
    <>
      <PageHeader title="Usage & billing" subtitle="Worker minutes and spend for the current billing period.">
        <button className="btn" onClick={() => void load()}>Refresh</button>
      </PageHeader>
      {error && <div className="callout error" role="alert">{error}</div>}
      {loading && !loaded ? <div className="empty">Loading usage…</div> : summary && (
        <>
          <div className="stat-grid">
            <div className="stat"><div className="label">Plan</div><div className="value">{summary.plan}</div><div className="muted">{summary.state.replaceAll('_', ' ')}</div></div>
            <div className="stat"><div className="label">Used this month</div><div className="value">{minutes(summary.usedSeconds)} min</div><div className="muted">of {minutes(summary.includedSeconds)} min included</div></div>
            <div className="stat"><div className="label">Remaining</div><div className="value">{minutes(summary.remainingSeconds)} min</div><div className="muted">{summary.capMode.replaceAll('_', ' ')}</div></div>
            <div className="stat"><div className="label">Active leases</div><div className="value">{summary.activeReservations}</div><div className="muted">max {summary.maxConcurrency} at once</div></div>
          </div>
          <div className="card pad">
            <h2>Allowance</h2>
            <div className="progress" role="progressbar" aria-valuenow={usedPercent} aria-valuemin={0} aria-valuemax={100} aria-label="Monthly allowance used">
              <div className="bar" style={{ width: `${usedPercent}%` }} />
            </div>
            <p className="muted">{usedPercent}% of the monthly allowance used.</p>
          </div>
          <div className="card">
            <table>
              <thead><tr><th>When</th><th>Run</th><th>Reason</th><th>Seconds</th><th>Cost</th></tr></thead>
              <tbody>
                {events.length === 0 ? <tr><td colSpan={5}><div className="empty">No usage yet this month.</div></td></tr> : events.map((e) => (
                  <tr key={e.id}>
                    <td>{new Date(e.createdAt).toLocaleString()}</td>
                    <td className="mono">{e.jobId?.slice(0, 8) || '—'}</td>
                    <td>{e.reason.replaceAll('_', ' ')}</td>
                    <td>{e.seconds}</td>
                    <td>{e.costCents === 0 ? 'Included' : `$${(e.costCents / 100).toFixed(2)}`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  )
}
