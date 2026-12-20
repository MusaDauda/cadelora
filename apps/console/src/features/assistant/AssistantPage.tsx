import { useEffect, useRef, useState } from 'react'
import { useAuth } from '@clerk/react'
import { apiFetch, type AssistantFile, type GeneralAnswer } from '../../lib/api'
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

type Attachment = { id: string; name: string; mediaType: string; size: number; dataBase64: string }
type ChatItem = { role: 'user' | 'assistant'; content: string; attachments?: Attachment[]; files?: AssistantFile[] }

const maxFiles = 3
const maxFileBytes = 512 * 1024

function formatBytes(n: number) {
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(n < 10240 ? 1 : 0)} KB`
  return `${(n / (1024 * 1024)).toFixed(1)} MB`
}

function fileDataUrl(file: AssistantFile) {
  return `data:${file.mediaType || 'application/octet-stream'};base64,${file.dataBase64}`
}

function decodeBase64Text(base64: string) {
  try {
    const binary = atob(base64)
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0))
    return new TextDecoder().decode(bytes)
  } catch {
    return ''
  }
}

function isTextPreview(file: AssistantFile) {
  const type = (file.mediaType || '').toLowerCase()
  const lower = file.name.toLowerCase()
  if (type.startsWith('text/') || type === 'application/json' || type === 'application/xml' || type === 'application/yaml' || type === 'application/x-yaml') return true
  return ['.txt', '.md', '.markdown', '.csv', '.json', '.yaml', '.yml', '.xml', '.log', '.js', '.ts', '.css', '.sql'].some((ext) => lower.endsWith(ext))
}

function OutputFileCard({ file }: { file: AssistantFile }) {
  const url = fileDataUrl(file)
  const type = (file.mediaType || '').toLowerCase()
  const isImage = type.startsWith('image/')
  const isPdf = type === 'application/pdf'
  const isHtml = type === 'text/html'
  const text = !isImage && !isPdf && !isHtml && isTextPreview(file) ? decodeBase64Text(file.dataBase64) : ''
  const previewText = text.length > 5000 ? `${text.slice(0, 5000)}\n…` : text
  const previewable = isImage || isPdf || isHtml || text !== ''
  return (
    <div className="assistant-file-card">
      <div className="assistant-file-head">
        <span className="assistant-file-icon"><Icon name="file" size={15} /></span>
        <span className="assistant-file-meta">
          <b>{file.name}</b>
          <small>{formatBytes(file.size)} · {file.mediaType || 'file'}</small>
        </span>
        <a className="btn sm assistant-file-download" href={url} download={file.name}><Icon name="download" size={13} /> Download</a>
      </div>
      {previewable && (
        <div className="assistant-file-preview">
          {isImage && <img src={url} alt={`Preview of ${file.name}`} />}
          {isPdf && <iframe title={`Preview of ${file.name}`} src={url} />}
          {isHtml && <iframe title={`Preview of ${file.name}`} sandbox="" srcDoc={decodeBase64Text(file.dataBase64)} />}
          {!isImage && !isPdf && !isHtml && text !== '' && (
            file.name.toLowerCase().endsWith('.md') || file.name.toLowerCase().endsWith('.markdown')
              ? <div className="assistant-file-markdown"><Markdown text={previewText} /></div>
              : <pre>{previewText}</pre>
          )}
        </div>
      )}
    </div>
  )
}

export function AssistantPage() {
  const { getToken } = useAuth()
  const [chat, setChat] = useState<ChatItem[]>([])
  const [message, setMessage] = useState('')
  const [attachments, setAttachments] = useState<Attachment[]>([])
  const [asking, setAsking] = useState(false)
  const [error, setError] = useState('')
  const [pending, setPending] = useState<{ tool: string; arguments: Record<string, unknown>; originalMessage: string } | null>(null)
  const threadRef = useRef<HTMLDivElement>(null)
  const composerRef = useRef<HTMLTextAreaElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (threadRef.current) threadRef.current.scrollTop = threadRef.current.scrollHeight
  }, [chat, asking, pending])

  useEffect(() => {
    composerRef.current?.focus()
  }, [])

  function historyForRequest() {
    return chat.map((m) => ({
      role: m.role,
      content: m.role === 'user' && m.attachments?.length
        ? `${m.content}\n[Attached files: ${m.attachments.map((a) => a.name).join(', ')}]`
        : m.content,
    }))
  }

  async function addFiles(list: FileList | null) {
    if (!list || list.length === 0) return
    setError('')
    const incoming = Array.from(list)
    if (attachments.length + incoming.length > maxFiles) {
      setError(`Attach at most ${maxFiles} files per message.`)
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }
    const tooBig = incoming.find((f) => f.size > maxFileBytes)
    if (tooBig) {
      setError(`${tooBig.name} is larger than 512 KB.`)
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }
    try {
      const next = await Promise.all(incoming.map((file) => new Promise<Attachment>((resolve, reject) => {
        const reader = new FileReader()
        reader.onerror = () => reject(new Error(`Could not read ${file.name}.`))
        reader.onload = () => {
          const result = String(reader.result || '')
          const comma = result.indexOf(',')
          if (comma < 0) { reject(new Error(`Could not read ${file.name}.`)); return }
          resolve({
            id: `${file.name}-${file.size}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            name: file.name, mediaType: file.type || 'application/octet-stream', size: file.size,
            dataBase64: result.slice(comma + 1),
          })
        }
        reader.readAsDataURL(file)
      })))
      setAttachments((prev) => [...prev, ...next])
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not attach that file.')
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  async function send(text?: string) {
    const typed = (text ?? message).trim()
    if ((!typed && attachments.length === 0) || asking) return
    const content = typed || 'Please review the attached file.'
    const outgoingAttachments = attachments
    const history = historyForRequest()
    setChat((prev) => [...prev, { role: 'user', content, attachments: outgoingAttachments }])
    setMessage('')
    setAttachments([])
    setError('')
    setPending(null)
    setAsking(true)
    try {
      const token = await getToken()
      const data = await apiFetch<GeneralAnswer>('/api/v1/assistant', token, {
        method: 'POST',
        body: JSON.stringify({
          message: content, history,
          attachments: outgoingAttachments.map((a) => ({ name: a.name, mediaType: a.mediaType, dataBase64: a.dataBase64 })),
        }),
      })
      setChat((prev) => [...prev, { role: 'assistant', content: data.answer, files: data.files ?? [] }])
      if (data.pendingConfirmation) setPending({ ...data.pendingConfirmation, originalMessage: content })
    } catch (e) {
      setChat((prev) => prev.slice(0, -1))
      setMessage(typed)
      setAttachments(outgoingAttachments)
      setError(e instanceof Error ? e.message : 'Could not reach the assistant.')
    } finally {
      setAsking(false)
    }
  }

  async function confirmPending() {
    if (!pending || asking) return
    const history = historyForRequest()
    setError('')
    setAsking(true)
    try {
      const token = await getToken()
      const data = await apiFetch<GeneralAnswer>('/api/v1/assistant', token, {
        method: 'POST',
        body: JSON.stringify({ message: 'Yes, confirm.', history, confirmedAction: { tool: pending.tool, arguments: pending.arguments } }),
      })
      setPending(null)
      setChat((prev) => [...prev, { role: 'assistant', content: data.answer, files: data.files ?? [] }])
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
    setAttachments([])
    composerRef.current?.focus()
  }

  const hasChat = chat.length > 0

  const composer = (
    <div className="assistant-composer-block">
      {error && <div className="callout error" role="alert">{error}</div>}
      <div className="assistant-composer">
        {attachments.length > 0 && (
          <div className="assistant-attachments" aria-label="Attached files">
            {attachments.map((a) => (
              <span className="assistant-attachment-chip" key={a.id}>
                <Icon name="file" size={13} />
                <span className="assistant-attachment-name">{a.name}</span>
                <small>{formatBytes(a.size)}</small>
                <button type="button" aria-label={`Remove ${a.name}`} onClick={() => setAttachments((prev) => prev.filter((x) => x.id !== a.id))}><Icon name="close" size={12} /></button>
              </span>
            ))}
          </div>
        )}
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
          <div className="assistant-composer-tools">
            <input ref={fileInputRef} type="file" multiple hidden onChange={(e) => void addFiles(e.target.files)} />
            <button type="button" className="icon-btn assistant-attach-btn" aria-label="Attach files" title="Attach files (max 3, 512 KB each)" disabled={asking || attachments.length >= maxFiles} onClick={() => fileInputRef.current?.click()}>
              <Icon name="paperclip" size={15} />
            </button>
            <span className="muted small assistant-hint">Enter to send · Shift+Enter for a new line</span>
          </div>
          <button type="button" className="btn primary assistant-send" aria-label="Send message" disabled={asking || (!message.trim() && attachments.length === 0)} onClick={() => void send()}>
            <span>Send</span><Icon name="arrowUp" size={14} />
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="assistant-page">
      <PageHeader title="Assistant">
        {hasChat && <button type="button" className="btn sm" disabled={asking} onClick={newChat}>New chat</button>}
      </PageHeader>

      <div className={`assistant-shell ${hasChat ? 'active' : 'welcome'}`}>
        {!hasChat ? (
          <div className="assistant-empty">
            <div className="assistant-empty-mark" aria-hidden="true"><Icon name="assistant" size={18} /></div>
            <h2>What can I help you run?</h2>
            <p>Ask about a run, attach a file, or tell me to start work across your queues, schedules and sandboxes.</p>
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
                  <div className="assistant-row user" key={i}>
                    <div className="assistant-bubble user">
                      {m.attachments && m.attachments.length > 0 && (
                        <div className="assistant-user-files">
                          {m.attachments.map((a) => {
                            const isImage = a.mediaType.startsWith('image/')
                            return (
                              <div className="assistant-user-file" key={a.id}>
                                {isImage ? <img src={`data:${a.mediaType};base64,${a.dataBase64}`} alt="" /> : <Icon name="file" size={13} />}
                                <span>{a.name}</span>
                                <small>{formatBytes(a.size)}</small>
                              </div>
                            )
                          })}
                        </div>
                      )}
                      {m.content}
                    </div>
                  </div>
                ) : (
                  <div className="assistant-row assistant" key={i}>
                    <img className="brand-mark" src="/favicon.svg" alt="" />
                    <div className="assistant-bubble assistant">
                      <Markdown text={m.content} />
                      {m.files && m.files.length > 0 && (
                        <div className="assistant-files">
                          {m.files.map((f, idx) => <OutputFileCard key={`${f.name}-${idx}`} file={f} />)}
                        </div>
                      )}
                    </div>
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
                  <img className="brand-mark" src="/favicon.svg" alt="" />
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
