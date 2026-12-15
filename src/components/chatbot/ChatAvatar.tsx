import { useEffect, useId, useRef, useState } from 'react'
import './chatAvatar.css'

export type ChatMood = 'happy' | 'excited' | 'wink' | 'surprised' | 'sad' | 'thinking'

interface Props {
  active?: boolean
  processing?: boolean
  /** Expresión impuesta desde fuera (p. ej. triste tras un error); si no, la cara cambia sola. */
  mood?: ChatMood | null
}

/* Todas las bocas usan la misma estructura (M + C) para que el navegador pueda interpolar entre ellas. */
const mouths: Record<ChatMood, string> = {
  happy: 'M19.5 58C26 87 74 87 80.5 58',
  excited: 'M17 54C22 94 78 94 83 54',
  wink: 'M24 60C34 82 70 84 80 56',
  surprised: 'M41 68C42 79 58 79 59 68',
  sad: 'M25 80C33 59 67 59 75 80',
  thinking: 'M32 70C42 64 56 74 68 67',
}

/* Expresiones que aparecen solas de vez en cuando, con su duración */
const idleMoods: [ChatMood, number][] = [['surprised', 1700], ['wink', 1400], ['surprised', 1700], ['excited', 1800], ['sad', 2600]]

function face(paint: string, mood: ChatMood) {
  return (
    <>
      <path className="da-chat-brow da-chat-brow--left" d="M23 21L42 13" fill="none" stroke={paint} strokeWidth="5" strokeLinecap="round" />
      <path className="da-chat-brow da-chat-brow--right" d="M58 13L77 21" fill="none" stroke={paint} strokeWidth="5" strokeLinecap="round" />
      {/* La mirada se desplaza con --gaze-x / --gaze-y (0 por defecto), sin interferir con el parpadeo */}
      <g className="da-chat-gaze">
        <g className="da-chat-eye da-chat-eye--left"><circle cx="35" cy="31" r="9" /></g>
        <g className="da-chat-eye da-chat-eye--right"><circle cx="65" cy="31" r="9" /></g>
      </g>
      <g className="da-chat-gaze da-chat-gaze--soft">
        <path className="da-chat-mouth" d={mouths[mood]} fill="none" stroke={paint} strokeWidth="8.5" />
        <circle className="da-chat-mouth-o" cx="50" cy="70" r="9" fill="none" stroke={paint} strokeWidth="7" />
      </g>
    </>
  )
}

export default function ChatAvatar({ active = true, processing = false, mood = null }: Props) {
  const id = useId()
  const avatarRef = useRef<SVGSVGElement>(null)
  const [idleMood, setIdleMood] = useState<ChatMood>('happy')

  /* Cambios de expresión espontáneos mientras está en reposo */
  useEffect(() => {
    if (!active || mood || processing) { setIdleMood('happy'); return }
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (motion.matches) return
    let timer: ReturnType<typeof setTimeout>
    function next() {
      timer = setTimeout(() => {
        if (document.hidden) { next(); return }
        const [picked, duration] = idleMoods[Math.floor(Math.random() * idleMoods.length)]
        setIdleMood(picked)
        timer = setTimeout(() => { setIdleMood('happy'); next() }, duration)
      }, 6000 + Math.random() * 7000)
    }
    next()
    return () => clearTimeout(timer)
  }, [active, mood, processing])

  const current: ChatMood = processing ? 'thinking' : mood ?? idleMood

  useEffect(() => {
    const avatar = avatarRef.current
    if (!avatar || !active) return
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let nextBlink: ReturnType<typeof setTimeout> | undefined
    let finishBlink: ReturnType<typeof setTimeout> | undefined

    function clear() {
      clearTimeout(nextBlink)
      clearTimeout(finishBlink)
      avatar?.removeAttribute('data-blink')
      avatar?.removeAttribute('data-brows')
      avatar?.removeAttribute('data-look')
    }
    function schedule() {
      nextBlink = setTimeout(() => {
        if (!avatar) return
        const roll = Math.random()
        if (roll < .3) {
          /* Gesto de cejas: las dos, o solo una como intrigado */
          avatar.setAttribute('data-brows', roll < .18 ? 'raise' : 'one')
          finishBlink = setTimeout(() => avatar.removeAttribute('data-brows'), 1100)
        } else if (roll < .55) {
          /* Mirar de reojo hacia un lado */
          avatar.setAttribute('data-look', Math.random() < .5 ? 'left' : 'right')
          finishBlink = setTimeout(() => avatar.removeAttribute('data-look'), 1500)
        } else {
          const double = roll > .88
          avatar.setAttribute('data-blink', double ? 'double' : 'single')
          finishBlink = setTimeout(() => avatar.removeAttribute('data-blink'), double ? 480 : 220)
        }
        schedule()
      }, 4000 + Math.random() * 4000)
    }
    function sync() {
      clear()
      if (!motion.matches && !document.hidden) schedule()
    }
    sync()
    motion.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    return () => {
      clear()
      motion.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [active])

  const reducedMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  return (
    <svg ref={avatarRef} className={`da-chat-avatar${processing && active ? ' is-processing' : ''}`} data-mood={current} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <defs>
        {/* Degradado con los colores del logo; gira lentamente para el efecto multicolor */}
        <linearGradient id={`${id}-spectrum`} x1="12" y1="18" x2="88" y2="88" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="var(--avatar-low)" />
          <stop offset=".3" stopColor="var(--avatar-mid)" />
          <stop offset=".55" stopColor="var(--avatar-high)" />
          <stop offset=".8" stopColor="var(--avatar-mid)" />
          <stop offset="1" stopColor="var(--avatar-low)" />
          {!reducedMotion && <animateTransform attributeName="gradientTransform" type="rotate" values="0 50 50;360 50 50" dur="7s" repeatCount="indefinite" />}
        </linearGradient>
        <filter id={`${id}-glow`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      <g className="da-chat-face">
        <g className="da-chat-eye-light" fill={`url(#${id}-spectrum)`}>
          <g filter={`url(#${id}-glow)`} opacity=".85">{face(`url(#${id}-spectrum)`, current)}</g>
          {face(`url(#${id}-spectrum)`, current)}
        </g>
      </g>
    </svg>
  )
}
