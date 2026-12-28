import { useRef } from 'react'
import { useFilm } from '../lib/film'

// The old and new load times at their real length, over and over.
const LENGTHS = [11]
export default function LoadRace() {
  const root = useRef<HTMLDivElement>(null)
  const { t } = useFilm(root, LENGTHS)
  return (
    <div className="race" ref={root}>
      {([['Before', 9.0], ['After', 0.4]] as const).map(([name, seconds]) => (
        <div className="lane" key={name}>
          <span>{name}</span>
          <div><i style={{ transform: `scaleX(${Math.min(1, t / seconds)})` }} /></div>
          <span>{Math.min(t, seconds).toFixed(1)} s</span>
        </div>
      ))}
    </div>
  )
}
