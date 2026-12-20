import { Suspense, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { NavLink, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { OrganizationSwitcher, UserButton } from '@clerk/react'
import { Icon, RouteFallback, StatusChip, useTheme, type IconName } from './ui'
import { navGroups, navPages } from '../lib/navigation'
import { CommandPalette } from './CommandPalette'

export { StatusChip }

const shortcuts = navPages.filter(item => ['/', '/tasks', '/sandboxes'].includes(item.path))

function RunSearch({ onOpenPalette }: { onOpenPalette: () => void }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const onRuns = pathname === '/'
  const current = onRuns ? params.get('q') ?? '' : ''
  const [query, setQuery] = useState(current)
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => { setQuery(current) }, [current])

  useEffect(() => {
    const value = query.trim()
    if (!onRuns || value === current) return
    const timer = window.setTimeout(() => {
      const next = new URLSearchParams(params)
      if (value) next.set('q', value)
      else next.delete('q')
      next.delete('page')
      setParams(next, { replace: true })
    }, 220)
    return () => window.clearTimeout(timer)
  }, [onRuns, current, query, params, setParams])

  function submit(e: FormEvent) {
    e.preventDefault()
    if (!onRuns) navigate(query.trim() ? `/?q=${encodeURIComponent(query.trim())}` : '/')
    input.current?.blur()
  }

  return (
    <>
      <button type="button" className="icon-btn open-search" aria-label="Search runs and pages" onClick={onOpenPalette}>
        <Icon name="search" size={21} />
      </button>
      <form className={`global-search ${onRuns && query ? 'expanded' : ''}`} role="search" onSubmit={submit}
        onKeyDown={e => {
          if (e.key === 'Escape') {
            setQuery('')
            input.current?.blur()
          }
        }}>
        <Icon name="search" size={16} />
        <input ref={input} value={query} onChange={e => setQuery(e.target.value)}
          aria-label="Search runs by ID or task" placeholder="Search runs" title="Search by run ID or task" />
        {query ? (
          <button type="button" className="search-clear" aria-label="Clear search" onClick={() => { setQuery(''); input.current?.focus() }}>
            <Icon name="close" size={14} />
          </button>
        ) : <kbd>{/Mac/.test(navigator.platform) ? '⌘ K' : 'Ctrl K'}</kbd>}
      </form>
    </>
  )
}

export function Shell() {
  const location = useLocation()
  const { theme, toggle } = useTheme()
  const [navOpen, setNavOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [compact, setCompact] = useState(() => {
    try { return window.localStorage.getItem('cadelora-sidebar-compact') === '1' } catch { return false }
  })
  const sidebarRef = useRef<HTMLElement>(null)
  const activePath = location.pathname.startsWith('/runs/') ? '/' : location.pathname
  const title = navPages.find(item => item.path === activePath)?.label ?? 'Cadelora'
  const themeLabel = theme === 'dark' ? 'Light mode' : 'Dark mode'

  function toggleCompact() {
    setCompact((current) => {
      const next = !current
      try { window.localStorage.setItem('cadelora-sidebar-compact', next ? '1' : '0') } catch { /* storage unavailable */ }
      return next
    })
  }

  useEffect(() => {
    document.title = `${title} · Cadelora`
  }, [title])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && document.body.style.overflow !== 'hidden') {
        e.preventDefault()
        setPaletteOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    setNavOpen(false)
    window.scrollTo(0, 0)
  }, [location.pathname])

  useEffect(() => {
    if (!navOpen) return
    const desktop = window.matchMedia('(min-width: 921px)')
    const close = () => setNavOpen(false)
    desktop.addEventListener('change', close)
    const previous = document.activeElement as HTMLElement | null
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setNavOpen(false)
        return
      }
      if (e.key === 'Tab' && sidebarRef.current) {
        const nodes = sidebarRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')
        const focusable = Array.from(nodes)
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
    const timer = window.setTimeout(() => sidebarRef.current?.querySelector<HTMLElement>('a[href], button:not([disabled])')?.focus(), 220)
    return () => {
      window.clearTimeout(timer)
      desktop.removeEventListener('change', close)
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      previous?.focus()
    }
  }, [navOpen])

  return (
    <div className={compact ? 'app compact' : 'app'}>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <aside ref={sidebarRef} className={`sidebar ${navOpen ? 'open' : ''}`} aria-label="Sidebar" id="sidebar">
        <div className="brand">
          <img className="brand-mark" src="/favicon.svg" alt="" />
          <span className="brand-word">Cadelora</span>
          <button type="button" className="icon-btn sidebar-close" aria-label="Close navigation" onClick={() => setNavOpen(false)}>
            <Icon name="close" size={15} />
          </button>
        </div>
        <nav className="nav-groups" aria-label="Main navigation">
          {navGroups.map((group) => (
            <div className="nav-group" key={group.label}>
              <div className="nav-label">{group.label}</div>
              {group.items.map((item) => (
                <NavLink key={item.path} to={item.path} title={item.label} aria-label={item.label} onClick={() => setNavOpen(false)}
                  className={`nav-item ${item.path === activePath ? 'active' : ''}`}>
                  <Icon name={item.icon} size={17} />
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-foot">
          <a className="nav-item" title="Status" aria-label="Status" href="/api/v1/status" target="_blank" rel="noreferrer">
            <Icon name="activity" size={15} />
            <span>Status</span>
            <Icon name="external" size={11} className="nav-ext" />
          </a>
          <a className="nav-item" title="Docs" aria-label="Docs" href="https://github.com/MusaDauda/cadelora#readme" target="_blank" rel="noreferrer">
            <Icon name="book" size={15} />
            <span>Docs</span>
            <Icon name="external" size={11} className="nav-ext" />
          </a>
          <button type="button" className="nav-item" title={themeLabel} aria-label={themeLabel} onClick={toggle}>
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={15} />
            <span>{themeLabel}</span>
          </button>
        </div>
      </aside>
      {navOpen && <div className="nav-scrim" role="presentation" onClick={() => setNavOpen(false)} />}
      <div className="main" inert={navOpen}>
        <header className="topbar">
          <img className="brand-mark" src="/favicon.svg" alt="Cadelora" />
          <button type="button" className="icon-btn desktop-menu" aria-label={compact ? 'Expand sidebar' : 'Collapse sidebar'}
            title={compact ? 'Expand sidebar' : 'Collapse sidebar'} aria-controls="sidebar" aria-expanded={!compact} onClick={toggleCompact}>
            <Icon name="sidebar" size={18} />
          </button>
          <div className="workspace-switcher"><OrganizationSwitcher hidePersonal appearance={{ elements: {
            organizationSwitcherTrigger: { color: 'var(--ink)', maxWidth: '100%' },
            organizationPreviewMainIdentifier: { color: 'var(--ink)' },
          } }} /></div>
          <RunSearch key={location.pathname} onOpenPalette={() => setPaletteOpen(true)} />
          <UserButton />
        </header>
        <main className="content" id="main-content"><Suspense fallback={<RouteFallback />}><Outlet /></Suspense></main>
        <nav className="bottom-nav" aria-label="Quick navigation">
          {shortcuts.map(item => (
            <NavLink key={item.path} to={item.path} className={activePath === item.path ? 'selected' : ''}>
              <Icon name={item.icon} size={22} />{item.label}
            </NavLink>
          ))}
          <button type="button" className={shortcuts.some(item => item.path === activePath) ? '' : 'selected'}
            aria-label="More" aria-controls="sidebar" aria-expanded={navOpen} onClick={() => setNavOpen(true)}>
            <Icon name="grid" size={22} />More
          </button>
        </nav>
      </div>
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} theme={theme} onToggleTheme={toggle} />
    </div>
  )
}

export function PageHeader({ title, subtitle, children, status }: { title: string; subtitle?: string; children?: ReactNode; status?: ReactNode }) {
  return (
    <div className="page-head">
      <div>
        <div className="page-title"><h1>{title}</h1>{status}</div>
        {subtitle && <p className="sub">{subtitle}</p>}
      </div>
      {children && <div className="actions">{children}</div>}
    </div>
  )
}
