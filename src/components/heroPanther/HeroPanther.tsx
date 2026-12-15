import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { HERO_PANTHER_STILL, HERO_PANTHER_VIDEO, PARALLAX_DEPTH } from './heroMedia'

function prefersStill() {
  const nav = navigator as Navigator & { connection?: { saveData?: boolean } }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches || Boolean(nav.connection?.saveData)
}

/* Capas del hero: luz lateral muy tenue y pantera (vídeo o imagen), con parallax según el cursor */
export default function HeroPanther() {
  const light = useRef<HTMLDivElement>(null)
  const panther = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const [still] = useState(() => !HERO_PANTHER_VIDEO || prefersStill())

  /* Parallax con GSAP: solo con ratón, en pantallas amplias y sin movimiento reducido */
  useEffect(() => {
    const layers = [light.current, panther.current]
    const hero = layers[0]?.closest<HTMLElement>('.hero')
    if (!hero || layers.some(layer => !layer)) return
    const allowed = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1024px) and (prefers-reduced-motion: no-preference)')
    // La luz se desplaza en sentido contrario a la pantera para dar profundidad
    const depths = [-PARALLAX_DEPTH.light, PARALLAX_DEPTH.panther]
    let cleanup: (() => void) | undefined
    let cancelled = false

    async function enable() {
      const { gsap } = await import('gsap')
      if (cancelled || !allowed.matches) return
      const movers = layers.map(layer => ({
        x: gsap.quickTo(layer, 'x', { duration: 1.1, ease: 'power3.out' }),
        y: gsap.quickTo(layer, 'y', { duration: 1.1, ease: 'power3.out' }),
      }))
      const move = (event: PointerEvent) => {
        const box = hero!.getBoundingClientRect()
        const nx = ((event.clientX - box.left) / box.width - .5) * 2
        const ny = ((event.clientY - box.top) / box.height - .5) * 2
        movers.forEach((mover, i) => {
          mover.x(-nx * depths[i])
          mover.y(-ny * depths[i] * .6)
        })
      }
      // Al salir del hero cada capa vuelve despacio a su posición original
      const leave = () => gsap.to(layers, { x: 0, y: 0, duration: 1.8, ease: 'power2.out', overwrite: true })
      hero!.addEventListener('pointermove', move, { passive: true })
      hero!.addEventListener('pointerleave', leave)
      cleanup = () => {
        hero!.removeEventListener('pointermove', move)
        hero!.removeEventListener('pointerleave', leave)
        gsap.killTweensOf(layers)
        gsap.set(layers, { clearProps: 'transform' })
      }
    }
    const onChange = () => {
      cleanup?.()
      cleanup = undefined
      if (allowed.matches) void enable()
    }
    onChange()
    allowed.addEventListener('change', onChange)
    return () => {
      cancelled = true
      allowed.removeEventListener('change', onChange)
      cleanup?.()
    }
  }, [])

  /* El vídeo solo se reproduce mientras el hero está visible y la pestaña activa */
  useEffect(() => {
    const element = video.current
    if (!element) return
    let visible = true
    const sync = () => {
      if (visible && !document.hidden) void element.play().catch(() => {})
      else element.pause()
    }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync() })
    observer.observe(element)
    document.addEventListener('visibilitychange', sync)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])

  return (
    <div className="hero-panther" aria-hidden="true">
      <div ref={light} className="hero-panther-layer hero-panther-layer--light" />
      <div ref={panther} className="hero-panther-layer">
        <div className="hero-panther-media" style={{ '--panther-position': HERO_PANTHER_VIDEO?.position ?? HERO_PANTHER_STILL.position } as CSSProperties}>
          {HERO_PANTHER_VIDEO && !still ? (
            <video ref={video} autoPlay muted loop playsInline preload="auto" poster={HERO_PANTHER_VIDEO.poster} tabIndex={-1} disablePictureInPicture disableRemotePlayback>
              <source src={HERO_PANTHER_VIDEO.webm} type="video/webm" />
              <source src={HERO_PANTHER_VIDEO.mp4} type="video/mp4" />
            </video>
          ) : HERO_PANTHER_VIDEO ? (
            <img src={HERO_PANTHER_VIDEO.poster} alt="" fetchPriority="high" decoding="async" />
          ) : (
            <img src={HERO_PANTHER_STILL.src} srcSet={HERO_PANTHER_STILL.srcSet} sizes="(max-width: 1023px) 100vw, 50vw" width={HERO_PANTHER_STILL.width} height={HERO_PANTHER_STILL.height} alt="" fetchPriority="high" decoding="async" />
          )}
        </div>
      </div>
    </div>
  )
}
