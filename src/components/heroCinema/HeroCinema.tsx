import { useEffect, useRef } from 'react'

/** Only the artwork moves; the copy and navigation remain still. */
export default function HeroCinema() {
  const artwork = useRef<HTMLDivElement>(null)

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
        <img src="/images/home/hero-persona-portatil-1152.webp"
          srcSet="/images/home/hero-persona-portatil-768.webp 768w, /images/home/hero-persona-portatil-1152.webp 1152w, /images/home/hero-persona-portatil-1728.webp 1728w"
          sizes="(min-width: 1024px) 70vw, 100vw" width={1152} height={941}
          alt="" fetchPriority="high" loading="eager" decoding="async" />
      </picture>
    </div>
  )
}
