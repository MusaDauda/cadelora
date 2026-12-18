import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '@clerk/clerk-react'
import { apiFetch, type Action, type Answer, type Attempt, type Event, type Job, type LogLine } from '../../lib/api'
import { PageHeader, StatusChip } from '../../components/Shell'
import { useRole } from '../../lib/role'

export function RunDetailPage() {
  const { id = '' } = useParams()
  const { getToken } = useAuth()
  const { canOperate, isOperator } = useRole()
  const [job, setJob] = useState<Job | null>(null)
  const [attempts, setAttempts] = useState<Attempt[]>([])
  const [actions, setActions] = useState<Action[]>([])
  const [events, setEvents] = useState<Event[]>([])
  const [logs, setLogs] = useState<LogLine[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [askOpen, setAskOpen] = useState(false)
  const [question, setQuestion] = useState('What happened here and how do I fix it?')
  const [answer, setAnswer] = useState<Answer | null>(null)
  const [asking, setAsking] = useState(false)
  const [askError, setAskError] = useState('')
  const [reloadTick, setReloadTick] = useState(0)
  const [replayReason, setReplayReason] = useState('')
  const [replaying, setReplaying] = useState(false)
  const [replayError, setReplayError] = useState('')

  useEffect(() => {
    setAskOpen(false)
    setAnswer(null)
    setAskError('')
  }, [id])

  useEffect(() => {
    if (!askOpen) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setAskOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [askOpen])

  useEffect(() => {
    let active = true
    async function load() {
      setLoading(true)
      setError('')
      try {
        const token = await getToken()
        const [jobData, actionsData, eventsData, logsData] = await Promise.all([
          apiFetch<{ job: Job; attempts: Attempt[] }>(`/api/v1/jobs/${id}`, token),
          apiFetch<{ actions: Action[] }>(`/api/v1/jobs/${id}/actions`, token),
          apiFetch<{ events: Event[] }>(`/api/v1/jobs/${id}/events`, token),
          apiFetch<{ logs: LogLine[] }>(`/api/v1/jobs/${id}/logs`, token),
        ])
        if (!active) return
        setJob(jobData.job)
        setAttempts(jobData.attempts ?? [])
        setActions(actionsData.actions ?? [])
        setEvents(eventsData.events ?? [])
        setLogs(logsData.logs ?? [])
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : 'Could not load run.')
      } finally {
        if (active) setLoading(false)
      }
    }
    void load()
    return () => { active = false }
  }, [id, getToken, reloadTick])

  async function replay() {
    setReplaying(true)
    setReplayError('')
    try {
      const token = await getToken()
      await apiFetch(`/api/v1/runs/${id}/replay`, token, { method: 'POST', body: JSON.stringify({ reason: replayReason }) })
      setReplayReason('')
      setReloadTick((n) => n + 1)
    } catch (e) {
      setReplayError(e instanceof Error ? e.message : 'Could not replay run.')
    } finally {
      setReplaying(false)
    }
  }

  async function ask() {
    setAsking(true)
    setAskError('')
    setAnswer(null)
    try {
      const token = await getToken()
      const data = await apiFetch<Answer>(`/api/v1/runs/${id}/ask`, token, { method: 'POST', body: JSON.stringify({ question }) })
      setAnswer(data)
    } catch (e) {
      setAskError(e instanceof Error ? e.message : 'Could not get an answer.')
    } finally {
      setAsking(false)
    }
  }

  if (loading) return <div className="empty">Loading run…</div>
  if (error) return <div className="empty error">{error}</div>
  if (!job) return <div className="empty">Run not found.</div>

  return (
    <>
      <div className="crumb back"><Link to="/">← Runs</Link> / <span className="mono">{job.id}</span></div>
      <PageHeader title={job.task} subtitle={`Run ${job.id}`}>
        <StatusChip status={job.status} />
        {canOperate && <button className="btn primary" onClick={() => setAskOpen(true)}>Ask Cadelora</button>}
      </PageHeader>

      <div className="detail-grid">
        <div className="detail-main">
          <section className="card pad">
            <h2>Attempts</h2>
            {attempts.length === 0 ? <p className="muted">No attempts yet.</p> : attempts.map((a) => (
              <div className="attempt-row" key={a.id}>
                <div><b>Attempt {a.attemptNo}</b><StatusChip status={a.status} /></div>
                <div className="muted">Worker {a.workerId || '—'} · fence {a.fencingToken} · {a.errorClass ? `${a.errorClass}: ${a.errorMessage}` : a.startedAt ? new Date(a.startedAt).toLocaleString() : 'not started'}</div>
              </div>
            ))}
          </section>

          {actions.length > 0 && (
            <section className="card pad">
              <h2>Actions</h2>
              {actions.map((a) => (
                <div className="attempt-row" key={a.id}>
                  <div><b>{a.summary || a.kind}</b><StatusChip status={a.status} /></div>
                  <div className="muted">{a.kind} · {a.resolvedBy ? `resolved by ${a.resolvedBy}` : 'waiting for a decision'}</div>
                </div>
              ))}
              <Link className="link" to="/actions">Open Actions</Link>
            </section>
          )}

          <section className="card pad">
            <h2>Logs</h2>
            {logs.length === 0 ? <p className="muted">No log lines yet.</p> : (
              <div className="log-lines">
                {logs.map((l, i) => <div key={i} className={`log-line ${l.level}`}><span className="muted">{new Date(l.createdAt).toLocaleTimeString()}</span> {l.line}</div>)}
              </div>
            )}
          </section>
        </div>

        <aside className="detail-side">
          <section className="card pad">
            <h2>Details</h2>
            <dl className="kv">
              <dt>Status</dt><dd>{job.status}</dd>
              <dt>Task</dt><dd>{job.task}</dd>
              <dt>Attempts</dt><dd>{job.attemptCount} of {job.maxAttempts}</dd>
              <dt>Created</dt><dd>{new Date(job.createdAt).toLocaleString()}</dd>
            </dl>
            <h2 className="section-gap">Payload</h2>
            <pre className="payload">{JSON.stringify(job.payload ?? {}, null, 2)}</pre>
          </section>
          {isOperator && (job.status === 'failed' || job.status === 'dead_lettered') && (
            <section className="card pad">
              <h2>Replay run</h2>
              <p className="muted">Put this run back in the ready queue with a fresh attempt budget.</p>
              {replayError && <div className="callout error" role="alert">{replayError}</div>}
              <label className="field"><span>Reason</span>
                <input className="input" value={replayReason} onChange={(e) => setReplayReason(e.target.value)} placeholder="Fixed the upstream error" />
              </label>
              <button className="btn primary" disabled={replaying || replayReason.trim().length < 4} onClick={() => void replay()}>{replaying ? 'Replaying…' : 'Replay run'}</button>
            </section>
          )}
          <section className="card pad">
            <h2>Events</h2>
            {events.length === 0 ? <p className="muted">No events yet.</p> : events.slice(-8).reverse().map((e) => (
              <div key={e.id} className="event-row"><span className="mono">{e.type}</span><span className="muted">{new Date(e.createdAt).toLocaleTimeString()}</span></div>
            ))}
          </section>
        </aside>
      </div>

      {askOpen && (
        <div className="scrim" onClick={() => setAskOpen(false)} role="presentation">
          <aside className="drawer" role="dialog" aria-modal="true" aria-label="Ask Cadelora" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-head"><div><h2>Ask Cadelora</h2><p className="muted">Grounded in this run's logs, attempts and events.</p></div><button className="icon-btn" aria-label="Close Ask Cadelora" onClick={() => setAskOpen(false)}>✕</button></div>
            <textarea aria-label="Question for Ask Cadelora" className="input ask-input" value={question} onChange={(e) => setQuestion(e.target.value)} rows={3} />
            <button className="btn primary full" disabled={asking || !question.trim()} onClick={() => void ask()}>{asking ? 'Investigating…' : 'Ask'}</button>
            {askError && <div className="callout error">{askError}</div>}
            {answer && (
              <div className="answer">
                <p className="answer-text">{answer.answer}</p>
                <div className="muted small">Model: {answer.model}</div>
                <div className="tools-used">
                  {(answer.toolsUsed ?? []).map((t, i) => <span className="tool-chip" key={i}>{t.tool}</span>)}
                </div>
              </div>
            )}
          </aside>
        </div>
      )}
    </>
  )
}
