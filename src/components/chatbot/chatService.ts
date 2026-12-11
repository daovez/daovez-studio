import type { ChatService } from './types'

// Future integration: call a same-origin backend implementing ChatService.
// Provider credentials and provider calls must stay on that backend, never in Vite env/client code.
// This implementation makes no network requests and all replies are simulated.
export const demoChatService: ChatService = {
  async reply({ messages, signal }) {
    await new Promise<void>((resolve, reject) => {
      if (signal?.aborted) { reject(new DOMException('Aborted', 'AbortError')); return }
      const abort = () => { clearTimeout(timer); reject(new DOMException('Aborted', 'AbortError')) }
      const timer = setTimeout(() => { signal?.removeEventListener('abort', abort); resolve() }, 550)
      signal?.addEventListener('abort', abort, { once: true })
    })
    const text = messages.filter(message => message.role === 'user').at(-1)?.content.toLocaleLowerCase('es') ?? ''
    let content = 'Podemos orientarte sobre desarrollo web, automatización e inteligencia artificial. Cuéntanos qué necesitas o visita Contacto para hablar con el equipo. Esta demostración no envía consultas ni solicita presupuestos reales.'
    if (/web|tienda|página|pagina/.test(text)) {
      content = 'Una web puede ser el punto de partida de tu proyecto digital. Para orientar la conversación, ¿buscas una web corporativa, una tienda o una aplicación web? Esta es una respuesta simulada; el equipo confirmará el alcance y las opciones desde Contacto.'
    } else if (/automat|proceso|tarea/.test(text)) {
      content = 'Para explorar una automatización, podemos empezar por las tareas repetitivas de tu negocio. ¿Qué proceso te consume más tiempo y qué herramientas utilizas? Esta demostración no accede a tus sistemas ni ejecuta acciones.'
    } else if (/inteligencia|\bia\b|asistente|chatbot/.test(text)) {
      content = 'Un posible punto de partida con inteligencia artificial es un asistente conectado a la información de tu negocio. ¿Qué consulta o tarea te gustaría resolver? Esta respuesta es simulada: aquí todavía no hay ningún modelo de IA conectado.'
    }
    return { content, mode: 'demo' }
  },
}
