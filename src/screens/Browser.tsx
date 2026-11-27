import { content } from '../content'
import { useLang } from '../i18n'
import type { Action } from '../state'

export function Browser({ card, focus, dispatch }: { card: 0 | 1; focus: number; dispatch: (a: Action) => void }) {
  const { t } = useLang()
  const current = content.cards[card]
  const focused = current.saves[focus]

  return (
    <section className="browser">
      <header className="browser-head">
        <button
          type="button"
          className="card-arrow"
          aria-label={t(content.ui.prevCard)}
          disabled={card === 0}
          onClick={() => dispatch({ type: 'move', dir: 'left' })}
        >
          ◀
        </button>
        <h2 className="browser-title">{t(current.name)}</h2>
        <button
          type="button"
          className="card-arrow"
          aria-label={t(content.ui.nextCard)}
          disabled={card === content.cards.length - 1}
          onClick={() => dispatch({ type: 'move', dir: 'right' })}
        >
          ▶
        </button>
      </header>

      <ul className="save-list">
        {current.saves.map((s, i) => (
          <li key={s.id}>
            <button
              type="button"
              className="save-slot"
              aria-current={focus === i ? 'true' : undefined}
              onMouseEnter={() => dispatch({ type: 'focus', index: i })}
              onClick={() => {
                dispatch({ type: 'focus', index: i })
                dispatch({ type: 'select' })
              }}
            >
              <span className="save-title">{t(s.title)}</span>
              <span className="save-dates">{s.dates}</span>
            </button>
          </li>
        ))}
      </ul>

      {focused && (
        <footer className="save-info" aria-live="polite">
          <strong>{t(focused.title)}</strong>
          <span>{focused.dates}</span>
          <p>{t(focused.summary)}</p>
        </footer>
      )}

      <button type="button" className="back-button" onClick={() => dispatch({ type: 'back' })}>
        {t(content.ui.back)}
      </button>
    </section>
  )
}
