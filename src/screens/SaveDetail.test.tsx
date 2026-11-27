import { fireEvent, render, screen } from '@testing-library/react'
import { content } from '../content'
import { LanguageProvider } from '../i18n'
import { SaveDetail } from './SaveDetail'

const genomia = content.cards[0].saves[0]

const setup = () => {
  const onBack = vi.fn()
  render(
    <LanguageProvider>
      <SaveDetail save={genomia} onBack={onBack} />
    </LanguageProvider>,
  )
  return onBack
}

test('muestra título, bullets, tecnologías y trofeo', () => {
  setup()
  expect(screen.getByRole('heading', { name: 'GenomIA' })).toBeInTheDocument()
  expect(screen.getByText(/Vite \+ React on the frontend and Django/)).toBeInTheDocument()
  expect(screen.getByText('Django')).toBeInTheDocument()
  expect(screen.getByText(/ANID IDeA I\+D 2026/)).toBeInTheDocument()
})

test('botón volver llama onBack', () => {
  const onBack = setup()
  fireEvent.click(screen.getByRole('button', { name: 'Back' }))
  expect(onBack).toHaveBeenCalled()
})
