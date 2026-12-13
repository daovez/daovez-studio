import { Fragment, type CSSProperties } from 'react'
import HeroBackground from './HeroBackground'
const iconSrc = '/images/brand/daovez-studio-icono.png'
const wordmarkSrc = '/images/brand/daovez-studio-wordmark.png'
const headline = 'Tecnología con propósito.'
const areas = [
  ['Desarrollo web', '/desarrollo-web'],
  ['Automatización', '/automatizacion'],
  ['Inteligencia artificial', '/inteligencia-artificial'],
] as const
/* Efecto de escritura con CSS: cada letra aparece en su momento, con ritmo humano, y el cursor la acompaña */
const words = headline.split(' ')
const totalLetters = headline.replace(/ /g, '').length
const typingStart = 450
const letterDelays = (() => {
  const delays: number[] = []
  let time = typingStart
  for (const [w, word] of words.entries()) {
    if (w > 0) time += 110 // pausa breve entre palabras
    for (let c = 0; c < word.length; c++) {
      delays.push(time)
      time += 52 + Math.round((Math.sin(delays.length * 12.9898) * 43758.5453 % 1 + 1) % 1 * 40)
    }
  }
  return delays
})()
export default function Hero() {
  let letterIndex = 0
  return (
    <section className="hero" aria-labelledby="hero-title">
      <HeroBackground />
      <div className="hero-content">
        <a className="hero-brand" href="/" aria-label="DAOVEZ Studio — Inicio">
          <svg className="hero-logo" viewBox="0 0 2298 924" width="2298" height="924" role="img" aria-label="DAOVEZ Studio" focusable="false">
            <image href={iconSrc} width="800" height="924" />
            <image className="hero-wordmark" href={wordmarkSrc} x="800" width="1498" height="924" />
          </svg>
        </a>
        <h1 id="hero-title" className="hero-title" aria-label={headline}>
          <span className="hero-headline" aria-hidden="true">
            {words.map((word, w) => (
              <Fragment key={w}>
                {w > 0 && ' '}
                <span className="hero-word">
                  {Array.from(word).map(char => {
                    const i = letterIndex++
                    const next = letterDelays[i + 1] ?? letterDelays[i] + 80
                    return <span key={i} className={`hero-letter${i === totalLetters - 1 ? ' hero-letter--last' : ''}`} style={{ '--d': `${letterDelays[i]}ms`, '--caret': `${next - letterDelays[i]}ms` } as CSSProperties}>{char}</span>
                  })}
                </span>
              </Fragment>
            ))}
          </span>
        </h1>
        <p className="hero-subtitle">Software, automatización e inteligencia artificial.</p>
        <p className="hero-description">Construimos soluciones digitales para transformar empresas.</p>
        <div className="hero-actions">
          <a className="hero-button hero-button--primary" href="#soluciones">Explorar soluciones</a>
          <a className="hero-button" href="/contacto">Hablemos <span aria-hidden="true">→</span></a>
        </div>
      </div>
      <nav id="soluciones" className="hero-areas" aria-label="Áreas principales">
        {areas.map(([label, href], index) => (
          <span key={href}>
            {index > 0 && <span className="hero-areas-separator" aria-hidden="true">·</span>}
            <a href={href}>{label}</a>
          </span>
        ))}
      </nav>
    </section>
  )
}
