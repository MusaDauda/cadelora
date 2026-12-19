export type BrandName =
  | 'python' | 'node' | 'debian' | 'ubuntu' | 'linux'
  | 'openai' | 'claude' | 'stripe' | 'email' | 'webhook' | 'http' | 'echo' | 'sleep'

export function BrandIcon({ name, size = 16, className }: { name: BrandName; size?: number; className?: string }) {
  const common = {
    width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
    'aria-hidden': true, className: `brand-icon ${className ?? ''}`.trim(),
  }
  switch (name) {
    case 'python':
      return (
        <svg {...common}>
          <path d="M11.9 2.2c-2.2 0-3.7.5-4.4 1.2-.6.6-.8 1.4-.8 2.4v1.8h5.2v.9H4.8c-1 0-1.8.3-2.4 1-.7.8-1 1.9-1 3.4s.3 2.5.9 3.3c.6.8 1.4 1.1 2.5 1.1h1.7v-2.2c0-1 .3-1.8.9-2.5.7-.7 1.5-1 2.5-1h4.6c.9 0 1.6-.3 2.1-.8.6-.6.9-1.3.9-2.3V5.8c0-1-.4-1.8-1.1-2.4-.8-.8-2.2-1.2-4.5-1.2z" fill="#3776AB" />
          <path d="M12.1 21.8c2.2 0 3.7-.5 4.4-1.2.6-.6.8-1.4.8-2.4v-1.8h-5.2v-.9h6.3c1 0 1.8-.3 2.4-1 .7-.8 1-1.9 1-3.4s-.3-2.5-.9-3.3c-.6-.8-1.4-1.1-2.5-1.1h-1.7v2.2c0 1-.3 1.8-.9 2.5-.7.7-1.5 1-2.5 1H9.7c-.9 0-1.6.3-2.1.8-.6.6-.9 1.3-.9 2.3v3.6c0 1 .4 1.8 1.1 2.4.8.8 2.2 1.2 4.3 1.3z" fill="#FFD43B" />
          <circle cx="9.2" cy="5.4" r="1" fill="#fff" />
          <circle cx="14.8" cy="18.6" r="1" fill="#0A0A0A" fillOpacity=".55" />
        </svg>
      )
    case 'node':
      return (
        <svg {...common}>
          <path d="M12 1.8l9 5.2v10L12 22.2l-9-5.2v-10z" fill="#3F873F" fillOpacity=".16" stroke="#6CC24A" strokeWidth="1.6" />
          <path d="M9.4 15.6V9.2c0-.5.3-.8.7-.8s.6.2.9.6l3.3 5V9.2c0-.5.3-.8.8-.8s.8.3.8.8v6.4c0 .5-.3.8-.7.8-.3 0-.6-.2-.9-.6l-3.3-5v4.8c0 .5-.3.8-.8.8s-.8-.3-.8-.8z" fill="#6CC24A" />
        </svg>
      )
    case 'debian':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9.5" fill="#A80030" />
          <path d="M8.2 9.2c1.6-2.2 4.8-3 7.2-1.8 2 .9 3 2.8 2.6 4.8-.4 2.2-2.5 3.8-4.8 3.8-1.8 0-3.4-.8-4.3-2.1" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M7.4 14.2c1 2.2 3.4 3.4 5.8 3.2 2.8-.2 4.9-2.2 5.4-4.8" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="15.7" cy="8.6" r="1.1" fill="#fff" />
        </svg>
      )
    case 'ubuntu':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9.4" stroke="#E95420" strokeWidth="1.6" />
          <circle cx="12" cy="12" r="4.6" stroke="#E95420" strokeWidth="1.4" />
          <circle cx="12" cy="4.9" r="1.7" fill="#E95420" />
          <circle cx="18.2" cy="15.6" r="1.7" fill="#E95420" />
          <circle cx="5.8" cy="15.6" r="1.7" fill="#E95420" />
        </svg>
      )
    case 'linux':
      return (
        <svg {...common}>
          <rect x="4" y="4" width="16" height="16" rx="4" fill="currentColor" fillOpacity=".1" stroke="currentColor" strokeWidth="1.5" />
          <path d="M8.5 10.5l2.5 2-2.5 2M13 14.5h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'openai':
      return (
        <svg {...common}>
          <g stroke="currentColor" strokeWidth="1.55" strokeLinejoin="round">
            <path d="M12 3.2a4.3 4.3 0 014.1 3.1l3 1.7a4.3 4.3 0 01.9 5.6 4.3 4.3 0 01-3.2 4.2l-1.7 3a4.3 4.3 0 01-5.6.9 4.3 4.3 0 01-4.2-3.2l-3-1.7a4.3 4.3 0 01-.9-5.6 4.3 4.3 0 013.2-4.2l1.7-3A4.3 4.3 0 0112 3.2z" />
            <path d="M12 7.2l4.1 2.4v4.8L12 16.8l-4.1-2.4V9.6z" />
            <path d="M12 3.2v4M16.1 9.6l3.5-2M16.1 14.4l3.5 2M12 20.8v-4M7.9 14.4l-3.5 2M7.9 9.6l-3.5-2" />
          </g>
        </svg>
      )
    case 'claude':
      return (
        <svg {...common}>
          <g stroke="#D97757" strokeWidth="1.9" strokeLinecap="round">
            <path d="M12 3v6M12 15v6M3 12h6M15 12h6" />
            <path d="M5.6 5.6l4.2 4.2M14.2 14.2l4.2 4.2M18.4 5.6l-4.2 4.2M9.8 14.2l-4.2 4.2" />
            <path d="M8.7 2.8l1.6 5.9M15.3 21.2l-1.6-5.9M2.8 8.7l5.9 1.6M21.2 15.3l-5.9-1.6" strokeWidth="1.4" />
          </g>
          <circle cx="12" cy="12" r="2" fill="#D97757" />
        </svg>
      )
    case 'stripe':
      return (
        <svg {...common}>
          <rect x="2.5" y="2.5" width="19" height="19" rx="5" fill="#635BFF" />
          <path d="M15.7 8.4c-1-.7-2.2-1-3.4-1-1.4 0-2.4.6-2.4 1.5 0 1 .9 1.3 2.7 1.7 2.2.5 3.7 1.2 3.7 3.1 0 2-1.7 3.2-4.1 3.2-1.5 0-3-.4-4.1-1.2l.8-2c1 .7 2.2 1.1 3.3 1.1 1.3 0 2-.5 2-1.3 0-.9-.8-1.2-2.6-1.6-2.2-.5-3.7-1.2-3.7-3.2 0-1.9 1.6-3.2 4-3.2 1.4 0 2.7.4 3.7 1z" fill="#fff" />
        </svg>
      )
    case 'email':
      return (
        <svg {...common}>
          <rect x="2.8" y="5" width="18.4" height="14" rx="3" fill="currentColor" fillOpacity=".08" stroke="currentColor" strokeWidth="1.5" />
          <path d="M4.5 7.5l7.5 5.5 7.5-5.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'webhook':
      return (
        <svg {...common}>
          <g stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round">
            <circle cx="6.2" cy="17.5" r="2.6" />
            <circle cx="17.8" cy="17.5" r="2.6" />
            <circle cx="12" cy="6.2" r="2.6" />
            <path d="M8.2 15.8l2.2-7M13.6 15.8l-2.2-7M8.8 17.5h6.4" />
          </g>
        </svg>
      )
    case 'http':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
          <path d="M3.5 12h17M12 3c2.6 2.4 4 5.5 4 9s-1.4 6.6-4 9c-2.6-2.4-4-5.5-4-9s1.4-6.6 4-9z" stroke="currentColor" strokeWidth="1.3" />
        </svg>
      )
    case 'echo':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" fill="currentColor" fillOpacity=".08" stroke="currentColor" strokeWidth="1.5" />
          <path d="M8.5 12l2.4 2.4 4.6-4.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'sleep':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" fill="currentColor" fillOpacity=".08" stroke="currentColor" strokeWidth="1.5" />
          <path d="M12 7.5V12l3 2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    default:
      return null
  }
}

export function brandForImage(image: string): BrandName {
  const lower = (image || '').toLowerCase()
  if (lower.includes('python')) return 'python'
  if (lower.includes('node')) return 'node'
  if (lower.includes('ubuntu')) return 'ubuntu'
  if (lower.includes('debian')) return 'debian'
  return 'linux'
}

export function brandForAppName(name: string): BrandName | null {
  const lower = (name || '').toLowerCase()
  if (lower.includes('claude') || lower.includes('anthropic')) return 'claude'
  if (lower.includes('chatgpt') || lower.includes('openai')) return 'openai'
  return null
}

export function brandForTask(task: string, kind?: string): BrandName | null {
  if (kind === 'http') return 'http'
  switch (task) {
    case 'echo': return 'echo'
    case 'sleep': return 'sleep'
    case 'webhook.deliver': return 'webhook'
    default: return null
  }
}

export function brandForAuditAction(action: string): BrandName | null {
  const lower = action.toLowerCase()
  if (lower.includes('stripe') || lower.includes('billing')) return 'stripe'
  if (lower.includes('notification') || lower.includes('email')) return 'email'
  if (lower.includes('webhook')) return 'webhook'
  if (lower.includes('oauth')) return 'openai'
  return null
}
