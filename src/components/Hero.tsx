import HeroBackground from './HeroBackground'
import { useEffect, useState } from 'react'
const logoSrc = '/images/brand/logo-d-transparente.png'
const headline = 'Tecnología con propósito.'
export default function Hero() {
  const [characters, setCharacters] = useState(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ? headline.length : 0,
  )
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (motion.matches) return
    let interval: ReturnType<typeof setInterval> | undefined
    let index = 0
    const start = setTimeout(() => {
      interval = setInterval(() => {
        index += 1
        setCharacters(index)
        if (index >= headline.length) clearInterval(interval)
      }, 85)
    }, 650)
    const stop = () => {
      if (!motion.matches) return
      clearTimeout(start)
      clearInterval(interval)
      setCharacters(headline.length)
    }
    motion.addEventListener('change', stop)
    return () => {
      clearTimeout(start)
      clearInterval(interval)
      motion.removeEventListener('change', stop)
    }
  }, [])
  return (
    <section className="hero" aria-labelledby="hero-title">
      <HeroBackground />
      <div className="hero-content">
        <a href="/" aria-label="DAOVEZ Studio — Inicio">
        <svg className="hero-logo" viewBox="0 0 2340 840" width="2340" height="840" role="img" aria-label="DAOVEZ Studio, marca registrada" focusable="false">
          <defs>
            <clipPath id="brand-symbol-area"><rect width="680" height="840" /></clipPath>
            <clipPath id="brand-wordmark-area"><rect x="680" width="1660" height="840" /></clipPath>
          </defs>
          <image href={logoSrc} width="2340" height="840" clipPath="url(#brand-symbol-area)" />
          <image className="hero-wordmark" href={logoSrc} width="2340" height="840" clipPath="url(#brand-wordmark-area)" />
          <text x="2140" y="335" fill="currentColor" fontFamily="var(--font-sans)" fontSize="110" fontWeight="400" aria-hidden="true">®</text>
        </svg>
        </a>
        <span className="hero-divider" aria-hidden="true" />
        <h1 id="hero-title" className="hero-title" aria-label={headline}>
          <span className="hero-typewriter" aria-hidden="true">
            <span className="hero-typewriter-measure">{headline}</span>
            <span className="hero-typewriter-text">{headline.slice(0, characters)}</span>
          </span>
        </h1>
      </div>
    </section>
  )
}
