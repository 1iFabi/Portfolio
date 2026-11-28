/**
 * The lights at the centre of System Configuration, measured from a recording of the console:
 * eight lights chase each other, evenly spaced, along ONE closed curve wrapped around a sphere.
 * The curve is a wave around the sphere's equator whose height breathes: flat (a ring) once per
 * cycle, then an S / tennis-ball seam / vertical waves, while the whole sphere slowly turns.
 * Units: sphere radius = 1.
 */
export const LIGHTS = 8
/** Seconds from one flat ring to the next. */
export const MORPH = 3.2
/** How fast the lights run along the curve (rad/s): one lap ≈ 9 s, as in the recording. */
const RUN = 0.7

/** Wave height at time t: 0 = flat ring, ~1.1 = deep waves. */
export const waveAmp = (t: number) => 0.55 * (1 - Math.cos((2 * Math.PI * t) / MORPH))

/** Waves per lap: alternates 2 and 3 each cycle; it switches while the curve is a flat ring, so it never jumps. */
const waves = (t: number) => (Math.floor(t / MORPH) % 2 ? 3 : 2)

/** Where light i is along the curve (curve parameter, radians). */
export const lightS = (i: number, t: number) => t * RUN + (i * Math.PI * 2) / LIGHTS

/** Point at parameter s of the curve at time t. */
export function curvePoint(s: number, t: number): [number, number, number] {
  const lat = waveAmp(t) * Math.sin(waves(t) * s + t * 0.3)
  // on the sphere: longitude s, latitude lat
  const x0 = Math.cos(lat) * Math.cos(s)
  const y0 = Math.sin(lat)
  const z0 = Math.cos(lat) * Math.sin(s)
  // the sphere turns slowly and tips back and forth, so the same curve reads as S, seam or waves
  const yaw = t * 0.35
  const tilt = 0.45 + 0.4 * Math.sin(t * 0.37)
  const roll = 0.35 * Math.sin(t * 0.23 + 1)
  const x1 = x0 * Math.cos(yaw) + z0 * Math.sin(yaw)
  const z1 = -x0 * Math.sin(yaw) + z0 * Math.cos(yaw)
  const y2 = y0 * Math.cos(tilt) - z1 * Math.sin(tilt)
  const z2 = y0 * Math.sin(tilt) + z1 * Math.cos(tilt)
  return [x1 * Math.cos(roll) - y2 * Math.sin(roll), x1 * Math.sin(roll) + y2 * Math.cos(roll), z2]
}
