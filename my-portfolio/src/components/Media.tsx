import { useCallback, useRef, type CSSProperties } from 'react'
import type { Project } from '../data'
import Link from './Link'
import { useOnScroll } from '../lib/scroll'

// A project's picture. It drifts slightly inside its frame, and the pointer
// carries an "Open" label over it.
export default function Media({ project }: { project: Project }) {
  const frame = useRef<HTMLAnchorElement>(null)
  const image = useRef<HTMLImageElement>(null)
  const label = useRef<HTMLSpanElement>(null)
  const move = useCallback((box: DOMRect, vh: number) => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const p = (box.top + box.height / 2 - vh / 2) / vh
    image.current!.style.transform = `translateY(${(-p * 3).toFixed(2)}%) scale(1.05)`
  }, [])
  useOnScroll(frame, move)
  const { src, alt, width, height } = project.image!
  return (
    <Link
      ref={frame}
      className="media"
      href={`/work/${project.slug}`}
      aria-label={`${project.title}: open the project`}
      style={{ viewTransitionName: `image-${project.slug}`, aspectRatio: `${width} / ${height}` } as CSSProperties}
      onPointerMove={(e) => {
        const box = e.currentTarget.getBoundingClientRect()
        label.current!.style.translate = `${e.clientX - box.left}px ${e.clientY - box.top}px`
      }}
    >
      <img ref={image} src={src} alt={alt} width={width} height={height} loading="lazy" />
      <span ref={label} className="follow" aria-hidden="true">Open</span>
    </Link>
  )
}
