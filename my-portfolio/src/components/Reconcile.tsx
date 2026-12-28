import { useRef } from 'react'
import { part, useClock } from '../lib/clock'

// Files leave one system for another. One never arrives, and the check finds it.
const FILES = 24, LOST = 14, COLS = 6
const spot = (i: number) => [(i % COLS) * 34, 44 + Math.floor(i / COLS) * 34]

export default function Reconcile() {
  const root = useRef<HTMLDivElement>(null)
  const { t, playing, toggle } = useClock(root, 0, 6, 3)
  const checked = t > 4.6
  return (
    <div className="diagram reconcile" ref={root}>
      <svg viewBox="0 0 600 190" role="img" aria-label="24 files are exported, 23 arrive, and the check flags the missing one">
        <text x="0" y="22" fontWeight="650">Exported</text><text x="400" y="22" fontWeight="650">Arrived</text>
        {Array.from({ length: FILES }, (_, i) => {
          const [x, y] = spot(i)
          const k = part(t, 0.4 + i * 0.13, 1.4 + i * 0.13)
          const lost = i === LOST
          return (
            <g key={i}>
              <rect x={x} y={y} width="26" height="26" fill={lost && checked ? '#e08a00' : '#7fbfa9'} />
              {lost
                ? <>{k > 0 && k < 0.5 && <rect x={x + 400 * k} y={y} width="26" height="26" fill="#0a6b4f" opacity={1 - k * 2} />}
                    {checked && <rect x={x + 402} y={y + 2} width="22" height="22" fill="none" stroke="#e08a00" strokeWidth="4" />}</>
                : k > 0 && <rect x={x + 400 * k} y={y} width="26" height="26" fill="#0a6b4f" />}
            </g>
          )
        })}
      </svg>
      <div className="caption"><p>{checked ? '24 exported, 23 arrived. One file is missing.' : 'Files move to long-term storage.'}</p><button type="button" className="btn" onClick={toggle}>{playing ? 'Pause' : 'Play'}</button></div>
    </div>
  )
}
