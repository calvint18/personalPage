import { useCallback, useEffect, useRef, useState } from 'react'
import { openMarket, type Level, type Market, type OpenMarket } from '../lib/engine'

const ROWS = 11
const STEPS_A_SECOND = 40
const YOU = 7
const TRADERS = ['', 'Fast market maker', 'Patient market maker', 'Informed trader', 'Trend follower', 'The crowd', 'Big fund', 'You']
const usd = (cents: number) => '$' + (cents / 100).toFixed(2)
const count = (n: number) => n.toLocaleString('en-US')

function blocks(level: Level | undefined, full: number, side: string) {
  if (!level) return ''
  const q = level[2]
  let html = ''
  for (let k = 0; k < q.length; k += 2)
    html += `<i class="${q[k] === YOU ? 'you' : ''}" data-who="${q[k]}" data-shares="${q[k + 1]}" data-place="${k / 2 + 1}" data-side="${side}" style="width:calc(${((q[k + 1] / full) * 100).toFixed(1)}% - 3px)"></i>`
  return html
}

export default function Book() {
  const root = useRef<HTMLDivElement>(null)
  const rows = useRef<HTMLDivElement>(null)
  const tip = useRef<HTMLDivElement>(null)
  const market = useRef<OpenMarket | null>(null)
  const data = useRef<Market | null>(null)
  const center = useRef(0)
  const scale = useRef(0)
  const order = useRef<{ sell: boolean; price: number } | null>(null)
  const pointer = useRef<{ x: number; y: number } | null>(null)
  const [playing, setPlaying] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading')
  const [say, setSay] = useState('Select a price to join the line there with 100 shares.')

  const showTip = useCallback(() => {
    const t = tip.current!
    const p = pointer.current
    const el = p && (document.elementFromPoint(p.x, p.y) as HTMLElement | null)
    if (!p || !el?.dataset.who || !rows.current!.contains(el)) { t.hidden = true; return }
    const { who, shares, place, side } = el.dataset
    const box = root.current!.getBoundingClientRect()
    t.innerHTML = `<b>${TRADERS[+who]}</b><br>${side === 'buy' ? 'Buying' : 'Selling'} ${shares}, ${place === '1' ? 'first in line' : `number ${place} in line`}`
    t.hidden = false
    t.style.transform = `translate(${Math.min(box.width - 200, p.x - box.left + 14)}px, ${p.y - box.top + 18}px)`
  }, [])

  const draw = useCallback(() => {
    const m = market.current
    if (!m) return
    const d = (data.current = m.read())
    const mid = Math.round(d.mid)
    if (Math.abs(mid - center.current) > 2) center.current = mid
    const reach = (ROWS - 1) / 2
    const near = [...d.bids, ...d.asks].filter((l) => Math.abs(l[0] - center.current) <= reach)
    // The longest line nearly fills its side; the scale changes gradually.
    const longest = Math.max(300, ...near.map((l) => l[1])) * 1.08
    const full = (scale.current = scale.current ? Math.max(longest * 0.95, scale.current + (longest - scale.current) * 0.1) : longest)
    ;[...rows.current!.children].forEach((row, i) => {
      const price = center.current + reach - i
      const [buy, button, sell] = row.children as unknown as HTMLElement[]
      buy.innerHTML = blocks(d.bids.find((l) => l[0] === price), full, 'buy')
      sell.innerHTML = blocks(d.asks.find((l) => l[0] === price), full, 'sell')
      if (button.dataset.price !== String(price)) {
        button.dataset.price = String(price)
        button.textContent = (price / 100).toFixed(2)
      }
    })
    const o = order.current
    if (o) {
      const mine = d.mine[0]
      if (mine) {
        const text = `Your order to ${o.sell ? 'sell' : 'buy'} ${mine[3]} at ${usd(o.price)}: ${mine[4] ? `${count(mine[4])} shares ahead of you.` : 'you are first in line.'}`
        setSay(text)
      } else {
        setSay(`Filled. You ${o.sell ? 'sold' : 'bought'} 100 shares at ${usd(o.price)}.`)
        order.current = null
      }
    }
    showTip()
  }, [showTip])

  useEffect(() => {
    let gone = false
    openMarket(1).then((m) => {
      if (gone) return m.close()
      m.step(1200)
      market.current = m
      setState('ready')
      draw()
    }, () => { if (!gone) setState('failed') })
    return () => {
      gone = true
      market.current?.close()
      market.current = null
    }
  }, [draw])

  // Runs only while it is on screen.
  useEffect(() => {
    if (!playing || state !== 'ready') return
    let raf = 0, last = 0, drawn = 0, carry = 0
    const frame = (t: number) => {
      carry += Math.min(0.1, (t - last) / 1000) * STEPS_A_SECOND
      last = t
      const n = Math.floor(carry)
      carry -= n
      if (n) market.current?.step(n)
      if (t - drawn > 80) { drawn = t; draw() }
      raf = requestAnimationFrame(frame)
    }
    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf)
      if (e.isIntersecting) raf = requestAnimationFrame((t) => { last = t; frame(t) })
    })
    seen.observe(root.current!)
    return () => { seen.disconnect(); cancelAnimationFrame(raf) }
  }, [playing, state, draw])

  function join(target: EventTarget) {
    const price = +((target as HTMLElement).closest('.level')?.querySelector('button')?.dataset.price ?? 0)
    const m = market.current, d = data.current
    if (!price || !m || !d) return
    d.mine.forEach((o) => m.cancel(o[0]))
    const sell = price >= (d.asks[0]?.[0] ?? Infinity)
    const [ok, filled, resting] = m.place(sell, price, 100)
    if (!ok) { order.current = null; setSay('The engine rejected that order. Try another price.') }
    else if (resting) order.current = { sell, price }
    else { order.current = null; setSay(`Filled at once. You ${sell ? 'sold' : 'bought'} ${filled} shares.`) }
    setPlaying(true)
    draw()
  }

  function news(cents: number) {
    market.current?.news(cents)
    order.current = null
    setSay(`The stock is now worth 40 cents ${cents < 0 ? 'less' : 'more'}, and only one trader knows. Watch the price ${cents < 0 ? 'fall' : 'rise'}.`)
    setPlaying(true)
  }

  const off = state !== 'ready'
  return (
    <section className="book" ref={root} aria-label="Live order book">
      <div className="book-head" aria-hidden="true"><span>Buyers</span><span>Price</span><span>Sellers</span></div>
      <div
        ref={rows}
        className="levels"
        onClick={(e) => join(e.target)}
        onPointerMove={(e) => { if (e.pointerType === 'mouse') { pointer.current = { x: e.clientX, y: e.clientY }; showTip() } }}
        onPointerLeave={() => { pointer.current = null; showTip() }}
      >
        {Array.from({ length: ROWS }, (_, i) => (
          <div className="level" key={i}><div className="buy" /><button type="button" disabled={off} /><div className="sell" /></div>
        ))}
      </div>
      <div className="tip" ref={tip} hidden />
      <div className="book-foot">
        <p role="status">{state === 'failed' ? 'The engine could not start in this browser. The projects below do not need it.' : say}</p>
        <div className="buttons">
          <button type="button" className="btn" disabled={off} onClick={() => news(-40)}>Bad news</button>
          <button type="button" className="btn" disabled={off} onClick={() => news(40)}>Good news</button>
          <button type="button" className="btn" disabled={off} onClick={() => setPlaying(!playing)}>{playing ? 'Pause' : 'Play'}</button>
        </div>
      </div>
    </section>
  )
}
