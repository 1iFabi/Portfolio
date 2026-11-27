import { useFrame, useThree } from '@react-three/fiber'
import gsap from 'gsap'
import { useLayoutEffect, useMemo, useRef } from 'react'
import {
  AdditiveBlending,
  CanvasTexture,
  Color,
  type InstancedMesh,
  type MeshStandardMaterial,
  Object3D,
  type PointLight,
  type Sprite,
  SRGBColorSpace,
} from 'three'

export const CAMERA_HOME: [number, number, number] = [0, 1.2, 12]

const COLS = 15
const ROWS = 9
const SIZE = 0.9 // pillar cross-section
const GAP = 1.02

type Pillar = { x: number; y: number; depth: number; z: number; shade: number }

/** Deterministic wall of square pillars with random depth, a few gaps, slightly varied shade. */
function buildWall(): Pillar[] {
  let seed = 11
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  const out: Pillar[] = []
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (rnd() < 0.08) continue
      const depth = 2 + rnd() * 4
      const front = rnd() * 2.5 - 1 // how far the front face sticks out
      out.push({
        x: (c - (COLS - 1) / 2) * GAP,
        y: (r - (ROWS - 1) / 2) * GAP,
        depth,
        z: front - depth / 2,
        shade: 0.55 + rnd() * 0.45,
      })
    }
  }
  return out
}

/** Grainy light-grey texture, made once on a canvas (no image files). */
function grainTexture(): CanvasTexture {
  const size = 64
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  const img = ctx.createImageData(size, size)
  for (let i = 0; i < size * size; i++) {
    const v = 175 + Math.random() * 60
    img.data.set([v, v, v + 8, 255], i * 4)
  }
  ctx.putImageData(img, 0, 0)
  const tex = new CanvasTexture(canvas)
  tex.colorSpace = SRGBColorSpace
  return tex
}

/** Soft radial glow for the blue light at the centre. */
function glowTexture(): CanvasTexture {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.15, 'rgba(150,170,255,0.8)')
  g.addColorStop(0.5, 'rgba(60,80,220,0.25)')
  g.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  return new CanvasTexture(canvas)
}

/**
 * Boot sequence inspired by early-2000s console intros: out of the dark, a wall of
 * grainy grey pillars slides into place at different depths while a blue light
 * swells from its centre and the camera drifts and tilts; then everything fades.
 * `seconds` is the total length.
 */
export function BootScene({ seconds }: { seconds: number }) {
  const wall = useMemo(buildWall, [])
  const grain = useMemo(grainTexture, [])
  const glow = useMemo(glowTexture, [])
  const mesh = useRef<InstancedMesh>(null)
  const mat = useRef<MeshStandardMaterial>(null)
  const light = useRef<PointLight>(null)
  const sprite = useRef<Sprite>(null)
  const progress = useRef({ slide: 0 })
  const camera = useThree((s) => s.camera)
  const dummy = useMemo(() => new Object3D(), [])

  // Per-pillar shade, set once.
  useLayoutEffect(() => {
    const m = mesh.current
    if (!m) return
    const c = new Color()
    wall.forEach((p, i) => m.setColorAt(i, c.setScalar(p.shade)))
    if (m.instanceColor) m.instanceColor.needsUpdate = true
  }, [wall])

  // Pillars slide from far back to their place as `slide` goes 0 → 1, deeper ones later.
  useFrame(() => {
    const m = mesh.current
    if (!m) return
    const s = progress.current.slide
    wall.forEach((p, i) => {
      const lag = ((i * 7) % 11) / 11
      const t = Math.min(1, Math.max(0, (s - lag * 0.45) / 0.55))
      const ease = 1 - (1 - t) ** 3
      dummy.position.set(p.x, p.y, p.z - (1 - ease) * 14)
      dummy.scale.set(1, 1, p.depth)
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
    })
    m.instanceMatrix.needsUpdate = true
  })

  useLayoutEffect(() => {
    const tl = gsap.timeline()
    camera.position.set(-3.5, -2, 21)
    camera.rotation.set(0, 0, 0)
    tl.to(camera.position, { x: 1.2, y: 0.8, z: 13.5, duration: 6.4, ease: 'sine.inOut', onUpdate: () => camera.lookAt(0, 0, 0) }, 0)
    tl.to(progress.current, { slide: 1, duration: 3.6, ease: 'power1.out' }, 0.4)
    if (mat.current) tl.fromTo(mat.current, { opacity: 0 }, { opacity: 1, duration: 1.6 }, 0.2)
    if (light.current) {
      tl.fromTo(light.current, { intensity: 0 }, { intensity: 28, duration: 2.5, ease: 'sine.in' }, 1.5)
      tl.to(light.current, { intensity: 0, duration: 1.2 }, 5.4)
    }
    if (sprite.current) {
      tl.fromTo(sprite.current.scale, { x: 0.1, y: 0.1 }, { x: 5.5, y: 5.5, duration: 2.8, ease: 'sine.out' }, 1.8)
      tl.to(sprite.current.material, { opacity: 0, duration: 1.2 }, 5.3)
    }
    if (mat.current) tl.to(mat.current, { opacity: 0, duration: 1.1 }, 5.7)
    tl.duration(seconds)
    return () => {
      tl.kill()
      camera.position.set(...CAMERA_HOME)
      camera.rotation.set(0, 0, 0)
      camera.lookAt(0, 0, 0)
    }
  }, [camera, seconds])

  return (
    <group rotation={[0.08, -0.18, 0.06]}>
      <ambientLight intensity={0.25} />
      <directionalLight position={[-6, 8, 10]} intensity={2.2} color="#eef1ff" />
      <pointLight ref={light} position={[0.5, 0.3, 2]} color="#4f6bff" intensity={0} distance={14} decay={1.4} />
      <instancedMesh ref={mesh} args={[undefined, undefined, wall.length]}>
        <boxGeometry args={[SIZE, SIZE, 1]} />
        <meshStandardMaterial ref={mat} map={grain} roughness={0.8} metalness={0} transparent opacity={0} />
      </instancedMesh>
      <sprite ref={sprite} position={[0.5, 0.3, 2.5]} scale={[0.1, 0.1, 1]}>
        <spriteMaterial map={glow} blending={AdditiveBlending} transparent opacity={0.75} depthWrite={false} />
      </sprite>
    </group>
  )
}
