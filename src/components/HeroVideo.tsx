import { useEffect, useRef, useState } from 'react'
import HeroBackground from './HeroBackground'

interface Props {
  /** Vídeo principal en WebM (VP9/AV1) */
  webm: string
  /** Alternativa MP4 (H.264) para Safari y navegadores sin WebM */
  mp4: string
  /** Imagen WebP de respaldo: póster, móviles, ahorro de datos y movimiento reducido */
  poster: string
}

/** Decide si merece la pena cargar el vídeo (no en móvil, ahorro de datos, red lenta ni movimiento reducido). */
function canPlayVideo(): boolean {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  if (window.matchMedia('(max-width: 767px)').matches) return false
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection
  if (connection?.saveData) return false
  if (connection?.effectiveType && /(^|-)2g|3g/.test(connection.effectiveType)) return false
  return true
}

/**
 * Fondo de vídeo a pantalla completa con capas de respaldo:
 * 1) fondo animado de la marca (siempre, por si faltan los archivos),
 * 2) imagen WebP si existe,
 * 3) vídeo WebM/MP4 si existe y las condiciones lo permiten.
 */
export default function HeroVideo({ webm, mp4, poster }: Props) {
  const video = useRef<HTMLVideoElement>(null)
  const [useVideo] = useState(canPlayVideo)
  const [posterReady, setPosterReady] = useState(false)
  const [videoReady, setVideoReady] = useState(false)
  const [videoFailed, setVideoFailed] = useState(false)

  /* Precarga silenciosa del póster: solo se muestra si existe */
  useEffect(() => {
    const image = new Image()
    image.decoding = 'async'
    image.onload = () => setPosterReady(true)
    image.src = poster
  }, [poster])

  /* Pausa el vídeo cuando no se ve (otra pestaña o fuera de pantalla) para ahorrar batería */
  useEffect(() => {
    const element = video.current
    if (!element || !useVideo) return
    let visible = true
    const sync = () => {
      if (visible && !document.hidden) element.play().catch(() => {})
      else element.pause()
    }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync() }, { threshold: .05 })
    observer.observe(element)
    document.addEventListener('visibilitychange', sync)
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', sync) }
  }, [useVideo])

  return (
    <div className="hero-video" aria-hidden="true">
      <HeroBackground />
      <div className={`hero-video-media${posterReady || videoReady ? ' is-ready' : ''}`}>
        {posterReady && <img className="hero-video-poster" src={poster} alt="" decoding="async" />}
        {useVideo && !videoFailed && (
          <video
            ref={video}
            className={`hero-video-player${videoReady ? ' is-playing' : ''}`}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            disablePictureInPicture
            onPlaying={() => setVideoReady(true)}
            onError={() => setVideoFailed(true)}
          >
            <source src={webm} type="video/webm" />
            <source src={mp4} type="video/mp4" onError={() => setVideoFailed(true)} />
          </video>
        )}
      </div>
      <div className="hero-video-overlay" />
    </div>
  )
}
