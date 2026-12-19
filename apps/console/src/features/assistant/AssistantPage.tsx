import { useEffect, useRef, useState } from 'react'
import { useAuth } from '@clerk/react'
import { apiFetch, type GeneralAnswer } from '../../lib/api'
import { Icon, type IconName } from '../../components/ui'
import { PageHeader } from '../../components/Shell'
import { Markdown } from '../../components/Markdown'

const suggestions: { icon: IconName; title: string; prompt: string }[] = [
  { icon: 'play', title: 'Run a task', prompt: 'Run echo on the default queue' },
  { icon: 'activity', title: 'Check failed runs', prompt: 'Show my failed runs' },
  { icon: 'schedules', title: 'Schedule work', prompt: 'Create an hourly schedule for echo' },
  { icon: 'billing', title: 'Usage and spend', prompt: 'Check my usage and spend' },
  { icon: 'sandboxes', title: 'Open a sandbox', prompt: 'List my sandboxes' },
  { icon: 'queues', title: 'Manage queues', prompt: 'Show my queues and their status' },
]

export function AssistantPage() {
  const { getToken } = useAuth()
  const [chat, setChat] = useState<{ role: 'user' | 'assistant'; content: string }[]>([])
  const [message, setMessage] = useState('')
  const [asking, setAsking] = useState(false)
  const [error, setError] = useState('')
  const [pending, setPending] = useState<{ tool: string; arguments: Record<string, unknown>; originalMessage: string } | null>(null)
  const threadRef = useRef<HTMLDivElement>(null)
  const composerRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (threadRef.current) threadRef.current.scrollTop = threadRef.current.scrollHeight
  }, [chat, asking, pending])

  useEffect(() => {
    composerRef.current?.focus()
  }, [])

  async function send(text?: string) {
    const content = (text ?? message).trim()
    if (!content || asking) return
    const history = chat.map((m) => ({ role: m.role, content: m.content }))
    setChat((prev) => [...prev, { role: 'user', content }])
    setMessage('')
    setError('')
    setPending(null)
    setAsking(true)
    try {
      const token = await getToken()
      const data = await apiFetch<GeneralAnswer>('/api/v1/assistant', token, {
        method: 'POST',
        body: JSON.stringify({ message: content, history }),
      })
      setChat((prev) => [...prev, { role: 'assistant', content: data.answer }])
      if (data.pendingConfirmation) setPending({ ...data.pendingConfirmation, originalMessage: content })
    } catch (e) {
      setChat((prev) => prev.slice(0, -1))
      setMessage(content)
      setError(e instanceof Error ? e.message : 'Could not reach the assistant.')
    } finally {
      setAsking(false)
    }
  }

  async function confirmPending() {
    if (!pending || asking) return
    const history = chat.map((m) => ({ role: m.role, content: m.content }))
    setError('')
    setAsking(true)
    try {
      const token = await getToken()
      const data = await apiFetch<GeneralAnswer>('/api/v1/assistant', token, {
        method: 'POST',
        body: JSON.stringify({ message: 'Yes, confirm.', history, confirmedAction: { tool: pending.tool, arguments: pending.arguments } }),
      })
      setPending(null)
      setChat((prev) => [...prev, { role: 'assistant', content: data.answer }])
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not complete the action.')
    } finally {
      setAsking(false)
    }
  }

  function newChat() {
    setChat([])
    setPending(null)
    setError('')
    setMessage('')
    composerRef.current?.focus()
  }

  const hasChat = chat.length > 0

  const composer = (
    <div className="assistant-composer-block">
      {error && <div className="callout error" role="alert">{error}</div>}
      <div className="assistant-composer">
        <textarea
          ref={composerRef}
          aria-label="Message Cadelora Assistant"
          className="assistant-input"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault()
              void send()
            }
          }}
          placeholder="Ask or tell Cadelora what to do…"
          rows={2}
        />
        <div className="assistant-composer-foot">
          <span className="muted small">Enter to send · Shift+Enter for a new line</span>
          <button type="button" className="btn primary assistant-send" aria-label="Send message" disabled={asking || !message.trim()} onClick={() => void send()}>
            <span>Send</span><Icon name="arrowUp" size={14} />
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="assistant-page">
      <PageHeader title="Assistant" subtitle="Ask about runs or tell Cadelora to run tasks, schedules and sandboxes.">
        {hasChat && <button type="button" className="btn sm" disabled={asking} onClick={newChat}>New chat</button>}
      </PageHeader>

      <div className={`assistant-shell ${hasChat ? 'active' : 'empty'}`}>
        {!hasChat ? (
          <div className="assistant-empty">
            <div className="assistant-empty-mark" aria-hidden="true"><Icon name="spark" size={18} /></div>
            <h2>What can I help you run?</h2>
            <p>Ask about a run, or tell me to start work across your queues, schedules and sandboxes.</p>
            {composer}
            <div className="assistant-suggestions">
              {suggestions.map((s) => (
                <button type="button" key={s.prompt} className="assistant-suggestion" onClick={() => void send(s.prompt)}>
                  <Icon name={s.icon} size={16} />
                  <span><b>{s.title}</b><small>{s.prompt}</small></span>
                </button>
              ))}
            </div>
            <p className="assistant-disclaimer">Cadelora can make mistakes. Destructive actions ask for confirmation first.</p>
          </div>
        ) : (
          <>
            <div className="assistant-thread" ref={threadRef} aria-live="polite">
              {chat.map((m, i) => (
                m.role === 'user' ? (
                  <div className="assistant-row user" key={i}><div className="assistant-bubble user">{m.content}</div></div>
                ) : (
                  <div className="assistant-row assistant" key={i}>
                    <div className="assistant-avatar" aria-hidden="true">C</div>
                    <div className="assistant-bubble assistant"><Markdown text={m.content} /></div>
                  </div>
                )
              ))}
              {pending && !asking && (
                <div className="assistant-confirm" role="group" aria-label="Confirm action">
                  <div><b>Confirm this action?</b><span className="muted small">Nothing changes until you confirm.</span></div>
                  <div className="cell-actions">
                    <button type="button" className="btn sm primary" onClick={() => void confirmPending()}>Confirm</button>
                    <button type="button" className="btn sm" onClick={() => setPending(null)}>Cancel</button>
                  </div>
                </div>
              )}
              {asking && (
                <div className="assistant-row assistant">
                  <div className="assistant-avatar" aria-hidden="true">C</div>
                  <div className="assistant-bubble assistant typing">Working on it<span className="dots"><span>.</span><span>.</span><span>.</span></span></div>
                </div>
              )}
            </div>
            <div className="assistant-composer-wrap">
              {composer}
              <p className="assistant-disclaimer">Cadelora can make mistakes. Destructive actions ask for confirmation first.</p>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
