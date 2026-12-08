import { content } from '../content'
import { useLang } from '../i18n'
import type { Action } from '../state'
import { Secrets } from './Secrets'
import { KeyHints, Orbit } from './ui'

export function MainMenu({ focus, dispatch }: { focus: 0 | 1; dispatch: (a: Action) => void }) {
  const { t } = useLang()
  const options = [content.ui.browser, content.ui.settings]
  return (
    <>
      <div className="main-menu">
        <Orbit wander />
        <nav className="menu-options">
          {options.map((label, i) => (
            <button
              key={i}
              type="button"
              className="menu-option"
              aria-current={focus === i ? 'true' : undefined}
              onPointerMove={() => dispatch({ type: 'focus', index: i })}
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
      <Secrets />
      <KeyHints items={['enter', 'replay', 'options']} dispatch={dispatch} />
    </>
  )
}
