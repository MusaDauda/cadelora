import { useEffect, useState } from 'react'
import { useAuth } from '@clerk/react'
import { apiFetch, type Sandbox, type SandboxExecResult, type SandboxUsage } from '../../lib/api'
import { PageHeader, StatusChip } from '../../components/Shell'
import { useRole } from '../../lib/role'

const images = ['node:24-bookworm', 'python:3.13', 'ubuntu:24.04', 'debian:bookworm']

function hourlyUsd(vcpu: number, mem: number) {
  return vcpu * 0.055 + (mem / 1024) * 0.020
}

export function SandboxesPage() {
  const { getToken } = useAuth()
  const { canOperate, isOperator } = useRole()
  const [sandboxes, setSandboxes] = useState<Sandbox[]>([])
  const [configured, setConfigured] = useState(true)
  const [loading, setLoading] = useState(true)
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')
  const [name, setName] = useState('')
  const [baseImage, setBaseImage] = useState(images[0])
  const [vcpu, setVcpu] = useState(1)
  const [mem, setMem] = useState(1024)
  const [usage, setUsage] = useState<Record<string, SandboxUsage>>({})
  const [execFor, setExecFor] = useState('')
  const [command, setCommand] = useState('')
  const [execBusy, setExecBusy] = useState('')
  const [execResults, setExecResults] = useState<Record<string, SandboxExecResult>>({})

  async function load() {
    setLoading(true)
    setError('')
    try {
      const token = await getToken()
      const data = await apiFetch<{ sandboxes: Sandbox[]; configured: boolean }>('/api/v1/sandboxes', token)
      setSandboxes(data.sandboxes ?? [])
      setConfigured(data.configured !== false)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load sandboxes.')
    } finally {
      setLoading(false)
      setLoaded(true)
    }
  }

  useEffect(() => { void load() }, [])

  async function create() {
    setBusy('create')
    setError('')
    try {
      const token = await getToken()
      await apiFetch('/api/v1/sandboxes', token, {
        method: 'POST',
        body: JSON.stringify({ name, baseImage, vcpuCount: vcpu, memSizeMiB: mem }),
      })
      setName('')
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not create sandbox.')
    } finally {
      setBusy('')
    }
  }

  async function act(id: string, verb: 'pause' | 'resume' | 'stop') {
    setBusy(id + verb)
    setError('')
    try {
      const token = await getToken()
      await apiFetch(`/api/v1/sandboxes/${id}/${verb}`, token, { method: 'POST' })
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not update sandbox.')
    } finally {
      setBusy('')
    }
  }

  async function showUsage(id: string) {
    setBusy(id + 'usage')
    setError('')
    try {
      const token = await getToken()
      const data = await apiFetch<{ usage: SandboxUsage }>(`/api/v1/sandboxes/${id}/usage`, token)
      setUsage((prev) => ({ ...prev, [id]: data.usage }))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load usage.')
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
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not run command.')
    } finally {
      setExecBusy('')
    }
  }

  async function remove(sb: Sandbox) {
    if (!window.confirm(`Delete sandbox "${sb.name}" and its disk? This cannot be undone.`)) return
    setBusy(sb.id + 'delete')
    setError('')
    try {
      const token = await getToken()
      await apiFetch(`/api/v1/sandboxes/${sb.id}`, token, { method: 'DELETE' })
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not delete sandbox.')
    } finally {
      setBusy('')
    }
  }

  const running = sandboxes.filter((s) => s.status === 'running').length
  const paused = sandboxes.filter((s) => s.status === 'paused').length
  const hourly = sandboxes.filter((s) => ['running', 'pending', 'paused', 'pausing', 'resuming', 'stopping'].includes(s.status)).reduce((n, s) => n + s.estimatedHourlyUsd, 0)

  return (
    <>
      <PageHeader title="Sandboxes" subtitle="Isolated Linux sandboxes for untrusted or agent code.">
        <button className="btn" onClick={() => void load()}>Refresh</button>
      </PageHeader>
      {error && <div className="callout error" role="alert">{error}</div>}
      <div className="stat-grid">
        <div className="stat"><div className="label">Sandboxes</div><div className="value">{sandboxes.length}</div><div className="muted">{running} running · {paused} paused</div></div>
        <div className="stat"><div className="label">Estimated compute</div><div className="value">${hourly.toFixed(2)}/hr</div><div className="muted">while powered on</div></div>
        <div className="stat"><div className="label">Default size</div><div className="value">1 vCPU</div><div className="muted">1 GiB memory</div></div>
        <div className="stat"><div className="label">Limits</div><div className="value">3 active</div><div className="muted">up to 4 vCPU · 8 GiB each</div></div>
      </div>
      {!configured ? (
        <div className="card"><div className="empty">Sandboxes are not configured for this deployment.</div></div>
      ) : (
        <>
          {canOperate && (
            <section className="card pad">
              <h2>New sandbox</h2>
              <div className="sandbox-form">
                <label className="field"><span>Name</span>
                  <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="agent-workspace" />
                </label>
                <label className="field"><span>Base image</span>
                  <input className="input" list="sandbox-images" value={baseImage} onChange={(e) => setBaseImage(e.target.value)} />
                  <datalist id="sandbox-images">{images.map((img) => <option key={img} value={img} />)}</datalist>
                </label>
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
                <button className="btn primary" disabled={busy === 'create' || !name.trim()} onClick={() => void create()}>{busy === 'create' ? 'Creating…' : 'Create sandbox'}</button>
              </div>
              <p className="muted small">Estimated cost ${hourlyUsd(vcpu, mem).toFixed(3)}/hr while running. Paused and stopped sandboxes do not accrue compute.</p>
            </section>
          )}
          {loading && !loaded ? <div className="empty">Loading sandboxes…</div>
            : sandboxes.length === 0 ? (error ? null : <div className="card"><div className="empty">No sandboxes yet.</div></div>)
            : (
              <div className="card sandbox-list">
                {sandboxes.map((sb) => (
                  <div className="sandbox-row" key={sb.id}>
                    <div className="sandbox-main">
                      <div className="sandbox-title"><b>{sb.name}</b><StatusChip status={sb.status} /></div>
                      <div className="muted small">{sb.baseImage} · {sb.vcpuCount} vCPU · {sb.memSizeMiB >= 1024 ? `${sb.memSizeMiB / 1024} GiB` : `${sb.memSizeMiB} MiB`} · ${sb.region} · ${sb.estimatedHourlyUsd.toFixed(3)}/hr</div>
                      {usage[sb.id] && (
                        <div className="muted small">Used {usage[sb.id].vcpuHours.toFixed(2)} vCPU-hr · {usage[sb.id].memoryGiBHours.toFixed(2)} GiB-hr · ${usage[sb.id].costUsd.toFixed(3)} provider cost</div>
                      )}
                      {execFor === sb.id && (
                        <div className="sandbox-exec">
                          <input className="input" value={command} onChange={(e) => setCommand(e.target.value)} placeholder="echo hello" onKeyDown={(e) => { if (e.key === 'Enter') void runCommand(sb) }} />
                          <button className="btn primary" disabled={execBusy === sb.id || !command.trim()} onClick={() => void runCommand(sb)}>{execBusy === sb.id ? 'Running…' : 'Run'}</button>
                        </div>
                      )}
                      {execResults[sb.id] && (
                        <div className="sandbox-output">
                          <div className="muted small">Exit {execResults[sb.id].exitCode} · {execResults[sb.id].status} · {execResults[sb.id].durationMs} ms</div>
                          {execResults[sb.id].stdout && <pre>{execResults[sb.id].stdout}</pre>}
                          {execResults[sb.id].stderr && <pre className="stderr">{execResults[sb.id].stderr}</pre>}
                        </div>
                      )}
                    </div>
                    <div className="sandbox-actions">
                      {sb.status === 'running' && <button className="btn" disabled={busy === sb.id + 'pause'} onClick={() => void act(sb.id, 'pause')}>Pause</button>}
                      {(sb.status === 'paused' || sb.status === 'stopped') && <button className="btn" disabled={busy === sb.id + 'resume'} onClick={() => void act(sb.id, 'resume')}>Resume</button>}
                      {(sb.status === 'running' || sb.status === 'paused') && <button className="btn" disabled={busy === sb.id + 'stop'} onClick={() => void act(sb.id, 'stop')}>Stop</button>}
                      {sb.status === 'running' && <button className="btn" onClick={() => { setExecFor(execFor === sb.id ? '' : sb.id); setCommand(''); setError('') }}>{execFor === sb.id ? 'Hide command' : 'Run command'}</button>}
                      <button className="btn" disabled={busy === sb.id + 'usage'} onClick={() => void showUsage(sb.id)}>Usage</button>
                      {isOperator && <button className="btn" disabled={busy === sb.id + 'delete'} onClick={() => void remove(sb)}>Delete</button>}
                    </div>
                  </div>
                ))}
              </div>
            )}
        </>
      )}
    </>
  )
}
