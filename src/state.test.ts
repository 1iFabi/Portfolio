import { initialState, reduce, SETTINGS_PAGES, type Screen } from './state'

const go = (s: Screen, ...actions: Parameters<typeof reduce>[1][]) => actions.reduce(reduce, s)

test('estado inicial es start', () => {
  expect(initialState()).toEqual({ name: 'start' })
})

test('start sin bootSeen va a boot; con bootSeen va al menú', () => {
  expect(reduce({ name: 'start' }, { type: 'start' })).toEqual({ name: 'boot' })
  localStorage.setItem('bootSeen', '1')
  expect(reduce({ name: 'start' }, { type: 'start' })).toEqual({ name: 'menu', focus: 0 })
})

test('bootDone guarda bootSeen y va al menú; fuera de boot se ignora', () => {
  expect(reduce({ name: 'boot' }, { type: 'bootDone' })).toEqual({ name: 'menu', focus: 0 })
  expect(localStorage.getItem('bootSeen')).toBe('1')
  const s: Screen = { name: 'cards', focus: 1 }
  expect(reduce(s, { type: 'bootDone' })).toBe(s)
})

test('start repetido en boot no cambia de pantalla', () => {
  expect(reduce({ name: 'boot' }, { type: 'start' })).toEqual({ name: 'boot' })
})

test('menú: up/down entre Browser y System Configuration', () => {
  expect(reduce({ name: 'menu', focus: 0 }, { type: 'move', dir: 'down' })).toEqual({ name: 'menu', focus: 1 })
  expect(reduce({ name: 'menu', focus: 1 }, { type: 'move', dir: 'down' })).toEqual({ name: 'menu', focus: 1 })
  expect(reduce({ name: 'menu', focus: 1 }, { type: 'focus', index: 0 })).toEqual({ name: 'menu', focus: 0 })
})

test('menú: select abre las memory cards o la configuración; options abre Version', () => {
  expect(reduce({ name: 'menu', focus: 0 }, { type: 'select' })).toEqual({ name: 'cards', focus: 0 })
  expect(reduce({ name: 'menu', focus: 1 }, { type: 'select' })).toEqual({ name: 'settings', page: 'main', focus: 0 })
  expect(reduce({ name: 'menu', focus: 0 }, { type: 'options' })).toEqual({ name: 'version' })
  expect(reduce({ name: 'version' }, { type: 'back' })).toEqual({ name: 'menu', focus: 0 })
})

test('cards: left/right elige card, select entra, back vuelve al menú', () => {
  expect(reduce({ name: 'cards', focus: 0 }, { type: 'move', dir: 'right' })).toEqual({ name: 'cards', focus: 1 })
  expect(reduce({ name: 'cards', focus: 1 }, { type: 'select' })).toEqual({ name: 'browser', card: 1, focus: 0 })
  expect(reduce({ name: 'cards', focus: 1 }, { type: 'back' })).toEqual({ name: 'menu', focus: 0 })
})

test('browser: left/right recorre partidas dentro del rango; back vuelve a cards con la misma card', () => {
  // card 1 tiene 3 partidas (sonda, teaching, starbucks)
  expect(go({ name: 'browser', card: 1, focus: 0 }, { type: 'move', dir: 'right' }, { type: 'move', dir: 'right' }, { type: 'move', dir: 'right' })).toEqual({ name: 'browser', card: 1, focus: 2 })
  expect(reduce({ name: 'browser', card: 1, focus: 0 }, { type: 'move', dir: 'left' })).toEqual({ name: 'browser', card: 1, focus: 0 })
  expect(reduce({ name: 'browser', card: 1, focus: 2 }, { type: 'back' })).toEqual({ name: 'cards', focus: 1 })
})

test('browser select abre la partida; select en la partida alterna Details; back vuelve con el mismo foco', () => {
  const opened = reduce({ name: 'browser', card: 1, focus: 1 }, { type: 'select' }) as Extract<Screen, { name: 'save' }>
  expect(opened).toEqual({ name: 'save', card: 1, saveId: 'teaching', details: false })
  expect(reduce(opened, { type: 'select' })).toEqual({ ...opened, details: true })
  expect(reduce({ ...opened, details: true }, { type: 'back' })).toEqual(opened)
  expect(reduce(opened, { type: 'back' })).toEqual({ name: 'browser', card: 1, focus: 1 })
})

test('settings: filas del main, select entra a páginas con subpágina y back vuelve', () => {
  const main: Screen = { name: 'settings', page: 'main', focus: 0 }
  expect(go(main, ...Array(9).fill({ type: 'move', dir: 'down' }))).toEqual({ ...main, focus: SETTINGS_PAGES.length - 1 })
  const hw = SETTINGS_PAGES.indexOf('hardware')
  expect(reduce({ ...main, focus: hw }, { type: 'select' })).toEqual({ name: 'settings', page: 'hardware', focus: 0 })
  expect(reduce({ name: 'settings', page: 'hardware', focus: 0 }, { type: 'back' })).toEqual({ ...main, focus: hw })
  expect(reduce(main, { type: 'back' })).toEqual({ name: 'menu', focus: 1 })
})

test('settings: language y sound no cambian de página al seleccionar (los maneja la pantalla)', () => {
  const lang = { name: 'settings', page: 'main', focus: SETTINGS_PAGES.indexOf('language') } as const
  expect(reduce(lang, { type: 'select' })).toEqual(lang)
  const sound = { name: 'settings', page: 'main', focus: SETTINGS_PAGES.indexOf('sound') } as const
  expect(reduce(sound, { type: 'select' })).toEqual(sound)
})

test('settings: contact tiene 4 filas navegables', () => {
  const contact: Screen = { name: 'settings', page: 'contact', focus: 0 }
  expect(go(contact, ...Array(6).fill({ type: 'move', dir: 'down' }))).toEqual({ ...contact, focus: 3 })
})

test('focus repetido devuelve el mismo objeto (no re-render en cada movimiento del puntero)', () => {
  const s: Screen = { name: 'menu', focus: 1 }
  expect(reduce(s, { type: 'focus', index: 1 })).toBe(s)
})
