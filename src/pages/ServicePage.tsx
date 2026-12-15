import { useEffect } from 'react'
import DeviceMockup from '../components/DeviceMockup'
import HeroVideo from '../components/HeroVideo'
import TechStrip from '../components/TechStrip'
import AutomationHero from './automation/AutomationHero'
import AIHero from './artificial-intelligence/AIHero'
import Tooltip from '../components/Tooltip'
import EditorialPhoto from '../components/EditorialPhoto'
import type { ServicePageContent, ServiceShowcase } from './services/servicePages'
import './services/servicePage.css'

/** Plantilla común de las páginas de servicio: hero de vídeo, contenido a la izquierda y pilares al pie. */
export default function ServicePage({ content }: { content: ServicePageContent }) {
  const { slug, documentTitle, title, description, cta, pillars, pillarsLabel, showcase } = content

  useEffect(() => {
    const previous = document.title
    document.title = `${documentTitle} — DAOVEZ Studio`
    return () => { document.title = previous }
  }, [documentTitle])

  if (slug === 'automatizacion') return <AutomationHero />
  if (slug === 'inteligencia-artificial') return <AIHero content={content} />
  if (showcase) return <ShowcaseHero content={content} showcase={showcase} />

  return (
    <section className="hero service-hero" aria-labelledby="service-title">
      <HeroVideo
        webm={`/videos/${slug}/hero.webm`}
        mp4={`/videos/${slug}/hero.mp4`}
        poster={`/images/${slug}/hero-poster.webp`}
      />
      <div className="service-hero-content">
        <h1 id="service-title">{title}</h1>
        <p>{description}</p>
        <a className="hero-button hero-button--primary service-hero-cta" href="/contacto">
          {cta} <span aria-hidden="true">→</span>
        </a>
      </div>
      <Pillars className="service-hero-pillars" pillars={pillars} label={pillarsLabel} />
    </section>
  )
}

function Pillars({ className, pillars, label }: { className: string; pillars: string[]; label: string }) {
  return (
    <ul className={className} aria-label={label}>
      {pillars.map((pillar, index) => (
        <li key={pillar}>
          {index > 0 && <span className="service-hero-separator" aria-hidden="true">·</span>}
          {pillar}
        </li>
      ))}
    </ul>
  )
}

/** Variante en dos columnas dentro de un contenedor de 1280 px: texto (5/12) y mockup (7/12), con la franja de tecnologías al pie. */
function ShowcaseHero({ content, showcase }: { content: ServicePageContent; showcase: ServiceShowcase }) {
  const { title, description, cta, pillarsLabel } = content
  const { eyebrow, secondaryCta, proofs, mockup, showTechnologies } = showcase

  return (
    <section className="hero service-hero service-hero--showcase" aria-labelledby="service-title">
      <div className="service-showcase">
        <div className="service-showcase-grid">
          <div className="service-showcase-content">
            <p className="service-showcase-eyebrow">{eyebrow}</p>
            <h1 id="service-title">{title}</h1>
            <p className="service-showcase-description">{description}</p>
            <div className="service-showcase-actions">
              <a className="hero-button hero-button--primary" href="/contacto">
                {cta} <span aria-hidden="true">→</span>
              </a>
              <a className="service-showcase-secondary" href={secondaryCta.href}>
                {secondaryCta.label} <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
          <div className="service-showcase-visual">
            {content.slug === 'desarrollo-web' ? <EditorialPhoto /> : <DeviceMockup {...mockup} />}
          </div>
          <ul className="service-showcase-proofs" aria-label={pillarsLabel}>
            {proofs.map(({ value, label, descripcion }) => (
              <li key={value + label}>
                <Tooltip className="service-showcase-proof" content={descripcion} avoid=".tech-strip">
                  <strong>{value}</strong> <span className="service-showcase-proof-label">{label}</span>
                </Tooltip>
              </li>
            ))}
          </ul>
        </div>
        {showTechnologies && <TechStrip />}
      </div>
    </section>
  )
}
