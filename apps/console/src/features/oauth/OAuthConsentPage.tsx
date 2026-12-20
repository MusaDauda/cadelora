import { useEffect, useState } from 'react'
import { OrganizationSwitcher, useAuth, useOrganization, useUser } from '@clerk/react'
import { apiFetch } from '../../lib/api'
import { BrandIcon, brandForAppName } from '../../components/BrandIcon'

const scopeCopy: Record<string, string> = {
  'mcp:read': 'View runs, queues, workers, actions, schedules, batches, files and usage',
  'mcp:write': 'Start runs, create batches and schedules, pause schedules and cancel batches',
  'mcp:operator': 'Pause queues, replay runs, resolve actions and manage share links',
  'mcp:admin': 'View the audit log and notification settings',
}

type Preview = {
  client: { id: string; name: string }
  workspace: { id: string; name: string }
  role: string
  scopesRequested: string[]
  scopesGranted: string[]
  resource: string
  signedInAs?: string
}

export function OAuthConsentPage() {
  const { getToken } = useAuth()
  const { organization } = useOrganization()
  const { user } = useUser()
  const query = window.location.search
  const [preview, setPreview] = useState<Preview | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')

  useEffect(() => {
    if (!organization) return
    let active = true
    void (async () => {
      try {
        const token = await getToken()
        const data = await apiFetch<Preview>(`/api/v1/oauth/authorize${query}`, token)
        if (active) setPreview(data)
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : 'Could not load this request.')
      }
    })()
    return () => { active = false }
  }, [organization, query, getToken])

  async function decide(decision: 'approve' | 'deny') {
    setBusy(decision)
    setError('')
    const params = new URLSearchParams(query)
    try {
      const token = await getToken()
      const data = await apiFetch<{ redirectTo: string }>('/api/v1/oauth/authorize', token, {
        method: 'POST',
        body: JSON.stringify({
          client_id: params.get('client_id') ?? '',
          redirect_uri: params.get('redirect_uri') ?? '',
          response_type: params.get('response_type') ?? 'code',
          code_challenge: params.get('code_challenge') ?? '',
          code_challenge_method: params.get('code_challenge_method') ?? '',
          scope: params.get('scope') ?? '',
          resource: params.get('resource') ?? '',
          state: params.get('state') ?? '',
          decision,
        }),
      })
      window.location.href = data.redirectTo
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not complete this request.')
      setBusy('')
    }
  }

  return (
    <div className="share-page oauth-page">
      <header className="share-header"><img className="brand-mark" src="/favicon.svg" alt="" /><span className="brand-word">Cadelora</span></header>
      <main className="share-card card pad">
        {!organization ? (
          <div className="oauth-pick">
            <div><div className="eyebrow">App connection</div><h1>Choose a workspace</h1></div>
            <p className="muted">Pick the workspace this app should access, then continue.</p>
            <OrganizationSwitcher />
          </div>
        ) : error ? (
          <div className="callout error" role="alert">{error}</div>
        ) : !preview ? (
          <div className="empty">Loading request…</div>
        ) : (
          <>
            <div><div className="eyebrow">App connection</div><h1 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>{brandForAppName(preview.client.name) && <BrandIcon name={brandForAppName(preview.client.name)!} size={24} />} Connect {preview.client.name}</h1></div>
            <p className="muted">{preview.client.name} wants to access <b>{preview.workspace.name}</b> as {user?.primaryEmailAddress?.emailAddress ?? preview.signedInAs ?? 'your account'}.</p>
            <section>
              <h2>This app will be able to</h2>
              <ul className="oauth-scopes">
                {preview.scopesGranted.map((scope) => <li key={scope}>{scopeCopy[scope] ?? scope}</li>)}
              </ul>
            </section>
            {preview.scopesRequested.length > preview.scopesGranted.length && (
              <p className="muted small">Some requested permissions are not available for your role and will not be granted.</p>
            )}
            <div className="oauth-actions">
              <button className="btn primary" disabled={Boolean(busy)} onClick={() => void decide('approve')}>{busy === 'approve' ? 'Connecting…' : 'Allow access'}</button>
              <button className="btn" disabled={Boolean(busy)} onClick={() => void decide('deny')}>{busy === 'deny' ? 'Cancelling…' : 'Cancel'}</button>
            </div>
            <p className="muted small">Only allow apps you trust. Access continues until the app disconnects.</p>
          </>
        )}
      </main>
    </div>
  )
}
