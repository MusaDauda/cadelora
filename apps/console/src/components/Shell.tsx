import { NavLink, Outlet } from 'react-router-dom'
import { UserButton, useOrganization } from '@clerk/react'

const nav = [
  { label: 'Runs', path: '/' },
  { label: 'Actions', path: '/actions' },
  { label: 'Schedules', path: '/schedules' },
  { label: 'Batches', path: '/batches' },
  { label: 'Artifacts', path: '/artifacts' },
  { label: 'Queues', path: '/queues' },
  { label: 'Workers', path: '/workers' },
  { label: 'Notifications', path: '/notifications' },
  { label: 'Usage & billing', path: '/usage-billing' },
  { label: 'Settings', path: '/settings' },
  { label: 'Audit log', path: '/audit' },
]

export function Shell() {
  const { organization } = useOrganization()
  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">cadelora</div>
        <div className="workspace">{organization?.name || 'Workspace'}</div>
        {nav.map((item) => (
          <NavLink key={item.path} to={item.path} end={item.path === '/'} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            {item.label}
          </NavLink>
        ))}
      </aside>
      <div className="main">
        <header className="topbar">
          <div className="crumb">{organization?.name || 'Workspace'} / <b>Cadelora</b></div>
          <div className="topbar-right"><UserButton /></div>
        </header>
        <main className="content"><Outlet /></main>
      </div>
    </div>
  )
}

export function StatusChip({ status }: { status: string }) {
  const key = status === 'succeeded' || status === 'applied' ? 'succeeded'
    : status === 'failed' || status === 'dead_lettered' ? 'failed'
    : status === 'running' || status === 'leased' ? 'running'
    : status === 'retry_wait' || status === 'pending' ? 'retry'
    : status === 'absent' ? 'ready'
    : 'ready'
  return <span className={`chip ${key}`}>{status.replace('_', ' ')}</span>
}

export function PageHeader({ title, subtitle, children }: { title: string; subtitle?: string; children?: React.ReactNode }) {
  return (
    <div className="page-head">
      <div><h1>{title}</h1>{subtitle && <p className="sub">{subtitle}</p>}</div>
      {children && <div className="actions">{children}</div>}
    </div>
  )
}
