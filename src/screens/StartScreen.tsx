import { useEffect, useRef } from 'react'
import { content } from '../content'
import { useLang } from '../i18n'
import { AVATAR } from './ParticleMark'

export function StartScreen({ onStart }: { onStart: () => void }) {
  const { t } = useLang()
  const started = useRef(false)
  const start = () => {
    if (started.current) return
    started.current = true
    onStart()
  }

  useEffect(() => {
    // Warm up the 3D chunk while the visitor is still on this screen.
    void import('../scenes/Stage')
    const onKey = (e: KeyboardEvent) => {
      if (!e.repeat && (e.key === 'Enter' || e.key === ' ')) start()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <button type="button" className="start-screen" onClick={start} autoFocus>
      {/* the logo in grey with a loading shimmer over it; the intro then shows it in full */}
      <span className="start-skeleton" role="status" aria-label={t(content.ui.loading)}>
        <span className="sk sk-avatar" style={{ maskImage: `url(${AVATAR})` }} />
        <span className="sk sk-text sk-name">fabi</span>
        <span className="sk-role-line">
          <span className="sk sk-text sk-role sk-prompt">&gt; </span>
          <span className="sk sk-text sk-role">full_stack_engineer</span>
        </span>
      </span>
      <span className="start-label">{t(content.ui.pressStart)}</span>
    </button>
  )
}
