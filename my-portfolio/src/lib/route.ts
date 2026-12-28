// The method of the real optimizer in Trade Management, without its arrival
// windows: nearest stop first, then reverse stretches of the route while that
// makes it shorter (2-opt). The day ends at the last stop.
export type Point = [number, number]
export const STOPS = 12
export const W = 640, H = 400
const dist = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1])

function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32
  }
}

export function newDay(seed: number): Point[] {
  const next = random(seed)
  const points: Point[] = [[W / 2, H / 2]]
  while (points.length <= STOPS) {
    const p: Point = [30 + next() * (W - 60), 30 + next() * (H - 60)]
    if (points.every((q) => dist(p, q) > 48)) points.push(p)
  }
  return points
}

export const length = (pts: Point[], order: number[]) => order.reduce((sum, p, i) => (i ? sum + dist(pts[order[i - 1]], pts[p]) : 0), 0)

// Every version of the route, from the quick one to the improved one.
function plan(pts: Point[]) {
  const order = [0]
  const left = new Set(pts.keys())
  left.delete(0)
  while (left.size) {
    const here = pts[order[order.length - 1]]
    const next = [...left].reduce((a, b) => (dist(here, pts[a]) <= dist(here, pts[b]) ? a : b))
    order.push(next)
    left.delete(next)
  }
  const versions = [order]
  let route = order, best = length(pts, order)
  for (let improved = true; improved;) {
    improved = false
    for (let i = 1; i < route.length - 1; i++)
      for (let j = i + 1; j < route.length; j++) {
        const tried = [...route.slice(0, i), ...route.slice(i, j + 1).reverse(), ...route.slice(j + 1)]
        const l = length(pts, tried)
        if (l >= best - 1e-9) continue
        route = tried
        best = l
        improved = true
        versions.push(route)
      }
  }
  return versions
}

// The exact shortest route (Held–Karp), to compare with.
function shortest(pts: Point[]) {
  const n = pts.length - 1, all = 1 << n
  const best = new Float64Array(all * n).fill(Infinity)
  for (let i = 0; i < n; i++) best[(1 << i) * n + i] = dist(pts[0], pts[i + 1])
  for (let set = 1; set < all; set++)
    for (let i = 0; i < n; i++) {
      const cost = best[set * n + i]
      if (cost === Infinity) continue
      for (let j = 0; j < n; j++) {
        if (set & (1 << j)) continue
        const k = (set | (1 << j)) * n + j
        best[k] = Math.min(best[k], cost + dist(pts[i + 1], pts[j + 1]))
      }
    }
  let answer = Infinity
  for (let i = 0; i < n; i++) answer = Math.min(answer, best[(all - 1) * n + i])
  return answer
}

export const solve = (pts: Point[]) => ({ pts, versions: plan(pts), exact: shortest(pts) })

// A day whose quick route is clearly worse than the improved one, so that there
// is always something to watch.
export function improvableDay() {
  for (;;) {
    const day = solve(newDay(Math.floor(Math.random() * 1e9)))
    const quick = length(day.pts, day.versions[0])
    const improved = length(day.pts, day.versions[day.versions.length - 1])
    if (day.versions.length > 2 && quick > improved * 1.08) return day
  }
}
