import type { ReactNode } from 'react'
import { part } from '../lib/clock'
import Film, { type Scene } from './Film'

// The marketplace: money, pieces of the file, and information each have a colour.
type XY = [number, number]
const INK = 'var(--ink)', FILE = 'var(--file)', MONEY = 'var(--money)', COPY = 'var(--copy)', EMPTY = 'var(--empty)'
const LENGTHS = [5.5, 11.5, 12.5, 12.5]
const SCENES: Scene[] = [
  { heading: 'A seller lists a file', text: 'The file is cut into pieces, and the bank stores a fingerprint of each one, so nobody can pass off bad data. The bank never touches the file itself.' },
  { heading: 'The first buyer', text: 'The bank holds the $10 until the buyer hands in signed receipts. The seller sent every piece, so the seller gets $9.50.' },
  { heading: 'Three more buyers', text: 'Now two people can send pieces. Three sales bring in $30: $25.50 for the seller, $3 for the first buyer and $1.50 for the bank.' },
  { heading: 'The bank crashes', text: 'A watchdog checks the bank ten times a second. After five misses it starts the spare from the copied log. That takes about 0.9 seconds, and no confirmed sale is lost.' },
]
const CAPTIONS: [from: number, text: string][][] = [
  [[0, 'The seller lists a $10 plugin.'], [2, 'The bank records who has the file.'], [2.6, 'The plugin appears in the catalog.']],
  [[0, 'A buyer pays $10, and the bank holds it.'], [2, 'The bank says who has the file.'], [3.6, 'The pieces come straight from the seller.'], [6.9, 'Receipts go in, and the bank pays out.'], [9.4, 'The buyer can now share the file too.']],
  [[0, 'Three buyers pay $10 each.'], [1.8, 'The bank tells them who has the file.'], [3.4, 'Each buyer takes pieces from both.'], [7.4, 'The bank pays everyone who sent a piece.'], [9.8, 'All $30 is accounted for.']],
  [[0, 'Every sale is copied to a second machine first.'], [2.4, 'The bank crashes. Downloads keep going.'], [2.9, 'The watchdog counts five missed checks.'], [4.6, 'The spare replays the copied log.'], [5.8, 'The spare is the bank now.'], [7.8, 'It takes the old bank’s place.'], [9.6, 'I start a fresh spare, ready for the next crash.']],
]

const mix = (a: XY, b: XY, k: number): XY => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]

function Box({ x, y, w, h, title, dark, dead, opacity, children }: { x: number; y: number; w: number; h: number; title: string; dark?: boolean; dead?: boolean; opacity?: number; children?: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <rect width={w} height={h} fill={dark && !dead ? INK : '#fff'} stroke={INK} strokeWidth="3" strokeDasharray={dead ? '7 7' : undefined} />
      <text x="12" y="28" fill={dark && !dead ? '#fff' : INK} fontWeight="700">{title}</text>
      {children}
    </g>
  )
}

function Tag({ at, text, fill }: { at: XY; text: string; fill: string }) {
  const width = text.length * 11 + 20
  return (
    <g transform={`translate(${at[0] - width / 2} ${at[1] - 16})`}>
      <rect width={width} height="32" fill={fill} />
      <text x={width / 2} y="23" textAnchor="middle" fill={fill === MONEY ? INK : '#fff'} fontWeight="650">{text}</text>
    </g>
  )
}

// Something on its way from one place to another.
function Going({ t, from, to, a, b, text, fill }: { t: number; from: XY; to: XY; a: number; b: number; text: string; fill: string }) {
  if (t <= a || t >= b) return null
  return <><line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={fill} strokeWidth="3" /><Tag at={mix(from, to, part(t, a, b))} text={text} fill={fill} /></>
}

const piece = (x: number, y: number, fill: string, key?: string | number) => <rect key={key} x={x} y={y} width="30" height="20" fill={fill} />
const pieces = (count: number, fill: string) => [0, 1, 2].map((i) => piece(14 + i * 42, 54, i < count ? fill : EMPTY, i))
const log = (from: number) => [0, 1, 2].map((i) => <rect key={i} x="12" y={from + i * 15} width={100 - i * 14} height="8" fill={COPY} />)
// Which of the two sends each piece to each new buyer: 0 the seller, 1 the first buyer.
const FROM = [[1, 0, 1], [0, 1, 1], [1, 1, 0]]

function Known({ people }: { people: string[] }) {
  return <>
    <text x="12" y="58" fill="#fff" fontSize="18">Has the file:</text>
    {people.map((p, i) => <g key={p} transform={`translate(${12 + i * 92} 70)`}><rect width="84" height="32" fill={i ? COPY : '#fff'} /><text x="42" y="23" textAnchor="middle" fill={INK} fontWeight="600">{p}</text></g>)}
  </>
}

function Sale({ scene, t }: { scene: number; t: number }) {
  const many = scene === 2
  const low = many ? 212 : 250
  const seller: XY = [85, low], buyer: XY = [515, low], left: XY = [235, 132], right: XY = [365, 132]
  const got = scene === 0 ? 0 : many ? 3 : [4.6, 5.6, 6.6].filter((x) => t >= x).length
  const shares = many || (scene === 1 && t >= 9.4)
  const people = [(scene > 0 || t >= 2) && 'Seller', shares && 'Buyer'].filter(Boolean) as string[]
  return <>
    <path d="M405 66 H450" stroke={INK} strokeWidth="4" />
    <Box x={195} y={14} w={210} h={118} title="Bank" dark><Known people={people} /></Box>
    <Box x={450} y={14} w={140} h={104} title="Catalog">
      {(scene > 0 || t >= 4) && <text x="12" y="62">Plugin<tspan x="12" dy="28" fontWeight="700">$10</tspan></text>}
    </Box>
    <Box x={10} y={low} w={150} h={96} title="Seller">{pieces(3, FILE)}</Box>
    {scene > 0 && <Box x={440} y={low} w={150} h={96} title={shares ? 'First buyer' : 'Buyer'}>{pieces(got, shares ? COPY : FILE)}</Box>}

    {scene === 0 && <>
      <Going t={t} a={0.3} b={2} from={seller} to={left} text="Plugin, $10" fill={INK} />
      <Going t={t} a={2.6} b={4} from={[428, 66]} to={[520, 66]} text="Plugin" fill={FILE} />
    </>}

    {scene === 1 && <>
      <Going t={t} a={0.3} b={1.9} from={buyer} to={right} text="$10" fill={MONEY} />
      <Going t={t} a={2} b={3.5} from={right} to={buyer} text="Seller" fill={INK} />
      {t > 3.6 && t < 6.6 && <path d={`M160 ${low + 64} H440`} stroke={FILE} strokeWidth="3" />}
      {[0, 1, 2].map((i) => t > 3.6 + i && t < 4.6 + i && piece(160 + 250 * part(t, 3.6 + i, 4.6 + i), low + 54, FILE, i))}
      <Going t={t} a={6.8} b={7.8} from={buyer} to={right} text="Receipts" fill={INK} />
      <Going t={t} a={7.8} b={9.4} from={left} to={seller} text="$9.50" fill={MONEY} />
    </>}

    {many && FROM.map((senders, b) => {
      const x = 97 + b * 150
      const top: XY = [x + 53, 352], bank: XY = [255 + b * 45, 132]
      return (
        <g key={b}>
          <Box x={x} y={352} w={106} h={78} title={`Buyer ${b + 2}`}>
            {senders.map((s, i) => <rect key={i} x={10 + i * 30} y="44" width="25" height="20" fill={t >= 4.4 + i ? (s ? COPY : FILE) : EMPTY} />)}
          </Box>
          <Going t={t} a={0.2} b={1.7} from={top} to={bank} text="$10" fill={MONEY} />
          <Going t={t} a={1.8} b={3.3} from={bank} to={top} text="List" fill={INK} />
          {senders.map((s, i) => {
            if (t <= 3.4 + i || t >= 4.4 + i) return null
            const px = mix([s ? 470 : 100, 0], [x + 10 + i * 30, 0], part(t, 3.4 + i, 4.1 + i))[0]
            return piece(px, 318 + 78 * part(t, 4.1 + i, 4.4 + i), s ? COPY : FILE, i)
          })}
        </g>
      )
    })}
    {many && <>
      <Going t={t} a={7.4} b={9.4} from={left} to={seller} text="$25.50" fill={MONEY} />
      <Going t={t} a={7.4} b={9.4} from={right} to={buyer} text="$3" fill={MONEY} />
    </>}
  </>
}

function Crash({ t }: { t: number }) {
  const dead = t >= 2.4, live = t >= 5.8
  const missed = [2.9, 3.2, 3.5, 3.8, 4.1].filter((x) => t >= x).length
  const swap = part(t, 7.8, 9.2)
  const got = t > 9.6 ? 0 : Math.min(3, Math.floor(t / 1.7))
  // The spare's box grows into the bank's place, then a new spare arrives.
  const fresh = part(t, 9.6, 10.8)
  const probing = t < 2.4 || t > 11
  const watch = (misses: number) => <>
    <text x="12" y="56" fontSize="17">Watchdog</text>
    {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={12 + i * 23} y="70" width="17" height="17" fill={i < misses ? MONEY : FILE} />)}
  </>
  return <>
    {(!dead || swap === 1) && <path d="M150 66 H195" stroke={INK} strokeWidth="4" />}
    <Box x={10} y={14} w={140} h={104} title="Log copy">{log(48)}</Box>
    {!dead && [0, 1, 2].map((i) => t > i * 0.7 && t < 0.7 + i * 0.7 && <rect key={i} x={200 - 80 * part(t, i * 0.7, 0.7 + i * 0.7)} y="60" width="30" height="12" fill={COPY} />)}

    {/* The bank: alive, then crashed, then gone */}
    {swap < 1 && <Box x={195} y={14 + 60 * swap} w={210} h={118} title={dead ? 'Bank, crashed' : 'Bank'} dark dead={dead} opacity={1 - swap}>{!dead && <Known people={['Seller']} />}</Box>}

    {/* The spare, which becomes the bank and moves into its place */}
    {!live
      ? <Box x={450} y={14} w={140} h={104} title="Spare">{t < 4.6 ? watch(missed) : [0, 1, 2].map((i) => t >= 4.9 + i * 0.3 && <rect key={i} x="12" y={48 + i * 15} width={100 - i * 14} height="8" fill={COPY} />)}</Box>
      : <Box x={450 - 255 * swap} y={14} w={140 + 70 * swap} h={104 + 14 * swap} title={swap < 1 ? 'New bank' : 'Bank'} dark>{swap === 1 ? <Known people={['Seller']} /> : swap === 0 && log(48)}</Box>}
    {fresh > 0 && <Box x={450 + 160 * (1 - fresh)} y={14} w={140} h={104} title="Spare">{watch(0)}</Box>}

    {/* The watchdog's checks */}
    {probing && [0, 1, 2, 3, 4].map((i) => { const k = ((t * 1.8 + i / 5) % 1); return i < 1 && <circle key={i} cx={450 - 45 * (k < 0.5 ? k * 2 : 2 - k * 2)} cy="92" r="6" fill={FILE} /> })}
    {dead && missed < 5 && <circle cx={450 - 45 * ((t * 3.3) % 1)} cy="92" r="6" fill={MONEY} />}

    {/* The copied log goes to the spare */}
    {t > 4.3 && t < 5.8 && <><path d="M80 118 Q300 235 520 118" fill="none" stroke={INK} strokeWidth="3" />
      {[0, 1, 2].map((i) => { const k = part(t, 4.3 + i * 0.25, 5 + i * 0.35); return k > 0 && k < 1 && <rect key={i} x={65 + 440 * k} y={112 + 234 * k * (1 - k)} width="30" height="12" fill={COPY} /> })}</>}

    {/* Meanwhile, the download goes on */}
    <Box x={10} y={250} w={150} h={96} title="Seller">{pieces(3, FILE)}</Box>
    <Box x={440} y={250} w={150} h={96} title="Buyer">{pieces(got, FILE)}</Box>
    {t < 5.1 && <path d="M160 314 H440" stroke={FILE} strokeWidth="3" />}
    {[0, 1, 2].map((i) => t > i * 1.7 && t < 1.7 + i * 1.7 && piece(160 + 250 * part(t, i * 1.7, 1.7 + i * 1.7), 304, FILE, i))}
    <Going t={t} a={6.1} b={7.6} from={[515, 250]} to={[520, 118]} text="Receipts" fill={INK} />
  </>
}

// Where the money of these sales ends up. The parts always add up to what came in.
function Ledger({ scene, t }: { scene: number; t: number }) {
  if (scene === 3) return <div className="ledger"><b>Back in about 0.9 seconds</b><dl><div><dt>Confirmed sales lost</dt><dd>0</dd></div></dl></div>
  const rows: [string, number][] = scene === 1 ? [['Seller', 9.5], ['Bank', 0.5]] : scene === 2 ? [['Seller', 25.5], ['First buyer', 3], ['Bank', 1.5]] : [['Owner', 8], ['Whoever sent the pieces', 1.5], ['Bank', 0.5]]
  const paid = scene === 1 ? part(t, 8, 9.4) : scene === 2 ? part(t, 7.4, 9.4) : 1
  const held = scene === 1 ? 10 * +(t >= 1.9) : 30 * +(t >= 1.7)
  const title = scene === 1 || scene === 2 ? (paid < 1 ? `The bank is holding $${(held * (1 - paid)).toFixed(2)}` : `$${held.toFixed(2)} in, $${held.toFixed(2)} out`) : 'How each $10 is split'
  return (
    <div className="ledger">
      <b>{title}</b>
      <dl>{rows.map(([who, amount]) => <div key={who}><dt>{who}</dt><dd>${(amount * paid).toFixed(2)}</dd></div>)}</dl>
    </div>
  )
}

export default function Market() {
  return (
    <Film scenes={SCENES} lengths={LENGTHS}>
      {(scene, t) => (
        <div className="market">
          <svg viewBox={scene === 2 ? '0 0 600 436' : '0 0 600 360'} role="img" aria-label={CAPTIONS[scene].map((c) => c[1]).join(' ')}>
            {scene === 3 ? <Crash t={t} /> : <Sale scene={scene} t={t} />}
          </svg>
          <p className="say">{CAPTIONS[scene].filter(([from]) => from <= t).at(-1)![1]}</p>
          <Ledger scene={scene} t={t} />
        </div>
      )}
    </Film>
  )
}
