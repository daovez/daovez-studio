import './studio.css'

const socialLinks = [
  ['Instagram', 'https://www.instagram.com/daovez_studio/'],
  ['LinkedIn', 'https://www.linkedin.com/in/daovez/'],
  ['GitHub', 'https://github.com/daovez'],
  ['YouTube', 'https://www.youtube.com/@daovez'],
] as const

export default function Studio() {
  return (
    <div className="studio-page">
      <section className="studio-content" aria-label="DAOVEZ Studio">
        <div className="studio-intro">
          <div className="studio-wordmark">
            <h1>studio</h1>
            <figure className="studio-portrait">
              <img
                src="/images/studio/david-lopez-velasco.webp"
                alt="Retrato de David López Velasco"
                width="780"
                height="650"
                decoding="async"
              />
            </figure>
          </div>

          <div className="studio-information">
            <div className="studio-description">
              <h2>daovez studio</h2>
              <p>
                Estudio tecnológico independiente especializado en desarrollo de
                software, webs de alto rendimiento, automatización de procesos e
                inteligencia artificial. Creamos soluciones digitales con propósito.
              </p>
              <p className="studio-founder">
                <strong>David López Velasco</strong><br />
                <span>Fundador</span><br />
                <span>Málaga, España.</span>
              </p>
              <a
                className="studio-portfolio"
                href="https://daovez.dev/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Portfolio personal <span aria-hidden="true">↗</span>
              </a>
            </div>

            <nav className="studio-socials" aria-label="Redes sociales">
              {socialLinks.map(([label, href]) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer">
                  {label} <span aria-hidden="true">↗</span>
                </a>
              ))}
            </nav>
          </div>
        </div>
      </section>
    </div>
  )
}
