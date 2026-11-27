import { lazy, Suspense, useEffect, useReducer, useState } from 'react'
import { playBootSound } from './audio/bootSound'
import { LanguageProvider } from './i18n'
import { BootIntro } from './screens/BootIntro'
import { StartScreen } from './screens/StartScreen'
import { content } from './content'
import { Browser } from './screens/Browser'
import { MainMenu } from './screens/MainMenu'
import { SaveDetail } from './screens/SaveDetail'
import { Settings } from './screens/Settings'
import { initialState, reduce, type Dir } from './state'
import { hasWebGL, prefersReducedMotion } from './webgl'

const Stage = lazy(() => import('./scenes/Stage'))

const findSave = (card: 0 | 1, id: string) => content.cards[card].saves.find((s) => s.id === id) ?? content.cards[card].saves[0]

const KEY_DIRS: Record<string, Dir> = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }

function Console() {
  const [screen, dispatch] = useReducer(reduce, undefined, initialState)
  const [webgl] = useState(hasWebGL)
  const [reduced] = useState(prefersReducedMotion)

  // Without WebGL there is no intro to show: go straight to the menu.
  useEffect(() => {
    if (screen.name === 'boot' && !webgl) dispatch({ type: 'bootDone' })
  }, [screen.name, webgl])

  // Console-style navigation once past the intro.
  const navigable = screen.name !== 'start' && screen.name !== 'boot'
  useEffect(() => {
    if (!navigable) return
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return
      const dir = KEY_DIRS[e.key]
      if (dir) dispatch({ type: 'move', dir })
      // A focused button already turns Enter into its own click.
      else if (e.key === 'Enter' && e.target instanceof HTMLButtonElement) return
      else if (e.key === 'Enter' && !e.repeat) dispatch({ type: 'select' })
      else if (e.key === 'Escape' || e.key === 'Backspace') dispatch({ type: 'back' })
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navigable])

  const start = () => {
    playBootSound()
    dispatch({ type: 'start' })
  }

  return (
    <main className="console" data-screen={screen.name}>
      {webgl && screen.name !== 'start' && (
        <Suspense fallback={null}>
          <Stage screen={screen} reducedMotion={reduced} />
        </Suspense>
      )}
      <div className="overlay">
        {screen.name === 'start' && <StartScreen onStart={start} />}
        {screen.name === 'boot' && webgl && (
          <BootIntro onDone={() => dispatch({ type: 'bootDone' })} durationMs={reduced ? 2500 : 7000} />
        )}
        {screen.name === 'menu' && <MainMenu focus={screen.focus} dispatch={dispatch} />}
        {screen.name === 'browser' && <Browser card={screen.card} focus={screen.focus} dispatch={dispatch} />}
        {screen.name === 'settings' && <Settings focus={screen.focus} dispatch={dispatch} />}
        {screen.name === 'save' && (
          <SaveDetail save={findSave(screen.card, screen.saveId)} onBack={() => dispatch({ type: 'back' })} />
        )}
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
