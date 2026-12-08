import { act, fireEvent, render, screen } from '@testing-library/react'
import { LanguageProvider } from '../i18n'
import { BootIntro } from './BootIntro'

const setup = (durationMs = 7000) => {
  const onDone = vi.fn()
  render(
    <LanguageProvider>
      <BootIntro onDone={onDone} durationMs={durationMs} />
    </LanguageProvider>,
  )
  return onDone
}

afterEach(() => {
  vi.useRealTimers()
})

test('una tecla llama onDone una sola vez', () => {
  const onDone = setup()
  fireEvent.keyDown(window, { key: 'x' })
  fireEvent.keyDown(window, { key: 'y' })
  fireEvent.pointerDown(window)
  expect(onDone).toHaveBeenCalledTimes(1)
})

test('con timers falsos, onDone se llama al cumplir durationMs', () => {
  vi.useFakeTimers()
  const onDone = setup(7000)
  act(() => vi.advanceTimersByTime(6999))
  expect(onDone).not.toHaveBeenCalled()
  act(() => vi.advanceTimersByTime(1))
  expect(onDone).toHaveBeenCalledTimes(1)
})

test('saltar y luego cumplir el tiempo no llama dos veces', () => {
  vi.useFakeTimers()
  const onDone = setup(7000)
  fireEvent.keyDown(window, { key: 'Enter' })
  act(() => vi.advanceTimersByTime(8000))
  expect(onDone).toHaveBeenCalledTimes(1)
})

test('sin WebGL, la intro muestra el avatar y "fabi / > full_stack_engineer" como imagen y texto reales', () => {
  setup()
  expect(document.querySelector('img.mark-avatar')).toHaveAttribute('src', '/fabi-avatar.png')
  expect(screen.getByText('fabi')).toBeInTheDocument()
  expect(screen.getByText('full_stack_engineer')).toBeInTheDocument()
  expect(screen.queryByText('Fabián Ayala Castillo')).not.toBeInTheDocument()
  expect(screen.queryByText('Full Stack Developer')).not.toBeInTheDocument()
})
