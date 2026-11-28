/** The secret code, arrows only (the menu already moves with arrows): ↑ ↑ ↓ ↓ ← → ← →. */
export const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight']

/** True when the last keys pressed end with the code. */
export const konamiHit = (keys: string[]) => keys.length >= KONAMI.length && KONAMI.every((k, i) => keys[keys.length - KONAMI.length + i] === k)
