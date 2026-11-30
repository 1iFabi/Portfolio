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

/** Cube origin, offsets and size in world units for a viewport of width × h. On a phone: one centred column above the text. */
export function cubeLayout(width: number, h: number) {
  if (isNarrow(width / h)) {
    return {
      origin: [0, h * 0.16, 0] as [number, number, number],
      slots: COLUMNS.map((_, i) => [0, (2 - i) * h * 0.088] as [number, number]),
      size: Math.min(h * 0.05, width * 0.11),
    }
  }
  return {
    origin: [(BURST.x - 0.5) * width, (0.5 - BURST.y) * h, 0] as [number, number, number],
    slots: COLUMNS.map(([x, y]) => [x * h, y * h] as [number, number]),
    size: h * 0.1,
  }
}

export const CUBE_COUNT = COLUMNS.length
