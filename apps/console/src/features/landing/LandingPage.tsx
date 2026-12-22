import { Fragment, useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import './landing.css'
import { AssistantWalkthrough, ConsoleWalkthrough, usePrefersReducedMotion } from './LandingVisuals'
import { Arrow, PublicFooter, PublicHeader, useHashScroll, useScrollReveal } from './PublicChrome'

const ledgerRows = [
  ['09:41:02', 'ADMITTED', 'queue default · task snapshot saved'],
  ['09:41:02', 'LEASED', 'worker w-5 · attempt 1 · fence 41'],
  ['09:41:04', 'LEASE LOST', 'worker w-5 stopped responding'],
  ['09:41:05', 'FENCED', 'attempt 1 complete → 409 stale fence'],
  ['09:41:05', 'ATTEMPT 2', 'worker w-9 · fence 42 · response lost'],
]

const recordSteps = [
  {
    idx: '01',
    title: 'Admitted',
    body: 'Queue limits, task snapshot and idempotency key are checked before work starts.',
    evidence: 'POST /api/v1/jobs → 201 ready',
  },
  {
    idx: '02',
    title: 'Leased',
    body: 'A worker claims work over HTTP with a lease and a fencing token.',
    evidence: 'claim · worker w-5 · attempt 1 · fence 41',
  },
  {
    idx: '03',
    title: 'Fenced out',
    body: 'If the lease expires, the fence moves on. The old worker gets 409 if it comes back.',
    evidence: 'complete attempt 1 → 409 stale fence',
  },
  {
    idx: '04',
    title: 'Held for review',
    body: 'Uncertain external effects stop for a person instead of retrying blindly.',
    evidence: 'webhook outcome unknown → held · action pending',
  },
]

const tasks = [
  ['ai.generate', 'Fireworks text generation', 'text · model · usage · finish reason'],
  ['ai.embed', 'Fireworks embeddings', 'vectors · model · usage'],
  ['sandbox.run', 'Persistent Linux sandbox', 'stdout · stderr · exit code'],
  ['file.transform', 'CSV ↔ JSON', 'output · bytes · rows'],
  ['notify', 'Slack or Discord webhook', 'delivery status'],
]

const architecture = [
  { label: 'CLIENTS', strong: '', nodes: ['Browser console', 'Claude / ChatGPT / Cursor', 'REST · Node SDK'] },
  { label: 'CONTROL PLANE', strong: 'Go API', nodes: ['REST · MCP · OAuth 2.1', 'Scheduler'] },
  { label: 'STATE', strong: 'PostgreSQL', nodes: ['runs · attempts · actions', 'audit · usage · keys'] },
  { label: 'EXECUTION', strong: 'Worker pool', nodes: ['claim over HTTP · fence', 'Fireworks · Archil · S3'] },
]

const allTasks = ['echo', 'sleep', 'webhook.deliver', 'http.request', 'email.send', 'ai.generate', 'ai.embed', 'notify', 'sandbox.run', 'file.transform']

const mcpExample = `Authorization: Bearer cdlr_at_...

{"jsonrpc":"2.0","id":1,"method":"tools/list"}

→ 56 tools
  list_runs · get_run · run_task · cancel_run
  create_schedule · create_batch · list_actions
  list_sandboxes · run_in_sandbox · list_tasks

{"jsonrpc":"2.0","id":2,"method":"tools/call",
 "params":{"name":"run_task","arguments":{
   "queue_id":"…","task":"ai.generate",
   "payload":{"prompt":"Write a release note."}}}}

→ {"run":{"id":"7f3a9c","status":"ready"}}`

const sandboxExample = `POST /api/v1/jobs · sandbox.run
  image: node:24-bookworm
  command: node -e "serve()"
  preview: https://8000-…archil.app
  exit: 0 · 41s

GET /api/v1/sandboxes/history
  test2f2a4e3c  node:24-bookworm  512 MiB
  duration: 41s   cost: $0.01   deleted by user_3NP…`

export function LandingPage() {
  const location = useLocation()
  const rootRef = useRef<HTMLDivElement>(null)
  const reducedMotion = usePrefersReducedMotion()
  const [ledgerCycle, setLedgerCycle] = useState(0)
  useScrollReveal(rootRef)

  useEffect(() => {
    if (!location.hash) return
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(location.hash.slice(1))?.scrollIntoView()
    })
    return () => window.cancelAnimationFrame(frame)
  }, [location.hash])
  useHashScroll()

  useEffect(() => {
    if (reducedMotion) return
    const id = window.setInterval(() => setLedgerCycle(value => value + 1), 9000)
    return () => window.clearInterval(id)
  }, [reducedMotion])

  return (
    <div className="lp" ref={rootRef}>
      <PublicHeader page="home" />

      <main>
        <section className="lp-hero">
          <div className="lp-wrap lp-hero-grid">
            <div className="lp-hero-copy">
              <p className="lp-kicker">Durable job queue for background work and AI agents</p>
              <h1>What happened<br />to this run?</h1>
              <p className="lp-lede">Cadelora records every attempt, fences stale workers and holds uncertain side effects until someone confirms what happened.</p>
              <div className="lp-actions">
                <Link className="lp-btn lp-btn-accent" to="/runs">Start a run <Arrow /></Link>
                <Link className="lp-btn lp-btn-ghost" to="/docs">Read the docs</Link>
              </div>
              <p className="lp-meta lp-mono">Open source · REST · MCP · Node SDK · OpenAPI 3.1</p>
            </div>

            <div className="lp-ledger" role="group" aria-label="Sample run record">
              <div className="lp-ledger-top">
                <span className="lp-mono">RUN / 7f3a9c</span>
                <span className="lp-status-chip"><i aria-hidden="true" />HELD FOR REVIEW</span>
              </div>
              <div className="lp-ledger-sub lp-mono">webhook.deliver · queue default · 2 attempts</div>
              {ledgerRows.map(([time, event, detail], index) => (
                <div key={`${ledgerCycle}-${event}`} className="lp-ledger-row" style={{ animationDelay: `${index * 90}ms` }}>
                  <span className="lp-mono lp-t">{time}</span>
                  <span className="lp-mono lp-ev">{event}</span>
                  <span className="lp-detail">{detail}</span>
                </div>
              ))}
              <div key={`${ledgerCycle}-held`} className="lp-ledger-row lp-held" style={{ animationDelay: `${ledgerRows.length * 90}ms` }}>
                <span className="lp-mono lp-t">09:41:05</span>
                <span className="lp-mono lp-ev">HELD</span>
                <span className="lp-detail">
                  webhook outcome unknown · action pending
                  <span className="lp-ledger-actions" aria-hidden="true">
                    <span className="lp-mini-btn">Confirm applied</span>
                    <span className="lp-mini-btn">Mark absent</span>
                  </span>
                </span>
              </div>
              <div className="lp-ledger-foot">
                <span className="lp-mono">fenced attempts</span>
                <span className="lp-mono">held side effects</span>
                <span className="lp-mono">replay with context</span>
              </div>
            </div>
          </div>
        </section>

        <section className="lp-exhibit" data-reveal>
          <div className="lp-wrap">
            <div className="lp-exhibit-head">
              <span className="lp-mono">EXHIBIT A · CONSOLE IN MOTION</span>
              <span className="lp-mono">Runs · palette · held action</span>
            </div>
            <div className="lp-exhibit-shot">
              <ConsoleWalkthrough />
            </div>
            <p className="lp-caption lp-mono">Animated walkthrough of the Cadelora console: search, inspect a run, confirm a held side effect.</p>
          </div>
        </section>

        <section className="lp-section" id="record">
          <div className="lp-wrap">
            <div className="lp-section-intro" data-reveal>
              <p className="lp-kicker">The record</p>
              <h2>What happens when a worker dies.</h2>
              <p>Each attempt holds a lease and a fence. If a worker stops responding, the fence moves on and the old worker cannot complete the run. Uncertain external effects wait for review.</p>
            </div>
            <div className="lp-ledger-steps">
              {recordSteps.map(step => (
                <div className="lp-lstep" key={step.idx} data-reveal>
                  <span className="lp-mono lp-idx">{step.idx}</span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.body}</p>
                  </div>
                  <div className="lp-mono lp-evidence">{step.evidence}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="lp-section lp-blueprint" id="architecture">
          <div className="lp-wrap">
            <div className="lp-section-intro" data-reveal>
              <p className="lp-kicker">01 / Architecture</p>
              <h2>Workers claim work over HTTP.</h2>
              <p>The API, scheduler and worker pool share one control plane. Workers claim work with a lease and fencing token, so they never need database credentials.</p>
            </div>
            <div className="lp-arch-grid" data-reveal>
              {architecture.map((col, index) => (
                <Fragment key={col.label}>
                  <div className="lp-arch-col" style={{ animationDelay: `${index * 1.1}s` }}>
                    <span className="lp-mono lp-arch-label">{col.label}</span>
                    {col.strong && <div className="lp-arch-node lp-strong">{col.strong}</div>}
                    {col.nodes.map(node => <div className="lp-arch-node" key={node}>{node}</div>)}
                  </div>
                  {index < architecture.length - 1 && (
                    <span className="lp-arch-arrow" aria-hidden="true">
                      <span className="lp-arch-line" />
                      <span className="lp-arch-packet" style={{ animationDelay: `${index * .42}s` }} />
                    </span>
                  )}
                </Fragment>
              ))}
            </div>
            <div className="lp-arch-notes" data-reveal>
              <span className="lp-mono">stateless API</span>
              <span className="lp-mono">fenced worker claims</span>
              <span className="lp-mono">org-scoped queries</span>
              <span className="lp-mono">audited mutations</span>
              <span className="lp-mono">rate limits</span>
            </div>
          </div>
        </section>

        <section className="lp-section lp-section-tight" id="tasks">
          <div className="lp-wrap">
            <div className="lp-section-intro" data-reveal>
              <p className="lp-kicker">02 / Built-in tasks</p>
              <h2>Ten tasks that ship with the queue.</h2>
              <p>Every task uses the same retries, limits, logs and audit trail.</p>
            </div>
            <div className="lp-spec-table" data-reveal>
              <div className="lp-spec-head lp-mono"><span>TASK</span><span>WHAT IT DOES</span><span>OUTPUT</span></div>
              {tasks.map(([name, does, output], index) => (
                <div className="lp-spec-line" key={name} style={{ animationDelay: `${index * 1.4}s` }}>
                  <code>{name}</code>
                  <span>{does}</span>
                  <span className="lp-mono">{output}</span>
                </div>
              ))}
              <div className="lp-spec-more">
                <Link className="lp-link" to="/docs#tasks">See all 10 tasks <Arrow /></Link>
              </div>
            </div>
          </div>
        </section>

        <section className="lp-section lp-blueprint" id="mcp">
          <div className="lp-wrap lp-split lp-mcp-split">
            <div className="lp-copy" data-reveal>
              <p className="lp-kicker">03 / MCP &amp; agents</p>
              <h2>Scopes and consent before tools run.</h2>
              <p>Claude, ChatGPT and Cursor connect through MCP with OAuth 2.1 and PKCE. Each connection gets a consent screen and scoped tools.</p>
              <div className="lp-scope-pills lp-mono">
                <span>mcp:read</span><span>mcp:write</span><span>mcp:operator</span><span>mcp:admin</span>
              </div>
              <Link className="lp-link" to="/docs#mcp">Read the MCP docs <Arrow /></Link>
            </div>
            <div className="lp-terminal-block" data-reveal>
              <div className="lp-terminal-head lp-mono"><span>POST /mcp</span><span>JSON-RPC</span></div>
              <pre>{mcpExample}<span className="lp-term-cursor" aria-hidden="true" /></pre>
              <div className="lp-tool-line lp-mono">
                <span>OAuth 2.1 + PKCE</span><span>rotating refresh tokens</span><span>scoped tool visibility</span>
              </div>
            </div>
          </div>
        </section>

        <section className="lp-section lp-section-tight" id="sandboxes">
          <div className="lp-wrap lp-split">
            <div className="lp-copy" data-reveal>
              <p className="lp-kicker">04 / Sandboxes &amp; files</p>
              <h2>Persistent Linux machines with retained history.</h2>
              <p>Create a Linux machine, run commands, keep files and expose a public HTTPS preview port. History keeps duration and metered cost after deletion.</p>
              <Link className="lp-link" to="/sandboxes">Explore sandboxes <Arrow /></Link>
            </div>
            <div className="lp-terminal-block" data-reveal>
              <div className="lp-terminal-head lp-mono"><span>sandbox.run</span><span>live preview</span></div>
              <pre>{sandboxExample}<span className="lp-term-cursor" aria-hidden="true" /></pre>
              <div className="lp-tool-line lp-mono">
                <span>max 3 active</span><span>1–4 vCPU</span><span>256 MiB–8 GiB</span><span>audited</span>
              </div>
            </div>
          </div>
        </section>

        <section className="lp-closing" id="start">
          <div className="lp-wrap lp-closing-grid">
            <div className="lp-closing-copy" data-reveal>
              <p className="lp-kicker">One queue. Ten built-in tasks.</p>
              <h2>Tasks, sandboxes and agents run on the same record.</h2>
              <p>Built-in Fireworks tasks, Linux sandboxes and scoped MCP tools share one queue, one retry policy and one audit trail.</p>
              <div className="lp-task-list lp-mono">
                {allTasks.map(task => <span key={task} className={task === 'ai.generate' ? 'lp-accent' : undefined}>{task}</span>)}
              </div>
              <div className="lp-closing-actions">
                <Link className="lp-btn lp-btn-accent" to="/runs">Queue your first job <Arrow /></Link>
                <Link className="lp-btn lp-btn-ghost" to="/docs">Read the docs</Link>
              </div>
              <p className="lp-meta lp-mono">56 MCP tools · OAuth 2.1 · REST · Node SDK</p>
            </div>
            <div className="lp-assistant-exhibit" data-reveal>
              <div className="lp-assistant-shot">
                <AssistantWalkthrough />
              </div>
              <p className="lp-caption lp-mono">Animated console · Assistant reads attempts, logs, events and actions.</p>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  )
}
