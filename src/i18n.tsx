import { createContext, useContext, useState, type ReactNode } from 'react'
import type { Lang, Localized } from './content'
import { storage } from './storage'

type LangApi = { lang: Lang; setLang(l: Lang): void; t(x: Localized): string }

const LangContext = createContext<LangApi | null>(null)

function initialLang(): Lang {
  return storage.get('lang') === 'es' ? 'es' : 'en'
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang)
  const setLang = (l: Lang) => {
    storage.set('lang', l)
    setLangState(l)
  }
  return <LangContext.Provider value={{ lang, setLang, t: (x) => x[lang] }}>{children}</LangContext.Provider>
}

export function useLang(): LangApi {
  const api = useContext(LangContext)
  if (!api) throw new Error('useLang must be used inside <LanguageProvider>')
  return api
}
