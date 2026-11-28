/**
 * DDNet skins: one 256×128 image with the Tee's parts, in 32 px units.
 * Regions are [x, y, w, h] in units; `uv` turns one into texture coordinates.
 */
export const PART = {
  body: [0, 0, 3, 3],
  bodyOutline: [3, 0, 3, 3],
  foot: [6, 1, 2, 1],
  footOutline: [6, 2, 2, 1],
  eye: [2, 3, 1, 1],
} as const

export function uv([x, y, w, h]: readonly number[]): [number, number, number, number] {
  return [x / 8, 1 - (y + h) / 4, w / 8, h / 4] // offset x, offset y (from the bottom), repeat x, repeat y
}

/**
 * DDNet's custom colour, in place: every pixel goes to grey (average of r, g, b) and is multiplied by
 * the colour (feet may have their own); the body's most common grey is first mapped to 192 so the colour reads the same on any skin.
 */
type RGB = [number, number, number]

export function tintSkin(d: Uint8ClampedArray, width: number, height: number, body: RGB, feet: RGB = body) {
  const unit = width / 8
  const inFeet = (i: number) => {
    const p = i / 4
    const x = p % width
    const y = Math.floor(p / width)
    return x >= 6 * unit && y >= unit && y < 3 * unit
  }
  const inBody = (i: number) => {
    const p = i / 4
    return p % width < 3 * unit && Math.floor(p / width) < 3 * unit
  }
  const grey = (i: number) => Math.floor((d[i] + d[i + 1] + d[i + 2]) / 3)
  const freq = new Array<number>(256).fill(0)
  for (let i = 0; i < d.length; i += 4) if (inBody(i) && d[i + 3] > 128) freq[grey(i)]++
  let org = 1
  for (let v = 1; v < 256; v++) if (freq[v] > freq[org]) org = v
  const NEW = 192
  for (let i = 0; i < d.length && height > 0; i += 4) {
    if (d[i + 3] === 0) continue
    let v = grey(i)
    if (inBody(i)) v = v <= org ? (v / org) * NEW : ((v - org) / (255 - org || 1)) * (255 - NEW) + NEW
    const [r, g, b] = inFeet(i) ? feet : body
    d[i] = Math.round((v * r) / 255)
    d[i + 1] = Math.round((v * g) / 255)
    d[i + 2] = Math.round((v * b) / 255)
  }
}
