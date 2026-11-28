import { fireEvent, render, screen } from '@testing-library/react'
import App from './App'

vi.mock('./webgl', () => ({ hasWebGL: () => false, prefersReducedMotion: () => false }))
vi.mock('./scenes/Stage', () => ({ default: () => <div data-testid="stage" /> }))

test('sin WebGL: tras START va directo al menú y no monta el escenario 3D', () => {
  vi.spyOn(Math, 'random').mockReturnValue(0.5) // no red-screen easter egg roll
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: /press start/i }))
  expect(document.querySelector('[data-screen="menu"]')).toBeInTheDocument()
  expect(screen.queryByTestId('stage')).not.toBeInTheDocument()
})
