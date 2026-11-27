import { fireEvent, render, screen } from '@testing-library/react'
import App from './App'

vi.mock('./webgl', () => ({ hasWebGL: () => true, prefersReducedMotion: () => false }))
vi.mock('./scenes/Stage', () => ({ default: () => <div data-testid="stage" /> }))

test('arranca en la pantalla START', () => {
  render(<App />)
  expect(screen.getByText(/press start/i)).toBeInTheDocument()
})

test('con WebGL: START lleva a la intro y monta el escenario 3D', async () => {
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: /press start/i }))
  expect(document.querySelector('[data-screen="boot"]')).toBeInTheDocument()
  expect(await screen.findByTestId('stage')).toBeInTheDocument()
})

test('con bootSeen, START va directo al menú', () => {
  localStorage.setItem('bootSeen', '1')
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: /press start/i }))
  expect(document.querySelector('[data-screen="menu"]')).toBeInTheDocument()
})

test('teclado: flecha abajo + Enter en el menú abre la configuración; Escape vuelve', () => {
  localStorage.setItem('bootSeen', '1')
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: /press start/i }))
  fireEvent.keyDown(window, { key: 'ArrowDown' })
  fireEvent.keyDown(window, { key: 'Enter' })
  expect(document.querySelector('[data-screen="settings"]')).toBeInTheDocument()
  fireEvent.keyDown(window, { key: 'Escape' })
  expect(document.querySelector('[data-screen="menu"]')).toBeInTheDocument()
})

test('explorador: Enter abre la partida y Escape vuelve con el mismo foco', () => {
  localStorage.setItem('bootSeen', '1')
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: /press start/i }))
  fireEvent.keyDown(window, { key: 'Enter' })
  fireEvent.keyDown(window, { key: 'ArrowDown' })
  fireEvent.keyDown(window, { key: 'Enter' })
  expect(screen.getByRole('heading', { name: 'Kine Carrasco' })).toBeInTheDocument()
  fireEvent.keyDown(window, { key: 'Escape' })
  expect(screen.getByRole('button', { name: /Kine Carrasco/ })).toHaveAttribute('aria-current', 'true')
})

test('configuración: flecha abajo + Enter cambia el idioma a español', () => {
  localStorage.setItem('bootSeen', '1')
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: /press start/i }))
  fireEvent.keyDown(window, { key: 'ArrowDown' })
  fireEvent.keyDown(window, { key: 'Enter' })
  fireEvent.keyDown(window, { key: 'ArrowDown' })
  fireEvent.keyDown(window, { key: 'Enter' })
  expect(screen.getByRole('heading', { name: 'Idioma del sistema' })).toBeInTheDocument()
})
