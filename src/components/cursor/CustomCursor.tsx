import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import './customCursor.css'

type Mode = 'default' | 'link' | 'card' | 'glass' | 'native'

const NATIVE = 'input:not([type="button"],[type="submit"],[type="reset"],[type="checkbox"],[type="radio"]), textarea, select, [contenteditable=""], [contenteditable="true"], iframe, [data-native-cursor]'
const INTERACTIVE = 'a[href], button:not(:disabled), [role="button"], label[for], summary, input[type="checkbox"], input[type="radio"], input[type="submit"], input[type="button"]'
const CARD = '.solution-poster'
const GLASS = '.home-editorial-artwork'
const LENS_ZOOM = 1.9
/** Elements whose hover transforms are mirrored into the magnified copy of a card. */
const LENS_SYNC = '.solution-poster-image, .solution-flow, .solution-pirri, .solution-poster-artwork'

/** Same inertia as the fractal glass: the ring and the glass drift together over the hero photo. */
const GLASS_EASE = .002, RING_EASE = .0004
/** Squash & stretch of the ring along its motion: max stretch and the speed (px/s) that reaches it. */
const STRETCH_MAX = .32, STRETCH_SPEED = 2600

function luminance(color: string) {
  const m = color.match(/[\d.]+/g)
  if (!m || m.length < 3 || (m.length > 3 && Number(m[3]) < .5)) return null
  const [r, g, b] = m.map(Number)
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
}

const sampler = typeof document !== 'undefined' ? document.createElement('canvas') : null
if (sampler) { sampler.width = sampler.height = 1 }

/** Luminance of an <img> at a viewport point, honouring object-fit and object-position. */
function imageLuminance(img: HTMLImageElement, x: number, y: number) {
  const context = sampler?.getContext('2d', { willReadFrequently: true })
  if (!context || !img.complete || !img.naturalWidth) return null
  const r = img.getBoundingClientRect(), style = getComputedStyle(img)
  const nw = img.naturalWidth, nh = img.naturalHeight
  let sx: number, sy: number
  if (style.objectFit === 'cover' || style.objectFit === 'contain') {
    const scale = style.objectFit === 'cover' ? Math.max(r.width / nw, r.height / nh) : Math.min(r.width / nw, r.height / nh)
    const [px = '50%', py = '50%'] = style.objectPosition.split(' ')
    const ox = (r.width - nw * scale) * (parseFloat(px) / 100), oy = (r.height - nh * scale) * (parseFloat(py) / 100)
    sx = (x - r.left - ox) / scale; sy = (y - r.top - oy) / scale
  } else {
    sx = (x - r.left) / r.width * nw; sy = (y - r.top) / r.height * nh
  }
  if (sx < 0 || sy < 0 || sx >= nw || sy >= nh) return null
  try {
    context.clearRect(0, 0, 1, 1)
    context.drawImage(img, sx - 6, sy - 6, 12, 12, 0, 0, 1, 1)
    const [red, green, blue, alpha] = context.getImageData(0, 0, 1, 1).data
    if (alpha < 128) return null
    return (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255
  } catch { return null }
}

/** Luminance of the first opaque surface (background colour or image pixel) under a point. */
function surfaceIsDark(x: number, y: number, cursor: HTMLElement) {
  for (const element of document.elementsFromPoint(x, y)) {
    if (cursor.contains(element)) continue
    const value = element instanceof HTMLImageElement ? imageLuminance(element, x, y) : luminance(getComputedStyle(element).backgroundColor)
    if (value !== null) return value < .42
  }
  return document.documentElement.dataset.theme === 'dark'
}

export default function CustomCursor() {
  const root = useRef<HTMLDivElement>(null)
  const dot = useRef<HTMLSpanElement>(null)
  const ring = useRef<HTMLSpanElement>(null)
  const lens = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const cursor = root.current, dotEl = dot.current, ringEl = ring.current, lensEl = lens.current
    if (!cursor || !dotEl || !ringEl || !lensEl) return
    const capable = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    const html = document.documentElement
    let frame = 0, last = 0, lastProbe = 0
    let stretch = 0, angle = 0
    let mode: Mode = 'default'
    let visible = false
    const target = { x: -100, y: -100 }, dotPos = { ...target }, ringPos = { ...target }

    const setMode = (next: Mode) => { if (next !== mode) { mode = next; cursor.dataset.mode = next } }

    // Magnifier over the solution cards: a scaled live copy of the card, positioned so that the point under the
    // lens centre is the point under the ring. Pointer events never reach it (the cursor layer is inert).
    let lensCard: HTMLElement | null = null
    let lensCopy: HTMLElement | null = null
    let lensPairs: [HTMLElement, HTMLElement][] = []
    let lensTimer = 0
    const setLensCard = (card: HTMLElement | null) => {
      if (card === lensCard) return
      window.clearTimeout(lensTimer)
      lensCard = card
      if (!card) {
        // Keep the copy while the lens fades out, then drop it.
        lensTimer = window.setTimeout(() => { lensEl.replaceChildren(); lensCopy = null; lensPairs = [] }, 320)
        return
      }
      const copy = card.cloneNode(true) as HTMLElement
      copy.removeAttribute('href')
      copy.querySelectorAll('[id]').forEach(element => element.removeAttribute('id'))
      copy.classList.add('da-cursor-lens-copy')
      const originals = [...card.querySelectorAll<HTMLElement>(LENS_SYNC)], copies = [...copy.querySelectorAll<HTMLElement>(LENS_SYNC)]
      lensPairs = originals.map((element, index) => [element, copies[index]] as [HTMLElement, HTMLElement]).filter(([, c]) => c)
      lensEl.replaceChildren(copy)
      lensCopy = copy
    }
    const drawLens = () => {
      if (!lensCard || !lensCopy) return
      const r = lensCard.getBoundingClientRect(), half = lensEl.offsetWidth / 2
      lensCopy.style.width = `${r.width}px`
      lensCopy.style.height = `${r.height}px`
      lensCopy.style.transform = `translate3d(${half - (ringPos.x - r.left) * LENS_ZOOM}px, ${half - (ringPos.y - r.top) * LENS_ZOOM}px, 0) scale(${LENS_ZOOM})`
      for (const [original, copy] of lensPairs) copy.style.transform = getComputedStyle(original).transform
    }

    const probe = (x: number, y: number, element: Element | null) => {
      if (!element) return
      let next: Mode = 'default'
      const intro = html.classList.contains('intro-running') || html.classList.contains('intro-pending') || !!document.querySelector('.studio-intro')
      if (element.closest(NATIVE)) next = 'native'
      else if (!intro && element.closest(CARD)) next = 'card'
      else if (element.closest(INTERACTIVE)) next = 'link'
      else if (!intro && element.closest(`${GLASS}.has-glass`)) next = 'glass'
      else if (!intro) {
        // The artwork is aria-hidden behind the copy; test its box instead of the hit target.
        const art = document.querySelector(`${GLASS}.has-glass`)
        const r = art?.getBoundingClientRect()
        if (r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom && !element.closest('h1, p, .home-hero-actions')) next = 'glass'
      }
      setMode(next)
      setLensCard(next === 'card' ? element.closest<HTMLElement>(CARD) : null)
      // Over the hero photo (not hit-testable behind the copy) read the photograph itself.
      const photo = next === 'glass' ? document.querySelector<HTMLImageElement>(`${GLASS} img`) : null
      const photoValue = photo ? imageLuminance(photo, x, y) : null
      cursor.dataset.surface = (photoValue !== null ? photoValue < .42 : surfaceIsDark(x, y, cursor)) ? 'dark' : 'light'
    }

    const tick = (now: number) => {
      frame = 0
      const dt = Math.min(.05, last ? (now - last) / 1000 : 1 / 60)
      last = now
      const kRing = 1 - Math.pow(mode === 'glass' ? GLASS_EASE : RING_EASE, dt)
      dotPos.x = target.x; dotPos.y = target.y // the dot stays exactly on the pointer
      const stepX = (target.x - ringPos.x) * kRing, stepY = (target.y - ringPos.y) * kRing
      ringPos.x += stepX; ringPos.y += stepY
      // Deform along the direction of travel, eased so it settles back into a circle (never over the lens).
      const speed = Math.hypot(stepX, stepY) / dt
      const wanted = mode === 'card' ? 0 : Math.min(1, speed / STRETCH_SPEED) * STRETCH_MAX
      stretch += (wanted - stretch) * (1 - Math.pow(.0005, dt))
      if (speed > 30) angle = Math.atan2(stepY, stepX) * 180 / Math.PI
      dotEl.style.transform = `translate3d(${dotPos.x}px, ${dotPos.y}px, 0)`
      ringEl.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0) rotate(${angle}deg) scale(${1 + stretch}, ${1 - stretch * .55})`
      if (now - lastProbe > 120) { lastProbe = now; probe(target.x, target.y, document.elementFromPoint(target.x, target.y)) }
      drawLens()
      const settled = !lensCard && stretch < .002 && Math.abs(target.x - ringPos.x) < .1 && Math.abs(target.y - ringPos.y) < .1
      if (!settled) frame = requestAnimationFrame(tick)
      else last = 0
    }
    const wake = () => { if (!frame) frame = requestAnimationFrame(tick) }

    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      target.x = event.clientX; target.y = event.clientY
      if (!visible) {
        visible = true
        dotPos.x = ringPos.x = target.x; dotPos.y = ringPos.y = target.y
        cursor.dataset.visible = 'true'
      }
      wake()
    }
    const over = (event: PointerEvent) => { if (event.pointerType === 'mouse') { lastProbe = performance.now(); probe(event.clientX, event.clientY, event.target as Element) } }
    const down = (event: PointerEvent) => { if (event.pointerType === 'mouse') cursor.dataset.pressed = 'true' }
    const up = () => { delete cursor.dataset.pressed }
    const hide = () => { visible = false; delete cursor.dataset.visible }
    const leaveWindow = (event: MouseEvent) => { if (!event.relatedTarget) hide() }
    const scroll = () => { lastProbe = 0; wake() }

    const enable = () => {
      html.classList.add('has-custom-cursor')
      window.addEventListener('pointermove', move, { passive: true })
      document.addEventListener('pointerover', over, { passive: true })
      window.addEventListener('pointerdown', down, { passive: true })
      window.addEventListener('pointerup', up, { passive: true })
      window.addEventListener('blur', hide)
      window.addEventListener('scroll', scroll, { passive: true })
      document.addEventListener('mouseout', leaveWindow)
    }
    const disable = () => {
      html.classList.remove('has-custom-cursor')
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerover', over)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('blur', hide)
      window.removeEventListener('scroll', scroll)
      document.removeEventListener('mouseout', leaveWindow)
      cancelAnimationFrame(frame); frame = 0
      setLensCard(null)
      hide()
    }
    const sync = () => { disable(); if (capable.matches) enable() }
    sync()
    capable.addEventListener('change', sync)
    return () => { capable.removeEventListener('change', sync); disable() }
  }, [])

  return createPortal(
    <div ref={root} className="da-cursor" data-mode="default" data-surface="light" aria-hidden="true">
      <span ref={ring} className="da-cursor-ring">
        <span className="da-cursor-ring-shape">
          <span ref={lens} className="da-cursor-lens" />
        </span>
      </span>
      <span ref={dot} className="da-cursor-dot"><span className="da-cursor-dot-shape" /></span>
    </div>,
    document.body,
  )
}
