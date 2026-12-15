import { useEffect, useRef } from 'react'

export default function EditorialPhoto() {
  const photo = useRef<HTMLElement>(null)

  useEffect(() => {
    const element = photo.current
    const hero = element?.closest('section')
    if (!element || !hero) return
    const motion = matchMedia('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine) and (min-width: 1024px)')
    let frame = 0
    let x = 0
    let y = 0
    function render() {
      frame = 0
      element!.style.setProperty('--photo-x', `${x}px`)
      element!.style.setProperty('--photo-y', `${y}px`)
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(render) }
    function move(event: PointerEvent) {
      if (!motion.matches || event.pointerType !== 'mouse') return
      const bounds = hero!.getBoundingClientRect()
      x = ((event.clientX - bounds.left) / bounds.width - .5) * 8
      y = ((event.clientY - bounds.top) / bounds.height - .5) * 6
      schedule()
    }
    function reset() { x = 0; y = 0; schedule() }
    hero.addEventListener('pointermove', move)
    hero.addEventListener('pointerleave', reset)
    motion.addEventListener('change', reset)
    return () => {
      cancelAnimationFrame(frame)
      hero.removeEventListener('pointermove', move)
      hero.removeEventListener('pointerleave', reset)
      motion.removeEventListener('change', reset)
    }
  }, [])

  return (
    <figure ref={photo} className="web-editorial-photo">
      <img src="/images/desarrollo-web/editorial-hands.webp" width={735} height={478}
        alt="Portátil sostenido entre dos manos con una composición de diseño editorial en pantalla"
        fetchPriority="high" loading="eager" decoding="async" />
    </figure>
  )
}
