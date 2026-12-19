import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { OrganizationSwitcher, UserButton, useOrganization } from '@clerk/react'
import { Icon, StatusChip, useTheme, type IconName } from './ui'
import { AssistantDrawer } from '../features/assistant/AssistantDrawer'

export { StatusChip }

type NavItem = { label: string; path: string; icon: IconName }

const groups: { label: string; items: NavItem[] }[] = [
  {
    label: 'Workspace',
    items: [
      { label: 'Runs', path: '/', icon: 'runs' },
      { label: 'Tasks', path: '/tasks', icon: 'zap' },
      { label: 'Actions', path: '/actions', icon: 'actions' },
      { label: 'Schedules', path: '/schedules', icon: 'schedules' },
      { label: 'Batches', path: '/batches', icon: 'batches' },
      { label: 'Queues', path: '/queues', icon: 'queues' },
      { label: 'Workers', path: '/workers', icon: 'workers' },
      { label: 'Files', path: '/artifacts', icon: 'artifacts' },
      { label: 'Sandboxes', path: '/sandboxes', icon: 'sandboxes' },
    ],
  },
  {
    label: 'Manage',
    items: [
      { label: 'Notifications', path: '/notifications', icon: 'notifications' },
      { label: 'Usage & billing', path: '/usage-billing', icon: 'billing' },
      { label: 'Settings', path: '/settings', icon: 'settings' },
      { label: 'Audit log', path: '/audit', icon: 'audit' },
    ],
  },
]

const pageTitles: [string, string][] = [
  ['/runs', 'Runs'], ['/tasks', 'Tasks'], ['/actions', 'Actions'], ['/schedules', 'Schedules'], ['/batches', 'Batches'],
  ['/artifacts', 'Files'], ['/sandboxes', 'Sandboxes'], ['/queues', 'Queues'], ['/workers', 'Workers'],
  ['/notifications', 'Notifications'], ['/usage-billing', 'Usage & billing'], ['/settings', 'Settings'],
  ['/audit', 'Audit log'],
]

function pageTitle(pathname: string) {
  if (pathname === '/') return 'Runs'
  const match = pageTitles.find(([prefix]) => pathname.startsWith(prefix))
  return match ? match[1] : 'Cadelora'
}

export function Shell() {
  const { organization } = useOrganization()
  const location = useLocation()
  const navigate = useNavigate()
  const { theme, toggle } = useTheme()
  const [navOpen, setNavOpen] = useState(false)
  const [assistantOpen, setAssistantOpen] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  const [query, setQuery] = useState('')
  const searchRef = useRef<HTMLInputElement>(null)
  const sidebarRef = useRef<HTMLElement>(null)
  const menuBtnRef = useRef<HTMLButtonElement>(null)
  const workspace = organization?.name || 'Workspace'
  const title = pageTitle(location.pathname)

  useEffect(() => {
    document.title = `${title} · Cadelora`
  }, [title])

  useEffect(() => {
    setNavOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!navOpen) return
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
    window.setTimeout(() => sidebarRef.current?.querySelector<HTMLElement>('a[href], button:not([disabled])')?.focus(), 0)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      ;(previous ?? menuBtnRef.current)?.focus?.()
    }
  }, [navOpen])

  useEffect(() => {
    const params = new URLSearchParams(location.search)
    if (location.pathname === '/') setQuery(params.get('q') ?? '')
  }, [location.pathname, location.search])

  useEffect(() => {
    function onRefresh() { setRefreshKey((k) => k + 1) }
    window.addEventListener('cadelora:refresh', onRefresh)
    return () => window.removeEventListener('cadelora:refresh', onRefresh)
  }, [])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  function submitSearch(e: FormEvent) {
    e.preventDefault()
    const q = query.trim()
    navigate(q ? `/?q=${encodeURIComponent(q)}` : '/')
  }

  return (
    <div className="app">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <aside ref={sidebarRef} className={`sidebar ${navOpen ? 'open' : ''}`} aria-label="Sidebar" aria-hidden={undefined}>
        <div className="brand">
          <span className="brand-mark">C</span>
          <span className="brand-word">cadelora</span>
          <button type="button" className="icon-btn sidebar-close" aria-label="Close navigation" onClick={() => setNavOpen(false)}>
            <Icon name="close" size={15} />
          </button>
        </div>
        <div className="workspace-card">
          <div className="workspace-avatar">{workspace.slice(0, 1).toUpperCase()}</div>
          <div className="workspace-meta">
            <div className="workspace-label">Workspace</div>
            <div className="workspace-name">{workspace}</div>
          </div>
          <Icon name="chevronDown" size={13} className="workspace-chevron" />
        </div>
        <nav className="nav-groups" aria-label="Main navigation">
          {groups.map((group) => (
            <div className="nav-group" key={group.label}>
              <div className="nav-label">{group.label}</div>
              {group.items.map((item) => (
                <NavLink key={item.path} to={item.path} end={item.path === '/'} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                  <Icon name={item.icon} size={15} />
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-foot">
          <a className="nav-item subtle" href="/api/v1/status" target="_blank" rel="noreferrer">
            <Icon name="activity" size={15} />
            <span>Status</span>
            <Icon name="external" size={11} className="nav-ext" />
          </a>
          <a className="nav-item subtle" href="https://github.com/MusaDauda/cadelora#readme" target="_blank" rel="noreferrer">
            <Icon name="book" size={15} />
            <span>Docs</span>
            <Icon name="external" size={11} className="nav-ext" />
          </a>
          <button type="button" className="nav-item subtle nav-button" aria-pressed={theme === 'light'} onClick={toggle}>
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={15} />
            <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
          </button>
        </div>
      </aside>
      {navOpen && <div className="nav-scrim" role="presentation" onClick={() => setNavOpen(false)} />}
      <div className="main">
        <header className="topbar">
          <button ref={menuBtnRef} type="button" className="icon-btn mobile-menu" aria-label="Open navigation" aria-expanded={navOpen} onClick={() => setNavOpen(true)}>
            <Icon name="menu" size={16} />
          </button>
          <div className="crumb">
            <span>{workspace}</span>
            <span className="crumb-sep">/</span>
            <b>{title}</b>
          </div>
          <form className="global-search" onSubmit={submitSearch} role="search">
            <Icon name="search" size={14} />
            <input
              ref={searchRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search runs, queues, workers…"
              aria-label="Search runs, queues and workers"
            />
            <kbd>⌘K</kbd>
          </form>
          <div className="topbar-right">
            <button type="button" className="btn sm assistant-open" aria-label="Open Cadelora Assistant" onClick={() => setAssistantOpen(true)}>
              <Icon name="spark" size={14} /><span className="assistant-open-label">Assistant</span>
            </button>
            <NavLink to="/notifications" className="icon-btn" aria-label="Notifications">
              <Icon name="bell" size={16} />
            </NavLink>
            <OrganizationSwitcher hidePersonal />
            <UserButton />
          </div>
        </header>
        <main className="content" id="main-content"><Outlet key={refreshKey} /></main>
      </div>
      <AssistantDrawer open={assistantOpen} onClose={() => setAssistantOpen(false)} />
    </div>
  )
}

export function PageHeader({ title, subtitle, children, eyebrow }: { title: string; subtitle?: string; children?: ReactNode; eyebrow?: string }) {
  return (
    <div className="page-head">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {subtitle && <p className="sub">{subtitle}</p>}
      </div>
      {children && <div className="actions">{children}</div>}
    </div>
  )
}
