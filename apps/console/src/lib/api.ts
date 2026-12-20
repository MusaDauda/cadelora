export type Job = {
  id: string; orgId: string; queueId: string; task: string; payload?: unknown; status: string
  attemptCount: number; maxAttempts: number; createdAt: string; updatedAt: string
}
export type Attempt = {
  id: string; jobId: string; attemptNo: number; status: string; workerId?: string
  fencingToken: number; controlEpoch: number; leaseExpiresAt?: string
  startedAt?: string; finishedAt?: string; errorClass?: string; errorMessage?: string
}
export type Action = {
  id: string; jobId: string; actionKey: string; kind: string; summary?: string
  status: string; evidence?: unknown; resolvedBy?: string; resolvedAt?: string; createdAt: string
}
export type Event = { id: number; type: string; attemptId?: string; data: unknown; createdAt: string }
export type LogLine = { level: string; line: string; attemptId?: string; createdAt: string }
export type Answer = {
  runId: string; answer: string; model: string
  toolsUsed?: { tool: string; args?: unknown; result?: unknown }[] | null
}
export type AssistantFile = { name: string; mediaType: string; dataBase64: string; size: number }
export type AssistantConversationSummary = { id: string; title: string; updatedAt: string; createdAt: string }
export type AssistantConversation = { id: string; title: string; messages: { role: 'user' | 'assistant'; content: string }[]; updatedAt: string; createdAt: string }

export type GeneralAnswer = {
  answer: string; model: string
  toolsUsed?: { tool: string; args?: unknown; result?: unknown }[] | null
  pendingConfirmation?: { tool: string; arguments: Record<string, unknown> }
  files?: AssistantFile[] | null
  conversationId?: string
  conversationTitle?: string
}

export async function apiFetch<T>(path: string, token: string | null, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers)
  headers.set('Content-Type', 'application/json')
  if (token) headers.set('Authorization', `Bearer ${token}`)
  const resp = await fetch(path, { ...init, headers })
  const text = await resp.text()
  let body: unknown = null
  if (text) {
    try { body = JSON.parse(text) } catch { body = text }
  }
  if (!resp.ok) {
    const message = typeof body === 'object' && body && 'error' in body
      ? extractError((body as { error: unknown }).error)
      : `Request failed (${resp.status})`
    throw new Error(message)
  }
  return body as T
}

function extractError(err: unknown): string {
  if (typeof err === 'string') return err
  if (err && typeof err === 'object' && 'message' in err) return String((err as { message: unknown }).message)
  return 'Request failed'
}

export type QueueSummary = {
  id: string; name: string; paused: boolean; maxAttempts: number
  ready: number; leased: number; running: number; retryWait: number
  succeeded: number; failed: number; deadLettered: number; pendingActions: number
  createdAt: string
}
export type WorkerSummary = {
  id: string; status: string; queueId?: string; queueName?: string
  activeLeases: number; running: number
  totalAttempts: number; succeeded: number; failed: number
  startedAt?: string; lastSeenAt?: string
}

export type Schedule = {
  id: string; queueId: string; name: string; task: string; cron: string; timezone: string
  enabled: boolean; payload?: unknown; nextRunAt?: string; createdAt: string; updatedAt: string
}
export type Batch = {
  id: string; queueId: string; name: string; task: string; status: string
  total: number; ready: number; running: number; succeeded: number
  failed: number; cancelled: number; deadLettered: number; createdAt: string
}

export type UsageSummary = {
  plan: string; state: string; capMode: string; periodMonth: string
  includedSeconds: number; usedSeconds: number; remainingSeconds: number
  spendCapCents: number; billedCents: number; maxConcurrency: number; activeReservations: number
  sandboxSeconds?: number; sandboxCostCents?: number
}
export type UsageEvent = {
  id: number; jobId?: string; attemptId?: string; sandboxId?: string; metricCode?: string
  reason: string; seconds: number; costCents: number; createdAt: string
}
export type Member = { userId: string; email: string; name?: string; role: string; createdAt: string }
export type APIKey = {
  id: string; name: string; prefix: string; createdBy: string
  scopes?: string[]; expiresAt?: string
  lastUsedAt?: string; revokedAt?: string; createdAt: string
}
export type CreatedAPIKey = APIKey & { token: string }

export type Billing = {
  orgId: string; customerId?: string; subscriptionId?: string; plan: string
  status: string; currentPeriodEnd?: string; cancelAtPeriodEnd: boolean; updatedAt: string
}
export type BillingPlan = {
  id: string; name: string; includedSeconds: number; maxConcurrency: number; available: boolean
}

export type Artifact = {
  id: string; jobId?: string; name: string; mediaType: string; byteCount: number
  declaredSha256: string; verifiedSha256?: string; provider: string; state: string
  createdBy: string; createdAt: string; readyAt?: string
}

export type NotificationEndpoint = {
  id: string; kind: 'webhook' | 'email'; name: string; target: string; events: string[]
  enabled: boolean; createdBy: string; createdAt: string
}
export type NotificationDelivery = {
  id: string; endpointId: string; endpointName: string; endpointKind: string; target: string
  eventType: string; status: string; attempts: number; nextAttemptAt: string
  lastError?: string; createdAt: string; deliveredAt?: string
}

export type AuditEntry = {
  id: number; actorType: string; actorId: string; action: string
  targetType?: string; targetId?: string; metadata?: unknown; createdAt: string
}

export type ShareLink = {
  id: string; jobId: string; prefix: string; expiresAt: string
  revokedAt?: string; createdBy: string; createdAt: string; lastAccessedAt?: string
}
export type SharedRun = {
  id: string; task: string; status: string; attemptCount: number; maxAttempts: number
  createdAt: string; updatedAt: string; expiresAt: string
  attempts: { attemptNo: number; status: string; startedAt?: string; finishedAt?: string }[]
  actions: { kind: string; summary?: string; status: string; resolvedAt?: string }[]
}

export type Sandbox = {
  id: string; name: string; status: string; baseImage: string; vcpuCount: number; memSizeMiB: number
  region: string; createdBy: string; createdAt: string; updatedAt: string; lastActiveAt?: string
  estimatedHourlyUsd: number; stoppedAt?: string; deletedAt?: string; deletedBy?: string; provider?: string; providerRef?: string; orgId?: string
  meteredVcpuSeconds?: number; meteredCostCents?: number; durationSeconds?: number; costUsd?: number
}
export type SandboxUsage = { vcpuHours: number; memoryGiBHours: number; costUsd: number; asOf?: string }

export type SandboxExecResult = { stdout: string; stderr: string; exitCode: number; status: string; durationMs: number }

export type OAuthGrant = { clientId: string; clientName: string; scopes: string[]; createdAt: string }

export type TaskDefinition = {
  id?: string; name: string; kind: string; description: string; payloadHint?: string
  config?: { url: string; method: string; headers?: Record<string, string>; timeoutSeconds?: number }
  enabled: boolean; builtin: boolean; createdBy?: string; createdAt?: string
}
export type SandboxPort = { port: number; hostname: string }
export type SandboxFile = { path: string; size: number }

export type WorkerToken = {
  id: string; name: string; prefix: string; queueId?: string; queueName?: string; createdBy: string
  createdAt: string; lastUsedAt?: string; revokedAt?: string
}
