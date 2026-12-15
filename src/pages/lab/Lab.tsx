import { useEffect } from 'react'
import { experiments, statusLabels, type Experiment } from './experiments'
import './lab.css'

function ExperimentAction({ access }: { access: NonNullable<Experiment['access']> }) {
  const content = <>{access.label}<span aria-hidden="true">↗</span></>
  if (access.kind === 'link') return <a className="lab-action" href={access.href}>{content}</a>
  return <button type="button" className="lab-action" onClick={() => window.dispatchEvent(new Event(access.event))}>{content}</button>
}

export default function Lab() {
  useEffect(() => {
    const previous = document.title
    document.title = 'Lab — DAOVEZ Studio'
    return () => { document.title = previous }
  }, [])

  return (
    <section className="lab-page" aria-labelledby="lab-title">
      <header className="lab-intro">
        <h1 id="lab-title">Experimentar. Construir. Descubrir.</h1>
        <p>Nuestro espacio de investigación y experimentación tecnológica.</p>
      </header>
      <ul className="lab-bento">
        {experiments.map(({ id, name, summary, status, size, Visual, access }) => (
          <li key={id} className={`lab-cell lab-cell--${size}`}>
            <article className={`lab-module lab-module--${id}`} aria-labelledby={`lab-${id}`} data-pirri-host={id === 'pirri' ? '' : undefined}>
              <div className="lab-visual" aria-hidden="true"><Visual /></div>
              <div className="lab-caption">
                <h2 id={`lab-${id}`}>{name}</h2>
                <p>{summary}</p>
              </div>
              <span className="lab-status">{statusLabels[status]}</span>
              {access && <div className="lab-actions"><ExperimentAction access={access} /></div>}
            </article>
          </li>
        ))}
      </ul>
    </section>
  )
}
