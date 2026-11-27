import { initialState, reduce, SETTINGS_ITEMS, type Screen } from './state'

test('estado inicial es start', () => {
  expect(initialState()).toEqual({ name: 'start' })
})

test('start sin bootSeen va a boot', () => {
  expect(reduce({ name: 'start' }, { type: 'start' })).toEqual({ name: 'boot' })
})

test('start con bootSeen va directo al menú', () => {
  localStorage.setItem('bootSeen', '1')
  expect(reduce({ name: 'start' }, { type: 'start' })).toEqual({ name: 'menu', focus: 0 })
})

test('bootDone guarda bootSeen y va a menu focus 0', () => {
  expect(reduce({ name: 'boot' }, { type: 'bootDone' })).toEqual({ name: 'menu', focus: 0 })
  expect(localStorage.getItem('bootSeen')).toBe('1')
})

test('start repetido en boot no cambia de pantalla', () => {
  expect(reduce({ name: 'boot' }, { type: 'start' })).toEqual({ name: 'boot' })
})

test('bootDone fuera de boot se ignora', () => {
  const s: Screen = { name: 'browser', card: 1, focus: 2 }
  expect(reduce(s, { type: 'bootDone' })).toBe(s)
})

test('menu: down/up alterna el foco entre las dos opciones', () => {
  expect(reduce({ name: 'menu', focus: 0 }, { type: 'move', dir: 'down' })).toEqual({ name: 'menu', focus: 1 })
  expect(reduce({ name: 'menu', focus: 1 }, { type: 'move', dir: 'down' })).toEqual({ name: 'menu', focus: 1 })
  expect(reduce({ name: 'menu', focus: 1 }, { type: 'move', dir: 'up' })).toEqual({ name: 'menu', focus: 0 })
})

test('menu: select en focus 0 → browser card 0; focus 1 → settings', () => {
  expect(reduce({ name: 'menu', focus: 0 }, { type: 'select' })).toEqual({ name: 'browser', card: 0, focus: 0 })
  expect(reduce({ name: 'menu', focus: 1 }, { type: 'select' })).toEqual({ name: 'settings', focus: 0 })
})

test('browser: left/right cambia de card y reinicia el foco', () => {
  expect(reduce({ name: 'browser', card: 0, focus: 1 }, { type: 'move', dir: 'right' })).toEqual({ name: 'browser', card: 1, focus: 0 })
  expect(reduce({ name: 'browser', card: 1, focus: 0 }, { type: 'move', dir: 'right' })).toEqual({ name: 'browser', card: 1, focus: 0 })
  expect(reduce({ name: 'browser', card: 1, focus: 2 }, { type: 'move', dir: 'left' })).toEqual({ name: 'browser', card: 0, focus: 0 })
})

test('browser: up/down se queda dentro del rango de la card', () => {
  // card 1 tiene 3 partidas (sonda, teaching, starbucks)
  expect(reduce({ name: 'browser', card: 1, focus: 2 }, { type: 'move', dir: 'down' })).toEqual({ name: 'browser', card: 1, focus: 2 })
  expect(reduce({ name: 'browser', card: 1, focus: 0 }, { type: 'move', dir: 'down' })).toEqual({ name: 'browser', card: 1, focus: 1 })
  expect(reduce({ name: 'browser', card: 1, focus: 0 }, { type: 'move', dir: 'up' })).toEqual({ name: 'browser', card: 1, focus: 0 })
})

test('browser select → save; back desde save → browser con el mismo foco; back desde browser → menu', () => {
  const opened = reduce({ name: 'browser', card: 1, focus: 1 }, { type: 'select' })
  expect(opened).toEqual({ name: 'save', card: 1, saveId: 'teaching' })
  expect(reduce(opened, { type: 'back' })).toEqual({ name: 'browser', card: 1, focus: 1 })
  expect(reduce({ name: 'browser', card: 1, focus: 1 }, { type: 'back' })).toEqual({ name: 'menu', focus: 0 })
})

test('focus fija el foco dentro del rango (para clics)', () => {
  expect(reduce({ name: 'menu', focus: 0 }, { type: 'focus', index: 1 })).toEqual({ name: 'menu', focus: 1 })
  expect(reduce({ name: 'browser', card: 0, focus: 0 }, { type: 'focus', index: 9 })).toEqual({ name: 'browser', card: 0, focus: 1 })
  expect(reduce({ name: 'settings', focus: 0 }, { type: 'focus', index: 1 })).toEqual({ name: 'settings', focus: 1 })
})

test('settings: up/down dentro de SETTINGS_ITEMS y back → menu con foco en settings', () => {
  expect(reduce({ name: 'settings', focus: SETTINGS_ITEMS - 1 }, { type: 'move', dir: 'down' })).toEqual({ name: 'settings', focus: SETTINGS_ITEMS - 1 })
  expect(reduce({ name: 'settings', focus: 0 }, { type: 'move', dir: 'down' })).toEqual({ name: 'settings', focus: 1 })
  expect(reduce({ name: 'settings', focus: 0 }, { type: 'back' })).toEqual({ name: 'menu', focus: 1 })
})
