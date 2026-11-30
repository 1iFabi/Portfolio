import { useEffect, useState } from 'react'
import { content, VISIBLE_CARDS } from '../content'
import { useLang } from '../i18n'
import { isNarrow, slotX, SLOTS, type SlotKind } from '../layout'
import type { Action } from '../state'
import { KeyHints } from './ui'

type Dispatch = (a: Action) => void

/** Whether the window is taller than wide, kept up to date (the 3D scene reads the same from its viewport). */
function useNarrow() {
  const read = () => isNarrow(window.innerWidth / window.innerHeight)
  const [narrow, setNarrow] = useState(read)
  useEffect(() => {
    const update = () => setNarrow(read())
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])
  return narrow
}

/** Invisible hit areas laid over the 3D icons (which the Stage places at the same fractions). */
function Slots({ kind, focus, labels, dispatch }: {
  kind: SlotKind
  focus: number
  labels: string[]
  dispatch: Dispatch
}) {
  const narrow = useNarrow()
  return (
    <ul className={`slots slots-${kind}`}>
      {labels.map((label, i) => (
        <li key={i} style={{ left: `${slotX(kind, i, labels.length, narrow) * 100}%`, top: `${SLOTS[kind].top * 100}%` }}>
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
      <KeyHints items={['enter', 'back']} dispatch={dispatch} />
    </section>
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
