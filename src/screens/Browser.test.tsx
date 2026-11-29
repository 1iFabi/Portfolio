import { act, fireEvent, render, screen } from '@testing-library/react'
import { LanguageProvider } from '../i18n'
import { Browser, Cards } from './Browser'

const wrap = (ui: React.ReactNode) => render(<LanguageProvider>{ui}</LanguageProvider>)

afterEach(() => {
  vi.useRealTimers()
})

test('Cards: muestra las dos memory cards y el título de la enfocada en amarillo', () => {
  wrap(<Cards focus={1} dispatch={vi.fn()} />)
  expect(screen.getByRole('button', { name: /Memory Card 1/ })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: /Memory Card 2/ })).toHaveAttribute('aria-current', 'true')
  expect(screen.getByRole('heading', { name: 'Memory Card 2' })).toHaveClass('ps-title')
})

test('Cards: clic en una card la enfoca y entra', () => {
  const dispatch = vi.fn()
  wrap(<Cards focus={0} dispatch={dispatch} />)
  fireEvent.click(screen.getByRole('button', { name: /Memory Card 2/ }))
  expect(dispatch.mock.calls).toEqual([[{ type: 'focus', index: 1 }], [{ type: 'select' }]])
})

test('Browser: muestra Now loading... y desaparece', () => {
  vi.useFakeTimers()
  wrap(<Browser card={0} focus={0} dispatch={vi.fn()} />)
  expect(screen.getByText('Now loading...')).toBeInTheDocument()
  act(() => vi.advanceTimersByTime(2000))
  expect(screen.queryByText('Now loading...')).not.toBeInTheDocument()
})

test('Browser: lista las partidas de la card y el título de la enfocada en amarillo', () => {
  wrap(<Browser card={1} focus={2} dispatch={vi.fn()} />)
  expect(screen.getByText('Memory Card 2')).toBeInTheDocument()
  expect(screen.getByText(/3 saves/)).toBeInTheDocument()
  expect(screen.getByRole('button', { name: /Starbucks/ })).toHaveAttribute('aria-current', 'true')
  expect(screen.getByRole('heading', { name: /Starbucks/ })).toHaveClass('ps-title')
})

test('Browser: clic en una partida la enfoca y la abre', () => {
  const dispatch = vi.fn()
  wrap(<Browser card={0} focus={0} dispatch={dispatch} />)
  fireEvent.click(screen.getByRole('button', { name: /Kine Carrasco/ }))
  expect(dispatch.mock.calls).toEqual([[{ type: 'focus', index: 1 }], [{ type: 'select' }]])
})

test('Cards: el resumen profesional del CV empieza cerrado y se abre con un clic', () => {
  wrap(<Cards focus={0} dispatch={vi.fn()} />)
  const toggle = screen.getByRole('button', { name: /Professional summary/ })
  expect(toggle).toHaveAttribute('aria-expanded', 'false')
  expect(screen.queryByText(/Full stack developer interested in software/)).not.toBeInTheDocument()
  fireEvent.click(toggle)
  expect(toggle).toHaveAttribute('aria-expanded', 'true')
  expect(screen.getByText(/Full stack developer interested in software/)).toBeInTheDocument()
})

test('Cards: si llega desde About, el resumen ya está abierto y sin la línea de estudiante', () => {
  wrap(<Cards focus={0} summary dispatch={vi.fn()} />)
  expect(screen.getByRole('button', { name: /Professional summary/ })).toHaveAttribute('aria-expanded', 'true')
  expect(screen.queryByText(/Computer Engineering student/)).not.toBeInTheDocument()
})
