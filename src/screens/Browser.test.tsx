import { fireEvent, render, screen } from '@testing-library/react'
import { LanguageProvider } from '../i18n'
import { Browser } from './Browser'

const setup = (card: 0 | 1, focus = 0) => {
  const dispatch = vi.fn()
  render(
    <LanguageProvider>
      <Browser card={card} focus={focus} dispatch={dispatch} />
    </LanguageProvider>,
  )
  return dispatch
}

test('card 0 lista GenomIA y Kine Carrasco con fechas', () => {
  setup(0)
  expect(screen.getByText('Memory Card 1 · Projects')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: /GenomIA/ })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: /Kine Carrasco/ })).toBeInTheDocument()
  expect(screen.getAllByText('2025/08 – 2026/01').length).toBeGreaterThan(0)
})

test('card 1 lista Sonda, Ayudantías y Starbucks', () => {
  setup(1)
  expect(screen.getByRole('button', { name: /Sonda/ })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: /Teaching Assistant/ })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: /Starbucks/ })).toBeInTheDocument()
})

test('la partida enfocada lleva aria-current y su resumen se muestra', () => {
  setup(1, 2)
  expect(screen.getByRole('button', { name: /Starbucks/ })).toHaveAttribute('aria-current', 'true')
  expect(screen.getByText('Hard mode: rush hour.')).toBeInTheDocument()
})

test('clic en una partida la enfoca y la abre', () => {
  const dispatch = setup(0)
  fireEvent.click(screen.getByRole('button', { name: /Kine Carrasco/ }))
  expect(dispatch.mock.calls).toEqual([[{ type: 'focus', index: 1 }], [{ type: 'select' }]])
})

test('botón siguiente card despacha move right', () => {
  const dispatch = setup(0)
  fireEvent.click(screen.getByRole('button', { name: /next memory card/i }))
  expect(dispatch).toHaveBeenCalledWith({ type: 'move', dir: 'right' })
})
