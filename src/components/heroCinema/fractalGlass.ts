import { LinearFilter, Mesh, NoColorSpace, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Texture, Vector2, WebGLRenderer } from 'three'

/* Fractal (fluted) glass over the hero photograph.
   The photo is drawn behind a virtual reeded glass: the UVs are split into thin vertical bands, each one acting as
   a small cylindrical lens with its own optical shift and depth parallax. The effect is strongest at the photo's
   limits; hovering the photo gradually reveals the sharp image (most around the cursor), and cursor speed gently
   energises the nearby flutes. Pure refraction (UV displacement), no blur, glow or extra colour. */

const vertex = /* glsl */`
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`

const fragment = /* glsl */`
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uImage;
  uniform vec2 uBox;        // canvas size, CSS px
  uniform vec2 uImageSize;  // natural image size
  uniform float uPosX;      // object-position x (0..1)
  uniform float uBands;     // number of flutes
  uniform vec2 uMouse;      // smoothed cursor, uv in the box (y down)
  uniform float uVel;       // smoothed cursor speed, 0..1
  uniform float uHover;     // cursor over the photo, 0..1 (GSAP)
  uniform float uPresence;  // cursor proximity to the photo, 0..1
  uniform vec2 uLight;      // ambient light centre, CSS px in the canvas box (smoothed by the page)
  uniform float uLightR;    // light radius, CSS px (same falloff as the CSS layer on the background)
  uniform float uLightA;    // light strength, 0..1

  // object-fit: cover with the CSS object-position
  vec2 cover(vec2 uv) {
    float boxA = uBox.x / uBox.y, imgA = uImageSize.x / uImageSize.y;
    vec2 scale = boxA > imgA ? vec2(1.0, imgA / boxA) : vec2(boxA / imgA, 1.0);
    return vec2((1.0 - scale.x) * uPosX, (1.0 - scale.y) * 0.5) + uv * scale;
  }
  float hash(float n) { return fract(sin(n * 91.345) * 47453.5453); }

  void main() {
    vec2 uv = vec2(vUv.x, 1.0 - vUv.y);
    float band = floor(uv.x * uBands);
    float local = fract(uv.x * uBands);
    float bw = 1.0 / uBands;
    float centre = (band + 0.5) * bw;

    // Strongest at the photo's limits (left fade, edges), subtle in the middle.
    float edge = 1.0 - smoothstep(0.0, 0.17, uv.x);
    edge = max(edge, 1.0 - smoothstep(0.0, 0.08, 1.0 - uv.x));
    edge = max(edge, 1.0 - smoothstep(0.0, 0.10, uv.y));
    edge = max(edge, 1.0 - smoothstep(0.0, 0.14, 1.0 - uv.y));
    float strength = mix(0.12, 1.0, edge * edge);

    // Hover reveals the sharp photo, most of all around the cursor.
    vec2 d = (uv - uMouse) * vec2(uBox.x / uBox.y, 1.0);
    float near = 1.0 - smoothstep(0.06, 0.45, length(d));
    strength *= 1.0 - uHover * mix(0.8, 1.0, near);
    // Movement energises the flutes close to the cursor.
    strength += uVel * near * uPresence * 0.45;

    // Each flute is a small cylindrical lens (slice stretched and mirrored towards its edges)...
    float lens = (local - 0.5) * bw * 1.1;
    // ...with its own optical shift and a depth parallax that follows the cursor.
    float h = hash(band + 1.0);
    float shift = (h - 0.5) * bw * 1.2 + (uMouse.x - centre) * (0.008 + 0.022 * h) * uPresence;
    float dy = (hash(band + 17.0) - 0.5) * 0.005 + (uMouse.y - 0.5) * 0.008 * h * uPresence;
    vec2 refracted = clamp(uv + vec2(lens + shift, dy) * strength, 0.0, 1.0);

    vec3 col = texture2D(uImage, cover(refracted)).rgb;
    // Faint relief along each flute so the glass reads as glass (no highlights).
    float relief = smoothstep(0.0, 0.5, local) - smoothstep(0.5, 1.0, local);
    col *= 1.0 + (relief - 0.5) * 0.04 * strength;

    // Dynamic ambient light: a wide, warm, diffuse light. On the sand it equals the CSS layer on the page
    // background (sand -> pearl), elsewhere it scales with the local brightness, so shadows only warm slightly.
    vec2 lp = (uv * uBox - uLight) / uLightR;
    float glow = exp(-dot(lp, lp)) * uLightA;
    const vec3 sand = vec3(0.851, 0.816, 0.769), pearl = vec3(0.961, 0.953, 0.937), copper = vec3(0.722, 0.416, 0.239);
    float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
    col += (pearl - sand) * glow * (lum / 0.82);
    col += copper * glow * (1.0 - smoothstep(0.04, 0.4, lum)) * 0.05;
    // A soft sheen glides over the laptop as the light moves (screen and lid only).
    vec2 iuv = cover(uv), ilight = cover(uLight / uBox);
    float lap = smoothstep(0.18, 0.21, iuv.x) * (1.0 - smoothstep(0.53, 0.56, iuv.x)) * smoothstep(0.455, 0.48, iuv.y) * (1.0 - smoothstep(0.765, 0.79, iuv.y));
    float diag = (iuv.x - iuv.y * 0.55) - (0.33 + (ilight.x - 0.6) * 0.35);
    col += vec3(1.0, 0.98, 0.95) * exp(-diag * diag * 90.0) * lap * uLightA * 0.05;
    gl_FragColor = vec4(col, 1.0);
  }
`

export class FractalGlass {
  private renderer: WebGLRenderer
  private scene = new Scene()
  private camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
  private material: ShaderMaterial
  private texture: Texture
  private canvas: HTMLCanvasElement
  private target = new Vector2(.5, .5)
  private mouse = new Vector2(.5, .5)
  private speed = 0
  private presence = 0
  private presenceTarget = 0
  private last = { x: 0, y: 0, t: 0 }
  private frame = 0
  private lastTime = 0
  private visible = true
  /** Tweened from outside (GSAP): 0 = full glass, 1 = sharp photo. */
  readonly state = { hover: 0 }

  static create(canvas: HTMLCanvasElement, image: HTMLImageElement): FractalGlass | null {
    try {
      const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' })
      return new FractalGlass(renderer, canvas, image)
    } catch {
      return null
    }
  }

  private constructor(renderer: WebGLRenderer, canvas: HTMLCanvasElement, image: HTMLImageElement) {
    this.renderer = renderer
    this.canvas = canvas
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    this.texture = new Texture(image)
    this.texture.flipY = false
    this.texture.colorSpace = NoColorSpace // raw sRGB in, raw sRGB out: identical colours to the <img>
    this.texture.minFilter = LinearFilter
    this.texture.magFilter = LinearFilter
    this.texture.generateMipmaps = false
    this.texture.needsUpdate = true
    this.material = new ShaderMaterial({
      vertexShader: vertex, fragmentShader: fragment, depthTest: false, depthWrite: false,
      uniforms: {
        uImage: { value: this.texture },
        uBox: { value: new Vector2(1, 1) },
        uImageSize: { value: new Vector2(image.naturalWidth || 1, image.naturalHeight || 1) },
        uPosX: { value: 1 },
        uBands: { value: 48 },
        uMouse: { value: this.mouse },
        uVel: { value: 0 },
        uHover: { value: 0 },
        uPresence: { value: 0 },
        uLight: { value: new Vector2(0, 0) },
        uLightR: { value: 520 },
        uLightA: { value: 0 },
      },
    })
    const plane = new Mesh(new PlaneGeometry(2, 2), this.material)
    plane.frustumCulled = false
    this.scene.add(plane)
  }

  /** Match the canvas to its CSS box; `objectPositionX` mirrors the <img>'s object-position (0..1). */
  resize(objectPositionX: number) {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight
    if (!w || !h) return
    this.renderer.setSize(w, h, false)
    const u = this.material.uniforms
    u.uBox.value.set(w, h)
    u.uPosX.value = objectPositionX
    u.uBands.value = Math.max(18, Math.round(w / 22))
    this.wake()
  }

  pointer(clientX: number, clientY: number) {
    const r = this.canvas.getBoundingClientRect()
    const now = performance.now()
    const dt = Math.max(8, now - this.last.t)
    const v = Math.hypot(clientX - this.last.x, clientY - this.last.y) / dt // px/ms
    this.last = { x: clientX, y: clientY, t: now }
    this.speed = Math.max(this.speed, Math.min(1, v / 2.4))
    this.target.set((clientX - r.left) / r.width, (clientY - r.top) / r.height)
    // proximity: 1 inside the photo, fading out over 280 px around it
    const dx = Math.max(r.left - clientX, 0, clientX - r.right), dy = Math.max(r.top - clientY, 0, clientY - r.bottom)
    this.presenceTarget = 1 - Math.min(1, Math.hypot(dx, dy) / 280)
    this.wake()
  }

  /** Ambient light in canvas CSS px; `strength` 0..1. Renders one frame. */
  setLight(x: number, y: number, radius: number, strength: number) {
    const u = this.material.uniforms
    u.uLight.value.set(x, y); u.uLightR.value = radius; u.uLightA.value = strength
    this.wake()
  }

  leave() { this.presenceTarget = 0; this.wake() }

  setVisible(visible: boolean) { this.visible = visible; if (visible) this.wake() }

  /** Start the render loop; it stops by itself once everything has settled. */
  wake() {
    if (!this.frame && this.visible) { this.lastTime = 0; this.frame = requestAnimationFrame(this.tick) }
  }

  private tick = (now: number) => {
    this.frame = 0
    const dt = Math.min(.05, this.lastTime ? (now - this.lastTime) / 1000 : 1 / 60)
    this.lastTime = now
    const k = 1 - Math.pow(.002, dt)          // inertia (frame-rate independent)
    this.mouse.lerp(this.target, k * .9)
    this.presence += (this.presenceTarget - this.presence) * k * .6
    this.speed *= Math.pow(.08, dt)           // motion energy decays in ~1 s
    const u = this.material.uniforms
    u.uVel.value = this.speed
    u.uPresence.value = this.presence
    u.uHover.value = this.state.hover
    this.renderer.render(this.scene, this.camera)
    const settled = this.mouse.distanceTo(this.target) < .0005 && Math.abs(this.presence - this.presenceTarget) < .002 && this.speed < .002
    if (!settled || this.animating) this.wake()
  }

  /** Set while a GSAP tween runs so the loop keeps drawing. */
  animating = false

  dispose() {
    cancelAnimationFrame(this.frame)
    this.material.dispose(); this.texture.dispose()
    this.renderer.dispose(); this.renderer.forceContextLoss()
  }
}
