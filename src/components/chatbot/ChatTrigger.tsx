import type { RefObject } from 'react'
import ChatAvatar from './ChatAvatar'
interface Props { open: boolean; pending: boolean; onOpen: () => void; buttonRef: RefObject<HTMLButtonElement | null> }
export default function ChatTrigger({ open, pending, onOpen, buttonRef }: Props) {
  return <button ref={buttonRef} className="da-chat-trigger" type="button" aria-label="Abrir daovez ai" aria-haspopup="dialog" aria-expanded={open} aria-controls="daovez-ai-dialog" inert={open} aria-hidden={open} onClick={onOpen}><ChatAvatar active={!open} processing={pending} /></button>
}
