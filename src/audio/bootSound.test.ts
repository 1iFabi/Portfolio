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

test('cada sonido suena tan fuerte como el menú al 25 % (el de inicio un poco menos)', () => {
  // mean loudness of each file (ffmpeg volumedetect): menu -41, back -39.2, boot -30.5, rsod -19.5 dB
  const mean = { menu: -41, back: -39.2, boot: -30.5, rsod: -19.5 }
  const heard = (k: keyof typeof mean) => mean[k] + 20 * Math.log10(VOLUME[k])
  const target = heard('menu')
  expect(VOLUME.menu).toBe(0.25)
  expect(Math.abs(heard('back') - target)).toBeLessThan(1.5)
  expect(Math.abs(heard('rsod') - target)).toBeLessThan(1.5)
  expect(heard('boot')).toBeLessThan(target)
  expect(heard('boot')).toBeGreaterThan(target - 3)
})
