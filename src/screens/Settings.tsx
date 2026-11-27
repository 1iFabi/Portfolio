import { useEffect } from 'react'
import { content, type Lang } from '../content'
import { useLang } from '../i18n'
import type { Action } from '../state'

const selectable = content.languages.filter((l) => l.selectable)

export function Settings({ focus, dispatch }: { focus: number; dispatch: (a: Action) => void }) {
  const { t, lang, setLang } = useLang()
  const { profile, ui } = content

  // Enter on the focused language row applies it (the reducer only tracks focus).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.repeat || e.target instanceof HTMLButtonElement) return
      const l = selectable[focus]?.selectable
      if (l) setLang(l)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [focus, setLang])

  return (
    <section className="settings">
      <div className="settings-panel">
        <h2>{t(ui.language)}</h2>
        <ul className="settings-list">
          {content.languages.map((l) => {
            const code = l.selectable as Lang | null
            const row = selectable.indexOf(l)
            return (
              <li key={l.label.en}>
                <button
                  type="button"
                  className="settings-row"
                  disabled={!code}
                  aria-pressed={code ? lang === code : undefined}
                  aria-current={row >= 0 && row === focus ? 'true' : undefined}
                  onMouseEnter={() => row >= 0 && dispatch({ type: 'focus', index: row })}
                  onClick={() => code && setLang(code)}
                >
                  <span>{t(l.label)}</span>
                  <span className="settings-level">{t(l.level)}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>

      <div className="settings-panel">
        <h2>{t(ui.hardware)}</h2>
        <ul className="save-tech">
          {content.hardware.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>
      </div>

      <div className="settings-panel">
        <h2>{t(ui.info)}</h2>
        <dl className="settings-info">
          <dt>{t(ui.owner)}</dt>
          <dd>{profile.name}</dd>
          <dt>{t(ui.school)}</dt>
          <dd>{profile.university}</dd>
          <dt>{t(ui.place)}</dt>
          <dd>{profile.location}</dd>
          <dt>{t(ui.version)}</dt>
          <dd>{profile.version}</dd>
        </dl>
      </div>

      <div className="settings-panel">
        <h2>{t(ui.contact)}</h2>
        <ul className="settings-contact">
          <li>
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
          </li>
          <li>
            <a href={profile.github} target="_blank" rel="noreferrer">GitHub</a>
          </li>
          <li>
            <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          </li>
          <li>
            <a href={profile.cvUrl} download>{t(ui.downloadCv)}</a>
          </li>
        </ul>
      </div>

      <button type="button" className="back-button" onClick={() => dispatch({ type: 'back' })}>
        {t(ui.back)}
      </button>
    </section>
  )
}
