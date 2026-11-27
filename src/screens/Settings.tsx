import { useEffect, useRef, useState } from 'react'
import { isMuted, setMuted } from '../audio/bootSound'
import { content, type Localized } from '../content'
import { useLang } from '../i18n'
import { SETTINGS_PAGES, type Action, type SettingsPage } from '../state'
import { KeyHints, Orbit } from './ui'

type Dispatch = (a: Action) => void

const TITLES: Record<SettingsPage, Localized> = {
  main: content.ui.settings,
  language: content.ui.language,
  sound: content.ui.sound,
  hardware: content.ui.hardware,
  contact: content.ui.contact,
  about: content.ui.about,
}

function Row({ label, value, focused, onFocus, onPick }: {
  label: string
  value: string
  focused: boolean
  onFocus: () => void
  onPick: () => void
}) {
  return (
    <button
      type="button"
      className="sys-row ps-row"
      aria-current={focused ? 'true' : undefined}
      onPointerMove={onFocus}
      onClick={onPick}
    >
      <span className="sys-label">{label}</span>
      <span className="sys-value">{value}</span>
    </button>
  )
}

export function Settings({ page, focus, dispatch }: { page: SettingsPage; focus: number; dispatch: Dispatch }) {
  const { t, lang, setLang } = useLang()
  const [muted, setMutedState] = useState(isMuted)
  const links = useRef<(HTMLAnchorElement | null)[]>([])
  const { profile, ui } = content

  const toggleLang = () => setLang(lang === 'en' ? 'es' : 'en')
  const toggleSound = () => {
    setMuted(!muted)
    setMutedState(!muted)
  }

  // Enter on rows that act in place (the reducer only tracks navigation).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.repeat || e.target instanceof HTMLButtonElement || e.target instanceof HTMLAnchorElement) return
      if (page === 'main' && SETTINGS_PAGES[focus] === 'language') toggleLang()
      else if (page === 'main' && SETTINGS_PAGES[focus] === 'sound') toggleSound()
      else if (page === 'contact') links.current[focus]?.click()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const open = () => dispatch({ type: 'select' })

  const langName = lang === 'en' ? 'English' : 'Español'
  const mainRows: { label: string; value: string; onPick: () => void }[] = [
    { label: t(ui.language), value: langName, onPick: toggleLang },
    { label: t(ui.sound), value: t(muted ? ui.off : ui.on), onPick: toggleSound },
    { label: t(ui.hardware), value: '›', onPick: open },
    { label: t(ui.contact), value: '›', onPick: open },
    { label: t(ui.about), value: '›', onPick: open },
  ]

  const contactRows = [
    { label: t(ui.email), text: profile.email, href: `mailto:${profile.email}` },
    { label: 'GitHub', text: 'GitHub', href: profile.github },
    { label: 'LinkedIn', text: 'LinkedIn', href: profile.linkedin },
    { label: 'CV', text: t(ui.cv), href: profile.cvUrl, download: true },
  ]

  return (
    <>
      <div className="sys-screen">
        <Orbit swirlKey={focus} />
        <div className="sys-panel">
          <h2 className="ps-title">{t(TITLES[page])}</h2>

          {page === 'main' && (
            <div className="sys-table">
              {mainRows.map((r, i) => (
                <Row
                  key={i}
                  label={r.label}
                  value={r.value}
                  focused={focus === i}
                  onFocus={() => dispatch({ type: 'focus', index: i })}
                  onPick={() => {
                    dispatch({ type: 'focus', index: i })
                    r.onPick()
                  }}
                />
              ))}
            </div>
          )}

          {page === 'about' && (
            <dl className="sys-table">
              {[
                [ui.owner, profile.name],
                [ui.school, profile.university],
                [ui.place, profile.location],
                [ui.version, profile.version],
              ].map(([label, value]) => (
                <div key={value as string} className="sys-row">
                  <dt>{t(label as Localized)}</dt>
                  <dd>{value as string}</dd>
                </div>
              ))}
            </dl>
          )}

          {page === 'hardware' && (
            <ul className="sys-chips">
              {content.hardware.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          )}

          {page === 'contact' && (
            <div className="sys-table">
              {contactRows.map((r, i) => (
                <a
                  key={r.href}
                  ref={(el) => void (links.current[i] = el)}
                  className="sys-row ps-row"
                  aria-current={focus === i ? 'true' : undefined}
                  href={r.href}
                  {...(r.download ? { download: true } : { target: '_blank', rel: 'noreferrer' })}
                  onPointerMove={() => dispatch({ type: 'focus', index: i })}
                >
                  <span className="sys-label">{r.label}</span>
                  <span className="sys-value">{r.text}</span>
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
      <KeyHints items={page === 'main' || page === 'contact' ? ['enter', 'back'] : ['back']} dispatch={dispatch} />
    </>
  )
}
