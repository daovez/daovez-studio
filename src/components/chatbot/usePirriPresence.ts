import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'

/* Pirri's visual presence on the chatbot button (face only, no box):
   - stays below the bottom-right edge while the home intro runs, then rises with a small bounce: eyes first,
     then the smile draws in, and a blink to finish (~1.2 s);
   - eyes follow the cursor, brows lift when the cursor approaches, a little squash on press;
   - dips out of view while the chat window is open and bounces back when it closes.
   GSAP is loaded on demand so it stays out of the main bundle. Behaviour (open/close, moods) is untouched. */

type Gsap = typeof import('gsap').gsap
const HIDDEN_Y = 110
const introActive = () => {
  const list = document.documentElement.classList
  return list.contains('intro-pending') || list.contains('intro-running')
}

export function usePirriPresence(trigger: RefObject<HTMLButtonElement | null>, open: boolean) {
  const arrived = useRef(false)
  // True until the entrance has finished: the face is kept smiling so the eyes-then-smile reveal reads clearly.
  const [entering, setEntering] = useState(true)
  const gsapRef = useRef<Gsap | null>(null)
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  // Pirri is always simply there; it only rises from below once, right after the home intro. Hidden below the
  // edge before the first paint in that case.
  const plays = useRef(typeof document !== 'undefined' && introActive())
  useLayoutEffect(() => {
    const button = trigger.current
    if (!button || reduced || !plays.current) { arrived.current = true; setEntering(false); return }
    button.style.transform = `translate(0px, ${HIDDEN_Y}px)`
  }, [trigger, reduced])

  // GSAP drives the press, open and close motions too, with or without the entrance.
  useEffect(() => { if (!reduced) import('gsap').then(module => { gsapRef.current = module.gsap }) }, [reduced])

  // Entrance
  useEffect(() => {
    const button = trigger.current
    if (!button || reduced || !plays.current) return
    let cancelled = false
    let observer: MutationObserver | undefined
    let wait: ReturnType<typeof setTimeout> | undefined
    const gsapReady = import('gsap').then(module => (gsapRef.current = module.gsap))

    function blink() {
      const svg = button?.querySelector('svg')
      if (!svg) return
      svg.setAttribute('data-blink', 'single')
      setTimeout(() => svg.removeAttribute('data-blink'), 240)
    }
    async function enter() {
      const gsap = await gsapReady
      if (cancelled || !button) return
      const eyes = button.querySelectorAll<SVGGElement>('.da-chat-eye')
      const mouths = button.querySelectorAll<SVGPathElement>('.da-chat-mouth')
      mouths.forEach(path => path.setAttribute('pathLength', '1'))
      gsap.set(eyes, { opacity: 0, scale: 0, transformOrigin: '50% 50%' })
      gsap.set(mouths, { strokeDasharray: '1 1', strokeDashoffset: 1 })
      gsap.timeline({
        onComplete() {
          gsap.set(eyes, { clearProps: 'opacity,transform' })
          gsap.set(mouths, { clearProps: 'strokeDasharray,strokeDashoffset' })
          mouths.forEach(path => path.removeAttribute('pathLength'))
          arrived.current = true
          setEntering(false)
          blink()
        },
      })
        .fromTo(button, { y: HIDDEN_Y }, { y: 0, duration: .9, ease: 'back.out(1.5)' }, 0)
        .to(eyes, { opacity: 1, scale: 1, duration: .38, ease: 'back.out(2.2)', stagger: .07 }, .28)
        .to(mouths, { strokeDashoffset: 0, duration: .5, ease: 'power2.inOut' }, .6)
    }
    const start = () => { observer?.disconnect(); wait = setTimeout(enter, 200) }

    // Wait for the home intro to finish its transition into the hero.
    if (introActive()) {
      observer = new MutationObserver(() => { if (!introActive()) start() })
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    } else start()
    return () => { cancelled = true; observer?.disconnect(); clearTimeout(wait) }
  }, [trigger, reduced])

  // Contrast: Pirri is drawn in graphite; over a dark surface (e.g. the software card, Lab) it switches to pearl.
  // The surface is the first opaque background found under its centre. Runs regardless of reduced motion.
  useEffect(() => {
    const button = trigger.current
    const shell = button?.closest<HTMLElement>('.da-chat-shell')
    if (!button || !shell) return
    let frame = 0
    function check() {
      frame = 0
      if (!button || !shell || shell.classList.contains('is-open')) return
      const r = button.getBoundingClientRect()
      const stack = document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2)
      let surface = 'light'
      for (const el of stack) {
        if (shell.contains(el)) continue
        const color = getComputedStyle(el).backgroundColor.match(/[\d.]+/g)?.map(Number)
        if (!color || (color.length > 3 && color[3] < .5)) continue
        const [red, green, blue] = color.map(v => v / 255)
        surface = .2126 * red + .7152 * green + .0722 * blue < .4 ? 'dark' : 'light'
        break
      }
      if (shell.dataset.surface !== surface) shell.dataset.surface = surface
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(check) }
    const timers = [300, 1500, 3500].map(delay => setTimeout(schedule, delay)) // after layout, fonts and images
    window.addEventListener('scroll', schedule, { passive: true, capture: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      timers.forEach(clearTimeout)
      window.removeEventListener('scroll', schedule, { capture: true })
      window.removeEventListener('resize', schedule)
    }
  }, [trigger])

  // Gaze, proximity and press
  useEffect(() => {
    const button = trigger.current
    if (!button || reduced) return
    let frame = 0
    let pointer = { x: 0, y: 0 }
    let near = false
    let browsTimer: ReturnType<typeof setTimeout> | undefined

    function update() {
      frame = 0
      if (!button || !arrived.current) return
      const r = button.getBoundingClientRect()
      const dx = pointer.x - (r.left + r.width / 2), dy = pointer.y - (r.top + r.height * .45)
      const distance = Math.hypot(dx, dy) || 1, reach = Math.min(6, distance / 40)
      button.style.setProperty('--gaze-x', (dx / distance * reach).toFixed(2))
      button.style.setProperty('--gaze-y', (dy / distance * reach * .8).toFixed(2))
      // Curious brows the first time the cursor comes close (re-armed once it moves away).
      if (!near && distance < 150) {
        near = true
        const svg = button.querySelector('svg')
        if (svg && !svg.hasAttribute('data-brows')) {
          svg.setAttribute('data-brows', 'raise')
          clearTimeout(browsTimer)
          browsTimer = setTimeout(() => svg.removeAttribute('data-brows'), 900)
        }
      } else if (near && distance > 260) near = false
    }
    const onMove = (event: PointerEvent) => {
      pointer = { x: event.clientX, y: event.clientY }
      if (!frame) frame = requestAnimationFrame(update)
    }
    const recenter = () => { button.style.setProperty('--gaze-x', '0'); button.style.setProperty('--gaze-y', '0') }
    const onPress = () => {
      const gsap = gsapRef.current
      if (!gsap || !arrived.current) return
      gsap.fromTo(button, { scale: .88 }, { scale: 1, duration: .55, ease: 'elastic.out(1, .45)', overwrite: 'auto' })
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', recenter)
    button.addEventListener('pointerdown', onPress)
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(browsTimer)
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', recenter)
      button.removeEventListener('pointerdown', onPress)
    }
  }, [trigger, reduced])

  // Chat open / close: Pirri dips down as the window rises, and comes back when it closes.
  const wasOpen = useRef(open)
  useEffect(() => {
    const button = trigger.current
    const gsap = gsapRef.current
    if (wasOpen.current === open) return
    wasOpen.current = open
    if (!button || !gsap || reduced || !arrived.current) return
    if (open) gsap.to(button, { y: 36, duration: .28, ease: 'power2.in', overwrite: 'auto' })
    else gsap.fromTo(button, { y: 56 }, {
      y: 0, duration: .75, delay: .18, ease: 'back.out(1.7)', overwrite: 'auto',
      onComplete() {
        const svg = button.querySelector('svg')
        svg?.setAttribute('data-blink', 'single')
        setTimeout(() => svg?.removeAttribute('data-blink'), 240)
      },
    })
  }, [open, trigger, reduced])

  return entering
}
