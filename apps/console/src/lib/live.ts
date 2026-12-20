import { useEffect, useRef } from 'react'

// Polls a page's loader in the background while the tab is visible.
// Overlapping requests are skipped and the latest loader closure is always used.
export function useLiveRefresh(load: () => unknown, intervalMs = 2500, enabled = true) {
  const loadRef = useRef(load)
  loadRef.current = load
  useEffect(() => {
    if (!enabled) return
    let busy = false
    const timer = window.setInterval(() => {
      if (document.hidden || busy) return
      busy = true
      Promise.resolve(loadRef.current()).catch(() => undefined).finally(() => { busy = false })
    }, intervalMs)
    return () => window.clearInterval(timer)
  }, [intervalMs, enabled])
}
