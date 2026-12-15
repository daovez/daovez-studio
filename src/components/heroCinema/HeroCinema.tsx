import { useEffect, useRef } from 'react'
import type { FractalGlass } from './fractalGlass'

/** Only the artwork moves; the copy and navigation remain still. */
export default function HeroCinema() {
  const artwork = useRef<HTMLDivElement>(null)
  const photo = useRef<HTMLImageElement>(null)
  const glassCanvas = useRef<HTMLCanvasElement>(null)
  const ambient = useRef<HTMLDivElement>(null)
  const glassRef = useRef<FractalGlass | null>(null)

  // Fractal glass (desktop, fine pointer, motion allowed, WebGL): the photo is shown behind a reeded glass that
  // reacts to the cursor. Elsewhere the static photograph stays as it is.
  useEffect(() => {
    const element = artwork.current, img = photo.current, canvas = glassCanvas.current
    const hero = element?.closest('section')
    if (!element || !img || !canvas || !hero) return
    const capable = window.matchMedia('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine) and (min-width: 1024px)')
    if (!capable.matches) return
    let disposed = false
    let cleanup = () => {}
    const ready = img.complete && img.naturalWidth ? Promise.resolve() : new Promise(resolve => img.addEventListener('load', resolve, { once: true }))
    Promise.all([ready, import('./fractalGlass'), import('gsap')]).then(([, { FractalGlass }, { gsap }]) => {
      if (disposed) return
      // Texture from the exact file the browser chose (srcset), already decoded.
      const source = new Image()
      source.src = img.currentSrc || img.src
      return source.decode().then(() => {
        if (disposed) return
        const glass = FractalGlass.create(canvas, source)
        if (!glass) return
        const positionX = () => (parseFloat(getComputedStyle(img).objectPosition) || 100) / 100
        glass.resize(positionX())
        element.classList.add('has-glass')
        glassRef.current = glass
        let inside = false
        const reveal = (to: number) => gsap.to(glass.state, {
          hover: to, duration: to ? 1.1 : 1.6, ease: to ? 'power2.out' : 'power2.inOut', overwrite: true,
          onStart: () => { glass.animating = true; glass.wake() },
          onComplete: () => { glass.animating = false },
        })
        const move = (event: PointerEvent) => {
          if (event.pointerType !== 'mouse') return
          glass.pointer(event.clientX, event.clientY)
          const r = canvas.getBoundingClientRect()
          const over = event.clientX >= r.left && event.clientX <= r.right && event.clientY >= r.top && event.clientY <= r.bottom
          if (over !== inside) { inside = over; reveal(over ? 1 : 0) }
        }
        const leave = () => { glass.leave(); if (inside) { inside = false; reveal(0) } }
        const resizeObserver = new ResizeObserver(() => glass.resize(positionX()))
        const visibility = new IntersectionObserver(([entry]) => glass.setVisible(entry.isIntersecting))
        hero.addEventListener('pointermove', move)
        hero.addEventListener('pointerleave', leave)
        resizeObserver.observe(canvas)
        visibility.observe(canvas)
        cleanup = () => {
          hero.removeEventListener('pointermove', move)
          hero.removeEventListener('pointerleave', leave)
          resizeObserver.disconnect()
          visibility.disconnect()
          gsap.killTweensOf(glass.state)
          element.classList.remove('has-glass')
          glassRef.current = null
          glass.dispose()
        }
      })
    }).catch(() => { /* static photograph */ })
    return () => { disposed = true; cleanup() }
  }, [])

  // Dynamic ambient light + depth parallax. A wide, warm light drifts towards the cursor with inertia and returns
  // to its resting place (upper right, like a window) when the cursor leaves. The page background gets it through a
  // CSS radial layer; the photograph through the fractal-glass shader with the same falloff, so both meet seamlessly.
  useEffect(() => {
    const element = artwork.current, layer = ambient.current
    const hero = element?.closest('section')
    if (!element || !layer || !hero) return
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine) and (min-width: 1024px)')
    const RADIUS = 560, STRENGTH = .26, PARALLAX = 5
    const rest = () => { const r = hero!.getBoundingClientRect(); return { x: r.width * .74, y: r.height * .18 } }
    let target = rest(), nx = 0, ny = 0, tx = 0, ty = 0, strength = 0, strengthTarget = 0
    const light = { ...target }
    let frame = 0, last = 0

    function draw() {
      hero!.style.setProperty('--ambient-x', `${light.x.toFixed(1)}px`)
      hero!.style.setProperty('--ambient-y', `${light.y.toFixed(1)}px`)
      hero!.style.setProperty('--ambient-a', strength.toFixed(3))
      element!.style.setProperty('--photo-x', `${(nx * PARALLAX).toFixed(2)}px`)
      element!.style.setProperty('--photo-y', `${(ny * PARALLAX * .6).toFixed(2)}px`)
      const glass = glassRef.current
      if (glass) {
        const h = hero!.getBoundingClientRect(), c = element!.getBoundingClientRect()
        glass.setLight(light.x - (c.left - h.left), light.y - (c.top - h.top), RADIUS, strength)
      }
    }
    function tick(now: number) {
      frame = 0
      const dt = Math.min(.05, last ? (now - last) / 1000 : 1 / 60)
      last = now
      const k = 1 - Math.pow(.12, dt)              // slow, cinematic inertia
      light.x += (target.x - light.x) * k; light.y += (target.y - light.y) * k
      nx += (tx - nx) * k * 1.4; ny += (ty - ny) * k * 1.4
      strength += (strengthTarget - strength) * (1 - Math.pow(.05, dt))
      draw()
      const settled = Math.abs(target.x - light.x) < .3 && Math.abs(target.y - light.y) < .3 && Math.abs(tx - nx) < .002 && Math.abs(ty - ny) < .002 && Math.abs(strengthTarget - strength) < .002
      if (settled) last = 0
      else frame = requestAnimationFrame(tick)
    }
    const wake = () => { if (!frame) frame = requestAnimationFrame(tick) }
    function move(event: PointerEvent) {
      if (event.pointerType !== 'mouse') return
      const bounds = hero!.getBoundingClientRect()
      const px = event.clientX - bounds.left, py = event.clientY - bounds.top
      // The light leans towards the cursor rather than sitting on it: never a flashlight.
      const home = rest()
      target = { x: home.x + (px - home.x) * .55, y: home.y + (py - home.y) * .45 }
      tx = -Math.max(-1, Math.min(1, px / bounds.width * 2 - 1))
      ty = -Math.max(-1, Math.min(1, py / bounds.height * 2 - 1))
      wake()
    }
    function reset() { target = rest(); tx = 0; ty = 0; wake() }
    function enable() {
      if (!motion.matches) return
      strengthTarget = STRENGTH
      layer!.classList.add('is-on')
      hero!.addEventListener('pointermove', move)
      hero!.addEventListener('pointerleave', reset)
      window.addEventListener('resize', reset)
      wake()
    }
    function disable() {
      hero!.removeEventListener('pointermove', move)
      hero!.removeEventListener('pointerleave', reset)
      window.removeEventListener('resize', reset)
      cancelAnimationFrame(frame); frame = 0
      strength = strengthTarget = 0; nx = ny = tx = ty = 0
      layer!.classList.remove('is-on')
      draw()
    }
    const sync = () => { disable(); enable() }
    enable()
    motion.addEventListener('change', sync)
    // The glass loads lazily: hand it the current light once it exists.
    const poll = window.setInterval(() => { if (glassRef.current) { draw(); window.clearInterval(poll) } }, 250)
    return () => { window.clearInterval(poll); motion.removeEventListener('change', sync); disable() }
  }, [])

  return (
    <>
    <div ref={ambient} className="home-ambient-light" aria-hidden="true" />
    <div ref={artwork} className="home-editorial-artwork" aria-hidden="true">
      {/* Photograph only (no baked UI); its background is already the brand sand (#D9D0C4) and fades out left and bottom. */}
      <picture>
        <source type="image/avif" srcSet="/images/home/hero-persona-portatil-768.avif 768w, /images/home/hero-persona-portatil-1152.avif 1152w, /images/home/hero-persona-portatil-1728.avif 1728w" sizes="(min-width: 1024px) 70vw, 100vw" />
        <img ref={photo} src="/images/home/hero-persona-portatil-1152.webp"
          srcSet="/images/home/hero-persona-portatil-768.webp 768w, /images/home/hero-persona-portatil-1152.webp 1152w, /images/home/hero-persona-portatil-1728.webp 1728w"
          sizes="(min-width: 1024px) 70vw, 100vw" width={1152} height={941}
          alt="" fetchPriority="high" loading="eager" decoding="async" />
      </picture>
      <canvas ref={glassCanvas} className="home-editorial-glass" />
    </div>
    </>
  )
}
