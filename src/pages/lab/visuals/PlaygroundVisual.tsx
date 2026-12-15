import { useEffect, useRef } from 'react'

/* Geometric dot matrix: a slow interference wave runs through it and dots ease away from the cursor. */
export default function PlaygroundVisual() {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const el = canvas.current
    const ctx = el?.getContext('2d')
    if (!el || !ctx) return
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let visible = false
    let width = 0, height = 0, gap = 20, cols = 0, rows = 0
    let offsets = new Float32Array(0)
    const target = { x: 0, y: 0 }
    const cursor = { x: 0, y: 0 }
    let presence = 0, wanted = 0  // cursor influence fades in/out instead of jumping

    function resize() {
      if (!el || !ctx) return
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      width = el.clientWidth; height = el.clientHeight
      el.width = Math.round(width * ratio); el.height = Math.round(height * ratio)
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      gap = Math.max(18, Math.min(28, height / 11))
      cols = Math.ceil(width / gap); rows = Math.ceil(height / gap)
      offsets = new Float32Array(cols * rows * 2)
      draw(performance.now())
    }
    function draw(time: number) {
      if (!ctx) return
      const still = motion.matches
      const t = still ? 0 : time / 1000
      cursor.x += (target.x - cursor.x) * (still ? 1 : .12)
      cursor.y += (target.y - cursor.y) * (still ? 1 : .12)
      presence += (wanted - presence) * (still ? 1 : .08)
      ctx.clearRect(0, 0, width, height)
      const reach = gap * 5
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const i = (row * cols + col) * 2
          const x = col * gap + gap / 2, y = row * gap + gap / 2
          const dx = x - cursor.x, dy = y - cursor.y
          const distance = Math.hypot(dx, dy) || 1
          const force = Math.max(0, 1 - distance / reach) * presence
          const push = force * force * gap * .9
          offsets[i] += ((dx / distance) * push - offsets[i]) * (still ? 1 : .16)
          offsets[i + 1] += ((dy / distance) * push - offsets[i + 1]) * (still ? 1 : .16)
          const wave = Math.sin(col * .45 + t * 1.2) * Math.sin(row * .55 - t * .9)
          const r = .9 + (wave + 1) * .55 + force * 1.6
          const alpha = .16 + (wave + 1) * .14 + force * .5
          ctx.fillStyle = `rgba(245, 243, 239, ${Math.min(alpha, .95)})`
          ctx.beginPath(); ctx.arc(x + offsets[i], y + offsets[i + 1], r, 0, Math.PI * 2); ctx.fill()
        }
      }
    }
    function loop(time: number) {
      draw(time)
      frame = visible && !motion.matches ? requestAnimationFrame(loop) : 0
    }
    function start() { if (!frame && visible && !motion.matches) frame = requestAnimationFrame(loop) }
    function move(event: PointerEvent) {
      if (!el) return
      const box = el.getBoundingClientRect()
      target.x = event.clientX - box.left; target.y = event.clientY - box.top
      if (presence < .05) { cursor.x = target.x; cursor.y = target.y }
      wanted = 1
      if (motion.matches) draw(0)
    }
    function leave() { wanted = 0; if (motion.matches) draw(0) }

    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; start() })
    observer.observe(el)
    const sizer = new ResizeObserver(resize)
    sizer.observe(el)
    const host = el.closest('article') ?? el
    host.addEventListener('pointermove', move as EventListener)
    host.addEventListener('pointerleave', leave)
    const onMotion = () => { cancelAnimationFrame(frame); frame = 0; draw(0); start() }
    motion.addEventListener('change', onMotion)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect(); sizer.disconnect()
      host.removeEventListener('pointermove', move as EventListener)
      host.removeEventListener('pointerleave', leave)
      motion.removeEventListener('change', onMotion)
    }
  }, [])

  return <canvas ref={canvas} className="lab-playground" />
}
