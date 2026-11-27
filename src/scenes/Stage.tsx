import { PerformanceMonitor } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import { useMemo, useRef, useState } from 'react'
import type { Points } from 'three'
import type { Screen } from '../state'
import { BootScene, CAMERA_HOME } from './BootScene'
import { BrowserScene } from './BrowserScene'

function Particles({ count, still }: { count: number; still: boolean }) {
  const ref = useRef<Points>(null)
  const positions = useMemo(() => {
    const p = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      p[i * 3] = (Math.random() - 0.5) * 50
      p[i * 3 + 1] = (Math.random() - 0.5) * 30
      p[i * 3 + 2] = (Math.random() - 0.5) * 50
    }
    return p
  }, [count])
  useFrame((_, dt) => {
    if (!still && ref.current) ref.current.rotation.y += dt * 0.015
  })
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.06} color="#8fb8ff" transparent opacity={0.7} sizeAttenuation depthWrite={false} />
    </points>
  )
}

export type StageProps = { screen: Screen; reducedMotion: boolean }

export default function Stage({ screen, reducedMotion }: StageProps) {
  const [maxDpr, setMaxDpr] = useState(2)
  const [particles, setParticles] = useState(1500)

  return (
    <div className="stage" aria-hidden="true">
      <Canvas
        dpr={[1, maxDpr]}
        camera={{ position: [...CAMERA_HOME], fov: 50 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <PerformanceMonitor
          onDecline={() => {
            setMaxDpr(1)
            setParticles(500)
          }}
        />
        <fog attach="fog" args={['#02040c', 10, 34]} />
        {screen.name !== 'boot' && (
          <>
            <ambientLight intensity={0.35} />
            <pointLight position={[0, 6, 6]} color="#6aa8ff" intensity={40} />
          </>
        )}
        {screen.name !== 'boot' && screen.name !== 'menu' && <Particles count={particles} still={reducedMotion} />}
        {screen.name === 'boot' && <BootScene seconds={reducedMotion ? 2.5 : 7} />}
        {screen.name === 'browser' && <BrowserScene card={screen.card} focus={screen.focus} still={reducedMotion} />}
        {screen.name === 'save' && <BrowserScene card={screen.card} focus={0} openId={screen.saveId} still={reducedMotion} />}
      </Canvas>
    </div>
  )
}
