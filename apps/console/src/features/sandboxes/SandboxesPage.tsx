import { useEffect, useState, type FormEvent } from 'react'
import { useAuth } from '@clerk/react'
import { apiFetch, type Sandbox, type SandboxExecResult, type SandboxFile, type SandboxPort, type SandboxUsage } from '../../lib/api'
import { PageHeader, StatusChip } from '../../components/Shell'
import { CopyButton, EmptyState, ErrorCallout, Icon, Menu, Modal, TableSkeleton, formatDateTime, formatUsd, relativeTime, useConfirm, useToast } from '../../components/ui'
import { BrandIcon, brandForImage } from '../../components/BrandIcon'
import { useRole } from '../../lib/role'
import { useLiveRefresh } from '../../lib/live'

type WorkspaceTab = 'terminal' | 'files' | 'ports'
type HistoryEntry = { command: string; result?: SandboxExecResult; error?: string }

const presets = [
  { id: 'agent', name: 'Agent workspace', image: 'node:24-bookworm', vcpu: 2, mem: 2048, description: 'Run scripts, install packages and keep files between commands.' },
  { id: 'web', name: 'Web preview', image: 'node:24-bookworm', vcpu: 1, mem: 1024, description: 'Start a web server and expose its port for a live preview.' },
  { id: 'python', name: 'Python', image: 'python:3.13', vcpu: 1, mem: 1024, description: 'Python 3.13 with pip for scripts and data work.' },
  { id: 'blank', name: 'Blank Debian', image: 'debian:bookworm', vcpu: 1, mem: 512, description: 'Minimal Debian to install your own tools.' },
]

const images = ['node:24-bookworm', 'python:3.13', 'ubuntu:24.04', 'debian:bookworm']
const quickCommands = ['pwd', 'ls -la', 'node --version', 'python3 --version']

function demoServerCommand(image: string) {
  if (image.startsWith('python')) {
    return "setsid python3 -m http.server 8000 --directory /workspace </dev/null >/tmp/server.log 2>&1 & for i in $(seq 1 20); do python3 -c \"import urllib.request,sys; sys.exit(0 if urllib.request.urlopen('http://127.0.0.1:8000', timeout=1).status == 200 else 1)\" 2>/dev/null && { echo 'Demo server is running on port 8000.'; exit 0; }; sleep 0.25; done; echo 'Demo server did not start:'; cat /tmp/server.log; exit 1"
  }
  return `setsid node -e "require('http').createServer((req,res)=>res.end('Hello from Cadelora sandbox')).listen(8000)" </dev/null >/tmp/server.log 2>&1 & for i in $(seq 1 20); do node -e "fetch('http://127.0.0.1:8000').then(r=>r.text()).then(t=>process.exit(t.includes('Hello')?0:1)).catch(()=>process.exit(1))" 2>/dev/null && { echo 'Demo server is running on port 8000.'; exit 0; }; sleep 0.25; done; echo 'Demo server did not start:'; cat /tmp/server.log; exit 1`
}

function hourlyUsd(vcpu: number, mem: number) {
  return vcpu * 0.055 + (mem / 1024) * 0.020
}

function formatBytes(n: number) {
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`
  return `${(n / (1024 * 1024)).toFixed(1)} MB`
}

export function SandboxesPage() {
  const { getToken } = useAuth()
  const { canOperate, isOperator } = useRole()
  const confirm = useConfirm()
  const toast = useToast()
  const [sandboxes, setSandboxes] = useState<Sandbox[]>([])
  const [sandboxHistory, setSandboxHistory] = useState<Sandbox[]>([])
  const [historyDetail, setHistoryDetail] = useState<Sandbox | null>(null)
  const [configured, setConfigured] = useState(true)
  const [loading, setLoading] = useState(true)
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')
  const [createOpen, setCreateOpen] = useState(false)
  const [creating, setCreating] = useState(false)
  const [createError, setCreateError] = useState('')
  const [preset, setPreset] = useState('agent')
  const [name, setName] = useState('')
  const [baseImage, setBaseImage] = useState(presets[0].image)
  const [vcpu, setVcpu] = useState(presets[0].vcpu)
  const [mem, setMem] = useState(presets[0].mem)
  const [usage, setUsage] = useState<Record<string, SandboxUsage>>({})
  const [openId, setOpenId] = useState('')
  const [tab, setTab] = useState<WorkspaceTab>('terminal')
  const [command, setCommand] = useState('')
  const [execBusy, setExecBusy] = useState('')
  const [history, setHistory] = useState<Record<string, HistoryEntry[]>>({})
  const [files, setFiles] = useState<Record<string, SandboxFile[]>>({})
  const [filesBusy, setFilesBusy] = useState('')
  const [ports, setPorts] = useState<Record<string, SandboxPort[]>>({})
  const [portInput, setPortInput] = useState('')
  const [portsBusy, setPortsBusy] = useState('')

  async function load(silent = false) {
    if (!silent) setLoading(true)
    setError('')
    try {
      const token = await getToken()
      const [data, historyData] = await Promise.all([
        apiFetch<{ sandboxes: Sandbox[]; configured: boolean }>('/api/v1/sandboxes', token),
        apiFetch<{ sandboxes: Sandbox[] }>('/api/v1/sandboxes/history', token).catch(() => ({ sandboxes: [] })),
      ])
      setSandboxes(data.sandboxes ?? [])
      setSandboxHistory(historyData.sandboxes ?? [])
      setConfigured(data.configured !== false)
      setLoaded(true)
    } catch (e) {
      if (!silent) setError(e instanceof Error ? e.message : "Couldn't load sandboxes.")
    } finally {
      if (!silent) setLoading(false)
    }
  }

  async function loadFiles(id: string) {
    setFilesBusy(id + 'files')
    try {
      const token = await getToken()
      const data = await apiFetch<{ files: SandboxFile[] }>(`/api/v1/sandboxes/${id}/files`, token)
      setFiles((prev) => ({ ...prev, [id]: data.files ?? [] }))
    } catch (e) {
      toast(e instanceof Error ? e.message : "Couldn't load files.", 'error')
    } finally {
      setFilesBusy('')
    }
  }

  async function loadPorts(id: string) {
    setPortsBusy(id + 'ports')
    try {
      const token = await getToken()
      const data = await apiFetch<{ ports: SandboxPort[] }>(`/api/v1/sandboxes/${id}/ports`, token)
      setPorts((prev) => ({ ...prev, [id]: data.ports ?? [] }))
    } catch (e) {
      toast(e instanceof Error ? e.message : "Couldn't load ports.", 'error')
    } finally {
      setPortsBusy('')
    }
  }

  useEffect(() => { void load() }, [])
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') void load(true)
    }, 15000)
    return () => window.clearInterval(timer)
  }, [])
  useEffect(() => {
    if (!openId) return
    if (tab === 'files' && !files[openId]) void loadFiles(openId)
    if (tab === 'ports' && !ports[openId]) void loadPorts(openId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openId, tab])

  function choosePreset(p: typeof presets[number]) {
    setPreset(p.id)
    setBaseImage(p.image)
    setVcpu(p.vcpu)
    setMem(p.mem)
  }

  async function create(e: FormEvent) {
    e.preventDefault()
    setCreating(true)
    setCreateError('')
    try {
      const token = await getToken()
      const data = await apiFetch<{ sandbox: Sandbox }>('/api/v1/sandboxes', token, {
        method: 'POST',
        body: JSON.stringify({ name: name.trim(), baseImage, vcpuCount: vcpu, memSizeMiB: mem }),
      })
      toast('Sandbox created')
      setCreateOpen(false)
      setName('')
      await load(true)
      if (data.sandbox?.id) {
        setOpenId(data.sandbox.id)
        setTab('terminal')
      }
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : "Couldn't create sandbox.")
    } finally {
      setCreating(false)
    }
  }

  async function act(sb: Sandbox, verb: 'pause' | 'resume' | 'stop') {
    setBusy(sb.id + verb)
    try {
      const token = await getToken()
      await apiFetch(`/api/v1/sandboxes/${sb.id}/${verb}`, token, { method: 'POST' })
      toast(`Sandbox ${verb === 'pause' ? 'paused' : verb === 'resume' ? 'resumed' : 'stopped'}`)
      await load(true)
    } catch (e) {
      toast(e instanceof Error ? e.message : "Couldn't update sandbox.", 'error')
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
      toast(e instanceof Error ? e.message : "Couldn't load usage.", 'error')
    } finally {
      setBusy('')
    }
  }

  async function runCommand(sb: Sandbox, presetCommand?: string): Promise<SandboxExecResult | null> {
    const cmd = (presetCommand ?? command).trim()
    if (!cmd) return null
    setExecBusy(sb.id)
    setHistory((prev) => ({ ...prev, [sb.id]: [...(prev[sb.id] ?? []), { command: cmd }] }))
    if (!presetCommand) setCommand('')
    try {
      const token = await getToken()
      const data = await apiFetch<{ exec: SandboxExecResult }>(`/api/v1/sandboxes/${sb.id}/exec`, token, {
        method: 'POST', body: JSON.stringify({ command: cmd, timeoutSeconds: 30 }),
      })
      setHistory((prev) => {
        const list = [...(prev[sb.id] ?? [])]
        list[list.length - 1] = { command: cmd, result: data.exec }
        return { ...prev, [sb.id]: list }
      })
      return data.exec
    } catch (e) {
      setHistory((prev) => {
        const list = [...(prev[sb.id] ?? [])]
        list[list.length - 1] = { command: cmd, error: e instanceof Error ? e.message : "Couldn't run command." }
        return { ...prev, [sb.id]: list }
      })
      return null
    } finally {
      setExecBusy('')
    }
  }

  async function startDemoServer(sb: Sandbox) {
    const result = await runCommand(sb, demoServerCommand(sb.baseImage))
    if (!result || result.exitCode !== 0) return
    setPortsBusy(sb.id + 'expose')
    try {
      const token = await getToken()
      await apiFetch(`/api/v1/sandboxes/${sb.id}/ports`, token, { method: 'POST', body: JSON.stringify({ port: 8000 }) })
      setTab('ports')
      await loadPorts(sb.id)
      toast('Demo server started. Port 8000 is exposed.')
    } catch (e) {
      toast(e instanceof Error ? `Server started, but port 8000 could not be exposed: ${e.message}` : 'Server started, but port 8000 could not be exposed.', 'error')
    } finally {
      setPortsBusy('')
    }
  }

  async function uploadFile(sb: Sandbox, file: File | null) {
    if (!file) return
    if (file.size > 1024 * 1024) {
      toast('Files are limited to 1 MiB.', 'error')
      return
    }
    setFilesBusy(sb.id + 'upload')
    try {
      const token = await getToken()
      const resp = await fetch(`/api/v1/sandboxes/${sb.id}/files?path=${encodeURIComponent(`/workspace/${file.name}`)}`, {
        method: 'PUT',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: await file.arrayBuffer(),
      })
      if (!resp.ok) {
        const body = await resp.json().catch(() => null)
        throw new Error(body?.error?.message || body?.error || 'Upload failed.')
      }
      toast(`${file.name} uploaded`)
      await loadFiles(sb.id)
    } catch (e) {
      toast(e instanceof Error ? e.message : "Couldn't upload file.", 'error')
    } finally {
      setFilesBusy('')
    }
  }

  async function downloadFile(sb: Sandbox, filePath: string) {
    try {
      const token = await getToken()
      const resp = await fetch(`/api/v1/sandboxes/${sb.id}/files/content?path=${encodeURIComponent(filePath)}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      })
      if (!resp.ok) throw new Error('Download failed.')
      const blob = await resp.blob()
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = filePath.split('/').pop() || 'file'
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
    } catch (e) {
      toast(e instanceof Error ? e.message : "Couldn't download file.", 'error')
    }
  }

  async function deleteFile(sb: Sandbox, filePath: string) {
    const ok = await confirm({ title: `Delete ${filePath}?`, description: "The file is removed from the sandbox.", confirmLabel: 'Delete file', tone: 'danger' })
    if (!ok) return
    try {
      const token = await getToken()
      await apiFetch(`/api/v1/sandboxes/${sb.id}/files?path=${encodeURIComponent(filePath)}`, token, { method: 'DELETE' })
      toast('File deleted')
      await loadFiles(sb.id)
    } catch (e) {
      toast(e instanceof Error ? e.message : "Couldn't delete file.", 'error')
    }
  }

  async function exposePort(sb: Sandbox) {
    const port = Number(portInput)
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      toast('Enter a port between 1 and 65535.', 'error')
      return
    }
    setPortsBusy(sb.id + 'expose')
    try {
      const token = await getToken()
      await apiFetch(`/api/v1/sandboxes/${sb.id}/ports`, token, { method: 'POST', body: JSON.stringify({ port }) })
      toast(`Port ${port} exposed`)
      setPortInput('')
      await loadPorts(sb.id)
    } catch (e) {
      toast(e instanceof Error ? e.message : "Couldn't expose port.", 'error')
    } finally {
      setPortsBusy('')
    }
  }

  async function unexposePort(sb: Sandbox, port: number) {
    try {
      const token = await getToken()
      await apiFetch(`/api/v1/sandboxes/${sb.id}/ports/${port}`, token, { method: 'DELETE' })
      toast(`Port ${port} closed`)
      await loadPorts(sb.id)
    } catch (e) {
      toast(e instanceof Error ? e.message : "Couldn't close port.", 'error')
    }
  }

  async function remove(sb: Sandbox) {
    const ok = await confirm({
      title: `Delete ${sb.name}?`,
      description: "The sandbox and its files are removed from the provider. Its history, duration and cost stay in Sandbox history.",
      confirmLabel: 'Delete sandbox',
      tone: 'danger',
    })
    if (!ok) return
    setBusy(sb.id + 'delete')
    try {
      const token = await getToken()
      await apiFetch(`/api/v1/sandboxes/${sb.id}`, token, { method: 'DELETE' })
      toast('Sandbox deleted')
      if (openId === sb.id) setOpenId('')
      await load(true)
    } catch (e) {
      toast(e instanceof Error ? e.message : "Couldn't delete sandbox.", 'error')
    } finally {
      setBusy('')
    }
  }

  const running = sandboxes.filter((s) => s.status === 'running').length
  const paused = sandboxes.filter((s) => s.status === 'paused').length
  const hourly = sandboxes.filter((s) => ['running', 'pending', 'pausing', 'resuming', 'stopping'].includes(s.status)).reduce((n, s) => n + s.estimatedHourlyUsd, 0)

  return (
    <>
      <PageHeader title="Sandboxes">
        <button type="button" className="icon-btn" aria-label="Refresh sandboxes" onClick={() => void load()}><Icon name="refresh" size={15} /></button>
        {configured && canOperate && (
          <button type="button" className="btn primary" onClick={() => { setCreateError(''); setCreateOpen(true) }}><Icon name="plus" size={14} /> New sandbox</button>
        )}
      </PageHeader>
      {error && <ErrorCallout message={error} onRetry={() => void load()} />}
      {sandboxes.length > 0 && (
        <div className="stat-grid cols-3">
          <div className="stat"><div className="label">Sandboxes</div><div className="value">{sandboxes.length}</div><div className="muted">{running} running · {paused} paused</div></div>
          <div className="stat"><div className="label">Estimated compute</div><div className="value">${hourlyText(hourly)}/hr</div><div className="muted">while powered on</div></div>
          <div className="stat"><div className="label">Limits</div><div className="value">3 active</div><div className="muted">up to 4 vCPU · 8 GiB each</div></div>
        </div>
      )}
      {!configured ? (
        <div className="card"><EmptyState icon="sandboxes" title="Sandboxes are not configured" description="Ask a workspace admin to configure a sandbox provider for this deployment." /></div>
      ) : loading && !loaded ? (
        <div className="card"><TableSkeleton rows={5} cols={4} /></div>
      ) : sandboxes.length === 0 ? (
        <div className="card">
          <EmptyState
            hero
            icon="sandboxes"
            title="No sandboxes yet"
            description="Start a Linux machine to run commands, upload files or share a preview."
          />
        </div>
      ) : (
        <div className="card sandbox-list">
          {sandboxes.map((sb) => {
            const isOpen = openId === sb.id
            const entries = history[sb.id] ?? []
            return (
              <div className="sandbox-row" key={sb.id} style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                <div className="sandbox-summary">
                  <div className="sandbox-card-icon"><BrandIcon name={brandForImage(sb.baseImage)} size={17} /></div>
                  <div className="sandbox-main">
                    <div className="sandbox-head">
                      <span className="sandbox-name">{sb.name}</span>
                      <StatusChip status={sb.status} />
                      <span className="muted small">created {relativeTime(sb.createdAt)}</span>
                    </div>
                    <div className="sandbox-meta">
                      <span className="sandbox-pill brand-pill"><BrandIcon name={brandForImage(sb.baseImage)} size={12} /> {sb.baseImage}</span>
                      <span className="sandbox-pill">{sb.vcpuCount} vCPU · {sb.memSizeMiB >= 1024 ? `${sb.memSizeMiB / 1024} GiB` : `${sb.memSizeMiB} MiB`}</span>
                      <span className="sandbox-usage" title={`${sb.region} · ${formatUsd(Math.round(sb.estimatedHourlyUsd * 100))}/hr while running`}>{formatUsd(Math.round(sb.estimatedHourlyUsd * 100))}/hr</span>
                    </div>
                    {usage[sb.id] && (
                      <div className="sandbox-usage">
                        Used {usage[sb.id].vcpuHours.toFixed(2)} vCPU-hr · {usage[sb.id].memoryGiBHours.toFixed(2)} GiB-hr · {formatUsd(Math.round(usage[sb.id].costUsd * 100))} provider cost
                      </div>
                    )}
                  </div>
                  <div className="sandbox-actions">
                    {sb.status === 'running' && (
                      <button type="button" className={`btn sm ${isOpen ? '' : 'primary'}`} onClick={() => { setOpenId(isOpen ? '' : sb.id); setTab('terminal') }}>
                        <Icon name="terminal" size={12} /> {isOpen ? 'Close' : 'Open'}
                      </button>
                    )}
                    {sb.status === 'running' && <button type="button" className="btn sm" disabled={busy === sb.id + 'pause'} onClick={() => void act(sb, 'pause')}><Icon name="pause" size={12} /> Pause</button>}
                    {(sb.status === 'paused' || sb.status === 'stopped') && <button type="button" className="btn sm" disabled={busy === sb.id + 'resume'} onClick={() => void act(sb, 'resume')}><Icon name="play" size={12} /> Resume</button>}
                    <Menu items={[
                      ...(sb.status === 'running' || sb.status === 'paused' ? [{ label: 'Stop', icon: 'stop' as const, onClick: () => void act(sb, 'stop'), disabled: busy === sb.id + 'stop' }] : []),
                      { label: 'Usage', icon: 'activity', onClick: () => void showUsage(sb.id) },
                      ...(isOperator ? [{ label: 'Delete sandbox', icon: 'trash' as const, danger: true, onClick: () => void remove(sb), disabled: busy === sb.id + 'delete' }] : []),
                    ]} />
                  </div>
                </div>
                {isOpen && sb.status === 'running' && (
                  <div className="workspace-panel">
                    <div className="workspace-tabs" role="tablist" aria-label={`${sb.name} workspace`}>
                      <button type="button" role="tab" aria-selected={tab === 'terminal'} className={`workspace-tab ${tab === 'terminal' ? 'active' : ''}`} onClick={() => setTab('terminal')}><Icon name="terminal" size={13} /> Terminal</button>
                      <button type="button" role="tab" aria-selected={tab === 'files'} className={`workspace-tab ${tab === 'files' ? 'active' : ''}`} onClick={() => setTab('files')}><Icon name="artifacts" size={13} /> Files</button>
                      <button type="button" role="tab" aria-selected={tab === 'ports'} className={`workspace-tab ${tab === 'ports' ? 'active' : ''}`} onClick={() => setTab('ports')}><Icon name="external" size={13} /> Ports</button>
                    </div>
                    <div className="workspace-body">
                      {tab === 'terminal' && (
                        <>
                          <div className="quick-commands">
                            <button type="button" className="btn sm primary" disabled={execBusy === sb.id} onClick={() => void startDemoServer(sb)}><Icon name="play" size={12} /> Start demo server</button>
                            {quickCommands.map((c) => <button type="button" key={c} className="btn sm" disabled={execBusy === sb.id} onClick={() => void runCommand(sb, c)}>{c}</button>)}
                          </div>
                          <div className="terminal">
                            <div className="terminal-body" aria-live="polite">
                              {entries.length === 0 && <div className="muted">Run a command below. Files you create in /workspace show up in the Files tab.</div>}
                              {entries.map((entry, i) => (
                                <div key={i} style={{ marginBottom: 8 }}>
                                  <div><span className="muted">$</span> {entry.command}</div>
                                  {entry.error && <div className="stderr">{entry.error}</div>}
                                  {entry.result && (
                                    <>
                                      {entry.result.stdout && <div>{entry.result.stdout}</div>}
                                      {entry.result.stderr && <div className="stderr">{entry.result.stderr}</div>}
                                      <div className="muted small">exit {entry.result.exitCode} · {entry.result.status} · {entry.result.durationMs} ms</div>
                                    </>
                                  )}
                                </div>
                              ))}
                            </div>
                            <div className="terminal-input">
                              <span className="prompt">$</span>
                              <input
                                value={command}
                                onChange={(e) => setCommand(e.target.value)}
                                placeholder="echo hello"
                                aria-label="Sandbox command"
                                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); void runCommand(sb) } }}
                              />
                              <button type="button" className="btn primary sm" disabled={execBusy === sb.id || !command.trim()} onClick={() => void runCommand(sb)}>{execBusy === sb.id ? 'Running…' : 'Run'}</button>
                            </div>
                          </div>
                        </>
                      )}
                      {tab === 'files' && (
                        <>
                          <div className="timeline-head">
                            <span className="workspace-hint">Files in <span className="mono">/workspace</span>, up to 1 MiB each.</span>
                            <div className="cell-actions">
                              <button type="button" className="btn sm" disabled={filesBusy === sb.id + 'files'} onClick={() => void loadFiles(sb.id)}><Icon name="refresh" size={12} /> Refresh</button>
                              <label className="btn sm primary file-upload-btn">
                                <Icon name="upload" size={12} /> Upload file
                                <input type="file" onChange={(e) => { void uploadFile(sb, e.target.files?.[0] ?? null); e.currentTarget.value = '' }} aria-label="Upload file to sandbox" />
                              </label>
                            </div>
                          </div>
                          {filesBusy === sb.id + 'files' && !files[sb.id] ? <div className="muted small">Loading files…</div>
                            : (files[sb.id] ?? []).length === 0 ? <EmptyState icon="artifacts" title="No files in /workspace yet" description="Upload a file here or create one with a command like echo hello > /workspace/hello.txt." />
                            : (files[sb.id] ?? []).map((f) => (
                              <div className="file-row" key={f.path}>
                                <div className="file-meta"><span className="file-path">{f.path}</span><span className="muted small">{formatBytes(f.size)}</span></div>
                                <div className="cell-actions">
                                  <button type="button" className="btn sm" onClick={() => void downloadFile(sb, f.path)}><Icon name="download" size={12} /> Download</button>
                                  {canOperate && <button type="button" className="btn sm danger" onClick={() => void deleteFile(sb, f.path)}>Delete</button>}
                                </div>
                              </div>
                            ))}
                        </>
                      )}
                      {tab === 'ports' && (
                        <>
                          <div className="timeline-head">
                            <span className="workspace-hint">Expose a port your app listens on to get a public HTTPS preview URL. The demo server listens on port 8000. Start a server in the background first, e.g. <span className="mono">setsid python3 -m http.server 8000 --directory /workspace &gt;/tmp/server.log 2&gt;&amp;1 &amp;</span>, or use <b>Start demo server</b> in the Terminal tab.</span>
                          </div>
                          {canOperate && (
                            <div className="sandbox-exec" style={{ marginTop: 0 }}>
                              <input className="input" style={{ maxWidth: 180 }} value={portInput} onChange={(e) => setPortInput(e.target.value)} placeholder="8000" inputMode="numeric" aria-label="Port to expose" />
                              <button type="button" className="btn primary sm" disabled={portsBusy === sb.id + 'expose' || !portInput.trim()} onClick={() => void exposePort(sb)}>Expose port</button>
                            </div>
                          )}
                          {portsBusy === sb.id + 'ports' && !ports[sb.id] ? <div className="muted small">Loading ports…</div>
                            : (ports[sb.id] ?? []).length === 0 ? <EmptyState icon="external" title="No exposed ports" description="Expose a port to open your running app in the browser." />
                            : (ports[sb.id] ?? []).map((p) => (
                              <div className="port-row" key={p.port}>
                                <div className="port-meta"><span className="cell-strong mono">:{p.port}</span><span className="muted small mono">{p.hostname}</span></div>
                                <div className="cell-actions">
                                  <CopyButton value={`https://${p.hostname}`} label="Copy preview URL" className="btn sm" />
                                  <a className="btn sm" href={`https://${p.hostname}`} target="_blank" rel="noreferrer"><Icon name="external" size={12} /> Open</a>
                                  {canOperate && <button type="button" className="btn sm danger" onClick={() => void unexposePort(sb, p.port)}>Remove</button>}
                                </div>
                              </div>
                            ))}
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {sandboxHistory.some((sb) => sb.deletedAt || ['stopped', 'exited', 'failed'].includes(sb.status)) && (
        <section className="card" style={{ marginTop: 14 }}>
          <div className="card pad" style={{ border: 0, borderRadius: 0, paddingBottom: 8 }}>
            <h2 className="task-heading" style={{ marginBottom: 4 }}>Sandbox history</h2>
            <p className="muted small" style={{ margin: 0 }}>Previous sandboxes stay here with their duration and metered cost after they are deleted.</p>
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Name</th><th>Status</th><th>Image</th><th>Created</th><th>Duration</th><th>Cost</th><th>Ended</th><th aria-label="Details" /></tr></thead>
              <tbody>
                {sandboxHistory.filter((sb) => sb.deletedAt || ['stopped', 'exited', 'failed'].includes(sb.status)).map((sb) => (
                  <tr key={sb.id}>
                    <td data-label="Name"><span className="cell-strong">{sb.name}</span><span className="cell-sub mono">{sb.id.slice(0, 8)}</span></td>
                    <td data-label="Status"><StatusChip status={sb.deletedAt ? 'deleted' : sb.status} /></td>
                    <td data-label="Image"><span className="mono small">{sb.baseImage}</span><span className="cell-sub">{sb.vcpuCount} vCPU · {sb.memSizeMiB >= 1024 ? `${sb.memSizeMiB / 1024} GiB` : `${sb.memSizeMiB} MiB`}</span></td>
                    <td data-label="Created">{relativeTime(sb.createdAt)}</td>
                    <td data-label="Duration">{formatDuration(sb.durationSeconds ?? 0)}</td>
                    <td data-label="Cost">{formatUsd(Math.round((sb.costUsd ?? 0) * 100))}</td>
                    <td data-label="Ended">{relativeTime(sb.deletedAt || sb.stoppedAt || sb.updatedAt)}{sb.deletedBy ? <span className="cell-sub">by {sb.deletedBy}</span> : null}</td>
                    <td><button type="button" className="btn sm" onClick={() => setHistoryDetail(sb)}>Details</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="New sandbox"
        description="Pick a starting point. Files persist across pause and stop; compute is billed only while running."
        width={560}
        footer={(
          <>
            <button type="button" className="btn" onClick={() => setCreateOpen(false)}>Cancel</button>
            <button type="submit" form="create-sandbox-form" className="btn primary" disabled={creating || !name.trim()}>{creating ? 'Creating…' : 'Create sandbox'}</button>
          </>
        )}
      >
        <form id="create-sandbox-form" style={{ display: 'flex', flexDirection: 'column', gap: 12 }} onSubmit={(e) => void create(e)}>
          {createError && <div className="callout error" role="alert">{createError}</div>}
          <div className="preset-grid">
            {presets.map((p) => (
              <button type="button" key={p.id} className={`preset-card ${preset === p.id ? 'active' : ''}`} onClick={() => choosePreset(p)}>
                <span className="preset-name"><BrandIcon name={brandForImage(p.image)} size={15} /> {p.name}</span>
                <span className="muted small">{p.description}</span>
              </button>
            ))}
          </div>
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
          <p className="muted">Estimated cost ${hourlyUsd(vcpu, mem).toFixed(3)}/hr while running. Paused and stopped sandboxes don't accrue compute.</p>
        </form>
      </Modal>

      <Modal
        open={Boolean(historyDetail)}
        onClose={() => setHistoryDetail(null)}
        title={historyDetail ? `Sandbox: ${historyDetail.name}` : 'Sandbox details'}
        description="Full record retained after deletion for audit and cost tracking."
        width={560}
        footer={<button type="button" className="btn" onClick={() => setHistoryDetail(null)}>Close</button>}
      >
        {historyDetail && (
          <div className="form-grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div className="field"><span>Sandbox ID</span><code className="code-inline">{historyDetail.id}</code></div>
            <div className="field"><span>Status</span><StatusChip status={historyDetail.deletedAt ? 'deleted' : historyDetail.status} /></div>
            <div className="field"><span>Name</span><b>{historyDetail.name}</b></div>
            <div className="field"><span>Image</span><code className="code-inline">{historyDetail.baseImage}</code></div>
            <div className="field"><span>Resources</span><span>{historyDetail.vcpuCount} vCPU · {historyDetail.memSizeMiB >= 1024 ? `${historyDetail.memSizeMiB / 1024} GiB` : `${historyDetail.memSizeMiB} MiB`}</span></div>
            <div className="field"><span>Region</span><span>{historyDetail.region || '—'}</span></div>
            <div className="field"><span>Provider</span><span>{historyDetail.provider || '—'}</span></div>
            <div className="field"><span>Provider reference</span><code className="code-inline">{historyDetail.providerRef || '—'}</code></div>
            <div className="field"><span>Created by</span><span>{historyDetail.createdBy || '—'}</span></div>
            <div className="field"><span>Deleted by</span><span>{historyDetail.deletedBy || '—'}</span></div>
            <div className="field"><span>Created</span><span>{formatDateTime(historyDetail.createdAt)}</span></div>
            <div className="field"><span>Last active</span><span>{historyDetail.lastActiveAt ? formatDateTime(historyDetail.lastActiveAt) : '—'}</span></div>
            <div className="field"><span>Stopped</span><span>{historyDetail.stoppedAt ? formatDateTime(historyDetail.stoppedAt) : '—'}</span></div>
            <div className="field"><span>Deleted</span><span>{historyDetail.deletedAt ? formatDateTime(historyDetail.deletedAt) : '—'}</span></div>
            <div className="field"><span>Duration</span><b>{formatDuration(historyDetail.durationSeconds ?? 0)}</b></div>
            <div className="field"><span>Metered vCPU time</span><span>{((historyDetail.meteredVcpuSeconds ?? 0) / 3600).toFixed(3)} vCPU-hr</span></div>
            <div className="field"><span>Metered cost</span><b>{formatUsd(Math.round((historyDetail.costUsd ?? 0) * 100))}</b></div>
            <div className="field"><span>Estimated rate</span><span>{formatUsd(Math.round(historyDetail.estimatedHourlyUsd * 100))}/hr</span></div>
          </div>
        )}
      </Modal>
    </>
  )
}

function formatDuration(seconds: number) {
  if (!seconds || seconds < 0) return '—'
  if (seconds < 60) return `${Math.round(seconds)}s`
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ${Math.round(seconds % 60)}s`
  const hours = Math.floor(minutes / 60)
  return `${hours}h ${minutes % 60}m`
}

function hourlyText(n: number) {
  return n.toFixed(2)
}
