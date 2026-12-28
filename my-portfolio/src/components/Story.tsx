import { useCallback, useRef, useState, type ReactNode } from 'react'
import { useOnScroll } from '../lib/scroll'

export type Step = { heading: string; text: string; more?: ReactNode }

// Text that scrolls past a picture that stays put and changes with each step.
export default function Story({ steps, stage }: { steps: Step[]; stage: (step: number) => ReactNode }) {
  const root = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState(0)
  const move = useCallback((_: DOMRect, vh: number) => {
    const line = vh * (matchMedia('(max-width: 860px)').matches ? 0.8 : 0.5)
    const tops = [...list.current!.children].map((c) => c.getBoundingClientRect().top)
    setStep(Math.max(0, tops.filter((top) => top < line).length - 1))
  }, [])
  useOnScroll(root, move)
  return (
    <div className="proof story" ref={root}>
      <div className="proof-stage">{stage(step)}</div>
      <div className="proof-steps" ref={list}>
        {steps.map((s) => <div key={s.heading}><h3>{s.heading}</h3><p>{s.text}</p>{s.more}</div>)}
      </div>
    </div>
  )
}
