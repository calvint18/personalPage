import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'

const listeners = new Set<(path: string) => void>()
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// Changes the page, morphing shared elements where the browser can.
function show(path: string, y: number, hash = '') {
  const update = () => {
    flushSync(() => listeners.forEach((l) => l(path)))
    const target = hash && document.querySelector(hash)
    if (target) target.scrollIntoView({ behavior: 'instant' })
    else scrollTo({ top: y, behavior: 'instant' })
    if (!y && !hash) document.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true })
  }
  if (document.startViewTransition && !reduced()) document.startViewTransition(update)
  else update()
}

export function navigate(href: string) {
  history.replaceState({ y: scrollY }, '')
  history.pushState({ y: 0 }, '', href)
  show(location.pathname, 0, location.hash)
}

export function usePath() {
  const [path, setPath] = useState(location.pathname)
  useEffect(() => {
    history.scrollRestoration = 'manual'
    listeners.add(setPath)
    let shown = location.pathname
    const back = (e: PopStateEvent) => {
      const { pathname, hash } = location
      if (pathname !== shown) return show(pathname, e.state?.y ?? 0, e.state ? '' : hash)
      if (hash) document.querySelector(hash)?.scrollIntoView()
      else scrollTo({ top: 0 })
    }
    const track = (p: string) => { shown = p }
    listeners.add(track)
    // A reload returns to the same place.
    const leave = () => history.replaceState({ y: scrollY }, '')
    if (history.state?.y) scrollTo({ top: history.state.y, behavior: 'instant' })
    addEventListener('popstate', back)
    addEventListener('pagehide', leave)
    return () => {
      listeners.delete(setPath)
      listeners.delete(track)
      removeEventListener('popstate', back)
      removeEventListener('pagehide', leave)
    }
  }, [])
  return path.replace(/(.)\/$/, '$1')
}
