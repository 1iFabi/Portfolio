import { tintSkin } from './teeSkin'

// 8×4 px skin = the 256×128 DDNet layout at 1 px per 32 px unit
const img = (rgba: number[]) => new Uint8ClampedArray(Array.from({ length: 8 * 4 }, () => rgba).flat())
const px = (d: Uint8ClampedArray, x: number, y: number) => Array.from(d.slice((y * 8 + x) * 4, (y * 8 + x) * 4 + 4))

test('como DDNet: gris × color; el cuerpo se normaliza a 192, los pies no; negro y transparente quedan igual', () => {
  const d = img([255, 255, 255, 255])
  tintSkin(d, 8, 4, [119, 107, 228])
  expect(px(d, 1, 1)).toEqual([90, 81, 172, 255]) // body
  expect(px(d, 6, 1)).toEqual([119, 107, 228, 255]) // foot
  const black = img([0, 0, 0, 255])
  tintSkin(black, 8, 4, [119, 107, 228])
  expect(px(black, 1, 1)).toEqual([0, 0, 0, 255])
  const clear = img([255, 0, 0, 0])
  tintSkin(clear, 8, 4, [119, 107, 228])
  expect(px(clear, 6, 1)).toEqual([255, 0, 0, 0])
})

test('los pies pueden llevar su propio color (blanco = como vienen en la skin)', () => {
  const d = img([255, 255, 255, 255])
  tintSkin(d, 8, 4, [119, 107, 228], [255, 255, 255])
  expect(px(d, 1, 1)).toEqual([90, 81, 172, 255]) // body keeps the colour
  expect(px(d, 6, 1)).toEqual([255, 255, 255, 255]) // feet stay white
  expect(px(d, 6, 2)).toEqual([255, 255, 255, 255]) // feet outline too
})
