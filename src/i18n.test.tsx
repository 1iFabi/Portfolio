import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { LanguageProvider, useLang } from './i18n'

const wrapper = ({ children }: { children: ReactNode }) => <LanguageProvider>{children}</LanguageProvider>
const hi = { en: 'Hello', es: 'Hola' }

test('idioma inicial en; setLang(es) cambia y persiste en "lang"', () => {
  const { result } = renderHook(() => useLang(), { wrapper })
  expect(result.current.lang).toBe('en')
  expect(result.current.t(hi)).toBe('Hello')
  act(() => result.current.setLang('es'))
  expect(result.current.t(hi)).toBe('Hola')
  expect(localStorage.getItem('lang')).toBe('es')
})

test('si "lang" guardado es es, arranca en es', () => {
  localStorage.setItem('lang', 'es')
  const { result } = renderHook(() => useLang(), { wrapper })
  expect(result.current.lang).toBe('es')
})

test('un valor guardado inválido cae a en', () => {
  localStorage.setItem('lang', 'pt')
  const { result } = renderHook(() => useLang(), { wrapper })
  expect(result.current.lang).toBe('en')
})
