import { useCallback, useEffect, useRef, useState } from 'react'
import { H, improvableDay, length, newDay, solve, W, type Point } from '../lib/route'

export default function RouteDemo() {
  const [day, setDay] = useState(() => solve(newDay(76)))
  const [shown, setShown] = useState(0)
  const [seen, setSeen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const drag = useRef<number | null>(null)
  const last = day.versions.length - 1

  useEffect(() => {
    const o = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.6 })
    o.observe(root.current!)
    return () => o.disconnect()
  }, [])
  useEffect(() => {
    if (!seen || shown >= last) return
    const t = setTimeout(() => setShown(shown + 1), shown ? 550 : 1100)
    return () => clearTimeout(t)
  }, [seen, shown, last])

  const move = useCallback((e: React.PointerEvent<SVGSVGElement>) => {
    if (drag.current === null) return
    const box = e.currentTarget.getBoundingClientRect()
    const p: Point = [
      Math.max(16, Math.min(W - 16, ((e.clientX - box.left) / box.width) * W)),
      Math.max(16, Math.min(H - 16, ((e.clientY - box.top) / box.height) * H)),
    ]
    const d = solve(day.pts.map((q, i) => (i === drag.current ? p : q)))
    setDay(d)
    setShown(d.versions.length - 1)
  }, [day])

  const order = day.versions[Math.min(shown, last)]
  const over = (o: number[]) => `${Math.max(0, (length(day.pts, o) / day.exact - 1) * 100).toFixed(1)}%`
  return (
    <div className="demo" ref={root}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="A map with a depot, 12 stops and the route between them" onPointerMove={move} onPointerUp={() => { drag.current = null }} onPointerLeave={() => { drag.current = null }}>
        <polyline points={day.versions[0].map((p) => day.pts[p].join()).join(' ')} className="quick" />
        <polyline points={order.map((p) => day.pts[p].join()).join(' ')} className="route" />
        {day.pts.map(([x, y], i) => i
          ? <circle key={i} cx={x} cy={y} r="11" onPointerDown={(e) => { drag.current = i; e.preventDefault() }} />
          : <rect key={i} x={x - 13} y={y - 13} width="26" height="26" />)}
      </svg>
      <div className="demo-foot">
        <p>The quick route is {over(day.versions[0])} longer than the best possible. {shown < last ? 'Improving it.' : `The improved one is ${over(order) === '0.0%' ? 'the best possible' : `${over(order)} longer`}.`}</p>
        <button type="button" className="btn" onClick={() => { setDay(improvableDay()); setShown(0) }}>New stops</button>
      </div>
      <p className="note">Drag a stop to replan. This demo leaves out arrival windows and skips days where the quick route is already good.</p>
    </div>
  )
}
