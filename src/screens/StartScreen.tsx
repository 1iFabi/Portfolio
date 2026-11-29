import { useEffect, useRef } from 'react'
import { content } from '../content'
import { useLang } from '../i18n'

/** The site's own FA monogram (start screen and intro). */
export const LOGO = '/logo-fa.svg'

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
      <img className="start-logo" src={LOGO} alt="Logo" />
      <span className="start-name">{content.profile.name}</span>
      <span className="start-label">{t(content.ui.pressStart)}</span>
    </button>
  )
}
