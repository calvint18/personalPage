// How far a movement from a to b seconds has come, eased, from 0 to 1.
export function part(t: number, a: number, b: number) {
  const x = Math.max(0, Math.min(1, (t - a) / (b - a)))
  return x * x * (3 - 2 * x)
}
