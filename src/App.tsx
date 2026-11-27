import { lazy, Suspense, useEffect, useReducer, useState } from 'react'
import { playBootSound } from './audio/bootSound'
import { LanguageProvider } from './i18n'
import { BootIntro } from './screens/BootIntro'
import { StartScreen } from './screens/StartScreen'
import { initialState, reduce } from './state'
import { hasWebGL, prefersReducedMotion } from './webgl'

const Stage = lazy(() => import('./scenes/Stage'))

function Console() {
  const [screen, dispatch] = useReducer(reduce, undefined, initialState)
  const [webgl] = useState(hasWebGL)
  const [reduced] = useState(prefersReducedMotion)

  // Without WebGL there is no intro to show: go straight to the menu.
  useEffect(() => {
    if (screen.name === 'boot' && !webgl) dispatch({ type: 'bootDone' })
  }, [screen.name, webgl])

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
