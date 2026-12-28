import type { CSSProperties } from 'react'
import { PROJECTS, type Project } from '../data'
import Link from './Link'
import LoadRace from './LoadRace'
import RouteDemo from './RouteDemo'
import SwarmDemo from './SwarmDemo'

export default function ProjectPage({ project: p }: { project: Project }) {
  const next = PROJECTS[(PROJECTS.indexOf(p) + 1) % PROJECTS.length]
  return (
    <main className="page">
      <div className="wrap">
        <nav aria-label="Main"><Link href="/#work">Back to all work</Link></nav>
        <h1 tabIndex={-1}>{p.title}</h1>
        <p className="lede">{p.summary}</p>
        {p.links.length > 0 && (
          <p className="buttons">
            {p.links.map((l, i) => <a key={l.href} className={`btn ${i ? '' : 'solid'}`} href={l.href}>{l.label}</a>)}
          </p>
        )}
        {p.image && (
          <img
            className="cover"
            src={p.image.src}
            alt={p.image.alt}
            width={p.image.width}
            height={p.image.height}
            style={{ viewTransitionName: `image-${p.slug}` } as CSSProperties}
          />
        )}
        {p.slug === 'marketplace' && <div className="stage"><SwarmDemo /></div>}
        {p.slug === 'trade-management' && <div className="stage"><RouteDemo /></div>}
        <div className="body">
          {p.sections.map((s) => (
            <section key={s.heading}>
              <h2>{s.heading}</h2>
              <div>
                <p>{s.text}</p>
                {p.slug === 'price-center' && s.heading === 'What I fixed' && <LoadRace />}
              </div>
            </section>
          ))}
          <section><h2>Built with</h2><p>{p.built}</p></section>
          <section><h2>When</h2><p>{p.when}</p></section>
        </div>
        <p className="next">Next: <Link href={`/work/${next.slug}`}>{next.title}</Link></p>
      </div>
    </main>
  )
}
