import { useEffect, useState, type FormEvent } from 'react'
import { useAuth } from '@clerk/react'
import { apiFetch, type Artifact } from '../../lib/api'
import { PageHeader, StatusChip } from '../../components/Shell'
import { EmptyState, Icon, formatDateTime, relativeTime, useConfirm, useToast } from '../../components/ui'
import { useRole } from '../../lib/role'

async function sha256Hex(buf: ArrayBuffer): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', buf)
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('')
}

function formatBytes(n: number) {
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`
  return `${(n / (1024 * 1024)).toFixed(1)} MB`
}

export function ArtifactsPage() {
  const { getToken } = useAuth()
  const { canOperate } = useRole()
  const confirm = useConfirm()
  const toast = useToast()
  const [artifacts, setArtifacts] = useState<Artifact[]>([])
  const [loading, setLoading] = useState(true)
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')
  const [uploading, setUploading] = useState(false)
  const [name, setName] = useState('')
  const [file, setFile] = useState<File | null>(null)

  async function load() {
    setLoading(true)
    setError('')
    try {
      const token = await getToken()
      const data = await apiFetch<{ artifacts: Artifact[] }>('/api/v1/artifacts', token)
      setArtifacts(data.artifacts ?? [])
      setLoaded(true)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load artifacts.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void load() }, [])

  async function upload(event: FormEvent) {
    event.preventDefault()
    if (!file) return
    setError('')
    if (file.size > 10 * 1024 * 1024) {
      setError('Artifacts are limited to 10 MiB.')
      return
    }
    setUploading(true)
    try {
      const token = await getToken()
      const bytes = await file.arrayBuffer()
      const sha = await sha256Hex(bytes)
      const created = await apiFetch<{ artifact: Artifact }>('/api/v1/artifacts', token, {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim() || file.name,
          mediaType: file.type || 'application/octet-stream',
          byteCount: file.size,
          sha256: sha,
        }),
      })
      const resp = await fetch(`/api/v1/artifacts/${created.artifact.id}/content`, {
        method: 'PUT',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: bytes,
      })
      if (!resp.ok) {
        const body = await resp.json().catch(() => null)
        throw new Error(body?.error?.message || body?.error || 'Upload failed.')
      }
      setName('')
      setFile(null)
      toast('File uploaded')
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed.')
    } finally {
      setUploading(false)
    }
  }

  async function download(a: Artifact) {
    setBusy(a.id)
    setError('')
    try {
      const token = await getToken()
      const resp = await fetch(`/api/v1/artifacts/${a.id}/content`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      })
      if (!resp.ok) throw new Error('Download failed.')
      const blob = await resp.blob()
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = a.name
      link.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Download failed.')
    } finally {
      setBusy('')
    }
  }

  async function remove(a: Artifact) {
    const ok = await confirm({
      title: `Delete ${a.name}?`,
      description: 'The file is removed from storage and can no longer be downloaded.',
      confirmLabel: 'Delete file',
      tone: 'danger',
    })
    if (!ok) return
    setBusy(a.id)
    setError('')
    try {
      const token = await getToken()
      await apiFetch(`/api/v1/artifacts/${a.id}`, token, { method: 'DELETE' })
      toast('File deleted')
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not delete file.')
    } finally {
      setBusy('')
    }
  }

  const ready = artifacts.filter((a) => a.state === 'ready').length
  const totalBytes = artifacts.reduce((n, a) => n + a.byteCount, 0)

  return (
    <>
      <PageHeader title="Files" subtitle="Uploaded files attached to runs, checked for integrity on upload.">
        <button type="button" className="icon-btn" aria-label="Refresh files" onClick={() => void load()}><Icon name="refresh" size={15} /></button>
      </PageHeader>
      {error && <div className="callout error" role="alert">{error}</div>}
      <div className="stat-grid">
        <div className="stat"><div className="label">Ready</div><div className="value">{ready}</div><div className="muted">ready to download</div></div>
        <div className="stat"><div className="label">Stored</div><div className="value">{formatBytes(totalBytes)}</div><div className="muted">across {artifacts.length} files</div></div>
        <div className="stat"><div className="label">Max size</div><div className="value">10 MiB</div><div className="muted">per file</div></div>
        <div className="stat"><div className="label">Integrity</div><div className="value">SHA-256</div><div className="muted">checked on upload</div></div>
      </div>
      {canOperate && <form className="card pad form-card" onSubmit={(e) => void upload(e)}>
        <h2>Upload a file</h2>
        <div className="form-grid">
          <label className="field"><span>Name (optional)</span><input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="invoice.pdf" /></label>
          <label className="field"><span>File (max 10 MiB)</span><input className="input" type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} required /></label>
          <div className="form-actions"><button className="btn primary" disabled={uploading || !file}>{uploading ? 'Uploading…' : 'Upload'}</button></div>
        </div>
      </form>}
      <div className="card">
        {loading && !loaded ? <div className="empty">Loading files…</div>
          : artifacts.length === 0 ? (error ? null : <EmptyState icon="artifacts" title="No files yet" description="Upload a file up to 10 MiB to attach it to this workspace." />)
          : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Name</th><th>Type</th><th>Size</th><th>State</th><th>Created</th><th aria-label="Actions" /></tr></thead>
                <tbody>
                  {artifacts.map((a) => (
                    <tr key={a.id}>
                      <td><span className="cell-strong">{a.name}</span></td>
                      <td className="muted">{a.mediaType}</td>
                      <td className="mono">{formatBytes(a.byteCount)}</td>
                      <td><StatusChip status={a.state} /></td>
                      <td title={formatDateTime(a.createdAt)}>{relativeTime(a.createdAt)}</td>
                      <td>
                        <div className="cell-actions">
                          <button type="button" className="btn sm" disabled={busy === a.id || a.state !== 'ready'} onClick={() => void download(a)}>Download</button>
                          {canOperate && <button type="button" className="btn sm danger" disabled={busy === a.id} onClick={() => void remove(a)}>Delete</button>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </div>
    </>
  )
}
