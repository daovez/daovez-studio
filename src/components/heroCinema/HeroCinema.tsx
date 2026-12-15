import { useEffect, useRef } from 'react'

/** Only the artwork moves; the copy and navigation remain still. */
export default function HeroCinema() {
  const artwork = useRef<HTMLDivElement>(null)
  const photo = useRef<HTMLImageElement>(null)
  const glassCanvas = useRef<HTMLCanvasElement>(null)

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
          glass.dispose()
        }
      })
    }).catch(() => { /* static photograph */ })
    return () => { disposed = true; cleanup() }
  }, [])

  useEffect(() => {
    const element = artwork.current
    const hero = element?.closest('section')
    if (!element || !hero) return
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine) and (min-width: 1024px)')
    let frame = 0
    let x = 0
    let y = 0
    function update() {
      frame = 0
      element!.style.setProperty('--photo-x', `${x}px`)
      element!.style.setProperty('--photo-y', `${y}px`)
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(update) }
    function move(event: PointerEvent) {
      if (!motion.matches || event.pointerType !== 'mouse') return
      const bounds = hero!.getBoundingClientRect()
      x = ((event.clientX - bounds.left) / bounds.width - .5) * 6
      y = ((event.clientY - bounds.top) / bounds.height - .5) * 4
      schedule()
    }
    function reset() { x = 0; y = 0; schedule() }
    hero.addEventListener('pointermove', move)
    hero.addEventListener('pointerleave', reset)
    motion.addEventListener('change', reset)
    return () => {
      cancelAnimationFrame(frame)
      hero.removeEventListener('pointermove', move)
      hero.removeEventListener('pointerleave', reset)
      motion.removeEventListener('change', reset)
    }
  }, [])

  return (
    <div ref={artwork} className="home-editorial-artwork" aria-hidden="true">
      {/* Photograph only (no baked UI); its background is already the brand sand (#D8C8B2) and fades out left and bottom. */}
      <picture>
        <source type="image/avif" srcSet="/images/home/hero-persona-portatil-768.avif 768w, /images/home/hero-persona-portatil-1152.avif 1152w, /images/home/hero-persona-portatil-1728.avif 1728w" sizes="(min-width: 1024px) 70vw, 100vw" />
        <img ref={photo} src="/images/home/hero-persona-portatil-1152.webp"
          srcSet="/images/home/hero-persona-portatil-768.webp 768w, /images/home/hero-persona-portatil-1152.webp 1152w, /images/home/hero-persona-portatil-1728.webp 1728w"
          sizes="(min-width: 1024px) 70vw, 100vw" width={1152} height={941}
          alt="" fetchPriority="high" loading="eager" decoding="async" />
      </picture>
      <canvas ref={glassCanvas} className="home-editorial-glass" />
    </div>
  )
}
