import { PerformanceMonitor } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { useState } from 'react'
import type { Action, Screen } from '../state'
import { BootScene, CAMERA_HOME } from './BootScene'
import { BrowserScene, CardsScene } from './BrowserScene'
import { RsodScene } from './RsodScene'
import { SettingsBackdrop, SettingsCubes } from './SettingsScene'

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
            <BootScene seconds={reducedMotion ? 2.5 : 8} />
          </>
        ) : (
          <>
            <ambientLight intensity={0.8} />
            <directionalLight position={[-4, 6, 8]} intensity={1.6} />
            <directionalLight position={[5, -2, 6]} intensity={0.4} />
          </>
        )}
        {screen.name === 'rsod' && <RsodScene />}
        {screen.name === 'settings' && <SettingsBackdrop still={reducedMotion} display={screen.display} />}
        {screen.name === 'cards' && <CardsScene focus={screen.focus} />}
        {screen.name === 'browser' && <BrowserScene key={screen.card} card={screen.card} focus={screen.focus} still={reducedMotion} />}
        {screen.name === 'save' && <BrowserScene card={screen.card} focus={0} openId={screen.saveId} still={reducedMotion} />}
      </Canvas>
      {/* System Configuration: the cubes get their own sharp layer over the blurred burst */}
      {screen.name === 'settings' && (
        <Canvas className="stage-front" dpr={[0.75, maxDpr]} camera={{ position: [...CAMERA_HOME], fov: 50 }} gl={{ antialias: true, alpha: true }}>
          <ambientLight intensity={0.6} />
          <directionalLight position={[-4, 6, 8]} intensity={1.4} />
          <SettingsCubes focus={screen.focus} still={reducedMotion} display={screen.display}onCube={(i) => dispatch({ type: 'focus', index: i })} />
        </Canvas>
      )}
    </div>
  )
}
