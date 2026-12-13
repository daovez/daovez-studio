import { useEffect, useRef } from 'react'
import './heroMesh.css'

/* Mesh gradient animado con los colores del logo de daovez studio.
   Solo CSS (radial-gradient + transform); el cursor desplaza ligeramente la malla. */
export default function HeroBackground() {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = root.current
    const hero = element?.closest<HTMLElement>('.hero') ?? element?.parentElement
    if (!element || !hero) return
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 901px)')
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let x = 0
    let y = 0

    function apply() {
      frame = 0
      element!.style.setProperty('--mesh-x', x.toFixed(3))
      element!.style.setProperty('--mesh-y', y.toFixed(3))
    }
    function move(event: PointerEvent) {
      if (!finePointer.matches || motion.matches) return
      const box = hero!.getBoundingClientRect()
      x = (event.clientX - box.left) / box.width - .5
      y = (event.clientY - box.top) / box.height - .5
      if (!frame) frame = requestAnimationFrame(apply)
    }
    function leave() {
      x = 0
      y = 0
      if (!frame) frame = requestAnimationFrame(apply)
    }
    hero.addEventListener('pointermove', move, { passive: true })
    hero.addEventListener('pointerleave', leave)
    return () => {
      hero.removeEventListener('pointermove', move)
      hero.removeEventListener('pointerleave', leave)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div ref={root} className="hero-background" aria-hidden="true">
      <div className="hero-mesh">
        <span className="mesh-blob mesh-blue" />
        <span className="mesh-blob mesh-violet" />
        <span className="mesh-blob mesh-magenta" />
        <span className="mesh-blob mesh-orange" />
        <span className="mesh-blob mesh-yellow" />
      </div>
      <div className="hero-mesh-veil" />
    </div>
  )
}
