import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from '../webgl'

export const AVATAR = '/fabi-avatar.png'
const NAME = 'fabi'
const ROLE = 'full_stack_engineer'
const ASSEMBLE_MS = 1650
const INK = '#f4f1ea'

const VERT = `
attribute vec2 aDest; attribute vec3 aColor; attribute float aSeed;
uniform vec2 uSize; uniform float uK; uniform float uPx;
varying vec3 vColor; varying float vSeed; varying float vAlpha;
float h(float n) { return fract(sin(n) * 43758.5453); }
void main() {
  float a = h(aSeed) * 6.2832;
  float r = 6.0 + 155.0 * h(aSeed + 1.7);
  vec2 p = aDest + vec2(cos(a), sin(a)) * r * uK;
  vec2 c = p / uSize * 2.0 - 1.0;
  gl_Position = vec4(c.x, -c.y, 0.0, 1.0);
  gl_PointSize = uPx * (0.8 + 0.7 * h(aSeed + 3.1));
  vColor = aColor; vSeed = aSeed; vAlpha = 1.0 - 0.65 * uK;
}`

const FRAG = `
precision mediump float;
varying vec3 vColor; varying float vSeed; varying float vAlpha;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float sx = 0.7 + 0.6 * fract(vSeed * 13.7);
  float sy = 0.7 + 0.6 * fract(vSeed * 7.3);
  if (abs(c.x) * sx + abs(c.y) * sy > 0.5) discard;
  gl_FragColor = vec4(vColor, vAlpha);
}`

/** Lockup geometry in CSS px for a given width: avatar on top, name, then the role line. */
function layout(w: number) {
  const img = w * 0.5
  const name = Math.round(w * 0.11)
  const role = Math.round(w * 0.042)
  const nameY = img + w * 0.08
  const roleY = nameY + name + w * 0.06
  return { w, h: Math.ceil(roleY + role * 0.5), img, name, role, nameY, roleY }
}

/** Draw the lockup into a 2D context; the static fallback and the particle sampler share it. */
function paint(ctx: CanvasRenderingContext2D, w: number, image: HTMLImageElement) {
  const L = layout(w)
  const iw = (L.img * image.naturalWidth) / image.naturalHeight
  ctx.drawImage(image, (w - iw) / 2, 0, iw, L.img)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = INK
  ctx.font = `${L.name}px "Press Start 2P"`
  ctx.fillText(NAME, w / 2, L.nameY + L.name / 2)
  ctx.font = `${L.role}px "Space Mono"`
  const prompt = '> '
  const full = ctx.measureText(prompt + ROLE).width
  const x0 = w / 2 - full / 2
  ctx.textAlign = 'left'
  ctx.fillStyle = '#6cc6ee'
  ctx.fillText(prompt, x0, L.roleY)
  ctx.fillStyle = '#ece05d'
  ctx.fillText(ROLE, x0 + ctx.measureText(prompt).width, L.roleY)
}

type Points = { dest: Float32Array; color: Float32Array; seed: Float32Array; n: number }

/** Sample every opaque-enough pixel (alpha ≥ 56/255) on a grid of `step` CSS px. */
export function sample(data: Uint8ClampedArray, pw: number, ph: number, scale: number, step: number): Points {
  const dest: number[] = []
  const color: number[] = []
  const seed: number[] = []
  const s = Math.max(1, Math.round(step * scale))
  for (let y = 0; y < ph; y += s) {
    for (let x = 0; x < pw; x += s) {
      const i = (y * pw + x) * 4
      if (data[i + 3] < 56) continue
      dest.push(x / scale, y / scale)
      color.push(data[i] / 255, data[i + 1] / 255, data[i + 2] / 255)
      seed.push(((x * 12.9898 + y * 78.233) % 997) + 1)
    }
  }
  return { dest: new Float32Array(dest), color: new Float32Array(color), seed: new Float32Array(seed), n: seed.length }
}

function shader(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!
  gl.shaderSource(s, src)
  gl.compileShader(s)
  return s
}

function attr(gl: WebGLRenderingContext, prog: WebGLProgram, name: string, buf: WebGLBuffer, data: Float32Array, size: number) {
  const loc = gl.getAttribLocation(prog, name)
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0)
}

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((ok, fail) => {
    const img = new Image()
    img.onload = () => ok(img)
    img.onerror = fail
    img.src = src
  })

/** The avatar and wordmark assemble from a particle cloud, then stay still. */
export function ParticleMark({ delayMs }: { delayMs: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const sharpRef = useRef<HTMLCanvasElement>(null)
  const [fallback, setFallback] = useState(() => prefersReducedMotion())

  useEffect(() => {
    if (fallback) return
    const canvas = canvasRef.current!
    const gl = canvas.getContext('webgl', { premultipliedAlpha: false, antialias: false })
    if (!gl) return setFallback(true)

    const prog = gl.createProgram()!
    gl.attachShader(prog, shader(gl, gl.VERTEX_SHADER, VERT))
    gl.attachShader(prog, shader(gl, gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return setFallback(true)
    gl.useProgram(prog)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
    const u = (n: string) => gl.getUniformLocation(prog, n)
    const uSize = u('uSize'), uK = u('uK'), uPx = u('uPx')

    const bufs = [gl.createBuffer()!, gl.createBuffer()!, gl.createBuffer()!]
    let alive = true
    let raf = 0
    let n = 0
    let w = 0
    let h = 0
    let start = Infinity
    let image: HTMLImageElement | null = null

    const build = () => {
      if (!image) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = Math.min(420, window.innerWidth * 0.82)
      h = layout(w).h
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      // the sharp lockup doubles as the image the particles are sampled from
      const off = sharpRef.current!
      off.style.width = canvas.style.width
      off.style.height = canvas.style.height
      off.width = canvas.width
      off.height = canvas.height
      const ctx = off.getContext('2d', { willReadFrequently: true })
      if (!ctx) return setFallback(true)
      ctx.scale(dpr, dpr)
      paint(ctx, w, image)
      const pts = sample(ctx.getImageData(0, 0, off.width, off.height).data, off.width, off.height, dpr, 1)
      n = pts.n
      attr(gl, prog, 'aDest', bufs[0], pts.dest, 2)
      attr(gl, prog, 'aColor', bufs[1], pts.color, 3)
      attr(gl, prog, 'aSeed', bufs[2], pts.seed, 1)
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(uSize, w, h)
      gl.uniform1f(uPx, 1.7 * dpr)
      kick()
    }

    const frame = () => {
      raf = 0
      const now = performance.now()
      const k = Math.max(0, 1 - Math.max(0, now - start) / ASSEMBLE_MS) ** 2
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      if (now >= start) {
        gl.uniform1f(uK, k)
        gl.drawArrays(gl.POINTS, 0, n)
      }
      // during the last stretch of the assembly the sharp lockup blends in and the dots fade out (dots alone look grainy)
      const p = Math.min(1, Math.max(0, now - start) / ASSEMBLE_MS)
      sharpRef.current!.style.opacity = String(smooth(0.5, 1, p))
      canvas.style.opacity = String(1 - smooth(0.7, 1, p))
      if (k > 0 && now >= start) raf = requestAnimationFrame(frame)
    }
    const kick = () => {
      if (alive && !raf) raf = requestAnimationFrame(frame)
    }

    const timer = setTimeout(() => {
      start = performance.now()
      kick()
    }, delayMs)
    Promise.all([loadImage(AVATAR), document.fonts.load(`16px "Press Start 2P"`), document.fonts.load(`16px "Space Mono"`)])
      .then(([img]) => {
        if (!alive) return
        image = img
        build()
      })
      .catch(() => alive && setFallback(true))
    window.addEventListener('resize', build)
    return () => {
      alive = false
      clearTimeout(timer)
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', build)
    }
  }, [fallback, delayMs])

  if (fallback)
    return (
      <div className="mark-static">
        <img className="mark-avatar" src={AVATAR} alt="" />
        <p className="mark-name">{NAME}</p>
        <p className="mark-role">
          <span>&gt; </span>
          {ROLE}
        </p>
      </div>
    )
  return (
    <div className="mark-wrap" role="img" aria-label={`${NAME}, ${ROLE}`}>
      <canvas ref={canvasRef} className="mark-canvas" />
      <canvas ref={sharpRef} className="mark-sharp" />
    </div>
  )
}
