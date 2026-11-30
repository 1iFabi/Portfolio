/**
 * Where the 3D icons sit, as fractions of the screen. The DOM hit areas and the
 * 3D scene both read these, so clicks land on what you see.
 */
export const SLOTS = {
  cards: { spacing: 0.2, narrow: 0.45, top: 0.5 },
  saves: { spacing: 0.15, narrow: 0.3, top: 0.34 },
} as const

export type SlotKind = keyof typeof SLOTS

/** A screen taller than wide (a phone held upright). */
export const isNarrow = (aspect: number) => aspect < 1

/** Horizontal centre (0..1 of width) of item i of n; spread wider on narrow screens. */
export const slotX = (kind: SlotKind, i: number, n: number, narrow = false) =>
  0.5 + (i - (n - 1) / 2) * (narrow ? SLOTS[kind].narrow : SLOTS[kind].spacing)

/** Size factor for the 3D icons: full size on wide screens, smaller as the screen narrows (never below 0.55). */
export const iconFit = (aspect: number) => Math.min(1, Math.max(0.55, aspect / 1.4))
