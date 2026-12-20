import { useEffect, useRef, useState } from 'react'
import { useAuth } from '@clerk/react'
import { apiFetch, type AssistantConversation, type AssistantConversationSummary, type AssistantFile, type GeneralAnswer } from '../../lib/api'
import { Icon, relativeTime, type IconName } from '../../components/ui'
import { PageHeader } from '../../components/Shell'
import { Markdown } from '../../components/Markdown'
import { useVoiceInput } from '../../lib/voice'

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
type QueuedMessage = { id: string; content: string; attachments: Attachment[] }

const maxFiles = 3
const maxFileBytes = 5 * 1024 * 1024

function formatBytes(n: number) {
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(n < 10240 ? 1 : 0)} KB`
  return `${(n / (1024 * 1024)).toFixed(1)} MB`
}

function fileDataUrl(file: AssistantFile) {
  return `data:${file.mediaType || 'application/octet-stream'};base64,${file.dataBase64}`
}

function stripMarkdown(text: string) {
  return text
    .replace(/```[\s\S]*?```/g, ' code block omitted. ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_~|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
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
  const isAudio = type.startsWith('audio/') || /\.(mp3|wav|m4a|ogg|flac)$/i.test(file.name)
  const isVideo = type.startsWith('video/') || /\.(mp4|webm|mov)$/i.test(file.name)
  const text = !isImage && !isPdf && !isHtml && !isAudio && !isVideo && isTextPreview(file) ? decodeBase64Text(file.dataBase64) : ''
  const previewText = text.length > 5000 ? `${text.slice(0, 5000)}\n…` : text
  const previewable = isImage || isPdf || isHtml || isAudio || isVideo || text !== ''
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
          {isAudio && <audio controls src={url} aria-label={`Play ${file.name}`} />}
          {isVideo && <video controls src={url} aria-label={`Play ${file.name}`} />}
          {!isImage && !isPdf && !isHtml && !isAudio && !isVideo && text !== '' && (
            file.name.toLowerCase().endsWith('.md') || file.name.toLowerCase().endsWith('.markdown')
              ? <div className="assistant-file-markdown"><Markdown text={previewText} /></div>
              : <pre>{previewText}</pre>
          )}
        </div>
      )}
    </div>
  )
}

function AssistantFiles({ files }: { files: AssistantFile[] }) {
  const [active, setActive] = useState(0)
  useEffect(() => { setActive(0) }, [files])
  if (files.length === 1) return <div className="assistant-files"><OutputFileCard file={files[0]} /></div>
  const current = files[Math.min(active, files.length - 1)]
  return (
    <div className="assistant-files">
      <div className="assistant-file-tabs" role="tablist" aria-label="Output files">
        {files.map((f, i) => (
          <button type="button" role="tab" aria-selected={i === active} key={`${f.name}-${i}`} className={`assistant-file-tab ${i === active ? 'active' : ''}`} onClick={() => setActive(i)}>
            <Icon name="file" size={12} /> {f.name}
          </button>
        ))}
      </div>
      <OutputFileCard file={current} />
    </div>
  )
}

export function AssistantPage() {
  const { getToken } = useAuth()
  const [chat, setChatRaw] = useState<ChatItem[]>([])
  const chatRef = useRef<ChatItem[]>([])
  function setChat(next: ChatItem[] | ((prev: ChatItem[]) => ChatItem[])) {
    const value = typeof next === 'function' ? (next as (prev: ChatItem[]) => ChatItem[])(chatRef.current) : next
    chatRef.current = value
    setChatRaw(value)
  }
  const [message, setMessage] = useState('')
  const [attachments, setAttachments] = useState<Attachment[]>([])
  const [asking, setAskingRaw] = useState(false)
  const askingRef = useRef(false)
  function setAsking(value: boolean) { askingRef.current = value; setAskingRaw(value) }
  const [queue, setQueueRaw] = useState<QueuedMessage[]>([])
  const queueRef = useRef<QueuedMessage[]>([])
  function setQueue(next: QueuedMessage[]) { queueRef.current = next; setQueueRaw(next) }
  const [error, setError] = useState('')
  const [pending, setPending] = useState<{ tool: string; arguments: Record<string, unknown>; originalMessage: string } | null>(null)
  const [composerCollapsed, setComposerCollapsed] = useState(false)
  const [voiceMode, setVoiceMode] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const [conversations, setConversations] = useState<AssistantConversationSummary[]>([])
  const [conversationId, setConversationId] = useState<string | null>(null)
  const [historyOpen, setHistoryOpen] = useState(() => (typeof window === 'undefined' ? true : window.innerWidth >= 960))
  const conversationIdRef = useRef<string | null>(null)
  const threadRef = useRef<HTMLDivElement>(null)
  const composerRef = useRef<HTMLTextAreaElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const lastScrollRef = useRef(0)
  const voiceModeRef = useRef(false)
  const voice = useVoiceInput({
    value: message, onChange: setMessage,
    onError: (msg) => { setError(msg); if (voiceModeRef.current) { setVoiceMode(false); voiceModeRef.current = false; setSpeaking(false) } },
    autoSubmit: voiceMode,
    onSubmit: (text) => { void send(text, { fromVoice: true }) },
  })

  useEffect(() => () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel()
  }, [])

  useEffect(() => {
    let cancelled = false
    async function boot() {
      try {
        const token = await getToken()
        const data = await apiFetch<{ conversations: AssistantConversationSummary[] }>('/api/v1/assistant/conversations', token)
        if (cancelled) return
        const list = data.conversations ?? []
        setConversations(list)
        if (list.length > 0) await openConversation(list[0].id, token)
      } catch { /* history is optional */ }
    }
    void boot()
    return () => { cancelled = true }
  }, [])

  async function refreshConversations() {
    try {
      const token = await getToken()
      const data = await apiFetch<{ conversations: AssistantConversationSummary[] }>('/api/v1/assistant/conversations', token)
      setConversations(data.conversations ?? [])
    } catch { /* ignore */ }
  }

  async function openConversation(id: string, existingToken?: string | null) {
    if (voiceModeRef.current) stopVoiceMode()
    try {
      const token = existingToken ?? await getToken()
      const data = await apiFetch<{ conversation: AssistantConversation }>(`/api/v1/assistant/conversations/${encodeURIComponent(id)}`, token)
      const msgs: ChatItem[] = (data.conversation.messages ?? [])
        .filter((m) => m.role === 'user' || m.role === 'assistant')
        .map((m) => ({ role: m.role, content: m.content }))
      setChat(msgs)
      conversationIdRef.current = data.conversation.id
      setConversationId(data.conversation.id)
      setQueue([])
      setPending(null)
      setError('')
      if (typeof window !== 'undefined' && window.innerWidth < 960) setHistoryOpen(false)
      requestAnimationFrame(() => { if (threadRef.current) threadRef.current.scrollTop = threadRef.current.scrollHeight })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load that conversation.')
    }
  }

  function speakAndResume(text: string, resume: boolean): Promise<void> {
    return new Promise((resolve) => {
      const finish = () => {
        setSpeaking(false)
        if (resume && voiceModeRef.current) voice.start()
        resolve()
      }
      if (typeof window === 'undefined' || !('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
        finish()
        return
      }
      window.speechSynthesis.cancel()
      const clean = stripMarkdown(text).slice(0, 4000)
      if (!clean) { finish(); return }
      const utterance = new SpeechSynthesisUtterance(clean)
      utterance.lang = navigator.language || 'en-US'
      utterance.rate = 1
      utterance.onend = finish
      utterance.onerror = finish
      setSpeaking(true)
      window.speechSynthesis.speak(utterance)
    })
  }

  function startVoiceMode() {
    if (!voice.supported) {
      setError('Voice conversation is not supported in this browser. Try Chrome or Edge.')
      return
    }
    setError('')
    setVoiceMode(true)
    voiceModeRef.current = true
    setComposerCollapsed(false)
    voice.start()
  }

  function stopVoiceMode() {
    setVoiceMode(false)
    voiceModeRef.current = false
    voice.stop()
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel()
    setSpeaking(false)
  }

  useEffect(() => {
    if (threadRef.current) threadRef.current.scrollTop = threadRef.current.scrollHeight
  }, [chat, asking, pending])

  useEffect(() => {
    composerRef.current?.focus()
  }, [])

  function historyForRequest() {
    return chatRef.current.map((m) => ({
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
      setError(`${tooBig.name} is larger than 5 MB.`)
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

  async function send(text?: string, opts?: { fromVoice?: boolean }) {
    const typed = (text ?? message).trim()
    if (!typed && attachments.length === 0) return
    if (!opts?.fromVoice) voice.stop()
    setComposerCollapsed(false)
    const content = typed || 'Please review the attached file.'
    const outgoingAttachments = attachments
    setMessage('')
    setAttachments([])
    setError('')
    setQueue([...queueRef.current, { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, content, attachments: outgoingAttachments }])
  }

  async function runTurn(item: QueuedMessage) {
    setAsking(true)
    const history = historyForRequest()
    setChat((prev) => [...prev, { role: 'user', content: item.content, attachments: item.attachments }])
    setError('')
    setPending(null)
    try {
      const token = await getToken()
      const data = await apiFetch<GeneralAnswer>('/api/v1/assistant', token, {
        method: 'POST',
        body: JSON.stringify({
          message: item.content, history,
          conversationId: conversationIdRef.current || undefined,
          attachments: item.attachments.map((a) => ({ name: a.name, mediaType: a.mediaType, dataBase64: a.dataBase64 })),
        }),
      })
      setChat((prev) => [...prev, { role: 'assistant', content: data.answer, files: data.files ?? [] }])
      if (data.conversationId) { conversationIdRef.current = data.conversationId; setConversationId(data.conversationId); void refreshConversations() }
      if (data.pendingConfirmation) setPending({ ...data.pendingConfirmation, originalMessage: item.content })
      if (voiceModeRef.current) {
        await speakAndResume(data.answer, !data.pendingConfirmation && queueRef.current.length === 0)
      }
    } catch (e) {
      setChat((prev) => prev.slice(0, -1))
      setMessage((prev) => prev || item.content)
      setAttachments((prev) => prev.length ? prev : item.attachments)
      setError(e instanceof Error ? e.message : 'Could not reach the assistant.')
      if (voiceModeRef.current) stopVoiceMode()
    } finally {
      setAsking(false)
    }
  }

  useEffect(() => {
    if (asking || pending || queue.length === 0) return
    const [next, ...rest] = queueRef.current
    setQueue(rest)
    void runTurn(next)
  }, [asking, pending, queue])

  function removeQueued(id: string) {
    setQueue(queueRef.current.filter((q) => q.id !== id))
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
        body: JSON.stringify({ message: 'Yes, confirm.', history, conversationId: conversationIdRef.current || undefined, confirmedAction: { tool: pending.tool, arguments: pending.arguments } }),
      })
      setPending(null)
      setChat((prev) => [...prev, { role: 'assistant', content: data.answer, files: data.files ?? [] }])
      if (data.conversationId) { conversationIdRef.current = data.conversationId; setConversationId(data.conversationId); void refreshConversations() }
      if (voiceModeRef.current) await speakAndResume(data.answer, queueRef.current.length === 0)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not complete the action.')
    } finally {
      setAsking(false)
    }
  }

  function newChat() {
    if (voiceModeRef.current) stopVoiceMode()
    voice.stop()
    setChat([])
    setQueue([])
    conversationIdRef.current = null
    setConversationId(null)
    setPending(null)
    setError('')
    setMessage('')
    setAttachments([])
    setComposerCollapsed(false)
    composerRef.current?.focus()
  }

  function handleThreadScroll() {
    const el = threadRef.current
    if (!el) return
    const scrollingUp = el.scrollTop < lastScrollRef.current - 6
    const awayFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight > 100
    if (scrollingUp && awayFromBottom && !composerCollapsed) {
      if (!voiceModeRef.current) voice.stop()
      setComposerCollapsed(true)
    }
    lastScrollRef.current = el.scrollTop
  }

  function expandComposer() {
    setComposerCollapsed(false)
    requestAnimationFrame(() => composerRef.current?.focus())
  }

  const hasChat = chat.length > 0

  const composer = (
    <div className="assistant-composer-block">
      {queue.length > 0 && (
        <div className="assistant-queue" aria-label="Queued messages">
          <span className="assistant-queue-label">Queued{asking ? ' · steering' : ''}</span>
          {queue.map((q) => (
            <span className="assistant-queue-item" key={q.id}>
              <span>{q.content.length > 64 ? q.content.slice(0, 64) + '…' : q.content}</span>
              <button type="button" aria-label="Remove queued message" onClick={() => removeQueued(q.id)}><Icon name="close" size={12} /></button>
            </span>
          ))}
        </div>
      )}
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
            <input ref={fileInputRef} type="file" multiple hidden accept=".txt,.md,.markdown,.csv,.json,.yaml,.yml,.xml,.html,.htm,.svg,.log,.js,.ts,.tsx,.jsx,.go,.py,.rb,.sh,.sql,.css,.pdf,.docx,.xlsx,.pptx,.png,.jpg,.jpeg,.gif,.webp,.mp3,.wav,.m4a,.ogg,.flac,.mp4,.webm,.mov,text/*,image/*,audio/*,video/*,application/json,application/pdf" onChange={(e) => void addFiles(e.target.files)} />
            <button type="button" className="icon-btn assistant-attach-btn" aria-label="Attach files" title="Attach files (max 3, 5 MB each)" disabled={asking || attachments.length >= maxFiles} onClick={() => fileInputRef.current?.click()}>
              <Icon name="paperclip" size={15} />
            </button>
            <button type="button" className={`icon-btn assistant-mic-btn ${voiceMode ? 'listening' : ''}`} aria-label={voiceMode ? 'Stop voice conversation' : 'Start voice conversation'} aria-pressed={voiceMode} title={voice.supported ? (voiceMode ? 'Stop voice conversation' : 'Talk to the assistant with your voice') : 'Voice conversation is not supported in this browser'} disabled={!voice.supported || (asking && !voiceMode)} onClick={voiceMode ? stopVoiceMode : startVoiceMode}>
              <Icon name={voiceMode ? 'stop' : 'mic'} size={15} />
            </button>
            {(voice.listening || speaking || (voiceMode && asking)) ? (
              <span className="assistant-listening" role="status"><span className="voice-dot" aria-hidden="true" />{speaking ? 'Speaking…' : asking ? 'Thinking…' : 'Listening…'}</span>
            ) : (
              <span className="muted small assistant-hint">Enter to send · Shift+Enter for a new line</span>
            )}
          </div>
          <div className="assistant-composer-actions">
            {hasChat && (
              <button type="button" className="icon-btn assistant-collapse-btn" aria-label="Collapse composer" title="Collapse composer to see more chat" onClick={() => { voice.stop(); setComposerCollapsed(true) }}>
                <Icon name="chevronDown" size={15} />
              </button>
            )}
            <button type="button" className="btn primary assistant-send" aria-label={asking || queue.length > 0 ? "Queue message" : "Send message"} disabled={!message.trim() && attachments.length === 0} onClick={() => void send()}>
              <span>{asking || queue.length > 0 ? 'Queue' : 'Send'}</span><Icon name="arrowUp" size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <div className="assistant-page">
      <PageHeader title="Assistant">
        <div className="assistant-head-actions">
          <button type="button" className="btn sm" aria-expanded={historyOpen} onClick={() => setHistoryOpen((v) => !v)}>
            <Icon name="clock" size={14} /> History{conversations.length > 0 ? ` (${conversations.length})` : ''}
          </button>
          {hasChat && <button type="button" className="btn sm" disabled={asking} onClick={newChat}>New chat</button>}
        </div>
      </PageHeader>

      <div className="assistant-workspace">
        {historyOpen && <button type="button" className="assistant-history-scrim" aria-label="Close conversation history" onClick={() => setHistoryOpen(false)} />}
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
            <div className="assistant-thread" ref={threadRef} aria-live="polite" onScroll={handleThreadScroll}>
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
                      {m.files && m.files.length > 0 && <AssistantFiles files={m.files} />}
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
              {composerCollapsed ? (
                <>
                  {error && <div className="callout error" role="alert">{error}</div>}
                  <button type="button" className="assistant-composer-collapsed" onClick={expandComposer} aria-label="Expand message composer">
                    <Icon name={voice.listening ? 'mic' : 'assistant'} size={15} />
                    <span>{speaking ? 'Speaking…' : asking ? (queue.length > 0 ? `Thinking… ${queue.length} queued` : 'Thinking…') : voice.listening ? 'Listening…' : queue.length > 0 ? `${queue.length} queued` : 'Message Cadelora…'}</span>
                    <Icon name="chevronUp" size={15} />
                  </button>
                </>
              ) : composer}
            </div>
          </>
        )}
      </div>

      <aside className={`assistant-history-panel ${historyOpen ? 'open' : ''}`} aria-label="Conversation history">
        <div className="assistant-history-head">
          <b>Conversations</b>
          <button type="button" className="icon-btn" aria-label="Collapse conversation history" onClick={() => setHistoryOpen(false)}><Icon name="chevronRight" size={15} /></button>
        </div>
        {conversations.length === 0 ? (
          <p className="muted small">No saved conversations yet. Start chatting and it will be saved here.</p>
        ) : (
          <div className="assistant-history-list">
            {conversations.map((c) => (
              <button type="button" key={c.id} className={`assistant-history-item ${conversationId === c.id ? 'active' : ''}`} onClick={() => void openConversation(c.id)}>
                <span>{c.title}</span>
                <small>{relativeTime(c.updatedAt)}</small>
              </button>
            ))}
          </div>
        )}
      </aside>
      {!historyOpen && (
        <button type="button" className="assistant-history-rail" aria-label="Open conversation history" onClick={() => setHistoryOpen(true)}>
          <Icon name="clock" size={15} /><span>History</span>
        </button>
      )}
      </div>
    </div>
  )
}
