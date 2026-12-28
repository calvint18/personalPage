import type { ReactNode } from 'react'
import { EMAIL, GITHUB, PROJECTS, RESUME, SKILLS, SMALLER } from '../data'
import Book from './Book'
import Collectors from './Collectors'
import Day from './Day'
import Link from './Link'
import LoadRace from './LoadRace'
import Market from './Market'
import Media from './Media'
import Proof from './Proof'
import SwarmDemo from './SwarmDemo'

const project = (slug: string) => PROJECTS.find((p) => p.slug === slug)!

function Band({ tone, title, intro, link, children, id }: { tone: string; title: string; intro: ReactNode; link?: ReactNode; children: ReactNode; id?: string }) {
  return (
    <section className={`band ${tone}`} id={id}>
      <div className="wrap">
        <header><h2>{title}</h2><div><p>{intro}</p>{link}</div></header>
        {children}
      </div>
    </section>
  )
}

export default function HomeBands() {
  return (
    <main className="bands">
      <div className="hero">
        <header className="wrap top">
          <div className="intro">
            <h1 tabIndex={-1}>Cal Thompson</h1>
            <p>I build fast software and check that it is right. I study computer science and math at Bowdoin College and join IBM as a software developer in August 2027. Below, simulated traders use my C++ matching engine, live in your browser.</p>
          </div>
          <nav aria-label="Main">
            <a href="#work">Work</a><a href="#experience">Experience</a><a href="#about" className="wide">About</a>
            <a href={GITHUB}>GitHub</a><a href={RESUME}>Resume</a><a href={`mailto:${EMAIL}`}>Email</a>
          </nav>
        </header>
        <Book />
      </div>

      <Band id="work" tone="white" title="The order book you just watched" intro="A matching engine in C++20: it decides who trades with whom, and at what price. I tested it against the real exchange."
        link={<p className="links"><Link href="/work/orderbook">More about the order book</Link><a href="https://github.com/calvint18/orderbook">Read the code</a></p>}>
        <Proof />
      </Band>

      <Band tone="ice" title="A marketplace that pays you to share" intro={<>It works like BitTorrent with payment. I built it for a distributed systems course and <b>wrote the code myself</b>: the bank, the downloads, the crash recovery and the tests.</>}
        link={<p className="links"><Link href="/work/marketplace">More about the marketplace</Link></p>}>
        <Market />
        <div className="faster">
          <div>
            <h3>Downloads took 36% less time</h3>
            <p>Instead of handing out pieces in turn, buyers ask for the next one whenever someone is free. I compared the two over 2,729 matched downloads on 64 machines in 32 cities.</p>
          </div>
          <SwarmDemo />
        </div>
      </Band>

      <Band tone="amber" title="Software for Filters Faster, the company I co-founded" intro="It plans the routes, runs the technician’s phone, texts the customer and sends the invoice. Here is one job, start to finish."
        link={<p className="links"><Link href="/work/trade-management">More about the software</Link></p>}>
        <Day />
      </Band>

      <Band id="experience" tone="white" title="IBM, summer 2026" intro={<>Software developer intern on Guardium Data Protection, which companies use to keep a record of who touched their data. I built the check that finds files lost between export and ingestion, and a dashboard for the health of the long-term store. Both shipped in the Q4 2026 release. <b>I return full-time in August 2027.</b></>}>
        <Collectors />
      </Band>

      <section className="band spruce">
        <div className="wrap split">
          <div>
            <h2>Cavicchio Greenhouses, summer 2025</h2>
            <p>I built Price Center, the company’s pricing tool. Ten managers use it to set the prices that 450 employees quote to customers. I also cut its response time from 9.0 to 0.4 seconds, shown here at real speed.</p>
            <LoadRace />
            <p className="links"><Link href="/work/price-center">How Price Center works</Link></p>
          </div>
          <Media project={project('price-center')} />
        </div>
      </section>

      <section className="band white">
        <div className="wrap split flip">
          <Media project={project('gail-thompson-foundation')} />
          <div>
            <h2>Gail Thompson Foundation</h2>
            <p>{project('gail-thompson-foundation').summary}</p>
            <p className="links"><Link href="/work/gail-thompson-foundation">How it works</Link></p>
          </div>
        </div>
        <div className="wrap smaller">
          {SMALLER.map((p) => <div key={p.title}><h3>{p.title}</h3><p>{p.text}</p><p className="built">{p.built}</p></div>)}
        </div>
      </section>

      <section id="about" className="band ice">
        <div className="wrap about-grid">
          <img src="/cal.webp" alt="Cal Thompson leaning on a wooden bridge in the fall" loading="lazy" />
          <div>
            <h2>About me</h2>
            <p>I am a senior at Bowdoin College in Maine, with a double major in computer science and math, a minor in economics and a 3.77 GPA. I graduate in May 2027.</p>
            <p>My teammates elected me captain of the baseball team this year. Until May 2026 I was also a portfolio manager at Arctic Global Management, a student-run fund, where I helped win $50,000 to start investing.</p>
            <p>I was a learning assistant for data structures from 2025 to 2026, and spent the fall of 2025 studying in Madrid.</p>
          </div>
          <dl>{SKILLS.map(([name, list]) => <div key={name}><dt>{name}</dt><dd>{list}</dd></div>)}</dl>
        </div>
      </section>
    </main>
  )
}
