import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { gsap } from 'gsap'
import { Flip } from 'gsap/Flip'
import './studioIntro.css'

gsap.registerPlugin(Flip)

const LOGO_SRC = '/images/brand/daovez-studio-logo-color.webp'
const SEEN_KEY = 'daovez-intro-seen'

/* Home elements revealed by the intro. They stay in the DOM (accessible, indexable) and are only hidden visually
   while it runs (html.intro-pending, set before first paint in index.html). Pirri rises on its own afterwards. */
const hero = {
  artwork: '.home-editorial-artwork',
  title: '.home-hero-title > span',
  copy: '.home-hero-description, .home-hero-actions, .home-hero-areas',
  brand: '.site-header .header-brand',
  nav: '.site-header > nav',
}

/**
 * Opening of DAOVEZ Studio: only the logo, centred on the hero's matte background. One GSAP timeline, under 2 s:
 * 0–0.4 s the logo fades in, 0.4–0.8 s it holds, 0.8–1.8 s it shrinks and travels to the header (Flip) while the
 * photo, the headline and the navigation are revealed. Once per session; Esc skips; reduced motion = short fade.
 */
export default function StudioIntro() {
  const [active, setActive] = useState(() => typeof document !== 'undefined' && document.documentElement.classList.contains('intro-pending'))
  const overlay = useRef<HTMLDivElement>(null)
  const backdrop = useRef<HTMLDivElement>(null)
  const logo = useRef<HTMLImageElement>(null)

  useEffect(() => {
    if (!active) return
    const root = document.documentElement
    const app = document.getElementById('root')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    root.classList.add('intro-running')
    try { sessionStorage.setItem(SEEN_KEY, '1') } catch { /* private mode: the intro may show again */ }
    if (app) app.inert = true

    const q = (selector: string) => gsap.utils.toArray<HTMLElement>(selector)
    const artwork = q(hero.artwork), title = q(hero.title), copy = q(hero.copy), brand = q(hero.brand), nav = q(hero.nav)
    const revealed = [...artwork, ...title, ...copy, ...brand, ...nav]
    const target = brand[0]?.querySelector('img') ?? null
    let tl: gsap.core.Timeline | null = null
    let disposed = false

    const finish = () => {
      gsap.set([...revealed, logo.current, backdrop.current], { clearProps: 'all' })
      root.classList.remove('intro-pending', 'intro-running')
      if (app) app.inert = false
      setActive(false)
    }

    const start = () => {
      if (disposed) return
      // Take over from the pre-paint CSS: inline start states first, then drop the class in the same frame.
      gsap.set(revealed, { opacity: 0 })
      if (!reduced) {
        gsap.set(artwork, { scale: 1.04, transformOrigin: '70% 45%' })
        gsap.set(title, { y: 28 })
        gsap.set(copy, { y: 14 })
        gsap.set(nav, { y: -14 })
      }
      root.classList.remove('intro-pending')
      tl = gsap.timeline({ onComplete: finish })

      if (reduced) {
        tl.to(logo.current, { opacity: 1, duration: .3, ease: 'none' })
          .to([backdrop.current, logo.current], { opacity: 0, duration: .4, ease: 'none' }, .6)
          .to(revealed, { opacity: 1, duration: .4, ease: 'none' }, .6)
        return
      }

      const ease = 'power3.inOut'
      tl.fromTo(logo.current, { opacity: 0, scale: .97 }, { opacity: 1, scale: 1, duration: .4, ease: 'power2.out' }, 0)
      if (target) tl.add(Flip.fit(logo.current!, target, { scale: true, duration: 1, ease }) as gsap.core.Tween, .8)
      else tl.to(logo.current, { opacity: 0, duration: .5, ease: 'power1.in' }, .8)
      tl.to(backdrop.current, { opacity: 0, duration: .8, ease: 'power1.inOut' }, .9)
        .to(artwork, { opacity: 1, duration: .8, ease: 'power1.out' }, .9)
        .to(artwork, { scale: 1, duration: 1, ease: 'power3.out' }, .9)
        .to(title, { opacity: 1, y: 0, duration: .8, ease: 'power3.out', stagger: .06 }, 1)
        .to(copy, { opacity: 1, y: 0, duration: .7, ease: 'power3.out', stagger: .05 }, 1.1)
        .to(nav, { opacity: 1, y: 0, duration: .7, ease: 'power3.out' }, 1.1)
        // The real header logo takes over exactly where the flying one lands.
        .set(brand, { opacity: 1 }, 1.8)
        .set(logo.current, { opacity: 0 }, 1.8)
    }

    // Logo and photo are preloaded in index.html; wait for the logo (capped) so the first frame is complete.
    const image = new Image()
    image.src = LOGO_SRC
    Promise.race([image.decode().catch(() => undefined), new Promise(resolve => setTimeout(resolve, 600))]).then(start)

    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') tl?.progress(1) }
    document.addEventListener('keydown', onKey)
    return () => {
      disposed = true
      document.removeEventListener('keydown', onKey)
      tl?.kill()
      if (app) app.inert = false
      root.classList.remove('intro-running')
    }
  }, [active])

  if (!active) return null

  return createPortal(
    <div ref={overlay} className="studio-intro" role="dialog" aria-modal="true" aria-label="DAOVEZ Studio">
      <div ref={backdrop} className="studio-intro-backdrop" />
      <img ref={logo} className="studio-intro-logo" src={LOGO_SRC} width={1041} height={187} alt="daovez studio" decoding="async" />
    </div>,
    document.body,
  )
}
