/**
 * Where the 3D icons sit, as fractions of the screen. The DOM hit areas and the
 * 3D scene both read these, so clicks land on what you see.
 */
export const SLOTS = {
  cards: { spacing: 0.2, top: 0.5 },
  saves: { spacing: 0.15, top: 0.34 },
} as const

export type SlotKind = keyof typeof SLOTS

/** Horizontal centre (0..1 of width) of item i of n. */
export const slotX = (kind: SlotKind, i: number, n: number) => 0.5 + (i - (n - 1) / 2) * SLOTS[kind].spacing
