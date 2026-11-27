import { fireEvent, render, screen } from '@testing-library/react'
import { LanguageProvider } from '../i18n'
import { MainMenu } from './MainMenu'

const setup = (focus: 0 | 1 = 0) => {
  const dispatch = vi.fn()
  render(
    <LanguageProvider>
      <MainMenu focus={focus} dispatch={dispatch} />
    </LanguageProvider>,
  )
  return dispatch
}

test('muestra nombre y rol', () => {
  setup()
  expect(screen.getByText('Fabián Ayala Castillo')).toBeInTheDocument()
  expect(screen.getByText(/full-stack developer/i)).toBeInTheDocument()
})

test('la opción enfocada lleva aria-current', () => {
  setup(1)
  expect(screen.getByRole('button', { name: 'System Settings' })).toHaveAttribute('aria-current', 'true')
  expect(screen.getByRole('button', { name: 'Browser' })).not.toHaveAttribute('aria-current')
})

test('clic en System Settings enfoca la opción 1 y la selecciona', () => {
  const dispatch = setup()
  fireEvent.click(screen.getByRole('button', { name: 'System Settings' }))
  expect(dispatch.mock.calls).toEqual([[{ type: 'focus', index: 1 }], [{ type: 'select' }]])
})

test('en español muestra Explorador', () => {
  localStorage.setItem('lang', 'es')
  setup()
  expect(screen.getByRole('button', { name: 'Explorador' })).toBeInTheDocument()
})

test('botón de silencio alterna y persiste', () => {
  setup()
  fireEvent.click(screen.getByRole('button', { name: 'Mute sound' }))
  expect(localStorage.getItem('muted')).toBe('1')
  expect(screen.getByRole('button', { name: 'Enable sound' })).toBeInTheDocument()
})

test('muestra el anillo de puntos y las ayudas de teclas', () => {
  const { container } = render(
    <LanguageProvider>
      <MainMenu focus={0} dispatch={vi.fn()} />
    </LanguageProvider>,
  )
  expect(container.querySelectorAll('.orbit-dot').length).toBeGreaterThanOrEqual(8)
  expect(screen.getByText('Enter')).toBeInTheDocument()
  expect(screen.getByText('Select')).toBeInTheDocument()
})
