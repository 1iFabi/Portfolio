import { Environment, Lightformer } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { AdditiveBlending, BoxGeometry, EdgesGeometry, type Group, type Sprite } from 'three'
import { glowTexture } from './textures'

/** Centre of the burst as a fraction of the screen. */
export const BURST = { x: 0.42, y: 0.5 }
const CRYSTALS = 18
const OPEN_AT = 1.4 // s: the vertical bundle starts fanning out
const OPEN_FOR = 2.6

/**
 * Where the five option cubes sit, relative to the burst centre in units of screen height (+y up):
 * an inner column of three and an outer column of two, interleaved top to bottom like the console.
 */
const CUBE_SLOTS: [number, number][] = [
  [-0.2, 0.27],
  [-0.44, 0.13],
  [-0.2, 0],
  [-0.44, -0.13],
  [-0.2, -0.25],
]

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const ease = (v: number) => 1 - (1 - v) ** 3
// deterministic "random" so the burst looks the same every visit
const rnd = (i: number, k: number) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453
  return x - Math.floor(x)
}

/** Seconds since this scene first rendered (or "fully open" when motion is reduced). */
function useSceneTime(still: boolean) {
  const born = useRef<number | null>(null)
  return (clock: number) => {
    born.current ??= clock
    return still ? 99 : clock - born.current
  }
}

/** Six-sided glass rod with flat ends; its base sits at the origin and it grows along +y. */
function Crystal({ len, r, lit }: { len: number; r: number; lit: boolean }) {
  return (
    <mesh position={[0, len / 2, 0]}>
      <cylinderGeometry args={[r, r, len, 6]} />
      <meshStandardMaterial
        color={lit ? '#bdf1ff' : '#6f74ea'}
        emissive={lit ? '#6fd6ff' : '#2c309e'}
        emissiveIntensity={lit ? 1.2 : 0.55}
        metalness={0.1}
        roughness={0.25}
        flatShading
        transparent
        opacity={lit ? 0.95 : 0.7}
        depthWrite={false}
      />
    </mesh>
  )
}

/** Glass cube with a dark core, polished so it picks up the studio reflections set up in SettingsCubes. */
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
        <boxGeometry args={[size * 0.6, size * 0.6, size * 0.6]} />
        <meshBasicMaterial color={selected ? '#0a3fb8' : '#15142a'} transparent opacity={0.85} />
      </mesh>
      <mesh>
        <boxGeometry args={[size, size, size]} />
        <meshPhysicalMaterial
          color={selected ? '#3a9bff' : '#dcdaf4'}
          emissive={selected ? '#0b5cff' : '#000000'}
          emissiveIntensity={selected ? 0.7 : 0}
          metalness={0.15}
          roughness={0.04}
          clearcoat={1}
          clearcoatRoughness={0.02}
          envMapIntensity={2.2}
          transparent
          opacity={selected ? 0.9 : 0.55}
        />
      </mesh>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color="#ffffff" transparent opacity={0.85} />
      </lineSegments>
    </group>
  )
}

/**
 * System Configuration backdrop (drawn on a blurred layer): glass crystals start as a vertical bundle
 * and fan out into a burst around a dark glossy sphere with dots orbiting it.
 */
export function SettingsBackdrop({ still }: { still: boolean }) {
  const { width, height: h } = useThree((s) => s.viewport)
  const time = useSceneTime(still)
  const burst = useRef<Group>(null)
  const crystals = useRef<(Group | null)[]>([])
  const dots = useRef<(Sprite | null)[]>([])
  const glow = useMemo(() => glowTexture('rgba(255,255,255,1)', 'rgba(180,230,255,0.85)', 'rgba(60,140,255,0.25)'), [])

  const shards = useMemo(
    () =>
      Array.from({ length: CRYSTALS }, (_, i) => {
        const final = (i / CRYSTALS) * Math.PI * 2 + (rnd(i, 1) - 0.5) * 0.25
        return {
          final,
          bundle: (Math.sin(final) >= 0 ? Math.PI / 2 : -Math.PI / 2) + (rnd(i, 2) - 0.5) * 0.35,
          tilt: (rnd(i, 3) - 0.5) * 0.6,
          len: h * (0.32 + rnd(i, 4) * 0.3),
          delay: rnd(i, 5) * 0.6,
          lit: i === Math.round(CRYSTALS * 0.75),
        }
      }),
    [h],
  )

  useFrame((state, dt) => {
    const t = time(state.clock.elapsedTime)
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
    dots.current.forEach((d, i) => {
      if (!d) return
      // two tilted orbits around the sphere
      const a = t * 1.6 + (i % 3) * ((Math.PI * 2) / 3)
      const ring = i < 3 ? 0.5 : -0.6
      const r = h * 0.11
      d.position.set(Math.cos(a) * r, Math.sin(a) * r * Math.cos(ring), Math.sin(a) * r * Math.sin(ring) + h * 0.02)
    })
  })

  return (
    <group position={[(BURST.x - 0.5) * width, (0.5 - BURST.y) * h, 0]}>
      <group ref={burst} rotation={[0.2, 0.9, 0]}>
        {shards.map((s, i) => (
          <group key={i} ref={(g) => void (crystals.current[i] = g)}>
            <group rotation={[s.tilt, 0, 0]} position={[0, h * 0.1, 0]}>
              <Crystal len={s.len} r={h * 0.035} lit={s.lit} />
            </group>
          </group>
        ))}
      </group>
      <mesh>
        <sphereGeometry args={[h * 0.09, 32, 24]} />
        <meshStandardMaterial color="#0b0b22" metalness={0.9} roughness={0.15} emissive="#0a1450" emissiveIntensity={0.35} />
      </mesh>
      {[0.5, -0.6].map((tilt) => (
        <mesh key={tilt} rotation={[Math.PI / 2 - tilt, 0, 0]}>
          <torusGeometry args={[h * 0.11, h * 0.0018, 6, 64]} />
          <meshBasicMaterial color="#9fd8ff" transparent opacity={0.35} />
        </mesh>
      ))}
      {Array.from({ length: 6 }, (_, i) => (
        <sprite key={i} ref={(d) => void (dots.current[i] = d)} scale={[h * 0.075, h * 0.075, 1]}>
          <spriteMaterial map={glow} blending={AdditiveBlending} transparent depthWrite={false} />
        </sprite>
      ))}
    </group>
  )
}

/** The five option cubes, sharp and reflective on their own layer in front of the blurred backdrop. Clicking one opens its option. */
export function SettingsCubes({ focus, onCube, still }: { focus: number; onCube: (i: number) => void; still: boolean }) {
  const { width, height: h } = useThree((s) => s.viewport)
  const time = useSceneTime(still)
  const cubes = useRef<(Group | null)[]>([])
  useFrame((state) => {
    const t = time(state.clock.elapsedTime)
    cubes.current.forEach((g, i) => {
      if (!g) return
      const k = ease(clamp01((t - 0.5 - i * 0.15) / 1.1))
      g.position.x = g.userData.x - (1 - k) * h * 0.8
      g.scale.setScalar(k)
    })
  })
  return (
    <>
      {/* soft light panels rendered once into a small reflection map (no image files) */}
      <Environment resolution={64}>
        <Lightformer form="rect" intensity={3} position={[0, 5, 2]} scale={[10, 2, 1]} rotation={[Math.PI / 2, 0, 0]} />
        <Lightformer form="rect" intensity={2} color="#b8b4ff" position={[-5, 0, 3]} scale={[2, 8, 1]} rotation={[0, Math.PI / 2, 0]} />
        <Lightformer form="rect" intensity={1.5} color="#9ad8ff" position={[5, -1, 3]} scale={[2, 6, 1]} rotation={[0, -Math.PI / 2, 0]} />
      </Environment>
      <group position={[(BURST.x - 0.5) * width, (0.5 - BURST.y) * h, 0]}>
        {CUBE_SLOTS.map(([cx, cy], i) => (
          <group key={i} ref={(g) => void (cubes.current[i] = g)} userData={{ x: cx * h }} position={[cx * h, cy * h, h * 0.1]} scale={0}>
            <GlassCube size={h * 0.1} selected={i === focus} phase={i * 1.7} onClick={() => onCube(i)} />
          </group>
        ))}
      </group>
    </>
  )
}
