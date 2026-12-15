import { useEffect, useRef } from 'react'

/** Load the renderer separately so copy and navigation render immediately. */
export default function HeroTesseract() {
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const element = stage.current
    const surface = canvas.current
    if (!element || !surface) return
    let cancelled = false
    let dispose: (() => void) | undefined
    import('./tesseractScene').then(({ createTesseractScene }) => {
      if (cancelled) return
      dispose = createTesseractScene(surface, element)
      element.dataset.ready = 'true'
    }).catch(() => {
      // A procedural vector fallback remains visible when WebGL is unavailable.
      if (!cancelled) element.dataset.ready = 'false'
    })
    return () => { cancelled = true; dispose?.() }
  }, [])

  return (
    <div ref={stage} className="home-tesseract" role="img" aria-label="Tesseracto tridimensional de DAOVEZ Studio, con dos cubos conectados y líneas en tonos azul, violeta, magenta y naranja.">
      <svg className="home-tesseract-fallback" viewBox="0 0 400 400" aria-hidden="true" focusable="false">
        <g fill="none" strokeWidth="1" strokeLinejoin="round">
          <path stroke="var(--text-muted)" strokeOpacity=".7" d="M200 45 335 120 335 275 200 355 65 275 65 120Z M65 120 200 200 335 120 M200 200V355" />
          <path stroke="var(--text-muted)" strokeOpacity=".3" d="M200 45V200 M65 275 200 200 335 275" />
          <path stroke="var(--text-muted)" strokeOpacity=".7" d="M200 125 265 162 265 237 200 275 135 237 135 162Z M135 162 200 200 265 162 M200 200V275" />
          <path stroke="var(--text-muted)" strokeOpacity=".4" d="M200 45V125 M335 120 265 162 M335 275 265 237 M200 355V275 M65 275 135 237 M65 120 135 162" />
        </g>
      </svg>
      <canvas ref={canvas} className="home-tesseract-canvas" aria-hidden="true" />
    </div>
  )
}
