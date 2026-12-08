import { sample } from './ParticleMark'

test('sample keeps only pixels with alpha ≥ 56, with their colour and CSS position', () => {
  // 2x1 image at scale 1: one faint pixel (alpha 55) and one visible red pixel
  const data = new Uint8ClampedArray([0, 0, 0, 55, 255, 0, 0, 56])
  const pts = sample(data, 2, 1, 1, 1)
  expect(pts.n).toBe(1)
  expect([...pts.dest]).toEqual([1, 0])
  expect([...pts.color]).toEqual([1, 0, 0])
})

test('sample maps device pixels back to CSS px at scale 2', () => {
  const data = new Uint8ClampedArray(4 * 4 * 4).fill(255)
  const pts = sample(data, 4, 4, 2, 1)
  expect(pts.n).toBe(4)
  expect([...pts.dest]).toEqual([0, 0, 1, 0, 0, 1, 1, 1])
})
