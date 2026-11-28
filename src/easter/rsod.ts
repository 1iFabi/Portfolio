/** Chance that a visit "fails to load" and shows the red disc screen first. */
export const RSOD_CHANCE = 1 / 20
const SEEN_KEY = 'rsodSeen'

/** Pure roll: forced by `?rsod` in the URL; otherwise at most once per browser session. */
export function rollRsod(search: string, seenThisSession: boolean, random: number): boolean {
  if (new URLSearchParams(search).has('rsod')) return true
  return !seenThisSession && random < RSOD_CHANCE
}

/** Rolls with the real URL, session and dice, and remembers a hit so a reload always works. */
export function rollRsodNow(): boolean {
  let seen = false
  try {
    seen = sessionStorage.getItem(SEEN_KEY) === '1'
  } catch {
    /* storage blocked: just roll */
  }
  const hit = rollRsod(window.location.search, seen, Math.random())
  if (hit) {
    try {
      sessionStorage.setItem(SEEN_KEY, '1')
    } catch {
      /* ignore */
    }
  }
  return hit
}
