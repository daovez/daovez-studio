import { useState } from 'react'
interface Props { onSend: (text: string) => void; pending: boolean }
export default function ChatInput({ onSend, pending }: Props) {
  const [value, setValue] = useState('')
  return <form className="da-chat-input" onSubmit={event => {
    event.preventDefault()
    const text = value.trim()
    if (!text || pending) return
    onSend(text)
    setValue('')
  }}>
    <label className="da-chat-sr-only" htmlFor="daovez-ai-input">Tu mensaje para DAOVEZ AI</label>
    <input id="daovez-ai-input" type="text" placeholder="Escribe tu mensaje…" autoComplete="off" maxLength={2000} value={value} onChange={event => setValue(event.target.value)} />
    <button type="submit" disabled={pending || !value.trim()} aria-label="Enviar mensaje"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 19V5m-6 6 6-6 6 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg></button>
  </form>
}
