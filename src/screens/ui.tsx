export { Orbit } from './Orbit'
import { content } from '../content'
import { useLang } from '../i18n'
import type { Action } from '../state'

type Hint = 'enter' | 'back' | 'options' | 'display' | 'replay'
/** The user's own button icons (public/icons), one per action. */
const ICON: Record<Hint, string> = { enter: '/icons/cross.png', back: '/icons/circle.png', options: '/icons/triangle.png', display: '/icons/square.png', replay: '/icons/square.png' }
/** Keyboard key behind each icon, shown on hover. */
const KEY: Record<Hint, string> = { enter: 'Enter', back: 'Esc', options: 'V', display: 'D', replay: 'R' }
const ACTION: Partial<Record<Hint, Action>> = { enter: { type: 'select' }, back: { type: 'back' }, options: { type: 'options' }, replay: { type: 'replay' } }

/** Bottom row of key hints; each one is also a clickable button. Display acts on the screen itself, through `onDisplay`. */
export function KeyHints({ items, dispatch, onDisplay }: { items: Hint[]; dispatch: (a: Action) => void; onDisplay?: () => void }) {
  const { t } = useLang()
  const label: Record<Hint, string> = {
    enter: t(content.ui.enter),
    back: t(content.ui.back),
    options: t(content.ui.version),
    display: t(content.ui.display),
    replay: t(content.ui.replay),
  }
  return (
    <footer className="key-hints">
      {items.map((h) => (
        <button
          key={h}
          type="button"
          className="key-hint"
          title={KEY[h]}
          onClick={() => (h === 'display' ? onDisplay?.() : dispatch(ACTION[h]!))}
        >
          <img className="key-icon" src={ICON[h]} alt="" width={64} height={64} />
          <span>{label[h]}</span>
        </button>
      ))}
    </footer>
  )
}
