import { content, type Save } from '../content'
import { useLang } from '../i18n'

export function SaveDetail({ save, onBack }: { save: Save; onBack: () => void }) {
  const { t } = useLang()
  return (
    <article className="save-detail">
      <h2>{t(save.title)}</h2>
      <p className="save-dates">{save.dates}</p>
      <p className="save-summary">{t(save.summary)}</p>
      {save.trophy && <p className="save-trophy">🏆 {t(save.trophy)}</p>}
      <ul className="save-bullets">
        {save.bullets.map((b, i) => (
          <li key={i}>{t(b)}</li>
        ))}
      </ul>
      {save.tech.length > 0 && (
        <ul className="save-tech">
          {save.tech.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      )}
      {save.links?.map((l) => (
        <a key={l.url} href={l.url} target="_blank" rel="noreferrer">
          {t(l.label)}
        </a>
      ))}
      <button type="button" className="back-button" onClick={onBack} autoFocus>
        {t(content.ui.back)}
      </button>
    </article>
  )
}
