import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

export type IconName =
  | 'runs' | 'actions' | 'schedules' | 'batches' | 'queues' | 'workers' | 'artifacts' | 'sandboxes'
  | 'notifications' | 'billing' | 'settings' | 'audit' | 'search' | 'bell' | 'sun' | 'moon'
  | 'menu' | 'close' | 'plus' | 'refresh' | 'copy' | 'check' | 'chevronDown' | 'chevronRight'
  | 'chevronLeft' | 'more' | 'external' | 'book' | 'activity' | 'terminal' | 'play' | 'pause'
  | 'stop' | 'trash' | 'alert' | 'clock' | 'lock' | 'key' | 'download' | 'arrowLeft' | 'filter'
  | 'spark' | 'box' | 'zap' | 'info' | 'layers' | 'eye' | 'upload' | 'arrowUp'

const iconPaths: Record<IconName, ReactNode> = {
  runs: <><circle cx="12" cy="12" r="9" /><path d="M10 8.5l6 3.5-6 3.5z" /></>,
  actions: <><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M8.5 12l2.5 2.5 4.5-5" /></>,
  schedules: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M8 3v4M16 3v4M3 10h18" /></>,
  batches: <><path d="M12 3l9 5-9 5-9-5z" /><path d="M3 12l9 5 9-5M3 16l9 5 9-5" /></>,
  queues: <><path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01" /></>,
  workers: <><rect x="4" y="4" width="16" height="16" rx="2" /><rect x="9" y="9" width="6" height="6" rx="1" /><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3" /></>,
  artifacts: <><path d="M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9z" /><path d="M14 3v6h6M8 13h8M8 17h6" /></>,
  sandboxes: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M7 9l3 3-3 3M13 15h4" /></>,
  notifications: <><path d="M18 8a6 6 0 10-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
  billing: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 10h18M7 15h3" /></>,
  settings: <><path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3" /><circle cx="4" cy="12" r="2" /><circle cx="12" cy="10" r="2" /><circle cx="20" cy="16" r="2" /></>,
  audit: <><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" /><path d="M9 12l2 2 4-4" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></>,
  bell: <><path d="M18 8a6 6 0 10-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
  moon: <><path d="M21 12.8A9 9 0 1111.2 3 7 7 0 0021 12.8z" /></>,
  menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
  close: <><path d="M6 6l12 12M18 6L6 18" /></>,
  plus: <><path d="M12 5v14M5 12h14" /></>,
  refresh: <><path d="M21 12a9 9 0 11-2.64-6.36" /><path d="M21 3v6h-6" /></>,
  copy: <><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V6a2 2 0 012-2h9" /></>,
  check: <><path d="M20 6L9 17l-5-5" /></>,
  chevronDown: <><path d="M6 9l6 6 6-6" /></>,
  chevronRight: <><path d="M9 6l6 6-6 6" /></>,
  chevronLeft: <><path d="M15 6l-6 6 6 6" /></>,
  more: <><circle cx="5" cy="12" r="1" fill="currentColor" stroke="none" /><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" /><circle cx="19" cy="12" r="1" fill="currentColor" stroke="none" /></>,
  external: <><path d="M14 3h7v7M10 14L21 3" /><path d="M21 14v5a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h5" /></>,
  book: <><path d="M2 4h6a4 4 0 014 4v12a3 3 0 00-3-3H2z" /><path d="M22 4h-6a4 4 0 00-4 4v12a3 3 0 013-3h7z" /></>,
  activity: <><path d="M3 12h4l3-8 4 16 3-8h4" /></>,
  terminal: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M7 9l3 3-3 3M13 15h4" /></>,
  play: <><path d="M8 5l11 7-11 7z" /></>,
  pause: <><rect x="6" y="4" width="4" height="16" rx="1" /><rect x="14" y="4" width="4" height="16" rx="1" /></>,
  stop: <><rect x="6" y="6" width="12" height="12" rx="2" /></>,
  trash: <><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" /></>,
  alert: <><path d="M10.3 3.9L2.8 17a2 2 0 001.7 3h15a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z" /><path d="M12 9v4M12 17h.01" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  lock: <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 018 0v3" /></>,
  key: <><circle cx="8" cy="15" r="4" /><path d="M11 12l9-9M17 6l3 3M14 9l2 2" /></>,
  download: <><path d="M12 3v12M7 10l5 5 5-5M4 21h16" /></>,
  arrowLeft: <><path d="M19 12H5M11 6l-6 6 6 6" /></>,
  filter: <><path d="M3 5h18l-7 8v6l-4 2v-8z" /></>,
  spark: <><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" /><path d="M19 3v4M21 5h-4" /></>,
  box: <><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" /><path d="M4 7.5l8 4.5 8-4.5M12 12v9" /></>,
  zap: <><path d="M13 2L4 14h7l-1 8 9-12h-7z" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></>,
  layers: <><path d="M12 3l9 5-9 5-9-5z" /><path d="M3 12l9 5 9-5M3 16l9 5 9-5" /></>,
  eye: <><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  upload: <><path d="M12 16V4M7 9l5-5 5 5M4 20h16" /></>,
  arrowUp: <><path d="M12 19V5M6 11l6-6 6 6" /></>,
}

export function Icon({ name, size = 16, className }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {iconPaths[name]}
    </svg>
  )
}

const statusMap: Record<string, { tone: string; icon: IconName }> = {
  succeeded: { tone: 'success', icon: 'check' }, applied: { tone: 'success', icon: 'check' },
  active: { tone: 'success', icon: 'check' }, completed: { tone: 'success', icon: 'check' },
  delivered: { tone: 'success', icon: 'check' }, available: { tone: 'success', icon: 'check' },
  failed: { tone: 'failed', icon: 'alert' }, dead_lettered: { tone: 'failed', icon: 'alert' },
  dead: { tone: 'failed', icon: 'alert' }, completed_with_failures: { tone: 'failed', icon: 'alert' },
  error: { tone: 'failed', icon: 'alert' },
  running: { tone: 'running', icon: 'refresh' }, leased: { tone: 'running', icon: 'refresh' },
  sending: { tone: 'running', icon: 'refresh' }, pausing: { tone: 'running', icon: 'refresh' },
  resuming: { tone: 'running', icon: 'refresh' }, stopping: { tone: 'running', icon: 'refresh' },
  retry_wait: { tone: 'retry', icon: 'refresh' }, pending: { tone: 'retry', icon: 'clock' },
  failed_retry: { tone: 'retry', icon: 'refresh' }, held: { tone: 'retry', icon: 'pause' },
  paused: { tone: 'retry', icon: 'pause' }, draining: { tone: 'retry', icon: 'pause' }, queued: { tone: 'retry', icon: 'clock' },
  ready: { tone: 'neutral', icon: 'clock' }, scheduled: { tone: 'neutral', icon: 'clock' },
  cancelled: { tone: 'neutral', icon: 'stop' }, canceled: { tone: 'neutral', icon: 'stop' },
  revoked: { tone: 'neutral', icon: 'stop' }, expired: { tone: 'neutral', icon: 'clock' },
  stopped: { tone: 'neutral', icon: 'stop' }, disabled: { tone: 'neutral', icon: 'stop' },
  offline: { tone: 'neutral', icon: 'stop' }, idle: { tone: 'neutral', icon: 'clock' },
  absent: { tone: 'neutral', icon: 'clock' },
  unknown: { tone: 'unknown', icon: 'info' }, degraded: { tone: 'degraded', icon: 'alert' },
  maintenance: { tone: 'maintenance', icon: 'settings' },
}

const statusLabels: Record<string, string> = {
  dead_lettered: 'Dead-lettered',
  completed_with_failures: 'Completed with failures',
}

const spinning = new Set(['running', 'leased', 'sending', 'pausing', 'resuming', 'stopping', 'retry_wait', 'failed_retry'])

function statusLabel(status: string) {
  if (statusLabels[status]) return statusLabels[status]
  const label = status.replaceAll('_', ' ')
  return label.charAt(0).toUpperCase() + label.slice(1)
}

export function StatusChip({ status }: { status: string }) {
  const info = statusMap[status] ?? { tone: 'neutral', icon: 'clock' as IconName }
  return (
    <span className={`chip ${info.tone}`}>
      <Icon name={info.icon} size={12} className={spinning.has(status) ? 'spin' : undefined} />
      {statusLabel(status)}
    </span>
  )
}

export function handleTabKeys(e: React.KeyboardEvent<HTMLElement>) {
  const tabs = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]'))
  const index = tabs.indexOf(document.activeElement as HTMLButtonElement)
  if (index < 0) return
  let next = index
  if (e.key === 'ArrowRight') next = (index + 1) % tabs.length
  else if (e.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length
  else if (e.key === 'Home') next = 0
  else if (e.key === 'End') next = tabs.length - 1
  else return
  e.preventDefault()
  tabs[next].focus()
  tabs[next].click()
}

export function relativeTime(iso?: string) {
  if (!iso) return '—'
  const date = new Date(iso)
  const diff = (Date.now() - date.getTime()) / 1000
  if (Number.isNaN(diff)) return '—'
  if (diff < 0) return formatDateTime(iso)
  if (diff < 60) return `${Math.max(0, Math.round(diff))}s ago`
  if (diff < 3600) return `${Math.round(diff / 60)}m ago`
  if (diff < 86400) return `${Math.round(diff / 3600)}h ago`
  if (diff < 86400 * 14) return `${Math.round(diff / 86400)}d ago`
  return formatDateTime(iso)
}

export function formatDateTime(iso?: string) {
  if (!iso) return '—'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export function formatDuration(start?: string, end?: string) {
  if (!start) return '—'
  const s = new Date(start).getTime()
  const e = end ? new Date(end).getTime() : Date.now()
  if (Number.isNaN(s) || Number.isNaN(e) || e < s) return '—'
  const ms = e - s
  if (ms < 1000) return `${ms}ms`
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`
  if (ms < 3600000) return `${Math.floor(ms / 60000)}m ${Math.round((ms % 60000) / 1000)}s`
  return `${(ms / 3600000).toFixed(1)}h`
}

export function formatUsd(cents: number) {
  if (cents === 0) return '$0.00'
  return `$${(cents / 100).toFixed(2)}`
}

export function shortId(id?: string, n = 8) {
  if (!id) return '—'
  return id.length > n ? id.slice(0, n) : id
}

export function CopyButton({ value, label = 'Copy', className = 'icon-btn' }: { value: string; label?: string; className?: string }) {
  const [copied, setCopied] = useState(false)
  async function copy(e: React.MouseEvent) {
    e.stopPropagation()
    e.preventDefault()
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      setCopied(false)
    }
  }
  return (
    <button type="button" className={className} aria-label={copied ? 'Copied' : label} title={label} onClick={(e) => void copy(e)}>
      <Icon name={copied ? 'check' : 'copy'} size={13} />
    </button>
  )
}

export function Modal({ open, onClose, title, description, children, footer, width = 480, role = 'dialog', initialFocus = 'first' }: {
  open: boolean
  onClose: () => void
  title: string
  description?: ReactNode
  children?: ReactNode
  footer?: ReactNode
  width?: number
  role?: 'dialog' | 'alertdialog'
  initialFocus?: 'first' | 'cancel' | 'dialog'
}) {
  const ref = useRef<HTMLDivElement>(null)
  const onCloseRef = useRef(onClose)
  const titleId = useRef(`modal-title-${Math.random().toString(36).slice(2)}`)
  const descId = useRef(`modal-desc-${Math.random().toString(36).slice(2)}`)
  useEffect(() => { onCloseRef.current = onClose }, [onClose])
  useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseRef.current()
        return
      }
      if (e.key === 'Tab' && ref.current) {
        const nodes = ref.current.querySelectorAll<HTMLElement>('button, textarea, input, select, a[href], [tabindex]:not([tabindex="-1"])')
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
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    const timer = window.setTimeout(() => {
      const root = ref.current
      if (!root) return
      if (initialFocus === 'dialog') {
        root.focus()
        return
      }
      const selector = initialFocus === 'cancel' ? '[data-modal-cancel]' : 'input:not([type="hidden"]), textarea, select, button:not([data-modal-close])'
      const target = root.querySelector<HTMLElement>(selector) ?? root
      target.focus()
    }, 0)
    return () => {
      document.removeEventListener('keydown', onKey)
      window.clearTimeout(timer)
      document.body.style.overflow = ''
      previous?.focus?.()
    }
  }, [open, initialFocus])
  if (!open) return null
  return (
    <div className="scrim modal-scrim" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) onCloseRef.current() }}>
      <div ref={ref} className="modal" role={role} aria-modal="true" aria-labelledby={titleId.current} aria-describedby={description ? descId.current : undefined} tabIndex={-1} style={{ maxWidth: width }}>
        <div className="modal-head">
          <div>
            <h2 id={titleId.current}>{title}</h2>
            {description && <p className="muted" id={descId.current}>{description}</p>}
          </div>
          <button type="button" className="icon-btn" data-modal-close aria-label="Close dialog" onClick={() => onCloseRef.current()}><Icon name="close" size={15} /></button>
        </div>
        {children && <div className="modal-body">{children}</div>}
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  )
}

type ConfirmOptions = {
  title: string
  description?: ReactNode
  confirmLabel?: string
  cancelLabel?: string
  tone?: 'default' | 'danger'
  requireText?: string
}

const ConfirmContext = createContext<(options: ConfirmOptions) => Promise<boolean>>(async () => false)

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ options: ConfirmOptions; resolve: (value: boolean) => void } | null>(null)
  const [text, setText] = useState('')
  const confirm = useCallback((options: ConfirmOptions) => new Promise<boolean>((resolve) => {
    setText('')
    setState({ options, resolve })
  }), [])
  function finish(value: boolean) {
    state?.resolve(value)
    setState(null)
  }
  const options = state?.options
  const ready = !options?.requireText || text.trim() === options.requireText
  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {options && (
        <Modal
          open
          onClose={() => finish(false)}
          title={options.title}
          description={options.description}
          width={440}
          role="alertdialog"
          initialFocus={options.requireText ? 'first' : 'cancel'}
          footer={(
            <>
              <button type="button" className="btn" data-modal-cancel onClick={() => finish(false)}>{options.cancelLabel ?? 'Cancel'}</button>
              <button type="button" className={`btn ${options.tone === 'danger' ? 'danger-solid' : 'primary'}`} disabled={!ready} onClick={() => finish(true)}>
                {options.confirmLabel ?? 'Confirm'}
              </button>
            </>
          )}
        >
          {options.requireText && (
            <label className="field">
              <span>Type <code className="code-inline">{options.requireText}</code> to confirm</span>
              <input className="input" value={text} onChange={(e) => setText(e.target.value)} autoFocus />
            </label>
          )}
        </Modal>
      )}
    </ConfirmContext.Provider>
  )
}

export function useConfirm() {
  return useContext(ConfirmContext)
}

type ToastTone = 'success' | 'error' | 'info'
type ToastItem = { id: number; message: string; tone: ToastTone }

const ToastContext = createContext<(message: string, tone?: ToastTone) => void>(() => {})

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const push = useCallback((message: string, tone: ToastTone = 'success') => {
    const id = Date.now() + Math.random()
    setToasts((items) => [...items, { id, message, tone }])
    window.setTimeout(() => setToasts((items) => items.filter((t) => t.id !== id)), 4500)
  }, [])
  function dismiss(id: number) {
    setToasts((items) => items.filter((t) => t.id !== id))
  }
  return (
    <ToastContext.Provider value={push}>
      {children}
      <div className="toasts" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.tone}`}>
            <Icon name={t.tone === 'error' ? 'alert' : t.tone === 'success' ? 'check' : 'info'} size={14} />
            <span>{t.message}</span>
            <button type="button" className="toast-close" aria-label="Dismiss" onClick={() => dismiss(t.id)}><Icon name="close" size={12} /></button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  return useContext(ToastContext)
}

export type MenuItem = { label: string; icon?: IconName; onClick: () => void; danger?: boolean; disabled?: boolean }

export function Menu({ items, label = 'More actions' }: { items: MenuItem[]; label?: string }) {
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState({ top: 0, left: 0 })
  const ref = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (!open || !triggerRef.current) return
    const rect = triggerRef.current.getBoundingClientRect()
    const menu = menuRef.current
    const width = menu?.offsetWidth || 190
    const height = menu?.offsetHeight || items.length * 34 + 10
    let left = rect.right - width
    left = Math.max(8, Math.min(left, window.innerWidth - width - 8))
    let top = rect.bottom + 4
    if (top + height > window.innerHeight - 8) top = Math.max(8, rect.top - height - 4)
    setPos({ top, left })
  }, [open, items.length])
  useEffect(() => {
    if (!open) return
    const onDoc = (e: MouseEvent) => {
      const target = e.target as Node
      if ((ref.current && ref.current.contains(target)) || (menuRef.current && menuRef.current.contains(target))) return
      setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    const close = () => setOpen(false)
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    window.addEventListener('resize', close)
    window.addEventListener('scroll', close, true)
    window.setTimeout(() => {
      menuRef.current?.querySelector<HTMLButtonElement>('button:not([disabled])')?.focus()
    }, 0)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', close)
      window.removeEventListener('scroll', close, true)
    }
  }, [open])
  function menuButtons() {
    return Array.from(menuRef.current?.querySelectorAll<HTMLButtonElement>('button:not([disabled])') ?? [])
  }
  function moveFocus(delta: number) {
    const buttons = menuButtons()
    if (buttons.length === 0) return
    const current = buttons.indexOf(document.activeElement as HTMLButtonElement)
    const next = (current + delta + buttons.length) % buttons.length
    buttons[next].focus()
  }
  function focusEdge(last: boolean) {
    const buttons = menuButtons()
    if (buttons.length === 0) return
    buttons[last ? buttons.length - 1 : 0].focus()
  }
  if (items.length === 0) return null
  return (
    <div className="menu-wrap" ref={ref} onClick={(e) => e.stopPropagation()}>
      <button ref={triggerRef} type="button" className="icon-btn" aria-label={label} aria-haspopup="menu" aria-expanded={open} onClick={(e) => { e.stopPropagation(); setOpen((o) => !o) }}>
        <Icon name="more" size={16} />
      </button>
      {open && createPortal(
        <div
          ref={menuRef}
          className="menu"
          role="menu"
          style={{ position: 'fixed', top: pos.top, left: pos.left, right: 'auto', zIndex: 120 }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') { e.preventDefault(); moveFocus(1) }
            if (e.key === 'ArrowUp') { e.preventDefault(); moveFocus(-1) }
            if (e.key === 'Home') { e.preventDefault(); focusEdge(false) }
            if (e.key === 'End') { e.preventDefault(); focusEdge(true) }
            if (e.key === 'Tab') setOpen(false)
          }}
        >
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              className={`menu-item ${item.danger ? 'danger' : ''}`}
              disabled={item.disabled}
              onClick={(e) => { e.stopPropagation(); setOpen(false); item.onClick() }}
            >
              {item.icon && <Icon name={item.icon} size={14} />}
              <span>{item.label}</span>
            </button>
          ))}
        </div>,
        document.body,
      )}
    </div>
  )
}

export function EmptyState({ icon = 'box', title, description, action, hero = false, hints }: {
  icon?: IconName
  title: string
  description?: string
  action?: ReactNode
  hero?: boolean
  hints?: { title: string; subtitle: string }[]
}) {
  return (
    <div className={`empty-state ${hero ? 'hero' : ''}`}>
      <div className="empty-icon"><Icon name={icon} size={hero ? 24 : 20} /></div>
      <div className="empty-title">{title}</div>
      {description && <p className="empty-desc">{description}</p>}
      {action && <div className="empty-action">{action}</div>}
      {hints && hints.length > 0 && (
        <div className="empty-hints">
          {hints.map((h) => (
            <div className="empty-hint" key={h.title}>
              <b>{h.title}</b>
              <span>{h.subtitle}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`skeleton ${className}`} aria-hidden="true" />
}

export function TableSkeleton({ rows = 6, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div className="table-skeleton" aria-label="Loading">
      {Array.from({ length: rows }).map((_, r) => (
        <div className="table-skeleton-row" key={r}>
          {Array.from({ length: cols }).map((_, c) => <Skeleton key={c} className={c === 0 ? 'w-40' : c === cols - 1 ? 'w-20' : 'w-60'} />)}
        </div>
      ))}
    </div>
  )
}

export function useTheme() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'))
  function toggle() {
    const next = theme === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    try { window.localStorage.setItem('cadelora-theme', next) } catch { /* storage unavailable */ }
    setTheme(next)
  }
  return { theme, toggle }
}
