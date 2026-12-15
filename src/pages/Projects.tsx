import { useEffect } from 'react'
import { PROJECTS } from './projects/projects'
import './projects/projects.css'

const srcSet = (image: string, format: string) => `${image}-800.${format} 800w, ${image}-1600.${format} 1600w`
/* Tres columnas en escritorio, una en móvil */
const SIZES = '(min-width: 768px) 34vw, 100vw'

/** Página de proyectos: mosaico de webs a todo el ancho, cada una enlaza a la web real. */
export default function Projects() {
  useEffect(() => {
    const previous = document.title
    document.title = 'Proyectos — DAOVEZ Studio'
    return () => { document.title = previous }
  }, [])

  return (
    <section className="hero projects-page" aria-labelledby="projects-title">
      <header className="projects-header">
        <p className="projects-eyebrow">Proyectos</p>
        <h1 id="projects-title">Webs que hemos creado.</h1>
        <p className="projects-intro">Una selección de webs diseñadas y desarrolladas por daovez studio.</p>
      </header>

      <ul className="projects-grid">
        {PROJECTS.map(({ name, url, type, description, image }, index) => (
          <li key={url}>
            <a className="project-tile" href={url} target="_blank" rel="noopener noreferrer" aria-label={`${name}: ${type}. Visitar la web (se abre en una pestaña nueva)`}>
              <picture>
                <source type="image/avif" srcSet={srcSet(image, 'avif')} sizes={SIZES} />
                <source type="image/webp" srcSet={srcSet(image, 'webp')} sizes={SIZES} />
                <img src={`${image}-1600.webp`} width={1600} height={1600} alt="" loading={index < 3 ? 'eager' : 'lazy'} decoding="async" fetchPriority={index === 0 ? 'high' : 'auto'} />
              </picture>
              <span className="project-info">
                <span className="project-type">{type}</span>
                <span className="project-name">{name}</span>
                <span className="project-description">{description}</span>
                <span className="project-visit">Visitar la web <span aria-hidden="true">↗</span></span>
              </span>
            </a>
          </li>
        ))}
      </ul>

      <div className="projects-cta">
        <p>¿Tienes un proyecto en mente?</p>
        <a className="hero-button hero-button--primary" href="/contacto">Hablemos de tu proyecto <span aria-hidden="true">→</span></a>
      </div>
    </section>
  )
}
