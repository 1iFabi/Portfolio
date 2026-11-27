import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { BoxGeometry, EdgesGeometry, type Group } from 'three'

/** Centre of the burst as a fraction of the screen; the DOM ring of dots sits at the same spot (.sys-burst). */
export const BURST = { x: 0.36, y: 0.55 }
const SPOKES = 14
const CUBES = 6 // fewer cubes than options: the highlight wraps round, as a decoration

function GlassCube({ size, selected, phase }: { size: number; selected: boolean; phase: number }) {
  const ref = useRef<Group>(null)
  const edges = useMemo(() => new EdgesGeometry(new BoxGeometry(size, size, size)), [size])
  useFrame((s) => {
    if (!ref.current) return
    const t = s.clock.elapsedTime * 0.35 + phase
    ref.current.rotation.set(t * 0.7, t, t * 0.4)
  })
  return (
    <group ref={ref}>
      <mesh>
        <boxGeometry args={[size, size, size]} />
        <meshStandardMaterial
          color={selected ? '#1f86ff' : '#c4c2ea'}
          emissive={selected ? '#0b4dff' : '#1a1838'}
          emissiveIntensity={selected ? 0.9 : 0.4}
          metalness={0.4}
          roughness={0.12}
          transparent
          opacity={selected ? 0.92 : 0.5}
        />
      </mesh>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color="#ffffff" transparent opacity={selected ? 0.9 : 0.7} />
      </lineSegments>
    </group>
  )
}

/** Burst of translucent blue bars turning slowly, with one glass cube per option on an arc to the left. */
export function SettingsScene({ focus }: { focus: number }) {
  const { width, height } = useThree((s) => s.viewport)
  const spin = useRef<Group>(null)
  useFrame((_, dt) => {
    if (spin.current) spin.current.rotation.z -= dt * 0.06
  })
  const cx = (BURST.x - 0.5) * width
  const cy = (0.5 - BURST.y) * height
  const h = height

  return (
    <group position={[cx, cy, 0]}>
      <group rotation={[0.25, 0.45, 0]}>
        <group ref={spin}>
          {Array.from({ length: SPOKES }, (_, i) => {
            const a = (i / SPOKES) * Math.PI * 2
            const r = h * 0.34
            const lit = i === Math.round(SPOKES * 0.75) // the one bar pointing down glows cyan
            return (
              <mesh key={i} position={[Math.cos(a) * r, Math.sin(a) * r, 0]} rotation={[0, 0, a - Math.PI / 2]}>
                <boxGeometry args={[h * 0.04, h * 0.36, h * 0.04]} />
                <meshStandardMaterial
                  color={lit ? '#9fe6ff' : '#3a62ff'}
                  emissive={lit ? '#5fd0ff' : '#1a2f9a'}
                  emissiveIntensity={lit ? 1.2 : 0.7}
                  transparent
                  opacity={lit ? 0.9 : 0.5}
                  depthWrite={false}
                />
              </mesh>
            )
          })}
        </group>
      </group>
      {Array.from({ length: CUBES }, (_, i) => {
        // six cubes on the left half of a circle, alternating near/far like the console's arc
        const a = Math.PI * 0.6 + (i / (CUBES - 1)) * Math.PI * 0.8
        const r = h * (i % 2 ? 0.24 : 0.36)
        return (
          <group key={i} position={[Math.cos(a) * r, Math.sin(a) * r, 1]}>
            <GlassCube size={h * 0.1} selected={i === focus % CUBES} phase={i * 1.7} />
          </group>
        )
      })}
    </group>
  )
}
