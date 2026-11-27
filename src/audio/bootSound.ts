import { storage } from '../storage'

export function isMuted(): boolean {
  return storage.get('muted') === '1'
}

export function setMuted(m: boolean): void {
  storage.set('muted', m ? '1' : '0')
}

const DURATION = 7

/** Long, dark synthetic reverb tail: decaying stereo noise. */
function reverbImpulse(ctx: AudioContext, seconds: number): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * seconds)
  const buf = ctx.createBuffer(2, len, ctx.sampleRate)
  for (let ch = 0; ch < 2; ch++) {
    const data = buf.getChannelData(ch)
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3
  }
  return buf
}

/**
 * Original ~7 s boot swell, synthesized live (no audio files):
 * a deep, airy drone that slowly rises out of silence through a big reverb,
 * a breath of filtered noise underneath, and a crystalline bell ping near the end.
 */
export function playBootSound(): void {
  if (isMuted()) return
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctx) return
    const ctx = new Ctx()
    void ctx.resume()
    const t0 = ctx.currentTime + 0.05
    const end = t0 + DURATION

    const out = ctx.createGain()
    out.gain.value = 0.9
    out.connect(ctx.destination)

    const reverb = ctx.createConvolver()
    reverb.buffer = reverbImpulse(ctx, 4.5)
    const wet = ctx.createGain()
    wet.gain.value = 0.8
    reverb.connect(wet).connect(out)

    const bus = ctx.createGain() // dry + send to reverb
    const dry = ctx.createGain()
    dry.gain.value = 0.35
    bus.connect(dry).connect(out)
    bus.connect(reverb)

    // Deep drone: soft sines a fifth/octave apart, slowly swelling.
    const drone = ctx.createGain()
    drone.gain.setValueAtTime(0.0001, t0)
    drone.gain.exponentialRampToValueAtTime(0.22, t0 + 3.8)
    drone.gain.setValueAtTime(0.22, t0 + 4.6)
    drone.gain.exponentialRampToValueAtTime(0.0001, end)
    const lp = ctx.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.setValueAtTime(180, t0)
    lp.frequency.exponentialRampToValueAtTime(900, t0 + 4)
    drone.connect(lp).connect(bus)
    for (const [freq, type, gain, detune] of [
      [41.2, 'sine', 0.9, 0],
      [61.74, 'sine', 0.5, 3],
      [82.41, 'triangle', 0.35, -4],
      [123.47, 'sine', 0.2, 6],
    ] as const) {
      const osc = ctx.createOscillator()
      osc.type = type
      osc.frequency.value = freq
      osc.detune.value = detune
      const g = ctx.createGain()
      g.gain.value = gain
      osc.connect(g).connect(drone)
      osc.start(t0)
      osc.stop(end + 0.1)
    }

    // Air: band-passed noise breathing in with the drone.
    const noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
    const nd = noiseBuf.getChannelData(0)
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1
    const noise = ctx.createBufferSource()
    noise.buffer = noiseBuf
    noise.loop = true
    const bp = ctx.createBiquadFilter()
    bp.type = 'bandpass'
    bp.Q.value = 0.8
    bp.frequency.setValueAtTime(400, t0)
    bp.frequency.exponentialRampToValueAtTime(2400, t0 + 4.5)
    const air = ctx.createGain()
    air.gain.setValueAtTime(0.0001, t0)
    air.gain.exponentialRampToValueAtTime(0.05, t0 + 4)
    air.gain.exponentialRampToValueAtTime(0.0001, t0 + 5.6)
    noise.connect(bp).connect(air).connect(bus)
    noise.start(t0)
    noise.stop(end)

    // Crystalline bell ping: inharmonic partials, instant attack, long ring into the reverb.
    const ping = t0 + 4.9
    for (const [freq, gain, decay] of [
      [1567.98, 0.16, 2.6],
      [2349.32, 0.08, 1.8],
      [3951.07, 0.04, 1.1],
      [5274.04, 0.02, 0.7],
    ] as const) {
      const osc = ctx.createOscillator()
      osc.frequency.value = freq
      const g = ctx.createGain()
      g.gain.setValueAtTime(0.0001, ping)
      g.gain.exponentialRampToValueAtTime(gain, ping + 0.008)
      g.gain.exponentialRampToValueAtTime(0.0001, ping + decay)
      osc.connect(g).connect(bus)
      osc.start(ping)
      osc.stop(ping + decay + 0.1)
    }

    setTimeout(() => void ctx.close(), (DURATION + 5) * 1000)
  } catch {
    // Audio is decoration: any failure leaves the site silent, never broken.
  }
}
