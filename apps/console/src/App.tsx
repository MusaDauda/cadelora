import { Navigate, Route, Routes } from 'react-router-dom'
import { SignedIn, SignedOut, SignIn } from '@clerk/clerk-react'
import { Shell } from './components/Shell'
import { RunsPage } from './features/runs/RunsPage'
import { RunDetailPage } from './features/runs/RunDetailPage'
import { ActionsPage } from './features/actions/ActionsPage'
import { QueuesPage } from './features/queues/QueuesPage'
import { WorkersPage } from './features/workers/WorkersPage'
import { SchedulesPage } from './features/schedules/SchedulesPage'
import { BatchesPage } from './features/batches/BatchesPage'
import { ArtifactsPage } from './features/artifacts/ArtifactsPage'
import { UsageBillingPage } from './features/usage/UsageBillingPage'
import { SettingsPage } from './features/settings/SettingsPage'

function Placeholder({ title }: { title: string }) {
  return <><h1>{title}</h1><p className="sub">This surface is being wired to the Cadelora control plane.</p><div className="card"><div className="empty">Coming online.</div></div></>
}

export default function App() {
  return (
    <>
      <SignedOut><div className="auth-screen"><SignIn /></div></SignedOut>
      <SignedIn>
        <Routes>
          <Route element={<Shell />}>
            <Route path="/" element={<RunsPage />} />
            <Route path="/runs/:id" element={<RunDetailPage />} />
            <Route path="/actions" element={<ActionsPage />} />
            <Route path="/schedules" element={<SchedulesPage />} />
            <Route path="/batches" element={<BatchesPage />} />
            <Route path="/artifacts" element={<ArtifactsPage />} />
            <Route path="/queues" element={<QueuesPage />} />
            <Route path="/workers" element={<WorkersPage />} />
            <Route path="/sandboxes" element={<Placeholder title="Sandboxes" />} />
            <Route path="/usage-billing" element={<UsageBillingPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </SignedIn>
    </>
  )
}
