import { useRef } from 'react'
import { part } from '../lib/clock'
import { useFilm } from '../lib/film'

// Several collectors export at once, and one central manager ingests. The check
// compares the two sides collector by collector.
const LENGTHS = [13]
const COLLECTORS = 4, FILES = 6, LOST = { row: 2, file: 3 }
const SPEED = [0.62, 0.5, 0.7, 0.55] // seconds between a collector's files
const TRIP = 1.5
const ROW = 98

export default function Collectors() {
  const root = useRef<HTMLDivElement>(null)
  const { t } = useFilm(root, LENGTHS)
  const checked = (row: number) => t > 6.6 + row * 0.7
  const found = checked(LOST.row)
  const file = (x: number, y: number, fill: string, opacity = 1) => <rect x={x} y={y} width="17" height="22" fill={fill} opacity={opacity} />
  const say = t < 6.2 ? 'Collectors export their files, all at the same time.' : !found ? 'The check compares both sides, one collector at a time.' : 'Collector 3 sent 6 files and 5 arrived. Now someone knows which one to send again.'
  return (
    <div className="collectors" ref={root}>
      <svg viewBox="0 0 680 424" role="img" aria-label="Four collectors export files to one central manager. One file from collector 3 never arrives, and the check flags it.">
        <text x="0" y="20" fontWeight="700">Collectors export</text>
        <text x="440" y="20" fontWeight="700">Central manager ingests</text>
        <rect x="440" y="34" width="238" height="388" fill="var(--ink)" />
        {Array.from({ length: COLLECTORS }, (_, r) => {
          const y = 34 + r * ROW
          const bad = r === LOST.row
          const arrived = Array.from({ length: FILES }, (_, f) => f).filter((f) => !(bad && f === LOST.file) && t >= 0.4 + f * SPEED[r] + TRIP).length
          const mid = y + 47
          return (
            <g key={r}>
              <path d={`M200 ${mid} H440`} stroke={bad && found ? 'var(--money)' : 'var(--ink)'} strokeWidth="2.5" strokeDasharray={bad && found ? '6 7' : undefined} />
              <rect x="1.5" y={y + 1.5} width="198" height="91" fill="#fff" stroke="var(--ink)" strokeWidth="3" />
              <text x="14" y={y + 32} fontWeight="650">{`Collector ${r + 1}`}</text>
              <text x="456" y={y + 32} fill="#fff" fontWeight="600">{`From ${r + 1}`}</text>
              <text x="664" y={y + 32} textAnchor="end" fill={bad && checked(r) ? 'var(--money)' : '#fff'} fontWeight="700">{checked(r) ? `${arrived} of ${FILES}` : arrived}</text>
              {Array.from({ length: FILES }, (_, f) => {
                const go = 0.4 + f * SPEED[r]
                const k = part(t, go, go + TRIP)
                const lost = bad && f === LOST.file
                const x0 = 14 + f * 28, x1 = 456 + f * 35
                return (
                  <g key={f}>
                    {file(x0, y + 52, lost && found ? 'var(--money)' : 'var(--copy)')}
                    {k < 1 && file(x1, y + 52, '#fff', 0.16)}
                    {lost && k === 1 && (found ? <rect x={x1 + 1.5} y={y + 53.5} width="14" height="19" fill="none" stroke="var(--money)" strokeWidth="3" /> : file(x1, y + 52, '#fff', 0.16))}
                    {lost ? k > 0 && k < 0.55 && file(x0 + (x1 - x0) * k, y + 36 + 60 * Math.max(0, k - 0.35), 'var(--file)', Math.min(1, (0.55 - k) * 6)) : k > 0 && file(x0 + (x1 - x0) * k, y + 52 - 16 * Math.sin(Math.PI * k), k === 1 ? '#fff' : 'var(--file)')}
                  </g>
                )
              })}
            </g>
          )
        })}
      </svg>
      <p className="say">{say}</p>
    </div>
  )
}
