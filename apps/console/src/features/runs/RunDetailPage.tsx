import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '@clerk/react'
import { apiFetch, type Action, type Answer, type Attempt, type Event, type Job, type LogLine, type ShareLink } from '../../lib/api'
import { PageHeader, StatusChip } from '../../components/Shell'
import { CopyButton, EmptyState, ErrorCallout, Icon, Modal, TableSkeleton, formatDateTime, formatDuration, handleTabKeys, relativeTime, shortId, useConfirm, useToast } from '../../components/ui'
import { Markdown } from '../../components/Markdown'
import { useRole } from '../../lib/role'
import { useVoiceInput } from '../../lib/voice'

type DetailTab = 'logs' | 'events' | 'payload'

export function RunDetailPage() {
  const { id = '' } = useParams()
  const { getToken } = useAuth()
  const { canOperate, isOperator } = useRole()
  const confirm = useConfirm()
  const toast = useToast()
  const [job, setJob] = useState<Job | null>(null)
  const [attempts, setAttempts] = useState<Attempt[]>([])
  const [actions, setActions] = useState<Action[]>([])
  const [events, setEvents] = useState<Event[]>([])
  const [logs, setLogs] = useState<LogLine[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [detailTab, setDetailTab] = useState<DetailTab>('logs')
  const [askOpen, setAskOpen] = useState(false)
  const [question, setQuestion] = useState('')
  const [chat, setChat] = useState<{ role: 'user' | 'assistant'; content: string }[]>([])
  const [asking, setAsking] = useState(false)
  const [askError, setAskError] = useState('')
  const threadRef = useRef<HTMLDivElement>(null)
  const drawerRef = useRef<HTMLElement>(null)
  const composerRef = useRef<HTMLTextAreaElement>(null)
  const voice = useVoiceInput({ value: question, onChange: setQuestion, onError: setAskError })

  useEffect(() => {
    if (!askOpen) voice.stop()
  }, [askOpen, voice.stop])
  const [reloadTick, setReloadTick] = useState(0)
  const [replayReason, setReplayReason] = useState('')
  const [replaying, setReplaying] = useState(false)
  const [replayError, setReplayError] = useState('')
  const [cancelBusy, setCancelBusy] = useState(false)
  const [shareLinks, setShareLinks] = useState<ShareLink[]>([])
  const [shareUrl, setShareUrl] = useState('')
  const [shareExpiry, setShareExpiry] = useState(24)
  const [shareBusy, setShareBusy] = useState('')
  const [shareError, setShareError] = useState('')
  const [shareOpen, setShareOpen] = useState(false)

  useEffect(() => {
    setAskOpen(false)
    setChat([])
    setQuestion('')
    setAskError('')
  }, [id])

  useEffect(() => {
    if (!askOpen) return
    const previous = document.activeElement as HTMLElement | null
    composerRef.current?.focus()
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setAskOpen(false)
        return
      }
      if (e.key === 'Tab' && drawerRef.current) {
        const nodes = drawerRef.current.querySelectorAll<HTMLElement>('button, textarea, input, select, a[href], [tabindex]:not([tabindex="-1"])')
        const focusable = Array.from(nodes).filter((n) => !n.hasAttribute('disabled'))
        if (focusable.length === 0) return
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      previous?.focus?.()
    }
  }, [askOpen])

  useEffect(() => {
    if (askOpen && threadRef.current) {
      threadRef.current.scrollTop = threadRef.current.scrollHeight
    }
  }, [askOpen, chat, asking])

  useEffect(() => {
    if (!isOperator || !id) return
    let active = true
    void (async () => {
      try {
        const token = await getToken()
        const data = await apiFetch<{ shareLinks: ShareLink[] }>(`/api/v1/runs/${id}/share-links`, token)
        if (active) setShareLinks(data.shareLinks ?? [])
      } catch {
        if (active) setShareLinks([])
      }
    })()
    return () => { active = false }
  }, [id, isOperator, getToken])

  async function createShareLink() {
    setShareBusy('create')
    setShareError('')
    setShareUrl('')
    try {
      const token = await getToken()
      const data = await apiFetch<{ token: string; shareLink: ShareLink }>(`/api/v1/runs/${id}/share-links`, token, {
        method: 'POST', body: JSON.stringify({ expiresInHours: shareExpiry }),
      })
      setShareUrl(`${window.location.origin}/share/${data.token}`)
      const refreshed = await apiFetch<{ shareLinks: ShareLink[] }>(`/api/v1/runs/${id}/share-links`, token)
      setShareLinks(refreshed.shareLinks ?? [])
      toast('Share link created')
    } catch (e) {
      setShareError(e instanceof Error ? e.message : 'Could not create share link.')
    } finally {
      setShareBusy('')
    }
  }

  async function revokeShareLink(linkID: string) {
    setShareBusy(linkID)
    setShareError('')
    try {
      const token = await getToken()
      await apiFetch(`/api/v1/share-links/${linkID}`, token, { method: 'DELETE' })
      const refreshed = await apiFetch<{ shareLinks: ShareLink[] }>(`/api/v1/runs/${id}/share-links`, token)
      setShareLinks(refreshed.shareLinks ?? [])
      toast('Share link revoked')
    } catch (e) {
      setShareError(e instanceof Error ? e.message : 'Could not revoke share link.')
    } finally {
      setShareBusy('')
    }
  }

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

  // Poll active runs so attempts, logs, events and actions update without a manual refresh.
  useEffect(() => {
    if (!id || !job) return
    const active = ['ready', 'scheduled', 'leased', 'running', 'retry_wait'].includes(job.status)
    if (!active) return
    let stopped = false
    const poll = async () => {
      if (document.hidden) return
      try {
        const token = await getToken()
        const [jobData, actionsData, eventsData, logsData] = await Promise.all([
          apiFetch<{ job: Job; attempts: Attempt[] }>(`/api/v1/jobs/${id}`, token),
          apiFetch<{ actions: Action[] }>(`/api/v1/jobs/${id}/actions`, token),
          apiFetch<{ events: Event[] }>(`/api/v1/jobs/${id}/events`, token),
          apiFetch<{ logs: LogLine[] }>(`/api/v1/jobs/${id}/logs`, token),
        ])
        if (stopped) return
        setJob(jobData.job)
        setAttempts(jobData.attempts ?? [])
        setActions(actionsData.actions ?? [])
        setEvents(eventsData.events ?? [])
        setLogs(logsData.logs ?? [])
      } catch { /* keep the current view on transient polling errors */ }
    }
    const timer = window.setInterval(() => { void poll() }, 1500)
    return () => { stopped = true; window.clearInterval(timer) }
  }, [id, job?.status, getToken])

  async function cancelRun() {
    const ok = await confirm({
      title: 'Cancel this run?',
      description: 'Work that has not finished will stop. The run keeps its logs and attempts.',
      confirmLabel: 'Cancel run',
      tone: 'danger',
    })
    if (!ok) return
    setCancelBusy(true)
    try {
      const token = await getToken()
      await apiFetch(`/api/v1/runs/${id}/cancel`, token, { method: 'POST', body: JSON.stringify({ reason: 'Cancelled from console' }) })
      toast('Run cancelled')
      setReloadTick((n) => n + 1)
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Could not cancel run.', 'error')
    } finally {
      setCancelBusy(false)
    }
  }

  async function replay() {
    setReplaying(true)
    setReplayError('')
    try {
      const token = await getToken()
      await apiFetch(`/api/v1/runs/${id}/replay`, token, { method: 'POST', body: JSON.stringify({ reason: replayReason }) })
      setReplayReason('')
      toast('Run queued for another attempt')
      setReloadTick((n) => n + 1)
    } catch (e) {
      setReplayError(e instanceof Error ? e.message : 'Could not replay run.')
    } finally {
      setReplaying(false)
    }
  }

  async function ask(text?: string) {
    const q = (text ?? question).trim()
    if (!q || asking) return
    voice.stop()
    const history = chat.map((m) => ({ role: m.role, content: m.content }))
    const next = [...chat, { role: 'user' as const, content: q }]
    setChat(next)
    setQuestion('')
    setAsking(true)
    setAskError('')
    try {
      const token = await getToken()
      const data = await apiFetch<Answer>(`/api/v1/runs/${id}/ask`, token, {
        method: 'POST',
        body: JSON.stringify({ question: q, history }),
      })
      setChat([...next, { role: 'assistant', content: data.answer }])
    } catch (e) {
      setChat(chat)
      setQuestion(q)
      setAskError(e instanceof Error ? e.message : 'Could not get an answer.')
    } finally {
      setAsking(false)
    }
  }

  const suggestions = job?.status === 'failed' || job?.status === 'dead_lettered'
    ? ['Why did this run fail?', 'What should I do next?', 'Was anything sent twice?']
    : job?.status === 'succeeded'
      ? ['What happened in this run?', 'How long did it take?', 'Is anything else needed?']
      : ['Is this run stuck?', 'What happens next?', 'Should I check anything?']

  if (loading && !job) return <div className="card"><TableSkeleton rows={5} cols={4} /></div>
  if (error && !job) return <div className="card"><EmptyState icon="alert" title="Could not load run" description={error} action={<Link className="btn" to="/">Back to runs</Link>} /></div>
  if (!job) return <div className="card"><EmptyState icon="runs" title="Run not found" action={<Link className="btn" to="/">Back to runs</Link>} /></div>

  const lastAttempt = attempts[attempts.length - 1]

  return (
    <>
      <div className="crumb back"><Link to="/"><Icon name="arrowLeft" size={13} /> Runs</Link></div>
      <PageHeader title={job.task} status={<StatusChip status={job.status} />}>
        {canOperate && ['ready', 'retry_wait', 'leased', 'held', 'scheduled'].includes(job.status) && (
          <button type="button" className="btn" disabled={cancelBusy} onClick={() => void cancelRun()}><Icon name="stop" size={13} /> {cancelBusy ? 'Cancelling…' : 'Cancel run'}</button>
        )}
        {isOperator && <button type="button" className="btn" onClick={() => setShareOpen(true)}><Icon name="copy" size={13} /> Share</button>}
        {canOperate && <button type="button" className="btn" onClick={() => setAskOpen(true)}><Icon name="assistant" size={14} /> Ask Cadelora</button>}
      </PageHeader>
      {error && <ErrorCallout message={error} onRetry={() => setReloadTick((n) => n + 1)} />}
      <div className="meta-line">
        <span>Run <b className="mono">{shortId(job.id, 12)}</b></span>
        <CopyButton value={job.id} label="Copy run ID" />
        <span className="dot" />
        <span>Last attempt <b>{lastAttempt ? formatDuration(lastAttempt.startedAt, lastAttempt.finishedAt) : '—'}</b></span>
      </div>

      <div className="detail-grid">
        <div className="detail-main">
          <section className="card pad">
            <div className="timeline-head" style={{ marginBottom: 12 }}>
              <h2 style={{ margin: 0 }}>Attempts</h2>
              <span className="muted small">{job.attemptCount} of {job.maxAttempts} used</span>
            </div>
            {attempts.length === 0 ? (
              <EmptyState icon="clock" title="No attempts yet" description="This run is waiting for a worker to pick it up." />
            ) : (
              <div className="timeline">
                {attempts.map((a, index) => (
                  <div className="timeline-item" key={a.id}>
                    <div className="timeline-rail">
                      <div className="timeline-dot">{a.attemptNo}</div>
                      {index < attempts.length - 1 && <div className="timeline-line" />}
                    </div>
                    <div className={`timeline-card ${a.status === 'failed' || a.status === 'lease_expired' ? 'error' : ''}`}>
                      <div className="timeline-head">
                        <div className="timeline-title">Attempt {a.attemptNo} <StatusChip status={a.status} /></div>
                        <span className="muted small">{formatDuration(a.startedAt, a.finishedAt)}</span>
                      </div>
                      <div className="timeline-meta">
                        <span>Worker <span className="mono">{a.workerId || '—'}</span></span>
                        {a.startedAt && <span>Started {formatDateTime(a.startedAt)}</span>}
                        {a.finishedAt && <span>Finished {relativeTime(a.finishedAt)}</span>}
                      </div>
                      {(a.errorClass || a.errorMessage) && (
                        <div className="callout error" style={{ margin: '4px 0 0' }}>
                          <b>{a.errorClass || 'Error'}</b>{a.errorMessage ? `: ${a.errorMessage}` : ''}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {actions.length > 0 && (
            <section className="card pad">
              <div className="timeline-head" style={{ marginBottom: 10 }}>
                <h2 style={{ margin: 0 }}>Actions</h2>
                <Link className="link" to="/actions">Open Actions</Link>
              </div>
              {actions.map((a) => (
                <div className="attempt-row" key={a.id}>
                  <div><b>{a.summary || a.kind}</b><StatusChip status={a.status} /></div>
                  <div className="muted">{a.kind} · {a.resolvedBy ? `resolved by ${a.resolvedBy} ${relativeTime(a.resolvedAt)}` : 'waiting for a decision'}</div>
                </div>
              ))}
            </section>
          )}

          <section className="card pad">
            <div className="tabs" style={{ marginBottom: 12 }} role="tablist" aria-label="Run details" onKeyDown={handleTabKeys}>
              <button type="button" role="tab" id="detail-tab-logs" aria-controls="detail-panel" aria-selected={detailTab === 'logs'} className={`tab ${detailTab === 'logs' ? 'active' : ''}`} onClick={() => setDetailTab('logs')}>Logs<span className="tab-count">{logs.length}</span></button>
              <button type="button" role="tab" id="detail-tab-events" aria-controls="detail-panel" aria-selected={detailTab === 'events'} className={`tab ${detailTab === 'events' ? 'active' : ''}`} onClick={() => setDetailTab('events')}>Events<span className="tab-count">{events.length}</span></button>
              <button type="button" role="tab" id="detail-tab-payload" aria-controls="detail-panel" aria-selected={detailTab === 'payload'} className={`tab ${detailTab === 'payload' ? 'active' : ''}`} onClick={() => setDetailTab('payload')}>Payload</button>
            </div>
            <div role="tabpanel" id="detail-panel" aria-labelledby={`detail-tab-${detailTab}`}>
            {detailTab === 'logs' && (
              logs.length === 0 ? <EmptyState icon="terminal" title="No log lines yet" description="Worker output will appear here as attempts run." /> : (
                <div className="terminal">
                  <div className="terminal-head">
                    <span className="terminal-title"><Icon name="terminal" size={13} /> Run logs</span>
                    <CopyButton value={logs.map((l) => `${formatDateTime(l.createdAt)} ${l.line}`).join('\n')} label="Copy logs" className="btn sm" />
                  </div>
                  <div className="log-lines" style={{ border: 0, borderRadius: 0, maxHeight: 340 }}>
                    {logs.map((l, i) => (
                      <div key={i} className={`log-line ${l.level}`}>
                        <span className="log-time">{new Date(l.createdAt).toLocaleTimeString()}</span>
                        <span>{l.line}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )
            )}
            {detailTab === 'events' && (
              events.length === 0 ? <EmptyState icon="activity" title="No events yet" /> : (
                <div>
                  {events.slice().reverse().map((e) => (
                    <div key={e.id} className="event-row">
                      <span className="mono">{e.type}</span>
                      <span className="muted small" title={formatDateTime(e.createdAt)}>{relativeTime(e.createdAt)}</span>
                    </div>
                  ))}
                </div>
              )
            )}
            {detailTab === 'payload' && (
              <pre className="payload">{JSON.stringify(job.payload ?? {}, null, 2)}</pre>
            )}
            </div>
          </section>
        </div>

        <aside className="detail-side">
          <section className="card pad">
            <h2>Details</h2>
            <dl className="kv">
              <dt>Queue</dt><dd className="mono">{shortId(job.queueId)}</dd>
              <dt>Created</dt><dd title={formatDateTime(job.createdAt)}>{formatDateTime(job.createdAt)}</dd>
              <dt>Updated</dt><dd title={formatDateTime(job.updatedAt)}>{relativeTime(job.updatedAt)}</dd>
            </dl>
          </section>

          {isOperator && (job.status === 'failed' || job.status === 'dead_lettered') && (
            <section className="card pad">
              <h2>Replay run</h2>
              <p className="muted" style={{ marginBottom: 10 }}>Queue this run for another try. It gets a fresh set of attempts.</p>
              {replayError && <div className="callout error" role="alert">{replayError}</div>}
              <label className="field"><span>Reason</span>
                <input className="input" value={replayReason} onChange={(e) => setReplayReason(e.target.value)} placeholder="Fixed the upstream error" />
              </label>
              <button type="button" className="btn primary" style={{ marginTop: 10, width: '100%' }} disabled={replaying || replayReason.trim().length < 4} onClick={() => void replay()}>
                <Icon name="refresh" size={13} /> {replaying ? 'Replaying…' : 'Replay run'}
              </button>
            </section>
          )}

        </aside>
      </div>

      <Modal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        title="Share this run"
        description="Create a read-only status link. Anyone with the link can view this run until it expires."
        width={460}
      >
        {shareError && <div className="callout error" role="alert">{shareError}</div>}
        {shareUrl && (
          <div className="callout success" style={{ marginBottom: 0 }}>
            Copy this link now. It is shown once.
            <div className="key-reveal">
              <code className="code">{shareUrl}</code>
              <CopyButton value={shareUrl} label="Copy share link" className="btn sm" />
            </div>
          </div>
        )}
        <div className="share-controls">
          <label className="field"><span>Expires</span>
            <select className="input" value={shareExpiry} onChange={(e) => setShareExpiry(Number(e.target.value))}>
              <option value={1}>1 hour</option>
              <option value={24}>24 hours</option>
              <option value={168}>7 days</option>
            </select>
          </label>
          <button type="button" className="btn primary" disabled={shareBusy === 'create'} onClick={() => void createShareLink()}>{shareBusy === 'create' ? 'Creating…' : 'Create link'}</button>
        </div>
        {shareLinks.length > 0 && (
          <div className="share-list" style={{ marginTop: 0 }}>
            {shareLinks.map((link) => {
              const revoked = Boolean(link.revokedAt)
              const expired = new Date(link.expiresAt).getTime() < Date.now()
              return (
                <div className="share-row" key={link.id}>
                  <div><div className="mono">{link.prefix}…</div><div className="muted small">{revoked ? 'Revoked' : expired ? 'Expired' : `Expires ${formatDateTime(link.expiresAt)}`}</div></div>
                  {!revoked && !expired && <button type="button" className="btn sm" disabled={shareBusy === link.id} onClick={() => void revokeShareLink(link.id)}>{shareBusy === link.id ? 'Revoking…' : 'Revoke'}</button>}
                </div>
              )
            })}
          </div>
        )}
      </Modal>

      {askOpen && (
        <div className="scrim chat-scrim" onClick={() => setAskOpen(false)} role="presentation">
          <aside ref={drawerRef} className="drawer chat-drawer" role="dialog" aria-modal="true" aria-label="Ask Cadelora" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-head">
              <div><h2>Ask Cadelora</h2><p className="muted">Answers use this run's attempts, logs, actions and usage limits.</p></div>
              <button type="button" className="icon-btn" aria-label="Close Ask Cadelora" onClick={() => setAskOpen(false)}><Icon name="close" size={15} /></button>
            </div>
            <div className="chat-thread" ref={threadRef} aria-live="polite">
              {chat.length === 0 && (
                <div className="chat-empty">
                  <img className="brand-mark" src="/favicon.svg" alt="" />
                  <p>Ask about this run. I can check what happened, why it stopped, and what to do next.</p>
                  <div className="suggestions">
                    {suggestions.map((s) => (
                      <button type="button" key={s} className="suggestion" onClick={() => void ask(s)}>{s}</button>
                    ))}
                  </div>
                </div>
              )}
              {chat.map((m, i) => (
                m.role === 'user' ? (
                  <div className="chat-row user" key={i}><div className="chat-bubble user">{m.content}</div></div>
                ) : (
                  <div className="chat-row assistant" key={i}>
                    <img className="brand-mark" src="/favicon.svg" alt="" />
                    <div className="chat-bubble assistant"><Markdown text={m.content} /></div>
                  </div>
                )
              ))}
              {asking && (
                <div className="chat-row assistant">
                  <img className="brand-mark" src="/favicon.svg" alt="" />
                  <div className="chat-bubble assistant typing">Checking the run<span className="dots"><span>.</span><span>.</span><span>.</span></span></div>
                </div>
              )}
            </div>
            <div className="chat-composer">
              {askError && <div className="callout error" role="alert">{askError}</div>}
              <div className="composer-row">
                <textarea
                  ref={composerRef}
                  aria-label="Message Ask Cadelora"
                  className="input chat-input"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                      e.preventDefault()
                      void ask()
                    }
                  }}
                  placeholder={voice.listening ? 'Listening…' : chat.length ? 'Ask a follow-up…' : 'Ask about this run…'}
                  rows={1}
                />
                <button type="button" className={`icon-btn voice-btn ${voice.listening ? 'listening' : ''}`} aria-label={voice.listening ? 'Stop voice input' : 'Start voice input'} aria-pressed={voice.listening} title={voice.supported ? (voice.listening ? 'Stop voice input' : 'Speak instead of typing') : 'Voice input is not supported in this browser'} disabled={asking || !voice.supported} onClick={voice.toggle}>
                  <Icon name={voice.listening ? 'stop' : 'mic'} size={15} />
                </button>
                <button type="button" className="btn primary send-btn" aria-label="Send message" disabled={asking || !question.trim()} onClick={() => void ask()}>Send</button>
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  )
}
