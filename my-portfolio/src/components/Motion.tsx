import { toggleMoving, useMoving } from '../lib/film'

export default function Motion() {
  const on = useMoving()
  const label = on ? 'Stop the animations' : 'Start the animations'
  return (
    <button type="button" className="motion" onClick={toggleMoving} aria-label={label} title={label}>
      <svg viewBox="0 0 16 16" aria-hidden="true"><path d={on ? 'M3 2h3.5v12H3zM9.500 2H13v12H9.500z' : 'M4 2l10 6-10 6z'} fill="currentColor" /></svg>
    </button>
  )
}
