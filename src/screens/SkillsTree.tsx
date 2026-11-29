import type { ReactNode } from 'react'
import { content } from '../content'
import { useLang } from '../i18n'

/** Two columns like the main menu: names down the left, the picked one's content on the right (Skills, About). */
export function ListPane({ names, pick, setPick, children }: { names: string[]; pick: number; setPick: (i: number) => void; children: ReactNode }) {
  return (
    <div className="skills-pane">
      <ul className="skills-groups">
        {names.map((n, i) => (
          <li key={n}>
            <button type="button" className="skills-node" aria-current={pick === i ? 'true' : undefined} onClick={() => setPick(i)}>
              {n}
            </button>
          </li>
        ))}
      </ul>
      <div key={pick} className="skills-items">
        {children}
      </div>
    </div>
  )
}

/** System Configuration › Skills: categories on the left, the picked one's technologies on the right. */
export function SkillsTree({ pick, setPick }: { pick: number; setPick: (i: number) => void }) {
  const { t } = useLang()
  return (
    <ListPane names={content.hardware.map((g) => t(g.group))} pick={pick} setPick={setPick}>
      <ul className="skills-list">
        {content.hardware[pick].items.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
    </ListPane>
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
