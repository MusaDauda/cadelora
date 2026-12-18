import { useEffect, useState } from 'react'
import { NavLink, Navigate, Route, Routes } from 'react-router-dom'
import { SignedIn, SignedOut, SignIn, UserButton, useAuth } from '@clerk/clerk-react'

type Job = { id: string; task: string; status: string; attemptCount: number; createdAt: string }
const nav = ['Runs', 'Actions', 'Schedules', 'Batches', 'Queues', 'Workers', 'Sandboxes', 'Usage & billing', 'Settings']

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">cadelora</div>
      {nav.map((item) => (
        <NavLink key={item} to={item === 'Runs' ? '/' : `/${item.toLowerCase().replace(/[^a-z]+/g, '-')}`} end={item === 'Runs'} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>{item}</NavLink>
      ))}
    </aside>
  )
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="app">
      <Sidebar />
      <div className="main">
        <header className="topbar">
          <div className="crumb">Acme Production / <b>Runs</b></div>
          <div style={{ marginLeft: 'auto' }}><UserButton /></div>
        </header>
        <main className="content">{children}</main>
      </div>
    </div>
  )
}

function RunsPage() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { getToken } = useAuth()
  useEffect(() => {
    let active = true
    getToken().then((token) => fetch('/api/v1/jobs', { headers: token ? { Authorization: `Bearer ${token}` } : {} }))
      .then(async (r) => { if (!r.ok) throw new Error(await r.text()); return r.json() })
      .then((d) => { if (active) setJobs(d.jobs ?? []) })
      .catch(() => { if (active) setError('Could not load runs.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [getToken])
  return (
    <>
      <h1>Runs</h1>
      <p className="sub">Every task execution across your workspace, in trigger order.</p>
      <div className="card">
        {loading ? <div className="empty">Loading runs…</div> : error ? <div className="empty">{error}</div> : jobs.length === 0 ? <div className="empty">No runs yet. Create a run through the API to get started.</div> : (
          <table>
            <thead><tr><th>Run</th><th>Task</th><th>Status</th><th>Attempts</th><th>Created</th></tr></thead>
            <tbody>
              {jobs.map((j) => (
                <tr key={j.id}>
                  <td className="mono">{j.id.slice(0, 8)}</td>
                  <td>{j.task}</td>
                  <td><span className={`chip ${j.status}`}>{j.status}</span></td>
                  <td>{j.attemptCount}</td>
                  <td>{new Date(j.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  )
}

function Placeholder({ title }: { title: string }) {
  return <><h1>{title}</h1><p className="sub">This surface is being wired to the Cadelora control plane.</p><div className="card"><div className="empty">Coming online.</div></div></>
}

export default function App() {
  return (
    <>
      <SignedOut><div style={{ display: 'grid', placeItems: 'center', minHeight: '100vh' }}><SignIn /></div></SignedOut>
      <SignedIn>
        <Routes>
          <Route path="/" element={<Shell><RunsPage /></Shell>} />
          {nav.slice(1).map((item) => {
            const path = '/' + item.toLowerCase().replace(/[^a-z]+/g, '-')
            return <Route key={item} path={path} element={<Shell><Placeholder title={item} /></Shell>} />
          })}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </SignedIn>
    </>
  )
}
