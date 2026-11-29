import { Billboard } from '@react-three/drei'
import { useFrame, useLoader } from '@react-three/fiber'
import { Suspense, useMemo, useRef } from 'react'
import { CanvasTexture, DoubleSide, ExtrudeGeometry, ImageLoader, SRGBColorSpace, type Group } from 'three'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js'
import type { Save } from '../content'
import { PART, tintSkin, uv } from './teeSkin'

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

/** Kine Carrasco's own logo (the runner), extruded from its SVG. */
function Runner() {
  const svg = useLoader(SVGLoader, '/icons/kine-runner.svg')
  const parts = useMemo(
    () =>
      svg.paths.map((p) => ({
        color: p.color.getStyle(),
        geometry: new ExtrudeGeometry(SVGLoader.createShapes(p), { depth: 60, bevelEnabled: false }),
      })),
    [svg],
  )
  // the SVG is 1040×1320 with y pointing down: centre it, flip it and shrink it to about one unit tall
  return (
    <group scale={[0.0011, -0.0011, 0.0011]} position={[0, 0.05, 0]}>
      <group position={[-520, -660, -30]}>
        {parts.map((p, i) => (
          <mesh key={i} geometry={p.geometry}>
            <meshStandardMaterial color={p.color} emissive={p.color} emissiveIntensity={0.35} roughness={0.4} side={DoubleSide} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

function KineIcon() {
  return (
    <Suspense fallback={null}>
      <Runner />
    </Suspense>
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

/** My DDNet Tee: the "gatito branco" skin (by Tomate) in my in-game colour, drawn part by part like the game does. */
function Tee() {
  return (
    <Suspense fallback={null}>
      <Billboard>
        <TeeParts />
      </Billboard>
    </Suspense>
  )
}

const TEE_COLOR: [number, number, number] = [0x77, 0x6b, 0xe4] // in-game value 11448144 (H 246°, S 69%, L 66%)
const S = 1.05 // the game's BaseSize, in scene units

function TeeParts() {
  const image = useLoader(ImageLoader, '/skin/gatito-branco.png')
  const part = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = image.width
    c.height = image.height
    const ctx = c.getContext('2d')!
    ctx.drawImage(image, 0, 0)
    const data = ctx.getImageData(0, 0, c.width, c.height)
    tintSkin(data.data, c.width, c.height, TEE_COLOR, [255, 255, 255]) // white feet
    ctx.putImageData(data, 0, 0)
    const base = new CanvasTexture(c)
    base.colorSpace = SRGBColorSpace
    const tex = (region: readonly number[]) => {
      const t = base.clone()
      const [ox, oy, rx, ry] = uv(region)
      t.offset.set(ox, oy)
      t.repeat.set(rx, ry)
      t.needsUpdate = true
      return t
    }
    return { body: tex(PART.body), bodyOutline: tex(PART.bodyOutline), foot: tex(PART.foot), footOutline: tex(PART.footOutline), eye: tex(PART.eye) }
  }, [image])
  // positions from the game's renderer (64 px BaseSize; y up here): body 4 px up, feet ±7 px and 10 px down, eyes 0.05 up
  const quad = (key: string, region: keyof typeof part, x: number, y: number, w: number, h: number, order: number, flip = false) => (
    <mesh key={key} position={[x * S, y * S, order * 0.001]} scale={[w * S * (flip ? -1 : 1), h * S, 1]} renderOrder={order}>
      <planeGeometry />
      <meshBasicMaterial map={part[region]} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  )
  const body = 4 / 64
  const eyeSep = 0.075
  return (
    <group>
      {quad('bo', 'bodyOutline', 0, body, 1, 1, 1)}
      {quad('bfo', 'footOutline', -7 / 64, -10 / 64, 1, 0.5, 2)}
      {quad('ffo', 'footOutline', 7 / 64, -10 / 64, 1, 0.5, 3)}
      {quad('bf', 'foot', -7 / 64, -10 / 64, 1, 0.5, 4)}
      {quad('b', 'body', 0, body, 1, 1, 5)}
      {quad('el', 'eye', -eyeSep, body + 0.05, 0.4, 0.4, 6)}
      {quad('er', 'eye', eyeSep, body + 0.05, 0.4, 0.4, 7, true)}
      {quad('ff', 'foot', 7 / 64, -10 / 64, 1, 0.5, 8)}
    </group>
  )
}

const SHAPES: Record<Save['icon'], () => React.JSX.Element> = { helix: Helix, runner: KineIcon, server: Server, chalk: Chalk, cup: Cup, tee: Tee, tangerine: Tangerine }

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
