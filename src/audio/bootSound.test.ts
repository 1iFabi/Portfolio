import { VOLUME, isMuted, playBootSound, playRsodSound, setMuted, stopRsodSound } from './bootSound'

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

test('pantalla roja: silenciado no crea AudioContext, y detenerla sin haber sonado no lanza', () => {
  const ctor = vi.fn()
  vi.stubGlobal('AudioContext', ctor)
  setMuted(true)
  playRsodSound()
  expect(ctor).not.toHaveBeenCalled()
  expect(() => stopRsodSound()).not.toThrow()
  setMuted(false)
})

test('el sonido de inicio va bajo, a la par con la música del menú (sonaba ~10 dB más fuerte)', () => {
  expect(VOLUME.boot).toBeLessThanOrEqual(0.4)
})
