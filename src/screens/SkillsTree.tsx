import { useState } from 'react'
import { content } from '../content'
import { useLang } from '../i18n'

/** System Configuration › Skills: categories down the left like the main menu; the chosen one's skills on the right. */
export function SkillsTree() {
  const { t } = useLang()
  const [pick, setPick] = useState(0)
  return (
    <div className="skills-pane">
      <ul className="skills-groups">
        {content.hardware.map((g, i) => (
          <li key={g.icon}>
            <button
              type="button"
              className="skills-node"
              aria-current={pick === i ? 'true' : undefined}
              onPointerMove={() => setPick(i)}
              onClick={() => setPick(i)}
            >
              <span className="skills-arrow" aria-hidden="true">▸</span>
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
