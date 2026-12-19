import { useEffect, useState, type FormEvent } from 'react'
import { useAuth } from '@clerk/react'
import { apiFetch, type WorkerSummary, type WorkerToken } from '../../lib/api'
import { PageHeader, StatusChip } from '../../components/Shell'
import { CopyButton, EmptyState, Icon, Modal, formatDateTime, relativeTime, shortId, useConfirm, useToast } from '../../components/ui'
import { useRole } from '../../lib/role'

export function WorkersPage() {
  const { getToken } = useAuth()
  const { isAdmin } = useRole()
  const confirm = useConfirm()
  const toast = useToast()
  const [workers, setWorkers] = useState<WorkerSummary[]>([])
  const [tokens, setTokens] = useState<WorkerToken[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [loaded, setLoaded] = useState(false)
  const [connectOpen, setConnectOpen] = useState(false)
  const [tokenName, setTokenName] = useState('')
  const [creatingToken, setCreatingToken] = useState(false)
  const [tokenError, setTokenError] = useState('')
  const [createdToken, setCreatedToken] = useState('')
  const [busy, setBusy] = useState('')

  async function load() {
    setLoading(true)
    setError('')
    try {
      const token = await getToken()
      const workerData = await apiFetch<{ workers: WorkerSummary[] }>('/api/v1/workers', token)
      setWorkers(workerData.workers ?? [])
      if (isAdmin) {
        const tokenData = await apiFetch<{ workerTokens: WorkerToken[] }>('/api/v1/worker-tokens', token)
        setTokens(tokenData.workerTokens ?? [])
      } else {
        setTokens([])
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't load workers.")
    } finally {
      setLoading(false)
      setLoaded(true)
    }
  }

  useEffect(() => { void load() }, [isAdmin])

  function openConnect() {
    setTokenName('')
    setTokenError('')
    setCreatedToken('')
    setConnectOpen(true)
  }

  async function createToken(e: FormEvent) {
    e.preventDefault()
    setCreatingToken(true)
    setTokenError('')
    try {
      const token = await getToken()
      const data = await apiFetch<{ token: string }>('/api/v1/worker-tokens', token, {
        method: 'POST', body: JSON.stringify({ name: tokenName.trim() }),
      })
      setCreatedToken(data.token)
      setTokenName('')
      toast('Worker token created')
      const tokenData = await apiFetch<{ workerTokens: WorkerToken[] }>('/api/v1/worker-tokens', token)
      setTokens(tokenData.workerTokens ?? [])
    } catch (e) {
      setTokenError(e instanceof Error ? e.message : "Couldn't create worker token.")
    } finally {
      setCreatingToken(false)
    }
  }

  async function revokeToken(wt: WorkerToken) {
    const ok = await confirm({
      title: `Revoke ${wt.name}?`,
      description: 'Any worker using this token loses access immediately.',
      confirmLabel: 'Revoke token',
      tone: 'danger',
    })
    if (!ok) return
    setBusy(wt.id)
    try {
      const token = await getToken()
      await apiFetch(`/api/v1/worker-tokens/${wt.id}`, token, { method: 'DELETE' })
      toast('Worker token revoked')
      await load()
    } catch (e) {
      toast(e instanceof Error ? e.message : "Couldn't revoke worker token.", 'error')
    } finally {
      setBusy('')
    }
  }

  const active = workers.filter((w) => w.status === 'active').length
  const command = `export CADELORA_API_URL=${window.location.origin}\nexport WORKER_API_TOKEN=${createdToken || '<your worker token>'}\ncadelora-worker`

  return (
    <>
      <PageHeader title="Workers" subtitle="Machines that claim runs from your queues and report their health.">
        <button type="button" className="icon-btn" aria-label="Refresh workers" onClick={() => void load()}><Icon name="refresh" size={15} /></button>
        {isAdmin && <button type="button" className="btn primary" onClick={openConnect}><Icon name="plus" size={14} /> Connect worker</button>}
      </PageHeader>
      {error && <div className="callout error" role="alert">{error}</div>}
      {workers.length > 0 && (
        <div className="stat-grid cols-3">
          <div className="stat"><span className="stat-icon"><Icon name="workers" size={15} /></span><div className="label">Workers</div><div className="value">{workers.length}</div><div className="muted">{active} active</div></div>
          <div className="stat"><span className="stat-icon"><Icon name="activity" size={15} /></span><div className="label">Active runs</div><div className="value">{workers.reduce((n, w) => n + w.activeLeases, 0)}</div><div className="muted">{workers.reduce((n, w) => n + w.running, 0)} running now</div></div>
          <div className="stat"><span className="stat-icon"><Icon name="check" size={15} /></span><div className="label">Attempts</div><div className="value">{workers.reduce((n, w) => n + w.totalAttempts, 0)}</div><div className="muted">{workers.reduce((n, w) => n + w.succeeded, 0)} succeeded</div></div>
        </div>
      )}
      <div className="card">
        {loading && !loaded ? <div className="empty">Loading workers…</div>
          : workers.length === 0 ? (error ? null : (
            <EmptyState
              hero
              icon="workers"
              title="Connect your first worker"
              description="Workers claim runs from your queues, send heartbeats and complete attempts. A workspace token only lets a worker claim this workspace's queues."
              action={isAdmin ? <button type="button" className="btn primary" onClick={openConnect}><Icon name="plus" size={14} /> Connect worker</button> : undefined}
              hints={[
                { title: 'Scoped token', subtitle: 'One workspace only' },
                { title: 'Fenced leases', subtitle: 'Stale workers cannot finish work' },
                { title: 'Revoke anytime', subtitle: 'Access ends immediately' },
              ]}
            />
          ))
          : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Worker</th><th>Status</th><th>Active runs</th><th>Running</th><th>Attempts</th><th>Succeeded</th><th>Failed</th><th>Last seen</th></tr></thead>
                <tbody>
                  {workers.map((w) => (
                    <tr key={w.id}>
                      <td className="mono" title={w.id}>{shortId(w.id, 16)}</td>
                      <td><StatusChip status={w.status === 'active' ? 'running' : 'ready'} /></td>
                      <td className="mono">{w.activeLeases}</td>
                      <td className="mono">{w.running}</td>
                      <td className="mono">{w.totalAttempts}</td>
                      <td className="mono">{w.succeeded}</td>
                      <td className="mono">{w.failed}</td>
                      <td title={w.lastSeenAt ? formatDateTime(w.lastSeenAt) : undefined}>{relativeTime(w.lastSeenAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </div>

      {isAdmin && (
        <div className="card" style={{ marginTop: 14 }}>
          <div className="card pad" style={{ border: 0, borderRadius: 0, paddingBottom: 10 }}>
            <div className="timeline-head">
              <div>
                <h2 style={{ marginBottom: 2 }}>Worker access</h2>
                <p className="muted">Tokens that can claim runs for this workspace. Keep them secret.</p>
              </div>
              <button type="button" className="btn sm" onClick={openConnect}><Icon name="plus" size={13} /> New token</button>
            </div>
          </div>
          {tokens.length === 0 ? <EmptyState icon="key" title="No worker tokens yet" description="Create a token, then run a worker with WORKER_API_TOKEN set to it." /> : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Name</th><th>Token</th><th>Created</th><th>Last used</th><th>Status</th><th aria-label="Actions" /></tr></thead>
                <tbody>
                  {tokens.map((t) => (
                    <tr key={t.id}>
                      <td><span className="cell-strong">{t.name}</span></td>
                      <td className="mono">{t.prefix}…</td>
                      <td>{formatDateTime(t.createdAt)}</td>
                      <td>{t.lastUsedAt ? relativeTime(t.lastUsedAt) : 'Never'}</td>
                      <td><StatusChip status={t.revokedAt ? 'revoked' : 'active'} /></td>
                      <td><div className="cell-actions">{!t.revokedAt && <button type="button" className="btn sm danger" disabled={busy === t.id} onClick={() => void revokeToken(t)}>{busy === t.id ? 'Revoking…' : 'Revoke'}</button>}</div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <Modal
        open={connectOpen}
        onClose={() => setConnectOpen(false)}
        title={createdToken ? 'Worker token created' : 'Connect a worker'}
        description={createdToken ? 'Copy the token and command now. The token is shown only once.' : "Create a token scoped to this workspace, then run a worker with it."}
        width={540}
        footer={createdToken ? <button type="button" className="btn primary" onClick={() => setConnectOpen(false)}>Done</button> : (
          <>
            <button type="button" className="btn" onClick={() => setConnectOpen(false)}>Cancel</button>
            <button type="submit" form="worker-token-form" className="btn primary" disabled={creatingToken || !tokenName.trim()}>{creatingToken ? 'Creating…' : 'Create token'}</button>
          </>
        )}
      >
        {createdToken ? (
          <>
            <div className="callout success">
              <div className="key-reveal" style={{ marginTop: 0 }}>
                <code className="code" style={{ flex: 1 }}>{createdToken}</code>
                <CopyButton value={createdToken} label="Copy worker token" className="btn sm" />
              </div>
            </div>
            <div className="terminal">
              <div className="terminal-head">
                <span className="terminal-title"><Icon name="terminal" size={13} /> Run on the worker machine</span>
                <CopyButton value={command} label="Copy worker command" className="btn sm" />
              </div>
              <div className="terminal-body">{command}</div>
            </div>
            <p className="muted">The worker claims only this workspace's queues. Start it as a long-running process; it appears above after its first claim.</p>
          </>
        ) : (
          <form id="worker-token-form" style={{ display: 'flex', flexDirection: 'column', gap: 12 }} onSubmit={(e) => void createToken(e)}>
            {tokenError && <div className="callout error" role="alert">{tokenError}</div>}
            <label className="field"><span>Token name</span>
              <input className="input" value={tokenName} onChange={(e) => setTokenName(e.target.value)} placeholder="prod-worker-1" required autoFocus />
            </label>
            <ol className="muted small" style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 4 }}>
              <li>Create a token scoped to this workspace.</li>
              <li>Run <code className="code-inline">cadelora-worker</code> with <code className="code-inline">WORKER_API_TOKEN</code> set to it.</li>
              <li>Watch it appear here after its first claim. Revoke anytime.</li>
            </ol>
          </form>
        )}
      </Modal>
    </>
  )
}
