import { EGGS, foundEggs, markFound } from './found'

test('hay tres easter eggs y ninguno encontrado al principio', () => {
  expect(EGGS.map((e) => e.id)).toEqual(['rsod', 'konami', 'version'])
  expect(foundEggs()).toEqual([])
})

test('encontrar uno queda guardado, sin duplicados, y avisa a la página', () => {
  const heard = vi.fn()
  window.addEventListener('eggs-change', heard)
  markFound('konami')
  markFound('konami')
  markFound('rsod')
  expect(foundEggs()).toEqual(['konami', 'rsod'])
  expect(JSON.parse(localStorage.getItem('eggs') ?? '[]')).toEqual(['konami', 'rsod'])
  expect(heard).toHaveBeenCalledTimes(2)
  window.removeEventListener('eggs-change', heard)
})

test('un valor guardado roto no rompe nada', () => {
  localStorage.setItem('eggs', '{oops')
  expect(foundEggs()).toEqual([])
})
