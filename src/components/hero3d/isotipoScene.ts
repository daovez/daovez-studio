/* Escena 3D del isotipo de daovez studio: placa de cristal translúcido con la «d» y la estrella.
   Se carga bajo demanda (import dinámico) para no penalizar la carga inicial del home. */
import {
  ACESFilmicToneMapping, CanvasTexture, Color, DirectionalLight, ExtrudeGeometry, Group, Mesh, MeshPhysicalMaterial,
  PerspectiveCamera, PlaneGeometry, PMREMGenerator, PointLight, Scene, Shape, ShaderMaterial, SRGBColorSpace, Sprite,
  SpriteMaterial, WebGLRenderer, type BufferGeometry, type Material, type Path,
} from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { gsap } from 'gsap'

export type IsotipoOptions = {
  canvas: HTMLCanvasElement
  /** Elemento que escucha el cursor (el hero completo) */
  pointerTarget: HTMLElement
  /** Calidad reducida para móviles y tablets */
  lite: boolean
  /** Se llama si el dispositivo no mantiene una tasa de fotogramas suficiente */
  onSlow: () => void
}

/* El isotipo se dibuja en coordenadas del PNG original (800 × 924 px, eje y hacia abajo)
   y se convierte a unidades de escena centradas en la placa. */
const CX = 379
const CY = 462
const UNIT = 100
const px = (x: number) => (x - CX) / UNIT
const py = (y: number) => -(y - CY) / UNIT

function moveTo(path: Path, x: number, y: number) { path.moveTo(px(x), py(y)) }
function lineTo(path: Path, x: number, y: number) { path.lineTo(px(x), py(y)) }
function curveTo(path: Path, ...p: [number, number, number, number, number, number]) {
  path.bezierCurveTo(px(p[0]), py(p[1]), px(p[2]), py(p[3]), px(p[4]), py(p[5]))
}

function letterShape() {
  const d = new Shape()
  moveTo(d, 440, 198)
  lineTo(d, 519, 182)
  lineTo(d, 519, 687)
  curveTo(d, 470, 700, 420, 706, 372, 706)
  curveTo(d, 270, 706, 207, 632, 207, 522)
  curveTo(d, 207, 420, 272, 348, 362, 348)
  curveTo(d, 398, 348, 422, 354, 440, 362)
  lineTo(d, 440, 198)
  const counter = new Shape()
  moveTo(counter, 440, 428)
  curveTo(counter, 418, 414, 396, 405, 372, 405)
  curveTo(counter, 320, 405, 288, 455, 288, 521)
  curveTo(counter, 288, 592, 326, 637, 382, 637)
  curveTo(counter, 406, 637, 426, 634, 440, 631)
  lineTo(counter, 440, 428)
  d.holes.push(counter)
  return d
}

function starShape() {
  const s = new Shape()
  const [x, y, r, k] = [612, 250, 100, 10]
  moveTo(s, x, y - r)
  s.quadraticCurveTo(px(x + k), py(y - k), px(x + r), py(y))
  s.quadraticCurveTo(px(x + k), py(y + k), px(x), py(y + r))
  s.quadraticCurveTo(px(x - k), py(y + k), px(x - r), py(y))
  s.quadraticCurveTo(px(x - k), py(y - k), px(x), py(y - r))
  return s
}

function roundedRect(width: number, height: number, radius: number) {
  const s = new Shape()
  const [w, h, r] = [width / 2, height / 2, radius]
  s.moveTo(-w + r, -h)
  s.lineTo(w - r, -h)
  s.quadraticCurveTo(w, -h, w, -h + r)
  s.lineTo(w, h - r)
  s.quadraticCurveTo(w, h, w - r, h)
  s.lineTo(-w + r, h)
  s.quadraticCurveTo(-w, h, -w, h - r)
  s.lineTo(-w, -h + r)
  s.quadraticCurveTo(-w, -h, -w + r, -h)
  return s
}

/* Núcleo luminoso detrás del cristal: borde con el degradado corporativo
   (azul, violeta, magenta y naranja) y centro negro, como el icono original. */
const coreVertex = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`
const coreFragment = /* glsl */ `
  uniform float uIntensity;
  uniform float uTime;
  uniform vec2 uSize;
  varying vec2 vUv;
  float roundedBox(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
  void main() {
    vec2 p = (vUv - 0.5) * uSize;
    float d = roundedBox(p, uSize * 0.5 - 0.35, 1.9);
    float angle = atan(p.y, p.x) + sin(uTime * 0.18) * 0.3;
    // Cada color domina un lado, como en el icono: azul a la izquierda, violeta arriba,
    // magenta a la derecha y naranja en la esquina inferior derecha
    float wBlue = pow(0.5 + 0.5 * cos(angle - 3.14159), 5.0);
    float wViolet = pow(0.5 + 0.5 * cos(angle - 1.5708), 5.0) + pow(0.5 + 0.5 * cos(angle + 2.2), 6.0) * 0.8;
    float wMagenta = pow(0.5 + 0.5 * cos(angle), 6.0) + pow(0.5 + 0.5 * cos(angle + 1.5708), 7.0) * 0.6;
    float wOrange = pow(0.5 + 0.5 * cos(angle + 0.8), 8.0) * 2.4;
    vec3 col = (vec3(0.14, 0.10, 1.0) * wBlue + vec3(0.50, 0.04, 1.0) * wViolet + vec3(0.90, 0.06, 0.52) * wMagenta + vec3(1.0, 0.48, 0.02) * wOrange)
      / (wBlue + wViolet + wMagenta + wOrange + 0.0001);
    float rim = smoothstep(-1.7, -0.05, d) * (1.0 - smoothstep(-0.05, 0.25, d));
    rim *= rim;
    float alpha = rim * uIntensity;
    gl_FragColor = vec4(col * alpha * 0.95, 1.0);
  }
`

function haloTexture() {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  g.addColorStop(0, 'rgba(255,255,255,.9)')
  g.addColorStop(.18, 'rgba(236,214,255,.45)')
  g.addColorStop(.5, 'rgba(170,80,255,.12)')
  g.addColorStop(1, 'rgba(120,0,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

export function createIsotipoScene({ canvas, pointerTarget, lite, onSlow }: IsotipoOptions) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lite ? 1.5 : 2))
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  renderer.outputColorSpace = SRGBColorSpace
  renderer.setClearColor(0x000000, 0)

  const scene = new Scene()
  const pmrem = new PMREMGenerator(renderer)
  const environment = pmrem.fromScene(new RoomEnvironment(), .04).texture
  scene.environment = environment
  scene.environmentIntensity = .55

  const camera = new PerspectiveCamera(26, 1, .1, 100)
  camera.position.set(0, 0, 31)

  const curveSegments = lite ? 14 : 28
  const disposables: (BufferGeometry | Material | { dispose: () => void })[] = [environment, pmrem]

  /* Placa de cristal */
  const bodyGeometry = new ExtrudeGeometry(roundedRect(7.1, 8.7, 2.05), {
    depth: .7, bevelEnabled: true, bevelThickness: .3, bevelSize: .3, bevelSegments: lite ? 5 : 10, curveSegments,
  })
  bodyGeometry.translate(0, 0, -.35)
  const glass = new MeshPhysicalMaterial({
    color: 0xffffff, transmission: 1, thickness: 1.4, roughness: .16, ior: 1.42, metalness: 0,
    clearcoat: 1, clearcoatRoughness: .06, specularIntensity: 1, iridescence: .35, iridescenceIOR: 1.3,
    attenuationColor: new Color(0x8a5cff), attenuationDistance: 6, envMapIntensity: 1.1,
  })
  const body = new Mesh(bodyGeometry, glass)

  /* Núcleo luminoso */
  const coreMaterial = new ShaderMaterial({
    vertexShader: coreVertex, fragmentShader: coreFragment,
    uniforms: { uIntensity: { value: 0 }, uTime: { value: 0 }, uSize: { value: [7.2, 8.8] } },
  })
  const core = new Mesh(new PlaneGeometry(7.2, 8.8), coreMaterial)
  core.position.z = -1.05

  /* «d» y estrella */
  const letterGeometry = new ExtrudeGeometry(letterShape(), {
    depth: .42, bevelEnabled: true, bevelThickness: .06, bevelSize: .05, bevelSegments: 3, curveSegments,
  })
  letterGeometry.translate(0, 0, .2)
  const letterMaterial = new MeshPhysicalMaterial({
    color: 0xf6f4ff, roughness: .24, metalness: 0, clearcoat: 1, clearcoatRoughness: .1,
    emissive: new Color(0xffffff), emissiveIntensity: .12,
  })
  const letter = new Mesh(letterGeometry, letterMaterial)

  const starGeometry = new ExtrudeGeometry(starShape(), {
    depth: .18, bevelEnabled: true, bevelThickness: .04, bevelSize: .03, bevelSegments: 2, curveSegments,
  })
  starGeometry.center()
  const starMaterial = new MeshPhysicalMaterial({ color: 0xffffff, emissive: new Color(0xffffff), emissiveIntensity: 1.6, roughness: .3 })
  const star = new Mesh(starGeometry, starMaterial)
  const starPivot = new Group()
  starPivot.position.set(px(612), py(250), .5)
  starPivot.add(star)
  const halo = new Sprite(new SpriteMaterial({ map: haloTexture(), transparent: true, depthWrite: false, opacity: 0 }))
  halo.scale.setScalar(3.4)
  halo.position.z = -.05
  starPivot.add(halo)

  const isotipo = new Group()
  isotipo.add(core, body, letter, starPivot)
  const rig = new Group()
  rig.add(isotipo)
  scene.add(rig)
  disposables.push(bodyGeometry, glass, coreMaterial, core.geometry, letterGeometry, letterMaterial, starGeometry, starMaterial, halo.material, halo.material.map!)

  /* Iluminación: luz principal que sigue levemente al cursor y tres luces de color en órbita lenta */
  const key = new DirectionalLight(0xffffff, 0)
  key.position.set(4, 6, 10)
  scene.add(key)
  const orbiters = [
    { light: new PointLight(0x3a22ff, 0, 0, 2), phase: Math.PI * .95, target: 70 },
    { light: new PointLight(0xd400ff, 0, 0, 2), phase: Math.PI * .35, target: 55 },
    { light: new PointLight(0xff7a00, 0, 0, 2), phase: Math.PI * 1.65, target: 60 },
  ]
  for (const { light } of orbiters) scene.add(light)

  /* Entrada cinematográfica */
  const intro = { light: 0 }
  const timeline = gsap.timeline({ defaults: { ease: 'expo.out' } })
  timeline
    .fromTo(canvas, { opacity: 0 }, { opacity: 1, duration: 1.4, ease: 'power2.out' }, 0)
    .fromTo(rig.position, { z: -9, y: -.6 }, { z: 0, y: 0, duration: 2.8 }, 0)
    .fromTo(rig.rotation, { y: -1.05, x: .32 }, { y: 0, x: 0, duration: 3.2 }, 0)
    .fromTo(intro, { light: 0 }, { light: 1, duration: 2.6, ease: 'power2.inOut' }, .2)
    .fromTo(coreMaterial.uniforms.uIntensity, { value: 0 }, { value: 1, duration: 2.4, ease: 'power2.inOut' }, .5)
    .fromTo(star.scale, { x: .01, y: .01, z: .01 }, { x: 1, y: 1, z: 1, duration: 1.6 }, 1.5)
    .fromTo(star.rotation, { z: -Math.PI / 2 }, { z: 0, duration: 2 }, 1.5)
    .fromTo(halo.material, { opacity: 0 }, { opacity: .55, duration: 1.8, ease: 'power2.out' }, 1.7)

  /* Reacción al cursor */
  const pointer = { x: 0, y: 0 }
  const tilt = { x: 0, y: 0 }
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
  function onPointerMove(event: PointerEvent) {
    if (lite || !finePointer.matches) return
    const box = pointerTarget.getBoundingClientRect()
    pointer.x = ((event.clientX - box.left) / box.width - .5) * 2
    pointer.y = ((event.clientY - box.top) / box.height - .5) * 2
  }
  function onPointerLeave() { pointer.x = 0; pointer.y = 0 }
  pointerTarget.addEventListener('pointermove', onPointerMove, { passive: true })
  pointerTarget.addEventListener('pointerleave', onPointerLeave)

  /* Tamaño */
  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas
    if (!width || !height) return
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
  }
  const resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(canvas)
  resize()

  /* Bucle de render: se detiene fuera de pantalla o con la pestaña oculta */
  let frame = 0
  let visible = true
  let last = performance.now()
  let elapsed = 0
  const samples: number[] = []
  let watching = true

  function render(now: number) {
    frame = requestAnimationFrame(render)
    const dt = Math.min((now - last) / 1000, .1)
    last = now
    elapsed += dt

    if (watching && elapsed > 1.2) {
      samples.push(dt)
      if (samples.length === 90) {
        watching = false
        const sorted = [...samples].sort((a, b) => a - b)
        if (sorted[45] > 1 / 24) { onSlow(); return }
      }
    }

    const ease = 1 - Math.exp(-dt * 2.6)
    tilt.x += (pointer.y * .14 - tilt.x) * ease
    tilt.y += (pointer.x * .22 - tilt.y) * ease
    isotipo.rotation.y = Math.sin(elapsed * .16) * .26 + tilt.y
    isotipo.rotation.x = Math.sin(elapsed * .11 + 1) * .05 + tilt.x
    isotipo.position.y = Math.sin(elapsed * .5) * .08

    key.intensity = 2.2 * intro.light
    key.position.set(4 + pointer.x * 5, 6 - pointer.y * 4, 10)
    orbiters.forEach(({ light, phase, target }, i) => {
      const angle = phase + elapsed * (.16 + i * .03)
      light.position.set(Math.cos(angle) * 7.5, Math.sin(angle) * 6, 4.5 + Math.sin(angle * .7) * 1.5)
      light.intensity = target * intro.light
    })
    coreMaterial.uniforms.uTime.value = elapsed
    star.rotation.y = Math.sin(elapsed * .4) * .25

    renderer.render(scene, camera)
  }
  function start() {
    if (frame || !visible || document.hidden) return
    last = performance.now()
    frame = requestAnimationFrame(render)
  }
  function stop() {
    cancelAnimationFrame(frame)
    frame = 0
  }
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) start(); else stop()
  })
  intersection.observe(canvas)
  function onVisibility() { if (document.hidden) stop(); else start() }
  document.addEventListener('visibilitychange', onVisibility)
  start()

  return function dispose() {
    stop()
    timeline.kill()
    intersection.disconnect()
    resizeObserver.disconnect()
    document.removeEventListener('visibilitychange', onVisibility)
    pointerTarget.removeEventListener('pointermove', onPointerMove)
    pointerTarget.removeEventListener('pointerleave', onPointerLeave)
    for (const item of disposables) item.dispose()
    renderer.dispose()
  }
}
