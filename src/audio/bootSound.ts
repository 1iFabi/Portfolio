import { storage } from '../storage'

export function isMuted(): boolean {
  return storage.get('muted') === '1'
}

export function setMuted(m: boolean): void {
  storage.set('muted', m ? '1' : '0')
  if (m) {
    stopMenuLoop(0.3)
    stopRsodSound()
  }
}

const FILES = { boot: '/audio/boot.mp3', back: '/audio/back.mp3', menu: '/audio/menu-loop.mp3', rsod: '/audio/rsod.mp3' } as const
type Sound = keyof typeof FILES

let ctx: AudioContext | null = null
const buffers = new Map<Sound, Promise<AudioBuffer | null>>()
let loop: { src: AudioBufferSourceNode; gain: GainNode } | null = null
let loopWanted = false
let rsod: { src: AudioBufferSourceNode; gain: GainNode } | null = null
let rsodWanted = false

function audio(): AudioContext | null {
  if (ctx) return ctx
  const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctx) return null
  try {
    ctx = new Ctx()
  } catch {
    return null // the browser refused audio: stay silent
  }
  return ctx
}

/** Fetch + decode once; null if the file or the browser fails (audio is decoration, never breaks the site). */
function load(name: Sound): Promise<AudioBuffer | null> {
  const c = audio()
  if (!c) return Promise.resolve(null)
  let p = buffers.get(name)
  if (!p) {
    p = fetch(FILES[name])
      .then((r) => r.arrayBuffer())
      .then((b) => c.decodeAudioData(b))
      .catch(() => null)
    buffers.set(name, p)
  }
  return p
}

/**
 * Playback gain per sound, set by how loud each file is (mean: menu -41, back -39.2, boot -30.5, rsod -19.5 dB)
 * so all of them sound like the menu loop at 25 %; the boot a little quieter.
 */
export const VOLUME = { boot: 0.06, back: 0.2, menu: 0.25, rsod: 0.02 } as const

async function play(name: Sound, volume = 1): Promise<void> {
  if (isMuted()) return
  const c = audio()
  const buf = await load(name)
  if (!c || !buf) return
  const src = c.createBufferSource()
  src.buffer = buf
  const g = c.createGain()
  g.gain.value = volume
  src.connect(g).connect(c.destination)
  src.start()
}

/** Called from the START click (a user gesture, so the browser lets audio play). Also warms up the other sounds. */
export function playBootSound(): void {
  if (isMuted()) return
  const c = audio()
  if (!c) return
  void c.resume()
  void play('boot', VOLUME.boot)
  void load('back')
  void load('menu')
}

export function playBackSound(): void {
  void play('back', VOLUME.back)
}

/** Fades the menu ambience in after `delay` seconds; it loops seamlessly (the file's ends are crossfaded). */
export async function startMenuLoop(delay = 0): Promise<void> {
  loopWanted = true
  if (loop || isMuted()) return
  const c = audio()
  const buf = await load('menu')
  if (!c || !buf || loop || !loopWanted || isMuted()) return
  const src = c.createBufferSource()
  src.buffer = buf
  src.loop = true
  const gain = c.createGain()
  const t = c.currentTime + delay
  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.exponentialRampToValueAtTime(VOLUME.menu, t + 2.5)
  src.connect(gain).connect(c.destination)
  src.start(t)
  loop = { src, gain }
}

export function stopMenuLoop(fade = 0.8): void {
  loopWanted = false
  if (!loop || !ctx) return
  const { src, gain } = loop
  const t = ctx.currentTime
  gain.gain.cancelScheduledValues(t)
  gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), t)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + fade)
  src.stop(t + fade + 0.05)
  loop = null
}

/** Easter egg: the red screen's drone, looping until the visitor "restarts". Called from the START click (a user gesture). */
export async function playRsodSound(): Promise<void> {
  if (isMuted()) return
  rsodWanted = true
  const c = audio()
  if (!c) return
  void c.resume()
  const buf = await load('rsod')
  if (!buf || rsod || !rsodWanted) return
  const src = c.createBufferSource()
  src.buffer = buf
  src.loop = true
  const gain = c.createGain()
  gain.gain.value = VOLUME.rsod
  src.connect(gain).connect(c.destination)
  src.start()
  rsod = { src, gain }
}

export function stopRsodSound(fade = 0.4): void {
  rsodWanted = false
  if (!rsod || !ctx) return
  const { src, gain } = rsod
  const t = ctx.currentTime
  gain.gain.cancelScheduledValues(t)
  gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), t)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + fade)
  src.stop(t + fade + 0.05)
  rsod = null
}
