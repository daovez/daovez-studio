import { useEffect } from 'react'
import './studio.css'

const socialLinks = [
  ['Instagram', 'https://www.instagram.com/daovez_studio/'],
  ['LinkedIn', 'https://www.linkedin.com/in/daovez/'],
  ['GitHub', 'https://github.com/daovez'],
  ['YouTube', 'https://www.youtube.com/@daovez'],
] as const

export default function Studio() {
  useEffect(() => {
    const previous = document.title
    document.title = 'Studio — DAOVEZ Studio'
    return () => { document.title = previous }
  }, [])

  return (
    <section className="studio-page" aria-labelledby="studio-title">
      <div className="studio-content">
        <div className="studio-body">
          <div className="studio-copy">
            <p className="studio-eyebrow">Estudio tecnológico independiente</p>
            <h1 id="studio-title" className="studio-wordmark">studio.</h1>
            <div className="studio-description">
              <h2>Ingeniería con visión.</h2>
              <p>DAOVEZ Studio es un estudio tecnológico independiente especializado en ingeniería de software, desarrollo web, automatización de procesos e inteligencia artificial.</p>
              <p>Diseñamos soluciones digitales que conectan tecnología y negocio, con un enfoque centrado en la eficiencia, la simplicidad y el rendimiento.</p>
            </div>
            <p className="studio-location">Málaga, España <span aria-hidden="true">·</span> Estudio independiente</p>
          </div>

          <figure className="studio-portrait">
            <div className="studio-portrait-image">
              <img src="/images/studio/david-lopez-velasco.webp" alt="David López Velasco, fundador de DAOVEZ Studio" width={780} height={650} fetchPriority="high" loading="eager" decoding="async" />
            </div>
            <figcaption className="studio-founder">
              <p className="studio-founder-name">David López Velasco</p>
              <p className="studio-founder-role">Fundador de DAOVEZ Studio</p>
              <a className="studio-link studio-portfolio" href="https://daovez.dev/" target="_blank" rel="noopener noreferrer" aria-label="Portfolio personal de David López Velasco (se abre en una pestaña nueva)">
                Portfolio personal <span aria-hidden="true">↗</span>
              </a>
            </figcaption>
          </figure>
        </div>

        <footer className="studio-footer">
          <nav className="studio-socials" aria-label="Redes sociales de DAOVEZ Studio">
            {socialLinks.map(([label, href], index) => (
              <span className="studio-social-item" key={label}>
                {index > 0 && <span className="studio-social-separator" aria-hidden="true">·</span>}
                <a className="studio-link" href={href} target="_blank" rel="noopener noreferrer" aria-label={`${label} (se abre en una pestaña nueva)`}>
                  {label} <span aria-hidden="true">↗</span>
                </a>
              </span>
            ))}
          </nav>
          <a className="studio-link studio-contact" href="/contacto">Contacto <span aria-hidden="true">↗</span></a>
        </footer>
      </div>
    </section>
  )
}
