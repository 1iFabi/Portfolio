export { Orbit } from './Orbit'
import { content } from '../content'
import { useLang } from '../i18n'
import type { Action } from '../state'

type Hint = 'enter' | 'back' | 'options' | 'display' | 'replay' | 'help'
/** The user's own button icons (public/icons), one per action. */
const ICON: Record<Exclude<Hint, 'help'>, string> = { enter: '/icons/cross.png', back: '/icons/circle.png', options: '/icons/triangle.png', display: '/icons/square.png', replay: '/icons/square.png' }
/** Keyboard key behind each icon, shown on hover. */
const KEY: Record<Hint, string> = { enter: 'Enter', back: 'Esc', options: 'V', display: 'D', replay: 'R', help: '?' }
const ACTION: Partial<Record<Hint, Action>> = { enter: { type: 'select' }, back: { type: 'back' }, options: { type: 'options' }, replay: { type: 'replay' } }

/** Bottom row of key hints; each one is also a clickable button. Display and Help act on the screen itself, through `onDisplay` and `onHelp`. */
export function KeyHints({ items, dispatch, onDisplay, onHelp }: { items: Hint[]; dispatch: (a: Action) => void; onDisplay?: () => void; onHelp?: () => void }) {
  const { t } = useLang()
  const label: Record<Hint, string> = {
    enter: t(content.ui.enter),
    back: t(content.ui.back),
    options: t(content.ui.version),
    display: t(content.ui.display),
    replay: t(content.ui.replay),
    help: t(content.ui.help),
  }
  return (
    <footer className="key-hints" data-tour="hints">
      {items.map((h) => (
        <button
          key={h}
          type="button"
          className="key-hint"
          title={KEY[h]}
          onClick={() => (h === 'display' ? onDisplay?.() : h === 'help' ? onHelp?.() : dispatch(ACTION[h]!))}
        >
          {h === 'help' ? (
            <span className="key-icon key-icon--help" aria-hidden="true">?</span>
          ) : (
            <img className="key-icon" src={ICON[h]} alt="" width={64} height={64} />
          )}
          <span>{label[h]}</span>
        </button>
      ))}
    </footer>
  )
}
