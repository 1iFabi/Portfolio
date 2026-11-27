import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { AdditiveBlending, BoxGeometry, EdgesGeometry, type Group, type Sprite } from 'three'
import { glowTexture } from './textures'

/** Centre of the burst as a fraction of the screen. */
export const BURST = { x: 0.36, y: 0.55 }
const CRYSTALS = 16
const CUBES = 6
const OPEN_AT = 1.4 // s: the vertical bundle starts fanning out
const OPEN_FOR = 2.6

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const ease = (v: number) => 1 - (1 - v) ** 3
// deterministic "random" so the burst looks the same every visit
const rnd = (i: number, k: number) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453
  return x - Math.floor(x)
}

/** Six-sided glass crystal with a pointed tip; its base sits at the origin and it grows along +y. */
function Crystal({ len, r, lit }: { len: number; r: number; lit: boolean }) {
  const mat = (
    <meshStandardMaterial
      color={lit ? '#a8ecff' : '#8a8cf2'}
      emissive={lit ? '#58cfff' : '#2a2c80'}
      emissiveIntensity={lit ? 1.3 : 0.4}
      metalness={0.25}
      roughness={0.18}
      flatShading
      transparent
      opacity={lit ? 0.95 : 0.62}
    />
  )
  return (
    <group>
      <mesh position={[0, len / 2, 0]}>
        <cylinderGeometry args={[r, r, len, 6]} />
        {mat}
      </mesh>
      <mesh position={[0, len + r * 0.9, 0]}>
        <coneGeometry args={[r, r * 1.8, 6]} />
        {mat}
      </mesh>
    </group>
  )
}

function GlassCube({ size, selected, phase, onClick }: { size: number; selected: boolean; phase: number; onClick: () => void }) {
  const ref = useRef<Group>(null)
  const edges = useMemo(() => new EdgesGeometry(new BoxGeometry(size, size, size)), [size])
  useFrame((s) => {
    if (!ref.current) return
    const t = s.clock.elapsedTime * 0.35 + phase
    ref.current.rotation.set(t * 0.7, t, t * 0.4)
  })
  return (
    <group
      ref={ref}
      onClick={(e) => {
        e.stopPropagation()
        onClick()
      }}
      onPointerOver={() => void (document.body.style.cursor = 'pointer')}
      onPointerOut={() => void (document.body.style.cursor = '')}
    >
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

/**
 * System Configuration backdrop: glass crystals start as a vertical bundle and fan out into a
 * burst around a dark glossy sphere with dots orbiting it; glass cubes fly in on an arc to the left.
 * Clicking a cube goes to the next option.
 */
export function SettingsScene({ focus, onCube, still }: { focus: number; onCube: () => void; still: boolean }) {
  const { width, height: h } = useThree((s) => s.viewport)
  const born = useRef<number | null>(null)
  const burst = useRef<Group>(null)
  const crystals = useRef<(Group | null)[]>([])
  const cubes = useRef<(Group | null)[]>([])
  const dots = useRef<(Sprite | null)[]>([])
  const glow = useMemo(() => glowTexture('rgba(255,255,255,1)', 'rgba(180,230,255,0.85)', 'rgba(60,140,255,0.25)'), [])

  const shards = useMemo(
    () =>
      Array.from({ length: CRYSTALS }, (_, i) => {
        const final = (i / CRYSTALS) * Math.PI * 2 + (rnd(i, 1) - 0.5) * 0.25
        return {
          final,
          bundle: (Math.sin(final) >= 0 ? Math.PI / 2 : -Math.PI / 2) + (rnd(i, 2) - 0.5) * 0.35,
          tilt: (rnd(i, 3) - 0.5) * 0.9,
          len: h * (0.15 + rnd(i, 4) * 0.17),
          delay: rnd(i, 5) * 0.6,
          lit: i === Math.round(CRYSTALS * 0.75),
        }
      }),
    [h],
  )

  useFrame((state, dt) => {
    born.current ??= state.clock.elapsedTime
    const t = still ? 99 : state.clock.elapsedTime - born.current
    shards.forEach((s, i) => {
      const g = crystals.current[i]
      if (!g) return
      const k = ease(clamp01((t - OPEN_AT - s.delay) / OPEN_FOR))
      g.rotation.z = s.bundle + (s.final - s.bundle) * k - Math.PI / 2
      g.scale.setScalar(ease(clamp01(t / 0.8)))
    })
    if (burst.current) {
      // seen from the side while bundled, turning to face us as it opens, then a slow drift
      const open = ease(clamp01((t - OPEN_AT) / (OPEN_FOR + 0.6)))
      burst.current.rotation.y = 0.9 - 0.55 * open + Math.sin(t * 0.25) * 0.08
      burst.current.rotation.z -= still ? 0 : dt * 0.04 * open
    }
    cubes.current.forEach((g, i) => {
      if (!g) return
      const k = ease(clamp01((t - 0.5 - i * 0.15) / 1.1))
      g.position.x = g.userData.x - (1 - k) * h * 0.8
      g.scale.setScalar(k)
    })
    dots.current.forEach((d, i) => {
      if (!d) return
      // two tilted orbits around the sphere
      const a = t * 1.6 + (i % 3) * ((Math.PI * 2) / 3)
      const ring = i < 3 ? 0.5 : -0.6
      const r = h * 0.085
      d.position.set(Math.cos(a) * r, Math.sin(a) * r * Math.cos(ring), Math.sin(a) * r * Math.sin(ring) + h * 0.02)
    })
  })

  return (
    <group position={[(BURST.x - 0.5) * width, (0.5 - BURST.y) * h, 0]}>
      <group ref={burst} rotation={[0.2, 0.9, 0]}>
        {shards.map((s, i) => (
          <group key={i} ref={(g) => void (crystals.current[i] = g)}>
            <group rotation={[s.tilt, 0, 0]} position={[0, h * 0.07, 0]}>
              <Crystal len={s.len} r={h * 0.022} lit={s.lit} />
            </group>
          </group>
        ))}
      </group>

      <mesh>
        <sphereGeometry args={[h * 0.07, 32, 24]} />
        <meshStandardMaterial color="#0b0b22" metalness={0.9} roughness={0.15} emissive="#0a1450" emissiveIntensity={0.35} />
      </mesh>
      {[0.5, -0.6].map((tilt) => (
        <mesh key={tilt} rotation={[Math.PI / 2 - tilt, 0, 0]}>
          <torusGeometry args={[h * 0.085, h * 0.0015, 6, 64]} />
          <meshBasicMaterial color="#9fd8ff" transparent opacity={0.35} />
        </mesh>
      ))}
      {Array.from({ length: 6 }, (_, i) => (
        <sprite key={i} ref={(d) => void (dots.current[i] = d)} scale={[h * 0.075, h * 0.075, 1]}>
          <spriteMaterial map={glow} blending={AdditiveBlending} transparent depthWrite={false} />
        </sprite>
      ))}

      {Array.from({ length: CUBES }, (_, i) => {
        // six cubes on the left half of a circle, alternating near/far like the console's arc
        const a = Math.PI * 0.6 + (i / (CUBES - 1)) * Math.PI * 0.8
        const r = h * (i % 2 ? 0.24 : 0.36)
        const x = Math.cos(a) * r
        return (
          <group key={i} ref={(g) => void (cubes.current[i] = g)} userData={{ x }} position={[x, Math.sin(a) * r, 1]} scale={0}>
            <GlassCube size={h * 0.1} selected={i === focus % CUBES} phase={i * 1.7} onClick={onCube} />
          </group>
        )
      })}
    </group>
  )
}
