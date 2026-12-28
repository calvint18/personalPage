import { useEffect, useState, type RefObject } from 'react'

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// Seconds into a looping animation. It runs only while the element is on screen,
// starts over when the scene changes, and rests on the last frame before looping.
export function useClock(ref: RefObject<Element | null>, scene: number, length: number, rest = 2.2) {
  const [at, setAt] = useState({ scene, t: 0 })
  const [playing, setPlaying] = useState(() => !still())
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 })
    o.observe(ref.current!)
    return () => o.disconnect()
  }, [ref])
  useEffect(() => {
    if (!playing || !seen || !length) return
    let last = 0, frame = requestAnimationFrame(function run(now) {
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0
      last = now
      setAt((a) => ({ scene, t: a.scene === scene ? (a.t + dt) % (length + rest) : 0 }))
      frame = requestAnimationFrame(run)
    })
    return () => cancelAnimationFrame(frame)
  }, [playing, seen, scene, length, rest])
  // Paused on another scene, or motion turned off: show how the scene ends.
  const t = at.scene === scene ? Math.min(at.t, length) : playing ? 0 : length
  return { t: !playing && at.t === 0 ? length : t, playing, toggle: () => setPlaying(!playing) }
}

// How far a movement from a to b seconds has come, eased, from 0 to 1.
export function part(t: number, a: number, b: number) {
  const x = Math.max(0, Math.min(1, (t - a) / (b - a)))
  return x * x * (3 - 2 * x)
}
