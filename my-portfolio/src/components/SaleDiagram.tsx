import { useRef, type ReactNode } from 'react'
import { part, useClock } from '../lib/clock'

// The marketplace, drawn as in our class presentation. Amber is money, green is
// the file, dark is information.
type XY = [number, number]
const INK = '#06231b', GREEN = '#0a6b4f', AMBER = '#e08a00', MINT = '#7fbfa9'

const LENGTH = [0, 4.4, 10.4, 9.6, 5.6]
const CAPTIONS: [from: number, text: string][][] = [
  [[0, 'Money goes through the bank. Files go straight from peer to peer.']],
  [[0, 'The seller tells the bank about a $10 plugin.'], [1.6, 'The bank writes down who has the file.'], [2.4, 'The plugin appears in the catalog.']],
  [[0, 'A buyer finds the plugin and pays. The bank holds the $10.'], [1.8, 'The bank says who has the file.'], [3.4, 'The pieces come straight from the seller.'], [6.6, 'Receipts prove who sent each piece, so the bank pays out.'], [8.8, 'The buyer now has the file too, and can share it.']],
  [[0, 'More buyers arrive, and each pays $10.'], [1.6, 'The list now names two places to download from.'], [3.2, 'Each buyer takes pieces from both at once.'], [7, 'From each sale, the first buyer earns $1 for sending two of every three pieces.']],
  [[0, 'Each sale is copied to a second machine before the bank confirms it.'], [2, 'The bank crashes. Downloads keep going.'], [2.9, 'After 0.9 seconds, a spare has replayed the copy and is the new bank.'], [3.8, 'The buyer sends the receipts there, and the sale finishes.']],
]

const mix = (a: XY, b: XY, k: number): XY => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]

function Box({ x, y, w, h, title, dark, dead, children }: { x: number; y: number; w: number; h: number; title: string; dark?: boolean; dead?: boolean; children?: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={w} height={h} fill={dead ? '#fff' : dark ? INK : '#fff'} stroke={INK} strokeWidth="3" strokeDasharray={dead ? '7 7' : undefined} />
      <text x="12" y="28" fill={dark && !dead ? '#fff' : INK} fontWeight="700">{title}</text>
      {children}
    </g>
  )
}

function Tag({ at, text, fill, w }: { at: XY; text: string; fill: string; w?: number }) {
  const width = w ?? text.length * 11 + 20
  return (
    <g transform={`translate(${at[0] - width / 2} ${at[1] - 16})`}>
      <rect width={width} height="32" fill={fill} />
      <text x={width / 2} y="23" textAnchor="middle" fill={fill === AMBER ? INK : '#fff'} fontWeight="650">{text}</text>
    </g>
  )
}

// Something on its way from one place to another.
function Going({ t, from, to, a, b, ...tag }: { t: number; from: XY; to: XY; a: number; b: number; text: string; fill: string }) {
  if (t <= a || t >= b) return null
  return <><line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={tag.fill} strokeWidth="3" /><Tag at={mix(from, to, part(t, a, b))} {...tag} /></>
}

const SELLER: XY = [85, 250], BUYER: XY = [515, 250], BANK_L: XY = [235, 132], BANK_R: XY = [365, 132]
const piece = (x: number, y: number, fill: string, key?: string) => <rect key={key} x={x} y={y} width="30" height="20" fill={fill} />
const pieces = (count: number, fill: string) => [0, 1, 2].map((i) => <g key={i}>{piece(14 + i * 42, 54, i < count ? fill : '#dcebf5')}</g>)
// Which of the two sends each piece to each new buyer: 0 the seller, 1 the first buyer.
const FROM = [[1, 0, 1], [0, 1, 1], [1, 1, 0]]

export default function SaleDiagram({ step }: { step: number }) {
  const root = useRef<HTMLDivElement>(null)
  const { t, playing, toggle } = useClock(root, step, LENGTH[step])
  const caption = CAPTIONS[step].filter(([from]) => from <= t).at(-1)![1]
  const crash = step === 4
  const down = crash && t >= 2, spare = crash && t >= 2.9
  const listed = step !== 1 || t >= 1.6
  const inCatalog = step !== 1 || t >= 3.8
  const got = step < 2 ? 0 : step === 2 ? [4.4, 5.4, 6.4].filter((x) => t >= x).length : crash ? Math.min(3, Math.floor(t / 1.2)) : 3
  const shares = step === 3 || (step === 2 && t >= 9)
  const people = [listed && 'Seller', shares && 'Buyer'].filter(Boolean) as string[]

  return (
    <div className="diagram" ref={root}>
      <svg viewBox="0 0 600 496" role="img" aria-label={CAPTIONS[step].map((c) => c[1]).join(' ')}>
        {step === 0 && <>
          <g stroke={AMBER} strokeWidth="4"><path d={`M${SELLER} L${BANK_L} M${BUYER} L${BANK_R}`} /></g>
          <path d="M160 298 H440" stroke={GREEN} strokeWidth="8" />
          <text x="300" y="281" textAnchor="middle" fontWeight="600">Pieces of the file</text>
          <text x="78" y="212" fontWeight="600">Money</text><text x="466" y="212" fontWeight="600">Money</text>
        </>}
        {(step === 0 || crash) && !down && <path d="M150 66 H195" stroke={INK} strokeWidth="4" />}
        {step < 4 && <path d="M405 66 H450" stroke={INK} strokeWidth="4" />}

        {(step === 0 || crash) && (
          <Box x={10} y={14} w={140} h={104} title="Log copy">
            {[0, 1, 2].map((i) => (step === 0 || t >= 0.6 + i * 0.6) && <rect key={i} x="12" y={44 + i * 18} width={100 - i * 14} height="9" fill={MINT} />)}
          </Box>
        )}
        <Box x={195} y={14} w={210} h={118} title={down ? 'Bank, crashed' : 'Bank'} dark dead={down}>
          {!down && <>
            <text x="12" y="58" fill="#fff" fontSize="18">Has the file:</text>
            {people.map((p, i) => <g key={p} transform={`translate(${12 + i * 92} 70)`}><rect width="84" height="32" fill={i ? MINT : '#fff'} /><text x="42" y="23" textAnchor="middle" fill={INK} fontWeight="600">{p}</text></g>)}
          </>}
        </Box>
        {crash
          ? <Box x={450} y={14} w={140} h={104} title={spare ? 'New bank' : 'Spare'} dark={spare}>
              {[0, 1, 2].map((i) => t >= 2.3 + i * 0.3 && <rect key={i} x="12" y={44 + i * 18} width={100 - i * 14} height="9" fill={MINT} />)}
            </Box>
          : <Box x={450} y={14} w={140} h={104} title="Catalog">
              {inCatalog && <text x="12" y="62">Plugin<tspan x="12" dy="28" fontWeight="700">$10</tspan></text>}
            </Box>}

        <Box x={10} y={250} w={150} h={96} title="Seller">{pieces(3, GREEN)}</Box>
        {step !== 1 && <Box x={440} y={250} w={150} h={96} title={shares ? 'First buyer' : 'Buyer'}>{pieces(got, shares ? MINT : GREEN)}</Box>}

        {step === 1 && <>
          <Going t={t} a={0.2} b={1.6} from={SELLER} to={BANK_L} text="Plugin, $10" fill={INK} />
          <Going t={t} a={2.4} b={3.8} from={[300, 66]} to={[520, 66]} text="Plugin, $10" fill={GREEN} />
        </>}

        {step === 2 && <>
          <Going t={t} a={0.3} b={1.7} from={BUYER} to={BANK_R} text="$10" fill={AMBER} />
          <Going t={t} a={1.9} b={3.3} from={BANK_R} to={BUYER} text="Seller" fill={INK} />
          {t > 3.4 && t < 6.4 && <path d="M160 314 H440" stroke={GREEN} strokeWidth="3" />}
          {[0, 1, 2].map((i) => t > 3.4 + i && t < 4.4 + i && piece(160 + 250 * part(t, 3.4 + i, 4.4 + i), 304, GREEN, `${i}`))}
          <Going t={t} a={6.7} b={8.6} from={BANK_L} to={SELLER} text="$9.50" fill={AMBER} />
          {t > 7 && <Tag at={[300, 176]} text="Bank keeps $0.50" fill={AMBER} w={186} />}
        </>}

        {step === 3 && FROM.map((senders, b) => {
          const x = 125 + b * 125
          const top: XY = [x + 50, 412]
          return (
            <g key={b}>
              <Box x={x} y={412} w={106} h={80} title={`Buyer ${b + 2}`}>
                {senders.map((s, i) => <rect key={i} x={10 + i * 30} y="44" width="25" height="20" fill={t >= 4.2 + i ? (s ? MINT : GREEN) : '#dcebf5'} />)}
              </Box>
              <Going t={t} a={0.2} b={1.5} from={top} to={[260 + b * 40, 132]} text="$10" fill={AMBER} />
              <Going t={t} a={1.7} b={3.1} from={[260 + b * 40, 132]} to={top} text="List" fill={INK} />
              {senders.map((s, i) => {
                if (t <= 3.2 + i || t >= 4.2 + i) return null
                // Along the gap below the two senders, then down into the buyer.
                const px = mix([s ? 470 : 100, 0], [x + 10 + i * 30, 0], part(t, 3.2 + i, 3.9 + i))[0]
                const py = 368 + 88 * part(t, 3.9 + i, 4.2 + i)
                return piece(px, py, s ? MINT : GREEN, `${i}`)
              })}
            </g>
          )
        })}
        {step === 3 && <>
          <Going t={t} a={7.1} b={9.4} from={BANK_L} to={SELLER} text="$8.50" fill={AMBER} />
          <Going t={t} a={7.1} b={9.4} from={BANK_R} to={BUYER} text="$1" fill={AMBER} />
          {t > 7.4 && <Tag at={[300, 176]} text="Bank keeps $0.50" fill={AMBER} w={186} />}
        </>}

        {crash && <>
          {!down && [0, 1, 2].map((i) => t > i * 0.6 && t < 0.6 + i * 0.6 && <rect key={i} x={200 - 80 * part(t, i * 0.6, 0.6 + i * 0.6)} y="60" width="30" height="12" fill={MINT} />)}
          {down && !spare && <><path d="M80 118 Q300 245 520 118" fill="none" stroke={INK} strokeWidth="3" />
            {[0, 1, 2].map((i) => { const k = part(t, 2 + i * 0.15, 2.4 + i * 0.25); return k > 0 && k < 1 && <rect key={i} x={80 + 440 * k - 15} y={118 + 254 * k * (1 - k) - 6} width="30" height="12" fill={GREEN} /> })}</>}
          {t < 3.6 && <path d="M160 314 H440" stroke={GREEN} strokeWidth="3" />}
          {[0, 1, 2].map((i) => t > i * 1.2 && t < 1.2 + i * 1.2 && piece(160 + 250 * part(t, i * 1.2, 1.2 + i * 1.2), 304, GREEN, `${i}`))}
          <Going t={t} a={3.8} b={5.3} from={BUYER} to={[520, 118]} text="Receipts" fill={INK} />
        </>}
      </svg>
      <div className="caption">
        <p>{caption}</p>
        {step > 0 && <button type="button" className="btn" onClick={toggle}>{playing ? 'Pause' : 'Play'}</button>}
      </div>
    </div>
  )
}
