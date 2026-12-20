import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@clerk/react'
import { apiFetch, type Job } from '../lib/api'
import { navGroups, navPages } from '../lib/navigation'
import { Icon, StatusChip, shortId, type IconName } from './ui'

type PaletteItem =
  | { kind: 'page'; id: string; group: string; label: string; icon: IconName; hint: string; path: string }
  | { kind: 'action'; id: string; group: string; label: string; icon: IconName; hint: string; run: () => void }
  | { kind: 'run'; id: string; group: string; label: string; hint: string; job: Job }

export function CommandPalette({ open, onClose, theme, onToggleTheme }: { open: boolean; onClose: () => void; theme: 'dark' | 'light'; onToggleTheme: () => void }) {
  const navigate = useNavigate()
  const { getToken } = useAuth()
  const [query, setQuery] = useState('')
  const [runs, setRuns] = useState<Job[]>([])
  const [runsLoading, setRunsLoading] = useState(false)
  const [runsError, setRunsError] = useState('')
  const [selected, setSelected] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose

  useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    setQuery('')
    setRuns([])
    setRunsError('')
    setSelected(0)
    document.body.style.overflow = 'hidden'
    window.setTimeout(() => inputRef.current?.focus(), 0)
    return () => {
      document.body.style.overflow = ''
      previous?.focus?.()
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const q = query.trim()
    if (q.length < 2) {
      setRuns([])
      setRunsError('')
      setRunsLoading(false)
      return
    }
    let active = true
    setRunsLoading(true)
    setRunsError('')
    const timer = window.setTimeout(async () => {
      try {
        const token = await getToken()
        const data = await apiFetch<{ jobs: Job[] }>(`/api/v1/jobs?q=${encodeURIComponent(q)}&limit=6`, token)
        if (!active) return
        setRuns(data.jobs ?? [])
      } catch (e) {
        if (active) {
          setRuns([])
          setRunsError(e instanceof Error ? e.message : 'Could not search runs.')
        }
      } finally {
        if (active) setRunsLoading(false)
      }
    }, 180)
    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [open, query, getToken])

  const items = useMemo<PaletteItem[]>(() => {
    const q = query.trim().toLowerCase()
    const pages: PaletteItem[] = navGroups.flatMap((group) => group.items
      .filter((item) => !q || item.label.toLowerCase().includes(q) || group.label.toLowerCase().includes(q))
      .map((item) => ({ kind: 'page' as const, id: `page:${item.path}`, group: group.label, label: item.label, icon: item.icon, hint: '', path: item.path })))
    const actionLabel = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
    const actions: PaletteItem[] = (!q || actionLabel.toLowerCase().includes(q))
      ? [{ kind: 'action', id: 'action:theme', group: 'Actions', label: actionLabel, icon: theme === 'dark' ? 'sun' : 'moon', hint: 'Theme', run: onToggleTheme }]
      : []
    const runItems: PaletteItem[] = q.length >= 2 ? runs.map((job) => ({
      kind: 'run' as const, id: `run:${job.id}`, group: 'Runs', label: job.task, hint: `${shortId(job.id)} · ${job.status.replaceAll('_', ' ')}`, job,
    })) : []
    return [...pages, ...actions, ...runItems]
  }, [query, runs, theme, onToggleTheme])

  useEffect(() => {
    setSelected((current) => Math.min(current, Math.max(0, items.length - 1)))
  }, [items.length])

  useEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault()
        closeRef.current()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  if (!open) return null

  function choose(item: PaletteItem | undefined) {
    if (!item) return
    if (item.kind === 'page') navigate(item.path)
    else if (item.kind === 'action') item.run()
    else navigate(`/runs/${item.job.id}`)
    onClose()
  }

  function onInputKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelected((current) => items.length ? (current + 1) % items.length : 0)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelected((current) => items.length ? (current - 1 + items.length) % items.length : 0)
    } else if (e.key === 'Home') {
      e.preventDefault()
      setSelected(0)
    } else if (e.key === 'End') {
      e.preventDefault()
      setSelected(Math.max(0, items.length - 1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      choose(items[selected])
    } else if (e.key === 'Tab') {
      e.preventDefault()
      onClose()
    }
  }

  const optionId = (index: number) => `command-option-${index}`
  const activeId = items[selected] ? optionId(selected) : undefined

  return createPortal(
    <div className="command-scrim" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div ref={dialogRef} className="command-dialog" role="dialog" aria-modal="true" aria-label="Command palette">
        <div className="command-input-row">
          <Icon name="search" size={18} />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => { setQuery(e.target.value); setSelected(0) }}
            onKeyDown={onInputKeyDown}
            placeholder="Search pages and runs…"
            aria-label="Search pages and runs"
            role="combobox"
            aria-expanded="true"
            aria-controls="command-list"
            aria-activedescendant={activeId}
            autoComplete="off"
            spellCheck={false}
          />
          <button type="button" className="command-close" aria-label="Close command palette" onClick={onClose}><Icon name="close" size={15} /></button>
        </div>
        <div className="command-list" id="command-list" role="listbox" aria-label="Commands">
          {items.length === 0 ? (
            <div className="command-empty">
              {runsLoading ? 'Searching runs…' : runsError ? runsError : query.trim().length === 1 ? 'Keep typing to search runs.' : 'No matching pages or runs.'}
            </div>
          ) : items.map((item, index) => {
            const showGroup = index === 0 || items[index - 1].group !== item.group
            const selectedItem = index === selected
            return (
              <div key={item.id}>
                {showGroup && <div className="command-group-label">{item.group}</div>}
                <div
                  id={optionId(index)}
                  role="option"
                  aria-selected={selectedItem}
                  className={`command-item ${selectedItem ? 'selected' : ''}`}
                  onMouseEnter={() => setSelected(index)}
                  onMouseDown={(e) => { e.preventDefault(); choose(item) }}
                >
                  <span className="command-item-icon"><Icon name={item.kind === 'run' ? 'runs' : item.icon} size={16} /></span>
                  <span className="command-item-main">
                    <span className="command-item-label">{item.label}</span>
                    {item.hint && <span className="command-item-hint">{item.hint}</span>}
                  </span>
                  {item.kind === 'run' ? <StatusChip status={item.job.status} /> : <span className="command-enter" aria-hidden="true">↵</span>}
                </div>
              </div>
            )
          })}
          {query.trim().length >= 2 && runsLoading && items.length > 0 && <div className="command-loading">Searching runs…</div>}
        </div>
        <div className="command-foot">
          <span><kbd>↑</kbd><kbd>↓</kbd> move</span>
          <span><kbd>↵</kbd> open</span>
          <span><kbd>esc</kbd> close</span>
          <span className="command-count">{navPages.length} pages</span>
        </div>
      </div>
    </div>,
    document.body,
  )
}
