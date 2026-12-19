import { useEffect, useState, type FormEvent } from 'react'
import { useAuth } from '@clerk/react'
import { apiFetch, type APIKey, type CreatedAPIKey, type Member, type OAuthGrant, type UsageSummary } from '../../lib/api'
import { PageHeader } from '../../components/Shell'
import { useRole } from '../../lib/role'

export function SettingsPage() {
  const { getToken } = useAuth()
  const { isAdmin } = useRole()
  const [members, setMembers] = useState<Member[]>([])
  const [keys, setKeys] = useState<APIKey[]>([])
  const [summary, setSummary] = useState<UsageSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')
  const [creating, setCreating] = useState(false)
  const [name, setName] = useState('')
  const [keyAccess, setKeyAccess] = useState('readwrite')
  const [keyExpiry, setKeyExpiry] = useState(0)
  const [newKey, setNewKey] = useState<CreatedAPIKey | null>(null)
  const [grants, setGrants] = useState<OAuthGrant[]>([])
  const [copied, setCopied] = useState(false)

  async function load() {
    setLoading(true)
    setError('')
    try {
      const token = await getToken()
      const [memberData, usageData, grantData] = await Promise.all([
        apiFetch<{ members: Member[] }>('/api/v1/members', token),
        apiFetch<{ summary: UsageSummary }>('/api/v1/usage', token),
        apiFetch<{ grants: OAuthGrant[] }>('/api/v1/oauth/grants', token),
      ])
      setMembers(memberData.members ?? [])
      setSummary(usageData.summary)
      setGrants(grantData.grants ?? [])
      if (isAdmin) {
        const keyData = await apiFetch<{ apiKeys: APIKey[] }>('/api/v1/api-keys', token)
        setKeys(keyData.apiKeys ?? [])
      } else {
        setKeys([])
      }
      setLoaded(true)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load settings.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void load() }, [isAdmin])

  async function create(event: FormEvent) {
    event.preventDefault()
    setError('')
    setCreating(true)
    try {
      const token = await getToken()
      const scopes = keyAccess === 'read' ? ['mcp:read'] : ['mcp:read', 'mcp:write']
      const data = await apiFetch<{ apiKey: CreatedAPIKey }>('/api/v1/api-keys', token, {
        method: 'POST', body: JSON.stringify({ name, scopes, expiresInDays: keyExpiry }),
      })
      setNewKey(data.apiKey)
      setCopied(false)
      setName('')
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not create API key.')
    } finally {
      setCreating(false)
    }
  }

  async function revoke(key: APIKey) {
    setBusy(key.id)
    setError('')
    try {
      const token = await getToken()
      await apiFetch(`/api/v1/api-keys/${key.id}`, token, { method: 'DELETE' })
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not revoke API key.')
    } finally {
      setBusy('')
    }
  }

  async function exportWorkspace() {
    setError('')
    try {
      const token = await getToken()
      const response = await fetch('/api/v1/orgs/me/export', { headers: { Authorization: `Bearer ${token}` } })
      if (!response.ok) throw new Error('Could not export workspace data.')
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'cadelora-workspace-export.json'
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not export workspace data.')
    }
  }

  async function eraseWorkspace() {
    const typed = window.prompt('This permanently deletes the workspace and all its runs, queues, schedules, files and settings. Type ERASE WORKSPACE to continue.')
    if (typed !== 'ERASE WORKSPACE') return
    setError('')
    try {
      const token = await getToken()
      await apiFetch('/api/v1/orgs/me/erasure', token, { method: 'POST', body: JSON.stringify({ confirm: typed }) })
      window.location.href = '/'
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not erase workspace.')
    }
  }

  async function disconnectApp(grant: OAuthGrant) {
    if (!window.confirm(`Disconnect ${grant.clientName}? It will need to be authorized again.`)) return
    setBusy(grant.clientId)
    setError('')
    try {
      const token = await getToken()
      await apiFetch(`/api/v1/oauth/grants/${encodeURIComponent(grant.clientId)}`, token, { method: 'DELETE' })
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not disconnect app.')
    } finally {
      setBusy('')
    }
  }

  async function copyToken() {
    if (!newKey) return
    try {
      await navigator.clipboard.writeText(newKey.token)
      setCopied(true)
    } catch {
      setError('Copy failed. Select the key text and copy it manually.')
    }
  }

  return (
    <>
      <PageHeader title="Settings" subtitle={summary ? `${summary.plan} plan · ${summary.state.replaceAll('_', ' ')}` : 'Workspace settings'}>
        <button className="btn" onClick={() => void load()}>Refresh</button>
      </PageHeader>
      {error && <div className="callout error" role="alert">{error}</div>}
      {newKey && (
        <div className="callout success">
          <b>Copy your new API key now.</b> It is shown only once.
          <div className="key-reveal">
            <code className="code">{newKey.token}</code>
            <button className="btn" onClick={() => void copyToken()}>{copied ? 'Copied' : 'Copy'}</button>
          </div>
        </div>
      )}
      {loading && !loaded ? <div className="empty">Loading settings…</div> : !loaded ? null : (
        <>
          <section className="card pad">
            <h2>Connected apps</h2>
            <p className="muted">Apps that can use the MCP endpoint on your behalf.</p>
            {grants.length === 0 ? <div className="empty">No connected apps.</div> : grants.map((g) => (
              <div className="share-row" key={g.clientId}>
                <div><b>{g.clientName}</b><div className="muted small">{g.scopes.join(', ')} · connected {new Date(g.createdAt).toLocaleDateString()}</div></div>
                <button className="btn" disabled={busy === g.clientId} onClick={() => void disconnectApp(g)}>{busy === g.clientId ? 'Disconnecting…' : 'Disconnect'}</button>
              </div>
            ))}
          </section>
          {isAdmin && (
            <section className="card pad">
              <h2>Data and compliance</h2>
              <p className="muted">Download a JSON copy of workspace data, or permanently erase this workspace.</p>
              <div className="form-actions">
                <button className="btn" onClick={() => void exportWorkspace()}>Export workspace data</button>
                <button className="btn" onClick={() => void eraseWorkspace()}>Erase workspace</button>
              </div>
            </section>
          )}
          {isAdmin ? <section className="card pad form-card">
            <h2>API keys</h2>
            <form className="form-grid" onSubmit={(e) => void create(e)}>
              <label className="field"><span>Name</span><input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="CI pipeline" required /></label>
              <label className="field"><span>Access</span>
                <select className="input" value={keyAccess} onChange={(e) => setKeyAccess(e.target.value)}>
                  <option value="readwrite">Read and write</option>
                  <option value="read">Read only</option>
                </select>
              </label>
              <label className="field"><span>Expires</span>
                <select className="input" value={keyExpiry} onChange={(e) => setKeyExpiry(Number(e.target.value))}>
                  <option value={0}>Never</option>
                  <option value={30}>30 days</option>
                  <option value={90}>90 days</option>
                  <option value={365}>1 year</option>
                </select>
              </label>
              <div className="form-actions"><button className="btn primary" disabled={creating}>{creating ? 'Creating…' : 'Create API key'}</button></div>
            </form>
            <p className="muted">MCP endpoint: <code className="code">{window.location.origin}/mcp</code>. Send an API key as <code>Authorization: Bearer …</code>, or connect Claude or ChatGPT through OAuth.</p>
            <table>
              <thead><tr><th>Name</th><th>Key</th><th>Access</th><th>Expires</th><th>Created</th><th>Last used</th><th>Status</th><th></th></tr></thead>
              <tbody>
                {keys.length === 0 ? <tr><td colSpan={8}><div className="empty">No API keys yet.</div></td></tr> : keys.map((k) => (
                  <tr key={k.id}>
                    <td>{k.name}</td>
                    <td className="mono">{k.prefix}…</td>
                    <td>{(k.scopes ?? []).includes('mcp:write') ? 'Read and write' : 'Read only'}</td>
                    <td>{k.expiresAt ? new Date(k.expiresAt).toLocaleDateString() : 'Never'}</td>
                    <td>{new Date(k.createdAt).toLocaleDateString()}</td>
                    <td>{k.lastUsedAt ? new Date(k.lastUsedAt).toLocaleString() : 'Never'}</td>
                    <td>{k.revokedAt ? <span className="chip failed">revoked</span> : <span className="chip succeeded">active</span>}</td>
                    <td>{!k.revokedAt && <button className="btn" disabled={busy === k.id} aria-busy={busy === k.id} onClick={() => void revoke(k)}>{busy === k.id ? 'Revoking…' : 'Revoke'}</button>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section> : <section className="card pad"><h2>API keys</h2><p className="muted">Only workspace owners and admins can manage API keys.</p></section>}
          <section className="card">
            <table>
              <thead><tr><th>Member</th><th>Email</th><th>Role</th><th>Joined</th></tr></thead>
              <tbody>
                {members.length === 0 ? <tr><td colSpan={4}><div className="empty">No members synced yet.</div></td></tr> : members.map((m) => (
                  <tr key={m.userId}>
                    <td>{m.name || m.userId}</td>
                    <td>{m.email}</td>
                    <td><span className="chip ready">{m.role}</span></td>
                    <td>{new Date(m.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </>
      )}
    </>
  )
}
