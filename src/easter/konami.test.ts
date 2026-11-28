import { KONAMI, konamiHit } from './konami'

test('↑↑↓↓←→←→ (solo flechas) abre el secreto; cualquier otra secuencia no', () => {
  expect(KONAMI).toEqual(['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight'])
  expect(konamiHit(['ArrowDown', ...KONAMI])).toBe(true)
  expect(konamiHit(KONAMI.slice(1))).toBe(false)
  expect(konamiHit([...KONAMI.slice(0, 7), 'ArrowLeft'])).toBe(false)
})
