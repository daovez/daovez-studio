import { useEffect, useRef, useState } from 'react'
import './navbar.css'

const solutions = [
  ['Desarrollo web', '/desarrollo-web'],
  ['Automatización', '/automatizacion'],
  ['Inteligencia artificial', '/inteligencia-artificial'],
  ['Software empresarial', '/software'],
] as const
const links = [['Lab', '/lab'], ['Blog', 'https://daovez.dev/blog'], ['Contacto', '/contacto']] as const

export default function Navbar() {
  const path = typeof window === 'undefined' ? '' : window.location.pathname.replace(/\/+$/, '') || '/'
  const current = (href: string) => (path === href ? 'page' : undefined)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [solutionsOpen, setSolutionsOpen] = useState(false)
  const header = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const solutionsToggle = useRef<HTMLButtonElement>(null)
  const submenu = useRef<HTMLUListElement>(null)
  const focusFirst = useRef(false)

  function closeAll() { setMobileOpen(false); setSolutionsOpen(false) }
  useEffect(() => {
    if (solutionsOpen && focusFirst.current) {
      submenu.current?.querySelector('a')?.focus()
      focusFirst.current = false
    }
  }, [solutionsOpen])
  useEffect(() => {
    if (!mobileOpen && !solutionsOpen) return
    function dismiss(event: PointerEvent) {
      if (event.target instanceof Node && !header.current?.contains(event.target)) {
        setMobileOpen(false)
        setSolutionsOpen(false)
      }
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      event.preventDefault()
      if (solutionsOpen) {
        setSolutionsOpen(false)
        solutionsToggle.current?.focus()
      } else {
        setMobileOpen(false)
        toggle.current?.focus()
      }
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('keydown', escape)
    }
  }, [mobileOpen, solutionsOpen])

  return (
    <header ref={header} className="site-header" onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) closeAll()
    }}>
      <nav aria-label="Navegación principal" className="navbar">
        <a className="mobile-home-link" href="/" aria-label="Inicio — daovez studio" onClick={closeAll}>
          <img src="/images/brand/logo-d-nav.webp" width={26} height={32} alt="" decoding="async" />
        </a>
        <button ref={toggle} type="button" className="menu-toggle" aria-expanded={mobileOpen} aria-controls="navigation-links" onClick={() => {
          setMobileOpen(!mobileOpen)
          setSolutionsOpen(false)
        }}>Menú<span className={`menu-icon ${mobileOpen ? 'is-open' : ''}`} aria-hidden="true"><i /><i /></span></button>
        <ul id="navigation-links" className={`navigation-links ${mobileOpen ? 'is-open' : ''}`}>
          <li className="home-item"><a className="home-link" href="/" aria-label="Inicio — daovez studio" aria-current={current('/')} onClick={closeAll}>
            <img src="/images/brand/logo-d-nav.webp" width={26} height={32} alt="" decoding="async" />
          </a></li>
          <li><a href="/studio" aria-current={current('/studio')} onClick={closeAll}>Studio</a></li>
          <li className="solutions-item" onPointerEnter={event => {
            if (event.pointerType === 'mouse' && window.matchMedia('(min-width: 601px) and (hover: hover)').matches) setSolutionsOpen(true)
          }} onPointerLeave={event => {
            if (event.pointerType === 'mouse' && !event.currentTarget.contains(document.activeElement)) setSolutionsOpen(false)
          }} onBlur={event => {
            if (!event.currentTarget.contains(event.relatedTarget)) setSolutionsOpen(false)
          }}>
            <button ref={solutionsToggle} type="button" className="solutions-toggle" aria-expanded={solutionsOpen} aria-controls="solutions-links" onClick={() => setSolutionsOpen(!solutionsOpen)} onKeyDown={event => {
              if (event.key === 'ArrowDown') {
                event.preventDefault()
                if (solutionsOpen) submenu.current?.querySelector('a')?.focus()
                else { focusFirst.current = true; setSolutionsOpen(true) }
              }
            }}>Soluciones<span className="solutions-indicator" aria-hidden="true" /></button>
            <div className={`solutions-dropdown ${solutionsOpen ? 'is-open' : ''}`} inert={!solutionsOpen} aria-hidden={!solutionsOpen}>
              <ul ref={submenu} id="solutions-links" aria-label="Soluciones" onKeyDown={event => {
                const items = Array.from(event.currentTarget.querySelectorAll('a'))
                const index = items.indexOf(document.activeElement as HTMLAnchorElement)
                let next: number
                if (event.key === 'ArrowDown') next = (index + 1) % items.length
                else if (event.key === 'ArrowUp') next = (index - 1 + items.length) % items.length
                else if (event.key === 'Home') next = 0
                else if (event.key === 'End') next = items.length - 1
                else return
                event.preventDefault()
                items[next]?.focus()
              }}>
                {solutions.map(([label, href]) => <li key={href}><a href={href} aria-current={current(href)} onClick={closeAll}>{label}</a></li>)}
              </ul>
            </div>
          </li>
          {links.map(([label, href]) => {
            const external = href.startsWith('http')
            return <li key={href}><a href={href} aria-current={current(href)} onClick={closeAll} {...(external ? { target: '_blank', rel: 'noopener noreferrer', 'aria-label': `${label} (se abre en una pestaña nueva)` } : {})}>{label}{external && <span className="external-mark" aria-hidden="true">↗</span>}</a></li>
          })}
        </ul>
      </nav>
    </header>
  )
}
