import { useEffect, useRef, useState } from 'react'
import { isMuted, setMuted } from '../audio/bootSound'
import { content } from '../content'
import { useLang } from '../i18n'
import { SETTINGS_ROWS, type Action } from '../state'
import { KeyHints, Orbit } from './ui'

type Dispatch = (a: Action) => void
type Link = { text: string; href: string; download?: boolean }
type Row = { label: string; value?: string; link?: Link; choices?: { names: string[]; current: number; pick: (i: number) => void } }

/** Live date and time for the top corners, like the console clock. */
function useClock(locale: string) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  return {
    date: now.toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric' }),
    time: now.toLocaleTimeString('en-GB', { hour12: false }),
  }
}

/** System Configuration: one option at a time, over the burst of glass bars and cubes the Stage draws. */
export function Settings({ focus, choosing, dispatch }: { focus: number; choosing: boolean; dispatch: Dispatch }) {
  const { t, lang, setLang } = useLang()
  const [muted, setMutedState] = useState(isMuted)
  const linkRef = useRef<HTMLAnchorElement>(null)
  const { profile, ui } = content
  const clock = useClock(lang === 'en' ? 'en-US' : 'es-CL')

  const rows: Record<(typeof SETTINGS_ROWS)[number], Row> = {
    language: {
      label: t(ui.language),
      choices: { names: ['English', 'Español'], current: lang === 'en' ? 0 : 1, pick: (i) => setLang(i === 0 ? 'en' : 'es') },
    },
    sound: {
      label: t(ui.sound),
      choices: {
        names: [t(ui.on), t(ui.off)],
        current: muted ? 1 : 0,
        pick: (i) => {
          setMuted(i === 1)
          setMutedState(i === 1)
        },
      },
    },
    owner: { label: t(ui.owner), value: profile.name },
    role: { label: t(ui.role), value: t(profile.role) },
    school: { label: t(ui.school), value: profile.university },
    place: { label: t(ui.place), value: profile.location },
    skills: { label: t(ui.hardware), value: content.hardware.join(' · ') },
    email: { label: t(ui.email), link: { text: profile.email, href: `mailto:${profile.email}` } },
    github: { label: 'GitHub', link: { text: 'github.com/1iFabi', href: profile.github } },
    linkedin: { label: 'LinkedIn', link: { text: 'linkedin.com/in/fabian-ayala-c', href: profile.linkedin } },
    cv: { label: 'CV', link: { text: t(ui.cv), href: profile.cvUrl, download: true } },
  }
  const row = rows[SETTINGS_ROWS[focus]]

  // Keys that act inside the option (the reducer only tracks which option and whether we are choosing).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (choosing && row.choices && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) row.choices.pick(e.key === 'ArrowLeft' ? 0 : 1)
      if (!choosing && e.key === 'Enter' && !e.repeat && !(e.target instanceof HTMLButtonElement || e.target instanceof HTMLAnchorElement))
        linkRef.current?.click()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const value = row.choices ? (
    choosing ? (
      <span className="sys-choices">
        {row.choices.names.map((n, i) => (
          <button key={n} type="button" aria-current={i === row.choices!.current ? 'true' : undefined} onClick={() => row.choices!.pick(i)}>
            {n}
          </button>
        ))}
      </span>
    ) : (
      row.choices.names[row.choices.current]
    )
  ) : row.link ? (
    <a ref={linkRef} href={row.link.href} {...(row.link.download ? { download: true } : { target: '_blank', rel: 'noreferrer' })}>
      {row.link.text}
    </a>
  ) : (
    row.value
  )

  return (
    <>
      <p className="ps-text sys-date">{clock.date}</p>
      <p className="ps-text sys-time">{clock.time}</p>
      <div className="sys-burst">
        <Orbit />
      </div>
      <div className="sys-option">
        <h2 className="ps-title">{t(ui.settings)}</h2>
        <div className="sys-option-label">
          <button type="button" className="ps-option" onClick={() => dispatch({ type: 'select' })}>
            {row.label}
          </button>
          <span className="sys-arrows">
            <button type="button" aria-label={t(ui.prevOption)} onClick={() => dispatch({ type: 'move', dir: 'up' })}>▲</button>
            <button type="button" aria-label={t(ui.nextOption)} onClick={() => dispatch({ type: 'move', dir: 'down' })}>▼</button>
          </span>
        </div>
        <div className={SETTINGS_ROWS[focus] === 'skills' ? 'ps-text sys-option-value small' : 'ps-text sys-option-value'}>{value}</div>
      </div>
      <KeyHints items={['enter', 'back']} dispatch={dispatch} />
    </>
  )
}
