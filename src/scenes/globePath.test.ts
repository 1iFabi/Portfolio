import { gather, lightPos, LIGHTS, trailSpan } from './globePath'

const len = ([x, y, z]: number[]) => Math.hypot(x, y, z)
const times = Array.from({ length: 600 }, (_, k) => k * 0.25)

test('las luces se mantienen cerca del globo (radio 0,85–1,15)', () => {
  for (const t of times) for (let i = 0; i < LIGHTS; i++) {
    const r = len(lightPos(i, t))
    expect(r).toBeGreaterThan(0.85)
    expect(r).toBeLessThan(1.15)
  }
})

test('a veces se dispersan y a veces se juntan en un aro', () => {
  const g = times.map(gather)
  expect(Math.min(...g)).toBeLessThan(0.05)
  expect(Math.max(...g)).toBeGreaterThan(0.95)
})

test('el círculo completo no siempre está: las estelas van de rayas cortas a casi cerrarse', () => {
  const s = times.map((t) => trailSpan(t, 0))
  expect(Math.min(...s)).toBeLessThan(0.2)
  expect(Math.max(...s)).toBeGreaterThan(0.85)
})
