import { rollRsod, RSOD_CHANCE } from './rsod'

test('sale con probabilidad RSOD_CHANCE, nunca dos veces en la misma sesión', () => {
  expect(rollRsod('', false, RSOD_CHANCE - 0.001)).toBe(true)
  expect(rollRsod('', false, RSOD_CHANCE + 0.001)).toBe(false)
  expect(rollRsod('', true, 0)).toBe(false)
})

test('?rsod en la URL la fuerza siempre, para mostrarla', () => {
  expect(rollRsod('?rsod', true, 0.99)).toBe(true)
})
