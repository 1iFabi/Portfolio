import { content } from './content'
import { storage } from './storage'

/** Rows of System Configuration, in order. Language/sound are toggled by the screen itself. */
export const SETTINGS_PAGES = ['language', 'sound', 'hardware', 'contact', 'about'] as const
export type SettingsPage = 'main' | (typeof SETTINGS_PAGES)[number]

/** Rows that can be focused on each settings page. */
const PAGE_ROWS: Record<SettingsPage, number> = {
  main: SETTINGS_PAGES.length,
  language: 1,
  sound: 1,
  hardware: 1,
  contact: 4,
  about: 1,
}

export type Screen =
  | { name: 'start' }
  | { name: 'boot' }
  | { name: 'menu'; focus: 0 | 1 }
  | { name: 'version' }
  | { name: 'cards'; focus: 0 | 1 }
  | { name: 'browser'; card: 0 | 1; focus: number }
  | { name: 'save'; card: 0 | 1; saveId: string; details: boolean }
  | { name: 'settings'; page: SettingsPage; focus: number }

export type Dir = 'up' | 'down' | 'left' | 'right'

export type Action =
  | { type: 'start' }
  | { type: 'bootDone' }
  | { type: 'move'; dir: Dir }
  | { type: 'focus'; index: number }
  | { type: 'select' }
  | { type: 'back' }
  | { type: 'options' }

const clamp = (n: number, max: number) => Math.max(0, Math.min(n, max))
const step = (dir: Dir) => (dir === 'down' || dir === 'right' ? 1 : -1)

/** New focus after a move or a direct focus, or null if the action is neither. */
function nextFocus(current: number, rows: number, a: Action): number | null {
  if (a.type === 'move') return clamp(current + step(a.dir), rows - 1)
  if (a.type === 'focus') return clamp(a.index, rows - 1)
  return null
}

/** Same screen object when the focus did not change, so pointer moves do not re-render. */
const withFocus = <S extends { focus: number }>(s: S, f: number): S => (f === s.focus ? s : { ...s, focus: f })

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

    case 'menu': {
      const f = nextFocus(s.focus, 2, a)
      if (f !== null) return withFocus(s, f as 0 | 1)
      if (a.type === 'select') return s.focus === 0 ? { name: 'cards', focus: 0 } : { name: 'settings', page: 'main', focus: 0 }
      if (a.type === 'options') return { name: 'version' }
      return s
    }

    case 'version':
      return a.type === 'back' ? { name: 'menu', focus: 0 } : s

    case 'cards': {
      const f = nextFocus(s.focus, content.cards.length, a)
      if (f !== null) return withFocus(s, f as 0 | 1)
      if (a.type === 'select') return { name: 'browser', card: s.focus, focus: 0 }
      if (a.type === 'back') return { name: 'menu', focus: 0 }
      return s
    }

    case 'browser': {
      const saves = content.cards[s.card].saves
      const f = nextFocus(s.focus, saves.length, a)
      if (f !== null) return withFocus(s, f)
      if (a.type === 'select') return { name: 'save', card: s.card, saveId: saves[s.focus].id, details: false }
      if (a.type === 'back') return { name: 'cards', focus: s.card }
      return s
    }

    case 'save':
      if (a.type === 'select') return { ...s, details: !s.details }
      if (a.type !== 'back') return s
      if (s.details) return { ...s, details: false }
      return {
        name: 'browser',
        card: s.card,
        focus: Math.max(0, content.cards[s.card].saves.findIndex((x) => x.id === s.saveId)),
      }

    case 'settings': {
      const f = nextFocus(s.focus, PAGE_ROWS[s.page], a)
      if (f !== null) return withFocus(s, f)
      if (s.page === 'main') {
        const row = SETTINGS_PAGES[s.focus]
        if (a.type === 'select' && row !== 'language' && row !== 'sound') return { name: 'settings', page: row, focus: 0 }
        if (a.type === 'back') return { name: 'menu', focus: 1 }
        return s
      }
      if (a.type === 'back') return { name: 'settings', page: 'main', focus: SETTINGS_PAGES.indexOf(s.page) }
      return s
    }
  }
}
