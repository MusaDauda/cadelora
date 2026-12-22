import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Show, SignIn, useAuth } from '@clerk/react'
import { Shell } from './components/Shell'
import { RouteFallback } from './components/ui'

const RunsPage = lazy(() => import('./features/runs/RunsPage').then(m => ({ default: m.RunsPage })))
const TasksPage = lazy(() => import('./features/tasks/TasksPage').then(m => ({ default: m.TasksPage })))
const RunDetailPage = lazy(() => import('./features/runs/RunDetailPage').then(m => ({ default: m.RunDetailPage })))
const ActionsPage = lazy(() => import('./features/actions/ActionsPage').then(m => ({ default: m.ActionsPage })))
const QueuesPage = lazy(() => import('./features/queues/QueuesPage').then(m => ({ default: m.QueuesPage })))
const WorkersPage = lazy(() => import('./features/workers/WorkersPage').then(m => ({ default: m.WorkersPage })))
const SchedulesPage = lazy(() => import('./features/schedules/SchedulesPage').then(m => ({ default: m.SchedulesPage })))
const BatchesPage = lazy(() => import('./features/batches/BatchesPage').then(m => ({ default: m.BatchesPage })))
const ArtifactsPage = lazy(() => import('./features/artifacts/ArtifactsPage').then(m => ({ default: m.ArtifactsPage })))
const SandboxesPage = lazy(() => import('./features/sandboxes/SandboxesPage').then(m => ({ default: m.SandboxesPage })))
const UsageBillingPage = lazy(() => import('./features/usage/UsageBillingPage').then(m => ({ default: m.UsageBillingPage })))
const SettingsPage = lazy(() => import('./features/settings/SettingsPage').then(m => ({ default: m.SettingsPage })))
const NotificationsPage = lazy(() => import('./features/notifications/NotificationsPage').then(m => ({ default: m.NotificationsPage })))
const AuditPage = lazy(() => import('./features/audit/AuditPage').then(m => ({ default: m.AuditPage })))
const SharePage = lazy(() => import('./features/share/SharePage').then(m => ({ default: m.SharePage })))
const OAuthConsentPage = lazy(() => import('./features/oauth/OAuthConsentPage').then(m => ({ default: m.OAuthConsentPage })))
const AssistantPage = lazy(() => import('./features/assistant/AssistantPage').then(m => ({ default: m.AssistantPage })))
const LandingPage = lazy(() => import('./features/landing/LandingPage').then(m => ({ default: m.LandingPage })))
const PricingPage = lazy(() => import('./features/landing/PricingPage').then(m => ({ default: m.PricingPage })))
const DocsPage = lazy(() => import('./features/landing/DocsPage').then(m => ({ default: m.DocsPage })))

export default function App() {
  const location = useLocation()
  const { isLoaded, isSignedIn } = useAuth()
  if (location.pathname.startsWith('/share/')) {
    return <Suspense fallback={<RouteFallback />}><Routes><Route path="/share/:token" element={<SharePage />} /></Routes></Suspense>
  }
  const path = location.pathname.replace(/\/+$/, '') || '/'
  if (path === '/pricing' || path === '/docs') {
    return (
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/docs" element={<DocsPage />} />
        </Routes>
      </Suspense>
    )
  }
  if (path === '/' && (!isLoaded || !isSignedIn)) {
    return <Suspense fallback={<RouteFallback />}><LandingPage /></Suspense>
  }
  return (
    <>
      <Show when="signed-out">
        <div className="auth-screen"><div className="auth-brand"><img className="brand-mark" src="/favicon.svg" alt="" /><span className="brand-word">Cadelora</span></div><SignIn fallbackRedirectUrl={location.pathname === '/oauth/authorize' ? location.pathname + location.search : undefined} /></div>
      </Show>
      <Show when="signed-in">
        <Routes>
          <Route path="/oauth/authorize" element={<Suspense fallback={<RouteFallback />}><OAuthConsentPage /></Suspense>} />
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
