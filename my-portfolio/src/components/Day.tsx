import { part } from '../lib/clock'
import { H, length, newDay, solve, W } from '../lib/route'
import Film, { type Scene } from './Film'

// One made-up day. As in the real app, the job is a list of events, and the map,
// the phone and the office are all worked out from it.
const DAY = solve(newDay(76))
const BEST = DAY.versions[DAY.versions.length - 1]
const EVENTS: [clock: string, name: string, at: number][] = [
  ['8:02', 'Scheduled', 0], ['9:01', 'On the way', 1], ['9:23', 'Arrived', 4.4], ['9:26', 'Before photo', 6],
  ['9:34', 'After photo', 8.2], ['9:36', 'Signed', 9.8], ['9:37', 'Completed', 11.4],
]
const END = 13
const LENGTHS = [5.5, 5.4, END - 5.4, 7]
const SCENES: Scene[] = [
  { heading: 'Plan the day', text: 'The software builds a quick route, then keeps improving it. On days with 12 stops, that takes the typical route from 6.9% over the best possible to 0.3%.' },
  { heading: 'Drive there', text: 'The technician taps once. The office sees it, and the customer gets a text with an arrival time.' },
  { heading: 'Finish the job', text: 'Photos and a signature go in from the phone. Finishing takes the filters out of stock and sends the invoice.' },
  { heading: 'Rewind it', text: 'Nothing is overwritten. The list of events is the job, so any moment can be shown again, and a mistaken tap can be undone.' },
]
const xy = (i: number) => DAY.pts[i]
const line = (order: number[]) => order.map((p) => xy(p).join()).join(' ')

function Filter({ on, dirty }: { on: boolean; dirty?: boolean }) {
  return (
    <svg viewBox="0 0 80 64" aria-hidden="true">
      <rect width="80" height="64" fill={on ? (dirty ? '#7d705a' : '#fff') : 'var(--empty)'} />
      {on && [8, 20, 32, 44, 56, 68].map((x) => <path key={x} d={`M${x} 6l6 26l-6 26`} fill="none" stroke={dirty ? '#4d4433' : 'var(--copy)'} strokeWidth="4" />)}
      {on && dirty && [[14, 20, 7], [52, 40, 9], [34, 14, 5], [64, 16, 6], [26, 48, 6]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="#4d4433" opacity=".6" />)}
    </svg>
  )
}

function Frame({ scene, t }: { scene: number; t: number }) {
  // How far into the job we are. The last scene runs it back to the start, then forward.
  const d = scene === 0 ? 0 : scene === 1 ? t : scene === 2 ? 5.4 + t : END - (END - 0.5) * (part(t, 0.4, 3.4) - part(t, 4, 6.6))
  const has = (name: string) => d >= EVENTS.find((e) => e[1] === name)![2]
  const count = EVENTS.filter((e) => d >= e[2]).length
  const status = has('Completed') ? 'Completed' : has('Before photo') ? 'In progress' : has('Arrived') ? 'Arrived' : has('On the way') ? 'On the way' : 'Scheduled'
  const shown = scene ? BEST : DAY.versions[Math.min(DAY.versions.length - 1, Math.floor(Math.max(0, t - 1) / (3 / DAY.versions.length)))]
  const over = Math.max(0, (length(DAY.pts, shown) / DAY.exact - 1) * 100).toFixed(1)
  const k = part(d, 1.7, 4.4)
  const [a, b] = [xy(0), xy(BEST[1])]
  const van = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]
  // The map moves in on the first stop for the drive. Pins keep their size.
  const zoom = scene ? part(d, 0.6, 1.8) * (scene === 3 ? 1 - part(t, 6.4, 7) : 1) : 0
  const s = 1 - 0.72 * zoom
  const view = [((a[0] + b[0]) / 2 - W * 0.14) * zoom, ((a[1] + b[1]) / 2 - H * 0.14) * zoom, W * s, H * s]
  const pin = (x: number, y: number) => `translate(${x} ${y}) scale(${s})`
  const signing = part(d, 9.2, 9.8)
  return (
    <div className="day">
      <div className="map">
        <svg viewBox={view.join(' ')} role="img" aria-label="A map with a depot and 12 stops. The route is improved, then a van drives to the first stop.">
          <g className="roads"><path d={`M-300 90H${W + 300}M-300 210H${W + 300}M-300 330H${W + 300}M-60 0V${H}M110 0V${H}M270 0V${H}M430 0V${H}M560 0V${H}M700 0V${H}`} /><path d={`M${-W} ${2 * H - 40}L${2 * W} ${80 - H}`} /></g>
          <polyline points={line(shown)} className="route" style={{ strokeWidth: 5 * s }} />
          {DAY.pts.map(([x, y], i) => i > 0 && <g key={i} transform={pin(x, y)}><circle r="13" className={i === BEST[1] && has('Completed') ? 'done' : ''} /><text y="5" textAnchor="middle" fontSize="14" fontWeight="700" className={i === BEST[1] && has('Completed') ? 'on-done' : ''}>{shown.indexOf(i)}</text></g>)}
          <rect x="-15" y="-15" width="30" height="30" transform={pin(a[0], a[1])} className="depot" />
          <g transform={`${pin(van[0], van[1])} translate(-27 -48)`} className="van">
            <path d="M0 4H34V26H0ZM34 11H45L54 19V26H34Z" /><path d="M38 14H44L49 19H38Z" fill="#fff" stroke="none" /><circle cx="13" cy="27" r="6" /><circle cx="42" cy="27" r="6" />
          </g>
        </svg>
        <p className="say">{scene === 0 ? (over === '0.0' ? 'This route is the best possible.' : `This route is ${over}% longer than the best possible.`) : scene === 3 ? (t < 3.6 ? 'Running the same events backwards.' : 'And forwards again.') : status === 'On the way' ? 'Sam is driving to the first stop.' : status === 'Completed' ? 'Stop 1 is done, and the invoice is out.' : has('Arrived') ? 'Sam is changing the filters.' : 'Ready to go.'}</p>
      </div>
      <div className="phone">
        <p><b>Dana Reyes</b><br />14 Maple Street</p>
        <p className="status">{status}</p>
        {status === 'Scheduled' && <><p>Bring 2 filters, 16×25×1</p><p className={`tap ${d > 0.7 ? 'pressed' : ''}`}>Mark on the way</p></>}
        {status === 'On the way' && <><p className="text">Hi Dana, your Filters Faster tech Sam is on the way. ETA 9:23 AM (~22 min).</p><p className={`tap ${d > 4 ? 'pressed' : ''}`}>I’ve arrived</p></>}
        {has('Arrived') && <>
          <div className="photos"><div><Filter on={has('Before photo')} dirty />Before</div><div><Filter on={has('After photo')} />After</div></div>
          <svg className="signature" viewBox="0 0 160 44" aria-hidden="true"><path d="M4 38H156" /><path className="pen" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - signing} opacity={signing ? 1 : 0} d="M14 30C22 2 34 4 28 22S40 34 48 20s10-4 8 6 12 2 18-8 8 0 8 8 14-2 20-12 8 4 12 8 14-2 26-6" /></svg>
          <p className={`tap ${d > 11 ? 'pressed' : ''}`}>{has('Completed') ? 'Job complete' : 'Finish job'}</p>
        </>}
      </div>
      <dl className="board">
        <div><dt>Job</dt><dd>{status}</dd></div>
        <div><dt>Filters on the truck</dt><dd>{has('Completed') ? 10 : 12}</dd></div>
        <div><dt>Invoice</dt><dd>{has('Completed') ? 'Sent' : 'Not yet'}</dd></div>
      </dl>
      <ol className="events">
        {EVENTS.map(([clock, name], i) => <li key={name} className={i < count ? (i === count - 1 ? 'last' : '') : 'later'}><span>{clock}</span>{name}</li>)}
      </ol>
    </div>
  )
}

export default function Day() {
  return <Film scenes={SCENES} lengths={LENGTHS}>{(scene, t) => <Frame scene={scene} t={t} />}</Film>
}
