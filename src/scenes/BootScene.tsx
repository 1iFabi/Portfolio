import { useThree } from '@react-three/fiber'
import gsap from 'gsap'
import { useLayoutEffect, useMemo, useRef } from 'react'
import type { Group, Mesh, MeshStandardMaterial, PointLight } from 'three'

export const CAMERA_HOME: [number, number, number] = [0, 1.2, 12]

type Tower = { x: number; z: number; h: number; w: number }

/** Deterministic layout so the intro looks the same on every visit. */
function towers(): Tower[] {
  const out: Tower[] = []
  let seed = 7
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  for (let i = 0; i < 26; i++) {
    const angle = rnd() * Math.PI * 2
    const r = 3 + rnd() * 14
    out.push({ x: Math.cos(angle) * r, z: Math.sin(angle) * r - 6, h: 1.5 + rnd() * 7, w: 0.35 + rnd() * 0.5 })
  }
  return out
}

/**
 * Original boot sequence: darkness → translucent blue towers rise out of the fog
 * at different heights while the camera drifts forward → a soft flash → fade
 * into the menu environment. `seconds` is the total length.
 */
export function BootScene({ seconds }: { seconds: number }) {
  const layout = useMemo(towers, [])
  const group = useRef<Group>(null)
  const meshes = useRef<Mesh[]>([])
  const flash = useRef<PointLight>(null)
  const camera = useThree((s) => s.camera)

  useLayoutEffect(() => {
    const mats = meshes.current.map((m) => m.material as MeshStandardMaterial)
    const tl = gsap.timeline()
    camera.position.set(CAMERA_HOME[0], CAMERA_HOME[1] + 1.5, CAMERA_HOME[2] + 6)
    tl.to(camera.position, { z: CAMERA_HOME[2] - 2, y: CAMERA_HOME[1], duration: 6.2, ease: 'power1.inOut' }, 0)
    meshes.current.forEach((m, i) => {
      tl.fromTo(m.position, { y: -layout[i].h - 4 }, { y: -2 + layout[i].h / 2 - 1, duration: 2.6, ease: 'power2.out' }, 0.8 + i * 0.07)
    })
    tl.fromTo(mats, { opacity: 0 }, { opacity: 0.55, duration: 2, stagger: 0.05 }, 0.8)
    tl.fromTo(mats, { emissiveIntensity: 0.2 }, { emissiveIntensity: 1.4, duration: 1.2, ease: 'sine.in' }, 4)
    if (flash.current) tl.to(flash.current, { intensity: 260, duration: 0.35, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 5.2)
    tl.to(mats, { opacity: 0, duration: 1.2 }, 5.6)
    tl.duration(seconds)
    return () => {
      tl.kill()
      camera.position.set(...CAMERA_HOME)
    }
  }, [camera, layout, seconds])

  return (
    <group ref={group}>
      <pointLight ref={flash} position={[0, 2, 2]} color="#cfe0ff" intensity={0} />
      {layout.map((t, i) => (
        <mesh
          key={i}
          ref={(m) => {
            if (m) meshes.current[i] = m
          }}
          position={[t.x, -20, t.z]}
        >
          <boxGeometry args={[t.w, t.h, t.w]} />
          <meshStandardMaterial
            color="#1b3f8f"
            emissive="#2f6bff"
            emissiveIntensity={0.2}
            transparent
            opacity={0}
            roughness={0.3}
            metalness={0.1}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  )
}
