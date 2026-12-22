import { useEffect, useRef, useState, type RefObject } from 'react'
import { Link, useLocation } from 'react-router-dom'

export const GITHUB = 'https://github.com/MusaDauda/cadelora'

type PageKind = 'home' | 'pricing' | 'docs'

const links = [
  { key: 'product', label: 'Product', hash: '#record' },
  { key: 'tasks', label: 'Tasks', hash: '#tasks' },
  { key: 'mcp', label: 'MCP', hash: '#mcp' },
  { key: 'pricing', label: 'Pricing', to: '/pricing' },
  { key: 'docs', label: 'Docs', to: '/docs' },
] as const

function Mark() {
  return (
    <svg className="lp-logo-mark" viewBox="0 0 32 32" aria-hidden="true">
      <path d="M30 2H15a14 14 0 0 0 0 28h8l5-7H15a7 7 0 1 1 0-14h10z" fill="#F65626" />
      <path d="M14 11.5v9l8-4.5z" fill="#F65626" />
    </svg>
  )
}

export function Brand({ onClick }: { onClick?: () => void }) {
  return (
    <Link className="lp-brand" to="/" onClick={onClick} aria-label="Cadelora home">
      <Mark />
      <span>Cadelora</span>
    </Link>
  )
}

export function Arrow() {
  return <span className="lp-arrow" aria-hidden="true">→</span>
}

export function useScrollReveal(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const elements = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'))
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce || !('IntersectionObserver' in window)) {
      elements.forEach(el => el.classList.add('is-visible'))
      return
    }
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('is-visible')
        observer.unobserve(entry.target)
      })
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' })
    elements.forEach(el => observer.observe(el))
    return () => observer.disconnect()
  }, [rootRef])
}

export function useHashScroll() {
  const { pathname, hash, key } = useLocation()
  useEffect(() => {
    if (hash) {
      const id = decodeURIComponent(hash.slice(1))
      const frame = window.requestAnimationFrame(() => {
        document.getElementById(id)?.scrollIntoView({ block: 'start' })
      })
      return () => window.cancelAnimationFrame(frame)
    }
    window.scrollTo(0, 0)
  }, [pathname, hash, key])
}

export function PublicHeader({ page }: { page: PageKind }) {
  const menuRef = useRef<HTMLDivElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const menuCloseRef = useRef<HTMLButtonElement>(null)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    if (!menuOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    menuCloseRef.current?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        menuButtonRef.current?.focus()
        return
      }
      if (event.key !== 'Tab') return
      const menu = menuRef.current
      if (!menu) return
      const focusables = Array.from(menu.querySelectorAll<HTMLElement>('a[href], button'))
      if (!focusables.length) return
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      const active = document.activeElement
      if (event.shiftKey) {
        if (active === first || !menu.contains(active)) {
          event.preventDefault()
          last.focus()
        }
      } else if (active === last || !menu.contains(active)) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [menuOpen])

  const closeMenu = () => {
    setMenuOpen(false)
    window.requestAnimationFrame(() => menuButtonRef.current?.focus())
  }

  const linkFor = (link: typeof links[number], className?: string, onClick?: () => void) => {
    const current = page === link.key ? 'page' : undefined
    if ('to' in link) {
      return (
        <Link key={link.key} className={className} to={link.to} onClick={onClick} aria-current={current}>
          {link.label}
        </Link>
      )
    }
    if (page === 'home') {
      return <a key={link.key} className={className} href={link.hash} onClick={onClick} aria-current={current}>{link.label}</a>
    }
    return <Link key={link.key} className={className} to={`/${link.hash}`} onClick={onClick} aria-current={current}>{link.label}</Link>
  }

  return (
    <>
      <header className="lp-nav">
        <div className="lp-wrap lp-nav-in">
          <Brand />
          <nav className="lp-nav-links" aria-label="Primary">
            {links.map(link => {
              const active = page === link.key
              return linkFor(link, active ? 'is-active' : undefined)
            })}
          </nav>
          <div className="lp-nav-right">
            <Link className="lp-btn lp-btn-ink lp-btn-sm lp-nav-cta" to="/runs">Sign in</Link>
            <button
              ref={menuButtonRef}
              className="lp-menu-btn"
              type="button"
              aria-label="Open menu"
              aria-expanded={menuOpen}
              aria-controls="public-menu"
              onClick={() => setMenuOpen(true)}
            >
              <i /><i />
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div className="lp-menu" id="public-menu" role="dialog" aria-modal="true" aria-label="Menu" ref={menuRef}>
          <div className="lp-wrap lp-menu-top">
            <Brand onClick={closeMenu} />
            <button ref={menuCloseRef} className="lp-menu-btn lp-menu-btn-close" type="button" aria-label="Close menu" onClick={closeMenu}>
              <i /><i />
            </button>
          </div>
          <div className="lp-wrap lp-menu-body">
            <p className="lp-kicker">Menu</p>
            {links.map(link => linkFor(link, `lp-menu-link${page === link.key ? ' is-active' : ''}`, closeMenu))}
            <div className="lp-menu-actions">
              <Link className="lp-btn lp-btn-accent" to="/runs" onClick={closeMenu}>Sign in <Arrow /></Link>
            </div>
            <p className="lp-menu-note lp-mono">REST · MCP · Node SDK · OpenAPI 3.1</p>
          </div>
        </div>
      )}
    </>
  )
}

export function usePublicStatus() {
  const [status, setStatus] = useState<'loading' | 'operational' | 'unavailable'>('loading')
  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/v1/status', { headers: { Accept: 'application/json' }, signal: controller.signal })
      .then(res => res.ok ? res.json() : Promise.reject(new Error('status')))
      .then(data => {
        if (!controller.signal.aborted) setStatus(data?.status === 'operational' ? 'operational' : 'unavailable')
      })
      .catch(() => { if (!controller.signal.aborted) setStatus('unavailable') })
    return () => controller.abort()
  }, [])
  return status
}

export function PublicFooter() {
  const status = usePublicStatus()
  const statusText = status === 'operational' ? 'All systems operational' : status === 'unavailable' ? 'Status unavailable' : 'Checking status'
  return (
    <footer className="lp-footer" id="status">
      <div className="lp-wrap lp-footer-grid">
        <div className="lp-footer-brand">
          <Brand />
          <p>Durable job orchestration for background work and AI agents.</p>
          <a className={`lp-status lp-status-${status}`} href="/api/v1/status" target="_blank" rel="noreferrer" aria-live="polite">
            <i aria-hidden="true" />{statusText}
          </a>
        </div>
        <div className="lp-footer-col">
          <b>Product</b>
          <Link to="/runs">Runs</Link>
          <Link to="/tasks">Tasks</Link>
          <Link to="/sandboxes">Sandboxes</Link>
          <Link to="/assistant">Assistant</Link>
        </div>
        <div className="lp-footer-col">
          <b>Developers</b>
          <Link to="/docs">Docs</Link>
          <Link to="/docs#mcp">MCP</Link>
          <a href="/openapi.yaml" target="_blank" rel="noreferrer">OpenAPI</a>
          <a href={`${GITHUB}/tree/main/sdk/node`} target="_blank" rel="noreferrer">Node SDK</a>
        </div>
        <div className="lp-footer-col">
          <b>Company</b>
          <a href={GITHUB} target="_blank" rel="noreferrer">GitHub</a>
          <Link to="/pricing">Pricing</Link>
          <a href="/api/v1/status" target="_blank" rel="noreferrer">Status</a>
        </div>
      </div>
      <div className="lp-wrap lp-footer-bottom">
        <span>© 2026 Cadelora</span>
        <span>
          <Link to="/docs">Docs</Link>
          <a href={GITHUB} target="_blank" rel="noreferrer">GitHub</a>
        </span>
      </div>
    </footer>
  )
}
