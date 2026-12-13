import { useEffect, useRef } from 'react'
import ChatAvatar, { type ChatMood } from './ChatAvatar'
import ChatInput from './ChatInput'
import ChatMessage from './ChatMessage'
import ChatSuggestions from './ChatSuggestions'
import type { ChatMessageData } from './types'
interface Props {
  open: boolean
  messages: ChatMessageData[]
  pending: boolean
  mood: ChatMood | null
  onClose: () => void
  onSend: (text: string) => void
}
export default function ChatWindow({ open, messages, pending, mood, onClose, onSend }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const logRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (open) closeRef.current?.focus({ preventScroll: true })
  }, [open])
  useEffect(() => {
    if (open && logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight
  }, [messages, pending, open])
  return (
    <div id="daovez-ai-dialog" className="da-chat-window" role="dialog" aria-modal="false" aria-labelledby="daovez-ai-title" aria-describedby="daovez-ai-demo" inert={!open} aria-hidden={!open}>
      <header className="da-chat-header">
        <ChatAvatar active={open} processing={pending} mood={mood} />
        <h2 id="daovez-ai-title">daovez ai</h2>
        <button ref={closeRef} type="button" className="da-chat-close" aria-label="Minimizar daovez ai" onClick={onClose}><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 12h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg></button>
      </header>
      <div className="da-chat-conversation" ref={logRef} tabIndex={0} role="region" aria-label="Conversación con daovez ai">
        <div role="log" aria-label="Mensajes" aria-live={open ? 'polite' : 'off'} aria-relevant="additions" aria-atomic="false">
          {messages.map(message => <ChatMessage key={message.id} message={message} />)}
        </div>
        {messages.length === 1 && <>
          <p className="da-chat-intro">Hablemos de tu próximo proyecto.</p>
          <ChatSuggestions onSelect={onSend} disabled={pending} />
        </>}
        <p className="da-chat-status" role="status">{pending ? 'Preparando respuesta…' : ''}</p>
      </div>
      <p className="da-chat-demo" id="daovez-ai-demo">Demostración · Respuestas simuladas</p>
      <ChatInput onSend={onSend} pending={pending} />
    </div>
  )
}
