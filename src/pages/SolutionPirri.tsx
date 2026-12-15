import { useEffect, useRef, useState } from 'react'
import ChatAvatar from '../components/chatbot/ChatAvatar'

/* Pirri's face for the AI card: eyes follow the cursor, and it smiles wider while the card is hovered. */
export default function SolutionPirri() {
  const ref = useRef<HTMLDivElement>(null)
  const [hovered, setHovered] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const card = el.closest<HTMLElement>('a, [data-pirri-host]')
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let pointer: { x: number; y: number } | null = null

    function update() {
      frame = 0
      if (!el || !pointer) return
      const box = el.getBoundingClientRect()
      const dx = pointer.x - (box.left + box.width / 2)
      const dy = pointer.y - (box.top + box.height * .4)
      const distance = Math.hypot(dx, dy) || 1
      /* Pull toward the cursor, easing out with distance; at most 6 units in the 100-unit face. */
      const reach = Math.min(6, distance / 40)
      el.style.setProperty('--gaze-x', ((dx / distance) * reach).toFixed(2))
      el.style.setProperty('--gaze-y', ((dy / distance) * reach * .8).toFixed(2))
    }
    function onMove(event: PointerEvent) {
      if (motion.matches) return
      pointer = { x: event.clientX, y: event.clientY }
      if (!frame) frame = requestAnimationFrame(update)
    }
    function recenter() {
      pointer = null
      el?.style.setProperty('--gaze-x', '0')
      el?.style.setProperty('--gaze-y', '0')
    }
    const enter = () => setHovered(true)
    const leave = () => setHovered(false)

    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', recenter)
    motion.addEventListener('change', recenter)
    card?.addEventListener('pointerenter', enter)
    card?.addEventListener('pointerleave', leave)
    card?.addEventListener('focus', enter)
    card?.addEventListener('blur', leave)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', recenter)
      motion.removeEventListener('change', recenter)
      card?.removeEventListener('pointerenter', enter)
      card?.removeEventListener('pointerleave', leave)
      card?.removeEventListener('focus', enter)
      card?.removeEventListener('blur', leave)
    }
  }, [])

  return <div ref={ref} className="solution-pirri"><ChatAvatar mood={hovered ? 'excited' : null} /></div>
}
