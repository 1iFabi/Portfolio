import { CanvasTexture } from 'three'

/** Soft radial glow drawn once on a canvas (no image files). */
export function glowTexture(inner = 'rgba(255,255,255,1)', mid = 'rgba(150,170,255,0.8)', outer = 'rgba(60,80,220,0.25)'): CanvasTexture {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  g.addColorStop(0, inner)
  g.addColorStop(0.15, mid)
  g.addColorStop(0.5, outer)
  g.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  return new CanvasTexture(canvas)
}
