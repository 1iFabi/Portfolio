import { content } from '../content'
import { SaveIcon } from './SaveIcon'

/** Save icons of the active memory card floating in a row; in detail view only the opened one, off to the side. */
export function BrowserScene({ card, focus, openId, still }: { card: 0 | 1; focus: number; openId?: string; still: boolean }) {
  const saves = content.cards[card].saves
  if (openId) {
    const s = saves.find((x) => x.id === openId)
    return s ? (
      <group position={[-3.2, 0.8, 4]}>
        <SaveIcon kind={s.icon} focused still={still} />
      </group>
    ) : null
  }
  const gap = 2.4
  return (
    <group position={[0, 1.4, 2]}>
      {saves.map((s, i) => (
        <group key={s.id} position={[(i - (saves.length - 1) / 2) * gap, 0, 0]}>
          <SaveIcon kind={s.icon} focused={i === focus} still={still} />
        </group>
      ))}
    </group>
  )
}
