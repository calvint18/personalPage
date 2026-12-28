import { useRef, useState } from 'react'
import { useClock } from '../lib/clock'
import RouteDemo from './RouteDemo'

// One made-up filter change. As in the real app, the list of events is the job:
// both screens are worked out from it, so any moment can be shown again.
const EVENTS = [
  ['8:02', 'Scheduled'], ['9:01', 'On the way'], ['9:23', 'Arrived'], ['9:26', 'Before photo'],
  ['9:34', 'After photo'], ['9:36', 'Signed'], ['9:37', 'Completed'],
]
const LENGTH = [0, 6.5, 6.5, 0]

function replay(count: number) {
  const past = EVENTS.slice(0, count).map((e) => e[1])
  const has = (e: string) => past.includes(e)
  return {
    status: has('Completed') ? 'Completed' : has('Before photo') ? 'In progress' : has('Arrived') ? 'Arrived' : has('On the way') ? 'On the way' : 'Scheduled',
    before: has('Before photo'), after: has('After photo'), signed: has('Signed'), done: has('Completed'),
  }
}

export default function JobDay({ step }: { step: number }) {
  return step === 0 ? <RouteDemo /> : <Screens step={step} />
}

function Screens({ step }: { step: number }) {
  const root = useRef<HTMLDivElement>(null)
  const { t, playing, toggle } = useClock(root, step, LENGTH[step])
  const [chosen, setChosen] = useState(EVENTS.length)
  const count = step === 1 ? (t < 1.8 ? 1 : t < 5.6 ? 2 : 3) : step === 2 ? 3 + Math.min(4, Math.floor(t / 1.4)) : chosen
  const job = replay(count)
  return (
    <div className="screens" ref={root}>
      <div className="phone">
        <p><b>Dana Reyes</b><br />14 Maple Street</p>
        <p className="status">{job.status}</p>
        {job.status === 'Scheduled' && <><p>Bring 2 filters, 16×25×1</p><p className={`tap ${step === 1 && t > 1.3 ? 'pressed' : ''}`}>Mark on the way</p></>}
        {job.status === 'On the way' && <><p className="text">Hi Dana, your Filters Faster tech Sam is on the way. ETA 9:23 AM (~22 min).</p><p className={`tap ${step === 1 && t > 5.1 ? 'pressed' : ''}`}>I’ve arrived</p></>}
        {!['Scheduled', 'On the way'].includes(job.status) && <>
          <div className="photos"><Filter label="Before" on={job.before} dirty /><Filter label="After" on={job.after} /></div>
          <svg className="signature" viewBox="0 0 160 44" aria-hidden="true"><path d="M4 38H156" />{job.signed && <path className="ink" d="M14 30C22 2 34 4 28 22S40 34 48 20s10-4 8 6 12 2 18-8 8 0 8 8 14-2 20-12 8 4 12 8 14-2 26-6" />}</svg>
          {job.done && <p><b>Job complete.</b></p>}
        </>}
      </div>
      <div className="office">
        {step < 3 ? <>
          <p><b>Office</b></p>
          <dl>
            <div><dt>Dana Reyes</dt><dd key={job.status} className="new">{job.status}</dd></div>
            <div className="other"><dt>Lee Park</dt><dd>Scheduled</dd></div>
            <div><dt>Filters on Sam’s truck</dt><dd key={`f${job.done}`} className={job.done ? 'new' : ''}>{job.done ? 10 : 12}</dd></div>
            <div><dt>Invoice</dt><dd key={`i${job.done}`} className={job.done ? 'new' : ''}>{job.done ? 'Sent' : 'Not yet'}</dd></div>
          </dl>
          <button type="button" className="btn" onClick={toggle}>{playing ? 'Pause' : 'Play'}</button>
        </> : <>
          <label htmlFor="replay"><b>Drag to replay the job</b></label>
          <input id="replay" type="range" min="1" max={EVENTS.length} value={chosen} aria-valuetext={EVENTS[chosen - 1].join(', ')} onChange={(e) => setChosen(+e.target.value)} />
          <ol>{EVENTS.map(([time, name], i) => <li key={name} className={i < count ? '' : 'later'}><span>{time}</span>{name}</li>)}</ol>
        </>}
      </div>
    </div>
  )
}

function Filter({ label, on, dirty }: { label: string; on: boolean; dirty?: boolean }) {
  return (
    <div>
      <svg viewBox="0 0 60 60" aria-hidden="true">
        <rect width="60" height="60" fill={on ? (dirty ? '#8d7f66' : '#fff') : '#dcebf5'} />
        {on && [10, 20, 30, 40, 50].map((x) => <path key={x} d={`M${x} 6V54`} stroke={dirty ? '#5b503c' : '#7fbfa9'} strokeWidth="4" />)}
      </svg>
      {label}
    </div>
  )
}
