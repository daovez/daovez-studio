import { useEffect, type CSSProperties } from 'react'
import SolutionFlow from './SolutionFlow'
import SolutionPirri from './SolutionPirri'

type Solution = {
  id: 'web' | 'automation' | 'ai' | 'software'
  title: string
  href: string
  // Replace one image here; layout, text and destination stay independent. null = animated artwork (n8n flow / Pirri).
  image: { src: string; width: number; height: number; fit?: 'cover' | 'contain'; position?: string; scale?: number; rotation?: number } | null
}

const solutions: Solution[] = [
  { id: 'web', title: 'Desarrollo web y diseño', href: '/desarrollo-web', image: { src: '/images/soluciones/desarrollo-web-smartphone.webp', width: 1024, height: 1535, position: '50% 50%' } },
  { id: 'automation', title: 'Automatización de procesos', href: '/automatizacion', image: null },
  { id: 'ai', title: 'Inteligencia artificial', href: '/inteligencia-artificial', image: null },
  { id: 'software', title: 'Software empresarial', href: '/software', image: { src: '/images/soluciones/software-empresarial-tablet.webp', width: 1024, height: 1536, position: '50% 50%' } },
]

function CardArtwork({ solution }: { solution: Solution }) {
  const { image } = solution
  if (!image) return solution.id === 'automation' ? <SolutionFlow /> : <SolutionPirri />
  return <img className="solution-poster-image" src={image.src} alt="" width={image.width} height={image.height} decoding="async" loading="eager" style={{ objectFit: image.fit ?? 'cover', objectPosition: image.position ?? 'center', '--image-scale': image.scale ?? 1, '--image-rotation': `${image.rotation ?? 0}deg` } as CSSProperties} />
}

export default function Solutions() {
  useEffect(() => {
    const previous = document.title
    document.title = 'Soluciones — DAOVEZ Studio'
    return () => { document.title = previous }
  }, [])

  return (
    <section className="solutions-page" aria-label="Soluciones digitales">
      <ul className="solutions-cards">
        {solutions.map(solution => <li key={solution.id}>
          <a className={`solution-poster solution-poster--${solution.id}`} href={solution.href} aria-labelledby={`solution-${solution.id}-title`}>
            <h2 id={`solution-${solution.id}-title`}>{solution.title}</h2>
            <div className="solution-poster-artwork" aria-hidden="true"><CardArtwork solution={solution} /></div>
          </a>
        </li>)}
      </ul>
    </section>
  )
}
