import { cubeLayout } from './cubeLayout'

test('en pantalla ancha: las dos columnas a la izquierda del burst, como en la consola', () => {
  const l = cubeLayout(16, 9)
  expect(l.slots).toHaveLength(5)
  expect(l.slots.every(([x]) => x < 0)).toBe(true)
  expect(l.size).toBeCloseTo(0.9)
})

test('en celular: una fila centrada, sin salirse de la pantalla y sin tocarse', () => {
  const w = 4.6, h = 10
  const l = cubeLayout(w, h)
  const xs = l.slots.map(([x]) => l.origin[0] + x)
  expect(new Set(l.slots.map(([, y]) => y)).size).toBe(1)
  expect(Math.min(...xs) - l.size / 2).toBeGreaterThan(-w / 2)
  expect(Math.max(...xs) + l.size / 2).toBeLessThan(w / 2)
  expect(xs[1] - xs[0]).toBeGreaterThan(l.size * 1.3)
  expect(l.origin[0]).toBeCloseTo(0)
})
