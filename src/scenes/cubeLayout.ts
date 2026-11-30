import { isNarrow } from '../layout'

/** Burst centre, as fractions of the screen (shared with the backdrop). */
export const BURST = { x: 0.42, y: 0.5 }

/**
 * Where the five option cubes sit, relative to the burst centre in units of screen height (+y up):
 * an inner column of three and an outer column of two, interleaved top to bottom like the console.
 */
const COLUMNS: [number, number][] = [
  [-0.2, 0.27],
  [-0.44, 0.13],
  [-0.2, 0],
  [-0.44, -0.13],
  [-0.2, -0.25],
]

/** Cube origin, offsets and size in world units for a viewport of width × h. On a phone: the same zigzag over the whole screen. */
export function cubeLayout(width: number, h: number) {
  if (isNarrow(width / h)) {
    // the same zigzag, centred and stretched over the whole screen (it may cross the text)
    return {
      origin: [0, 0, 0] as [number, number, number],
      slots: COLUMNS.map(([x, y]) => [(x > -0.3 ? 0.2 : -0.2) * width, y * h * 1.2] as [number, number]),
      size: Math.min(width * 0.17, h * 0.08),
    }
  }
  return {
    origin: [(BURST.x - 0.5) * width, (0.5 - BURST.y) * h, 0] as [number, number, number],
    slots: COLUMNS.map(([x, y]) => [x * h, y * h] as [number, number]),
    size: h * 0.1,
  }
}

export const CUBE_COUNT = COLUMNS.length
