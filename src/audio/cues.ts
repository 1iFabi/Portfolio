import type { Screen } from '../state'

type Name = Screen['name']
export type Cue = { back: boolean; loop: 'on' | 'off'; delay: number }

/** Screens where the menu ambience plays (Version Information sits on top of the menu). */
const LOOP_SCREENS: Name[] = ['menu', 'version']

/** Which sounds a screen change triggers. `delay` (s) lets the boot tail or the back sound ring out before the loop fades in. */
export function soundCue(prev: Name | null, next: Name): Cue {
  if (!LOOP_SCREENS.includes(next)) return { back: false, loop: 'off', delay: 0 }
  if (prev === 'cards') return { back: true, loop: 'on', delay: 3 }
  if (prev === 'boot' || prev === 'start') return { back: false, loop: 'on', delay: 1.5 }
  return { back: false, loop: 'on', delay: 0 }
}
