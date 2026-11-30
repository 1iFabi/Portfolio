import { cubeLayout } from './cubeLayout'

test('en pantalla ancha: las dos columnas a la izquierda del burst, como en la consola', () => {
  const l = cubeLayout(16, 9)
  expect(l.slots).toHaveLength(5)
  expect(l.slots.every(([x]) => x < 0)).toBe(true)
  expect(l.size).toBeCloseTo(0.9)
})

test('en celular: una columna centrada, arriba del texto y sin tocarse', () => {
  const w = 4.6, h = 10
  const l = cubeLayout(w, h)
  const ys = l.slots.map(([, y]) => l.origin[1] + y) // world y, 0 = middle of the screen, +up
  expect(new Set(l.slots.map(([x]) => x)).size).toBe(1)
  expect(l.origin[0]).toBeCloseTo(0)
  expect(Math.max(...ys) + l.size / 2).toBeLessThan(h / 2 - h * 0.08) // below the date and time
  expect(Math.min(...ys) - l.size / 2).toBeGreaterThan(h / 2 - h * 0.56) // above the text (top 60%)
  expect(ys[0] - ys[1]).toBeGreaterThan(l.size * 1.2)
})
