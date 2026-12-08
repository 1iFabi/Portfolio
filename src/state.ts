import { content, SECRET_CARD, VISIBLE_CARDS } from './content'

/** The five options of System Configuration (one glass cube each), shown one at a time. Enter opens each one: About shows the professional summary, Skills lets the arrows pick a category, the rest a left/right choice. */
export const SETTINGS_ROWS = ['about', 'skills', 'contact', 'language', 'sound'] as const
export type SettingsRow = (typeof SETTINGS_ROWS)[number]
const CHOICE_ROWS: readonly SettingsRow[] = ['about', 'skills', 'contact', 'language', 'sound']

export type Screen =
  | { name: 'start' }
  | { name: 'rsod' } // easter egg: the red "insert a disc" screen, as if the boot failed
  | { name: 'boot' }
  | { name: 'menu'; focus: 0 | 1 }
  | { name: 'version' }
  | { name: 'cards'; focus: 0 | 1 }
  | { name: 'browser'; card: number; focus: number }
  | { name: 'save'; card: number; saveId: string; details: boolean }
  | { name: 'settings'; focus: number; choosing: boolean; display: boolean }

export type Dir = 'up' | 'down' | 'left' | 'right'

export type Action =
  | { type: 'start'; unlucky?: boolean; skipIntro?: boolean } // skipIntro: a returning visitor goes straight to the menu
  | { type: 'bootDone' }
  | { type: 'move'; dir: Dir }
  | { type: 'focus'; index: number }
  | { type: 'select' }
  | { type: 'back' }
  | { type: 'options' }
  | { type: 'display' }
  | { type: 'secret' } // the arrow code on the main menu
  | { type: 'replay' } // watch the intro again from the main menu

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
      return a.unlucky ? { name: 'rsod' } : a.skipIntro ? { name: 'menu', focus: 0 } : { name: 'boot' }

    case 'rsod':
      // any key "restarts the console", and this time it boots fine
      return a.type === 'start' ? { name: 'boot' } : s

    case 'boot':
      if (a.type !== 'bootDone') return s
      return { name: 'menu', focus: 0 }

    case 'menu': {
      const f = nextFocus(s.focus, 2, a)
      if (f !== null) return withFocus(s, f as 0 | 1)
      if (a.type === 'select') return s.focus === 0 ? { name: 'cards', focus: 0 } : { name: 'settings', focus: 0, choosing: false, display: false }
      if (a.type === 'options') return { name: 'version' }
      if (a.type === 'replay') return { name: 'boot' }
      if (a.type === 'secret') return { name: 'browser', card: SECRET_CARD, focus: 0 }
      return s
    }

    case 'version':
      return a.type === 'back' ? { name: 'menu', focus: 0 } : s

    case 'cards': {
      const f = nextFocus(s.focus, VISIBLE_CARDS.length, a)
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
      if (a.type === 'back') return s.card === SECRET_CARD ? { name: 'menu', focus: 0 } : { name: 'cards', focus: s.card as 0 | 1 }
      return s
    }

    case 'save':
      if (a.type === 'select') return { ...s, details: !s.details }
      if (a.type !== 'back') return s
      return {
        name: 'browser',
        card: s.card,
        focus: Math.max(0, content.cards[s.card].saves.findIndex((x) => x.id === s.saveId)),
      }

    case 'settings': {
      // Display: only the animation is on screen; Display, Back or Enter bring the text back
      if (s.display) return a.type === 'display' || a.type === 'back' || a.type === 'select' ? { ...s, display: false } : s
      if (a.type === 'display') return { ...s, display: true, choosing: false }
      // going to another option (its cube, or ▲ ▼) also leaves the choice
      if (s.choosing && a.type === 'focus') return { ...s, focus: clamp(a.index, SETTINGS_ROWS.length - 1), choosing: false }
      if (s.choosing) return a.type === 'select' || a.type === 'back' ? { ...s, choosing: false } : s
      const f = nextFocus(s.focus, SETTINGS_ROWS.length, a)
      if (f !== null) return withFocus(s, f)
      if (a.type === 'select' && CHOICE_ROWS.includes(SETTINGS_ROWS[s.focus])) return { ...s, choosing: true }
      if (a.type === 'back') return { name: 'menu', focus: 1 }
      return s
    }
  }
}
