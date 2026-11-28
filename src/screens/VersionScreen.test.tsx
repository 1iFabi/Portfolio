import { fireEvent, render, screen } from '@testing-library/react'
import { foundEggs } from '../easter/found'
import { LanguageProvider } from '../i18n'
import { VersionScreen } from './VersionScreen'

const setup = () => render(<LanguageProvider><VersionScreen dispatch={vi.fn()} /></LanguageProvider>)

test('7 clicks en la versión desbloquean el modo desarrollador, con burla incluida', () => {
  setup()
  const row = screen.getByRole('button', { name: /Portfolio/ })
  for (let i = 0; i < 4; i++) fireEvent.click(row)
  expect(screen.getByText(/3 clicks/)).toBeInTheDocument() // cuenta regresiva, como Android
  expect(foundEggs()).toEqual([])
  for (let i = 0; i < 3; i++) fireEvent.click(row)
  expect(screen.getByText(/Developer mode unlocked/)).toBeInTheDocument()
  expect(screen.getByText(/7 clicks/)).toBeInTheDocument()
  expect(foundEggs()).toEqual(['version'])
})
