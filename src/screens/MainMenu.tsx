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

export function MainMenu({ focus, dispatch }: { focus: 0 | 1; dispatch: (a: Action) => void }) {
  const { t } = useLang()
  const options = [content.ui.browser, content.ui.settings]
  return (
    <>
      <Hud />
      <nav className="main-menu">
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
    </>
  )
}
