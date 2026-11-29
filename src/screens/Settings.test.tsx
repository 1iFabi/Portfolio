import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { LanguageProvider } from '../i18n'
import { SETTINGS_ROWS, type SettingsRow } from '../state'
import { Settings } from './Settings'
import { VersionScreen } from './VersionScreen'

const setup = (row: SettingsRow = 'language', choosing = false, display = false) => {
  const dispatch = vi.fn()
  const view = render(
    <LanguageProvider>
      <Settings focus={SETTINGS_ROWS.indexOf(row)} choosing={choosing} display={display} dispatch={dispatch} />
    </LanguageProvider>,
  )
  return { dispatch, ...view }
}

test('una opción a la vez: título amarillo, Language con su valor, fecha y hora arriba', () => {
  const { container } = setup()
  expect(screen.getByRole('heading', { name: 'System Configuration' })).toHaveClass('ps-title')
  expect(screen.getByText('System Language')).toBeInTheDocument()
  expect(screen.getByText('English')).toBeInTheDocument()
  expect(screen.queryByText('Sound')).toBeNull()
  expect(container.querySelector('.sys-date')?.textContent).toMatch(/\d{2}\/\d{2}\/\d{4}/)
  expect(container.querySelector('.sys-time')?.textContent).toMatch(/\d{2}:\d{2}:\d{2}/)
})

test('flechas ▲▼ mueven entre opciones', () => {
  const { dispatch } = setup()
  fireEvent.click(screen.getByRole('button', { name: /next option/i }))
  expect(dispatch).toHaveBeenCalledWith({ type: 'focus', index: SETTINGS_ROWS.indexOf('language') + 1 })
})

test('eligiendo idioma: muestra ambas opciones y → cambia todo a español', () => {
  setup('language', true)
  expect(screen.getByText('Español')).toBeInTheDocument()
  fireEvent.keyDown(window, { key: 'ArrowRight' })
  expect(screen.getByRole('heading', { name: 'Configuración del sistema' })).toBeInTheDocument()
})

test('eligiendo sonido: → lo apaga y queda guardado', () => {
  setup('sound', true)
  fireEvent.keyDown(window, { key: 'ArrowRight' })
  expect(localStorage.getItem('muted')).toBe('1')
})

test('Perfil: nombre, rol y universidad juntos; Tecnologías', () => {
  setup('about')
  expect(screen.getByText('Fabián Ayala Castillo')).toBeInTheDocument()
  expect(screen.getByText("Universidad de O'Higgins")).toBeInTheDocument()
  cleanup()
  setup('skills')
  expect(screen.getByText('Python')).toBeInTheDocument()
})

test('Contacto: los cuatro enlaces, CV descargable, sin teléfono; eligiendo, → y Enter abren GitHub', () => {
  const { container } = setup('contact')
  expect(screen.getByRole('link', { name: /fabiayala2010@hotmail\.com/ })).toHaveAttribute('href', 'mailto:fabiayala2010@hotmail.com')
  expect(screen.getByRole('link', { name: /LinkedIn/ })).toHaveAttribute('href', 'https://www.linkedin.com/in/fabian-ayala-c/')
  expect(screen.getByRole('link', { name: /^CV \(PDF\)/ })).toHaveAttribute('download')
  expect(container.querySelector('a[href^="tel:"]')).toBeNull()
  cleanup()
  setup('contact', true)
  const gh = screen.getByRole('link', { name: /GitHub/ })
  expect(gh).toHaveAttribute('href', 'https://github.com/1iFabi')
  const click = vi.spyOn(gh, 'click').mockImplementation(() => {})
  fireEvent.keyDown(window, { key: 'ArrowRight' })
  fireEvent.keyDown(window, { key: 'Enter' })
  expect(click).toHaveBeenCalled()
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

test('□ Display (tecla D o clic) pide ver la animación; en modo Display solo quedan fecha, hora y □ Display', () => {
  const { container, dispatch } = setup()
  expect(container.querySelector('.key-hint img[src="/icons/square.png"]')).toBeInTheDocument()
  fireEvent.keyDown(window, { key: 'd' })
  expect(dispatch).toHaveBeenCalledWith({ type: 'display' })
  cleanup()
  const shown = setup('language', false, true)
  expect(screen.queryByRole('heading', { name: 'System Configuration' })).toBeNull()
  expect(shown.container.querySelector('.sys-date')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: /Display/ }))
  expect(shown.dispatch).toHaveBeenCalledWith({ type: 'display' })
})

test('las ayudas usan los íconos: × Enter y ○ Back', () => {
  const { container } = setup()
  expect(container.querySelector('.key-hint img[src="/icons/cross.png"]')).toBeInTheDocument()
  expect(container.querySelector('.key-hint img[src="/icons/circle.png"]')).toBeInTheDocument()
})

test('la sección de lo que sé se llama Skills, no Hardware', () => {
  setup('skills')
  expect(screen.getByText('Skills')).toBeInTheDocument()
  expect(screen.queryByText('Hardware')).toBeNull()
})

test('Skills: categorías en columna a la izquierda y las tecnologías de la elegida a la derecha', () => {
  setup('skills')
  expect(screen.getByRole('button', { name: 'Programming languages' })).toHaveAttribute('aria-current', 'true')
  expect(screen.getByText('Python')).toBeInTheDocument()
  expect(screen.queryByText('PostgreSQL')).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Data' }))
  expect(screen.getByRole('button', { name: 'Data' })).toHaveAttribute('aria-current', 'true')
  expect(screen.getByText('PostgreSQL')).toBeInTheDocument()
  expect(screen.queryByText('Python')).not.toBeInTheDocument()
  fireEvent.pointerMove(screen.getByRole('button', { name: 'DevOps & tooling' }))
  expect(screen.queryByText('Slurm')).not.toBeInTheDocument() // hovering does not pick it
  fireEvent.click(screen.getByRole('button', { name: 'DevOps & tooling' }))
  expect(screen.getByText('Slurm')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Backend & APIs' }))
  expect(screen.getByText('FastAPI')).toBeInTheDocument()
  expect(screen.getByText('REST & WebSockets')).toBeInTheDocument()
})

test('About usa el formato de Skills: Profile y Summary a la izquierda, el contenido a la derecha', () => {
  setup('about')
  expect(screen.getByRole('button', { name: 'Profile' })).toHaveAttribute('aria-current', 'true')
  expect(screen.getByText('Full Stack Developer')).toBeInTheDocument()
  expect(screen.getByText("Universidad de O'Higgins")).toBeInTheDocument()
  expect(screen.queryByText('Machalí, Chile')).not.toBeInTheDocument()
  expect(screen.queryByText(/Full stack developer interested in software/)).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Summary' }))
  expect(screen.getByText(/Full stack developer interested in software/)).toBeInTheDocument()
  expect(screen.queryByText('Machalí, Chile')).not.toBeInTheDocument()
  cleanup()
  setup('contact')
  expect(screen.getByRole('link', { name: 'GitHub: 1iFabi' })).toHaveAttribute('href', 'https://github.com/1iFabi')
})

test('About: con Enter, las flechas ↑ ↓ eligen entre Profile y Summary', () => {
  setup('about', true)
  fireEvent.keyDown(window, { key: 'ArrowDown' })
  expect(screen.getByText(/Full stack developer interested in software/)).toBeInTheDocument()
})

test('las flechas ▲ ▼ de la sección cambian de sección aunque se esté eligiendo', () => {
  const { dispatch } = setup('about', true)
  fireEvent.click(screen.getByRole('button', { name: /next option|siguiente/i }))
  expect(dispatch).toHaveBeenCalledWith({ type: 'focus', index: 1 })
})

test('Skills: con Enter se eligen las categorías con las flechas ↑ ↓', () => {
  setup('skills', true)
  fireEvent.keyDown(window, { key: 'ArrowDown' })
  expect(screen.getByRole('button', { name: 'Frontend' })).toHaveAttribute('aria-current', 'true')
  expect(screen.getByText('React')).toBeInTheDocument()
  fireEvent.keyDown(window, { key: 'ArrowUp' })
  expect(screen.getByText('Python')).toBeInTheDocument()
})
