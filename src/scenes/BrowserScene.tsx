import { RoundedBox } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { AdditiveBlending, type Group } from 'three'
import { content, VISIBLE_CARDS } from '../content'
import { iconFit, isNarrow, slotX, SLOTS, type SlotKind } from '../layout'
import { SaveIcon } from './SaveIcon'
import { glowTexture } from './textures'

/** Converts a screen fraction to world coordinates on the z=0 plane. */
function useSlotPosition(kind: SlotKind, i: number, n: number): [number, number, number] {
  const viewport = useThree((s) => s.viewport)
  return [(slotX(kind, i, n, isNarrow(viewport.aspect)) - 0.5) * viewport.width, (0.5 - SLOTS[kind].top) * viewport.height, 0]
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

/** Memory card: a near-square dark grey shell, lighter top strip with a notch, a groove and a bottom band; when selected a white light shines from the middle of its face. */
function MemoryCard({ focused }: { focused: boolean }) {
  const ref = useRef<Group>(null)
  const light = useMemo(() => glowTexture('rgba(255,255,255,1)', 'rgba(255,255,255,0.75)', 'rgba(220,225,255,0.12)'), [])
  useFrame((state) => {
    if (ref.current) ref.current.rotation.y = focused ? Math.sin(state.clock.elapsedTime * 1.2) * 0.25 : 0
  })
  const face = 0.111 // just in front of the shell's front face
  return (
    <group ref={ref}>
      {focused && <Glow scale={2.6} />}
      <RoundedBox args={[1.3, 1.2, 0.22]} radius={0.05} smoothness={3}>
        <meshStandardMaterial color="#50535a" roughness={0.35} metalness={0.4} />
      </RoundedBox>
      {/* lighter top strip with the notch in its middle */}
      <mesh position={[0, 0.42, face]}>
        <planeGeometry args={[1.2, 0.26]} />
        <meshStandardMaterial color="#6c7078" roughness={0.4} metalness={0.3} />
      </mesh>
      <mesh position={[0, 0.555, face + 0.001]}>
        <planeGeometry args={[0.22, 0.05]} />
        <meshBasicMaterial color="#1a1b1e" />
      </mesh>
      {/* groove across the face */}
      <mesh position={[0, 0.05, face]}>
        <planeGeometry args={[1.2, 0.025]} />
        <meshBasicMaterial color="#1e1f22" />
      </mesh>
      {/* darker bottom band */}
      <mesh position={[0, -0.42, face]}>
        <planeGeometry args={[1.2, 0.22]} />
        <meshStandardMaterial color="#3a3c41" roughness={0.5} metalness={0.3} />
      </mesh>
      <mesh position={[0, -0.3, face + 0.001]}>
        <planeGeometry args={[1.2, 0.015]} />
        <meshBasicMaterial color="#6a6d74" />
      </mesh>
      {focused && (
        <sprite position={[0, 0.02, 0.2]} scale={[1.45, 1.15, 1]}>
          <spriteMaterial map={light} blending={AdditiveBlending} transparent depthWrite={false} />
        </sprite>
      )}
    </group>
  )
}

function CardSlot({ i, n, focused }: { i: number; n: number; focused: boolean }) {
  const pos = useSlotPosition('cards', i, n)
  const fit = iconFit(useThree((s) => s.viewport.aspect))
  return (
    <group position={pos} scale={1.7 * fit}>
      <MemoryCard focused={focused} />
    </group>
  )
}

export function CardsScene({ focus }: { focus: number }) {
  const n = VISIBLE_CARDS.length
  return (
    <>
      {VISIBLE_CARDS.map((c, i) => (
        <CardSlot key={c.id} i={i} n={n} focused={i === focus} />
      ))}
    </>
  )
}

function SaveSlot({ i, n, kind, focused, still }: { i: number; n: number; kind: Parameters<typeof SaveIcon>[0]['kind']; focused: boolean; still: boolean }) {
  const pos = useSlotPosition('saves', i, n)
  const fit = iconFit(useThree((s) => s.viewport.aspect))
  return (
    <group position={pos} scale={1.35 * fit}>
      <PopIn delay={0.5 + i * 0.3}>
        {focused && <Glow />}
        <SaveIcon kind={kind} focused={focused} still={still} />
      </PopIn>
    </group>
  )
}

/** Save icons of a memory card popping in one by one; or, for an opened save, its icon large on the left. */
export function BrowserScene({ card, focus, openId, still }: { card: number; focus: number; openId?: string; still: boolean }) {
  const viewport = useThree((s) => s.viewport)
  const saves = content.cards[card].saves
  if (openId) {
    const s = saves.find((x) => x.id === openId)
    return s ? (
      // on a phone the icon sits above the text instead of to its left
      <group
        position={isNarrow(viewport.aspect) ? [0, viewport.height * 0.27, 0] : [-viewport.width * 0.23, 0, 0]}
        scale={2.1 * iconFit(viewport.aspect)}
      >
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
