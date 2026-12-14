import { act, fireEvent, render, screen } from '@testing-library/react'
import { LanguageProvider } from '../i18n'
import { MainMenu } from './MainMenu'

const setup = (focus: 0 | 1 = 0) => {
  const dispatch = vi.fn()
  const view = render(
    <LanguageProvider>
      <MainMenu focus={focus} dispatch={dispatch} />
    </LanguageProvider>,
  )
  return { dispatch, ...view }
}

test('opciones Browser y System Configuration, la enfocada con aria-current', () => {
  setup(1)
  expect(screen.getByRole('button', { name: 'System Configuration' })).toHaveAttribute('aria-current', 'true')
  expect(screen.getByRole('button', { name: 'Browser' })).not.toHaveAttribute('aria-current')
})

test('no muestra el nombre arriba (la info vive en System Configuration)', () => {
  setup()
  expect(screen.queryByText('Fabián Ayala Castillo')).not.toBeInTheDocument()
})

test('clic en una opción la enfoca y la selecciona', () => {
  const { dispatch } = setup()
  fireEvent.click(screen.getByRole('button', { name: 'System Configuration' }))
  expect(dispatch.mock.calls).toEqual([[{ type: 'focus', index: 1 }], [{ type: 'select' }]])
})

test('anillo de puntos y ayudas Enter y Version; clic en Version despacha options', () => {
  const { dispatch, container } = setup()
  expect(container.querySelector('.orbit canvas')).toBeInTheDocument()
  expect(screen.getByText('Enter')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: /Version/ }))
  expect(dispatch).toHaveBeenCalledWith({ type: 'options' })
})

test('en español muestra Explorador', () => {
  localStorage.setItem('lang', 'es')
  setup()
  expect(screen.getByRole('button', { name: 'Explorador' })).toBeInTheDocument()
})

test('contador de secretos: 0/3 al inicio, se abre como checklist y se actualiza al encontrar uno', async () => {
  const { markFound } = await import('../easter/found')
  setup()
  const counter = screen.getByRole('button', { name: /Secrets 0\/3/ })
  fireEvent.click(counter)
  expect(screen.getAllByText('???')).toHaveLength(3)
  act(() => markFound('konami'))
  expect(screen.getByRole('button', { name: /Secrets 1\/3/ })).toBeInTheDocument()
  expect(screen.getByText('Secret memory card')).toBeInTheDocument()
  expect(screen.getAllByText('???')).toHaveLength(2)
})

test('la guía del Tee se abre sola la primera vez, no la segunda, y "?" la reabre', () => {
  vi.useFakeTimers()
  try {
    localStorage.removeItem('menuTour')
    const first = setup()
    act(() => vi.advanceTimersByTime(800))
    expect(document.querySelector('.menu-tour')).toHaveTextContent('Hi there!')
    act(() => (document.querySelector('.menu-tour__skip') as HTMLButtonElement).click())
    expect(localStorage.getItem('menuTour')).toBe('1')
    first.unmount()

    setup()
    act(() => vi.advanceTimersByTime(800))
    expect(document.querySelector('.menu-tour')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Guide' }))
    expect(document.querySelector('.menu-tour')).toHaveTextContent('Hi there!')
  } finally {
    vi.useRealTimers()
  }
})
