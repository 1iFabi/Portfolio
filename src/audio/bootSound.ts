import { storage } from '../storage'

export function isMuted(): boolean {
  return storage.get('muted') === '1'
}

export function setMuted(m: boolean): void {
  storage.set('muted', m ? '1' : '0')
}

const DURATION = 7

/**
 * Original ~7 s boot swell, synthesized live (no audio files):
 * a dark detuned pad whose filter slowly opens, a soft metallic shimmer
 * entering on top, a long echo tail, then silence.
 */
export function playBootSound(): void {
  if (isMuted()) return
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctx) return
    const ctx = new Ctx()
    void ctx.resume()
    const t0 = ctx.currentTime + 0.05

    const master = ctx.createGain()
    master.gain.setValueAtTime(0, t0)
    master.gain.linearRampToValueAtTime(0.5, t0 + 2.5)
    master.gain.setValueAtTime(0.5, t0 + 4.5)
    master.gain.linearRampToValueAtTime(0, t0 + DURATION)

    // Echo tail.
    const delay = ctx.createDelay(1)
    delay.delayTime.value = 0.38
    const feedback = ctx.createGain()
    feedback.gain.value = 0.35
    delay.connect(feedback).connect(delay)
    master.connect(ctx.destination)
    master.connect(delay).connect(ctx.destination)

    // Low pad: three detuned voices through an opening low-pass filter.
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.Q.value = 6
    filter.frequency.setValueAtTime(200, t0)
    filter.frequency.exponentialRampToValueAtTime(1800, t0 + 4)
    filter.frequency.exponentialRampToValueAtTime(400, t0 + DURATION)
    filter.connect(master)
    for (const [freq, type, detune] of [
      [55, 'sawtooth', -7],
      [82.41, 'triangle', 5],
      [110, 'sawtooth', 9],
    ] as const) {
      const osc = ctx.createOscillator()
      osc.type = type
      osc.frequency.value = freq
      osc.detune.value = detune
      const g = ctx.createGain()
      g.gain.value = 0.18
      osc.connect(g).connect(filter)
      osc.start(t0)
      osc.stop(t0 + DURATION + 0.1)
    }

    // Metallic shimmer: two high sines with a slow tremolo, entering at 2 s.
    const shimmer = ctx.createGain()
    shimmer.gain.setValueAtTime(0, t0)
    shimmer.gain.setValueAtTime(0, t0 + 2)
    shimmer.gain.linearRampToValueAtTime(0.06, t0 + 4)
    shimmer.gain.linearRampToValueAtTime(0, t0 + DURATION)
    shimmer.connect(master)
    const lfo = ctx.createOscillator()
    lfo.frequency.value = 5.5
    const lfoDepth = ctx.createGain()
    lfoDepth.gain.value = 0.03
    lfo.connect(lfoDepth).connect(shimmer.gain)
    lfo.start(t0)
    lfo.stop(t0 + DURATION + 0.1)
    for (const freq of [1318.5, 1975.5]) {
      const osc = ctx.createOscillator()
      osc.frequency.value = freq
      osc.connect(shimmer)
      osc.start(t0)
      osc.stop(t0 + DURATION + 0.1)
    }

    setTimeout(() => void ctx.close(), (DURATION + 3) * 1000)
  } catch {
    // Audio is decoration: any failure leaves the site silent, never broken.
  }
}
