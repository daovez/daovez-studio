import { useRef, type RefObject } from 'react'
import ChatAvatar, { type ChatMood } from './ChatAvatar'
interface Props {
  open: boolean
  pending: boolean
  mood: ChatMood | null
  onOpen: () => void
  onHoverStart: () => void
  onHoverEnd: (clicked: boolean) => void
  buttonRef: RefObject<HTMLButtonElement | null>
}
export default function ChatTrigger({ open, pending, mood, onOpen, onHoverStart, onHoverEnd, buttonRef }: Props) {
  const clicked = useRef(false)
  return <button ref={buttonRef} className="da-chat-trigger" type="button" aria-label="Abrir Pirri, tu asistente virtual" aria-haspopup="dialog" aria-expanded={open} aria-controls="daovez-ai-dialog" inert={open} aria-hidden={open}
    onPointerEnter={event => { if (event.pointerType !== 'mouse') return; clicked.current = false; onHoverStart() }}
    onPointerLeave={event => { if (event.pointerType === 'mouse') onHoverEnd(clicked.current) }}
    onFocus={event => { if (event.currentTarget.matches(':focus-visible')) { clicked.current = false; onHoverStart() } }}
    onBlur={() => onHoverEnd(true)}
    onClick={() => { clicked.current = true; onOpen() }}><ChatAvatar active={!open} processing={pending} mood={mood} /></button>
}
