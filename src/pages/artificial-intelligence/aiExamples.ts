export type AIStageId = 'query' | 'intent' | 'knowledge' | 'tools' | 'model' | 'response'
export type AIConnectionId =
  | 'query-intent'
  | 'intent-knowledge'
  | 'intent-tools'
  | 'knowledge-model'
  | 'tools-model'
  | 'model-response'

export interface AIStageContent {
  title: string
  detail: string
}

export interface AIExample {
  id: string
  label: string
  question: string
  answer: string
  stages: Record<AIStageId, AIStageContent>
}

export const AI_EXAMPLES: AIExample[] = [
  {
    id: 'business-assistant',
    label: 'Asistente empresarial',
    question: '¿Qué servicios ofrecéis y cómo puedo solicitar un presupuesto?',
    answer: 'Ofrecemos desarrollo web, automatización y software a medida. Para solicitar un presupuesto, cuéntanos qué necesitas y los objetivos de tu proyecto; el equipo revisará los detalles contigo.',
    stages: {
      query: { title: 'Consulta recibida', detail: 'Mensaje del cliente' },
      intent: { title: 'Interpretación', detail: 'Servicios y presupuesto' },
      knowledge: { title: 'Base de conocimiento', detail: 'Servicios · proceso · alcance' },
      tools: { title: 'Herramientas autorizadas', detail: 'Catálogo · formulario de contacto' },
      model: { title: 'Modelo de lenguaje', detail: 'Contexto recuperado + instrucciones' },
      response: { title: 'Respuesta contextual', detail: 'Información útil para el cliente' },
    },
  },
  {
    id: 'document-analysis',
    label: 'Análisis de documentos',
    question: 'Resume las obligaciones y la fecha de renovación de este contrato.',
    answer: 'En el documento de ejemplo, el contrato se renueva automáticamente con un preaviso de 30 días. El resumen destaca las obligaciones de cada parte para que el equipo pueda revisar la cláusula original.',
    stages: {
      query: { title: 'Consulta recibida', detail: 'Pregunta sobre un documento' },
      intent: { title: 'Interpretación', detail: 'Extracción y resumen' },
      knowledge: { title: 'Base de conocimiento', detail: 'Contrato de ejemplo · cláusulas' },
      tools: { title: 'Herramientas autorizadas', detail: 'Lector de archivos · reglas internas' },
      model: { title: 'Modelo de lenguaje', detail: 'Fragmentos relevantes + instrucciones' },
      response: { title: 'Respuesta contextual', detail: 'Resumen con referencia al documento' },
    },
  },
  {
    id: 'data-analysis',
    label: 'Análisis de datos',
    question: '¿Cómo evolucionaron las ventas este trimestre?',
    answer: 'En el conjunto de datos ficticio de esta demostración, las ventas aumentaron un 12 % respecto al trimestre anterior. La variación se concentra en la categoría de servicios; conviene contrastarla con los datos reales antes de tomar decisiones.',
    stages: {
      query: { title: 'Consulta recibida', detail: 'Pregunta sobre resultados' },
      intent: { title: 'Interpretación', detail: 'Tendencia y comparación' },
      knowledge: { title: 'Base de conocimiento', detail: 'Dataset de ejemplo · ventas trimestrales' },
      tools: { title: 'Herramientas autorizadas', detail: 'Consulta analítica · métricas agregadas' },
      model: { title: 'Modelo de lenguaje', detail: 'Resultados calculados + instrucciones' },
      response: { title: 'Respuesta contextual', detail: 'Resumen con variación y alcance' },
    },
  },
  {
    id: 'intelligent-agent',
    label: 'Agente inteligente',
    question: 'Prepara una propuesta y agenda una llamada para esta semana.',
    answer: 'Se ha preparado un borrador de propuesta con la información disponible. El agente puede sugerir horarios de llamada, pero esta simulación no envía propuestas ni reserva reuniones.',
    stages: {
      query: { title: 'Consulta recibida', detail: 'Solicitud de varios pasos' },
      intent: { title: 'Interpretación', detail: 'Preparar propuesta y coordinar' },
      knowledge: { title: 'Base de conocimiento', detail: 'Guía comercial · plantilla de propuesta' },
      tools: { title: 'Herramientas autorizadas', detail: 'Borrador · agenda simulada' },
      model: { title: 'Modelo de lenguaje', detail: 'Contexto + acciones permitidas' },
      response: { title: 'Respuesta contextual', detail: 'Borrador y siguientes pasos' },
    },
  },
]

export const AI_STAGES: { id: AIStageId; icon: 'message' | 'intent' | 'knowledge' | 'tools' | 'model' | 'response' }[] = [
  { id: 'query', icon: 'message' },
  { id: 'intent', icon: 'intent' },
  { id: 'knowledge', icon: 'knowledge' },
  { id: 'tools', icon: 'tools' },
  { id: 'model', icon: 'model' },
  { id: 'response', icon: 'response' },
]

export const AI_RUN_STEPS: { node: AIStageId; connections: AIConnectionId[] }[] = [
  { node: 'query', connections: [] },
  { node: 'intent', connections: ['query-intent'] },
  { node: 'knowledge', connections: ['intent-knowledge'] },
  { node: 'tools', connections: ['intent-tools'] },
  { node: 'model', connections: ['knowledge-model', 'tools-model'] },
  { node: 'response', connections: ['model-response'] },
]
