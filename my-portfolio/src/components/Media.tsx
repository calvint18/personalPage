import { useRef, type CSSProperties } from 'react'
import type { Project } from '../data'
import Link from './Link'

// A project's picture, shown whole. The pointer carries an "Open" label over it.
export default function Media({ project }: { project: Project }) {
  const label = useRef<HTMLSpanElement>(null)
  const { src, alt, width, height } = project.image!
  return (
    <Link
      className="media"
      href={`/work/${project.slug}`}
      aria-label={`${project.title}: open the project`}
      style={{ viewTransitionName: `image-${project.slug}`, aspectRatio: `${width} / ${height}` } as CSSProperties}
      onPointerMove={(e) => {
        const box = e.currentTarget.getBoundingClientRect()
        label.current!.style.translate = `${e.clientX - box.left}px ${e.clientY - box.top}px`
      }}
    >
      <img src={src} alt={alt} width={width} height={height} loading="lazy" />
      <span ref={label} className="follow" aria-hidden="true">Open</span>
    </Link>
  )
}
