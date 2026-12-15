import { useEffect } from 'react'
import AutomationDiagram from './AutomationDiagram'
import { AUTOMATION_HERO, AUTOMATION_INTEGRATIONS } from './automation'
import './automation.css'

/* Hero de /automatizacion con una demo local de flujos empresariales. */
export default function AutomationHero() {
  const { eyebrow, titleLead, titleTrail, description, cta, secondaryCta, metaDescription } = AUTOMATION_HERO

  useEffect(() => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    if (!meta) return
    const previous = meta.content
    meta.content = metaDescription
    return () => { meta.content = previous }
  }, [metaDescription])

  return (
    <section className="hero automation-hero" aria-labelledby="service-title">
      <div className="automation">
        <header className="automation-intro">
          <p className="automation-eyebrow">{eyebrow}</p>
          <h1 id="service-title" className="automation-title">
            {titleLead} <span className="automation-title-trail">con <em>{titleTrail}</em></span>
          </h1>
          <p className="automation-description">{description}</p>
          <div className="automation-actions">
            <a className="hero-button hero-button--primary automation-cta" href={cta.href}>
              {cta.label} <span aria-hidden="true">→</span>
            </a>
            <a className="hero-button automation-secondary" href={secondaryCta.href}>
              {secondaryCta.label} <span aria-hidden="true">→</span>
            </a>
          </div>
        </header>
        <section className="automation-demo" id="automation-examples" aria-label="Demostración interactiva de automatizaciones">
          <AutomationDiagram />
        </section>
        <footer className="automation-integrations" aria-label="Integraciones">
          <span className="automation-integrations-label">Integramos con</span>
          <ul className="automation-integrations-list">
            {AUTOMATION_INTEGRATIONS.map(({ name, src }) => (
              <li key={name}>
                <img src={src} alt="" aria-hidden="true" />
                <span>{name}</span>
              </li>
            ))}
          </ul>
        </footer>
      </div>
    </section>
  )
}
