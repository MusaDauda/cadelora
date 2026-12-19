import { useEffect } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { OrganizationSwitcher, UserButton, useOrganization } from '@clerk/react'

type NavItem = { label: string; path: string; icon: string }

const groups: { label: string; items: NavItem[] }[] = [
  {
    label: 'Workspace',
    items: [
      { label: 'Runs', path: '/', icon: 'runs' },
      { label: 'Actions', path: '/actions', icon: 'actions' },
      { label: 'Schedules', path: '/schedules', icon: 'schedules' },
      { label: 'Batches', path: '/batches', icon: 'batches' },
      { label: 'Queues', path: '/queues', icon: 'queues' },
      { label: 'Workers', path: '/workers', icon: 'workers' },
      { label: 'Artifacts', path: '/artifacts', icon: 'artifacts' },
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
  ['/runs', 'Runs'], ['/actions', 'Actions'], ['/schedules', 'Schedules'], ['/batches', 'Batches'],
  ['/artifacts', 'Artifacts'], ['/queues', 'Queues'], ['/workers', 'Workers'],
  ['/notifications', 'Notifications'], ['/usage-billing', 'Usage & billing'], ['/settings', 'Settings'],
  ['/audit', 'Audit log'],
]

function pageTitle(pathname: string) {
  if (pathname === '/') return 'Runs'
  const match = pageTitles.find(([prefix]) => pathname.startsWith(prefix))
  return match ? match[1] : 'Cadelora'
}

function NavIcon({ name }: { name: string }) {
  const common = { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  switch (name) {
    case 'runs': return <svg {...common}><circle cx="12" cy="12" r="9" /><path d="M10 8.5l6 3.5-6 3.5z" /></svg>
    case 'actions': return <svg {...common}><path d="M12 3l9 16H3z" /><path d="M12 9v4" /><path d="M12 16.5h.01" /></svg>
    case 'schedules': return <svg {...common}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M8 3v4M16 3v4M3 10h18" /></svg>
    case 'batches': return <svg {...common}><path d="M12 3l9 5-9 5-9-5z" /><path d="M3 12l9 5 9-5" /><path d="M3 16l9 5 9-5" /></svg>
    case 'queues': return <svg {...common}><path d="M4 6h16M4 12h16M4 18h10" /></svg>
    case 'workers': return <svg {...common}><rect x="6" y="6" width="12" height="12" rx="2" /><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" /></svg>
    case 'artifacts': return <svg {...common}><path d="M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9z" /><path d="M14 3v6h6" /></svg>
    case 'sandboxes': return <svg {...common}><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M7 9l3 3-3 3M13 15h4" /></svg>
    case 'notifications': return <svg {...common}><path d="M18 8a6 6 0 10-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></svg>
    case 'billing': return <svg {...common}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 10h18" /></svg>
    case 'settings': return <svg {...common}><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" /></svg>
    case 'audit': return <svg {...common}><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h6" /></svg>
    default: return null
  }
}

export function Shell() {
  const { organization } = useOrganization()
  const location = useLocation()
  const workspace = organization?.name || 'Workspace'
  const title = pageTitle(location.pathname)
  useEffect(() => {
    document.title = `${title} · Cadelora`
  }, [title])
  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark">C</span><span className="brand-word">cadelora</span></div>
        <div className="workspace-card">
          <div className="workspace-label">Workspace</div>
          <div className="workspace-name">{workspace}</div>
        </div>
        <nav className="nav-groups">
          {groups.map((group) => (
            <div className="nav-group" key={group.label}>
              <div className="nav-label">{group.label}</div>
              {group.items.map((item) => (
                <NavLink key={item.path} to={item.path} end={item.path === '/'} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                  <NavIcon name={item.icon} />
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
      </aside>
      <div className="main">
        <header className="topbar">
          <div className="crumb"><span>{workspace}</span><span className="crumb-sep">/</span><b>{pageTitle(location.pathname)}</b></div>
          <div className="topbar-right"><OrganizationSwitcher hidePersonal /><UserButton /></div>
        </header>
        <main className="content"><Outlet /></main>
      </div>
    </div>
  )
}

export function StatusChip({ status }: { status: string }) {
  const key = status === 'succeeded' || status === 'applied' || status === 'active' || status === 'completed' || status === 'delivered' ? 'succeeded'
    : status === 'failed' || status === 'dead_lettered' || status === 'dead' || status === 'completed_with_failures' ? 'failed'
    : status === 'running' || status === 'leased' || status === 'sending' ? 'running'
    : status === 'retry_wait' || status === 'pending' || status === 'paused' || status === 'failed_retry' ? 'retry'
    : 'ready'
  return <span className={`chip ${key}`}>{status.replaceAll('_', ' ')}</span>
}

export function PageHeader({ title, subtitle, children }: { title: string; subtitle?: string; children?: React.ReactNode }) {
  return (
    <div className="page-head">
      <div><h1>{title}</h1>{subtitle && <p className="sub">{subtitle}</p>}</div>
      {children && <div className="actions">{children}</div>}
    </div>
  )
}
