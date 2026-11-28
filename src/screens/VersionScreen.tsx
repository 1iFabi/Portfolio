import { useState } from 'react'
import { content } from '../content'
import { markFound } from '../easter/found'
import { useLang } from '../i18n'
import type { Action } from '../state'
import { KeyHints, Orbit } from './ui'

const DEV_CLICKS = 7 // like Android's "tap build number 7 times"

export function VersionScreen({ dispatch }: { dispatch: (a: Action) => void }) {
  const { t } = useLang()
  const [clicks, setClicks] = useState(0)
  const left = DEV_CLICKS - clicks
  const tap = () => {
    if (clicks + 1 === DEV_CLICKS) markFound('version')
    setClicks((c) => Math.min(c + 1, DEV_CLICKS))
  }
  return (
    <>
      <div className="sys-screen">
        <Orbit />
        <div className="sys-panel">
          <h2 className="ps-title">{t(content.ui.versionInfo)}</h2>
          <dl className="sys-table">
            {content.versionRows.map((r, i) => (
              <div key={r.value} className="sys-row">
                <dt>{t(r.label)}</dt>
                <dd>
                  {i === 0 ? (
                    <button type="button" className="sys-dev" aria-label={`${t(r.label)} ${r.value}`} onClick={tap}>
                      {r.value}
                    </button>
                  ) : (
                    r.value
                  )}
                </dd>
              </div>
            ))}
          </dl>
          <div className="sys-dev-msg" role="status">
            {left === 0 ? (
              <>
                <p className="sys-dev-title">{t(content.ui.devUnlocked)}</p>
                <p>{t(content.ui.devTaunt)}</p>
              </>
            ) : (
              clicks >= 3 && <p>{t(content.ui.devSteps).replace('{n}', String(left))}</p>
            )}
          </div>
        </div>
      </div>
      <KeyHints items={['back']} dispatch={dispatch} />
    </>
  )
}
