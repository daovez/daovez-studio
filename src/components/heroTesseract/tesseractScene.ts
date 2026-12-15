import { designColor } from '../../designTokens'
import {
  BoxGeometry, BufferGeometry, Color, Float32BufferAttribute, Group,
  LineBasicMaterial, LineSegments, Mesh, MeshBasicMaterial,
  OrthographicCamera, Scene, SRGBColorSpace, WebGLRenderer,
} from 'three'

/** 16 vertices and 32 edges: two nested cubes and eight corresponding links. */
export function createTesseractScene(canvas: HTMLCanvasElement, stage: HTMLElement) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' })
  renderer.outputColorSpace = SRGBColorSpace
  renderer.setClearColor(designColor('secondary-bg'), 0)
  const scene = new Scene()
  const camera = new OrthographicCamera(-3.3, 3.3, 3.3, -3.3, .1, 30)
  camera.position.z = 10
  const rig = new Group()
  const object = new Group()
  rig.add(object)
  scene.add(rig)
  const palette = [designColor('steel'), designColor('steel'), designColor('steel'), designColor('steel')].map(hex => new Color(hex))
  const vertices = Array.from({ length: 16 }, (_, i) => {
    const size = i < 8 ? 1.45 : .66
    return [0, 1, 2].map(bit => (i >> bit & 1 ? size : -size))
  })
  const geometries: BufferGeometry[] = []
  const materials: (LineBasicMaterial | MeshBasicMaterial)[] = []
  const edgeGroups: [number, number][][] = [[], [], []]
  for (let i = 0; i < 16; i++) {
    for (let bit = 0; bit < 4; bit++) {
      const j = i ^ (1 << bit)
      if (i < j) edgeGroups[bit === 3 ? 2 : i < 8 ? 0 : 1].push([i, j])
    }
  }
  edgeGroups.forEach((edges, group) => {
    const positions: number[] = []
    const colors: number[] = []
    edges.forEach(([a, b]) => {
      for (const index of [a, b]) {
        const vertex = vertices[index]
        positions.push(...vertex)
        const amount = (vertex[0] / (index < 8 ? 1.45 : .66) + 1) / 2
        const top = palette[0].clone().lerp(palette[1], amount)
        const bottom = palette[2].clone().lerp(palette[3], amount)
        const color = bottom.lerp(top, (vertex[1] / (index < 8 ? 1.45 : .66) + 1) / 2)
        colors.push(color.r, color.g, color.b)
      }
    })
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
    geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
    const material = new LineBasicMaterial({ vertexColors: true, transparent: true, opacity: [.76, .9, .32][group], depthWrite: false })
    object.add(new LineSegments(geometry, material))
    geometries.push(geometry)
    materials.push(material)
  })
  // Almost invisible internal volume adds depth without textures or postprocessing.
  const coreGeometry = new BoxGeometry(1.32, 1.32, 1.32)
  const coreMaterial = new MeshBasicMaterial({ color: designColor('steel'), transparent: true, opacity: .025, depthWrite: false })
  object.add(new Mesh(coreGeometry, coreMaterial))
  geometries.push(coreGeometry)
  materials.push(coreMaterial)

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)')
  const compact = window.matchMedia('(max-width: 1023px)')
  const pointer = { x: 0, y: 0 }
  const tilt = { x: 0, y: 0 }
  let visible = false
  let lost = false
  let disposed = false
  let frame = 0
  let elapsed = 0
  let last = performance.now()
  let painted = 0

  function draw(dt = 0) {
    const damping = 1 - Math.exp(-dt * 2.4)
    tilt.x += (pointer.y * .055 - tilt.x) * damping
    tilt.y += (pointer.x * .08 - tilt.y) * damping
    // Independent automatic spin and pointer rig: leaving never resets rotation.
    object.rotation.set(.38 + elapsed * .065, -.5 + elapsed * .105, .08)
    rig.rotation.set(tilt.x, tilt.y, 0)
    rig.position.y = Math.sin(elapsed * .45) * .045
    renderer.render(scene, camera)
  }
  function render(now: number) {
    frame = requestAnimationFrame(render)
    const interval = compact.matches ? 1000 / 30 : 1000 / 60
    if (now - painted < interval - 1) return
    const dt = Math.min((now - last) / 1000, .08)
    last = painted = now
    elapsed += dt
    draw(dt)
  }
  function stop() { cancelAnimationFrame(frame); frame = 0 }
  function sync() {
    if (disposed || lost) { stop(); return }
    if (reduced.matches) {
      stop()
      pointer.x = pointer.y = tilt.x = tilt.y = 0
      draw()
    } else if (visible && !document.hidden) {
      if (!frame) { last = painted = performance.now(); frame = requestAnimationFrame(render) }
    } else stop()
  }
  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas
    if (!width || !height || disposed || lost) return
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, compact.matches ? 1.5 : 2))
    renderer.setSize(width, height, false)
    const aspect = width / height
    const half = 3.25
    camera.left = -half * Math.max(1, aspect)
    camera.right = -camera.left
    camera.top = half * Math.max(1, 1 / aspect)
    camera.bottom = -camera.top
    camera.updateProjectionMatrix()
    draw()
  }
  function move(event: PointerEvent) {
    if (reduced.matches || !fine.matches || event.pointerType !== 'mouse') return
    const rect = stage.getBoundingClientRect()
    pointer.x = Math.max(-1, Math.min(1, (event.clientX - rect.left) / rect.width * 2 - 1))
    pointer.y = Math.max(-1, Math.min(1, (event.clientY - rect.top) / rect.height * 2 - 1))
  }
  function leave() { pointer.x = pointer.y = 0 }
  function contextLost(event: Event) { event.preventDefault(); lost = true; stop(); stage.dataset.ready = 'false' }
  function contextRestored() { lost = false; resize(); sync(); stage.dataset.ready = 'true' }
  const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync() })
  observer.observe(stage)
  const sizing = new ResizeObserver(resize)
  sizing.observe(stage)
  stage.addEventListener('pointermove', move, { passive: true })
  stage.addEventListener('pointerleave', leave)
  document.addEventListener('visibilitychange', sync)
  reduced.addEventListener('change', sync)
  canvas.addEventListener('webglcontextlost', contextLost)
  canvas.addEventListener('webglcontextrestored', contextRestored)
  resize()
  sync()

  return () => {
    disposed = true
    stop()
    observer.disconnect()
    sizing.disconnect()
    stage.removeEventListener('pointermove', move)
    stage.removeEventListener('pointerleave', leave)
    document.removeEventListener('visibilitychange', sync)
    reduced.removeEventListener('change', sync)
    canvas.removeEventListener('webglcontextlost', contextLost)
    canvas.removeEventListener('webglcontextrestored', contextRestored)
    geometries.forEach(geometry => geometry.dispose())
    materials.forEach(material => material.dispose())
    renderer.dispose()
  }
}
