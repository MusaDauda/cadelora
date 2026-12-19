import { useEffect, useState, type FormEvent } from 'react'
import { useAuth } from '@clerk/react'
import { apiFetch, type Sandbox, type SandboxExecResult, type SandboxUsage } from '../../lib/api'
import { PageHeader, StatusChip } from '../../components/Shell'
import { EmptyState, Icon, Modal, formatUsd, relativeTime, useConfirm, useToast } from '../../components/ui'
import { useRole } from '../../lib/role'

const images = ['node:24-bookworm', 'python:3.13', 'ubuntu:24.04', 'debian:bookworm']

function hourlyUsd(vcpu: number, mem: number) {
  return vcpu * 0.055 + (mem / 1024) * 0.020
}

export function SandboxesPage() {
  const { getToken } = useAuth()
  const { canOperate, isOperator } = useRole()
  const confirm = useConfirm()
  const toast = useToast()
  const [sandboxes, setSandboxes] = useState<Sandbox[]>([])
  const [configured, setConfigured] = useState(true)
  const [loading, setLoading] = useState(true)
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')
  const [createOpen, setCreateOpen] = useState(false)
  const [creating, setCreating] = useState(false)
  const [createError, setCreateError] = useState('')
  const [name, setName] = useState('')
  const [baseImage, setBaseImage] = useState(images[0])
  const [vcpu, setVcpu] = useState(1)
  const [mem, setMem] = useState(1024)
  const [usage, setUsage] = useState<Record<string, SandboxUsage>>({})
  const [execFor, setExecFor] = useState('')
  const [command, setCommand] = useState('')
  const [execBusy, setExecBusy] = useState('')
  const [execResults, setExecResults] = useState<Record<string, SandboxExecResult>>({})

  async function load(silent = false) {
    if (!silent) setLoading(true)
    setError('')
    try {
      const token = await getToken()
      const data = await apiFetch<{ sandboxes: Sandbox[]; configured: boolean }>('/api/v1/sandboxes', token)
      setSandboxes(data.sandboxes ?? [])
      setConfigured(data.configured !== false)
      setLoaded(true)
    } catch (e) {
      if (!silent) setError(e instanceof Error ? e.message : "Couldn\'t load sandboxes.")
    } finally {
      if (!silent) setLoading(false)
    }
  }

  useEffect(() => { void load() }, [])
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') void load(true)
    }, 15000)
    return () => window.clearInterval(timer)
  }, [])

  async function create(e: FormEvent) {
    e.preventDefault()
    setCreating(true)
    setCreateError('')
    try {
      const token = await getToken()
      await apiFetch('/api/v1/sandboxes', token, {
        method: 'POST',
        body: JSON.stringify({ name: name.trim(), baseImage, vcpuCount: vcpu, memSizeMiB: mem }),
      })
      toast('Sandbox created')
      setCreateOpen(false)
      setName('')
      await load(true)
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : "Couldn\'t create sandbox.")
    } finally {
      setCreating(false)
    }
  }

  async function act(sb: Sandbox, verb: 'pause' | 'resume' | 'stop') {
    setBusy(sb.id + verb)
    setError('')
    try {
      const token = await getToken()
      await apiFetch(`/api/v1/sandboxes/${sb.id}/${verb}`, token, { method: 'POST' })
      toast(`Sandbox ${verb === 'pause' ? 'paused' : verb === 'resume' ? 'resumed' : 'stopped'}`)
      await load(true)
    } catch (e) {
      toast(e instanceof Error ? e.message : "Couldn\'t update sandbox.", 'error')
    } finally {
      setBusy('')
    }
  }

  async function showUsage(id: string) {
    setBusy(id + 'usage')
    try {
      const token = await getToken()
      const data = await apiFetch<{ usage: SandboxUsage }>(`/api/v1/sandboxes/${id}/usage`, token)
      setUsage((prev) => ({ ...prev, [id]: data.usage }))
    } catch (e) {
      toast(e instanceof Error ? e.message : "Couldn\'t load usage.", 'error')
    } finally {
      setBusy('')
    }
  }

  async function runCommand(sb: Sandbox) {
    if (!command.trim()) return
    setExecBusy(sb.id)
    setError('')
    try {
      const token = await getToken()
      const data = await apiFetch<{ exec: SandboxExecResult }>(`/api/v1/sandboxes/${sb.id}/exec`, token, {
        method: 'POST',
        body: JSON.stringify({ command, timeoutSeconds: 30 }),
      })
      setExecResults((prev) => ({ ...prev, [sb.id]: data.exec }))
      setCommand('')
    } catch (e) {
      toast(e instanceof Error ? e.message : "Couldn\'t run command.", 'error')
    } finally {
      setExecBusy('')
    }
  }

  async function remove(sb: Sandbox) {
    const ok = await confirm({
      title: `Delete ${sb.name}?`,
      description: "The sandbox and its files are permanently removed. This can't be undone.",
      confirmLabel: 'Delete sandbox',
      tone: 'danger',
    })
    if (!ok) return
    setBusy(sb.id + 'delete')
    try {
      const token = await getToken()
      await apiFetch(`/api/v1/sandboxes/${sb.id}`, token, { method: 'DELETE' })
      toast('Sandbox deleted')
      await load(true)
    } catch (e) {
      toast(e instanceof Error ? e.message : "Couldn\'t delete sandbox.", 'error')
    } finally {
      setBusy('')
    }
  }

  const running = sandboxes.filter((s) => s.status === 'running').length
  const paused = sandboxes.filter((s) => s.status === 'paused').length
  const hourly = sandboxes.filter((s) => ['running', 'pending', 'pausing', 'resuming', 'stopping'].includes(s.status)).reduce((n, s) => n + s.estimatedHourlyUsd, 0)

  return (
    <>
      <PageHeader title="Sandboxes" subtitle="Isolated Linux sandboxes for untrusted or agent code.">
        <button type="button" className="icon-btn" aria-label="Refresh sandboxes" onClick={() => void load()}><Icon name="refresh" size={15} /></button>
        {configured && canOperate && (
          <button type="button" className="btn primary" onClick={() => { setCreateError(''); setCreateOpen(true) }}><Icon name="plus" size={14} /> New sandbox</button>
        )}
      </PageHeader>
      {error && <div className="callout error" role="alert">{error}</div>}
      <div className="stat-grid">
        <div className="stat">
          <span className="stat-icon"><Icon name="sandboxes" size={15} /></span>
          <div className="label">Sandboxes</div>
          <div className="value">{sandboxes.length}</div>
          <div className="muted">{running} running · {paused} paused</div>
        </div>
        <div className="stat">
          <span className="stat-icon"><Icon name="billing" size={15} /></span>
          <div className="label">Estimated compute</div>
          <div className="value">${hourly.toFixed(2)}/hr</div>
          <div className="muted">while powered on</div>
        </div>
        <div className="stat">
          <span className="stat-icon"><Icon name="box" size={15} /></span>
          <div className="label">Default size</div>
          <div className="value">1 vCPU</div>
          <div className="muted">1 GiB memory</div>
        </div>
        <div className="stat">
          <span className="stat-icon"><Icon name="lock" size={15} /></span>
          <div className="label">Limits</div>
          <div className="value">3 active</div>
          <div className="muted">up to 4 vCPU · 8 GiB each</div>
        </div>
      </div>
      {!configured ? (
        <div className="card"><EmptyState icon="sandboxes" title="Sandboxes are not configured" description="Ask a workspace admin to configure a sandbox provider for this deployment." /></div>
      ) : loading && !loaded ? (
        <div className="card"><EmptyState icon="sandboxes" title="Loading sandboxes…" /></div>
      ) : sandboxes.length === 0 ? (
        <div className="card">
          <EmptyState
            icon="sandboxes"
            title="No sandboxes yet"
            description="Start a small Linux VM with Node, Python or any public OCI image. Pause it when idle and resume from the same disk."
            action={canOperate ? <button type="button" className="btn primary" onClick={() => setCreateOpen(true)}><Icon name="plus" size={14} /> New sandbox</button> : undefined}
          />
        </div>
      ) : (
        <div className="card sandbox-list">
          {sandboxes.map((sb) => (
            <div className="sandbox-row" key={sb.id}>
              <div className="sandbox-card-icon"><Icon name="terminal" size={15} /></div>
              <div className="sandbox-main">
                <div className="sandbox-head">
                  <span className="sandbox-name">{sb.name}</span>
                  <StatusChip status={sb.status} />
                  <span className="muted small">created {relativeTime(sb.createdAt)}</span>
                </div>
                <div className="sandbox-meta">
                  <span className="sandbox-pill">{sb.baseImage}</span>
                  <span className="sandbox-pill">{sb.vcpuCount} vCPU</span>
                  <span className="sandbox-pill">{sb.memSizeMiB >= 1024 ? `${sb.memSizeMiB / 1024} GiB` : `${sb.memSizeMiB} MiB`}</span>
                  <span className="sandbox-pill">{sb.region}</span>
                  <span className="sandbox-usage">{formatUsd(Math.round(sb.estimatedHourlyUsd * 100))}/hr</span>
                </div>
                {usage[sb.id] && (
                  <div className="sandbox-usage">
                    Used {usage[sb.id].vcpuHours.toFixed(2)} vCPU-hr · {usage[sb.id].memoryGiBHours.toFixed(2)} GiB-hr · {formatUsd(Math.round(usage[sb.id].costUsd * 100))} provider cost
                  </div>
                )}
                {execFor === sb.id && (
                  <div className="sandbox-exec">
                    <div className="terminal" style={{ flex: 1 }}>
                      <div className="terminal-head">
                        <span className="terminal-title"><Icon name="terminal" size={13} /> {sb.name}</span>
                        <button type="button" className="icon-btn" aria-label="Close command panel" onClick={() => setExecFor('')}><Icon name="close" size={13} /></button>
                      </div>
                      {execResults[sb.id] && (
                        <div className="terminal-body">
                          {execResults[sb.id].stdout && <div>{execResults[sb.id].stdout}</div>}
                          {execResults[sb.id].stderr && <div className="stderr">{execResults[sb.id].stderr}</div>}
                          <div className="muted small" style={{ marginTop: 6 }}>
                            exit {execResults[sb.id].exitCode} · {execResults[sb.id].status} · {execResults[sb.id].durationMs} ms
                          </div>
                        </div>
                      )}
                      <div className="terminal-input">
                        <span className="prompt">$</span>
                        <input
                          value={command}
                          onChange={(e) => setCommand(e.target.value)}
                          placeholder="echo hello"
                          aria-label="Sandbox command"
                          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); void runCommand(sb) } }}
                        />
                        <button type="button" className="btn primary sm" disabled={execBusy === sb.id || !command.trim()} onClick={() => void runCommand(sb)}>
                          {execBusy === sb.id ? 'Running…' : 'Run'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              <div className="sandbox-actions">
                {sb.status === 'running' && (
                  <button type="button" className="btn sm primary" onClick={() => { setExecFor(execFor === sb.id ? '' : sb.id); setCommand(''); setError('') }}>
                    <Icon name="terminal" size={12} /> Command
                  </button>
                )}
                {sb.status === 'running' && <button type="button" className="btn sm" disabled={busy === sb.id + 'pause'} onClick={() => void act(sb, 'pause')}><Icon name="pause" size={12} /> Pause</button>}
                {(sb.status === 'paused' || sb.status === 'stopped') && <button type="button" className="btn sm" disabled={busy === sb.id + 'resume'} onClick={() => void act(sb, 'resume')}><Icon name="play" size={12} /> Resume</button>}
                {(sb.status === 'running' || sb.status === 'paused') && <button type="button" className="btn sm" disabled={busy === sb.id + 'stop'} onClick={() => void act(sb, 'stop')}><Icon name="stop" size={12} /> Stop</button>}
                <button type="button" className="btn sm" disabled={busy === sb.id + 'usage'} onClick={() => void showUsage(sb.id)}><Icon name="activity" size={12} /> Usage</button>
                {isOperator && <button type="button" className="btn sm danger" disabled={busy === sb.id + 'delete'} onClick={() => void remove(sb)}><Icon name="trash" size={12} /> Delete</button>}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="New sandbox"
        description="Choose a public Linux image and resources. Files persist across pause and stop."
        width={520}
        footer={(
          <>
            <button type="button" className="btn" onClick={() => setCreateOpen(false)}>Cancel</button>
            <button type="submit" form="create-sandbox-form" className="btn primary" disabled={creating || !name.trim()}>{creating ? 'Creating…' : 'Create sandbox'}</button>
          </>
        )}
      >
        <form id="create-sandbox-form" style={{ display: 'flex', flexDirection: 'column', gap: 12 }} onSubmit={(e) => void create(e)}>
          {createError && <div className="callout error" role="alert">{createError}</div>}
          <label className="field"><span>Name</span>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="agent-workspace" required autoFocus />
          </label>
          <label className="field"><span>Base image</span>
            <input className="input mono" list="sandbox-images" value={baseImage} onChange={(e) => setBaseImage(e.target.value)} />
            <datalist id="sandbox-images">{images.map((img) => <option key={img} value={img} />)}</datalist>
          </label>
          <div className="form-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <label className="field"><span>vCPU</span>
              <select className="input" value={vcpu} onChange={(e) => setVcpu(Number(e.target.value))}>
                {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
            <label className="field"><span>Memory</span>
              <select className="input" value={mem} onChange={(e) => setMem(Number(e.target.value))}>
                {[512, 1024, 2048, 4096, 8192].map((n) => <option key={n} value={n}>{n >= 1024 ? `${n / 1024} GiB` : `${n} MiB`}</option>)}
              </select>
            </label>
          </div>
          <p className="muted">Estimated cost ${hourlyUsd(vcpu, mem).toFixed(3)}/hr while running. Paused and stopped sandboxes do not accrue compute.</p>
        </form>
      </Modal>
    </>
  )
}
