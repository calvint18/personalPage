import { useEffect, useRef, useState } from 'react'

// A small simulation of the two ways to share out a download. Sellers have
// different speeds, and any of them can be crashed while it runs.
const CHUNKS = 120
const SPEEDS = [9, 7, 6, 5, 4, 3, 2.2, 1.6] // chunks a second
const TIMEOUT = 1.2
const TICK = 0.05

type Lane = {
  owner: number[] // which seller delivered each chunk, or -1
  queues: number[][] // chunks already handed to each seller
  now: ({ chunk: number; left: number } | null)[]
  waited: number[] // how long a crashed seller has been silent
  done: number
}

function lane(inTurn: boolean): Lane {
  const queues = SPEEDS.map(() => [] as number[])
  if (inTurn) for (let c = 0; c < CHUNKS; c++) queues[c % SPEEDS.length].push(c)
  return { owner: Array(CHUNKS).fill(-1), queues, now: SPEEDS.map(() => null), waited: SPEEDS.map(() => 0), done: 0 }
}

// The next chunk for a free seller that takes work on request.
function request(l: Lane) {
  const busy = new Set(l.now.map((n) => n?.chunk))
  const fresh = l.owner.findIndex((o, c) => o < 0 && !busy.has(c))
  if (fresh >= 0) return fresh
  // Near the end, ask a second seller for the chunk that is furthest from done.
  const slow = l.now.filter((n) => n !== null && l.owner[n.chunk] < 0).sort((a, b) => b!.left - a!.left)[0]
  return slow?.chunk ?? -1
}

function tick(l: Lane, inTurn: boolean, up: boolean[], time: number) {
  if (l.done) return
  SPEEDS.forEach((speed, s) => {
    if (!up[s]) {
      l.waited[s] += TICK
      if (l.waited[s] < TIMEOUT) return
      // Given up on: its work goes to the others.
      const lost = [...l.queues[s], ...(l.now[s] ? [l.now[s]!.chunk] : [])].filter((c) => l.owner[c] < 0)
      l.queues[s] = []
      l.now[s] = null
      const alive = SPEEDS.map((_, i) => i).filter((i) => up[i])
      if (inTurn) lost.forEach((c, i) => l.queues[alive[i % alive.length]].push(c))
      return
    }
    if (!l.now[s] || l.owner[l.now[s]!.chunk] >= 0) {
      const chunk = inTurn ? (l.queues[s].shift() ?? -1) : request(l)
      l.now[s] = chunk < 0 ? null : { chunk, left: 1 / speed }
    }
    const n = l.now[s]
    if (!n) return
    n.left -= TICK
    if (n.left <= 0) { l.owner[n.chunk] = s; l.now[s] = null }
  })
  if (l.owner.every((o) => o >= 0)) l.done = time
}

const start = () => ({ time: 0, turn: lane(true), pull: lane(false) })

export default function SwarmDemo() {
  const root = useRef<HTMLDivElement>(null)
  const run = useRef<ReturnType<typeof start>>(null)
  const [view, setView] = useState(start)
  const [up, setUp] = useState(() => SPEEDS.map(() => true))
  const [seen, setSeen] = useState(false)
  const [playing, setPlaying] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches)
  const finished = view.turn.done > 0 && view.pull.done > 0

  useEffect(() => {
    const o = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.6 })
    o.observe(root.current!)
    return () => o.disconnect()
  }, [])
  useEffect(() => {
    if (!seen || !playing || finished) return
    const t = setInterval(() => {
      const r = (run.current ??= start())
      r.time += TICK
      tick(r.turn, true, up, r.time)
      tick(r.pull, false, up, r.time)
      setView({ ...r })
    }, TICK * 1000)
    return () => clearInterval(t)
  }, [seen, playing, finished, up])

  function again() {
    run.current = start()
    setView(run.current)
    setUp(SPEEDS.map(() => true))
    setPlaying(true)
  }
  const alive = up.filter(Boolean).length
  const show = (name: string, l: Lane) => (
    <div>
      <p><b>{name}</b> {(l.done || view.time).toFixed(1)} s{l.done ? ', done' : ''}</p>
      <div className="chunks" aria-hidden="true">{l.owner.map((o, i) => <i key={i} className={o < 0 ? '' : 'got'} style={o < 0 ? undefined : { opacity: 1 - o * 0.085 }} />)}</div>
    </div>
  )
  return (
    <div className="demo swarm" ref={root}>
      <div className="lanes">{show('Chunks in turn', view.turn)}{show('Chunks on request', view.pull)}</div>
      <p className="ask">Eight people share the file, fastest first. Select one to crash it.</p>
      <div className="sellers">
        {SPEEDS.map((_, i) => (
          <button key={i} type="button" aria-pressed={!up[i]} aria-label={`Peer ${i + 1}, ${up[i] ? 'working' : 'crashed'}`} disabled={finished || (up[i] && alive <= 4)} onClick={() => setUp(up.map((u, j) => (j === i ? !u : u)))}>{i + 1}</button>
        ))}
        <button type="button" className="btn" onClick={again}>{view.time ? 'Download again' : 'Download'}</button>
      </div>
      <p className="note">A small simulation of the idea. The real system was measured on AWS.</p>
    </div>
  )
}
