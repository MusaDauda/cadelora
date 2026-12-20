import { useEffect, useState } from 'react'
import { useAuth } from '@clerk/react'
import { apiFetch, type Billing, type BillingPlan, type UsageEvent, type UsageSummary } from '../../lib/api'
import { PageHeader, StatusChip } from '../../components/Shell'
import { EmptyState, ErrorCallout, Icon, TableSkeleton, formatDateTime, formatUsd, relativeTime, shortId, useConfirm, useToast } from '../../components/ui'
import { BrandIcon } from '../../components/BrandIcon'
import { useRole } from '../../lib/role'
import { useLiveRefresh } from '../../lib/live'

function minutes(seconds: number) { return Math.round(seconds / 60) }
function capLabel(mode: string) { return mode === 'hard_cap' ? 'Stops at limit' : mode === 'soft_cap' ? 'Billed overage' : mode.replaceAll('_', ' ') }
function reasonLabel(reason: string) { return reason.replaceAll('_', ' ') }

type WorkerDay = { date: string; seconds: number }

function WorkerChart({ days }: { days: WorkerDay[] }) {
  const [selected, setSelected] = useState<string>()
  const active = days.find(day => day.date === selected) ?? days.at(-1)
  if (!active) return <p className="muted">Daily usage is unavailable.</p>
  const peak = Math.max(...days.map(day => day.seconds))
  if (!peak) return <EmptyState icon="activity" title="No worker usage in the last 14 days" />
  const scale = Math.ceil(peak / 60)
  const date = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', timeZone: 'UTC' })
  const label = (day: WorkerDay) => date.format(new Date(day.date))
  const duration = (day: WorkerDay) => `${Math.floor(day.seconds / 60)}m ${day.seconds % 60}s`

  return (
    <figure className="worker-chart">
      <figcaption>
        <span>Worker time · Last 14 days (UTC)</span>
        <output aria-live="polite">{label(active)} · {duration(active)}</output>
      </figcaption>
      <div className="usage-chart">
        <div className="usage-scale" aria-hidden="true"><span>{scale} min</span><span>{scale % 2 === 0 ? scale / 2 : (scale / 2).toFixed(1)}</span><span>0</span></div>
        {days.map((day, i) => (
          <button type="button" key={day.date} className="usage-bar-col" aria-pressed={active === day}
            aria-label={`${label(day)}, ${duration(day)}`} onClick={() => setSelected(day.date)}
            onFocus={() => setSelected(day.date)} onPointerEnter={() => setSelected(day.date)}>
            <span className="usage-bar" style={{ height: `${day.seconds / (scale * 60) * 100}%` }} />
            {(i === 0 || i === 4 || i === 9 || i === days.length - 1) && <span className="usage-bar-label">{label(day)}</span>}
          </button>
        ))}
      </div>
    </figure>
  )
}

export function UsageBillingPage() {
  const { getToken } = useAuth()
  const { canBill } = useRole()
  const confirm = useConfirm()
  const toast = useToast()
  const [summary, setSummary] = useState<UsageSummary | null>(null)
  const [days, setDays] = useState<WorkerDay[]>([])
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
        apiFetch<{ summary: UsageSummary; events: UsageEvent[]; dailyWorkerUsage: WorkerDay[] }>('/api/v1/usage', token),
        apiFetch<{ billing: Billing | null; configured: boolean; plans: BillingPlan[] }>('/api/v1/billing', token),
      ])
      setSummary(usageData.summary)
      setEvents(usageData.events ?? [])
      setDays(usageData.dailyWorkerUsage ?? [])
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

  useLiveRefresh(load, 5000)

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

  return (
    <>
      <PageHeader title="Usage & billing">
        <button type="button" className="icon-btn" aria-label="Refresh usage" onClick={() => void load()}><Icon name="refresh" size={15} /></button>
      </PageHeader>
      {error && <ErrorCallout message={error} onRetry={() => void load()} />}
      {loading && !loaded ? <div className="card"><TableSkeleton rows={5} cols={4} /></div> : loaded && summary && (
        <>
          <div className="stat-grid cols-3">
            <div className="stat">
              <div className="label">Plan</div>
              <div className="value" style={{ textTransform: 'capitalize' }}>{summary.plan}</div>
              <div className="muted">{summary.state.replaceAll('_', ' ')} · {capLabel(summary.capMode)}</div>
            </div>
            <div className="stat">
              <div className="label">Used this month</div>
              <div className="value">{minutes(summary.usedSeconds)} min</div>
              <div className="muted">of {minutes(summary.includedSeconds)} min · {minutes(summary.remainingSeconds)} left</div>
            </div>
            <div className="stat">
              <div className="label">Spend</div>
              <div className="value">{formatUsd(summary.billedCents)}</div>
              <div className="muted">{summary.spendCapCents > 0 ? `of ${formatUsd(summary.spendCapCents)} spend cap` : 'no spend cap set'}</div>
            </div>
          </div>

          <section className="card pad">
            <div className="timeline-head" style={{ marginBottom: 10 }}>
              <h2 style={{ margin: 0 }}>Monthly allowance</h2>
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
            <WorkerChart days={days} />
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
                    {canBill && !current && !hasSubscription && configured && (
                      <button type="button" className="btn primary" style={{ marginTop: 8 }} disabled={!plan.available || busy === plan.id} onClick={() => void startCheckout(plan.id)}>
                        {busy === plan.id ? 'Starting…' : `Choose ${plan.name}`}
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
                  <p className="muted">Up to 50 recent events this month.</p>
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
                        <td data-label="When" title={formatDateTime(e.createdAt)}>{relativeTime(e.createdAt)}</td>
                        <td data-label="Run" className="mono">{e.jobId ? shortId(e.jobId) : e.sandboxId ? `sandbox ${shortId(e.sandboxId, 6)}` : '—'}</td>
                        <td data-label="Reason"><span className="chip neutral">{reasonLabel(e.reason)}</span></td>
                        <td data-label="Amount" className="mono">{e.metricCode === 'sandbox_vcpu_seconds' ? `${Math.round(e.seconds / 60)} vCPU-min` : `${e.seconds}s`}</td>
                        <td data-label="Cost">{e.costCents === 0 ? <span className="muted">Included</span> : formatUsd(e.costCents)}</td>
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
