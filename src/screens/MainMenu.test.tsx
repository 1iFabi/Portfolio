import { fireEvent, render, screen } from '@testing-library/react'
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
  expect(container.querySelectorAll('.orbit-dot').length).toBeGreaterThanOrEqual(8)
  expect(screen.getByText('Enter')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: /Version/ }))
  expect(dispatch).toHaveBeenCalledWith({ type: 'options' })
})

test('en español muestra Explorador', () => {
  localStorage.setItem('lang', 'es')
  setup()
  expect(screen.getByRole('button', { name: 'Explorador' })).toBeInTheDocument()
})
