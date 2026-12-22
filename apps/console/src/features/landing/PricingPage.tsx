import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import './landing.css'
import './pages.css'
import { Arrow, PublicFooter, PublicHeader, useHashScroll, useScrollReveal } from './PublicChrome'

const plans = [
  {
    name: 'Pro',
    kicker: 'For one team',
    minutes: '120',
    concurrency: '5',
    cta: 'Choose Pro in console',
    featured: false,
  },
  {
    name: 'Team',
    kicker: 'For bigger queues',
    minutes: '600',
    concurrency: '20',
    cta: 'Choose Team in console',
    featured: true,
  },
]

const comparison = [
  ['Included worker time', '120 min / month', '600 min / month'],
  ['Concurrent runs', '5', '20'],
  ['Cap behavior', 'Soft cap · metered overage', 'Soft cap · metered overage'],
  ['Built-in tasks', 'All 10', 'All 10'],
  ['MCP + OAuth 2.1', 'Included', 'Included'],
  ['Sandboxes', 'Up to 3 active', 'Up to 3 active'],
  ['Audit + share links', 'Included', 'Included'],
  ['Checkout', 'Stripe Checkout', 'Stripe Checkout'],
]

const billingSteps = [
  { idx: '01', title: 'Choose a plan', body: 'Pick Pro or Team in the console. Stripe Checkout handles payment and the invoice.' },
  { idx: '02', title: 'Work is metered', body: 'Included worker time covers the month. Work above the allowance is billed as overage on a soft cap.' },
  { idx: '03', title: 'Change or cancel', body: 'Open the billing portal to change payment details. Cancel at period end and resume before it ends.' },
]

const faqs = [
  { q: 'Where do I see the price?', a: 'Stripe Checkout shows the current plan price and invoice for your workspace before you subscribe.' },
  { q: 'What happens when I pass the allowance?', a: 'The workspace is on a soft cap. Overage is metered per worker-minute and shown in usage.' },
  { q: 'Can I cancel?', a: 'Yes. Cancel from the billing portal at the end of the current period, or resume before it ends.' },
]

export function PricingPage() {
  const rootRef = useRef<HTMLDivElement>(null)
  useScrollReveal(rootRef)
  useHashScroll()

  useEffect(() => {
    document.title = 'Pricing · Cadelora'
  }, [])

  return (
    <div className="lp lp-pages lp-pricing" ref={rootRef}>
      <PublicHeader page="pricing" />
      <main>
        <section className="lp-hero lp-pricing-hero">
          <div className="lp-wrap lp-hero-grid">
            <div className="lp-hero-copy">
              <p className="lp-kicker">Pricing</p>
              <h1>Pay for the work<br />you run.</h1>
              <p className="lp-lede">Two plans. The same queue, fencing and audit trail. Choose a plan in the console and Stripe Checkout shows the current price and invoice for your workspace.</p>
              <div className="lp-actions">
                <Link className="lp-btn lp-btn-accent" to="/runs">Start a run <Arrow /></Link>
                <Link className="lp-btn lp-btn-ghost" to="/docs">Read the docs</Link>
              </div>
              <p className="lp-meta lp-mono">Pro · Team · Monthly worker time · Stripe Checkout</p>
            </div>

            <div className="lp-meter-card" data-reveal>
              <div className="lp-meter-top">
                <span className="lp-mono">USAGE / THIS MONTH</span>
                <span className="lp-mono lp-meter-status">PRO · SOFT CAP</span>
              </div>
              <div className="lp-meter-body">
                <div className="lp-meter-row"><span>Worker time</span><b>42 <small>/ 120 min</small></b></div>
                <div className="lp-meter-bar"><i /></div>
                <div className="lp-meter-row"><span>Concurrent runs</span><b>2 <small>/ 5</small></b></div>
                <div className="lp-meter-row"><span>Overage</span><b>Metered</b></div>
              </div>
              <div className="lp-meter-foot">
                <span className="lp-mono">checked before dispatch</span>
                <span className="lp-mono">RunBudget</span>
              </div>
            </div>
          </div>
        </section>

        <section className="lp-section" id="plans">
          <div className="lp-wrap">
            <div className="lp-section-intro" data-reveal>
              <p className="lp-kicker">Plans</p>
              <h2>Two plans, same control plane.</h2>
              <p>Every plan includes all built-in tasks, MCP with OAuth, sandboxes and the run ledger.</p>
            </div>

            <div className="lp-plan-grid">
              {plans.map(plan => (
                <div className={`lp-plan-card${plan.featured ? ' is-featured' : ''}`} key={plan.name} data-reveal>
                  <div className="lp-plan-head">
                    <div>
                      <span className="lp-mono lp-plan-kicker">{plan.kicker}</span>
                      <h3>{plan.name}</h3>
                    </div>
                    {plan.featured && <span className="lp-plan-badge">Higher limits</span>}
                  </div>
                  <div className="lp-plan-metric">
                    <b>{plan.minutes}</b>
                    <span>worker minutes / month</span>
                  </div>
                  <div className="lp-plan-limits">
                    <div><span>Concurrent runs</span><b>{plan.concurrency}</b></div>
                    <div><span>Cap behavior</span><b>Soft cap</b></div>
                  </div>
                  <p className="lp-plan-note">Soft cap with metered overage.</p>
                  <Link className={`lp-btn ${plan.featured ? 'lp-btn-accent' : 'lp-btn-ink'}`} to="/usage-billing">
                    {plan.cta} <Arrow />
                  </Link>
                </div>
              ))}
            </div>

            <div className="lp-spec-table lp-plan-table" data-reveal>
              <div className="lp-spec-head lp-mono"><span>DETAIL</span><span>PRO</span><span>TEAM</span></div>
              {comparison.map(([detail, pro, team]) => (
                <div className="lp-spec-line" key={detail}>
                  <code>{detail}</code>
                  <span>{pro}</span>
                  <span className="lp-mono">{team}</span>
                </div>
              ))}
            </div>
            <p className="lp-fine-print lp-mono">Prices and invoices are shown by Stripe Checkout before you subscribe. Limits are enforced before work is dispatched.</p>
          </div>
        </section>

        <section className="lp-billing-band">
          <div className="lp-wrap">
            <div className="lp-section-intro lp-dark-intro" data-reveal>
              <p className="lp-kicker">How billing works</p>
              <h2>Usage follows the run record.</h2>
              <p>Worker time is metered from the same attempts, leases and completions you see in the console.</p>
            </div>
            <div className="lp-billing-steps" data-reveal>
              {billingSteps.map(step => (
                <div className="lp-billing-step" key={step.idx}>
                  <span className="lp-mono lp-idx">{step.idx}</span>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                </div>
              ))}
            </div>
            <div className="lp-closing-actions" data-reveal>
              <Link className="lp-btn lp-btn-accent" to="/runs">Open the console <Arrow /></Link>
              <Link className="lp-btn lp-btn-ghost" to="/docs">Read the docs</Link>
            </div>
          </div>
        </section>

        <section className="lp-section lp-faq-section">
          <div className="lp-wrap lp-faq-grid">
            <div data-reveal>
              <p className="lp-kicker">Questions</p>
              <h2>Before you choose.</h2>
            </div>
            <div className="lp-faq-list" data-reveal>
              {faqs.map(item => (
                <div className="lp-faq-item" key={item.q}>
                  <b>{item.q}</b>
                  <p>{item.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  )
}
