import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import type { Group } from 'three'
import type { Save } from '../content'

const BODY = { color: '#1d3c86', emissive: '#3a7bff', roughness: 0.35, metalness: 0.3 } as const
const LIGHT = { color: '#dfe8ff', emissive: '#9db9ff', emissiveIntensity: 0.8 } as const

function Helix() {
  const beads = useMemo(() => Array.from({ length: 14 }, (_, i) => i), [])
  return (
    <group>
      {beads.map((i) => {
        const y = (i - 6.5) * 0.12
        const a = i * 0.55
        return (
          <group key={i} position={[0, y, 0]} rotation={[0, a, 0]}>
            <mesh position={[0.32, 0, 0]}>
              <sphereGeometry args={[0.07, 10, 10]} />
              <meshStandardMaterial {...BODY} emissiveIntensity={0.9} />
            </mesh>
            <mesh position={[-0.32, 0, 0]}>
              <sphereGeometry args={[0.07, 10, 10]} />
              <meshStandardMaterial {...LIGHT} />
            </mesh>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.015, 0.015, 0.64, 6]} />
              <meshStandardMaterial {...LIGHT} emissiveIntensity={0.3} />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}

function Heart() {
  return (
    <group rotation={[0, 0, Math.PI / 4]} scale={0.8}>
      <mesh>
        <boxGeometry args={[0.7, 0.7, 0.3]} />
        <meshStandardMaterial {...BODY} emissiveIntensity={0.7} />
      </mesh>
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[0.35, 0.35, 0.3, 24]} />
        <meshStandardMaterial {...BODY} emissiveIntensity={0.7} />
      </mesh>
      <mesh position={[-0.35, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.35, 0.35, 0.3, 24]} />
        <meshStandardMaterial {...BODY} emissiveIntensity={0.7} />
      </mesh>
    </group>
  )
}

function Server() {
  return (
    <group>
      {[-0.36, 0, 0.36].map((y) => (
        <group key={y} position={[0, y, 0]}>
          <mesh>
            <boxGeometry args={[0.9, 0.3, 0.6]} />
            <meshStandardMaterial {...BODY} emissiveIntensity={0.5} />
          </mesh>
          <mesh position={[0.3, 0, 0.31]}>
            <boxGeometry args={[0.08, 0.08, 0.02]} />
            <meshStandardMaterial color="#7dffb2" emissive="#4dff9a" emissiveIntensity={1.5} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function Chalk() {
  return (
    <group>
      <mesh>
        <boxGeometry args={[1.1, 0.75, 0.06]} />
        <meshStandardMaterial color="#123a2c" emissive="#1f6b52" emissiveIntensity={0.5} />
      </mesh>
      <mesh position={[0, 0, -0.04]}>
        <boxGeometry args={[1.22, 0.87, 0.04]} />
        <meshStandardMaterial {...BODY} emissiveIntensity={0.4} />
      </mesh>
      <mesh position={[0.35, -0.42, 0.06]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.025, 0.025, 0.2, 8]} />
        <meshStandardMaterial {...LIGHT} />
      </mesh>
    </group>
  )
}

function Cup() {
  return (
    <group>
      <mesh>
        <cylinderGeometry args={[0.32, 0.24, 0.7, 24]} />
        <meshStandardMaterial {...LIGHT} emissiveIntensity={0.4} />
      </mesh>
      <mesh position={[0, 0.39, 0]}>
        <cylinderGeometry args={[0.35, 0.35, 0.08, 24]} />
        <meshStandardMaterial {...BODY} emissiveIntensity={0.6} />
      </mesh>
      <mesh position={[0, 0, 0.27]}>
        <cylinderGeometry args={[0.3, 0.3, 0.2, 24, 1, true]} />
        <meshStandardMaterial color="#1f6b52" emissive="#1f6b52" emissiveIntensity={0.4} />
      </mesh>
    </group>
  )
}

/** A tangerine (Mandarine's icon): slightly flattened orange with a stem and a leaf. */
function Tangerine() {
  return (
    <group>
      <mesh scale={[1, 0.86, 1]}>
        <sphereGeometry args={[0.42, 32, 24]} />
        <meshStandardMaterial color="#f28a1a" emissive="#7a3500" emissiveIntensity={0.45} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.38, 0]}>
        <cylinderGeometry args={[0.025, 0.035, 0.1, 8]} />
        <meshStandardMaterial color="#4a3a1a" />
      </mesh>
      <mesh position={[0.13, 0.42, 0]} rotation={[0, 0, -0.6]} scale={[1, 0.35, 0.6]}>
        <sphereGeometry args={[0.15, 16, 10]} />
        <meshStandardMaterial color="#2f8a3a" emissive="#103a14" emissiveIntensity={0.4} />
      </mesh>
    </group>
  )
}

/** A Tee (the round DDNet character), built from scratch: round body, two oval eyes, two feet. */
function Tee() {
  return (
    <group position={[0, 0.06, 0]}>
      <mesh>
        <sphereGeometry args={[0.42, 32, 24]} />
        <meshStandardMaterial color="#d6915a" emissive="#5a2e10" emissiveIntensity={0.35} roughness={0.55} />
      </mesh>
      {[-0.11, 0.11].map((x) => (
        <group key={x} position={[x, 0.1, 0.36]} rotation={[0, x * 1.6, 0]}>
          <mesh scale={[0.75, 1.15, 0.5]}>
            <sphereGeometry args={[0.1, 16, 12]} />
            <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.25} />
          </mesh>
          <mesh position={[0, -0.01, 0.045]} scale={[0.7, 1.05, 0.5]}>
            <sphereGeometry args={[0.05, 12, 10]} />
            <meshStandardMaterial color="#111111" />
          </mesh>
        </group>
      ))}
      {[-0.17, 0.2].map((x) => (
        <mesh key={x} position={[x, -0.42, 0.06]} scale={[1.5, 0.75, 0.9]}>
          <sphereGeometry args={[0.13, 16, 12]} />
          <meshStandardMaterial color="#8a5532" emissive="#2a1306" emissiveIntensity={0.3} roughness={0.6} />
        </mesh>
      ))}
    </group>
  )
}

const SHAPES: Record<Save['icon'], () => React.JSX.Element> = { helix: Helix, heart: Heart, server: Server, chalk: Chalk, cup: Cup, tee: Tee, tangerine: Tangerine }

export function SaveIcon({ kind, focused, still }: { kind: Save['icon']; focused: boolean; still: boolean }) {
  const ref = useRef<Group>(null)
  const Shape = SHAPES[kind]
  useFrame((_, dt) => {
    const g = ref.current
    if (!g) return
    const k = 1 - Math.exp(-dt * 6)
    g.scale.setScalar(g.scale.x + ((focused ? 1.35 : 0.85) - g.scale.x) * k)
    if (!still) g.rotation.y += dt * (focused ? 1.1 : 0.3)
  })
  return (
    <group ref={ref}>
      <Shape />
    </group>
  )
}
