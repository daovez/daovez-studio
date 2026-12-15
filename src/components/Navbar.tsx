import { useEffect, useRef, useState } from 'react'
import './navbar.css'

const links = [['Studio', '/studio'], ['Soluciones', '/soluciones'], ['Lab', '/lab'], ['Blog', 'https://daovez.dev/blog'], ['Contacto', '/contacto']] as const

export default function Navbar() {
  const path = typeof window === 'undefined' ? '' : window.location.pathname.replace(/\/+$/, '') || '/'
  const homeLogo = { src: '/images/brand/daovez-logo-porcelana.svg', width: 663, height: 190 }
  const current = (href: string) => (path === href ? 'page' : undefined)
  const [mobileOpen, setMobileOpen] = useState(false)
  const header = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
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
      <nav aria-label="Navegación principal" className="navbar">
        <button ref={toggle} type="button" className="menu-toggle" aria-expanded={mobileOpen} aria-controls="navigation-links" onClick={() => setMobileOpen(!mobileOpen)}>Menú<span className={`menu-icon ${mobileOpen ? 'is-open' : ''}`} aria-hidden="true"><i /><i /></span></button>
        <ul id="navigation-links" className={`navigation-links ${mobileOpen ? 'is-open' : ''}`}>
          {links.map(([label, href]) => {
            const external = href.startsWith('http')
            return <li key={href}><a href={href} aria-current={current(href)} onClick={closeAll} {...(external ? { target: '_blank', rel: 'noopener noreferrer', 'aria-label': `${label} (se abre en una pestaña nueva)` } : {})}>{label}{external && <span className="external-mark" aria-hidden="true">↗</span>}</a></li>
          })}
        </ul>
      </nav>
    </header>
  )
}
