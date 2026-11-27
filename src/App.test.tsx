import { render, screen } from '@testing-library/react'
import App from './App'

test('arranca en la pantalla START', () => {
  render(<App />)
  expect(screen.getByText(/press start/i)).toBeInTheDocument()
})
