import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { AdditiveBlending, CanvasTexture, type Group, type Sprite, SRGBColorSpace } from 'three'
import { glowTexture } from './textures'

/** Soft reddish cloud puff drawn once on a canvas (a few overlapping blurry blobs). */
function cloudTexture(): CanvasTexture {
  const size = 256
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')
  if (g) {
    let seed = 7
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
    for (let i = 0; i < 14; i++) {
      const x = size * (0.25 + rnd() * 0.5)
      const y = size * (0.25 + rnd() * 0.5)
      const r = size * (0.12 + rnd() * 0.2)
      const grad = g.createRadialGradient(x, y, 0, x, y, r)
      grad.addColorStop(0, 'rgba(120,62,60,0.26)')
      grad.addColorStop(1, 'rgba(70,35,35,0)')
      g.fillStyle = grad
      g.fillRect(0, 0, size, size)
    }
  }
  const tex = new CanvasTexture(c)
  tex.colorSpace = SRGBColorSpace
  return tex
}

const PUFFS = 16
const rnd = (i: number, k: number) => {
  const x = Math.sin(i * 91.7 + k * 47.3) * 43758.5453
  return x - Math.floor(x)
}

function GlassBox({ size, speed, phase }: { size: number; speed: number; phase: number }) {
  const ref = useRef<Group>(null)
  useFrame((s) => {
    if (!ref.current) return
    const t = s.clock.elapsedTime * speed + phase
    ref.current.rotation.set(t * 0.6, t, t * 0.3)
  })
  return (
    <group ref={ref}>
      <mesh>
        <boxGeometry args={[size, size, size]} />
        <meshStandardMaterial color="#b0606a" emissive="#4a1a20" transparent opacity={0.28} roughness={0.3} depthWrite={false} />
      </mesh>
    </group>
  )
}

/** Easter egg backdrop: drifting reddish clouds, a pulsing red light in the middle and glass boxes turning slowly. */
export function RsodScene() {
  const { width, height } = useThree((s) => s.viewport)
  const cloud = useMemo(cloudTexture, [])
  const glow = useMemo(() => glowTexture('rgba(255,120,140,1)', 'rgba(220,60,80,0.55)', 'rgba(120,20,30,0)'), [])
  const puffs = useRef<(Sprite | null)[]>([])
  const core = useRef<Sprite>(null)
  const boxes = useRef<Group>(null)

  useFrame((s) => {
    const t = s.clock.elapsedTime
    puffs.current.forEach((p, i) => {
      if (!p) return
      const a = t * (0.05 + rnd(i, 1) * 0.06) + rnd(i, 2) * 6.28
      const r = width * (0.05 + rnd(i, 3) * 0.22)
      p.position.set(Math.cos(a) * r, Math.sin(a) * r * 0.6, -1 - rnd(i, 4) * 3)
      p.material.rotation = a * 0.5
    })
    if (core.current) core.current.scale.setScalar(height * (0.26 + Math.sin(t * 1.3) * 0.03))
    if (boxes.current) boxes.current.rotation.z = t * 0.08
  })

  return (
    <>
      <ambientLight intensity={0.5} color="#ffb0b8" />
      <pointLight position={[0, 0, 3]} color="#ff5068" intensity={20} distance={18} />
      {Array.from({ length: PUFFS }, (_, i) => (
        <sprite key={i} ref={(p) => void (puffs.current[i] = p)} scale={[height * (0.7 + rnd(i, 5) * 0.6), height * (0.6 + rnd(i, 6) * 0.5), 1]}>
          <spriteMaterial map={cloud} transparent depthWrite={false} opacity={0.75} />
        </sprite>
      ))}
      <sprite ref={core} position={[0, -height * 0.02, 0.5]}>
        <spriteMaterial map={glow} blending={AdditiveBlending} transparent depthWrite={false} />
      </sprite>
      <group ref={boxes}>
        <group position={[-width * 0.14, height * 0.14, 0]}>
          <GlassBox size={height * 0.28} speed={0.25} phase={0} />
        </group>
        <group position={[width * 0.16, -height * 0.06, -1]}>
          <GlassBox size={height * 0.18} speed={0.32} phase={2} />
        </group>
      </group>
    </>
  )
}
