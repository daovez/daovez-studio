import {
  BufferAttribute, BufferGeometry, LinearFilter, LinearMipmapLinearFilter, Mesh, OrthographicCamera, PlaneGeometry,
  NoColorSpace, Points, Scene, ShaderMaterial, Texture, Vector2, Vector3, Vector4, WebGLRenderer,
} from 'three'

/* "Liquid surface" for the StudioIntro: the logo is drawn by a fragment shader on a matte sand plane.
   - Cursor movement drops analytic ripples (strength ∝ speed) that travel outwards, fade and vanish, so the
     logo always returns to its exact shape; a soft drag follows an inertial (smoothed) cursor.
   - Monochrome points sampled on the logo's edges lift off near the cursor and settle back when it leaves.
   - On exit, a shockwave from the click point turns the surface transparent, revealing the hero underneath,
     while the logo (drawn on top) travels to its place in the navigation (state.x/y/w/h are tweened).
   All units are CSS pixels in viewport space; the canvas is fixed and covers the viewport. */

interface Box { x: number; y: number; width: number; height: number }

const RIPPLES = 20
const INK = '0.0902' // #171717

const plainVertex = /* glsl */`
  void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }
`

const surfaceFragment = /* glsl */`
  precision highp float;
  uniform vec2 uRes;
  uniform float uDpr;
  uniform sampler2D uLogo;
  uniform vec4 uRect;
  uniform float uLogoAlpha;
  uniform float uZoom;
  uniform float uTime;
  uniform vec4 uRipples[${RIPPLES}];
  uniform vec2 uMouse;
  uniform vec2 uVel;
  uniform vec3 uShock;
  uniform float uShockOn;
  uniform vec3 uBg;

  void main() {
    vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
    vec2 disp = vec2(0.0);

    // Expanding wave packets: travel at 170 px/s, decay in ~2 s.
    for (int i = 0; i < ${RIPPLES}; i++) {
      vec4 r = uRipples[i];
      if (r.w <= 0.0) continue;
      float age = uTime - r.z;
      if (age < 0.0 || age > 2.6) continue;
      vec2 dv = p - r.xy;
      float d = length(dv) + 0.001;
      float x = d - age * 170.0;
      float env = exp(-x * x / 2600.0) * exp(-age * 1.8) * r.w;
      disp += dv / d * sin(x * 0.11) * env;
    }

    // Inertial drag around the smoothed cursor.
    vec2 dm = p - uMouse;
    disp -= uVel * exp(-dot(dm, dm) / 9800.0) * 0.035;

    // Exit shockwave: refraction at the front, transparent behind it.
    float alpha = 1.0;
    if (uShockOn > 0.5) {
      vec2 dv = p - uShock.xy;
      float d = length(dv) + 0.001;
      float x = d - uShock.z;
      float ring = exp(-x * x / 9000.0);
      disp += dv / d * ring * 6.0 * sin(x * 0.045);
      alpha = smoothstep(-48.0, 36.0, x);
    }

    vec2 c = uRect.xy + uRect.zw * 0.5;
    vec2 q = (p - disp - c) / uZoom + c;
    vec2 uv = (q - uRect.xy) / uRect.zw;
    float a = 0.0;
    if (uv.x >= 0.0 && uv.y >= 0.0 && uv.x <= 1.0 && uv.y <= 1.0) a = texture2D(uLogo, uv).a * uLogoAlpha;

    // Flat matte surface (transparent behind the shockwave), with the logo always composited on top.
    gl_FragColor = vec4(vec3(${INK}) * a + uBg * alpha * (1.0 - a), a + alpha * (1.0 - a));
  }
`

const pointsVertex = /* glsl */`
  attribute vec2 aHome;
  attribute vec2 aNormal;
  attribute float aSeed;
  uniform vec2 uRes;
  uniform float uDpr;
  uniform float uTime;
  uniform float uLift;
  uniform float uZoom;
  uniform vec2 uMouse;
  uniform vec4 uRect;
  uniform vec3 uShock;
  uniform float uShockOn;
  varying float vA;

  void main() {
    vec2 c = uRect.xy + uRect.zw * 0.5;
    vec2 home = (aHome - c) * uZoom + c;
    float f = smoothstep(140.0, 20.0, distance(home, uMouse)) * uLift;
    vec2 drift = vec2(sin(uTime * 1.3 + aSeed * 6.283), cos(uTime * 1.1 + aSeed * 9.1));
    vec2 pos = home + (aNormal * (5.0 + 16.0 * aSeed) + drift * 4.0) * f;
    vA = f * (0.3 + 0.45 * aSeed);
    if (uShockOn > 0.5) vA *= smoothstep(-48.0, 36.0, distance(home, uShock.xy) - uShock.z);
    gl_Position = vec4(pos.x / uRes.x * 2.0 - 1.0, 1.0 - pos.y / uRes.y * 2.0, 0.0, 1.0);
    gl_PointSize = (1.0 + aSeed) * uDpr;
  }
`

const pointsFragment = /* glsl */`
  precision mediump float;
  varying float vA;
  void main() {
    if (vA < 0.01) discard;
    gl_FragColor = vec4(vec3(${INK}) * vA, vA);
  }
`

export class LiquidSurface {
  /** Tweened by GSAP: logo opacity and rect (CSS px), zoom, edge particles on/off, shockwave radius in px. */
  readonly state = { logo: 0, x: 0, y: 0, w: 1, h: 1, zoom: 1, particles: 1, shock: 0, shockOn: 0 }
  private renderer: WebGLRenderer
  private scene = new Scene()
  private camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
  private surface: ShaderMaterial
  private dots: ShaderMaterial
  private points: Points
  private texture: Texture
  private logo: HTMLImageElement
  private ripples = Array.from({ length: RIPPLES }, () => new Vector4(0, 0, -10, 0))
  private nextRipple = 0
  private raw = { x: -9999, y: -9999, inside: false }
  private lastSpawn = { x: -9999, y: -9999, t: 0 }
  private mouse = new Vector2(-9999, -9999)
  private vel = new Vector2()
  private lift = 0
  private lastTime = 0

  /** `background` is the matte surface colour as CSS hex (sRGB), e.g. the intro's --intro-bg. */
  static create(canvas: HTMLCanvasElement, logo: HTMLImageElement, background: string): LiquidSurface | null {
    try {
      const renderer = new WebGLRenderer({ canvas, alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' })
      return new LiquidSurface(renderer, logo, background)
    } catch {
      return null
    }
  }

  private constructor(renderer: WebGLRenderer, logo: HTMLImageElement, background: string) {
    this.renderer = renderer
    this.logo = logo
    renderer.setClearColor(0x000000, 0)
    const coarse = window.matchMedia('(pointer: coarse)').matches
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 2))

    this.texture = new Texture(logo)
    this.texture.flipY = false
    this.texture.colorSpace = NoColorSpace // only the alpha channel is used
    this.texture.minFilter = LinearMipmapLinearFilter
    this.texture.magFilter = LinearFilter
    this.texture.anisotropy = renderer.capabilities.getMaxAnisotropy()
    this.texture.needsUpdate = true

    const shared = {
      uRes: { value: new Vector2(1, 1) },
      uDpr: { value: renderer.getPixelRatio() },
      uRect: { value: new Vector4(0, 0, 1, 1) },
      uZoom: { value: 1 },
      uTime: { value: 0 },
      uMouse: { value: this.mouse },
      uShock: { value: new Vector3() },
      uShockOn: { value: 0 },
    }
    this.surface = new ShaderMaterial({
      vertexShader: plainVertex, fragmentShader: surfaceFragment, depthTest: false, depthWrite: false,
      uniforms: {
        ...shared,
        uLogo: { value: this.texture },
        uLogoAlpha: { value: 0 },
        uRipples: { value: this.ripples },
        uVel: { value: this.vel },
        // Written straight to the sRGB canvas (no colour management in these shaders), so the hex must match CSS.
        uBg: { value: hexToRgb(background) },
      },
    })
    const plane = new Mesh(new PlaneGeometry(2, 2), this.surface)
    plane.frustumCulled = false
    this.scene.add(plane)

    this.dots = new ShaderMaterial({
      vertexShader: pointsVertex, fragmentShader: pointsFragment, transparent: true, premultipliedAlpha: true,
      depthTest: false, depthWrite: false,
      uniforms: { ...shared, uLift: { value: 0 } },
    })
    // Uniform objects are shared so both materials read the same values.
    for (const key of Object.keys(shared)) this.dots.uniforms[key] = this.surface.uniforms[key]
    this.points = new Points(new BufferGeometry(), this.dots)
    this.points.frustumCulled = false
    this.points.renderOrder = 1
    this.scene.add(this.points)
  }

  /** Size the canvas to the viewport and place the logo in `box`; resamples the edge particles. */
  layout(box: Box) {
    const w = window.innerWidth, h = window.innerHeight
    this.renderer.setSize(w, h, false)
    this.surface.uniforms.uRes.value.set(w, h)
    Object.assign(this.state, { x: box.x, y: box.y, w: box.width, h: box.height })
    this.surface.uniforms.uRect.value.set(box.x, box.y, box.width, box.height)

    // Edge pixels of the logo (opaque pixel with a transparent neighbour), outward normal from the alpha gradient.
    const sw = Math.max(1, Math.round(box.width)), sh = Math.max(1, Math.round(box.height))
    const sample = document.createElement('canvas'); sample.width = sw; sample.height = sh
    const ctx = sample.getContext('2d', { willReadFrequently: true })!
    ctx.drawImage(this.logo, 0, 0, sw, sh)
    const data = ctx.getImageData(0, 0, sw, sh).data
    const alpha = (x: number, y: number) => (x < 0 || y < 0 || x >= sw || y >= sh) ? 0 : data[(y * sw + x) * 4 + 3]
    const home: number[] = [], normal: number[] = [], seed: number[] = []
    const budget = window.matchMedia('(pointer: coarse)').matches ? 1400 : 3200
    const candidates: number[] = []
    for (let y = 0; y < sh; y += 2) for (let x = 0; x < sw; x += 2) {
      if (alpha(x, y) < 128) continue
      if (alpha(x - 2, y) < 128 || alpha(x + 2, y) < 128 || alpha(x, y - 2) < 128 || alpha(x, y + 2) < 128) candidates.push(x, y)
    }
    const total = candidates.length / 2, keep = Math.min(1, budget / Math.max(1, total))
    for (let i = 0; i < total; i++) {
      if (Math.random() > keep) continue
      const x = candidates[i * 2], y = candidates[i * 2 + 1]
      let nx = alpha(x - 2, y) - alpha(x + 2, y), ny = alpha(x, y - 2) - alpha(x, y + 2)
      const len = Math.hypot(nx, ny) || 1; nx /= len; ny /= len
      home.push(box.x + x, box.y + y); normal.push(nx, ny); seed.push(Math.random())
    }
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(seed.length * 3), 3))
    geometry.setAttribute('aHome', new BufferAttribute(new Float32Array(home), 2))
    geometry.setAttribute('aNormal', new BufferAttribute(new Float32Array(normal), 2))
    geometry.setAttribute('aSeed', new BufferAttribute(new Float32Array(seed), 1))
    this.points.geometry.dispose()
    this.points.geometry = geometry
  }

  pointer(x: number, y: number) {
    const now = performance.now() / 1000
    if (!this.raw.inside) { this.mouse.set(x, y); this.lastSpawn = { x, y, t: now } }
    this.raw = { x, y, inside: true }
    const dist = Math.hypot(x - this.lastSpawn.x, y - this.lastSpawn.y)
    if (dist > 16) {
      const speed = dist / Math.max(.008, now - this.lastSpawn.t)               // px/s
      const strength = Math.min(1, speed / 1400) * 7                              // max 7 px of displacement
      if (strength > .4) {
        this.ripples[this.nextRipple].set(x, y, now, strength)
        this.nextRipple = (this.nextRipple + 1) % RIPPLES
      }
      this.lastSpawn = { x, y, t: now }
    }
  }

  leave() { this.raw.inside = false }

  /** Largest distance from (x, y) to a viewport corner: radius at which the shockwave has cleared the screen. */
  static coverRadius(x: number, y: number) {
    const w = window.innerWidth, h = window.innerHeight
    return Math.max(Math.hypot(x, y), Math.hypot(w - x, y), Math.hypot(x, h - y), Math.hypot(w - x, h - y)) + 80
  }

  setShockOrigin(x: number, y: number) { this.surface.uniforms.uShock.value.set(x, y, 0) }

  render() {
    const now = performance.now() / 1000
    const dt = Math.min(.05, this.lastTime ? now - this.lastTime : 1 / 60)
    this.lastTime = now
    // Inertia: the effective cursor and its velocity ease towards the real one (frame-rate independent).
    const k = 1 - Math.pow(.001, dt * 1.6)
    if (this.raw.inside) {
      const px = this.mouse.x, py = this.mouse.y
      this.mouse.x += (this.raw.x - this.mouse.x) * k
      this.mouse.y += (this.raw.y - this.mouse.y) * k
      this.vel.x += ((this.mouse.x - px) / dt - this.vel.x) * k
      this.vel.y += ((this.mouse.y - py) / dt - this.vel.y) * k
    } else {
      this.vel.multiplyScalar(1 - k)
    }
    this.vel.clampLength(0, 2400)
    this.lift += ((this.raw.inside ? 1 : 0) - this.lift) * k * .6

    const u = this.surface.uniforms
    u.uTime.value = now
    u.uLogoAlpha.value = this.state.logo
    u.uZoom.value = this.state.zoom
    u.uRect.value.set(this.state.x, this.state.y, this.state.w, this.state.h)
    u.uShock.value.z = this.state.shock
    u.uShockOn.value = this.state.shockOn
    this.dots.uniforms.uLift.value = this.lift * this.state.logo * this.state.particles
    this.renderer.render(this.scene, this.camera)
  }

  dispose() {
    this.points.geometry.dispose()
    this.surface.dispose(); this.dots.dispose(); this.texture.dispose()
    this.renderer.dispose()
    this.renderer.forceContextLoss()
  }
}

function hexToRgb(hex: string) {
  const value = parseInt(hex.trim().replace('#', '').slice(0, 6), 16) || 0xD8C8B2
  return new Vector3((value >> 16 & 255) / 255, (value >> 8 & 255) / 255, (value & 255) / 255)
}
