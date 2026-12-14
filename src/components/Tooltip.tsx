import { useCallback, useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import './tooltip.css'

/** Solo un tooltip abierto a la vez (por toque): al abrir uno se cierra el anterior */
let closeOpenTooltip: (() => void) | null = null

interface Props {
  /** Texto de ayuda */
  content: ReactNode
  /** Elemento que lo dispara (se vuelve focusable) */
  children: ReactNode
  className?: string
  /** start: alineado a la izquierda del dato; si no cabe en pantalla se alinea a la derecha */
  align?: 'start' | 'end'
  /** Selector de un elemento que el tooltip no debe tapar (si abajo no cabe, se abre hacia arriba) */
  avoid?: string
}

/** Distancia mínima a los bordes de la pantalla */
const EDGE = 20
const GAP = 10

/**
 * Tooltip accesible y reutilizable.
 * - Ratón: aparece al pasar por encima (CSS, con 100 ms de retardo).
 * - Teclado: aparece con el foco (tabindex="0"); Escape lo oculta.
 * - Táctil: se abre al tocar y se cierra al tocar fuera o con Escape.
 */
export default function Tooltip({ content, children, className, align = 'start', avoid }: Props) {
  const id = useId()
  const root = useRef<HTMLSpanElement>(null)
  const bubble = useRef<HTMLSpanElement>(null)
  const lastPointer = useRef('mouse')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const [placement, setPlacement] = useState<{ x: number, arrow: number, top: boolean }>({ x: 0, arrow: 16, top: false })

  const close = useCallback(() => setOpen(false), [])

  /* Posición calculada: dentro de la pantalla, con la flecha apuntando al dato, y hacia arriba si abajo no cabe */
  const measure = useCallback(() => {
    const trigger = root.current
    const tip = bubble.current
    if (!trigger || !tip) return
    const box = trigger.getBoundingClientRect()
    const width = tip.offsetWidth
    const height = tip.offsetHeight
    const viewport = document.documentElement.clientWidth
    let left = align === 'end' ? box.right - width : box.left
    if (left + width > viewport - EDGE) left = box.right - width
    left = Math.max(EDGE, Math.min(left, viewport - EDGE - width))
    const anchor = align === 'end' || left < box.left ? box.right - Math.min(18, box.width / 2) : box.left + Math.min(18, box.width / 2)
    const arrow = Math.max(16, Math.min(anchor - left, width - 16))
    let limit = window.innerHeight - EDGE
    const obstacle = avoid ? document.querySelector(avoid)?.getBoundingClientRect() : undefined
    if (obstacle && obstacle.top > box.bottom) limit = Math.min(limit, obstacle.top - 8)
    const top = box.bottom + GAP + height > limit && box.top - GAP - height >= EDGE
    setPlacement({ x: Math.round(left - box.left), arrow: Math.round(arrow), top })
  }, [align, avoid])

  function show() {
    measure()
    setDismissed(false)
    setActive(true)
  }

  /* Toque fuera y Escape mientras está visible */
  useEffect(() => {
    if (!open && !active) return
    function outside(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false)
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      setOpen(false)
      setDismissed(true)
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [open, active])

  useEffect(() => {
    if (!open) return
    if (closeOpenTooltip && closeOpenTooltip !== close) closeOpenTooltip()
    closeOpenTooltip = close
    return () => { if (closeOpenTooltip === close) closeOpenTooltip = null }
  }, [open, close])

  const classes = ['tooltip', open && 'is-open', dismissed && 'is-dismissed', placement.top && 'tooltip--top', className].filter(Boolean).join(' ')
  const position = { '--tooltip-x': `${placement.x}px`, '--tooltip-arrow': `${placement.arrow}px` } as CSSProperties

  return (
    <span
      ref={root}
      className={classes}
      style={position}
      tabIndex={0}
      aria-describedby={id}
      onPointerDown={event => { lastPointer.current = event.pointerType }}
      onPointerEnter={event => { if (event.pointerType === 'mouse') show() }}
      onPointerLeave={event => { if (event.pointerType === 'mouse') setActive(false) }}
      onFocus={show}
      onBlur={() => { setActive(false); setOpen(false); setDismissed(false) }}
      onClick={() => {
        if (lastPointer.current === 'mouse') return
        measure()
        setDismissed(false)
        setOpen(value => !value)
      }}
    >
      {children}
      <span ref={bubble} id={id} role="tooltip" className="tooltip-bubble">
        <span className="tooltip-arrow" aria-hidden="true" />
        {content}
      </span>
    </span>
  )
}
