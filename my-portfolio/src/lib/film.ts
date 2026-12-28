import { useEffect, useState, useSyncExternalStore, type RefObject } from 'react'

// One switch for all motion on the page. The demos start by themselves.
let moving = true
const listeners = new Set<() => void>()
const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f) } }
export const useMoving = () => useSyncExternalStore(subscribe, () => moving)
export function toggleMoving() { moving = !moving; listeners.forEach((f) => f()) }

export function useSeen(ref: RefObject<Element | null>, threshold = 0.3) {
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold })
    o.observe(ref.current!)
    return () => o.disconnect()
  }, [ref, threshold])
  return seen
}

// Plays scenes one after another, forever, while the element is on screen.
export function useFilm(ref: RefObject<Element | null>, lengths: number[]) {
  const total = lengths.reduce((a, b) => a + b, 0)
  const [at, setAt] = useState(0)
  const seen = useSeen(ref), on = useMoving()
  useEffect(() => {
    if (!seen || !on) return
    let last = 0, frame = requestAnimationFrame(function run(now) {
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0
      last = now
      setAt((a) => (a + dt) % total)
      frame = requestAnimationFrame(run)
    })
    return () => cancelAnimationFrame(frame)
  }, [seen, on, total])
  let scene = 0, t = at
  while (scene < lengths.length - 1 && t >= lengths[scene]) t -= lengths[scene++]
  const go = (s: number) => setAt(lengths.slice(0, s).reduce((a, b) => a + b, 0))
  return { scene, t, go }
}
