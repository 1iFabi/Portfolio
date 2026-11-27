import { fireEvent, render, screen } from '@testing-library/react'
import { LanguageProvider } from '../i18n'
import { StartScreen } from './StartScreen'

const setup = () => {
  const onStart = vi.fn()
  render(
    <LanguageProvider>
      <StartScreen onStart={onStart} />
    </LanguageProvider>,
  )
  return onStart
}

test('muestra Press START', () => {
  setup()
  expect(screen.getByText('Press START')).toBeInTheDocument()
})

test('Enter llama onStart una vez aunque se repita', () => {
  const onStart = setup()
  fireEvent.keyDown(window, { key: 'Enter' })
  fireEvent.keyDown(window, { key: 'Enter', repeat: true })
  fireEvent.keyDown(window, { key: 'Enter' })
  expect(onStart).toHaveBeenCalledTimes(1)
})

test('clic llama onStart', () => {
  const onStart = setup()
  fireEvent.click(screen.getByRole('button'))
  expect(onStart).toHaveBeenCalledTimes(1)
})

test('otras teclas no inician', () => {
  const onStart = setup()
  fireEvent.keyDown(window, { key: 'a' })
  expect(onStart).not.toHaveBeenCalled()
})
