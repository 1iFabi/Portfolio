import { fireEvent, render, screen } from '@testing-library/react'
import { LanguageProvider } from '../i18n'
import { Settings } from './Settings'

const setup = (focus = 0) => {
  const dispatch = vi.fn()
  const { container } = render(
    <LanguageProvider>
      <Settings focus={focus} dispatch={dispatch} />
    </LanguageProvider>,
  )
  return { dispatch, container }
}

test('elegir Spanish cambia el texto visible a español', () => {
  setup()
  expect(screen.getByRole('heading', { name: 'System Language' })).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: /Spanish/ }))
  expect(screen.getByRole('heading', { name: 'Idioma del sistema' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: /Español/ })).toHaveAttribute('aria-pressed', 'true')
})

test('Portugués visible pero deshabilitado', () => {
  setup()
  expect(screen.getByRole('button', { name: /Portuguese/ })).toBeDisabled()
})

test('la fila enfocada lleva aria-current', () => {
  setup(1)
  expect(screen.getByRole('button', { name: /Spanish/ })).toHaveAttribute('aria-current', 'true')
})

test('contacto: correo, GitHub, LinkedIn y descarga del CV; sin teléfono', () => {
  const { container } = setup()
  expect(screen.getByRole('link', { name: /fabiayala2010@hotmail\.com/ })).toHaveAttribute('href', 'mailto:fabiayala2010@hotmail.com')
  expect(screen.getByRole('link', { name: /GitHub/ })).toHaveAttribute('href', 'https://github.com/1iFabi')
  expect(screen.getByRole('link', { name: /LinkedIn/ })).toHaveAttribute('href', 'https://www.linkedin.com/in/fabian-ayala-c/')
  const cv = screen.getByRole('link', { name: 'Download CV (PDF)' })
  expect(cv).toHaveAttribute('href', '/cv.pdf')
  expect(cv).toHaveAttribute('download')
  expect(container.querySelector('a[href^="tel:"]')).toBeNull()
})

test('información del sistema muestra universidad y versión', () => {
  setup()
  expect(screen.getByText("Universidad de O'Higgins")).toBeInTheDocument()
  expect(screen.getByText('2026')).toBeInTheDocument()
})
