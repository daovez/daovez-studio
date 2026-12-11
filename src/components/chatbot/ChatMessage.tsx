import type { ChatMessageData } from './types'
export default function ChatMessage({ message }: { message: ChatMessageData }) {
  return <div className={`da-chat-message da-chat-message--${message.role}${message.id === 'welcome' ? ' da-chat-welcome' : ''}`}>
    <span className="da-chat-sr-only">{message.role === 'user' ? 'Tú: ' : 'daovez ai: '}</span>
    <p>{message.content}</p>
  </div>
}
