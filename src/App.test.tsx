import { act, fireEvent, render, screen } from '@testing-library/react'
import App from './App'

vi.mock('./webgl', () => ({ hasWebGL: () => true, prefersReducedMotion: () => false }))
vi.mock('./scenes/Stage', () => ({ default: () => <div data-testid="stage" /> }))

// the red-screen easter egg is a dice roll: keep it out of the normal tests
beforeEach(() => {
  vi.spyOn(Math, 'random').mockReturnValue(0.5)
  sessionStorage.clear()
})
afterEach(() => vi.restoreAllMocks())

const key = (k: string) => fireEvent.keyDown(window, { key: k })
const toMenu = () => {
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: /press start/i }))
  key('x') // any key skips the intro
}
const onScreen = (name: string) => document.querySelector(`[data-screen="${name}"]`)

test('arranca en la pantalla START', () => {
  render(<App />)
  expect(screen.getByText(/press start/i)).toBeInTheDocument()
})

test('con WebGL: START lleva a la intro y monta el escenario 3D', async () => {
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: /press start/i }))
  expect(onScreen('boot')).toBeInTheDocument()
  expect(await screen.findByTestId('stage')).toBeInTheDocument()
})

test('una tecla durante la intro la salta y lleva al menú', () => {
  toMenu()
  expect(onScreen('menu')).toBeInTheDocument()
})

test('teclado: abajo + Enter abre la configuración; Escape vuelve', () => {
  toMenu()
  key('ArrowDown')
  key('Enter')
  expect(onScreen('settings')).toBeInTheDocument()
  key('Escape')
  expect(onScreen('menu')).toBeInTheDocument()
})

test('teclado: Browser → card → partida → Details → volver con el mismo foco', () => {
  toMenu()
  key('Enter')
  expect(onScreen('cards')).toBeInTheDocument()
  key('Enter')
  key('ArrowRight')
  key('Enter')
  expect(screen.getByRole('heading', { name: 'Kine Carrasco' })).toBeInTheDocument()
  key('Enter')
  expect(screen.getByText(/Designed and built the site/)).toBeInTheDocument()
  key('Escape') // one Back leaves the save, even with Details open
  expect(screen.getByRole('button', { name: /Kine Carrasco/ })).toHaveAttribute('aria-current', 'true')
})

test('teclado: en configuración, Enter y → sobre Language cambian a español', () => {
  toMenu()
  key('ArrowDown')
  key('Enter') // open System Configuration: About comes first
  expect(screen.getByRole('button', { name: 'About' })).toBeInTheDocument()
  for (let i = 0; i < 3; i++) key('ArrowDown') // About → Skills → Contact → Language
  key('Enter') // choose language
  key('ArrowRight')
  expect(screen.getByRole('heading', { name: 'Configuración del sistema' })).toBeInTheDocument()
})

test('teclado: V en el menú abre Version Information', () => {
  toMenu()
  key('v')
  expect(screen.getByRole('heading', { name: 'Version Information' })).toBeInTheDocument()
})

test('con mala suerte sale la pantalla roja "inserte un disco"; una tecla reinicia a la intro normal', () => {
  vi.mocked(Math.random).mockReturnValue(0)
  vi.useFakeTimers()
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: /press start/i }))
  expect(onScreen('rsod')).toBeInTheDocument()
  expect(JSON.parse(localStorage.getItem('eggs') ?? '[]')).toEqual(['rsod'])
  expect(screen.getByText('or CV format disc.')).toBeInTheDocument()
  act(() => vi.advanceTimersByTime(2000))
  key('x')
  expect(onScreen('boot')).toBeInTheDocument()
  vi.useRealTimers()
})

test('código Konami con flechas en el menú: aparece la tarjeta secreta de DDNet con el enlace al perfil', () => {
  toMenu()
  for (const k of ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight']) key(k)
  expect(onScreen('browser')).toBeInTheDocument()
  expect(screen.getAllByText(/DDNet/).length).toBeGreaterThan(0)
})

test('el código Konami queda anotado como secreto encontrado', () => {
  toMenu()
  for (const k of ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight']) key(k)
  expect(JSON.parse(localStorage.getItem('eggs') ?? '[]')).toEqual(['konami'])
})

test('segunda visita: la intro se salta y Start lleva directo al menú', () => {
  localStorage.setItem('booted', '1')
  vi.spyOn(Math, 'random').mockReturnValue(0.5)
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: /Press START/i }))
  expect(document.querySelector('main')?.dataset.screen).toBe('menu')
})
