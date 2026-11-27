import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../webgl'
import { orbitDots } from './orbitPath'

const TRAIL = 7
let firstShown: number | null = null // the fly-in plays once per visit, even if the ring remounts

/**
 * Glowing dots drawn on a canvas with fading trails. The first time they fly in
 * from scattered colours; with `wander` they then loop through abstract figures over the text.
 */
export function Orbit({ wander = false }: { wander?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext?.('2d')
    if (!canvas || !ctx) return
    const still = prefersReducedMotion()
    canvas.width = canvas.clientWidth
    canvas.height = canvas.clientHeight
    const cx = canvas.height / 2
    const cy = canvas.height / 2
    const r = canvas.height * 0.17
    let raf = 0
    firstShown ??= performance.now()
    const entering = performance.now() - firstShown < 2500
    const born = entering ? firstShown : performance.now()

    const draw = (now: number) => {
      const t = still ? 0 : (now - born) / 1000
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.globalCompositeOperation = 'lighter'
      // each dot is drawn at a few recent positions, fainter and smaller: the comet trail
      for (let k = still ? 0 : TRAIL; k >= 0; k--) {
        const fade = (1 - k / (TRAIL + 1)) ** 1.6
        for (const d of orbitDots(t - k * 0.03, { entering: entering && !still, wander: wander && !still })) {
          const x = cx + d.x * r
          const y = cy + d.y * r
          const size = r * 0.48 * d.size * (1 - k * 0.07)
          const [R, G, B] = d.color.map(Math.round)
          const g = ctx.createRadialGradient(x, y, 0, x, y, size)
          g.addColorStop(0, `rgba(${R + (255 - R) * 0.6},${G + (255 - G) * 0.6},${B + (255 - B) * 0.6},${fade})`)
          g.addColorStop(0.2, `rgba(${R},${G},${B},${0.85 * fade})`)
          g.addColorStop(1, `rgba(${R},${G},${B},0)`)
          ctx.fillStyle = g
          ctx.fillRect(x - size, y - size, size * 2, size * 2)
        }
      }
      if (!still) raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [wander])

  return (
    <div className="orbit" aria-hidden="true">
      <canvas ref={ref} />
    </div>
  )
}
