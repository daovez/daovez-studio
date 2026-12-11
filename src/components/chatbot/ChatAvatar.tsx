import { useEffect, useId, useRef } from 'react'
import './chatAvatar.css'

interface Props {
  active?: boolean
  processing?: boolean
}

export default function ChatAvatar({ active = true, processing = false }: Props) {
  const id = useId()
  const avatarRef = useRef<SVGSVGElement>(null)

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
    }
    function schedule() {
      nextBlink = setTimeout(() => {
        if (!avatar) return
        const double = Math.random() < .18
        avatar.setAttribute('data-blink', double ? 'double' : 'single')
        finishBlink = setTimeout(() => avatar.removeAttribute('data-blink'), double ? 480 : 220)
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

  return (
    <svg ref={avatarRef} className={`da-chat-avatar${processing && active ? ' is-processing' : ''}`} viewBox="500 250 520 500" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}-head`} x1="590" y1="365" x2="900" y2="720" gradientUnits="userSpaceOnUse">
          <stop stopColor="#171b2d" />
          <stop offset="1" stopColor="#090d1e" />
        </linearGradient>
        <radialGradient id={`${id}-eye`} cx="48%" cy="47%" r="68%">
          <stop stopColor="#effcff" />
          <stop offset=".2" stopColor="#d0f4ff" />
          <stop offset=".48" stopColor="#6bd5ff" />
          <stop offset=".76" stopColor="#2087ff" />
          <stop offset="1" stopColor="#164dff" />
        </radialGradient>
        <filter id={`${id}-glow`} x="-60%" y="-50%" width="220%" height="200%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
        {/* Independent silhouettes traced in the coordinates of the supplied reference. */}
        <path id={`${id}-left-eye`} d="M662 475Q662 471 665 475L712 544Q714 548 709 548H673Q667 548 667 554V590Q667 596 664 591L617 523Q614 519 619 519H657Q662 519 662 513Z" />
        <path id={`${id}-right-eye`} d="M856 475Q856 471 859 475L906 544Q908 548 903 548H867Q861 548 861 554V590Q861 596 858 591L811 523Q808 519 813 519H851Q856 519 856 513Z" />
      </defs>
      <g className="da-chat-avatar-antenna" fill={`url(#${id}-head)`} stroke="var(--text-primary)" strokeOpacity=".12" strokeWidth="1.5">
        <path d="M790 368Q800 345 820 324L839 337Q824 352 815 370Z" />
        <circle cx="849" cy="307" r="35" />
      </g>
      <path className="da-chat-avatar-head" d="M755 366C623 362 536 426 536 556C536 672 592 720 713 720H810C931 720 985 668 985 562C985 433 913 365 790 366Z" fill={`url(#${id}-head)`} stroke="var(--text-primary)" strokeOpacity=".16" strokeWidth="1.5" />
      <g className="da-chat-eye">
        <g className="da-chat-eye-light">
          <use href={`#${id}-left-eye`} fill="#1264ff" filter={`url(#${id}-glow)`} opacity=".8" />
          <use href={`#${id}-left-eye`} fill={`url(#${id}-eye)`} />
        </g>
      </g>
      <g className="da-chat-eye">
        <g className="da-chat-eye-light">
          <use href={`#${id}-right-eye`} fill="#1264ff" filter={`url(#${id}-glow)`} opacity=".8" />
          <use href={`#${id}-right-eye`} fill={`url(#${id}-eye)`} />
        </g>
      </g>
    </svg>
  )
}
