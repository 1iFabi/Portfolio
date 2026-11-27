/**
 * Where each orbit dot is at time t (seconds), in units of the ring radius,
 * relative to the ring centre (+x right, over the menu text; +y down).
 *
 * Entry: coloured lights fly in from far away and close into the ring.
 * Then, with `wander`, it loops on its own: comet ring → figure eight over the
 * text → loose abstract drift → ring again.
 */
export type Rgb = [number, number, number]
export type Dot = { x: number; y: number; color: Rgb; size: number }

export const DOTS = 9
const ENTRY = 2.6
const SEGMENT = 6 // seconds per figure
const BLEND = 1.6
const HEAD: Rgb = [225, 245, 255]
const TAIL: Rgb = [80, 150, 255]
const COLORS: Rgb[] = [
  [120, 255, 150], // green
  [255, 230, 110], // yellow
  [255, 110, 110], // red
  [120, 160, 255], // blue
  [220, 140, 255], // violet
]

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const smooth = (v: number) => v * v * (3 - 2 * v)
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const mixRgb = (a: Rgb, b: Rgb, k: number): Rgb => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)]

type P = { x: number; y: number }
const ring = (i: number, t: number): P => {
  const a = t * 3.4 - i * 0.34
  return { x: Math.cos(a), y: Math.sin(a) }
}
const eight = (i: number, t: number): P => {
  const a = t * 1.9 - i * 0.28
  return { x: 2.6 + 3.2 * Math.sin(a), y: 1.5 * Math.sin(a) * Math.cos(a) * 2 }
}
const drift = (i: number, t: number): P => ({
  x: 2 + 2.8 * Math.sin(t * (0.6 + i * 0.09) + i * 1.3),
  y: 1.3 * Math.sin(t * (0.8 + i * 0.07) + i * 2.1),
})
const FIGURES = [ring, eight, drift]

export function orbitDots(t: number, { entering, wander }: { entering: boolean; wander: boolean }): Dot[] {
  // which figure we are in, and how far into the blend towards the next one
  const cycle = Math.max(0, t - (entering ? ENTRY : 0))
  const seg = Math.floor(cycle / SEGMENT)
  const blend = wander ? smooth(clamp01((cycle - seg * SEGMENT - (SEGMENT - BLEND)) / BLEND)) : 0
  const from = wander ? FIGURES[seg % 3] : ring
  const to = wander ? FIGURES[(seg + 1) % 3] : ring
  const loose = from === drift ? 1 - blend : to === drift ? blend : 0

  return Array.from({ length: DOTS }, (_, i) => {
    const a = from(i, t)
    const b = to(i, t)
    let x = mix(a.x, b.x, blend)
    let y = mix(a.y, b.y, blend)
    const own = COLORS[i % COLORS.length]
    let color = mixRgb(mixRgb(HEAD, TAIL, i / (DOTS - 1)), own, loose * 0.7)
    if (entering) {
      const e = 1 - (1 - clamp01((t - i * 0.09) / (ENTRY - 0.6))) ** 3
      const far = 7 + (i % 3) * 2
      x = mix(Math.cos(i * 2.4) * far, x, e)
      y = mix(Math.sin(i * 2.4) * far * 0.8, y, e)
      color = mixRgb(own, color, e)
    }
    return { x, y, color, size: i === 0 ? 1 : 0.75 - i * 0.04 }
  })
}
