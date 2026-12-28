import { useEffect, type RefObject } from 'react'

// Calls back with the element's box whenever it may have moved on screen.
export function useOnScroll(ref: RefObject<HTMLElement | null>, move: (box: DOMRect, vh: number) => void) {
  useEffect(() => {
    let queued = 0
    const run = () => {
      queued = 0
      const el = ref.current
      if (!el) return
      const box = el.getBoundingClientRect()
      if (box.bottom > -innerHeight && box.top < 2 * innerHeight) move(box, innerHeight)
    }
    const ask = () => { queued ||= requestAnimationFrame(run) }
    ask()
    addEventListener('scroll', ask, { passive: true })
    addEventListener('resize', ask)
    return () => {
      cancelAnimationFrame(queued)
      removeEventListener('scroll', ask)
      removeEventListener('resize', ask)
    }
  }, [ref, move])
}

export const clamp = (x: number) => Math.max(0, Math.min(1, x))
