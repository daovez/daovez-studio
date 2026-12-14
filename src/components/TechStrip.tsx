import { techLogos } from './techLogos'

/** Franja fina «Trabajamos con» y logos monocromo locales */
export default function TechStrip() {
  return (
    <div className="tech-strip">
      <p className="tech-strip-label" id="tech-strip-label">Trabajamos con</p>
      <ul className="tech-strip-list" aria-labelledby="tech-strip-label">
        {techLogos.map(({ name, path }) => (
          <li key={name}>
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d={path} /></svg>
            <span>{name}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
