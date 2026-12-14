import { lazy, Suspense, useEffect, useReducer, useRef, useState } from 'react'
import { playBackSound, playBootSound, playRsodSound, startMenuLoop, stopMenuLoop, stopRsodSound } from './audio/bootSound'
import { soundCue } from './audio/cues'
import { markFound } from './easter/found'
import { konamiHit } from './easter/konami'
import { rollRsodNow } from './easter/rsod'
import { storage } from './storage'
import { content } from './content'
import { LanguageProvider } from './i18n'
import { BootIntro } from './screens/BootIntro'
import { Browser, Cards } from './screens/Browser'
import { MainMenu } from './screens/MainMenu'
import { RedScreen } from './screens/RedScreen'
import { SaveDetail } from './screens/SaveDetail'
import { Settings } from './screens/Settings'
import { StartScreen } from './screens/StartScreen'
import { VersionScreen } from './screens/VersionScreen'
import { initialState, reduce, type Dir } from './state'
import { hasWebGL, prefersReducedMotion } from './webgl'

/** The intro lasts until the boot sound's loud part has faded (its tail rings on into the menu). */
const BOOT_MS = 8000

const Stage = lazy(() => import('./scenes/Stage'))


const KEY_DIRS: Record<string, Dir> = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }

function Console() {
  const [screen, dispatch] = useReducer(reduce, undefined, initialState)
  const [webgl] = useState(hasWebGL)
  const [reduced] = useState(prefersReducedMotion)

  // Without WebGL there is no intro to show: go straight to the menu.
  // Sounds follow screen changes: menu ambience on the menu, the back sound when leaving the Browser.
  const prevScreen = useRef<string | null>(null)
  useEffect(() => {
    if (prevScreen.current === screen.name) return
    const prev = prevScreen.current
    const cue = soundCue(prevScreen.current as Parameters<typeof soundCue>[0], screen.name)
    prevScreen.current = screen.name
    if (cue.back) playBackSound()
    if (prev === 'menu' && screen.name === 'boot') playBootSound() // replaying the intro
    if (cue.loop === 'on') void startMenuLoop(cue.delay)
    else stopMenuLoop()
  }, [screen.name])

  // Once the menu has been reached, later visits skip the intro.
  useEffect(() => {
    if (screen.name === 'menu') storage.set('booted', '1')
  }, [screen.name])

  useEffect(() => {
    if (screen.name === 'boot' && !webgl) dispatch({ type: 'bootDone' })
  }, [screen.name, webgl])

  // Console-style navigation once past the intro.
  const navigable = screen.name !== 'start' && screen.name !== 'boot'
  useEffect(() => {
    if (!navigable) return
    const recent: string[] = [] // last keys, for the secret arrow code
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return
      if (document.body.classList.contains('driver-active')) return // the menu guide is open: its own keys drive it
      recent.push(e.key)
      if (recent.length > 12) recent.shift()
      if (konamiHit(recent)) {
        recent.length = 0
        if (prevScreen.current === 'menu') markFound('konami')
        dispatch({ type: 'secret' }) // only the main menu reacts to it
      }
      const dir = KEY_DIRS[e.key]
      if (dir) dispatch({ type: 'move', dir })
      // A focused button or link already turns Enter into its own click.
      else if (e.key === 'Enter' && (e.target instanceof HTMLButtonElement || e.target instanceof HTMLAnchorElement)) return
      else if (e.key === 'Enter' && !e.repeat) dispatch({ type: 'select' })
      else if (e.key === 'Escape' || e.key === 'Backspace') dispatch({ type: 'back' })
      else if (e.key === 'v' || e.key === 'V') dispatch({ type: 'options' })
      else if (e.key === 'r' || e.key === 'R') dispatch({ type: 'replay' })
      else if (e.key === '?' && prevScreen.current === 'menu') document.querySelector<HTMLButtonElement>('[data-tour="hints"] .key-hint:last-child')?.click()
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navigable])

  const start = () => {
    const unlucky = rollRsodNow()
    if (unlucky) {
      markFound('rsod')
      void playRsodSound()
    }
    else playBootSound()
    dispatch({ type: 'start', unlucky, skipIntro: storage.get('booted') === '1' })
  }
  const restart = () => {
    stopRsodSound()
    playBootSound()
    dispatch({ type: 'start' })
  }

  return (
    <main className="console" data-screen={screen.name} data-display={screen.name === 'settings' && screen.display ? '' : undefined}>
      {webgl && screen.name !== 'start' && (
        <Suspense fallback={null}>
          <Stage screen={screen} reducedMotion={reduced} dispatch={dispatch} />
        </Suspense>
      )}
      {/* each new screen fades in from black */}
      {screen.name !== 'start' && <div key={screen.name} className="veil" aria-hidden="true" />}
      <div className="overlay">
        {screen.name === 'start' && <StartScreen onStart={start} />}
        {screen.name === 'rsod' && <RedScreen onRestart={restart} />}
        {screen.name === 'boot' && webgl && (
          <BootIntro onDone={() => dispatch({ type: 'bootDone' })} durationMs={reduced ? 2500 : BOOT_MS} />
        )}
        {screen.name === 'menu' && <MainMenu focus={screen.focus} dispatch={dispatch} />}
        {screen.name === 'version' && <VersionScreen dispatch={dispatch} />}
        {screen.name === 'cards' && <Cards focus={screen.focus} dispatch={dispatch} />}
        {screen.name === 'browser' && <Browser card={screen.card} focus={screen.focus} dispatch={dispatch} />}
        {screen.name === 'save' && (
          <SaveDetail
            card={screen.card}
            save={content.cards[screen.card].saves.find((s) => s.id === screen.saveId) ?? content.cards[screen.card].saves[0]}
            details={screen.details}
            dispatch={dispatch}
          />
        )}
        {screen.name === 'settings' && <Settings focus={screen.focus} choosing={screen.choosing} display={screen.display} dispatch={dispatch} />}
      </div>
    </main>
  )
}

export default function App() {
  return (
    <LanguageProvider>
      <Console />
    </LanguageProvider>
  )
}
