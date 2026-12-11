const suggestions = ['Quiero desarrollar una web', 'Quiero automatizar procesos', 'Quiero integrar inteligencia artificial']
interface Props { onSelect: (text: string) => void; disabled: boolean }
export default function ChatSuggestions({ onSelect, disabled }: Props) {
  return <div className="da-chat-suggestions" aria-label="Sugerencias de conversación">{suggestions.map(text => <button key={text} type="button" disabled={disabled} onClick={() => onSelect(text)}>{text}<span aria-hidden="true">↗</span></button>)}</div>
}
