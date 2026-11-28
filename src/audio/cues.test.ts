import { soundCue } from './cues'

test('al llegar al menú desde la intro suena el loop del menú, con un pequeño retraso para la cola del boot', () => {
  const c = soundCue('boot', 'menu')
  expect(c).toMatchObject({ back: false, loop: 'on' })
  expect(c.delay).toBeGreaterThan(0)
})

test('volver del Browser al menú: suena la transición y después vuelve el loop', () => {
  const c = soundCue('cards', 'menu')
  expect(c).toMatchObject({ back: true, loop: 'on' })
  expect(c.delay).toBeGreaterThanOrEqual(2)
})

test('entrar al Browser apaga el loop; Version lo mantiene; volver de System Configuration no usa la transición', () => {
  expect(soundCue('menu', 'cards')).toMatchObject({ back: false, loop: 'off' })
  expect(soundCue('menu', 'version')).toMatchObject({ back: false, loop: 'on', delay: 0 })
  expect(soundCue('settings', 'menu')).toMatchObject({ back: false, loop: 'on' })
})
