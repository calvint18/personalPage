import { useState } from 'react'

// Plays the old and new load times at their real length.
export default function LoadRace() {
  const [run, setRun] = useState(0)
  return (
    <div className="race">
      <button type="button" className="btn solid" onClick={() => setRun(run + 1)}>{run ? 'Load again' : 'Feel the difference'}</button>
      {[['Before', 9.0], ['After', 0.4]].map(([name, seconds]) => (
        <div className="lane" key={name}>
          <span>{name}</span>
          <div><i key={run} className={run ? 'go' : ''} style={{ animationDuration: `${seconds}s` }} /></div>
          <span>{(seconds as number).toFixed(1)} s</span>
        </div>
      ))}
    </div>
  )
}
