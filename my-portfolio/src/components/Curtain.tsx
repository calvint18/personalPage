import { useCallback, useRef } from 'react'
import { clamp, useOnScroll } from '../lib/scroll'

// Moves from one section's colour to the next: a book whose orders pile up from
// both sides until they meet.
const DELAYS = [0.5, 0.34, 0.46, 0.24, 0.38, 0.16, 0.28, 0.06, 0.14, 0]

export default function Curtain({ from, to }: { from: string; to: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const move = useCallback((box: DOMRect, vh: number) => {
    const p = (vh - box.top) / (box.height * 1.6)
    ;[...ref.current!.children].forEach((row, i) => {
      const x = clamp((p - DELAYS[i] * 0.9) / 0.5)
      const [left, right] = row.children as unknown as HTMLElement[]
      left.style.transform = `scaleX(${x})`
      right.style.transform = `scaleX(${clamp(x * 1.25 - 0.12 * (i % 3))})`
    })
  }, [])
  useOnScroll(ref, move)
  return (
    <div className="curtain" ref={ref} style={{ background: from, color: to }} aria-hidden="true">
      {DELAYS.map((_, i) => <div key={i}><i /><i /></div>)}
    </div>
  )
}
