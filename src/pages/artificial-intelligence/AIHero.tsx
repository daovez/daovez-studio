import { useEffect } from 'react'
import type { ServicePageContent } from '../services/servicePages'
import AIAgentDemo from './AIAgentDemo'
import './ai.css'

const AI_TECHNOLOGIES = [
  { name: 'OpenAI', src: '/images/brand/automation/openai.svg' },
  { name: 'Claude', src: '/images/brand/ai/anthropic.svg' },
  { name: 'Gemini', src: '/images/brand/ai/googlegemini.svg' },
  { name: 'Python', src: '/images/brand/ai/python.svg' },
  { name: 'LangChain', src: '/images/brand/ai/langchain.svg' },
  { name: 'Supabase', src: '/images/brand/automation/supabase.svg' },
]

export default function AIHero({ content }: { content: ServicePageContent }) {
  useEffect(() => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    if (!meta) return
    const previous = meta.content
    meta.content = content.description
    return () => { meta.content = previous }
  }, [content.description])

  return (
    <section className="hero ai-hero" aria-labelledby="service-title">
      <div className="ai-hero-layout">
        <div className="ai-main-grid">
          <div className="ai-copy">
            <p className="ai-eyebrow">INTELIGENCIA ARTIFICIAL</p>
            <h1 id="service-title">{content.title}</h1>
            <p className="ai-description">{content.description}</p>
            <div className="ai-actions">
              <a className="hero-button hero-button--primary" href="/contacto">
                Hablemos de IA <span aria-hidden="true">→</span>
              </a>
              <a className="hero-button ai-secondary" href="#ai-demo">
                Ver demostración <span aria-hidden="true">→</span>
              </a>
            </div>
            <p className="ai-capabilities">
              Asistentes IA <span aria-hidden="true">·</span>
              Agentes inteligentes <span aria-hidden="true">·</span>
              RAG <span aria-hidden="true">·</span>
              Análisis de datos <span aria-hidden="true">·</span>
              Privacidad
            </p>
          </div>

          <AIAgentDemo />
        </div>

        <footer className="ai-technologies" aria-label="Tecnologías de integración">
          <div className="ai-technologies-heading">
            <span>Opciones de integración</span>
            <small>Referencias tecnológicas; sin asociación comercial implícita.</small>
          </div>
          <ul>
            {AI_TECHNOLOGIES.map(({ name, src }) => (
              <li key={name}>
                <img src={src} alt="" aria-hidden="true" loading="lazy" />
                <span>{name}</span>
              </li>
            ))}
          </ul>
        </footer>
      </div>
    </section>
  )
}
