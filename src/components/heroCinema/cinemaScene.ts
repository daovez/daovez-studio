import { designColor } from '../../designTokens'
﻿import {
  ACESFilmicToneMapping, AdditiveBlending, AmbientLight, BoxGeometry, CapsuleGeometry,
  Color, ConeGeometry, CylinderGeometry, DirectionalLight, DoubleSide, ExtrudeGeometry,
  FogExp2, Group, LatheGeometry, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  PCFSoftShadowMap, PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial,
  Shape, SphereGeometry, SpotLight, SRGBColorSpace, Vector2, Vector3, WebGLRenderer,
  type BufferGeometry, type Material,
} from 'three'

/** A single physically lit scene: camera parallax naturally separates the planes.
 * No image plates, texture downloads, postprocessing or animation dependencies. */
export function createCinemaScene(canvas: HTMLCanvasElement, stage: HTMLElement, hero: HTMLElement) {
  const compact = window.matchMedia('(max-width: 1023px)')
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)')
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'low-power' })
  renderer.outputColorSpace = SRGBColorSpace
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.15
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFSoftShadowMap
  renderer.setClearColor(0x050506)
  const scene = new Scene()
  scene.background = new Color(designColor('secondary-bg'))
  scene.fog = new FogExp2(designColor('secondary-bg'), .024)
  const camera = new PerspectiveCamera(38, 1, .1, 100)
  const resources = new Set<BufferGeometry | Material>()
  const figures = new Group()
  scene.add(figures)
  const floor = new MeshStandardMaterial({ color: designColor('secondary-bg'), roughness: .48, metalness: .16 })
  const architecture = new MeshStandardMaterial({ color: designColor('secondary-bg'), roughness: .69, metalness: .04 })
  const clothing = new MeshStandardMaterial({ color: designColor('secondary-bg'), roughness: .91, metalness: 0 })
  const trousers = new MeshStandardMaterial({ color: designColor('secondary-bg'), roughness: .88 })
  const skin = new MeshStandardMaterial({ color: designColor('titanium'), roughness: .9 })
  const hair = new MeshStandardMaterial({ color: designColor('secondary-bg'), roughness: .95 })
  resources.add(floor); resources.add(architecture); resources.add(clothing)
  resources.add(trousers); resources.add(skin); resources.add(hair)

  function mesh(geometry: BufferGeometry, material: Material, parent: Group | Scene = scene) {
    resources.add(geometry)
    resources.add(material)
    const item = new Mesh(geometry, material)
    item.castShadow = true
    item.receiveShadow = true
    parent.add(item)
    return item
  }
  const ground = mesh(new PlaneGeometry(65, 65), floor)
  ground.rotation.x = -Math.PI / 2
  ground.position.set(0, -.015, -6)
  ground.castShadow = false

  // Broad steps: the near planes move most under the real perspective camera.
  for (let i = 0; i < 3; i++) {
    const step = mesh(new BoxGeometry(30, .22, 1.2), architecture)
    step.position.set(0, -.13 - i * .22, 7.3 + i * 1.2)
  }
  const lowerFloor = mesh(new PlaneGeometry(65, 22), floor)
  lowerFloor.rotation.x = -Math.PI / 2
  lowerFloor.position.set(0, -.69, 20.1)
  lowerFloor.castShadow = false

  // Deep, unadorned architectural masses disappear naturally into the fog.
  const rear = mesh(new BoxGeometry(34, 16, .6), architecture)
  rear.position.set(1, 7.7, -13)
  const side = mesh(new BoxGeometry(.65, 15, 30), architecture)
  side.position.set(13.5, 7.2, -3)

  // Hand-built letter outlines avoid font downloads and retain real extrusion.
  const a = new Shape()
  a.moveTo(-2.6, 0); a.lineTo(-.52, 6.7); a.lineTo(.65, 6.7)
  a.lineTo(2.7, 0); a.lineTo(1.43, 0); a.lineTo(.95, 1.7)
  a.lineTo(-.84, 1.7); a.lineTo(-1.36, 0); a.closePath()
  const counter = new Shape()
  counter.moveTo(-.48, 2.85); counter.lineTo(.58, 2.85)
  counter.lineTo(.05, 4.77); counter.closePath()
  a.holes.push(counter)
  const i = new Shape()
  i.moveTo(3.35, 0); i.lineTo(4.5, 0); i.lineTo(4.5, 6.7); i.lineTo(3.35, 6.7); i.closePath()
  const face = new MeshBasicMaterial({ color: designColor('porcelain'), toneMapped: false })
  const edge = new MeshStandardMaterial({ color: designColor('steel'), emissive: designColor('steel'), emissiveIntensity: .28, roughness: .36, metalness: .03 })
  resources.add(face); resources.add(edge)
  const letters = new Group()
  letters.position.set(2.4, .04, -3.2)
  scene.add(letters)
  for (const shape of [a, i]) {
    const geometry = new ExtrudeGeometry(shape, { depth: .48, bevelEnabled: true, bevelSize: .035, bevelThickness: .035, bevelSegments: 3, steps: 1, curveSegments: 6 })
    const letter = new Mesh(geometry, [face, edge])
    letter.castShadow = true
    letter.receiveShadow = true
    letters.add(letter)
    resources.add(geometry)
  }

  // Small back-facing observer: continuous rounded surfaces, tailored silhouette.
  const person = new Group()
  person.position.set(-.6, .015, 3.35)
  person.rotation.y = -.13
  figures.add(person)
  const jacket = mesh(new LatheGeometry([
    new Vector2(.175, .84), new Vector2(.18, .9), new Vector2(.15, 1.1),
    new Vector2(.225, 1.35), new Vector2(.18, 1.4), new Vector2(.09, 1.43),
  ], 24), clothing, person)
  jacket.scale.z = .67
  const neck = mesh(new CylinderGeometry(.064, .07, .12, 16), skin, person)
  neck.position.set(0, 1.46, 0)
  const head = mesh(new SphereGeometry(.125, 24, 20), skin, person)
  head.scale.set(.84, 1.17, .94)
  head.position.set(0, 1.61, -.005)
  const hairCap = mesh(new SphereGeometry(.124, 24, 16, 0, Math.PI * 2, 0, Math.PI * .65), hair, person)
  hairCap.scale.set(.86, 1.12, .95)
  hairCap.position.set(0, 1.625, .005)
  for (const direction of [-1, 1]) {
    const leg = mesh(new CylinderGeometry(.077, .055, .8, 16), trousers, person)
    leg.position.set(direction * .09, .44, direction === -1 ? .035 : -.025)
    leg.rotation.z = direction * -.025
    const shoe = mesh(new SphereGeometry(1, 20, 12), trousers, person)
    shoe.scale.set(.067, .055, .145)
    shoe.position.set(direction * .1, .055, -.065)
    const arm = mesh(new CapsuleGeometry(.059, .45, 6, 14), clothing, person)
    arm.position.set(direction * .235, 1.115, .01)
    arm.rotation.z = direction * .09
    const hand = mesh(new SphereGeometry(.055, 16, 12), skin, person)
    hand.scale.y = 1.35
    hand.position.set(direction * .26, .8, .005)
  }

  scene.add(new AmbientLight(designColor('steel'), .18))
  const rim = new DirectionalLight(designColor('steel'), .6)
  rim.position.set(-5, 8, 4)
  scene.add(rim)
  const lights: SpotLight[] = []
  const sources = [new Vector3(1.1, 2.6, -2.55), new Vector3(6.6, 3.4, -2.55)]
  const targets = [new Vector3(-2, 0, 7.6), new Vector3(1.1, -.2, 9.2)]
  sources.forEach((source, index) => {
    const light = new SpotLight(index === 0 ? designColor('steel') : designColor('steel'), index === 0 ? 300 : 360, 32, .44, .75, 1.7)
    light.position.copy(source)
    light.target.position.copy(targets[index])
    light.castShadow = index === 0
    light.shadow.mapSize.set(compact.matches ? 1024 : 2048, compact.matches ? 1024 : 2048)
    light.shadow.bias = -.00012
    light.shadow.normalBias = .018
    light.shadow.camera.near = .2
    light.shadow.camera.far = 35
    scene.add(light, light.target)
    lights.push(light)
  })
  // A soft white emitter close to the letters gives the observer a fine rim.
  const white = new SpotLight(designColor('porcelain'), 140, 28, .6, .9, 1.7)
  white.position.set(3.8, 4, -2)
  white.target.position.copy(person.position)
  scene.add(white, white.target)
  lights.push(white)

  // Two very restrained light volumes. No fog sprites, dust or particle systems.
  const beamMaterial = new ShaderMaterial({
    transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending,
    uniforms: { uColor: { value: new Color(designColor('steel')) }, uStrength: { value: .035 } },
    vertexShader: 'varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: `varying vec2 vUv; uniform vec3 uColor; uniform float uStrength;
      void main(){float side=pow(sin(vUv.x*3.14159265),2.0);
      float endFade=smoothstep(0.0,0.2,vUv.y)*(1.0-smoothstep(0.88,1.0,vUv.y));
      float strength=side*endFade*pow(vUv.y,0.6)*uStrength;
      gl_FragColor=vec4(uColor,strength);}`,
  })
  const volumes: Mesh[] = []
  sources.forEach((source, index) => {
    const material = beamMaterial.clone()
    material.uniforms.uColor.value = new Color(index === 0 ? designColor('steel') : designColor('steel'))
    const target = targets[index]
    const length = source.distanceTo(target)
    const volume = mesh(new ConeGeometry(2.3, length, 32, 1, true), material)
    volume.castShadow = volume.receiveShadow = false
    volume.position.copy(source).add(target).multiplyScalar(.5)
    volume.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), source.clone().sub(target).normalize())
    volumes.push(volume)
  })
  beamMaterial.dispose()

  let disposed = false
  let lost = false
  let visible = false
  let frame = 0
  let time = 0
  let last = performance.now()
  let painted = 0
  const pointer = { x: 0, y: 0 }
  const smoothed = { x: 0, y: 0 }
  const look = new Vector3()
  const initialCamera = new Vector3()
  const initialLook = new Vector3()

  function draw(dt = 0) {
    const blend = 1 - Math.exp(-dt * 1.65)
    smoothed.x += (pointer.x - smoothed.x) * blend
    smoothed.y += (pointer.y - smoothed.y) * blend
    const breathing = reduced.matches ? 0 : Math.sin(time * .17)
    const push = reduced.matches ? 0 : (1 - Math.cos(time * .055)) * .055
    camera.position.copy(initialCamera)
    camera.position.x += smoothed.x * .38
    camera.position.y -= smoothed.y * .2
    camera.position.z -= push
    look.copy(initialLook)
    look.x += smoothed.x * .055
    look.y -= smoothed.y * .035
    camera.lookAt(look)
    lights[0].intensity = 300 * (1 + breathing * .025)
    lights[1].intensity = 360 * (1 - breathing * .02)
    volumes.forEach((volume, index) => {
      const material = volume.material as ShaderMaterial
      material.uniforms.uStrength.value = .035 * (1 + breathing * .035 * (index ? -1 : 1))
    })
    renderer.render(scene, camera)
  }
  function render(now: number) {
    frame = requestAnimationFrame(render)
    // 30 fps on small/coarse devices, 60 fps otherwise; animation uses real time.
    const interval = compact.matches || !fine.matches ? 1000 / 30 : 1000 / 60
    if (now - painted < interval - 1) return
    const dt = Math.min((now - last) / 1000, .08)
    last = painted = now
    time += dt
    draw(dt)
  }
  function stop() { cancelAnimationFrame(frame); frame = 0 }
  function sync() {
    if (disposed || lost) { stop(); return }
    if (reduced.matches) {
      stop()
      pointer.x = pointer.y = smoothed.x = smoothed.y = 0
      if (!document.hidden && visible) draw()
    } else if (visible && !document.hidden) {
      if (!frame) { last = painted = performance.now(); frame = requestAnimationFrame(render) }
    } else stop()
  }
  function resize() {
    const width = canvas.clientWidth, height = canvas.clientHeight
    if (!width || !height || lost || disposed) return
    const mobile = compact.matches
    // Bound the framebuffer rather than allocating a 4K scene on every device.
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.75, 1800 / width))
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.fov = mobile ? 43 : 38
    initialCamera.set(mobile ? 11 : 10, mobile ? 6.4 : 6.8, mobile ? 18 : 17)
    initialLook.set(mobile ? 2 : 1.6, mobile ? 2.2 : 2.1, .1)
    // Narrow portrait framing gets a little more distance instead of cropping AI.
    if (camera.aspect < .85) initialCamera.z += (.85 - camera.aspect) * 10
    camera.updateProjectionMatrix()
    draw()
  }
  function move(event: PointerEvent) {
    if (reduced.matches || !fine.matches || compact.matches || event.pointerType !== 'mouse') return
    const box = hero.getBoundingClientRect()
    pointer.x = Math.max(-1, Math.min(1, (event.clientX - box.left) / box.width * 2 - 1))
    pointer.y = Math.max(-1, Math.min(1, (event.clientY - box.top) / box.height * 2 - 1))
  }
  function leave() { pointer.x = pointer.y = 0 }
  function onPointerMode() { if (!fine.matches || compact.matches) leave(); resize(); sync() }
  function contextLost(event: Event) { event.preventDefault(); lost = true; stop(); stage.dataset.ready = 'false' }
  function contextRestored() { lost = false; resize(); sync(); stage.dataset.ready = 'true' }
  const intersection = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync() })
  intersection.observe(stage)
  const sizing = new ResizeObserver(resize)
  sizing.observe(stage)
  hero.addEventListener('pointermove', move, { passive: true })
  hero.addEventListener('pointerleave', leave)
  document.addEventListener('visibilitychange', sync)
  reduced.addEventListener('change', sync)
  compact.addEventListener('change', onPointerMode)
  fine.addEventListener('change', onPointerMode)
  canvas.addEventListener('webglcontextlost', contextLost)
  canvas.addEventListener('webglcontextrestored', contextRestored)
  resize()
  sync()

  return () => {
    disposed = true
    stop()
    intersection.disconnect()
    sizing.disconnect()
    hero.removeEventListener('pointermove', move)
    hero.removeEventListener('pointerleave', leave)
    document.removeEventListener('visibilitychange', sync)
    reduced.removeEventListener('change', sync)
    compact.removeEventListener('change', onPointerMode)
    fine.removeEventListener('change', onPointerMode)
    canvas.removeEventListener('webglcontextlost', contextLost)
    canvas.removeEventListener('webglcontextrestored', contextRestored)
    lights.forEach(light => { light.shadow.map?.dispose(); light.dispose() })
    resources.forEach(resource => resource.dispose())
    renderer.dispose()
  }
}
