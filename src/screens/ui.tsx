import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { content } from '../content'
import { useLang } from '../i18n'
import type { Action } from '../state'

const DOTS = 9
const ENTRY_COLORS = ['#9fd4ff', '#a6ffcf', '#ffe9a6', '#c8b6ff', '#ffffff']

/**
 * Ring of glowing dots. On mount the dots fly in from scattered, coloured
 * positions; every time `swirlKey` changes the ring whips round like a comet.
 */
export function Orbit({ swirlKey }: { swirlKey?: number }) {
  const [swirl, setSwirl] = useState(false)
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    setSwirl(true)
    const t = setTimeout(() => setSwirl(false), 650)
    return () => clearTimeout(t)
  }, [swirlKey])

  return (
    <div className={swirl ? 'orbit swirl' : 'orbit'} aria-hidden="true">
      <div className="orbit-ring" />
      <div className="orbit-swirl">
        <div className="orbit-spin">
          {Array.from({ length: DOTS }, (_, i) => {
            // deterministic scatter so the entry looks the same every time
            const dx = Math.sin(i * 2.4) * 9
            const dy = Math.cos(i * 1.7) * 6
            const style = {
              transform: `rotate(${i * 30}deg)`,
              '--dx': `${dx}rem`,
              '--dy': `${dy}rem`,
              '--c': ENTRY_COLORS[i % ENTRY_COLORS.length],
              '--o': 0.25 + i * 0.09, // clockwise spin: the highest index leads, so it is the brightest
              '--delay': `${i * 0.06}s`,
            } as CSSProperties
            return (
              <span key={i} className="orbit-slot" style={style}>
                <span className="orbit-dot" />
              </span>
            )
          })}
        </div>
      </div>
    </div>
  )
}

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
