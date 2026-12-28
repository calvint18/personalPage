import { useEffect, useRef } from 'react'
import { clamp } from '../lib/scroll'
import Film, { type Scene } from './Film'

// The same 10,214 dots show three results: orders matched, time taken, money lost.
const DOTS = 10214
const SOFT = 370, SOFT_LOW = 270, CHIP = 102
const QUOTING = Math.round(161556 / 20), MODEL = Math.round(1566 / 20)

type Shape = { x: Float32Array; y: Float32Array; size: number; kind: Uint8Array } // kind: 0 hidden, 1 green, 2 amber, 3 pale green
type Label = [text: string, x: number, y: number, bold?: boolean]

function shape(): Shape { return { x: new Float32Array(DOTS), y: new Float32Array(DOTS), size: 2, kind: new Uint8Array(DOTS) } }

function layout(w: number, h: number) {
  const orders = shape()
  const cell = Math.sqrt((w * (h - 40)) / DOTS)
  const cols = Math.floor(w / cell)
  orders.size = cell * 0.68
  for (let i = 0; i < DOTS; i++) {
    orders.x[i] = (i % cols) * cell
    orders.y[i] = 36 + Math.floor(i / cols) * cell
    orders.kind[i] = 1
  }

  // Two bars whose length is time.
  const time = shape()
  const first = Math.round((DOTS * SOFT) / (SOFT + CHIP))
  const area = (w * SOFT + w * CHIP) / SOFT
  const barH = Math.min(h * 0.3, 190)
  const tc = Math.sqrt((area * barH) / DOTS)
  const deep = Math.max(1, Math.round(barH / tc))
  time.size = tc * 0.68
  const top1 = h * 0.12 + 30, top2 = top1 + barH + 74
  for (let i = 0; i < DOTS; i++) {
    const soft = i < first
    const n = soft ? i : i - first
    time.x[i] = Math.floor(n / deep) * tc
    time.y[i] = (soft ? top1 : top2) + (n % deep) * tc
    time.kind[i] = soft ? (n / first > SOFT_LOW / SOFT ? 3 : 1) : 2
  }

  // One dot for every $20 lost.
  const money = shape()
  const side = w * 0.7
  const mc = Math.sqrt((side * (h - 90)) / QUOTING)
  const mcols = Math.floor(side / mc)
  money.size = mc * 0.68
  const small = Math.ceil(Math.sqrt(MODEL))
  const left = w * 0.76
  for (let i = 0; i < DOTS; i++) {
    if (i < QUOTING) {
      money.x[i] = (i % mcols) * mc
      money.y[i] = 62 + Math.floor(i / mcols) * mc
      money.kind[i] = 2
    } else {
      const n = (i - QUOTING) % MODEL
      money.x[i] = left + (n % small) * mc
      money.y[i] = 62 + Math.floor(n / small) * mc
      money.kind[i] = i - QUOTING < MODEL ? 1 : 0
    }
  }

  const labels: Label[][] = [
    [['Each dot is 1,000 orders', 0, 18]],
    [['Software: 270 to 370 ns', 0, top1 - 14, true], ['Chip design: 102 ns', 0, top2 - 14, true]],
    [['Each dot is $20 lost', 0, 18], ['Always quoting', 0, 48, true], ['My model', left, 48, true]],
  ]
  return { shapes: [orders, time, money], labels }
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

const LENGTHS = [7, 7, 8]
const SCENES: Scene[] = [
  { heading: 'It matches Nasdaq, order for order', text: 'I rebuilt 10,213,914 orders from two real trading days and ran them through the engine. Every one filled exactly as it did on the exchange.' },
  { heading: 'It answers in nanoseconds', text: 'From market data in to an order out takes 270 to 370 nanoseconds in software. My chip design does it in 102, so far only in simulation.' },
  { heading: 'It does not make money, and I checked', text: 'I fixed the rules, then ran my trading model once on 12 days it had never seen. It lost $1,566, close to zero. Always quoting lost $161,556.' },
]

function Dots({ scene, t: at }: { scene: number; t: number }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const made = useRef<{ w: number; h: number; dpr: number; colours: string[]; ink: string; font: string } & ReturnType<typeof layout>>(null)
  useEffect(() => {
    const c = canvas.current!
    const w = c.clientWidth, h = c.clientHeight, dpr = Math.min(2, devicePixelRatio || 1)
    if (!w || !h) return
    if (made.current?.w !== w || made.current.h !== h || made.current.dpr !== dpr) {
      c.width = w * dpr
      c.height = h * dpr
      const css = getComputedStyle(c)
      made.current = { w, h, dpr, colours: ['', '--file', '--money', '--copy'].map((v) => v && css.getPropertyValue(v)), ink: css.getPropertyValue('--ink'), font: css.fontFamily, ...layout(w, h) }
    }
    const { shapes, labels, colours, ink, font } = made.current
    const before = (scene + 2) % 3
    const t = clamp(at / 1.9)
    const a = shapes[before], b = shapes[scene]
    const g = c.getContext('2d')!
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, w, h)
    const paths = colours.map(() => new Path2D())
    const size = a.size + (b.size - a.size) * t
    for (let i = 0; i < DOTS; i++) {
      // Dots leave one after another, not all at once.
      const k = ease(clamp(t * 1.5 - ((i * 7919) % DOTS) / DOTS / 2))
      const kind = k < 0.5 ? a.kind[i] : b.kind[i]
      if (!kind) continue
      paths[kind].rect(a.x[i] + (b.x[i] - a.x[i]) * k, a.y[i] + (b.y[i] - a.y[i]) * k, size, size)
    }
    paths.forEach((p, k) => { if (k) { g.fillStyle = colours[k]; g.fill(p) } })
    g.fillStyle = ink
    const write = (list: Label[], alpha: number) => {
      if (alpha <= 0) return
      g.globalAlpha = alpha
      for (const [text, x, y, bold] of list) {
        g.font = `${bold ? 700 : 500} 16px ${font}`
        g.fillText(text, x, y)
      }
      g.globalAlpha = 1
    }
    write(labels[before], clamp(1 - t * 3))
    write(labels[scene], clamp(t * 3 - 2))
  }, [scene, at])
  return <canvas ref={canvas} role="img" aria-label="Three charts in turn: 10.2 million orders matched; 270 to 370 nanoseconds in software against 102 on the chip; $161,556 lost by always quoting against $1,566 by the model." />
}

export default function Proof() {
  return <Film scenes={SCENES} lengths={LENGTHS}>{(scene, t) => <Dots scene={scene} t={t} />}</Film>
}
