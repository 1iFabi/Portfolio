/**
 * The lights at the centre of System Configuration, in units of the globe radius.
 * They drift between two moods: each light on its own tilted, turning circle (an abstract
 * tangle of lines) and all of them gathered on one ring. Their trails grow from short
 * dashes to almost closed circles and back, so the full circle only shows now and then.
 */
export const LIGHTS = 8

const smooth = (v: number) => v * v * (3 - 2 * v)
const mix = (a: number, b: number, k: number) => a + (b - a) * k

/** 0 = scattered on their own circles, 1 = gathered on one ring. */
export const gather = (t: number) => smooth(0.5 + 0.5 * Math.sin(t * 0.21 - 1.2))

/** Fraction of a full turn light i's trail covers at time t. */
export const trailSpan = (t: number, i: number) => 0.12 + 0.8 * smooth(0.5 + 0.5 * Math.sin(t * 0.29 + i * 0.7))

/** Seconds of past motion one trail shows (the lights turn at roughly 1.2 rad/s). */
export const trailSeconds = (t: number, i: number) => (trailSpan(t, i) * Math.PI * 2) / 1.2

export function lightPos(i: number, t: number): [number, number, number] {
  const g = gather(t)
  const dir = i % 2 ? 1 : -1
  const tilt = mix(0.4 + i * 0.35 + 0.5 * Math.sin(t * 0.23 + i), 0.35 + 0.3 * Math.sin(t * 0.13), g)
  const yaw = mix(t * 0.45 + (i * Math.PI * 2) / LIGHTS, 0.2 * Math.sin(t * 0.11), g)
  const a = mix(dir * t * (1 + (i % 3) * 0.15) + i * 1.9, t * 1.2 + (i * Math.PI * 2) / LIGHTS, g)
  const r = 1 + 0.12 * Math.sin(t * 0.5 + i * 1.3) * (1 - g)
  // point on a circle in the XY plane, tilted about X, then turned about Y
  const x0 = Math.cos(a) * r
  const y0 = Math.sin(a) * r
  const y1 = y0 * Math.cos(tilt)
  const z1 = y0 * Math.sin(tilt)
  return [x0 * Math.cos(yaw) + z1 * Math.sin(yaw), y1, -x0 * Math.sin(yaw) + z1 * Math.cos(yaw)]
}
