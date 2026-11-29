import { useEffect, useRef, useState, type ReactNode } from 'react'
import { isMuted, setMuted } from '../audio/bootSound'
import { content } from '../content'
import { useLang } from '../i18n'
import { SETTINGS_ROWS, type Action, type SettingsRow } from '../state'
import { InfoPane, ListPane, SkillsTree } from './SkillsTree'
import { KeyHints } from './ui'

type Dispatch = (a: Action) => void
type Choice = { names: string[]; current: number; pick: (i: number) => void }
type Row = { label: string; value?: ReactNode; choices?: Choice }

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

/** System Configuration: one option at a time, over the burst of glass crystals and cubes the Stage draws. */
export function Settings({ focus, choosing, display, dispatch }: { focus: number; choosing: boolean; display: boolean; dispatch: Dispatch }) {
  const { t, lang, setLang } = useLang()
  const [muted, setMutedState] = useState(isMuted)
  const [linkIndex, setLinkIndex] = useState(0)
  const [skill, setSkill] = useState(0)
  const [aboutTab, setAboutTab] = useState(0)
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([])
  const { profile, ui } = content
  const clock = useClock(lang === 'en' ? 'en-US' : 'es-CL')

  const links = [
    { label: t(ui.email), text: profile.email, href: `mailto:${profile.email}` },
    { label: 'GitHub', text: '1iFabi', href: profile.github },
    { label: 'LinkedIn', text: 'fabian-ayala-c', href: profile.linkedin },
    { label: t(ui.cv), text: t(ui.download), href: profile.cvUrl, download: true },
  ]

  const rows: Record<SettingsRow, Row> = {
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
    about: {
      label: t(ui.about),
      value: (
        <ListPane names={[t(ui.profileTab), t(ui.summaryTab)]} pick={aboutTab} setPick={setAboutTab}>
          {aboutTab === 0 ? (
            <div className="about-card">
              <span className="about-name">{profile.name}</span>
              <span className="about-tagline">{t(profile.tagline)}</span>
              <span className="about-line">{profile.university}</span>
              <span className="about-line">{profile.location}</span>
            </div>
          ) : (
            <p className="about-summary">{t(profile.summary)}</p>
          )}
        </ListPane>
      ),
    },
    skills: { label: t(ui.hardware), value: <SkillsTree pick={skill} setPick={setSkill} /> },
    contact: {
      label: t(ui.contact),
      value: (
        <InfoPane
          rows={links.map((l, i) => [
            l.label,
            <a
              key={l.href}
              ref={(el) => void (linkRefs.current[i] = el)}
              href={l.href}
              aria-label={`${l.label}: ${l.text}`}
              aria-current={choosing && i === linkIndex ? 'true' : undefined}
              {...(l.download ? { download: true } : { target: '_blank', rel: 'noreferrer' })}
            >
              {l.text}
            </a>,
          ])}
        />
      ),
    },
  }
  const key = SETTINGS_ROWS[focus]
  const row = rows[key]

  // Keys that act inside the option (the reducer only tracks which option and whether we are choosing).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === 'd' || e.key === 'D') && !e.repeat) dispatch({ type: 'display' })
      if (!choosing) return
      const dir = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0
      const d = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0
      if (key === 'skills') {
        if (d) setSkill((i) => Math.max(0, Math.min(content.hardware.length - 1, i + d)))
      } else if (key === 'about') {
        if (d) setAboutTab((i) => Math.max(0, Math.min(1, i + d)))
      } else if (key === 'contact') {
        if (dir) setLinkIndex((i) => Math.max(0, Math.min(links.length - 1, i + dir)))
        else if (e.key === 'Enter' && !e.repeat) linkRefs.current[linkIndex]?.click()
      } else if (dir && row.choices) row.choices.pick(dir < 0 ? 0 : 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const value = row.choices
    ? choosing
      ? (
          <span className="sys-choices">
            {row.choices.names.map((n, i) => (
              <button key={n} type="button" aria-current={i === row.choices!.current ? 'true' : undefined} onClick={() => row.choices!.pick(i)}>
                {n}
              </button>
            ))}
          </span>
        )
      : row.choices.names[row.choices.current]
    : row.value

  const toggleDisplay = () => dispatch({ type: 'display' })
  const corners = (
    <>
      <p className="ps-text sys-date">{clock.date}</p>
      <p className="ps-text sys-time">{clock.time}</p>
    </>
  )
  if (display)
    return (
      <>
        {corners}
        <KeyHints items={['display']} dispatch={dispatch} onDisplay={toggleDisplay} />
      </>
    )

  return (
    <>
      {corners}
      <div className="sys-option">
        <h2 className="ps-title">{t(ui.settings)}</h2>
        <div className="sys-option-label">
          <button type="button" className="ps-option" onClick={() => dispatch({ type: 'select' })}>
            {row.label}
          </button>
          <span className="sys-arrows">
            <button type="button" aria-label={t(ui.prevOption)} onClick={() => dispatch({ type: 'focus', index: focus - 1 })}>▲</button>
            <button type="button" aria-label={t(ui.nextOption)} onClick={() => dispatch({ type: 'focus', index: focus + 1 })}>▼</button>
          </span>
        </div>
        <div className="ps-text sys-option-value">{value}</div>
      </div>
      <KeyHints items={['display', 'enter', 'back']} dispatch={dispatch} onDisplay={toggleDisplay} />
    </>
  )
}
