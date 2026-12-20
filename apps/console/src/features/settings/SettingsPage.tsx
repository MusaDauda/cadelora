import { useEffect, useState, type FormEvent } from 'react'
import { useAuth, useOrganization } from '@clerk/react'
import { apiFetch, type APIKey, type CreatedAPIKey, type Member, type OAuthGrant, type UsageSummary } from '../../lib/api'
import { PageHeader, StatusChip } from '../../components/Shell'
import { CopyButton, EmptyState, ErrorCallout, Icon, Modal, TableSkeleton, formatDateTime, handleTabKeys, relativeTime, useConfirm, useToast } from '../../components/ui'
import { BrandIcon, brandForAppName } from '../../components/BrandIcon'
import { useRole } from '../../lib/role'
import { useLiveRefresh } from '../../lib/live'

type SettingsTab = 'keys' | 'apps' | 'members' | 'data'

const scopeLabels: Record<string, string> = {
  'mcp:read': 'Read workspace data',
  'mcp:write': 'Start and change work',
  'mcp:operator': 'Operate runs and share links',
  'mcp:admin': 'Administer the workspace',
}

export function SettingsPage() {
  const { getToken } = useAuth()
  const { organization } = useOrganization()
  const { isAdmin } = useRole()
  const confirm = useConfirm()
  const toast = useToast()
  const [tab, setTab] = useState<SettingsTab>('keys')
  const [members, setMembers] = useState<Member[]>([])
  const [keys, setKeys] = useState<APIKey[]>([])
  const [summary, setSummary] = useState<UsageSummary | null>(null)
  const [grants, setGrants] = useState<OAuthGrant[]>([])
  const [loading, setLoading] = useState(true)
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')
  const [keyOpen, setKeyOpen] = useState(false)
  const [keyName, setKeyName] = useState('')
  const [keyAccess, setKeyAccess] = useState('readwrite')
  const [keyExpiry, setKeyExpiry] = useState(0)
  const [creating, setCreating] = useState(false)
  const [keyError, setKeyError] = useState('')
  const [createdKey, setCreatedKey] = useState<CreatedAPIKey | null>(null)
  const [copyingSetup, setCopyingSetup] = useState(false)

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

  useLiveRefresh(load, 5000)

  useEffect(() => { void load() }, [isAdmin])

  async function createKey(e: FormEvent) {
    e.preventDefault()
    setKeyError('')
    setCreating(true)
    try {
      const token = await getToken()
      const scopes = keyAccess === 'read' ? ['mcp:read'] : ['mcp:read', 'mcp:write']
      const data = await apiFetch<{ apiKey: CreatedAPIKey }>('/api/v1/api-keys', token, {
        method: 'POST', body: JSON.stringify({ name: keyName.trim(), scopes, expiresInDays: keyExpiry }),
      })
      setKeyOpen(false)
      setKeyName('')
      setCreatedKey(data.apiKey)
      await load()
    } catch (e) {
      setKeyError(e instanceof Error ? e.message : 'Could not create API key.')
    } finally {
      setCreating(false)
    }
  }

  async function revokeKey(key: APIKey) {
    const ok = await confirm({
      title: `Revoke ${key.name}?`,
      description: "Requests using this key will fail immediately. This can't be undone.",
      confirmLabel: 'Revoke key',
      tone: 'danger',
    })
    if (!ok) return
    setBusy(key.id)
    try {
      const token = await getToken()
      await apiFetch(`/api/v1/api-keys/${key.id}`, token, { method: 'DELETE' })
      toast('API key revoked')
      await load()
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Could not revoke API key.', 'error')
    } finally {
      setBusy('')
    }
  }

  async function copySetup() {
    setCopyingSetup(true)
    try {
      const resp = await fetch('/llms.txt')
      if (!resp.ok) throw new Error('Could not load setup instructions.')
      const text = await resp.text()
      await navigator.clipboard.writeText(text)
      toast('Setup instructions copied. Paste them into ChatGPT or Claude.')
    } catch (e) {
      toast(e instanceof Error ? e.message : "Couldn't copy setup instructions.", 'error')
    } finally {
      setCopyingSetup(false)
    }
  }

  async function disconnectApp(grant: OAuthGrant) {
    const ok = await confirm({
      title: `Disconnect ${grant.clientName}?`,
      description: 'The app will need to be approved again before it can use Cadelora.',
      confirmLabel: 'Disconnect',
      tone: 'danger',
    })
    if (!ok) return
    setBusy(grant.clientId)
    try {
      const token = await getToken()
      await apiFetch(`/api/v1/oauth/grants/${encodeURIComponent(grant.clientId)}`, token, { method: 'DELETE' })
      toast('App disconnected')
      await load()
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Could not disconnect app.', 'error')
    } finally {
      setBusy('')
    }
  }

  async function exportWorkspace() {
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
      toast('Workspace export downloaded')
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Could not export workspace data.', 'error')
    }
  }

  async function eraseWorkspace() {
    const ok = await confirm({
      title: `Erase ${organization?.name || 'this workspace'}?`,
      description: 'This removes all runs, schedules, files, keys and settings. This can\'t be undone.',
      confirmLabel: 'Erase workspace',
      tone: 'danger',
      requireText: 'ERASE WORKSPACE',
    })
    if (!ok) return
    setBusy('erase')
    try {
      const token = await getToken()
      await apiFetch('/api/v1/orgs/me/erasure', token, { method: 'POST', body: JSON.stringify({ confirm: 'ERASE WORKSPACE' }) })
      window.location.href = '/'
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Could not erase workspace.', 'error')
    } finally {
      setBusy('')
    }
  }

  return (
    <>
      <PageHeader title="Settings" subtitle={summary ? `${summary.plan} plan · ${summary.state.replaceAll('_', ' ')}` : 'Workspace settings'}>
        <button type="button" className="icon-btn" aria-label="Refresh settings" onClick={() => void load()}><Icon name="refresh" size={15} /></button>
      </PageHeader>
      {error && <ErrorCallout message={error} onRetry={() => void load()} />}
      <div className="pill-tabs" role="tablist" aria-label="Settings sections" onKeyDown={handleTabKeys}>
        <button type="button" role="tab" id="tab-keys" aria-controls="panel-keys" aria-selected={tab === 'keys'} className={`pill-tab ${tab === 'keys' ? 'active' : ''}`} onClick={() => setTab('keys')}><Icon name="key" size={13} /> API keys</button>
        <button type="button" role="tab" id="tab-apps" aria-controls="panel-apps" aria-selected={tab === 'apps'} className={`pill-tab ${tab === 'apps' ? 'active' : ''}`} onClick={() => setTab('apps')}><Icon name="connection" size={13} /> Connected apps</button>
        <button type="button" role="tab" id="tab-members" aria-controls="panel-members" aria-selected={tab === 'members'} className={`pill-tab ${tab === 'members' ? 'active' : ''}`} onClick={() => setTab('members')}><Icon name="workers" size={13} /> Members</button>
        <button type="button" role="tab" id="tab-data" aria-controls="panel-data" aria-selected={tab === 'data'} className={`pill-tab ${tab === 'data' ? 'active' : ''}`} onClick={() => setTab('data')}><Icon name="lock" size={13} /> Data & compliance</button>
      </div>
      {loading && !loaded ? <div className="card"><TableSkeleton rows={6} cols={4} /></div> : !loaded ? null : (
        <>
          {tab === 'keys' && (
            <section className="card" role="tabpanel" id="panel-keys" aria-labelledby="tab-keys">
              <div className="card pad" style={{ border: 0, borderRadius: 0, paddingBottom: 12 }}>
                <div className="timeline-head">
                  <div>
                    <h2 style={{ marginBottom: 4 }}>API keys</h2>
                    <p className="muted">Send a key as <code className="code-inline">Authorization: Bearer …</code> to the API endpoint or the AI endpoint <code className="code-inline">{window.location.origin}/mcp</code>.</p>
                  </div>
                  {isAdmin && <button type="button" className="btn primary" onClick={() => { setKeyError(''); setKeyOpen(true) }}><Icon name="plus" size={14} /> New API key</button>}
                </div>
              </div>
              {!isAdmin ? <EmptyState icon="lock" title="Only owners and admins can manage API keys" /> : keys.length === 0 ? (
                <EmptyState icon="key" title="No API keys yet" description="Create a key for CI, scripts or AI clients." />
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>Name</th><th>Key</th><th>Access</th><th>Expires</th><th>Last used</th><th>Status</th><th aria-label="Actions" /></tr></thead>
                    <tbody>
                      {keys.map((k) => {
                        const expired = k.expiresAt ? new Date(k.expiresAt).getTime() < Date.now() : false
                        const status = k.revokedAt ? 'revoked' : expired ? 'expired' : 'active'
                        return (
                          <tr key={k.id}>
                            <td data-label="Name"><span className="cell-strong">{k.name}</span></td>
                            <td data-label="Key"><span className="mono">{k.prefix}…</span></td>
                            <td data-label="Access">{(k.scopes ?? []).includes('mcp:write') ? 'Read and write' : 'Read only'}</td>
                            <td data-label="Expires">{k.expiresAt ? formatDateTime(k.expiresAt) : 'Never'}</td>
                            <td data-label="Last used">{k.lastUsedAt ? relativeTime(k.lastUsedAt) : 'Never'}</td>
                            <td data-label="Status"><StatusChip status={status} /></td>
                            <td><div className="cell-actions">{!k.revokedAt && <button type="button" className="btn sm danger" disabled={busy === k.id} onClick={() => void revokeKey(k)}>{busy === k.id ? 'Revoking…' : 'Revoke'}</button>}</div></td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {tab === 'apps' && (
            <div role="tabpanel" id="panel-apps" aria-labelledby="tab-apps">
              <section className="card pad">
                <div className="timeline-head" style={{ alignItems: 'flex-start', marginBottom: 8 }}>
                  <div>
                    <h2 style={{ marginBottom: 4 }}>Connect an AI app</h2>
                    <p className="muted">Use Cadelora from ChatGPT, Claude, or any MCP client. Copy the setup instructions and paste them into your AI app.</p>
                  </div>
                  <button type="button" className="btn primary" disabled={copyingSetup} onClick={() => void copySetup()}>
                    <Icon name={copyingSetup ? 'refresh' : 'copy'} size={13} className={copyingSetup ? 'spin' : undefined} />
                    {copyingSetup ? 'Copying…' : 'Copy setup instructions'}
                  </button>
                </div>
                <div className="key-reveal" style={{ marginTop: 0 }}>
                  <code className="code" style={{ flex: 1 }}>{window.location.origin}/mcp</code>
                  <CopyButton value={`${window.location.origin}/mcp`} label="Copy MCP URL" className="btn sm" />
                  <a className="btn sm" href="/llms.txt" target="_blank" rel="noreferrer"><Icon name="external" size={12} /> Open llms.txt</a>
                </div>
                <p className="muted small" style={{ marginTop: 8 }}>ChatGPT and Claude use OAuth when you add this URL as a custom connector. API keys work too with an Authorization header.</p>
              </section>
              <section className="card" style={{ marginTop: 12 }}>
              <div className="card pad" style={{ border: 0, borderRadius: 0, paddingBottom: 12 }}>
                <h2 style={{ marginBottom: 4 }}>Connected apps</h2>
                <p className="muted">Apps you've allowed to use Cadelora on your behalf.</p>
              </div>
              {grants.length === 0 ? <EmptyState icon="connection" title="No connected apps" description="Connect Claude, ChatGPT or another AI client. Authorized apps show up here and can be disconnected at any time." /> : (
                <div className="sandbox-list">
                  {grants.map((g) => (
                    <div className="sandbox-row" key={g.clientId}>
                      <div className="sandbox-card-icon">{brandForAppName(g.clientName) ? <BrandIcon name={brandForAppName(g.clientName)!} size={17} /> : <Icon name="connection" size={15} />}</div>
                      <div className="sandbox-main">
                        <div className="sandbox-head"><span className="sandbox-name">{g.clientName}</span><span className="muted small">connected {relativeTime(g.createdAt)}</span></div>
                        <div className="chip-row">{g.scopes.map((scope) => <span className="sandbox-pill" key={scope}>{scopeLabels[scope] ?? scope}</span>)}</div>
                      </div>
                      <button type="button" className="btn sm danger" disabled={busy === g.clientId} onClick={() => void disconnectApp(g)}>{busy === g.clientId ? 'Disconnecting…' : 'Disconnect'}</button>
                    </div>
                  ))}
                </div>
              )}
              </section>
            </div>
          )}

          {tab === 'members' && (
            <section className="card" role="tabpanel" id="panel-members" aria-labelledby="tab-members">
              <div className="card pad" style={{ border: 0, borderRadius: 0, paddingBottom: 12 }}>
                <h2 style={{ marginBottom: 4 }}>Members</h2>
                <p className="muted">Invite people and change roles from the workspace menu. Changes apply on their next request.</p>
              </div>
              {members.length === 0 ? <EmptyState icon="workers" title="No members synced yet" description="Members appear after they sign in to this workspace." /> : (
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>Member</th><th>Email</th><th>Role</th><th>Joined</th></tr></thead>
                    <tbody>
                      {members.map((m) => (
                        <tr key={m.userId}>
                          <td data-label="Member"><span className="cell-strong">{m.name || m.userId}</span></td>
                          <td data-label="Email">{m.email}</td>
                          <td data-label="Role"><span className="chip neutral">{m.role}</span></td>
                          <td data-label="Joined">{formatDateTime(m.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {tab === 'data' && (
            <div role="tabpanel" id="panel-data" aria-labelledby="tab-data">
              {isAdmin && (
                <section className="card pad">
                  <h2>Data & compliance</h2>
                  <p className="muted" style={{ marginBottom: 12 }}>Download a JSON copy of workspace data for backup or audit.</p>
                  <button type="button" className="btn" onClick={() => void exportWorkspace()}><Icon name="download" size={14} /> Export workspace data</button>
                </section>
              )}
              {isAdmin && (
                <section className="card pad" style={{ borderColor: 'var(--status-failed-border)' }}>
                  <h2 style={{ color: 'var(--status-failed)' }}>Danger zone</h2>
                  <p className="muted" style={{ marginBottom: 12 }}>Permanently erase the workspace and all of its runs, queues, schedules, files and settings. This cannot be undone.</p>
                  <button type="button" className="btn danger" disabled={busy === 'erase'} onClick={() => void eraseWorkspace()}><Icon name="trash" size={14} /> {busy === 'erase' ? 'Erasing…' : 'Erase workspace'}</button>
                </section>
              )}
              {!isAdmin && <div className="card"><EmptyState icon="lock" title="Only owners and admins can manage workspace data" /></div>}
            </div>
          )}
        </>
      )}

      <Modal
        open={keyOpen}
        onClose={() => setKeyOpen(false)}
        title="New API key"
        description="Choose what this key can do and when it expires."
        width={460}
        footer={(
          <>
            <button type="button" className="btn" onClick={() => setKeyOpen(false)}>Cancel</button>
            <button type="submit" form="create-key-form" className="btn primary" disabled={creating || !keyName.trim()}>{creating ? 'Creating…' : 'Create key'}</button>
          </>
        )}
      >
        <form id="create-key-form" style={{ display: 'flex', flexDirection: 'column', gap: 12 }} onSubmit={(e) => void createKey(e)}>
          {keyError && <div className="callout error" role="alert">{keyError}</div>}
          <label className="field"><span>Name</span>
            <input className="input" value={keyName} onChange={(e) => setKeyName(e.target.value)} placeholder="CI pipeline" required autoFocus />
          </label>
          <div className="form-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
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
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(createdKey)}
        onClose={() => setCreatedKey(null)}
        title="API key created"
        description="Copy this key now. It is shown only once."
        width={520}
        footer={<button type="button" className="btn primary" onClick={() => setCreatedKey(null)}>Done</button>}
      >
        {createdKey && (
          <div className="callout success">
            <div className="key-reveal" style={{ marginTop: 0 }}>
              <code className="code" style={{ flex: 1 }}>{createdKey.token}</code>
              <CopyButton value={createdKey.token} label="Copy API key" className="btn sm" />
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}
