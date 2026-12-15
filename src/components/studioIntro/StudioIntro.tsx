import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { gsap } from 'gsap'
import { AmbientSound } from './ambientSound'
import { LogoParticles, type ParticleState } from './logoParticles'
import type { LiquidSurface } from './liquidSurface'
import './studioIntro.css'

const LOGO_SRC = '/images/brand/daovez-studio-logo.webp'
const SEEN_KEY = 'daovez-intro-seen'

/* Home-page elements revealed when entering the studio. They stay in the DOM (accessible, indexable) and are only
   hidden visually while the intro runs (html.intro-pending, set before first paint in index.html). Pirri (the
   chatbot) is not part of the intro: it rises from the bottom-right corner on its own once the intro is over. */
const hero = {
  artwork: '.home-editorial-artwork',
  title: '.home-hero-title > span',
  copy: '.home-hero-description, .home-hero-actions, .home-hero-areas',
  header: '.site-header',
  brand: '.site-header .header-brand',
  nav: '.site-header > nav',
}

interface Point { x: number; y: number }

/**
 * Opening sequence for DAOVEZ Studio. The logo assembles from particles and then lives on a WebGL "liquid
 * surface" (ripples and edge particles that react to the cursor). "Entrar al estudio" sends a shockwave from the
 * cursor that turns the presentation into the hero while the logo travels to its place in the navigation.
 * Fallbacks: without WebGL, the same sequence on plain DOM/2D canvas; with reduced motion, simple fades.
 * Shown once per session on the home page; can be skipped (button or Esc).
 */
export default function StudioIntro() {
  const [active, setActive] = useState(() => typeof document !== 'undefined' && document.documentElement.classList.contains('intro-pending'))
  const [soundOn, setSoundOn] = useState(false)
  const overlay = useRef<HTMLDivElement>(null)
  const slot = useRef<HTMLDivElement>(null)
  const logo = useRef<HTMLImageElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const glCanvas = useRef<HTMLCanvasElement>(null)
  const enterButton = useRef<HTMLButtonElement>(null)
  const sound = useRef(new AmbientSound())
  const exit = useRef<(origin?: Point | null, fast?: boolean) => void>(() => {})

  useEffect(() => {
    if (!active) return
    const root = document.documentElement
    const app = document.getElementById('root')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    root.classList.add('intro-running')
    try { sessionStorage.setItem(SEEN_KEY, '1') } catch { /* private mode: the intro may show again */ }
    if (app) app.inert = true

    const q = (selector: string) => gsap.utils.toArray<HTMLElement>(selector)
    let particles: LogoParticles | null = null
    let surface: LiquidSurface | null = null
    let coverRadius: ((x: number, y: number) => number) | null = null
    let leaving = false
    let disposed = false
    // Tweened from the first frame, before the logo image is decoded; the particles read it once they exist.
    const pstate: ParticleState = { assemble: 0, disperse: 0, alpha: 0 }
    // Logo visibility once assembled: drives the WebGL logo when available, the DOM image otherwise.
    const reveal = { v: 0 }
    const applyReveal = () => {
      if (surface) surface.state.logo = reveal.v
      else gsap.set(logo.current, { opacity: reveal.v })
    }
    const render = () => { particles?.render(performance.now() / 1000); surface?.render() }

    function logoBox() {
      const r = slot.current!.getBoundingClientRect()
      return { x: r.left, y: r.top, width: r.width, height: r.height }
    }

    // Scene 1 + 2 — logo, claim and actions
    const intro = gsap.timeline()
    const claim = overlay.current!.querySelectorAll('.studio-intro-claim > span')
    const details = overlay.current!.querySelectorAll('.studio-intro-description, .studio-intro-actions')
    if (reduced) {
      intro.fromTo(logo.current, { opacity: 0 }, { opacity: 1, duration: .6, ease: 'none' })
        .fromTo([...claim, ...details], { opacity: 0 }, { opacity: 1, duration: .5, ease: 'none' }, '-=.2')
        .add(() => enterButton.current?.focus({ preventScroll: true }))
    } else {
      gsap.set(logo.current, { opacity: 0 })
      gsap.set(claim, { yPercent: 110 })
      gsap.set(details, { opacity: 0, y: 12 })
      intro.to(pstate, { alpha: 1, duration: .3, ease: 'none' }, .1)
        .to(pstate, { assemble: 1, duration: 2.2, ease: 'power2.inOut' }, .1)
        .to(reveal, { v: 1, duration: .7, ease: 'power1.inOut', onUpdate: applyReveal }, 1.85)
        .to(pstate, { alpha: 0, duration: .7, ease: 'power1.inOut' }, 1.85)
        .to(claim, { yPercent: 0, duration: 1, ease: 'expo.out', stagger: .08 }, 2.2)
        .to(details, { opacity: 1, y: 0, duration: .8, ease: 'power3.out', stagger: .1 }, 2.55)
        .add(() => enterButton.current?.focus({ preventScroll: true }), 2.95)
    }

    let resizeTimer = 0
    const onResize = () => {
      window.clearTimeout(resizeTimer)
      resizeTimer = window.setTimeout(() => { if (leaving) return; particles?.layout(logoBox()); surface?.layout(logoBox()) }, 120)
    }
    const onPointer = (event: PointerEvent) => surface?.pointer(event.clientX, event.clientY)
    const onLeave = () => surface?.leave()
    const overlayEl = overlay.current!

    if (!reduced) {
      const image = new Image()
      image.decoding = 'async'
      image.src = LOGO_SRC
      const liquid = import('./liquidSurface').then(module => module.LiquidSurface).catch(() => null)
      Promise.all([image.decode().catch(() => undefined), liquid]).then(([, Liquid]) => {
        if (disposed || leaving || !canvas.current) return
        particles = new LogoParticles(canvas.current, image, pstate)
        particles.layout(logoBox())
        if (Liquid && glCanvas.current) {
          surface = Liquid.create(glCanvas.current, image, getComputedStyle(overlayEl).getPropertyValue('--intro-bg') || '#D8C8B2')
          if (surface) {
            coverRadius = Liquid.coverRadius
            surface.layout(logoBox())
            applyReveal()
            surface.render()
            // The canvas now paints the matte background: the DOM logo stays for accessibility only.
            overlayEl.classList.add('is-webgl')
            gsap.set(logo.current, { opacity: 0 })
          }
        }
        gsap.ticker.add(render)
        window.addEventListener('resize', onResize)
        overlayEl.addEventListener('pointermove', onPointer, { passive: true })
        overlayEl.addEventListener('pointerleave', onLeave)
      })
    }

    // Scene 3 — enter the studio
    exit.current = (origin = null, fast = false) => {
      if (leaving) return
      leaving = true
      intro.kill()
      const artwork = q(hero.artwork), title = q(hero.title), copy = q(hero.copy)
      const header = q(hero.header), brand = q(hero.brand), nav = q(hero.nav)
      const all = [...artwork, ...title, ...copy, ...header, ...brand, ...nav]
      // Where the logo lands: the navigation logo, measured at rest (before any start transforms).
      const target = brand[0]?.querySelector('img')?.getBoundingClientRect() ?? null
      const finish = () => {
        gsap.ticker.remove(render)
        gsap.set([...all, logo.current], { clearProps: 'all' })
        root.classList.remove('intro-pending', 'intro-running')
        if (app) app.inert = false
        sound.current.stop(2.5)
        setActive(false)
      }
      const tl = gsap.timeline({ onComplete: finish })
      if (fast) tl.timeScale(1.8)

      if (reduced) {
        gsap.set(all, { opacity: 0 })
        root.classList.remove('intro-pending')
        tl.to(overlayEl, { opacity: 0, duration: .5, ease: 'none' })
          .to(all, { opacity: 1, duration: .5, ease: 'none' }, .1)
        return
      }

      // Take over from the pre-paint CSS: inline start states first, then drop the class in the same frame.
      gsap.set(artwork, { opacity: 0, scale: 1.06, transformOrigin: '70% 45%' })
      gsap.set(title, { clipPath: 'inset(0% 0% 100% 0%)', y: 36 })
      gsap.set(copy, { opacity: 0, y: 16 })
      gsap.set(brand, { opacity: 0 })
      gsap.set(nav, { opacity: 0, y: -24 })
      root.classList.remove('intro-pending')

      const from = logoBox()
      const center = origin ?? { x: window.innerWidth / 2, y: window.innerHeight / 2 }
      const flight = { duration: 1.35, ease: 'power3.inOut' }
      const landing = .3 + flight.duration

      tl.to(overlayEl.querySelectorAll('.studio-intro-text, .studio-intro-skip'), { opacity: 0, y: -10, duration: .45, ease: 'power2.in' }, 0)
        .to(pstate, { alpha: 0, duration: .2, ease: 'none' }, 0)

      if (surface && coverRadius) {
        const s = surface
        s.setShockOrigin(center.x, center.y)
        s.state.shockOn = 1
        s.state.particles = 0
        s.state.logo = 1
        // Shockwave from the cursor: the matte surface turns into the hero behind it.
        tl.to(s.state, { shock: coverRadius(center.x, center.y), duration: 1.9, ease: 'power2.inOut' }, 0)
        if (target) {
          tl.to(s.state, { x: target.left, y: target.top, w: target.width, h: target.height, ...flight }, .3)
            .set(brand, { opacity: 1 }, landing)          // the real navigation logo takes over in place
            .set(s.state, { logo: 0 }, landing + .02)
        } else {
          tl.to(s.state, { logo: 0, duration: .5, ease: 'power1.in' }, .3)
            .set(brand, { opacity: 1 }, 1.2)
        }
      } else {
        // Without WebGL: the overlay fades and the DOM logo flies to the navigation (FLIP).
        gsap.set(logo.current, { opacity: 1, transformOrigin: '0 0' })
        tl.to(overlayEl, { backgroundColor: 'rgba(216, 200, 178, 0)', duration: 1.2, ease: 'power1.inOut' }, .2)
        if (target) {
          tl.to(logo.current, { x: target.left - from.x, y: target.top - from.y, scale: target.width / from.width, ...flight }, .3)
            .set(brand, { opacity: 1 }, landing)
            .set(logo.current, { opacity: 0 }, landing + .02)
        } else {
          tl.to(logo.current, { opacity: 0, duration: .5, ease: 'power1.in' }, .3)
            .set(brand, { opacity: 1 }, 1.2)
        }
      }

      tl.to(artwork, { opacity: 1, duration: .9, ease: 'power1.out' }, .1)
        .to(artwork, { scale: 1, duration: 2, ease: 'power3.out' }, .1)
        .to(title, { clipPath: 'inset(0% 0% 0% 0%)', y: 0, duration: 1.2, ease: 'expo.out', stagger: .12 }, .8)
        .to(copy, { opacity: 1, y: 0, duration: .9, ease: 'power3.out', stagger: .1 }, 1.1)
        .to(nav, { opacity: 1, y: 0, duration: 1, ease: 'power3.out' }, 1.2)
    }

    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') exit.current(null, true) }
    document.addEventListener('keydown', onKey)
    return () => {
      disposed = true
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onResize)
      overlayEl.removeEventListener('pointermove', onPointer)
      overlayEl.removeEventListener('pointerleave', onLeave)
      window.clearTimeout(resizeTimer)
      gsap.ticker.remove(render)
      intro.kill()
      surface?.dispose()
      if (app) app.inert = false
      root.classList.remove('intro-running')
    }
  }, [active])

  useEffect(() => () => sound.current.stop(.3), [])

  if (!active) return null

  function toggleSound() {
    if (soundOn) { sound.current.stop(); setSoundOn(false) }
    else { sound.current.start(); setSoundOn(true) }
  }

  return createPortal(
    <div ref={overlay} className="studio-intro" role="dialog" aria-modal="true" aria-label="Bienvenida a DAOVEZ Studio">
      <canvas ref={glCanvas} className="studio-intro-canvas" aria-hidden="true" />
      <canvas ref={canvas} className="studio-intro-canvas" aria-hidden="true" />
      <div className="studio-intro-stage">
        <div ref={slot} className="studio-intro-logo">
          <img ref={logo} src={LOGO_SRC} width={1400} height={218} alt="daovez studio" decoding="async" />
        </div>
        <div className="studio-intro-text">
          <p className="studio-intro-claim"><span>Tecnología con propósito.</span></p>
          <p className="studio-intro-description">Un estudio de software, automatización e inteligencia artificial.</p>
          <div className="studio-intro-actions">
            <button ref={enterButton} type="button" className="studio-intro-enter"
              onClick={event => {
                // Shockwave from the cursor; from the button's centre when activated with the keyboard.
                const r = event.currentTarget.getBoundingClientRect()
                const pointer = event.detail > 0 && (event.clientX || event.clientY)
                exit.current(pointer ? { x: event.clientX, y: event.clientY } : { x: r.left + r.width / 2, y: r.top + r.height / 2 })
              }}>Entrar al estudio <span aria-hidden="true">→</span></button>
            <button type="button" className="studio-intro-sound" aria-pressed={soundOn} onClick={toggleSound}>
              <span className="studio-intro-sound-bars" aria-hidden="true"><i /><i /><i /></span>
              {soundOn ? 'Sonido activado' : 'Activar sonido'}
            </button>
          </div>
        </div>
      </div>
      <button type="button" className="studio-intro-skip" onClick={() => exit.current(null, true)}>Saltar intro</button>
    </div>,
    document.body,
  )
}
