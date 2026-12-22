import { useEffect, useState } from 'react'
import {
  Bell, Boxes, CalendarClock, Check, CornerDownLeft, Cpu, CreditCard, Folder, Layers, ListChecks,
  MessageSquare, Play, Plus, RefreshCw, Search, Settings, ShieldCheck, Terminal,
} from 'lucide-react'
import './landing-motion.css'

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setReduced(query.matches)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])
  return reduced
}

function useLoopPhase(count: number, intervalMs: number, reduced: boolean, finalPhase: number) {
  const [phase, setPhase] = useState(reduced ? finalPhase : 0)
  useEffect(() => {
    if (reduced) {
      setPhase(finalPhase)
      return
    }
    setPhase(0)
    const id = window.setInterval(() => setPhase(value => (value + 1) % count), intervalMs)
    return () => window.clearInterval(id)
  }, [count, intervalMs, reduced, finalPhase])
  return phase
}

const sideGroups = [
  {
    label: 'Operations',
    items: [
      ['Runs', Play], ['Assistant', MessageSquare], ['Tasks', ListChecks], ['Actions', Layers],
      ['Schedules', CalendarClock], ['Batches', Boxes],
    ] as const,
  },
  {
    label: 'Infrastructure',
    items: [['Queues', ListChecks], ['Workers', Cpu], ['Files', Folder], ['Sandboxes', Terminal]] as const,
  },
  {
    label: 'Workspace',
    items: [['Notifications', Bell], ['Usage & billing', CreditCard], ['Settings', Settings], ['Audit log', ShieldCheck]] as const,
  },
]

function ConsoleMark() {
  return (
    <svg className="lp-cf-brand-mark" viewBox="0 0 32 32" aria-hidden="true">
      <path d="M30 2H15a14 14 0 0 0 0 28h8l5-7H15a7 7 0 1 1 0-14h10z" fill="#F65626" />
      <path d="M14 11.5v9l8-4.5z" fill="#F65626" />
    </svg>
  )
}

function ConsoleSidebar({ active }: { active: 'runs' | 'assistant' }) {
  return (
    <aside className="lp-cf-side" aria-hidden="true">
      <div className="lp-cf-brand"><ConsoleMark /><span>Cadelora</span></div>
      {sideGroups.map(group => (
        <div className="lp-cf-group" key={group.label}>
          <span className="lp-cf-group-label">{group.label}</span>
          {group.items.map(([label, Icon]) => (
            <div className={`lp-cf-nav${label.toLowerCase() === active ? ' is-active' : ''}`} key={label}>
              <Icon size={11} strokeWidth={1.7} />
              <span>{label}</span>
            </div>
          ))}
        </div>
      ))}
      <div className="lp-cf-side-foot"><span>Status</span><span>Docs</span></div>
    </aside>
  )
}

const runRows = [
  ['send_invoice', '5909f92d', 'Succeeded', 'default', '1 / 5', '18m ago'],
  ['webhook.deliver', '7f3a9c', 'Held', 'default', '2 / 5', '19m ago'],
  ['generate_report', 'd88e4b21', 'Succeeded', 'reports', '1 / 5', '22m ago'],
  ['export_data', '15b8c5f0', 'Succeeded', 'default', '0 / 5', '28m ago'],
  ['sync_payouts', 'ae42112f', 'Running', 'payments', '1 / 5', '36m ago'],
  ['send_email', '69524a44', 'Succeeded', 'default', '1 / 5', '46m ago'],
  ['refresh_rates', '2ce544e2', 'Succeeded', 'default', '2 / 5', '58m ago'],
  ['reconcile_orders', 'a3e4c4f6', 'Succeeded', 'payments', '1 / 5', '1h ago'],
] as const

const paletteItems = [
  ['Runs', Play], ['Assistant', MessageSquare], ['Tasks', ListChecks], ['Actions', Layers],
  ['Schedules', CalendarClock], ['Batches', Boxes], ['Queues', ListChecks], ['Workers', Cpu], ['Files', Folder],
] as const

const detailEvents = [
  { at: 4, time: '09:41:02', label: 'ADMITTED', detail: 'queue default · task snapshot saved' },
  { at: 4, time: '09:41:02', label: 'LEASED', detail: 'worker w-5 · attempt 1 · fence 41' },
  { at: 5, time: '09:41:04', label: 'LEASE LOST', detail: 'worker w-5 stopped responding' },
  { at: 6, time: '09:41:05', label: 'FENCED', detail: 'attempt 1 complete → 409 stale fence' },
  { at: 6, time: '09:41:05', label: 'ATTEMPT 2', detail: 'worker w-9 · fence 42 · response lost' },
  { at: 7, time: '09:41:05', label: 'HELD', detail: 'webhook outcome unknown · action pending', held: true },
  { at: 8, time: '09:42:10', label: 'APPLIED', detail: 'action confirmed · run replay queued', resolved: true },
]

export function ConsoleWalkthrough() {
  const reduced = usePrefersReducedMotion()
  const phase = useLoopPhase(9, 1150, reduced, 8)
  const paletteOpen = phase >= 1 && phase <= 3
  const query = phase >= 3 ? 'webhook.deliver' : phase === 2 ? 'webhook' : ''
  const filtered = phase >= 2
  const detailOpen = phase >= 4
  const status = phase === 8 ? 'APPLIED' : phase >= 7 ? 'HELD FOR REVIEW' : phase === 6 ? 'ATTEMPT 2' : phase === 5 ? 'LEASE LOST' : 'LEASED'
  const statusClass = phase === 8 ? 'is-ok' : phase >= 7 ? 'is-held' : ''

  return (
    <div className="lp-console-film" role="img" aria-label="Animated walkthrough of the Cadelora console: search for webhook.deliver, open the run, watch a stale worker get fenced, and confirm a held side effect.">
      <div className="lp-cf" aria-hidden="true">
        <ConsoleSidebar active="runs" />
        <div className="lp-cf-main">
          <div className="lp-cf-top">
            <span className="lp-cf-crumb"><span className="lp-cf-side-toggle" />Acme Production <span className="lp-cf-chev">⌄</span></span>
            <span className="lp-cf-search"><Search size={10} /><span>Search runs</span><kbd>Ctrl K</kbd></span>
            <span className="lp-cf-avatar">MD</span>
          </div>
          <div className="lp-cf-main-head">
            <div><h4>Runs</h4><p>Every attempt, event and held action.</p></div>
            <span className="lp-cf-new"><Plus size={10} />Run a task</span>
          </div>
          <div className="lp-cf-tabs"><span className="is-active">All 10</span><span>Running 3</span><span>Held 1</span></div>
          <div className="lp-cf-table-head"><span>Task</span><span>Status</span><span>Queue</span><span>Attempts</span><span>Created</span></div>
          <div className="lp-cf-rows">
            {runRows.map(([task, id, rowStatus, queue, attempts, created]) => {
              const selected = task === 'webhook.deliver' && detailOpen
              const liveStatus = task === 'webhook.deliver' ? (phase === 8 ? 'Succeeded' : phase >= 7 ? 'Held' : phase >= 4 ? 'Running' : 'Held') : rowStatus
              return (
                <div className={`lp-cf-row${selected ? ' is-selected' : ''}`} key={task}>
                  <span className="lp-cf-task"><b>{task}</b><small>{id}</small></span>
                  <span className={`lp-cf-state is-${liveStatus.toLowerCase()}`}><i />{liveStatus}</span>
                  <span>{queue}</span><span>{attempts}</span><span>{created}</span>
                </div>
              )
            })}
          </div>
        </div>

        <div className={`lp-cf-palette${paletteOpen ? ' is-open' : ''}`} aria-hidden="true">
          <div className="lp-cf-palette-input">
            <Search size={12} />
            <span className={query ? 'lp-cf-query' : 'lp-cf-placeholder'}>{query || 'Search pages and runs...'}</span>
            {query && <span className="lp-cf-caret" />}
            <kbd>esc</kbd>
          </div>
          {filtered ? (
            <div className="lp-cf-palette-results">
              <span className="lp-cf-result-label">Runs</span>
              <div className={`lp-cf-result${phase >= 3 ? ' is-selected' : ''}`}>
                <Play size={11} />
                <span className="lp-cf-result-copy"><b>webhook.deliver</b><small>7f3a9c · default</small></span>
                <span className="lp-cf-chip is-held">Held</span>
              </div>
            </div>
          ) : (
            <div className="lp-cf-palette-results">
              <span className="lp-cf-result-label">Operations</span>
              {paletteItems.map(([label, Icon], index) => (
                <div className={`lp-cf-result${index === 0 ? ' is-selected' : ''}`} key={label}>
                  <Icon size={11} />
                  <span className="lp-cf-result-copy"><b>{label}</b></span>
                </div>
              ))}
            </div>
          )}
          <div className="lp-cf-palette-foot">
            <span>↑↓ move</span><span><CornerDownLeft size={9} /> open</span><span>esc close</span>
            <span className="lp-cf-palette-count">14 pages</span>
          </div>
        </div>

        <aside className={`lp-cf-detail${detailOpen ? ' is-open' : ''}`} aria-hidden="true">
          <div className="lp-cf-detail-head">
            <div><span className="lp-cf-detail-kicker">RUN / 7f3a9c</span><h5>webhook.deliver</h5></div>
            <span className={`lp-cf-chip ${statusClass}`}>{status}</span>
          </div>
          <div className="lp-cf-detail-meta">queue default · 2 attempts · task snapshot saved</div>
          <div className="lp-cf-timeline">
            {detailEvents.filter(event => phase >= event.at).map((event, index) => (
              <div className={`lp-cf-event${event.held ? ' is-held' : ''}${event.resolved ? ' is-ok' : ''}`} key={event.label} style={{ animationDelay: `${index * 40}ms` }}>
                <span className="lp-cf-event-dot" />
                <span className="lp-cf-event-time">{event.time}</span>
                <div><b>{event.label}</b><p>{event.detail}</p></div>
              </div>
            ))}
          </div>
          <div className="lp-cf-detail-foot">
            {phase === 8 ? (
              <div className="lp-cf-resolved"><Check size={11} />Applied confirmed · action resolved</div>
            ) : (
              <><span className="lp-cf-btn is-primary">Confirm applied</span><span className="lp-cf-btn">Mark absent</span></>
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}

export function AssistantWalkthrough() {
  const reduced = usePrefersReducedMotion()
  const phase = useLoopPhase(5, 1500, reduced, 4)

  return (
    <div className="lp-assistant-film" role="img" aria-label="Animated walkthrough of Cadelora Assistant: ask why webhook.deliver is held, inspect the run record, confirm the pending action, and replay the run.">
      <div className="lp-af" aria-hidden="true">
        <ConsoleSidebar active="assistant" />
        <div className="lp-af-main">
          <div className="lp-af-top">
            <span className="lp-cf-crumb"><span className="lp-cf-side-toggle" />Acme Production <span className="lp-cf-chev">⌄</span></span>
            <span className="lp-cf-search"><Search size={10} /><span>Search runs</span><kbd>Ctrl K</kbd></span>
          </div>
          <div className="lp-af-title"><span className="lp-af-icon"><MessageSquare size={12} /></span><div><h4>Assistant</h4><p>Reads runs, attempts, logs, events and actions.</p></div></div>

          {phase === 0 ? (
            <div className="lp-af-welcome">
              <span className="lp-af-bubble-icon"><MessageSquare size={15} /></span>
              <h5>What can I help you run?</h5>
              <p>Ask about a run, or tell me to start work across your queues, schedules and sandboxes.</p>
              <div className="lp-af-suggestions">
                <span><Play size={10} /><b>Run a task</b><small>Run echo on the default queue</small></span>
                <span><RefreshCw size={10} /><b>Check failed runs</b><small>Show my failed runs</small></span>
                <span><CalendarClock size={10} /><b>Schedule work</b><small>Create an hourly schedule for echo</small></span>
                <span><Boxes size={10} /><b>Open a sandbox</b><small>List my sandboxes</small></span>
              </div>
            </div>
          ) : (
            <div className="lp-af-thread">
              <div className="lp-af-user">Why is webhook.deliver held?</div>
              {phase === 1 ? (
                <div className="lp-af-thinking"><span /><span /><span /></div>
              ) : (
                <>
                  <div className="lp-af-answer">
                    <p>Attempt 2 finished, but the webhook response was lost. The run is held on a pending action.</p>
                    <div className="lp-af-run">
                      <div className="lp-af-run-head">
                        <div><b>webhook.deliver</b><small>7f3a9c · default</small></div>
                        <span className={`lp-cf-chip ${phase === 4 ? 'is-ok' : 'is-held'}`}>{phase === 4 ? 'Applied' : 'Held'}</span>
                      </div>
                      <div className="lp-af-run-events">
                        <span><i />LEASED <small>w-5 · fence 41</small></span>
                        <span><i />LEASE LOST <small>worker stopped responding</small></span>
                        <span><i />FENCED <small>409 stale fence</small></span>
                        <span><i />ATTEMPT 2 <small>w-9 · response lost</small></span>
                      </div>
                      {phase === 4 ? (
                        <div className="lp-cf-resolved"><Check size={11} />Applied confirmed · replay queued with context</div>
                      ) : phase >= 3 ? (
                        <div className="lp-af-actions"><span className="lp-cf-btn is-primary">Confirm applied</span><span className="lp-cf-btn">Mark absent</span></div>
                      ) : null}
                    </div>
                  </div>
                  {phase === 4 && <div className="lp-af-user lp-af-user-reply">Marked applied. Replay the rest of the run with the new context.</div>}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
