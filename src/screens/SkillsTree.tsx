import type { ReactNode } from 'react'
import { content } from '../content'
import { useLang } from '../i18n'

/** System Configuration › Skills: categories down the left like the main menu; the picked one's skills on the right. */
export function SkillsTree({ pick, setPick }: { pick: number; setPick: (i: number) => void }) {
  const { t } = useLang()
  return (
    <div className="skills-pane">
      <ul className="skills-groups">
        {content.hardware.map((g, i) => (
          <li key={g.icon}>
            <button
              type="button"
              className="skills-node"
              aria-current={pick === i ? 'true' : undefined}
              onClick={() => setPick(i)}
            >
              {t(g.group)}
            </button>
          </li>
        ))}
      </ul>
      <ul key={pick} className="skills-items">
        {content.hardware[pick].items.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
    </div>
  )
}

/** The same two columns for plain facts: grey label on the left, white value on the right. */
export function InfoPane({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="skills-pane info-pane">
      {rows.map(([label, value]) => (
        <div key={label} className="info-row">
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
