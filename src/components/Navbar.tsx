import { useEffect, useRef, useState } from 'react'
import './navbar.css'
import './navbarGlass.css'

const links = [['Studio', '/studio'], ['Soluciones', '/soluciones'], ['Lab', '/lab'], ['Blog', 'https://daovez.dev/blog'], ['Contacto', '/contacto']] as const

export default function Navbar() {
  const path = typeof window === 'undefined' ? '' : window.location.pathname.replace(/\/+$/, '') || '/'
  const homeLogo = { src: '/images/brand/daovez-studio-logo-color.webp', width: 1041, height: 187 }
  const current = (href: string) => (path === href ? 'page' : undefined)
  const [mobileOpen, setMobileOpen] = useState(false)
  const header = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const nav = useRef<HTMLElement>(null)
  const list = useRef<HTMLUListElement>(null)

  /* Glass material: the inner ambient light follows the pointer; a glass highlight slides between options
     and rests on the active section. Both are CSS variables, so all motion is handled by CSS transitions. */
  useEffect(() => {
    const bar = nav.current
    const items = list.current
    if (!bar || !items) return
    const desktop = window.matchMedia('(min-width: 761px)')
    let frame = 0
    let light = { x: 50, y: 0 }
    function paintLight() {
      frame = 0
      bar!.style.setProperty('--nav-light-x', `${light.x}%`)
      bar!.style.setProperty('--nav-light-y', `${light.y}%`)
    }
    function moveLight(event: PointerEvent) {
      const box = bar!.getBoundingClientRect()
      light = { x: ((event.clientX - box.left) / box.width) * 100, y: ((event.clientY - box.top) / box.height) * 100 }
      if (!frame) frame = requestAnimationFrame(paintLight)
    }
    function restLight() { light = { x: 50, y: 0 }; if (!frame) frame = requestAnimationFrame(paintLight) }
    function place(link: HTMLElement | null) {
      if (!link || !desktop.matches) { bar!.removeAttribute('data-indicator'); return }
      const box = bar!.getBoundingClientRect()
      const target = link.getBoundingClientRect()
      bar!.style.setProperty('--nav-ind-x', `${target.left - box.left}px`)
      bar!.style.setProperty('--nav-ind-w', `${target.width}px`)
      bar!.setAttribute('data-indicator', '')
    }
    const active = () => items.querySelector<HTMLElement>('a[aria-current]')
    // Light ring: shown while hovering an option; on press it turns once and fades (then stays off for that option).
    let ringTimer: ReturnType<typeof setTimeout> | undefined
    let pressedLink: HTMLElement | null = null
    function ring(state: 'hover' | 'press' | null) {
      clearTimeout(ringTimer)
      if (state) bar!.setAttribute('data-ring', state)
      else bar!.removeAttribute('data-ring')
      if (state === 'press') ringTimer = setTimeout(() => bar!.removeAttribute('data-ring'), 1000)
    }
    function hover(event: Event) {
      const link = (event.target as HTMLElement).closest<HTMLElement>('a')
      if (!link || !items!.contains(link)) return
      place(link)
      if (event.type === 'pointerover' && link !== pressedLink) { pressedLink = null; ring('hover') }
    }
    function press(event: PointerEvent) {
      const link = (event.target as HTMLElement).closest<HTMLElement>('a')
      if (!link || !items!.contains(link) || !desktop.matches) return
      pressedLink = link
      ring('press')
    }
    function rest() { place(active()) }
    function leaveItems() { pressedLink = null; if (bar!.getAttribute('data-ring') === 'hover') ring(null); rest() }
    function leaveFocus(event: FocusEvent) { if (!items!.contains(event.relatedTarget as Node)) rest() }
    rest()
    bar.addEventListener('pointermove', moveLight)
    bar.addEventListener('pointerleave', restLight)
    items.addEventListener('pointerover', hover)
    items.addEventListener('focusin', hover)
    items.addEventListener('pointerleave', leaveItems)
    items.addEventListener('pointerdown', press)
    items.addEventListener('focusout', leaveFocus)
    const resize = new ResizeObserver(rest)
    resize.observe(bar)
    desktop.addEventListener('change', rest)
    document.fonts?.ready.then(rest)
    return () => {
      cancelAnimationFrame(frame)
      bar.removeEventListener('pointermove', moveLight)
      bar.removeEventListener('pointerleave', restLight)
      items.removeEventListener('pointerover', hover)
      items.removeEventListener('focusin', hover)
      items.removeEventListener('pointerleave', leaveItems)
      items.removeEventListener('pointerdown', press)
      clearTimeout(ringTimer)
      items.removeEventListener('focusout', leaveFocus)
      resize.disconnect()
      desktop.removeEventListener('change', rest)
    }
  }, [])
  function closeAll() { setMobileOpen(false) }

  useEffect(() => {
    if (!mobileOpen) return
    function dismiss(event: PointerEvent) {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setMobileOpen(false)
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      event.preventDefault()
      setMobileOpen(false)
      toggle.current?.focus()
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('keydown', escape)
    }
  }, [mobileOpen])

  return (
    <header ref={header} className="site-header" onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) closeAll()
    }}>
      <a className="header-brand" href="/" aria-label="Inicio — daovez studio" aria-current={current('/')} onClick={closeAll}>
        <img {...homeLogo} alt="" decoding="async" />
      </a>
      <nav ref={nav} aria-label="Navegación principal" className="navbar">
        <span className="nav-indicator" aria-hidden="true" />
        <button ref={toggle} type="button" className="menu-toggle" aria-expanded={mobileOpen} aria-controls="navigation-links" onClick={() => setMobileOpen(!mobileOpen)}>Menú<span className={`menu-icon ${mobileOpen ? 'is-open' : ''}`} aria-hidden="true"><i /><i /></span></button>
        <ul ref={list} id="navigation-links" className={`navigation-links ${mobileOpen ? 'is-open' : ''}`}>
          {links.map(([label, href]) => {
            const external = href.startsWith('http')
            return <li key={href}><a href={href} aria-current={current(href)} onClick={closeAll} {...(external ? { target: '_blank', rel: 'noopener noreferrer', 'aria-label': `${label} (se abre en una pestaña nueva)` } : {})}>{label}{external && <span className="external-mark" aria-hidden="true">↗</span>}</a></li>
          })}
        </ul>
      </nav>
    </header>
  )
}
