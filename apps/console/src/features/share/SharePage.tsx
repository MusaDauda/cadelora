import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { apiFetch, type SharedRun } from '../../lib/api'
import { StatusChip } from '../../components/Shell'

export function SharePage() {
  const { token = '' } = useParams()
  const [run, setRun] = useState<SharedRun | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    async function load() {
      setLoading(true)
      setError('')
      try {
        const data = await apiFetch<{ run: SharedRun }>(`/api/v1/share/${encodeURIComponent(token)}`, null)
        if (active) setRun(data.run)
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : 'This link is not available.')
      } finally {
        if (active) setLoading(false)
      }
    }
    void load()
    return () => { active = false }
  }, [token])

  return (
    <div className="share-page">
      <header className="share-header"><img className="brand-mark" src="/favicon.svg" alt="" /><span className="brand-word">Cadelora</span></header>
      {loading ? <div className="card pad"><div className="empty">Loading run status…</div></div>
        : error ? <div className="card pad share-error"><h1>Link unavailable</h1><p className="muted">{error}</p></div>
        : run && (
          <main className="share-card">
            <div className="share-title">
              <div><div className="eyebrow">Run status</div><h1>{run.task}</h1></div>
              <StatusChip status={run.status} />
            </div>
            <div className="stat-grid share-stats">
              <div className="stat"><div className="label">Status</div><div className="value">{run.status.replaceAll('_', ' ')}</div></div>
              <div className="stat"><div className="label">Attempts</div><div className="value">{run.attemptCount} of {run.maxAttempts}</div></div>
              <div className="stat"><div className="label">Created</div><div className="value share-date">{new Date(run.createdAt).toLocaleString()}</div></div>
              <div className="stat"><div className="label">Updated</div><div className="value share-date">{new Date(run.updatedAt).toLocaleString()}</div></div>
            </div>
            <section className="card pad">
              <h2>Attempts</h2>
              {run.attempts.length === 0 ? <p className="muted">No attempts yet.</p> : run.attempts.map((a) => (
                <div className="attempt-row" key={a.attemptNo}>
                  <div><b>Attempt {a.attemptNo}</b><StatusChip status={a.status} /></div>
                  <div className="muted">{a.startedAt ? `Started ${new Date(a.startedAt).toLocaleString()}` : 'Not started'}{a.finishedAt ? ` · Finished ${new Date(a.finishedAt).toLocaleString()}` : ''}</div>
                </div>
              ))}
            </section>
            {run.actions.length > 0 && (
              <section className="card pad">
                <h2>Actions</h2>
                {run.actions.map((a, i) => (
                  <div className="attempt-row" key={i}>
                    <div><b>{a.summary || a.kind}</b><StatusChip status={a.status} /></div>
                    <div className="muted">{a.resolvedAt ? `Resolved ${new Date(a.resolvedAt).toLocaleString()}` : 'Waiting for a decision'}</div>
                  </div>
                ))}
              </section>
            )}
            <p className="muted small share-foot">This link expires {new Date(run.expiresAt).toLocaleString()}.</p>
          </main>
        )}
    </div>
  )
}
