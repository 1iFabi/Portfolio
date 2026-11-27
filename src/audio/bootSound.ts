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
 * Original ~7 s boot piece, synthesized live (no audio files), in four layers
 * through one big dark reverb so it feels like a dim, empty room:
 * 1. a deep sub boom out of silence,
 * 2. a warm detuned pad (D, A, E, F#) slowly opening its filter,
 * 3. a rising breath of noise,
 * 4. a glassy arpeggio that echoes left and right, then everything rings out.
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
    out.gain.value = 0.8
    out.connect(ctx.destination)
    const reverb = ctx.createConvolver()
    reverb.buffer = reverbImpulse(ctx, 5)
    const wet = ctx.createGain()
    wet.gain.value = 0.9
    reverb.connect(wet).connect(out)
    const bus = ctx.createGain()
    const dry = ctx.createGain()
    dry.gain.value = 0.3
    bus.connect(dry).connect(out)
    bus.connect(reverb)

    /** One oscillator with an attack/hold/release envelope into `dest`. */
    const tone = (freq: number, type: OscillatorType, start: number, attack: number, peak: number, stop: number, dest: AudioNode, detune = 0) => {
      const osc = ctx.createOscillator()
      osc.type = type
      osc.frequency.value = freq
      osc.detune.value = detune
      const g = ctx.createGain()
      g.gain.setValueAtTime(0.0001, start)
      g.gain.exponentialRampToValueAtTime(peak, start + attack)
      g.gain.exponentialRampToValueAtTime(0.0001, stop)
      osc.connect(g).connect(dest)
      osc.start(start)
      osc.stop(stop + 0.05)
      return osc
    }

    // 1. Sub boom: a sine falling from 95 to 38 Hz.
    const boom = tone(95, 'sine', t0, 0.03, 0.5, t0 + 2.4, bus)
    boom.frequency.exponentialRampToValueAtTime(38, t0 + 1.6)

    // 2. Pad: pairs of detuned saws through a lowpass that opens over 4 s.
    const pad = ctx.createBiquadFilter()
    pad.type = 'lowpass'
    pad.Q.value = 2
    pad.frequency.setValueAtTime(150, t0)
    pad.frequency.exponentialRampToValueAtTime(1800, t0 + 4.2)
    pad.frequency.exponentialRampToValueAtTime(400, end)
    pad.connect(bus)
    for (const f of [73.42, 110, 164.81, 185]) {
      for (const d of [-7, 7]) tone(f, 'sawtooth', t0 + 0.4, 2.8, 0.035, end, pad, d)
    }

    // 3. Breath: band-passed noise rising with the pad.
    const noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
    const nd = noiseBuf.getChannelData(0)
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1
    const noise = ctx.createBufferSource()
    noise.buffer = noiseBuf
    noise.loop = true
    const bp = ctx.createBiquadFilter()
    bp.type = 'bandpass'
    bp.Q.value = 1.2
    bp.frequency.setValueAtTime(300, t0)
    bp.frequency.exponentialRampToValueAtTime(3200, t0 + 4)
    const air = ctx.createGain()
    air.gain.setValueAtTime(0.0001, t0)
    air.gain.exponentialRampToValueAtTime(0.06, t0 + 3.8)
    air.gain.exponentialRampToValueAtTime(0.0001, t0 + 5.2)
    noise.connect(bp).connect(air).connect(bus)
    noise.start(t0)
    noise.stop(end)

    // 4. Glassy arpeggio (A5 E6 F#6 B6 E7) with a ping-pong echo.
    const echo = ctx.createDelay(1)
    echo.delayTime.value = 0.32
    const feedback = ctx.createGain()
    feedback.gain.value = 0.42
    const pan = ctx.createStereoPanner()
    pan.pan.value = 0.6
    echo.connect(feedback).connect(echo)
    echo.connect(pan).connect(bus)
    const bells = ctx.createGain()
    bells.connect(bus)
    bells.connect(echo)
    ;[880, 1318.5, 1480, 1975.5, 2637].forEach((f, i) => {
      const at = t0 + 3.9 + i * 0.16
      tone(f, 'sine', at, 0.006, 0.09, at + 2.2, bells)
      tone(f * 2.76, 'sine', at, 0.004, 0.02, at + 0.5, bells) // inharmonic glint
    })

    setTimeout(() => void ctx.close(), (DURATION + 6) * 1000)
  } catch {
    // Audio is decoration: any failure leaves the site silent, never broken.
  }
}
