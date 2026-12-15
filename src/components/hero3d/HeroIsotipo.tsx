import { useEffect, useRef, useState } from 'react'

type Mode = 'pending' | '3d' | 'static'

/* Decide si el dispositivo puede mover la escena 3D con soltura.
   Si no, se muestra la imagen estática del isotipo renderizado. */
function canRender3D() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
  if (nav.connection?.saveData) return false
  if (nav.deviceMemory !== undefined && nav.deviceMemory < 4) return false
  if (nav.hardwareConcurrency !== undefined && nav.hardwareConcurrency < 4) return false
  try {
    const probe = document.createElement('canvas')
    const gl = probe.getContext('webgl2', { failIfMajorPerformanceCaveat: true })
    if (!gl) return false
    const info = gl.getExtension('WEBGL_debug_renderer_info')
    const name = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : ''
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return !/swiftshader|llvmpipe|software|basic render/i.test(name)
  } catch {
    return false
  }
}

export default function HeroIsotipo() {
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [mode, setMode] = useState<Mode>(() => (canRender3D() ? 'pending' : 'static'))

  useEffect(() => {
    const element = canvas.current
    const hero = stage.current?.closest<HTMLElement>('.hero')
    if (mode !== 'pending' || !element || !hero) return
    let dispose: (() => void) | undefined
    let cancelled = false
    const fallback = () => {
      dispose?.()
      dispose = undefined
      if (!cancelled) setMode('static')
    }
    const lite = window.matchMedia('(max-width: 1023px), (pointer: coarse)').matches
    import('./isotipoScene')
      .then(({ createIsotipoScene }) => {
        if (cancelled) return
        dispose = createIsotipoScene({ canvas: element, pointerTarget: hero, lite, onSlow: fallback })
        setMode('3d')
      })
      .catch(fallback)
    element.addEventListener('webglcontextlost', fallback)
    return () => {
      cancelled = true
      element.removeEventListener('webglcontextlost', fallback)
      dispose?.()
    }
    // Solo se inicializa una vez: los cambios posteriores de modo solo pueden ir hacia la versión estática
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div ref={stage} className={`hero-stage hero-stage--${mode}`} role="img" aria-label="Isotipo de daovez studio">
      {mode === 'static' && <picture className="hero-stage-still" aria-hidden="true">
        <source type="image/avif" srcSet="/images/brand/isotipo-3d-480.avif 480w, /images/brand/isotipo-3d-960.avif 960w" sizes="(max-width: 767px) 78vw, 560px" />
        <img src="/images/brand/isotipo-3d-960.webp" srcSet="/images/brand/isotipo-3d-480.webp 480w, /images/brand/isotipo-3d-960.webp 960w" sizes="(max-width: 767px) 78vw, 560px" width={960} height={960} alt="" decoding="async" />
      </picture>}
      {mode !== 'static' && <canvas ref={canvas} className="hero-stage-canvas" aria-hidden="true" />}
    </div>
  )
}
