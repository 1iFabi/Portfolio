import { useState } from 'react'
import { isMuted, setMuted } from '../audio/bootSound'
import { content } from '../content'
import { useLang } from '../i18n'
import type { Action } from '../state'

export function Hud() {
  const { t } = useLang()
  const [muted, setMutedState] = useState(isMuted)
  const toggle = () => {
    setMuted(!muted)
    setMutedState(!muted)
  }
  return (
    <header className="hud">
      <div>
        <h1 className="hud-name">{content.profile.name}</h1>
        <p className="hud-role">{t(content.profile.role)}</p>
      </div>
      <button type="button" className="hud-mute" onClick={toggle}>
        {t(muted ? content.ui.unmute : content.ui.mute)}
      </button>
    </header>
  )
}

const DOTS = 9

/** Glowing dots chasing each other around a ring, fading into a tail. */
function Orbit() {
  return (
    <div className="orbit" aria-hidden="true">
      <div className="orbit-ring" />
      <div className="orbit-spin">
        {Array.from({ length: DOTS }, (_, i) => (
          <span
            key={i}
            className="orbit-dot"
            // clockwise spin: the highest index leads, so it is the brightest
            style={{ transform: `rotate(${i * 30}deg) translateY(-2.6rem)`, opacity: 0.2 + i * 0.1 }}
          />
        ))}
      </div>
    </div>
  )
}

export function KeyHints() {
  const { t } = useLang()
  return (
    <footer className="key-hints" aria-hidden="true">
      <span>
        <kbd>⏎</kbd> {t(content.ui.enter)}
      </span>
      <span>
        <kbd>↑↓</kbd> {t(content.ui.select)}
      </span>
    </footer>
  )
}

export function MainMenu({ focus, dispatch }: { focus: 0 | 1; dispatch: (a: Action) => void }) {
  const { t } = useLang()
  const options = [content.ui.browser, content.ui.settings]
  return (
    <>
      <Hud />
      <div className="main-menu">
        <Orbit />
        <nav className="menu-options">
          {options.map((label, i) => (
            <button
              key={i}
              type="button"
              className="menu-option"
              aria-current={focus === i ? 'true' : undefined}
              onMouseEnter={() => dispatch({ type: 'focus', index: i })}
              onClick={() => {
                dispatch({ type: 'focus', index: i })
                dispatch({ type: 'select' })
              }}
            >
              {t(label)}
            </button>
          ))}
        </nav>
      </div>
      <KeyHints />
    </>
  )
}
