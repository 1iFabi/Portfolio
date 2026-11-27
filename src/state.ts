import { content } from './content'
import { storage } from './storage'

export type Screen =
  | { name: 'start' }
  | { name: 'boot' }
  | { name: 'menu'; focus: 0 | 1 }
  | { name: 'browser'; card: 0 | 1; focus: number }
  | { name: 'save'; card: 0 | 1; saveId: string }
  | { name: 'settings'; focus: number }

export type Dir = 'up' | 'down' | 'left' | 'right'

export type Action =
  | { type: 'start' }
  | { type: 'bootDone' }
  | { type: 'move'; dir: Dir }
  | { type: 'focus'; index: number }
  | { type: 'select' }
  | { type: 'back' }

/** Settings rows reachable with the arrows: the selectable languages. */
export const SETTINGS_ITEMS = content.languages.filter((l) => l.selectable).length

const clamp = (n: number, max: number) => Math.max(0, Math.min(n, max))
const step = (dir: Dir) => (dir === 'down' || dir === 'right' ? 1 : -1)

export function initialState(): Screen {
  return { name: 'start' }
}

export function reduce(s: Screen, a: Action): Screen {
  switch (s.name) {
    case 'start':
      if (a.type !== 'start') return s
      return storage.get('bootSeen') === '1' ? { name: 'menu', focus: 0 } : { name: 'boot' }

    case 'boot':
      if (a.type !== 'bootDone') return s
      storage.set('bootSeen', '1')
      return { name: 'menu', focus: 0 }

    case 'menu':
      if (a.type === 'focus') return { name: 'menu', focus: clamp(a.index, 1) as 0 | 1 }
      if (a.type === 'move') return { name: 'menu', focus: clamp(s.focus + step(a.dir), 1) as 0 | 1 }
      if (a.type === 'select') return s.focus === 0 ? { name: 'browser', card: 0, focus: 0 } : { name: 'settings', focus: 0 }
      return s

    case 'browser': {
      const saves = content.cards[s.card].saves
      if (a.type === 'move' && (a.dir === 'left' || a.dir === 'right')) {
        const card = clamp(s.card + step(a.dir), 1) as 0 | 1
        return card === s.card ? s : { name: 'browser', card, focus: 0 }
      }
      if (a.type === 'focus') return { ...s, focus: clamp(a.index, saves.length - 1) }
      if (a.type === 'move') return { ...s, focus: clamp(s.focus + step(a.dir), saves.length - 1) }
      if (a.type === 'select') return { name: 'save', card: s.card, saveId: saves[s.focus].id }
      if (a.type === 'back') return { name: 'menu', focus: 0 }
      return s
    }

    case 'save':
      if (a.type !== 'back') return s
      return {
        name: 'browser',
        card: s.card,
        focus: Math.max(0, content.cards[s.card].saves.findIndex((x) => x.id === s.saveId)),
      }

    case 'settings':
      if (a.type === 'focus') return { name: 'settings', focus: clamp(a.index, SETTINGS_ITEMS - 1) }
      if (a.type === 'move') return { name: 'settings', focus: clamp(s.focus + step(a.dir), SETTINGS_ITEMS - 1) }
      if (a.type === 'back') return { name: 'menu', focus: 1 }
      return s
  }
}
