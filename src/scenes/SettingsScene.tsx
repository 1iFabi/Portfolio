import { Environment, Lightformer } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import {
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CylinderGeometry,
  EdgesGeometry,
  type Group,
  Line,
  LineBasicMaterial,
  type Sprite,
} from 'three'
import { lightPos, LIGHTS, trailSeconds } from './globePath'
import { glowTexture } from './textures'

/** Centre of the burst as a fraction of the screen. */
export const BURST = { x: 0.42, y: 0.5 }
const CRYSTALS = 14
const TRAIL = 48 // points per light trail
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

/** Six-sided glass rod with flat ends and light edges; its base sits at the origin and it grows along +y. */
function Crystal({ len, r, lit }: { len: number; r: number; lit: boolean }) {
  const edges = useMemo(() => new EdgesGeometry(new CylinderGeometry(r, r, len, 6)), [r, len])
  return (
    <group position={[0, len / 2, 0]}>
      <mesh>
        <cylinderGeometry args={[r, r, len, 6]} />
        <meshStandardMaterial
          color={lit ? '#6fd8ff' : '#2f62d6'}
          emissive={lit ? '#2aa6ff' : '#0c2a8a'}
          emissiveIntensity={lit ? 0.9 : 0.5}
          metalness={0.3}
          roughness={0.15}
          flatShading
          transparent
          opacity={lit ? 0.92 : 0.72}
          depthWrite={false}
        />
      </mesh>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color={lit ? '#e6fbff' : '#9cc4ff'} transparent opacity={lit ? 0.8 : 0.45} />
      </lineSegments>
    </group>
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
 * System Configuration backdrop: blue glass crystals start as a vertical bundle and fan out into a
 * burst around lights that trace abstract, ever-changing circles (see globePath).
 * Display turns the burst to face the camera (and the CSS drops the blur).
 */
export function SettingsBackdrop({ still, display }: { still: boolean; display: boolean }) {
  const { width, height: h } = useThree((s) => s.viewport)
  const time = useSceneTime(still)
  const root = useRef<Group>(null)
  const burst = useRef<Group>(null)
  const crystals = useRef<(Group | null)[]>([])
  const dots = useRef<(Sprite | null)[]>([])
  const facing = useRef(0) // 0 = tilted (menu), 1 = facing us (Display)
  const glow = useMemo(() => glowTexture('rgba(255,255,255,1)', 'rgba(190,230,255,0.9)', 'rgba(70,150,255,0.3)'), [])

  const shards = useMemo(
    () =>
      Array.from({ length: CRYSTALS }, (_, i) => {
        const final = (i / CRYSTALS) * Math.PI * 2 + (rnd(i, 1) - 0.5) * 0.2
        return {
          final,
          bundle: (Math.sin(final) >= 0 ? Math.PI / 2 : -Math.PI / 2) + (rnd(i, 2) - 0.5) * 0.35,
          tilt: (rnd(i, 3) - 0.5) * 0.5,
          len: h * (0.3 + rnd(i, 4) * 0.28),
          delay: rnd(i, 5) * 0.6,
          lit: i === 2,
        }
      }),
    [h],
  )
  const R = h * 0.12 // globe radius
  // one fading line per light, redrawn every frame from where the light just was
  const trails = useMemo(
    () =>
      Array.from({ length: LIGHTS }, () => {
        const geo = new BufferGeometry()
        geo.setAttribute('position', new BufferAttribute(new Float32Array(TRAIL * 3), 3))
        const col = new Float32Array(TRAIL * 3)
        for (let k = 0; k < TRAIL; k++) {
          const fade = (1 - k / (TRAIL - 1)) ** 1.5
          col.set([0.3 * fade, 0.55 * fade, 1 * fade], k * 3)
        }
        geo.setAttribute('color', new BufferAttribute(col, 3))
        return new Line(geo, new LineBasicMaterial({ vertexColors: true, blending: AdditiveBlending, transparent: true, depthWrite: false }))
      }),
    [],
  )

  useFrame((state, dt) => {
    const t = time(state.clock.elapsedTime)
    facing.current += ((display ? 1 : 0) - facing.current) * Math.min(1, dt * 2.5)
    const f = facing.current
    shards.forEach((s, i) => {
      const g = crystals.current[i]
      if (!g) return
      const k = ease(clamp01((t - OPEN_AT - s.delay) / OPEN_FOR))
      // once open, each crystal sways a little on its own so the burst never looks rigid
      const sway = still ? 0 : Math.sin(t * (0.35 + rnd(i, 6) * 0.3) + i * 1.7) * 0.05 * k
      g.rotation.z = s.bundle + (s.final - s.bundle) * k - Math.PI / 2 + sway
      g.scale.setScalar(ease(clamp01(t / 0.8)))
    })
    if (burst.current) {
      const open = ease(clamp01((t - OPEN_AT) / (OPEN_FOR + 0.6)))
      const tilted = 0.9 - 0.55 * open + Math.sin(t * 0.25) * 0.08
      burst.current.rotation.y = tilted * (1 - f) + Math.sin(t * 0.2) * 0.04 * f
      burst.current.rotation.x = 0.2 * (1 - f)
      burst.current.rotation.z -= still ? 0 : dt * 0.04 * open
    }
    if (root.current) root.current.position.x = ((BURST.x + (0.5 - BURST.x) * f) - 0.5) * width
    trails.forEach((line, i) => {
      const pos = line.geometry.getAttribute('position') as BufferAttribute
      const span = trailSeconds(t, i)
      for (let k = 0; k < TRAIL; k++) {
        const [x, y, z] = lightPos(i, t - (k / (TRAIL - 1)) * span)
        pos.setXYZ(k, x * R, y * R, z * R + h * 0.01)
      }
      pos.needsUpdate = true
      const d = dots.current[i]
      if (d) d.position.set(pos.getX(0), pos.getY(0), pos.getZ(0))
    })
  })

  return (
    <group ref={root} position={[(BURST.x - 0.5) * width, (0.5 - BURST.y) * h, 0]}>
      <group ref={burst} rotation={[0.2, 0.9, 0]}>
        {shards.map((s, i) => (
          <group key={i} ref={(g) => void (crystals.current[i] = g)}>
            <group rotation={[s.tilt, 0, 0]} position={[0, h * 0.24, 0]}>
              <Crystal len={s.len} r={h * 0.035} lit={s.lit} />
            </group>
          </group>
        ))}
      </group>
      <mesh>
        <sphereGeometry args={[R * 0.95, 32, 24]} />
        <meshBasicMaterial color="#05061a" transparent opacity={0.22} depthWrite={false} />
      </mesh>
      {trails.map((line, i) => (
        <primitive key={i} object={line} />
      ))}
      {Array.from({ length: LIGHTS }, (_, i) => (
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
