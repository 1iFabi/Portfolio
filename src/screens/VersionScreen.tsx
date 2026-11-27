import { content } from '../content'
import { useLang } from '../i18n'
import type { Action } from '../state'
import { KeyHints, Orbit } from './ui'

export function VersionScreen({ dispatch }: { dispatch: (a: Action) => void }) {
  const { t } = useLang()
  return (
    <>
      <div className="sys-screen">
        <Orbit />
        <div className="sys-panel">
          <h2 className="ps-title">{t(content.ui.versionInfo)}</h2>
          <dl className="sys-table">
            {content.versionRows.map((r) => (
              <div key={r.value} className="sys-row">
                <dt>{t(r.label)}</dt>
                <dd>{r.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <KeyHints items={['back']} dispatch={dispatch} />
    </>
  )
}
