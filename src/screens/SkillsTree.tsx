import { useState } from 'react'
import { content } from '../content'
import { useLang } from '../i18n'

/** System Configuration › Skills: categories that fold open one at a time, in the console's own look. */
export function SkillsTree() {
  const { t } = useLang()
  const [open, setOpen] = useState(0)
  return (
    <ul className="skills-tree">
      {content.hardware.map((g, i) => (
        <li key={g.icon}>
          <button type="button" className="skills-node" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
            <span className="skills-arrow" aria-hidden="true">{open === i ? '▾' : '▸'}</span>
            {t(g.group)}
          </button>
          {open === i && (
            <ul className="skills-items">
              {g.items.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ul>
  )
}
