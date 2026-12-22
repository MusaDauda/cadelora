import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import './landing.css'
import './pages.css'
import { Arrow, GITHUB, PublicFooter, PublicHeader, useHashScroll, useScrollReveal } from './PublicChrome'

const docsNav: Array<[string, Array<[string, string]>]> = [
  ['Start', [['Overview', 'overview'], ['Quickstart', 'quickstart']]],
  ['Interfaces', [['REST API', 'rest'], ['MCP', 'mcp'], ['Node SDK', 'sdk']]],
  ['Execution', [['Built-in tasks', 'tasks'], ['Sandboxes', 'sandboxes'], ['Holds & replay', 'holds']]],
  ['Operations', [['Billing & limits', 'billing'], ['Ops endpoints', 'ops']]],
]

const tasks = [
  ['echo', 'Returns the payload.', '{}'],
  ['sleep', 'Waits for a number of seconds.', 'seconds'],
  ['webhook.deliver', 'POSTs JSON to an HTTPS webhook.', 'url, body'],
  ['http.request', 'Calls an HTTPS API with method, headers and body.', 'url, method'],
  ['email.send', 'Sends plain-text email through Resend.', 'to, subject, text'],
  ['ai.generate', 'Fireworks text generation.', 'prompt, model'],
  ['ai.embed', 'Fireworks embeddings for 1–32 strings.', 'input'],
  ['notify', 'Slack or Discord incoming webhook.', 'channel, webhook_url, text'],
  ['sandbox.run', 'Runs a command in a Linux sandbox.', 'command'],
  ['file.transform', 'CSV ↔ JSON, inline or artifact.', 'from, to, content / artifact_id'],
]

const quickstartSdk = `import { CadeloraClient } from '@cadelora/sdk'

const cadelora = new CadeloraClient({
  apiKey: process.env.CADELORA_API_KEY,
  baseUrl: 'https://mirlify.cv',
})

const { queues } = await cadelora.listQueues()
const job = await cadelora.runTask({
  queueId: queues[0].id,
  task: 'http.request',
  payload: { url: 'https://example.com', method: 'GET' },
})
const result = await cadelora.waitForRun(job.id)
console.log(result.job.status)`

const restExample = `curl -X POST https://mirlify.cv/api/v1/jobs \\
  -H "Authorization: Bearer cdlr_live_..." \\
  -H "Content-Type: application/json" \\
  -d '{
    "queueId": "…",
    "task": "echo",
    "payload": {}
  }'

→ 201 {"id":"7f3a9c","status":"ready"}`

const mcpExample = `Authorization: Bearer cdlr_at_...

{"jsonrpc":"2.0","id":1,"method":"tools/list"}

→ list_runs · get_run · run_task · cancel_run
  create_schedule · create_batch · list_actions
  list_sandboxes · run_in_sandbox · list_tasks

{"jsonrpc":"2.0","id":2,"method":"tools/call",
 "params":{"name":"run_task","arguments":{
   "queue_id":"…","task":"ai.generate",
   "payload":{"prompt":"Write a release note."}}}}`

const sdkInstall = `# from a clone of the repository
npm install ./sdk/node`

const sandboxExample = `POST /api/v1/jobs · sandbox.run
  payload: {
    "image": "node:24-bookworm",
    "command": "node -e \"serve()\""
  }
  preview: https://8000-…archil.app
  exit: 0 · 41s`

const opsExample = `GET /readyz
GET /metrics
GET /api/v1/status

→ {"status":"operational","version":"cc504bd","artifactProvider":"s3"}`

const flatNav = docsNav.flatMap(group => group[1])

export function DocsPage() {
  const location = useLocation()
  const rootRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState('overview')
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
    document.title = 'Docs · Cadelora'
  }, [])

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const sections = Array.from(root.querySelectorAll<HTMLElement>('.lp-docs-section'))
    if (!sections.length || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(entries => {
      const visible = entries
        .filter(entry => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
      if (visible[0]) setActive(visible[0].target.id)
    }, { rootMargin: '-18% 0px -68% 0px', threshold: 0 })
    sections.forEach(section => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  return (
    <div className="lp lp-pages lp-docs" ref={rootRef}>
      <PublicHeader page="docs" />
      <main>
        <section className="lp-docs-hero">
          <div className="lp-wrap">
            <p className="lp-kicker">Docs</p>
            <h1>Everything that happens<br />to a run.</h1>
            <p className="lp-lede">Quickstart, REST, MCP, built-in tasks and sandboxes. The same record is behind every interface.</p>
            <div className="lp-actions">
              <Link className="lp-btn lp-btn-accent" to="/runs">Open the console <Arrow /></Link>
              <a className="lp-btn lp-btn-ghost" href="/openapi.yaml" target="_blank" rel="noreferrer">OpenAPI 3.1</a>
              <a className="lp-btn lp-btn-ghost" href="/llms.txt" target="_blank" rel="noreferrer">llms.txt</a>
            </div>
          </div>
        </section>

        <div className="lp-wrap lp-docs-layout">
          <aside className="lp-docs-side" aria-label="Documentation sections">
            <div className="lp-docs-side-in">
              {docsNav.map(([label, items]) => (
                <div className="lp-docs-group" key={label}>
                  <span className="lp-mono lp-docs-group-label">{label}</span>
                  {items.map(([itemLabel, id]) => (
                    <a key={id} className={active === id ? 'is-active' : undefined} href={`#${id}`} aria-current={active === id ? 'location' : undefined}>{itemLabel}</a>
                  ))}
                </div>
              ))}
            </div>
          </aside>

          <article className="lp-docs-content">
            <nav className="lp-docs-mobile-nav lp-mono" aria-label="On this page">
              {flatNav.map(([label, id]) => (
                <a key={id} className={active === id ? 'is-active' : undefined} href={`#${id}`} aria-current={active === id ? 'location' : undefined}>{label}</a>
              ))}
            </nav>

            <section id="overview" className="lp-docs-section" data-reveal>
              <p className="lp-kicker">Start</p>
              <h2>Overview</h2>
              <p>Cadelora is a durable job queue. Work moves through admit, lease, fence, retry and held states. A worker claims work over HTTP with a lease and fencing token, so it never needs database credentials. If a worker dies, the fence moves on and the stale worker gets 409 if it comes back.</p>
              <div className="lp-docs-callout">
                <b>The record</b>
                <span>Every attempt, log, event, action and audit row stays attached to the run.</span>
              </div>
            </section>

            <section id="quickstart" className="lp-docs-section" data-reveal>
              <p className="lp-kicker">Start</p>
              <h2>Quickstart</h2>
              <p>Create an API key in the console under Settings → API keys, then admit a run. The worker claims it, runs it and reports back through the API.</p>
              <div className="lp-docs-steps">
                <div><span className="lp-mono lp-idx">01</span><div><b>Create a key</b><p>Open Settings → API keys → New API key. Copy the <code>cdlr_live_...</code> value.</p></div></div>
                <div><span className="lp-mono lp-idx">02</span><div><b>Run a task</b><p>Use the Node SDK or call the REST API directly.</p></div></div>
              </div>
              <div className="lp-terminal-block">
                <div className="lp-terminal-head lp-mono"><span>Node SDK</span><span>@cadelora/sdk</span></div>
                <pre>{quickstartSdk}<span className="lp-term-cursor" aria-hidden="true" /></pre>
              </div>
              <a className="lp-link" href={`${GITHUB}/tree/main/examples/quickstart`} target="_blank" rel="noreferrer">Read the quickstart example <Arrow /></a>
            </section>

            <section id="rest" className="lp-docs-section" data-reveal>
              <p className="lp-kicker">Interfaces</p>
              <h2>REST API</h2>
              <p>The API is same-origin with the console. Send a workspace API key or Clerk session as a bearer token. Read-only keys cannot perform writes.</p>
              <div className="lp-terminal-block">
                <div className="lp-terminal-head lp-mono"><span>POST /api/v1/jobs</span><span>JSON</span></div>
                <pre>{restExample}<span className="lp-term-cursor" aria-hidden="true" /></pre>
              </div>
              <div className="lp-docs-links">
                <a className="lp-link" href="/openapi.yaml" target="_blank" rel="noreferrer">OpenAPI 3.1 contract <Arrow /></a>
                <a className="lp-link" href="/llms.txt" target="_blank" rel="noreferrer">Fetch llms.txt <Arrow /></a>
              </div>
            </section>

            <section id="mcp" className="lp-docs-section" data-reveal>
              <p className="lp-kicker">Interfaces</p>
              <h2>MCP</h2>
              <p>Claude, ChatGPT and Cursor connect to <code>POST /mcp</code> through OAuth 2.1 with PKCE. Dynamic client registration, consent, rotating refresh tokens and scoped tools are built in. API keys also work as bearer tokens.</p>
              <div className="lp-scope-pills lp-mono">
                <span>mcp:read</span><span>mcp:write</span><span>mcp:operator</span><span>mcp:admin</span>
              </div>
              <div className="lp-terminal-block">
                <div className="lp-terminal-head lp-mono"><span>tools/list</span><span>56 tools</span></div>
                <pre>{mcpExample}<span className="lp-term-cursor" aria-hidden="true" /></pre>
              </div>
            </section>

            <section id="sdk" className="lp-docs-section" data-reveal>
              <p className="lp-kicker">Interfaces</p>
              <h2>Node SDK</h2>
              <p>The official client has no dependencies and runs on Node 18+. Install it from the repository or copy the package into your project.</p>
              <div className="lp-terminal-block">
                <div className="lp-terminal-head lp-mono"><span>Install</span><span>Node 18+</span></div>
                <pre>{sdkInstall}<span className="lp-term-cursor" aria-hidden="true" /></pre>
              </div>
            </section>

            <section id="tasks" className="lp-docs-section" data-reveal>
              <p className="lp-kicker">Execution</p>
              <h2>Built-in tasks</h2>
              <p>Every task shares the same admission, retries, limits, logs and audit trail. Runs, schedules and batches only admit known, enabled tasks.</p>
              <div className="lp-spec-table lp-docs-task-table">
                <div className="lp-spec-head lp-mono"><span>TASK</span><span>WHAT IT DOES</span><span>PAYLOAD</span></div>
                {tasks.map(([name, does, payload]) => (
                  <div className="lp-spec-line" key={name}>
                    <code>{name}</code>
                    <span>{does}</span>
                    <span className="lp-mono">{payload}</span>
                  </div>
                ))}
              </div>
            </section>

            <section id="sandboxes" className="lp-docs-section" data-reveal>
              <p className="lp-kicker">Execution</p>
              <h2>Sandboxes</h2>
              <p>Create a Linux machine from a preset image, run commands, keep files in <code>/workspace</code> and expose a public HTTPS preview port. Each workspace can keep up to 3 active sandboxes, up to 4 vCPU and 8 GiB each. Deleting keeps duration, metered cost and who deleted it.</p>
              <div className="lp-terminal-block">
                <div className="lp-terminal-head lp-mono"><span>sandbox.run</span><span>live preview</span></div>
                <pre>{sandboxExample}<span className="lp-term-cursor" aria-hidden="true" /></pre>
              </div>
            </section>

            <section id="holds" className="lp-docs-section" data-reveal>
              <p className="lp-kicker">Execution</p>
              <h2>Holds &amp; replay</h2>
              <p>When a worker dies during an external side effect, Cadelora holds the run with a pending action instead of retrying blindly. Confirm applied to complete the run, or mark absent to make it safe to replay. Replays record a reason and appear in the audit log.</p>
              <div className="lp-docs-callout">
                <b>Fencing tokens</b>
                <span>Stale workers receive 409 and cannot complete a run after a lease moves on.</span>
              </div>
            </section>

            <section id="billing" className="lp-docs-section" data-reveal>
              <p className="lp-kicker">Operations</p>
              <h2>Billing &amp; limits</h2>
              <p>Pro includes 120 worker minutes per month and 5 concurrent runs. Team includes 600 worker minutes per month and 20 concurrent runs. Both use a soft cap with metered overage. Limits are checked before work is dispatched; cancel at period end and resume before it ends.</p>
              <div className="lp-docs-links">
                <Link className="lp-link" to="/pricing">See plans and limits <Arrow /></Link>
              </div>
            </section>

            <section id="ops" className="lp-docs-section" data-reveal>
              <p className="lp-kicker">Operations</p>
              <h2>Ops endpoints</h2>
              <p><code>/readyz</code> checks Postgres and artifact storage, <code>/metrics</code> exposes Prometheus counters and DB gauges, and <code>/api/v1/status</code> reports the running version and provider status.</p>
              <div className="lp-terminal-block">
                <div className="lp-terminal-head lp-mono"><span>Health</span><span>Public</span></div>
                <pre>{opsExample}<span className="lp-term-cursor" aria-hidden="true" /></pre>
              </div>
            </section>
          </article>
        </div>
      </main>
      <PublicFooter />
    </div>
  )
}
