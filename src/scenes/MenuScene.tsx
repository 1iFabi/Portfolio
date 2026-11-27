import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { Group, MeshStandardMaterial } from 'three'

/** Two floating objects for the main menu: a memory card (Browser) and a gear ring (Settings). */
export function MenuScene({ focus, still }: { focus: 0 | 1; still: boolean }) {
  const items = useRef<(Group | null)[]>([])
  const mats = useRef<(MeshStandardMaterial | null)[]>([])

  useFrame((state, dt) => {
    items.current.forEach((g, i) => {
      if (!g) return
      const on = focus === i
      const k = 1 - Math.exp(-dt * 6)
      const target = on ? 1.25 : 0.9
      g.scale.setScalar(g.scale.x + (target - g.scale.x) * k)
      if (!still) {
        g.rotation.y += dt * (on ? 0.9 : 0.25)
        g.position.y = 0.6 + Math.sin(state.clock.elapsedTime * 0.8 + i) * 0.15
      }
      const m = mats.current[i]
      if (m) m.emissiveIntensity += ((on ? 0.8 : 0.2) - m.emissiveIntensity) * k
    })
  })

  return (
    <>
      <group ref={(g) => void (items.current[0] = g)} position={[-2.6, 0.6, 2]}>
        <mesh>
          <boxGeometry args={[1.4, 1.8, 0.18]} />
          <meshStandardMaterial ref={(m) => void (mats.current[0] = m)} color="#1d3c86" emissive="#3a7bff" roughness={0.35} metalness={0.4} />
        </mesh>
        <mesh position={[0, -0.55, 0.1]}>
          <boxGeometry args={[1, 0.35, 0.02]} />
          <meshStandardMaterial color="#c9d8ff" emissive="#9db9ff" emissiveIntensity={0.6} />
        </mesh>
      </group>
      <group ref={(g) => void (items.current[1] = g)} position={[2.6, 0.6, 2]}>
        <mesh>
          <torusGeometry args={[0.8, 0.22, 16, 12]} />
          <meshStandardMaterial ref={(m) => void (mats.current[1] = m)} color="#1d3c86" emissive="#3a7bff" roughness={0.35} metalness={0.4} flatShading />
        </mesh>
      </group>
    </>
  )
}
