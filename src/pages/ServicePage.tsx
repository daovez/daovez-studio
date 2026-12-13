import { useEffect } from 'react'
import HeroVideo from '../components/HeroVideo'
import type { ServicePageContent } from './services/servicePages'
import './services/servicePage.css'

/** Plantilla común de las páginas de servicio: hero de vídeo, contenido a la izquierda y pilares al pie. */
export default function ServicePage({ content }: { content: ServicePageContent }) {
  const { slug, documentTitle, title, description, cta, pillars, pillarsLabel } = content

  useEffect(() => {
    const previous = document.title
    document.title = `${documentTitle} — DAOVEZ Studio`
    return () => { document.title = previous }
  }, [documentTitle])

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
      <ul className="service-hero-pillars" aria-label={pillarsLabel}>
        {pillars.map((pillar, index) => (
          <li key={pillar}>
            {index > 0 && <span className="service-hero-separator" aria-hidden="true">·</span>}
            {pillar}
          </li>
        ))}
      </ul>
    </section>
  )
}
