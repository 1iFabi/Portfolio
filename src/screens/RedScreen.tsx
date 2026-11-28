import { useEffect, useRef, useState } from 'react'
import { content } from '../content'
import { useLang } from '../i18n'

/** Easter egg: the red "insert a disc" screen. After a moment any key or click "restarts" into the normal intro. */
export function RedScreen({ onRestart }: { onRestart: () => void }) {
  const { t } = useLang()
  const [ready, setReady] = useState(false) // ignore the START click/key that brought us here
  const done = useRef(false)
  useEffect(() => {
    const id = setTimeout(() => setReady(true), 1500)
    return () => clearTimeout(id)
  }, [])
  useEffect(() => {
    if (!ready) return
    const go = () => {
      if (done.current) return
      done.current = true
      onRestart()
    }
    window.addEventListener('keydown', go)
    window.addEventListener('pointerdown', go)
    return () => {
      window.removeEventListener('keydown', go)
      window.removeEventListener('pointerdown', go)
    }
  }, [ready, onRestart])
  return (
    <>
      <p className="rsod-text">
        <span>{t(content.ui.rsodLine1)}</span>
        <span>{t(content.ui.rsodLine2)}</span>
      </p>
      {ready && <p className="rsod-hint">{t(content.ui.rsodHint)}</p>}
    </>
  )
}
