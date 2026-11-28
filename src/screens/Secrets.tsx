import { useState } from 'react'
import { content } from '../content'
import { EGGS, useEggs } from '../easter/found'
import { useLang } from '../i18n'

/** Main-menu corner counter of easter eggs; opens a checklist on hover or click. */
export function Secrets() {
  const { t } = useLang()
  const found = useEggs()
  const [open, setOpen] = useState(false)
  return (
    <div className="secrets" onPointerEnter={() => setOpen(true)} onPointerLeave={() => setOpen(false)}>
      <button type="button" className="secrets-count" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {t(content.ui.secrets)} {found.length}/{EGGS.length}
      </button>
      {open && (
        <ul className="secrets-list">
          {EGGS.map((e) => {
            const got = found.includes(e.id)
            return (
              <li key={e.id} className={got ? 'got' : undefined}>
                <span className="secrets-box" aria-hidden="true">{got ? '☑' : '☐'}</span>
                <span>
                  {got ? t(e.name) : '???'}
                  {!got && <small>{t(e.hint)}</small>}
                </span>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
