import { initialState, reduce, SETTINGS_ROWS, type Screen } from './state'

const go = (s: Screen, ...actions: Parameters<typeof reduce>[1][]) => actions.reduce(reduce, s)

test('estado inicial es start', () => {
  expect(initialState()).toEqual({ name: 'start' })
})

test('start siempre muestra la intro, aunque ya se haya visto antes', () => {
  localStorage.setItem('bootSeen', '1')
  expect(reduce({ name: 'start' }, { type: 'start' })).toEqual({ name: 'boot' })
})

test('bootDone va al menú; fuera de boot se ignora', () => {
  expect(reduce({ name: 'boot' }, { type: 'bootDone' })).toEqual({ name: 'menu', focus: 0 })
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
  expect(reduce({ name: 'menu', focus: 1 }, { type: 'select' })).toEqual({ name: 'settings', focus: 0, choosing: false, display: false })
  expect(reduce({ name: 'menu', focus: 0 }, { type: 'options' })).toEqual({ name: 'version' })
  expect(reduce({ name: 'version' }, { type: 'back' })).toEqual({ name: 'menu', focus: 0 })
})

test('menú: replay vuelve a mostrar la intro; en otras pantallas no hace nada', () => {
  expect(reduce({ name: 'menu', focus: 1 }, { type: 'replay' })).toEqual({ name: 'boot' })
  expect(reduce({ name: 'version' }, { type: 'replay' })).toEqual({ name: 'version' })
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
  expect(reduce({ ...opened, details: true }, { type: 'back' })).toEqual({ name: 'browser', card: 1, focus: 1 }) // Back goes straight back, even with Details open
  expect(reduce(opened, { type: 'back' })).toEqual({ name: 'browser', card: 1, focus: 1 })
})

test('settings: una opción a la vez; ↑↓ recorre todas las filas y back vuelve al menú', () => {
  const s: Screen = { name: 'settings', focus: 0, choosing: false, display: false }
  expect(go(s, ...Array(30).fill({ type: 'move', dir: 'down' }))).toEqual({ ...s, focus: SETTINGS_ROWS.length - 1 })
  expect(reduce(s, { type: 'back' })).toEqual({ name: 'menu', focus: 1 })
})

test('settings: Enter en Language/Sound abre la elección; Enter o back la cierran; ↑↓ no se mueven mientras elige', () => {
  const lang: Screen = { name: 'settings', focus: SETTINGS_ROWS.indexOf('language'), choosing: false, display: false }
  const choosing = reduce(lang, { type: 'select' })
  expect(choosing).toEqual({ ...lang, choosing: true })
  expect(reduce(choosing, { type: 'move', dir: 'down' })).toBe(choosing)
  expect(reduce(choosing, { type: 'select' })).toEqual(lang)
  expect(reduce(choosing, { type: 'back' })).toEqual(lang)
})

test('settings: cinco opciones, como los cinco cubos', () => {
  expect(SETTINGS_ROWS).toEqual(['about', 'skills', 'contact', 'language', 'sound'])
})

test('settings: Enter en Contacto abre la elección de enlace', () => {
  const contact: Screen = { name: 'settings', focus: SETTINGS_ROWS.indexOf('contact'), choosing: false, display: false }
  expect(reduce(contact, { type: 'select' })).toEqual({ ...contact, choosing: true })
})

test('focus repetido devuelve el mismo objeto (no re-render en cada movimiento del puntero)', () => {
  const s: Screen = { name: 'menu', focus: 1 }
  expect(reduce(s, { type: 'focus', index: 1 })).toBe(s)
})

test('con mala suerte, START lleva a la pantalla roja; cualquier tecla "reinicia" y entra la intro normal', () => {
  const rsod = reduce({ name: 'start' }, { type: 'start', unlucky: true })
  expect(rsod).toEqual({ name: 'rsod' })
  expect(reduce(rsod, { type: 'move', dir: 'down' })).toBe(rsod)
  expect(reduce(rsod, { type: 'start' })).toEqual({ name: 'boot' })
})

test('Display oculta el texto y deja ver la animación; Display, Back o Enter vuelven al texto', () => {
  const s: Screen = { name: 'settings', focus: 2, choosing: false, display: false }
  const shown = reduce(s, { type: 'display' })
  expect(shown).toEqual({ ...s, display: true })
  expect(reduce(shown, { type: 'move', dir: 'down' })).toBe(shown)
  for (const type of ['display', 'back', 'select'] as const) expect(reduce(shown, { type })).toEqual(s)
})

test('secreto: desde el menú abre la Memory Card 3 (DDNet); Back vuelve al menú, y la lista de tarjetas sigue mostrando solo dos', () => {
  const secret = reduce({ name: 'menu', focus: 0 }, { type: 'secret' })
  expect(secret).toEqual({ name: 'browser', card: 2, focus: 0 })
  expect(reduce(secret, { type: 'back' })).toEqual({ name: 'menu', focus: 0 })
  expect(reduce({ name: 'cards', focus: 1 }, { type: 'move', dir: 'right' })).toEqual({ name: 'cards', focus: 1 })
})

test('About y Skills se abren con Enter como Language: About muestra el resumen, Skills cambia de categoría', () => {
  const about = { name: 'settings', focus: 0, choosing: false, display: false } as const
  expect(reduce(about, { type: 'select' })).toEqual({ ...about, choosing: true })
  expect(reduce({ ...about, focus: 1 }, { type: 'select' })).toEqual({ ...about, focus: 1, choosing: true })
})

test('segunda visita: Start salta la intro y va directo al menú', () => {
  expect(reduce({ name: 'start' }, { type: 'start', skipIntro: true })).toEqual({ name: 'menu', focus: 0 })
  expect(reduce({ name: 'start' }, { type: 'start', unlucky: true, skipIntro: true })).toEqual({ name: 'rsod' })
})

test('eligiendo dentro de una sección, ir a otra sección (cubo o ▲ ▼) sale de la elección', () => {
  const s = { name: 'settings', focus: 0, choosing: true, display: false } as const
  expect(reduce(s, { type: 'focus', index: 2 })).toEqual({ ...s, focus: 2, choosing: false })
})
