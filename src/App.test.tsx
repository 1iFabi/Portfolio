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
