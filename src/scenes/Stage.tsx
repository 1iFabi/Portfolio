import { PerformanceMonitor } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { useState } from 'react'
import { SETTINGS_ROWS, type Action, type Screen } from '../state'
import { BootScene, CAMERA_HOME } from './BootScene'
import { BrowserScene, CardsScene } from './BrowserScene'
import { SettingsScene } from './SettingsScene'

export type StageProps = { screen: Screen; reducedMotion: boolean; dispatch: (a: Action) => void }

export default function Stage({ screen, reducedMotion, dispatch }: StageProps) {
  const [maxDpr, setMaxDpr] = useState(1)

  return (
    <div className="stage" aria-hidden="true">
      <Canvas
        dpr={[0.75, maxDpr]}
        camera={{ position: [...CAMERA_HOME], fov: 50 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <PerformanceMonitor onDecline={() => setMaxDpr(0.75)} />
        {screen.name === 'boot' ? (
          <>
            <fog attach="fog" args={['#000000', 14, 34]} />
            <BootScene seconds={reducedMotion ? 2.5 : 7} />
          </>
        ) : (
          <>
            <ambientLight intensity={0.8} />
            <directionalLight position={[-4, 6, 8]} intensity={1.6} />
            <directionalLight position={[5, -2, 6]} intensity={0.4} />
          </>
        )}
        {screen.name === 'settings' && (
          <SettingsScene
            focus={screen.focus}
            still={reducedMotion}
            onCube={() => dispatch({ type: 'focus', index: (screen.focus + 1) % SETTINGS_ROWS.length })}
          />
        )}
        {screen.name === 'cards' && <CardsScene focus={screen.focus} />}
        {screen.name === 'browser' && <BrowserScene key={screen.card} card={screen.card} focus={screen.focus} still={reducedMotion} />}
        {screen.name === 'save' && <BrowserScene card={screen.card} focus={0} openId={screen.saveId} still={reducedMotion} />}
      </Canvas>
    </div>
  )
}
