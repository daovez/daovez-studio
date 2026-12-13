import { useEffect, useRef, useState } from 'react'
import ChatTrigger from './ChatTrigger'
import ChatWindow from './ChatWindow'
import type { ChatMood } from './ChatAvatar'
import { demoChatService } from './chatService'
import type { ChatMessageData } from './types'
import './chatbot.css'
const welcome: ChatMessageData = {
  id: 'welcome', role: 'assistant', demo: true,
  content: '¿Cómo podemos ayudarte?',
}
export default function Chatbot() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<ChatMessageData[]>([welcome])
  const [pending, setPending] = useState(false)
  const [inviting, setInviting] = useState(false)
  const [hovering, setHovering] = useState(false)
  const [greeting, setGreeting] = useState(false)
  const interacted = useRef(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const request = useRef<AbortController | null>(null)
  const wasOpen = useRef(false)
  const [mood, setMood] = useState<ChatMood | null>(null)
  const moodTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  function feel(next: ChatMood, duration: number) {
    clearTimeout(moodTimer.current)
    setMood(next)
    moodTimer.current = setTimeout(() => setMood(null), duration)
  }
  useEffect(() => () => clearTimeout(moodTimer.current), [])
  useEffect(() => () => request.current?.abort(), [])
  useEffect(() => {
    let due = false
    let shown = false
    let finish: ReturnType<typeof setTimeout> | undefined
    const reveal = () => {
      if (!due || shown || interacted.current || document.hidden) return
      shown = true
      setInviting(true)
      // En móviles y táctiles el saludo taparía el contenido: solo el destello
      if (window.matchMedia('(hover: hover) and (min-width: 601px) and (min-height: 561px)').matches) setGreeting(true)
      finish = setTimeout(() => { setInviting(false); setGreeting(false) }, 4200)
    }
    const timer = setTimeout(() => {
      due = true
      reveal()
    }, 3000)
    document.addEventListener('visibilitychange', reveal)
    return () => {
      clearTimeout(timer)
      clearTimeout(finish)
      document.removeEventListener('visibilitychange', reveal)
    }
  }, [])
  useEffect(() => {
    let focusTimer: ReturnType<typeof setTimeout> | undefined
    if (!open) {
      if (wasOpen.current) {
        const delay = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 300
        focusTimer = setTimeout(() => {
          if (document.activeElement === document.body) triggerRef.current?.focus({ preventScroll: true })
        }, delay)
      }
      wasOpen.current = false
      return () => clearTimeout(focusTimer)
    }
    wasOpen.current = true
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); setOpen(false) }
    }
    document.addEventListener('keydown', escape)
    return () => {
      clearTimeout(focusTimer)
      document.removeEventListener('keydown', escape)
    }
  }, [open])
  async function send(text: string) {
    const content = text.trim().slice(0, 2000)
    if (!content || request.current) return
    const controller = new AbortController()
    request.current = controller
    const next: ChatMessageData[] = [...messages, { id: crypto.randomUUID(), role: 'user', content }]
    setMessages(next)
    setPending(true)
    try {
      const response = await demoChatService.reply({ messages: next, signal: controller.signal })
      if (!controller.signal.aborted) {
        setMessages(current => [...current, { id: crypto.randomUUID(), role: 'assistant', content: response.content, demo: response.mode === 'demo' }])
        feel('excited', 1600)
      }
    } catch {
      if (!controller.signal.aborted) {
        setMessages(current => [...current, { id: crypto.randomUUID(), role: 'assistant', content: 'La demostración no ha podido responder. Puedes volver a intentarlo.', demo: true }])
        feel('sad', 4000)
      }
    } finally {
      if (request.current === controller) {
        request.current = null
        if (!controller.signal.aborted) setPending(false)
      }
    }
  }
  return <div className={`da-chat-shell${open ? ' is-open' : ''}${inviting ? ' is-inviting' : ''}`}>
    <p className={`da-chat-bubble${!open && (hovering || greeting) ? ' is-visible' : ''}`} aria-hidden="true">¡Hola! Soy <strong>Pirri</strong>, tu asistente virtual. ¿Hablamos?</p>
    <ChatTrigger open={open} pending={pending} mood={mood} onOpen={() => {
      interacted.current = true
      setInviting(false)
      setGreeting(false)
      setHovering(false)
      setOpen(true)
      feel('surprised', 1100)
    }} onHoverEnd={clicked => { setHovering(false); if (!clicked && !open) feel('sad', 2200) }} onHoverStart={() => { setHovering(true); if (!open) feel('excited', 60000) }} buttonRef={triggerRef} />
    <ChatWindow open={open} messages={messages} pending={pending} mood={mood} onClose={() => { setOpen(false); feel('sad', 2600) }} onSend={send} />
  </div>
}
