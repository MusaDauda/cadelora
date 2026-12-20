import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import {
  Activity, ArrowLeft, ArrowUp, Bell, BookOpen, Box, CalendarClock, Check, ChevronDown, ChevronLeft,
  ChevronRight, CircleCheck, CirclePlay, CircleX, Clock, Copy, Cpu, CreditCard, Download, Ellipsis,
  ExternalLink, Eye, Folder, Info, KeyRound, Layers, LayoutGrid, ListChecks, ListFilter, ListOrdered,
  ChevronUp, FileText, LoaderCircle, Lock, MessageSquare, Mic, Moon, PanelLeft, Paperclip, Pause, Play, Plus, RefreshCw, RotateCcw,
  Search, Settings, ShieldCheck, Square, SquareTerminal, Sun, Terminal, Trash2, TriangleAlert,
  Upload, Webhook, Workflow, X,
} from 'lucide-react'

const icons = {
  runs: CirclePlay, actions: ListChecks, schedules: CalendarClock, batches: Layers, queues: ListOrdered,
  workers: Cpu, artifacts: Folder, sandboxes: SquareTerminal, notifications: Bell, billing: CreditCard,
  settings: Settings, audit: ShieldCheck, search: Search, sidebar: PanelLeft, sun: Sun, moon: Moon,
  grid: LayoutGrid, close: X, plus: Plus, refresh: RefreshCw, copy: Copy, check: Check,
  chevronDown: ChevronDown, chevronRight: ChevronRight, chevronLeft: ChevronLeft, more: Ellipsis,
  external: ExternalLink, book: BookOpen, activity: Activity, terminal: Terminal, play: Play,
  pause: Pause, stop: Square, trash: Trash2, alert: TriangleAlert, clock: Clock, lock: Lock,
  key: KeyRound, download: Download, arrowLeft: ArrowLeft, filter: ListFilter, assistant: MessageSquare,
  box: Box, tasks: Workflow, info: Info, layers: Layers, eye: Eye, upload: Upload, arrowUp: ArrowUp,
  success: CircleCheck, failed: CircleX, progress: LoaderCircle, retry: RotateCcw, connection: Webhook,
  paperclip: Paperclip, file: FileText, mic: Mic, chevronUp: ChevronUp,
}

export type IconName = keyof typeof icons

export function Icon({ name, size = 16, className }: { name: IconName; size?: number; className?: string }) {
  const Glyph = icons[name]
  return <Glyph size={size} strokeWidth={1.8} aria-hidden="true" className={className} />
}

const statusMap: Record<string, { tone: string; icon: IconName }> = {
  succeeded: { tone: 'success', icon: 'success' }, applied: { tone: 'success', icon: 'success' },
  active: { tone: 'success', icon: 'success' }, completed: { tone: 'success', icon: 'success' },
  delivered: { tone: 'success', icon: 'success' }, available: { tone: 'success', icon: 'success' },
  failed: { tone: 'failed', icon: 'failed' }, dead_lettered: { tone: 'failed', icon: 'failed' },
  dead: { tone: 'failed', icon: 'failed' }, completed_with_failures: { tone: 'failed', icon: 'failed' },
  error: { tone: 'failed', icon: 'failed' },
  running: { tone: 'running', icon: 'progress' }, leased: { tone: 'running', icon: 'runs' },
  sending: { tone: 'running', icon: 'progress' }, pausing: { tone: 'running', icon: 'progress' },
  resuming: { tone: 'running', icon: 'progress' }, stopping: { tone: 'running', icon: 'progress' },
  retry_wait: { tone: 'retry', icon: 'retry' }, pending: { tone: 'retry', icon: 'clock' },
  failed_retry: { tone: 'retry', icon: 'retry' }, held: { tone: 'retry', icon: 'pause' },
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
  dead_lettered: 'Retries exhausted',
  retry_wait: 'Retry pending',
  leased: 'Claimed',
  completed_with_failures: 'Completed with failures',
}

function statusLabel(status: string) {
  if (statusLabels[status]) return statusLabels[status]
  const label = status.replaceAll('_', ' ')
  return label.charAt(0).toUpperCase() + label.slice(1)
}

export function StatusChip({ status }: { status: string }) {
  const info = statusMap[status] ?? { tone: 'neutral', icon: 'clock' as IconName }
  return (
    <span className={`chip ${info.tone}`}>
      <Icon name={info.icon} size={14} className={info.icon === 'progress' ? 'spin' : undefined} />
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
    const anchor = triggerRef.current?.getBoundingClientRect()
    const closeIfMoved = () => {
      const rect = triggerRef.current?.getBoundingClientRect()
      if (rect?.top !== anchor?.top || rect?.left !== anchor?.left) setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    window.addEventListener('resize', closeIfMoved)
    window.addEventListener('scroll', closeIfMoved, true)
    menuRef.current?.querySelector<HTMLButtonElement>('button:not([disabled])')?.focus({ preventScroll: true })
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', closeIfMoved)
      window.removeEventListener('scroll', closeIfMoved, true)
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

export function EmptyState({ icon = 'box', title, description, action, hero = false }: {
  icon?: IconName
  title: string
  description?: string
  action?: ReactNode
  hero?: boolean
}) {
  return (
    <div className={`empty-state ${hero ? 'hero' : ''}`}>
      <div className="empty-icon"><Icon name={icon} size={hero ? 24 : 20} /></div>
      <div className="empty-title">{title}</div>
      {description && <p className="empty-desc">{description}</p>}
      {action && <div className="empty-action">{action}</div>}
    </div>
  )
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`skeleton ${className}`} aria-hidden="true" />
}

export function ErrorCallout({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="callout error error-callout" role="alert">
      <span>{message}</span>
      {onRetry && <button type="button" className="btn sm" onClick={onRetry}><Icon name="refresh" size={13} /> Try again</button>}
    </div>
  )
}

export function RouteFallback() {
  return <div className="card route-fallback"><TableSkeleton rows={6} cols={4} /></div>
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
