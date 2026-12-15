/* Canvas particle field sampled from the real logo. The animation state (assemble, disperse, alpha)
   is plain numbers that GSAP tweens; `render` draws one frame from them. */

export interface ParticleState { assemble: number; disperse: number; alpha: number }

interface Box { x: number; y: number; width: number; height: number }
/** Optional point the particles burst out of (e.g. Pirri's face) instead of a loose cloud. */
export interface Origin { x: number; y: number; radius: number }

export class LogoParticles {
  readonly state: ParticleState
  private ctx: CanvasRenderingContext2D
  private count = 0
  private tx = new Float32Array(0); private ty = new Float32Array(0)
  private sx = new Float32Array(0); private sy = new Float32Array(0)
  private dx = new Float32Array(0); private dy = new Float32Array(0)
  private delay = new Float32Array(0); private size = new Float32Array(0); private seed = new Float32Array(0)
  private width = 0; private height = 0

  private canvas: HTMLCanvasElement
  private logo: HTMLImageElement

  constructor(canvas: HTMLCanvasElement, logo: HTMLImageElement, state: ParticleState = { assemble: 0, disperse: 0, alpha: 1 }) {
    this.canvas = canvas
    this.logo = logo
    this.state = state
    this.ctx = canvas.getContext('2d')!
  }

  /** (Re)sample the logo inside `box` (CSS pixels, viewport coordinates). Keeps the animation progress. */
  layout(box: Box, origin?: Origin) {
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    this.width = window.innerWidth; this.height = window.innerHeight
    this.canvas.width = Math.round(this.width * ratio); this.canvas.height = Math.round(this.height * ratio)
    this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0)

    const w = Math.max(1, Math.round(box.width)), h = Math.max(1, Math.round(box.height))
    const sample = document.createElement('canvas'); sample.width = w; sample.height = h
    const sctx = sample.getContext('2d', { willReadFrequently: true })!
    sctx.drawImage(this.logo, 0, 0, w, h)
    const data = sctx.getImageData(0, 0, w, h).data
    // Particle budget scales with the logo size: ~2k on phones, ~7k on large screens.
    const step = Math.max(2, Math.round(w / 320))
    const points: number[] = []
    for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) {
      if (data[(y * w + x) * 4 + 3] > 140) points.push(box.x + x + (Math.random() - .5) * step * .6, box.y + y + (Math.random() - .5) * step * .6)
    }
    const n = points.length / 2
    const fresh = n !== this.count
    this.count = n
    if (fresh) {
      this.tx = new Float32Array(n); this.ty = new Float32Array(n); this.sx = new Float32Array(n); this.sy = new Float32Array(n)
      this.dx = new Float32Array(n); this.dy = new Float32Array(n); this.delay = new Float32Array(n); this.size = new Float32Array(n); this.seed = new Float32Array(n)
    }
    const spread = Math.max(this.width, this.height)
    for (let i = 0; i < n; i++) {
      const x = points[i * 2], y = points[i * 2 + 1]
      this.tx[i] = x; this.ty[i] = y
      if (fresh) {
        const angle = Math.random() * Math.PI * 2
        if (origin) {
          const r = Math.sqrt(Math.random()) * origin.radius
          this.sx[i] = origin.x + Math.cos(angle) * r; this.sy[i] = origin.y + Math.sin(angle) * r
        } else {
          const radius = (.25 + Math.random() * .6) * spread * .5
          this.sx[i] = x + Math.cos(angle) * radius; this.sy[i] = y + Math.sin(angle) * radius * .7
        }
        const out = Math.random() * Math.PI * 2, reach = 30 + Math.random() * 220
        this.dx[i] = Math.cos(out) * reach; this.dy[i] = Math.sin(out) * reach - 40
        // left-to-right digitisation with a little randomness
        this.delay[i] = Math.min(1, (x - box.x) / box.width * .7 + Math.random() * .3)
        this.size[i] = .8 + Math.random() * .9
        this.seed[i] = Math.random() * 1000
      }
    }
  }

  render(time: number) {
    const { ctx } = this
    const { assemble, disperse, alpha } = this.state
    ctx.clearRect(0, 0, this.width, this.height)
    if (alpha <= .001) return
    ctx.fillStyle = '#171717'
    const ease = (v: number) => 1 - Math.pow(1 - v, 3)
    for (let i = 0; i < this.count; i++) {
      const local = ease(Math.min(1, Math.max(0, (assemble * 1.6 - this.delay[i] * .6))))
      const drift = (1 - local) * 6
      let x = this.sx[i] + (this.tx[i] - this.sx[i]) * local + Math.sin(time * 1.3 + this.seed[i]) * drift
      let y = this.sy[i] + (this.ty[i] - this.sy[i]) * local + Math.cos(time * 1.1 + this.seed[i]) * drift
      if (disperse > 0) {
        const d = disperse * disperse
        x += this.dx[i] * d; y += this.dy[i] * d
      }
      const a = alpha * (.18 + .82 * local) * (1 - disperse)
      if (a <= .01) continue
      ctx.globalAlpha = a
      const s = this.size[i]
      ctx.fillRect(x - s / 2, y - s / 2, s, s)
    }
    ctx.globalAlpha = 1
  }
}
