import { useEffect, useState } from 'react'
import { content, VISIBLE_CARDS } from '../content'
import { useLang } from '../i18n'
import { slotX, SLOTS, type SlotKind } from '../layout'
import type { Action } from '../state'
import { KeyHints } from './ui'

type Dispatch = (a: Action) => void

/** Invisible hit areas laid over the 3D icons (which the Stage places at the same fractions). */
function Slots({ kind, focus, labels, dispatch }: {
  kind: SlotKind
  focus: number
  labels: string[]
  dispatch: Dispatch
}) {
  return (
    <ul className={`slots slots-${kind}`}>
      {labels.map((label, i) => (
        <li key={i} style={{ left: `${slotX(kind, i, labels.length) * 100}%`, top: `${SLOTS[kind].top * 100}%` }}>
          <button
            type="button"
            className="slot"
            aria-label={label}
            aria-current={focus === i ? 'true' : undefined}
            onPointerMove={() => dispatch({ type: 'focus', index: i })}
            onClick={() => {
              dispatch({ type: 'focus', index: i })
              dispatch({ type: 'select' })
            }}
          />
        </li>
      ))}
    </ul>
  )
}

export function Cards({ focus, dispatch }: { focus: 0 | 1; dispatch: Dispatch }) {
  const { t } = useLang()
  const current = VISIBLE_CARDS[focus]
  return (
    <section className="grey-screen">
      <header className="grey-head">
        <p className="ps-text">{t(content.ui.portfolio)}</p>
        <div>
          <h2 className="ps-title">{current.slot}</h2>
          <p className="ps-text ps-sub">{t(current.name)}</p>
        </div>
      </header>
      <Slots
        kind="cards"
        focus={focus}
        labels={VISIBLE_CARDS.map((c) => `${c.slot} · ${t(c.name)}`)}
        dispatch={dispatch}
      />
      <ProfileSummary />
      <KeyHints items={['enter', 'back']} dispatch={dispatch} />
    </section>
  )
}

/** Who I am, from the CV: open on arrival, folds down to its title. */
function ProfileSummary() {
  const { t } = useLang()
  // on phones it would cover the cards, so there it starts folded
  const [open, setOpen] = useState(() => !window.matchMedia?.('(max-width: 700px)').matches)
  return (
    <aside className="profile-summary">
      <button type="button" className="secrets-count" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {t(content.ui.summary)} {open ? '▾' : '▸'}
      </button>
      {open && (
        <div className="profile-summary-body">
          <p className="profile-summary-name">{content.profile.name}</p>
          <p className="profile-summary-role">{t(content.profile.role)}</p>
          <p className="profile-summary-text">{t(content.profile.summary)}</p>
        </div>
      )}
    </aside>
  )
}

const LOADING_MS = 1400

export function Browser({ card, focus, dispatch }: { card: number; focus: number; dispatch: Dispatch }) {
  const { t } = useLang()
  const current = content.cards[card]
  const focused = current.saves[focus]
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), LOADING_MS)
    return () => clearTimeout(timer)
  }, [])

  return (
    <section className="grey-screen">
      <header className="grey-head">
        <div>
          <p className="ps-text">{current.slot}</p>
          <p className="ps-text ps-sub">
            {t(current.name)} · {current.saves.length} {t(content.ui.saves)}
          </p>
        </div>
        {focused && <h2 className="ps-title">{t(focused.title)}</h2>}
      </header>
      <Slots
        kind="saves"
        focus={focus}
        labels={current.saves.map((s) => t(s.title))}
        dispatch={dispatch}
      />
      {loading && <p className="now-loading ps-text">{t(content.ui.nowLoading)}</p>}
      <span className="more-arrow" aria-hidden="true">▼</span>
      <KeyHints items={['enter', 'back']} dispatch={dispatch} />
    </section>
  )
}
