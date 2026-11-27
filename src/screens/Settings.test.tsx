import { fireEvent, render, screen } from '@testing-library/react'
import { LanguageProvider } from '../i18n'
import type { SettingsPage } from '../state'
import { Settings } from './Settings'
import { VersionScreen } from './VersionScreen'

const setup = (page: SettingsPage = 'main', focus = 0) => {
  const dispatch = vi.fn()
  const view = render(
    <LanguageProvider>
      <Settings page={page} focus={focus} dispatch={dispatch} />
    </LanguageProvider>,
  )
  return { dispatch, ...view }
}

test('main: título amarillo y filas con valor; Language muestra English', () => {
  setup()
  expect(screen.getByRole('heading', { name: 'System Configuration' })).toHaveClass('ps-title')
  expect(screen.getByRole('button', { name: /Language\s*English/ })).toHaveAttribute('aria-current', 'true')
  expect(screen.getByRole('button', { name: /Sound\s*On/ })).toBeInTheDocument()
})

test('main: clic en Language cambia todo a español', () => {
  setup()
  fireEvent.click(screen.getByRole('button', { name: /Language/ }))
  expect(screen.getByRole('heading', { name: 'Configuración del sistema' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: /Idioma del sistema\s*Español/ })).toBeInTheDocument()
})

test('main: Enter en Sound alterna y persiste', () => {
  setup('main', 1)
  fireEvent.keyDown(window, { key: 'Enter' })
  expect(localStorage.getItem('muted')).toBe('1')
  expect(screen.getByRole('button', { name: /Sound\s*Off/ })).toBeInTheDocument()
})

test('main: clic en Hardware enfoca y selecciona', () => {
  const { dispatch } = setup()
  fireEvent.click(screen.getByRole('button', { name: /Hardware/ }))
  expect(dispatch.mock.calls).toEqual([[{ type: 'focus', index: 2 }], [{ type: 'select' }]])
})

test('about: nombre, universidad, ubicación y versión', () => {
  setup('about')
  expect(screen.getByText('Fabián Ayala Castillo')).toBeInTheDocument()
  expect(screen.getByText("Universidad de O'Higgins")).toBeInTheDocument()
  expect(screen.getByText('Machalí, Chile')).toBeInTheDocument()
  expect(screen.getByText('2026')).toBeInTheDocument()
})

test('hardware: lista las tecnologías', () => {
  setup('hardware')
  expect(screen.getByText('React')).toBeInTheDocument()
  expect(screen.getByText('Django REST')).toBeInTheDocument()
})

test('contact: correo, GitHub, LinkedIn y CV descargable; sin teléfono', () => {
  const { container } = setup('contact')
  expect(screen.getByRole('link', { name: /fabiayala2010@hotmail\.com/ })).toHaveAttribute('href', 'mailto:fabiayala2010@hotmail.com')
  expect(screen.getByRole('link', { name: /GitHub/ })).toHaveAttribute('href', 'https://github.com/1iFabi')
  expect(screen.getByRole('link', { name: /LinkedIn/ })).toHaveAttribute('href', 'https://www.linkedin.com/in/fabian-ayala-c/')
  const cv = screen.getByRole('link', { name: /Résumé/ })
  expect(cv).toHaveAttribute('href', '/cv.pdf')
  expect(cv).toHaveAttribute('download')
  expect(container.querySelector('a[href^="tel:"]')).toBeNull()
})

test('VersionScreen: título y filas de versión', () => {
  render(
    <LanguageProvider>
      <VersionScreen dispatch={vi.fn()} />
    </LanguageProvider>,
  )
  expect(screen.getByRole('heading', { name: 'Version Information' })).toHaveClass('ps-title')
  expect(screen.getByText('three.js r187')).toBeInTheDocument()
})
