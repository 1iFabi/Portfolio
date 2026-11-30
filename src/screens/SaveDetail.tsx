import { content, type Save } from '../content'
import { useLang } from '../i18n'
import type { Action } from '../state'
import { KeyHints } from './ui'

export function SaveDetail({ card, save, details, dispatch }: {
  card: number
  save: Save
  details: boolean
  dispatch: (a: Action) => void
}) {
  const { t } = useLang()
  return (
    <section className="save-screen">
      <div className="save-info">
        <p className="ps-text">{content.cards[card].slot}</p>
        <h2 className="ps-title">{t(save.title)}</h2>
        <p className="ps-text">{save.dates}</p>
        {save.tech.length > 0 && <p className="ps-text ps-sub">{save.tech.join(' · ')}</p>}
        {save.trophy && <p className="ps-text save-trophy">{t(save.trophy)}</p>}

        <button type="button" className="ps-option" aria-current="true" aria-expanded={details} onClick={() => dispatch({ type: 'select' })}>
          {t(content.ui.details)}
        </button>

        {/* always rendered, folded when closed, so it can grow out of the Details button and fold back the same way */}
        <div className="save-details-wrap" data-open={details ? '' : undefined} inert={!details} aria-hidden={!details}>
          <div className="save-details-clip">
            <div className="save-details">
              <p>{t(save.summary)}</p>
              <ul>
                {save.bullets.map((b, i) => (
                  <li key={i}>{t(b)}</li>
                ))}
              </ul>
              {save.links?.map((l) => (
                <a key={l.url} href={l.url} target="_blank" rel="noreferrer">
                  {t(l.label)}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
      <KeyHints items={['enter', 'back']} dispatch={dispatch} />
    </section>
  )
}
