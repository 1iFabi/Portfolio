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
  expect(screen.getByText(/Django/, { selector: '.ps-sub' })).toBeInTheDocument()
  expect(screen.getByText(/ANID IDeA I\+D 2026/)).toBeInTheDocument()
})

test('Details cerrado: el panel queda plegado e inaccesible (para poder animar la apertura)', () => {
  setup(false)
  const panel = screen.getByText(/Vite \+ React on the frontend/).closest('.save-details-wrap')
  expect(panel).toHaveAttribute('inert')
  expect(panel).toHaveAttribute('aria-hidden', 'true')
  expect(panel).not.toHaveAttribute('data-open')
})

test('Details abierto muestra los bullets', () => {
  setup(true)
  const panel = screen.getByText(/Vite \+ React on the frontend/).closest('.save-details-wrap')
  expect(panel).toHaveAttribute('data-open')
  expect(panel).not.toHaveAttribute('inert')
})

test('clic en Details despacha select', () => {
  const dispatch = setup()
  fireEvent.click(screen.getByRole('button', { name: 'Details' }))
  expect(dispatch).toHaveBeenCalledWith({ type: 'select' })
})
