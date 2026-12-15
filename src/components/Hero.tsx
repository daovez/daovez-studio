import HeroCinema from './heroCinema/HeroCinema'
import './heroPanther/heroPanther.css'
import './heroCinema/heroCinema.css'

const areas = [
  ['Desarrollo web', '/desarrollo-web'],
  ['Automatización', '/automatizacion'],
  ['Inteligencia artificial', '/inteligencia-artificial'],
] as const

/* Editorial home: real HTML copy alongside the human photography. */
export default function Hero() {
  return (
    <section className="hero hero--cinema" aria-labelledby="hero-title">
      <HeroCinema />
      <div className="home-hero">
        <div className="home-hero-grid">
        <div className="home-hero-copy">
          <h1 id="hero-title" className="home-hero-title"><span>Tecnología</span> <span>con propósito.</span></h1>
          <p className="home-hero-description">Diseñamos software, automatizamos procesos e integramos inteligencia artificial para impulsar tu negocio.</p>
          <div className="home-hero-actions">
            <a className="hero-button hero-button--primary" href="/contacto">Hablemos de tu proyecto <span aria-hidden="true">→</span></a>
            <a className="hero-button" href="#soluciones">Explorar soluciones <span aria-hidden="true">→</span></a>
          </div>
        </div>
        </div>
        <nav id="soluciones" className="home-hero-areas" aria-label="Áreas principales">
          {areas.map(([label, href], index) => (
            <span key={href}>
              {index > 0 && <span className="home-hero-separator" aria-hidden="true">·</span>}
              <a href={href}>{label}</a>
            </span>
          ))}
        </nav>
      </div>
    </section>
  )
}
