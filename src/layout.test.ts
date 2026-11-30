import { iconFit, slotX } from './layout'

test('en pantallas angostas (celular) los íconos se separan más', () => {
  expect(slotX('saves', 0, 3)).toBeCloseTo(0.35)
  expect(slotX('saves', 0, 3, true)).toBeCloseTo(0.2)
  expect(slotX('cards', 0, 2, true)).toBeCloseTo(0.275)
})

test('los íconos 3D se achican en pantallas angostas, sin pasar de su tamaño normal', () => {
  expect(iconFit(16 / 9)).toBe(1)
  expect(iconFit(390 / 844)).toBe(0.55)
  expect(iconFit(1)).toBeCloseTo(1 / 1.4)
})
