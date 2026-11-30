import { cubeLayout } from './cubeLayout'

test('en pantalla ancha: las dos columnas a la izquierda del burst, como en la consola', () => {
  const l = cubeLayout(16, 9)
  expect(l.slots).toHaveLength(5)
  expect(l.slots.every(([x]) => x < 0)).toBe(true)
  expect(l.size).toBeCloseTo(0.9)
})

test('en celular: el mismo zigzag de dos columnas, repartido por toda la pantalla y sin salirse', () => {
  const w = 4.6, h = 10
  const l = cubeLayout(w, h)
  const xs = l.slots.map(([x]) => l.origin[0] + x)
  const ys = l.slots.map(([, y]) => l.origin[1] + y)
  expect(new Set(xs.map((x) => x.toFixed(3))).size).toBe(2)
  expect(Math.min(...xs) - l.size / 2).toBeGreaterThan(-w / 2)
  expect(Math.max(...xs) + l.size / 2).toBeLessThan(w / 2)
  expect(Math.max(...xs) - Math.min(...xs)).toBeGreaterThan(w * 0.35) // uses the width
  expect(Math.max(...ys) - Math.min(...ys)).toBeGreaterThan(h * 0.55) // and the height
  expect(Math.max(...ys) + l.size / 2).toBeLessThan(h / 2 - h * 0.08) // below the date and time
})
