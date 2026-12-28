import { useCallback, useRef } from 'react'
import { EMAIL, GITHUB, JOBS, PROJECTS, RESUME, SKILLS, SMALLER } from '../data'
import Link from './Link'
import { useOnScroll } from '../lib/scroll'
import Book from './Book'
import Curtain from './Curtain'
import Media from './Media'
import Proof from './Proof'
import RouteDemo from './RouteDemo'
import SwarmDemo from './SwarmDemo'

const project = (slug: string) => PROJECTS.find((p) => p.slug === slug)!

function Entry({ slug }: { slug: string }) {
  const p = project(slug)
  return (
    <article className="entry">
      {slug === 'marketplace' ? <SwarmDemo /> : slug === 'trade-management' ? <RouteDemo /> : <Media project={p} />}
      <div className="entry-text">
        <h3><Link href={`/work/${slug}`}>{p.title}</Link></h3>
        <p>{p.summary}</p>
        <p className="built">{p.built}</p>
        <p className="links">
          <Link href={`/work/${slug}`} aria-label={`How ${p.title} works`}>How it works</Link>
          {p.links.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}
        </p>
      </div>
    </article>
  )
}

function Portrait() {
  const frame = useRef<HTMLDivElement>(null)
  const image = useRef<HTMLImageElement>(null)
  const move = useCallback((box: DOMRect, vh: number) => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const p = (box.top + box.height / 2 - vh / 2) / vh
    image.current!.style.transform = `translateY(${(-p * 6).toFixed(2)}%) scale(1.12)`
  }, [])
  useOnScroll(frame, move)
  return <div className="portrait" ref={frame}><img ref={image} src="/cal.webp" alt="Cal Thompson leaning on a wooden bridge in the fall" loading="lazy" /></div>
}

export default function Home() {
  return (
    <main>
      <div className="hero">
        <header className="wrap top">
          <div className="intro">
            <h1 tabIndex={-1}>Cal Thompson</h1>
            <p>I build fast software and check that it is right. I study computer science and math at Bowdoin College and join IBM as a software developer in August 2027. Below, simulated traders use my C++ matching engine, live in your browser.</p>
          </div>
          <nav aria-label="Main">
            <a href="#work">Work</a>
            <a href="#experience">Experience</a>
            <a href="#about" className="wide">About</a>
            <a href={GITHUB}>GitHub</a>
            <a href={RESUME}>Resume</a>
            <a href={`mailto:${EMAIL}`}>Email</a>
          </nav>
        </header>
        <Book />
      </div>

      <Curtain from="var(--spruce)" to="#fff" />

      <section id="work" className="work">
        <div className="wrap">
          <h2>The order book you just watched</h2>
          <Proof />
          <h2 className="more">Other things I have built</h2>
          <div className="entries">
            <Entry slug="marketplace" />
            <Entry slug="trade-management" />
            <Entry slug="price-center" />
            <Entry slug="gail-thompson-foundation" />
          </div>
          <div className="smaller">
            {SMALLER.map((p) => (
              <div key={p.title}><h3>{p.title}</h3><p>{p.text}</p><p className="built">{p.built}</p></div>
            ))}
          </div>
        </div>
      </section>

      <Curtain from="#fff" to="var(--ice)" />

      <section id="experience" className="experience">
        <div className="wrap">
          <h2>Experience</h2>
          <ol>
            {JOBS.map((j) => (
              <li key={j.role}>
                <span className="when">{j.when}</span>
                <div><h3>{j.place}</h3><p>{j.role}</p></div>
                <p>{j.text}</p>
              </li>
            ))}
          </ol>
          <h2 className="with">What I work with</h2>
          <dl>
            {SKILLS.map(([name, list]) => <div key={name}><dt>{name}</dt><dd>{list}</dd></div>)}
          </dl>
        </div>
      </section>

      <section id="about" className="about">
        <div className="wrap">
          <Portrait />
          <div>
            <h2>About me</h2>
            <p>I am a senior at Bowdoin College in Maine, with a double major in computer science and math, a minor in economics and a 3.77 GPA. I graduate in May 2027.</p>
            <p>My teammates elected me captain of the baseball team this year. Until May 2026 I was also a portfolio manager at Arctic Global Management, a student-run fund, where I helped win $50,000 to start investing.</p>
            <p>I spent the fall of 2025 studying in Madrid.</p>
          </div>
        </div>
      </section>

      <Curtain from="var(--ice)" to="var(--spruce)" />
    </main>
  )
}
