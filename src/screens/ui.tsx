export { Orbit } from './Orbit'
import { content } from '../content'
import { useLang } from '../i18n'
import type { Action } from '../state'

type Hint = 'enter' | 'back' | 'options'
const GLYPH: Record<Hint, string> = { enter: '⏎', back: 'Esc', options: 'V' }
const ACTION: Record<Hint, Action> = { enter: { type: 'select' }, back: { type: 'back' }, options: { type: 'options' } }

/** Bottom row of key hints; each one is also a clickable button. */
export function KeyHints({ items, dispatch }: { items: Hint[]; dispatch: (a: Action) => void }) {
  const { t } = useLang()
  const label: Record<Hint, string> = {
    enter: t(content.ui.enter),
    back: t(content.ui.back),
    options: t(content.ui.version),
  }
  return (
    <footer className="key-hints">
      {items.map((h) => (
        <button key={h} type="button" className="key-hint" onClick={() => dispatch(ACTION[h])}>
          <span className={`key key-${h}`}>{GLYPH[h]}</span>
          <span>{label[h]}</span>
        </button>
      ))}
    </footer>
  )
}
