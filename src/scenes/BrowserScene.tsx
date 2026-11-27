import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { AdditiveBlending, type Group } from 'three'
import { content } from '../content'
import { slotX, SLOTS, type SlotKind } from '../layout'
import { SaveIcon } from './SaveIcon'
import { glowTexture } from './textures'

/** Converts a screen fraction to world coordinates on the z=0 plane. */
function useSlotPosition(kind: SlotKind, i: number, n: number): [number, number, number] {
  const viewport = useThree((s) => s.viewport)
  return [(slotX(kind, i, n) - 0.5) * viewport.width, (0.5 - SLOTS[kind].top) * viewport.height, 0]
}

function Glow({ scale = 2.4 }: { scale?: number }) {
  const tex = useMemo(() => glowTexture('rgba(255,255,255,1)', 'rgba(255,255,255,0.7)', 'rgba(255,255,255,0.15)'), [])
  return (
    <sprite position={[0, 0, -0.4]} scale={[scale, scale, 1]}>
      <spriteMaterial map={tex} blending={AdditiveBlending} transparent depthWrite={false} />
    </sprite>
  )
}

/** Pops in after `delay` seconds from mount (scale 0 → 1). */
function PopIn({ delay, children }: { delay: number; children: React.ReactNode }) {
  const ref = useRef<Group>(null)
  const born = useRef<number | null>(null)
  useFrame((state) => {
    if (!ref.current) return
    born.current ??= state.clock.elapsedTime
    const t = Math.min(1, Math.max(0, (state.clock.elapsedTime - born.current - delay) / 0.35))
    ref.current.scale.setScalar(1 - (1 - t) ** 3)
  })
  return (
    <group ref={ref} scale={0}>
      {children}
    </group>
  )
}

function MemoryCard({ focused }: { focused: boolean }) {
  const ref = useRef<Group>(null)
  useFrame((state) => {
    if (ref.current) ref.current.rotation.y = focused ? Math.sin(state.clock.elapsedTime * 1.2) * 0.25 : 0
  })
  return (
    <group ref={ref}>
      {focused && <Glow scale={3.2} />}
      <mesh>
        <boxGeometry args={[1.2, 1.4, 0.22]} />
        <meshStandardMaterial color="#26272b" roughness={0.45} metalness={0.35} />
      </mesh>
      <mesh position={[0, -0.28, 0.115]}>
        <boxGeometry args={[0.96, 0.5, 0.01]} />
        <meshStandardMaterial color="#3a3c42" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.62, 0.05]}>
        <boxGeometry args={[0.7, 0.06, 0.2]} />
        <meshStandardMaterial color="#1b1c1f" />
      </mesh>
      {focused && (
        <mesh position={[0, -0.28, 0.13]}>
          <planeGeometry args={[0.6, 0.3]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.85} />
        </mesh>
      )}
    </group>
  )
}

function CardSlot({ i, n, focused }: { i: number; n: number; focused: boolean }) {
  const pos = useSlotPosition('cards', i, n)
  return (
    <group position={pos} scale={1.7}>
      <MemoryCard focused={focused} />
    </group>
  )
}

export function CardsScene({ focus }: { focus: number }) {
  const n = content.cards.length
  return (
    <>
      {content.cards.map((c, i) => (
        <CardSlot key={c.id} i={i} n={n} focused={i === focus} />
      ))}
    </>
  )
}

function SaveSlot({ i, n, kind, focused, still }: { i: number; n: number; kind: Parameters<typeof SaveIcon>[0]['kind']; focused: boolean; still: boolean }) {
  const pos = useSlotPosition('saves', i, n)
  return (
    <group position={pos} scale={1.35}>
      <PopIn delay={0.5 + i * 0.3}>
        {focused && <Glow />}
        <SaveIcon kind={kind} focused={focused} still={still} />
      </PopIn>
    </group>
  )
}

/** Save icons of a memory card popping in one by one; or, for an opened save, its icon large on the left. */
export function BrowserScene({ card, focus, openId, still }: { card: 0 | 1; focus: number; openId?: string; still: boolean }) {
  const viewport = useThree((s) => s.viewport)
  const saves = content.cards[card].saves
  if (openId) {
    const s = saves.find((x) => x.id === openId)
    return s ? (
      <group position={[-viewport.width * 0.23, 0, 0]} scale={2.1}>
        <SaveIcon kind={s.icon} focused={false} still={still} />
      </group>
    ) : null
  }
  return (
    <>
      {saves.map((s, i) => (
        <SaveSlot key={s.id} i={i} n={saves.length} kind={s.icon} focused={i === focus} still={still} />
      ))}
    </>
  )
}
