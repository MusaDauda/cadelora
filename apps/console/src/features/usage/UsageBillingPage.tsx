import { useEffect, useState } from 'react'
import { useAuth } from '@clerk/react'
import { apiFetch, type Billing, type BillingPlan, type UsageEvent, type UsageSummary } from '../../lib/api'
import { PageHeader } from '../../components/Shell'
import { useRole } from '../../lib/role'

function minutes(seconds: number) { return Math.round(seconds / 60) }

export function UsageBillingPage() {
  const { getToken } = useAuth()
  const { canBill } = useRole()
  const [summary, setSummary] = useState<UsageSummary | null>(null)
  const [events, setEvents] = useState<UsageEvent[]>([])
  const [billing, setBilling] = useState<Billing | null>(null)
  const [plans, setPlans] = useState<BillingPlan[]>([])
  const [configured, setConfigured] = useState(false)
  const [loading, setLoading] = useState(true)
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [busy, setBusy] = useState('')

  async function load() {
    setLoading(true)
    setError('')
    try {
      const token = await getToken()
      const [usageData, billingData] = await Promise.all([
        apiFetch<{ summary: UsageSummary; events: UsageEvent[] }>('/api/v1/usage', token),
        apiFetch<{ billing: Billing | null; configured: boolean; plans: BillingPlan[] }>('/api/v1/billing', token),
      ])
      setSummary(usageData.summary)
      setEvents(usageData.events ?? [])
      setBilling(billingData.billing)
      setPlans(billingData.plans ?? [])
      setConfigured(billingData.configured)
      setLoaded(true)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load usage.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void load() }, [])

  async function startCheckout(planId: string) {
    setBusy(planId)
    setActionError('')
    try {
      const token = await getToken()
      const data = await apiFetch<{ url: string }>('/api/v1/billing/checkout', token, {
        method: 'POST', body: JSON.stringify({ plan: planId }),
      })
      window.location.assign(data.url)
    } catch (e) {
      setActionError(e instanceof Error ? e.message : 'Could not start checkout.')
    } finally {
      setBusy('')
    }
  }

  async function openPortal() {
    setBusy('portal')
    setActionError('')
    try {
      const token = await getToken()
      const data = await apiFetch<{ url: string }>('/api/v1/billing/portal', token, { method: 'POST' })
      window.location.assign(data.url)
    } catch (e) {
      setActionError(e instanceof Error ? e.message : 'Could not open the billing portal.')
    } finally {
      setBusy('')
    }
  }

  const usedPercent = summary && summary.includedSeconds > 0
    ? Math.min(100, Math.round((summary.usedSeconds / summary.includedSeconds) * 100))
    : 0

  return (
    <>
      <PageHeader title="Usage & billing" subtitle="Worker minutes, plan and spend for the current billing period.">
        <button className="btn" onClick={() => void load()}>Refresh</button>
      </PageHeader>
      {error && <div className="callout error" role="alert">{error}</div>}
      {actionError && <div className="callout error" role="alert">{actionError}</div>}
      {loading && !loaded ? <div className="empty">Loading usage…</div> : loaded && summary && (
        <>
          <div className="stat-grid">
            <div className="stat"><div className="label">Plan</div><div className="value">{summary.plan}</div><div className="muted">{summary.state.replaceAll('_', ' ')}</div></div>
            <div className="stat"><div className="label">Used this month</div><div className="value">{minutes(summary.usedSeconds)} min</div><div className="muted">of {minutes(summary.includedSeconds)} min included</div></div>
            <div className="stat"><div className="label">Remaining</div><div className="value">{minutes(summary.remainingSeconds)} min</div><div className="muted">{summary.capMode.replaceAll('_', ' ')}</div></div>
            <div className="stat"><div className="label">Active leases</div><div className="value">{summary.activeReservations}</div><div className="muted">max {summary.maxConcurrency} at once</div></div>
          </div>
          <div className="card pad">
            <h2>Allowance</h2>
            <div className="progress" role="progressbar" aria-valuenow={usedPercent} aria-valuemin={0} aria-valuemax={100} aria-label="Monthly allowance used">
              <div className="bar" style={{ width: `${usedPercent}%` }} />
            </div>
            <p className="muted">{usedPercent}% of the monthly allowance used.</p>
          </div>
          <section className="card pad">
            <h2>Plan & billing</h2>
            {billing?.customerId && (
              <div className="billing-current">
                <span>Billing status: <b>{billing.status.replaceAll('_', ' ')}</b></span>
                {billing.currentPeriodEnd && <span className="muted">{billing.cancelAtPeriodEnd ? 'Ends' : 'Renews'} {new Date(billing.currentPeriodEnd).toLocaleDateString()}</span>}
                {canBill && <button className="btn" disabled={busy === 'portal'} onClick={() => void openPortal()}>{busy === 'portal' ? 'Opening…' : 'Manage billing'}</button>}
              </div>
            )}
            {!canBill && <p className="muted">Only workspace owners, admins or billing can change the plan.</p>}
            <div className="plan-grid">
              {plans.map((plan) => {
                const current = billing
                  ? billing.plan === plan.id && billing.status === 'active'
                  : summary.plan === plan.id && summary.state === 'active'
                const hasSubscription = Boolean(billing?.subscriptionId && billing.status !== 'cancelled' && billing.status !== 'inactive')
                return (
                  <div className="plan" key={plan.id}>
                    <div className="plan-name">{plan.name}</div>
                    <div className="muted">{minutes(plan.includedSeconds)} worker minutes / month</div>
                    <div className="muted">Up to {plan.maxConcurrency} concurrent runs</div>
                    {canBill && <button className="btn primary" disabled={!configured || !plan.available || busy === plan.id || current || hasSubscription} onClick={() => void startCheckout(plan.id)}>
                      {current ? 'Current plan' : busy === plan.id ? 'Starting…' : hasSubscription ? 'Manage plan above' : `Choose ${plan.name}`}
                    </button>}
                  </div>
                )
              })}
            </div>
            {!configured && <p className="muted">Billing checkout is not configured in this environment.</p>}
          </section>
          <div className="card">
            <table>
              <thead><tr><th>When</th><th>Run</th><th>Reason</th><th>Seconds</th><th>Cost</th></tr></thead>
              <tbody>
                {events.length === 0 ? <tr><td colSpan={5}><div className="empty">No usage yet this month.</div></td></tr> : events.map((e) => (
                  <tr key={e.id}>
                    <td>{new Date(e.createdAt).toLocaleString()}</td>
                    <td className="mono">{e.jobId?.slice(0, 8) || '—'}</td>
                    <td>{e.reason.replaceAll('_', ' ')}</td>
                    <td>{e.seconds}</td>
                    <td>{e.costCents === 0 ? 'Included' : `$${(e.costCents / 100).toFixed(2)}`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  )
}
