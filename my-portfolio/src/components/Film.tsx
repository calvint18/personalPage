import { useRef, type ReactNode } from 'react'
import { useFilm } from '../lib/film'

export type Scene = { heading: string; text: string }

// A picture that plays through its scenes, beside the text for each one.
export default function Film({ scenes, lengths, children }: { scenes: Scene[]; lengths: number[]; children: (scene: number, t: number) => ReactNode }) {
  const stage = useRef<HTMLDivElement>(null)
  const { scene, t, go } = useFilm(stage, lengths)
  return (
    <div className="film">
      <div className="film-stage" ref={stage}>{children(scene, t)}</div>
      <ol className="film-steps">
        {scenes.map((s, i) => (
          <li key={s.heading} className={i === scene ? 'now' : ''} aria-current={i === scene ? 'step' : undefined}>
            <span className="bar"><i style={{ transform: `scaleX(${i === scene ? t / lengths[i] : 0})` }} /></span>
            <h3><button type="button" onClick={() => go(i)}>{s.heading}</button></h3>
            <p>{s.text}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}
