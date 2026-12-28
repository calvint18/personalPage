import { useCallback, useRef } from 'react'
import { EMAIL, GITHUB, PROJECTS, RESUME, SKILLS, SMALLER } from '../data'
import Link from './Link'
import { useOnScroll } from '../lib/scroll'
import Book from './Book'
import Curtain from './Curtain'
import Media from './Media'
import Proof from './Proof'
import LoadRace from './LoadRace'
import JobDay from './JobDay'
import Reconcile from './Reconcile'
import SaleDiagram from './SaleDiagram'
import Story, { type Step } from './Story'
import SwarmDemo from './SwarmDemo'

const project = (slug: string) => PROJECTS.find((p) => p.slug === slug)!

const SALE: Step[] = [
  { heading: 'The parts', text: 'It works like BitTorrent with payment. One bank keeps the accounts and never touches a file, so its work depends on the number of sales, not the size of the files. Three of us built it for a course, and my part was the bank.' },
  { heading: 'A seller lists a file', text: 'The file is cut into pieces, and each piece gets a fingerprint. The bank stores the fingerprints, so nobody can pass off bad data later.' },
  { heading: 'The first buyer', text: 'With one place to download from, the seller sends every piece and gets 95% of the price. The money waits at the bank until the buyer hands in the receipts.' },
  { heading: 'Then more buyers', text: 'Everyone who shares the file splits 15% of each sale by how many pieces they sent. The owner always gets 80%, even after they stop sharing.' },
  { heading: 'When the bank crashes', text: 'No confirmed sale was lost when we killed it. Freezing it was harder: when it woke up, it could confirm sales the new bank never saw. We fixed that, and a test now guards against it.', more: <p className="buttons"><Link className="btn solid" href="/work/marketplace">More about the marketplace</Link></p> },
]

const DAY: Step[] = [
  { heading: 'Plan the day', text: 'The software builds a quick route, then keeps improving it. On days with 12 stops, that takes the typical route from 6.9% over the best possible to 0.3%.' },
  { heading: 'Drive there', text: 'The technician taps once. The office sees it, and the customer gets a text with an arrival time, worked out from where the technician is.' },
  { heading: 'Finish the job', text: 'Photos and a signature go in from the phone. Finishing takes the filters out of stock and sends the invoice.' },
  { heading: 'See what happened', text: 'A job is stored as a list of events, not as one row that gets overwritten. So any moment can be shown again, and a tap made by mistake can be undone.', more: <p className="buttons"><Link className="btn solid" href="/work/trade-management">More about the software</Link></p> },
]

function Entry({ slug }: { slug: string }) {
  const p = project(slug)
  return (
    <article className="entry">
      <Media project={p} />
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
          <h2 className="more">A marketplace that pays you to share</h2>
          <Story steps={SALE} stage={(step) => <SaleDiagram step={step} />} />
          <div className="faster">
            <div>
              <h3>Downloads took 36% less time</h3>
              <p>Instead of handing out pieces in turn, buyers ask for the next one whenever someone is free. We compared the two over 2,729 matched downloads on 64 machines in 32 cities.</p>
            </div>
            <SwarmDemo />
          </div>
          <h2 className="more">Software for Filters Faster, the company I co-founded</h2>
          <Story steps={DAY} stage={(step) => <JobDay step={step} />} />
          <h2 className="more">Other things I have built</h2>
          <div className="entries">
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
          <article className="job">
            <div>
              <h3>IBM</h3>
              <p className="when">Software developer intern, Guardium Data Protection, summer 2026</p>
              <p>Companies use Guardium to keep a record of who touched their data. I built a dashboard that shows the health of its long-term store in one place, planned for release in Q4 2026.</p>
              <p>I also built the check that flags files lost between export and ingestion.</p>
              <p><b>I return full-time in August 2027.</b></p>
            </div>
            <Reconcile />
          </article>
          <article className="job">
            <div>
              <h3>Cavicchio Greenhouses</h3>
              <p className="when">Software developer intern, summer 2025</p>
              <p>I built Price Center, the company’s pricing tool. Ten managers use it to set the prices that 450 employees quote to customers. I also cut its response time from 9.0 to 0.4 seconds.</p>
              <p className="links"><Link href="/work/price-center">How Price Center works</Link></p>
            </div>
            <div className="diagram"><LoadRace /></div>
          </article>
          <p className="also">I was also a learning assistant for data structures at Bowdoin from 2025 to 2026.</p>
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
