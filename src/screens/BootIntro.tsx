import { useEffect, useRef } from 'react'
import { content } from '../content'
import { useLang } from '../i18n'
import { LOGO } from './StartScreen'

export function BootIntro({ onDone, durationMs }: { onDone: () => void; durationMs: number }) {
  const { t } = useLang()
  const done = useRef(false)
  const doneRef = useRef(onDone)
  doneRef.current = onDone

  useEffect(() => {
    const finish = () => {
      if (done.current) return
      done.current = true
      doneRef.current()
    }
    const timer = setTimeout(finish, durationMs)
    window.addEventListener('keydown', finish)
    window.addEventListener('pointerdown', finish)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('keydown', finish)
      window.removeEventListener('pointerdown', finish)
    }
  }, [durationMs])

  return (
    <>
      <div className="boot-title" style={{ '--boot-ms': `${durationMs}ms` } as React.CSSProperties}>
        <img className="boot-logo" src={LOGO} alt="" />
        <p className="boot-name">{content.profile.name}</p>
        <p className="boot-tagline">{t(content.profile.tagline)}</p>
      </div>
      <p className="boot-skip">{t(content.ui.skip)}</p>
    </>
  )
}
