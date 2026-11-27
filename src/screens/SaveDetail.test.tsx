import { fireEvent, render, screen } from '@testing-library/react'
import { content } from '../content'
import { LanguageProvider } from '../i18n'
import { SaveDetail } from './SaveDetail'

const genomia = content.cards[0].saves[0]

const setup = (details = false) => {
  const dispatch = vi.fn()
  render(
    <LanguageProvider>
      <SaveDetail card={0} save={genomia} details={details} dispatch={dispatch} />
    </LanguageProvider>,
  )
  return dispatch
}

test('muestra la card, el título en amarillo, fechas, tecnologías y trofeo', () => {
  setup()
  expect(screen.getByText('Memory Card 1')).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'GenomIA' })).toHaveClass('ps-title')
  expect(screen.getByText('2025/08 – 2026/01')).toBeInTheDocument()
  expect(screen.getByText(/Django/)).toBeInTheDocument()
  expect(screen.getByText(/ANID IDeA I\+D 2026/)).toBeInTheDocument()
})

test('Details cerrado no muestra los bullets; abierto sí', () => {
  setup(false)
  expect(screen.queryByText(/Vite \+ React on the frontend/)).not.toBeInTheDocument()
})

test('Details abierto muestra los bullets', () => {
  setup(true)
  expect(screen.getByText(/Vite \+ React on the frontend/)).toBeInTheDocument()
})

test('clic en Details despacha select', () => {
  const dispatch = setup()
  fireEvent.click(screen.getByRole('button', { name: 'Details' }))
  expect(dispatch).toHaveBeenCalledWith({ type: 'select' })
})
