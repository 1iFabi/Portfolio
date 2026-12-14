import { content } from '../content'
import { useLang } from '../i18n'
import type { Action } from '../state'
import { useMenuTour } from './menuTour'
import { Secrets } from './Secrets'
import { KeyHints, Orbit } from './ui'

export function MainMenu({ focus, dispatch }: { focus: 0 | 1; dispatch: (a: Action) => void }) {
  const { t } = useLang()
  const options = [content.ui.browser, content.ui.settings]
  const startTour = useMenuTour()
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
              data-tour={i === 0 ? 'browser' : 'settings'}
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
      <KeyHints items={['enter', 'replay', 'options', 'help']} dispatch={dispatch} onHelp={startTour} />
    </>
  )
}
