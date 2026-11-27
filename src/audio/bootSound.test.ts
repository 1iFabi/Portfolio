import { isMuted, playBootSound, setMuted } from './bootSound'

afterEach(() => {
  vi.unstubAllGlobals()
})

test('sin AudioContext, playBootSound no lanza', () => {
  vi.stubGlobal('AudioContext', undefined)
  expect(() => playBootSound()).not.toThrow()
})

test('si el constructor de AudioContext lanza, playBootSound no lanza', () => {
  vi.stubGlobal('AudioContext', function () {
    throw new Error('not allowed')
  })
  expect(() => playBootSound()).not.toThrow()
})

test('setMuted persiste en "muted"', () => {
  expect(isMuted()).toBe(false)
  setMuted(true)
  expect(localStorage.getItem('muted')).toBe('1')
  expect(isMuted()).toBe(true)
  setMuted(false)
  expect(isMuted()).toBe(false)
})

test('silenciado no crea AudioContext', () => {
  const ctor = vi.fn()
  vi.stubGlobal('AudioContext', ctor)
  setMuted(true)
  playBootSound()
  expect(ctor).not.toHaveBeenCalled()
})
