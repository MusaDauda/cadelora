import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Show, SignIn } from '@clerk/react'
import { Shell } from './components/Shell'
import { RunsPage } from './features/runs/RunsPage'
import { TasksPage } from './features/tasks/TasksPage'
import { RunDetailPage } from './features/runs/RunDetailPage'
import { ActionsPage } from './features/actions/ActionsPage'
import { QueuesPage } from './features/queues/QueuesPage'
import { WorkersPage } from './features/workers/WorkersPage'
import { SchedulesPage } from './features/schedules/SchedulesPage'
import { BatchesPage } from './features/batches/BatchesPage'
import { ArtifactsPage } from './features/artifacts/ArtifactsPage'
import { SandboxesPage } from './features/sandboxes/SandboxesPage'
import { UsageBillingPage } from './features/usage/UsageBillingPage'
import { SettingsPage } from './features/settings/SettingsPage'
import { NotificationsPage } from './features/notifications/NotificationsPage'
import { AuditPage } from './features/audit/AuditPage'
import { SharePage } from './features/share/SharePage'
import { OAuthConsentPage } from './features/oauth/OAuthConsentPage'
import { AssistantPage } from './features/assistant/AssistantPage'

export default function App() {
  const location = useLocation()
  if (location.pathname.startsWith('/share/')) {
    return <Routes><Route path="/share/:token" element={<SharePage />} /></Routes>
  }
  return (
    <>
      <Show when="signed-out"><div className="auth-screen"><div className="auth-brand"><img className="brand-mark" src="/favicon.svg" alt="" /><span className="brand-word">Cadelora</span></div><SignIn fallbackRedirectUrl={location.pathname === '/oauth/authorize' ? location.pathname + location.search : undefined} /></div></Show>
      <Show when="signed-in">
        <Routes>
          <Route path="/oauth/authorize" element={<OAuthConsentPage />} />
          <Route element={<Shell />}>
            <Route path="/" element={<RunsPage />} />
            <Route path="/assistant" element={<AssistantPage />} />
            <Route path="/runs/:id" element={<RunDetailPage />} />
            <Route path="/tasks" element={<TasksPage />} />
            <Route path="/actions" element={<ActionsPage />} />
            <Route path="/schedules" element={<SchedulesPage />} />
            <Route path="/batches" element={<BatchesPage />} />
            <Route path="/artifacts" element={<ArtifactsPage />} />
            <Route path="/sandboxes" element={<SandboxesPage />} />
            <Route path="/queues" element={<QueuesPage />} />
            <Route path="/workers" element={<WorkersPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/usage-billing" element={<UsageBillingPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/audit" element={<AuditPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </Show>
    </>
  )
}
