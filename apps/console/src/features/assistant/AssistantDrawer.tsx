import { useEffect, useRef, useState } from 'react'
import { useAuth } from '@clerk/react'
import { apiFetch, type GeneralAnswer } from '../../lib/api'
import { Icon } from '../../components/ui'
import { Markdown } from '../../components/Markdown'

const suggestions = [
  'Run echo on the default queue',
  'Show my failed runs',
  'Create an hourly schedule for echo',
  'Check my usage and spend',
  'List my sandboxes',
]

export function AssistantDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { getToken } = useAuth()
  const [chat, setChat] = useState<{ role: 'user' | 'assistant'; content: string }[]>([])
  const [message, setMessage] = useState('')
  const [asking, setAsking] = useState(false)
  const [error, setError] = useState('')
  const threadRef = useRef<HTMLDivElement>(null)
  const drawerRef = useRef<HTMLElement>(null)
  const composerRef = useRef<HTMLTextAreaElement>(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  const [pending, setPending] = useState<{ tool: string; arguments: Record<string, unknown>; originalMessage: string } | null>(null)

  useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    composerRef.current?.focus()
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        closeRef.current()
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
  }, [open])

  useEffect(() => {
    if (open && threadRef.current) {
      threadRef.current.scrollTop = threadRef.current.scrollHeight
    }
  }, [open, chat, asking])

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
      if (data.pendingConfirmation) {
        setPending({ ...data.pendingConfirmation, originalMessage: content })
      }
      const changed = (data.toolsUsed ?? []).some((t) => !/^(list_|get_|preview_|wait_)/.test(t.tool))
      if (changed) window.dispatchEvent(new Event('cadelora:refresh'))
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
      window.dispatchEvent(new Event('cadelora:refresh'))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not complete the action.')
    } finally {
      setAsking(false)
    }
  }

  if (!open) return null

  return (
    <div className="scrim" onClick={onClose} role="presentation">
      <aside ref={drawerRef} className="drawer chat-drawer" role="dialog" aria-modal="true" aria-label="Cadelora Assistant" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-head">
          <div>
            <h2>Cadelora Assistant</h2>
            <p className="muted">Run tasks, check runs, and manage the workspace in plain English.</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {chat.length > 0 && (
              <button type="button" className="btn sm" disabled={asking} onClick={() => { setChat([]); setError(''); setMessage(''); setPending(null) }}>New chat</button>
            )}
            <button type="button" className="icon-btn" aria-label="Close Cadelora Assistant" onClick={onClose}><Icon name="close" size={15} /></button>
          </div>
        </div>
        <div className="chat-thread" ref={threadRef} aria-live="polite">
          {chat.length === 0 && (
            <div className="chat-empty">
              <div className="chat-mark">C</div>
              <p>Ask me to run a task, check a run, create a schedule, or manage a sandbox.</p>
              <div className="suggestions">
                {suggestions.map((s) => (
                  <button type="button" key={s} className="suggestion" onClick={() => void send(s)}>{s}</button>
                ))}
              </div>
            </div>
          )}
          {chat.map((m, i) => (
            m.role === 'user' ? (
              <div className="chat-row user" key={i}><div className="chat-bubble user">{m.content}</div></div>
            ) : (
              <div className="chat-row assistant" key={i}>
                <div className="chat-mark small">C</div>
                <div className="chat-bubble assistant"><Markdown text={m.content} /></div>
              </div>
            )
          ))}
          {pending && !asking && (
            <div className="chat-confirm" role="group" aria-label="Confirm action">
              <span>Confirm this action?</span>
              <div className="cell-actions">
                <button type="button" className="btn sm primary" onClick={() => void confirmPending()}>Confirm</button>
                <button type="button" className="btn sm" onClick={() => setPending(null)}>Cancel</button>
              </div>
            </div>
          )}
          {asking && (
            <div className="chat-row assistant">
              <div className="chat-mark small">C</div>
              <div className="chat-bubble assistant typing">Working on it<span className="dots"><span>.</span><span>.</span><span>.</span></span></div>
            </div>
          )}
        </div>
        <div className="chat-composer">
          {error && <div className="callout error" role="alert">{error}</div>}
          <div className="composer-row">
            <textarea
              ref={composerRef}
              aria-label="Message Cadelora Assistant"
              className="input chat-input"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault()
                  void send()
                }
              }}
              placeholder={chat.length ? 'Ask a follow-up…' : 'Ask or tell Cadelora what to do…'}
              rows={1}
            />
            <button type="button" className="btn primary send-btn" aria-label="Send message" disabled={asking || !message.trim()} onClick={() => void send()}>Send</button>
          </div>
        </div>
      </aside>
    </div>
  )
}
