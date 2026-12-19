import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '@clerk/react'
import { apiFetch, type Billing, type BillingPlan, type UsageEvent, type UsageSummary } from '../../lib/api'
import { PageHeader, StatusChip } from '../../components/Shell'
import { EmptyState, Icon, formatDateTime, formatUsd, relativeTime, shortId, useConfirm, useToast } from '../../components/ui'
import { BrandIcon } from '../../components/BrandIcon'
import { useRole } from '../../lib/role'

function minutes(seconds: number) { return Math.round(seconds / 60) }
function capLabel(mode: string) { return mode === 'hard_cap' ? 'Stops at limit' : mode === 'soft_cap' ? 'Billed overage' : mode.replaceAll('_', ' ') }
function reasonLabel(reason: string) { return reason.replaceAll('_', ' ') }

export function UsageBillingPage() {
  const { getToken } = useAuth()
  const { canBill } = useRole()
  const confirm = useConfirm()
  const toast = useToast()
  const [summary, setSummary] = useState<UsageSummary | null>(null)
  const [events, setEvents] = useState<UsageEvent[]>([])
  const [billing, setBilling] = useState<Billing | null>(null)
  const [plans, setPlans] = useState<BillingPlan[]>([])
  const [configured, setConfigured] = useState(false)
  const [loading, setLoading] = useState(true)
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')
  const [showAllEvents, setShowAllEvents] = useState(false)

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
    setError('')
    try {
      const token = await getToken()
      const data = await apiFetch<{ url: string }>('/api/v1/billing/checkout', token, {
        method: 'POST', body: JSON.stringify({ plan: planId }),
      })
      window.location.assign(data.url)
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Could not start checkout.', 'error')
    } finally {
      setBusy('')
    }
  }

  async function cancelSubscription() {
    if (!billing) return
    const ok = await confirm({
      title: 'Cancel at period end?',
      description: billing.currentPeriodEnd
        ? `Your plan stays active until ${formatDateTime(billing.currentPeriodEnd)}. After that, runs stop until you choose a plan. You can resume before then.`
        : 'Your plan stays active until the end of the current billing period. After that, runs stop until you choose a plan. You can resume before then.',
      confirmLabel: 'Cancel at period end',
      tone: 'danger',
    })
    if (!ok) return
    setBusy('cancel')
    try {
      const token = await getToken()
      const data = await apiFetch<{ billing: Billing }>('/api/v1/billing/cancel', token, { method: 'POST' })
      setBilling(data.billing)
      toast('Subscription will end at period end')
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Could not cancel the subscription.', 'error')
    } finally {
      setBusy('')
    }
  }

  async function resumeSubscription() {
    setBusy('resume')
    try {
      const token = await getToken()
      const data = await apiFetch<{ billing: Billing }>('/api/v1/billing/resume', token, { method: 'POST' })
      setBilling(data.billing)
      toast('Subscription resumed')
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Could not resume the subscription.', 'error')
    } finally {
      setBusy('')
    }
  }

  async function openPortal() {
    setBusy('portal')
    setError('')
    try {
      const token = await getToken()
      const data = await apiFetch<{ url: string }>('/api/v1/billing/portal', token, { method: 'POST' })
      window.location.assign(data.url)
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Could not open the billing portal.', 'error')
    } finally {
      setBusy('')
    }
  }

  const usedPercent = summary && summary.includedSeconds > 0
    ? Math.min(100, Math.round((summary.usedSeconds / summary.includedSeconds) * 100))
    : 0
  const barTone = usedPercent >= 95 ? 'over' : usedPercent >= 70 ? 'warn' : ''

  const chart = useMemo(() => {
    const days: { key: string; label: string; seconds: number }[] = []
    const now = new Date()
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i)
      days.push({ key: `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`, label: d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' }), seconds: 0 })
    }
    const byKey = new Map(days.map((d) => [d.key, d]))
    for (const e of events) {
      const d = new Date(e.createdAt)
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
      const bucket = byKey.get(key)
      if (bucket) bucket.seconds += e.seconds
    }
    const max = Math.max(1, ...days.map((d) => d.seconds))
    return { days, max }
  }, [events])

  return (
    <>
      <PageHeader title="Usage & billing" subtitle="Worker minutes, spend and plan for the current billing period.">
        <button type="button" className="icon-btn" aria-label="Refresh usage" onClick={() => void load()}><Icon name="refresh" size={15} /></button>
      </PageHeader>
      {error && <div className="callout error" role="alert">{error}</div>}
      {loading && !loaded ? <div className="card"><EmptyState icon="billing" title="Loading usage…" /></div> : loaded && summary && (
        <>
          <div className="stat-grid cols-3">
            <div className="stat">
              <span className="stat-icon"><Icon name="layers" size={15} /></span>
              <div className="label">Plan</div>
              <div className="value" style={{ textTransform: 'capitalize' }}>{summary.plan}</div>
              <div className="muted">{summary.state.replaceAll('_', ' ')} · {capLabel(summary.capMode)}</div>
            </div>
            <div className="stat">
              <span className="stat-icon"><Icon name="clock" size={15} /></span>
              <div className="label">Used this month</div>
              <div className="value">{minutes(summary.usedSeconds)} min</div>
              <div className="muted">of {minutes(summary.includedSeconds)} min · {minutes(summary.remainingSeconds)} left</div>
            </div>
            <div className="stat">
              <span className="stat-icon"><Icon name="billing" size={15} /></span>
              <div className="label">Spend</div>
              <div className="value">{formatUsd(summary.billedCents)}</div>
              <div className="muted">{summary.spendCapCents > 0 ? `of ${formatUsd(summary.spendCapCents)} spend cap` : 'no spend cap set'}</div>
            </div>
          </div>

          <section className="card pad">
            <div className="timeline-head" style={{ marginBottom: 10 }}>
              <h2 style={{ margin: 0 }}>Usage this period</h2>
              <span className="muted small">{usedPercent}% of allowance</span>
            </div>
            <div className="progress" role="progressbar" aria-valuenow={usedPercent} aria-valuemin={0} aria-valuemax={100} aria-label="Monthly allowance used">
              <div className={`bar ${barTone}`} style={{ width: `${usedPercent}%` }} />
            </div>
            <div className="inline-meta" style={{ marginTop: 10 }}>
              <span>{summary.activeReservations} of {summary.maxConcurrency} slots active</span>
              <span className="dot" />
              <span>{summary.capMode === 'hard_cap' ? 'Stops at the monthly limit' : 'Billed overage until the spend cap'}</span>
              {summary.sandboxSeconds ? <><span className="dot" /><span>{Math.round((summary.sandboxSeconds ?? 0) / 60)} vCPU-min · {formatUsd(summary.sandboxCostCents ?? 0)} sandbox</span></> : null}
            </div>
            <div className="divider" />
            <h2>Last 14 days</h2>
            {events.length === 0 ? <EmptyState icon="activity" title="No usage yet this month" description="Completed attempts and sandbox usage will show up here." /> : (
              <div className="usage-chart" aria-label="Worker seconds used per day">
                {chart.days.map((d, i) => (
                  <div className="usage-bar-col" key={d.key} title={`${d.label}: ${minutes(d.seconds)} min`}>
                    <div className="usage-bar" style={{ height: `${Math.max(2, Math.round((d.seconds / chart.max) * 100))}%`, opacity: d.seconds === 0 ? .18 : .85 }} />
                    {(i % 3 === 0 || i === chart.days.length - 1) && <span className="usage-bar-label">{d.label.split(' ')[0]}</span>}
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="card pad" style={{ marginTop: 14 }}>
            <div className="timeline-head" style={{ marginBottom: 10 }}>
              <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 6 }}><BrandIcon name="stripe" size={16} /> Plan & billing</h2>
              {billing?.customerId && canBill && <button type="button" className="btn sm" disabled={busy === 'portal'} onClick={() => void openPortal()}>{busy === 'portal' ? 'Opening…' : 'Manage billing'}</button>}
            </div>
            {billing?.customerId && (
              <div className="billing-current">
                <BrandIcon name="stripe" size={14} />
                <StatusChip status={billing.status === 'active' ? 'active' : billing.status} />
                {billing.currentPeriodEnd && <span className="muted">{billing.cancelAtPeriodEnd ? 'Ends' : 'Renews'} {formatDateTime(billing.currentPeriodEnd)}</span>}
              </div>
            )}
            {billing?.subscriptionId && canBill && (billing.status === 'active' || billing.status === 'past_due_grace') && (
              <div className="cell-actions" style={{ marginBottom: 10 }}>
                {billing.cancelAtPeriodEnd ? (
                  <button type="button" className="btn sm" disabled={busy === 'resume'} onClick={() => void resumeSubscription()}>{busy === 'resume' ? 'Resuming…' : 'Resume subscription'}</button>
                ) : (
                  <button type="button" className="btn sm danger" disabled={busy === 'cancel'} onClick={() => void cancelSubscription()}>{busy === 'cancel' ? 'Cancelling…' : 'Cancel at period end'}</button>
                )}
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
                  <div className={`plan ${current ? 'featured' : ''}`} key={plan.id}>
                    <div className="timeline-head" style={{ width: '100%' }}>
                      <span className="plan-name" style={{ textTransform: 'capitalize' }}>{plan.name}</span>
                      {current && <span className="chip success"><Icon name="check" size={12} /> Current</span>}
                    </div>
                    <div className="muted">{minutes(plan.includedSeconds)} worker minutes / month</div>
                    <div className="muted">Up to {plan.maxConcurrency} concurrent runs</div>
                    {canBill && (
                      <button type="button" className="btn primary" style={{ marginTop: 8 }} disabled={!configured || !plan.available || busy === plan.id || current || hasSubscription} onClick={() => void startCheckout(plan.id)}>
                        {current ? 'Current plan' : busy === plan.id ? 'Starting…' : hasSubscription ? 'Manage plan above' : `Choose ${plan.name}`}
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
            {!configured && <p className="muted" style={{ marginTop: 10 }}>Billing checkout is not configured in this environment.</p>}
          </section>

          <section className="card" style={{ marginTop: 14 }}>
            <div className="card pad" style={{ border: 0, borderRadius: 0, paddingBottom: 10 }}>
              <div className="timeline-head">
                <div>
                  <h2 style={{ marginBottom: 2 }}>Usage events</h2>
                  <p className="muted">Recent billable and free usage recorded for this workspace.</p>
                </div>
                {events.length > 5 && <button type="button" className="btn sm" onClick={() => setShowAllEvents((v) => !v)}>{showAllEvents ? 'Show less' : `Show all ${events.length}`}</button>}
              </div>
            </div>
            {events.length === 0 ? <EmptyState icon="activity" title="No usage events yet" /> : (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>When</th><th>Run</th><th>Reason</th><th>Amount</th><th>Cost</th></tr></thead>
                  <tbody>
                    {(showAllEvents ? events : events.slice(0, 5)).map((e) => (
                      <tr key={e.id}>
                        <td title={formatDateTime(e.createdAt)}>{relativeTime(e.createdAt)}</td>
                        <td className="mono">{e.jobId ? shortId(e.jobId) : e.sandboxId ? `sandbox ${shortId(e.sandboxId, 6)}` : '—'}</td>
                        <td><span className="chip neutral">{reasonLabel(e.reason)}</span></td>
                        <td className="mono">{e.metricCode === 'sandbox_vcpu_seconds' ? `${Math.round(e.seconds / 60)} vCPU-min` : `${e.seconds}s`}</td>
                        <td>{e.costCents === 0 ? <span className="muted">Included</span> : formatUsd(e.costCents)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </>
  )
}
