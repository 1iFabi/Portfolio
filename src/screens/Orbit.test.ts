import { orbitDots } from './orbitPath'

const dist = (d: { x: number; y: number }) => Math.hypot(d.x, d.y)

test('al entrar, las luces parten lejos del anillo y con colores distintos', () => {
  const dots = orbitDots(0, { entering: true, wander: true })
  expect(dots.every((d) => dist(d) > 5)).toBe(true)
  expect(new Set(dots.map((d) => d.color.join())).size).toBeGreaterThan(2)
})

test('tras la entrada forman el anillo (radio 1)', () => {
  for (const d of orbitDots(3, { entering: true, wander: true })) expect(dist(d)).toBeCloseTo(1, 1)
})

test('solas, más tarde se alejan del anillo (ocho y figuras); sin wander siguen en el anillo', () => {
  const t = 12 // middle of the figure-eight phase
  expect(Math.max(...orbitDots(t, { entering: false, wander: true }).map(dist))).toBeGreaterThan(2)
  for (const d of orbitDots(t, { entering: false, wander: false })) expect(dist(d)).toBeCloseTo(1, 5)
})
