export const AUTOMATION_HERO = {
  eyebrow: 'Automatización de procesos',
  titleLead: 'Automatiza tu negocio',
  titleTrail: 'n8n.',
  description: 'Diseñamos automatizaciones que conectan tus herramientas, eliminan tareas repetitivas e integran inteligencia artificial en tus procesos.',
  cta: { label: 'Automatiza tu negocio', href: '/contacto' },
  secondaryCta: { label: 'Ver casos de uso', href: '#automation-examples' },
  metaDescription: 'Automatización de procesos para empresas: conecta herramientas, elimina tareas repetitivas e integra inteligencia artificial con flujos de trabajo locales y seguros.',
}

export type WorkflowNodeId = 'trigger' | 'validate' | 'ai' | 'condition' | 'email' | 'human' | 'record' | 'notify'
export type WorkflowBrand = 'n8n' | 'openai' | 'gmail' | 'googledrive' | 'slack' | 'odoo' | 'supabase'
export type WorkflowGlyph = 'validation' | 'condition' | 'human' | 'schedule'

export interface WorkflowNode {
  id: WorkflowNodeId
  app: string
  title: string
  description: string
  brand?: WorkflowBrand
  glyph?: WorkflowGlyph
}

export interface WorkflowEdge {
  id: string
  from: WorkflowNodeId
  to: WorkflowNodeId
}

export interface AutomationWorkflow {
  id: string
  label: string
  sample: string
  reviewRequired: boolean
  branchLabels: { automatic: string, review: string }
  nodes: WorkflowNode[]
  edges: WorkflowEdge[]
  results: string[]
}

const edges: WorkflowEdge[] = [
  { id: 'intake-validation', from: 'trigger', to: 'validate' },
  { id: 'validation-ai', from: 'validate', to: 'ai' },
  { id: 'ai-condition', from: 'ai', to: 'condition' },
  { id: 'condition-email', from: 'condition', to: 'email' },
  { id: 'condition-human', from: 'condition', to: 'human' },
  { id: 'email-record', from: 'email', to: 'record' },
  { id: 'human-record', from: 'human', to: 'record' },
  { id: 'record-notify', from: 'record', to: 'notify' },
]

const createNodes = (
  trigger: WorkflowNode,
  validation: WorkflowNode,
  ai: WorkflowNode,
  condition: WorkflowNode,
  email: WorkflowNode,
  human: WorkflowNode,
  record: WorkflowNode,
  notify: WorkflowNode,
): WorkflowNode[] => [trigger, validation, ai, condition, email, human, record, notify]

const sharedNodes = {
  validation: { id: 'validate', app: 'Reglas', title: 'Validar datos', description: 'Comprueba y normaliza la información.', glyph: 'validation' } satisfies WorkflowNode,
  condition: { id: 'condition', app: 'IF · n8n', title: 'Evaluar condición', description: 'Decide la ruta según las reglas.', glyph: 'condition' } satisfies WorkflowNode,
  human: { id: 'human', app: 'Equipo', title: 'Revisión humana', description: 'Deriva aquí los casos que lo necesitan.', glyph: 'human' } satisfies WorkflowNode,
  notify: { id: 'notify', app: 'Slack', title: 'Avisar al equipo', description: 'Notifica al canal comercial.', brand: 'slack' } satisfies WorkflowNode,
}

export const AUTOMATION_WORKFLOWS: AutomationWorkflow[] = [
  {
    id: 'clientes',
    label: 'Gestión de clientes',
    sample: 'Contacto simulado · Lucía Martín · consulta sobre una web',
    reviewRequired: false,
    branchLabels: { automatic: 'No · respuesta automática', review: 'Sí · revisión humana' },
    nodes: createNodes(
      { id: 'trigger', app: 'Webhook · n8n', title: 'Nuevo formulario', description: 'Recibe el contacto desde la web.', brand: 'n8n' },
      sharedNodes.validation,
      { id: 'ai', app: 'OpenAI', title: 'Clasificar consulta', description: 'Valora el interés y redacta respuesta.', brand: 'openai' },
      { id: 'condition', app: 'IF · n8n', title: '¿Es compleja?', description: 'Separa consultas normales y especiales.', glyph: 'condition' },
      { id: 'email', app: 'Gmail', title: 'Responder al cliente', description: 'Envía si se cumplen las condiciones.', brand: 'gmail' },
      sharedNodes.human,
      { id: 'record', app: 'Odoo · CRM', title: 'Registrar contacto', description: 'Crea o actualiza el lead comercial.', brand: 'odoo' },
      sharedNodes.notify,
    ),
    edges,
    results: ['Consulta clasificada', 'Respuesta personalizada generada', 'Contacto registrado en el CRM', 'Equipo comercial notificado'],
  },
  {
    id: 'facturas',
    label: 'Procesamiento de facturas',
    sample: 'Documento ficticio · INV-SIM-204 · 1.250 €',
    reviewRequired: true,
    branchLabels: { automatic: 'Válida · confirmación', review: 'Dudosa · aprobación' },
    nodes: createNodes(
      { id: 'trigger', app: 'Google Drive', title: 'Factura nueva', description: 'Detecta un PDF en la carpeta.', brand: 'googledrive' },
      { id: 'validate', app: 'Reglas', title: 'Leer documento', description: 'Comprueba proveedor, fecha e importe.', glyph: 'validation' },
      { id: 'ai', app: 'OpenAI', title: 'Extraer datos', description: 'Estructura los campos de la factura.', brand: 'openai' },
      { id: 'condition', app: 'IF · n8n', title: '¿Requiere revisión?', description: 'Valida el importe y los campos clave.', glyph: 'condition' },
      { id: 'email', app: 'Gmail', title: 'Confirmar recepción', description: 'Responde si la factura es válida.', brand: 'gmail' },
      { id: 'human', app: 'Finanzas', title: 'Aprobar factura', description: 'Revisa importes o datos dudosos.', glyph: 'human' },
      { id: 'record', app: 'Odoo', title: 'Registrar factura', description: 'Guarda el documento en contabilidad.', brand: 'odoo' },
      { id: 'notify', app: 'Slack', title: 'Avisar a finanzas', description: 'Comparte el estado con el equipo.', brand: 'slack' },
    ),
    edges,
    results: ['Datos de factura extraídos', 'Documento validado', 'Factura registrada en Odoo', 'Equipo de finanzas notificado'],
  },
  {
    id: 'correo',
    label: 'Correo inteligente',
    sample: 'Mensaje simulado · solicitud de presupuesto · prioridad alta',
    reviewRequired: false,
    branchLabels: { automatic: 'Confianza alta · responder', review: 'Confianza baja · revisar' },
    nodes: createNodes(
      { id: 'trigger', app: 'Gmail', title: 'Correo recibido', description: 'Detecta mensajes nuevos.', brand: 'gmail' },
      { id: 'validate', app: 'Reglas', title: 'Normalizar mensaje', description: 'Extrae remitente, asunto y contenido.', glyph: 'validation' },
      { id: 'ai', app: 'OpenAI', title: 'Clasificar correo', description: 'Identifica intención y prioridad.', brand: 'openai' },
      { id: 'condition', app: 'IF · n8n', title: '¿Confianza alta?', description: 'Evita responder si falta contexto.', glyph: 'condition' },
      { id: 'email', app: 'Gmail', title: 'Enviar respuesta', description: 'Contesta con el borrador aprobado.', brand: 'gmail' },
      { id: 'human', app: 'Equipo', title: 'Revisar borrador', description: 'Deriva los casos ambiguos.', glyph: 'human' },
      { id: 'record', app: 'Odoo · CRM', title: 'Actualizar contacto', description: 'Guarda el historial del correo.', brand: 'odoo' },
      { id: 'notify', app: 'Slack', title: 'Avisar a ventas', description: 'Notifica oportunidades relevantes.', brand: 'slack' },
    ),
    edges,
    results: ['Correo clasificado por intención', 'Respuesta personalizada generada', 'Historial guardado en el CRM', 'Oportunidad compartida con ventas'],
  },
  {
    id: 'soporte',
    label: 'Atención al cliente con IA',
    sample: 'Caso ficticio · SIM-204 · acceso a cuenta',
    reviewRequired: true,
    branchLabels: { automatic: 'Resuelto · responder', review: 'Urgente · escalar' },
    nodes: createNodes(
      { id: 'trigger', app: 'Webhook · n8n', title: 'Nuevo ticket', description: 'Recibe la consulta de soporte.', brand: 'n8n' },
      { id: 'validate', app: 'Reglas', title: 'Priorizar consulta', description: 'Verifica cuenta y nivel de urgencia.', glyph: 'validation' },
      { id: 'ai', app: 'OpenAI', title: 'Proponer solución', description: 'Busca una respuesta en el contexto.', brand: 'openai' },
      { id: 'condition', app: 'IF · n8n', title: '¿Puede resolverlo?', description: 'Comprueba confianza y prioridad.', glyph: 'condition' },
      { id: 'email', app: 'Gmail', title: 'Responder al cliente', description: 'Envía respuestas de bajo riesgo.', brand: 'gmail' },
      { id: 'human', app: 'Soporte', title: 'Escalar a soporte', description: 'Revisión de incidencias urgentes.', glyph: 'human' },
      { id: 'record', app: 'Supabase', title: 'Actualizar ticket', description: 'Registra estado y contexto.', brand: 'supabase' },
      { id: 'notify', app: 'Slack', title: 'Notificar soporte', description: 'Avisa al canal de incidencias.', brand: 'slack' },
    ),
    edges,
    results: ['Consulta analizada y priorizada', 'Borrador de solución generado', 'Ticket actualizado en Supabase', 'Equipo de soporte notificado'],
  },
  {
    id: 'informes',
    label: 'Generación de informes',
    sample: 'Ejecución simulada · resumen semanal de ventas',
    reviewRequired: true,
    branchLabels: { automatic: 'Sin anomalías · enviar', review: 'Desviación · validar' },
    nodes: createNodes(
      { id: 'trigger', app: 'n8n · Schedule', title: 'Inicio programado', description: 'Lanza el flujo cada semana.', brand: 'n8n' },
      { id: 'validate', app: 'Reglas', title: 'Consolidar métricas', description: 'Agrupa y valida los datos.', glyph: 'validation' },
      { id: 'ai', app: 'OpenAI', title: 'Resumir resultados', description: 'Redacta hallazgos y tendencias.', brand: 'openai' },
      { id: 'condition', app: 'IF · n8n', title: '¿Hay desviaciones?', description: 'Detecta variaciones que requieren revisión.', glyph: 'condition' },
      { id: 'email', app: 'Gmail', title: 'Enviar informe', description: 'Distribuye el resumen validado.', brand: 'gmail' },
      { id: 'human', app: 'Dirección', title: 'Validar anomalía', description: 'Revisa desviaciones importantes.', glyph: 'human' },
      { id: 'record', app: 'Google Drive', title: 'Guardar informe', description: 'Archiva el documento generado.', brand: 'googledrive' },
      { id: 'notify', app: 'Slack', title: 'Avisar a dirección', description: 'Comparte el resumen semanal.', brand: 'slack' },
    ),
    edges,
    results: ['Métricas consolidadas', 'Resumen ejecutivo generado', 'Informe archivado en Drive', 'Dirección notificada'],
  },
]

export const AUTOMATION_INTEGRATIONS: { name: string, src: string }[] = [
  { name: 'n8n', src: '/images/brand/n8n-symbol.svg' },
  { name: 'OpenAI', src: '/images/brand/automation/openai.svg' },
  { name: 'Gmail', src: '/images/brand/automation/gmail.svg' },
  { name: 'Google Drive', src: '/images/brand/automation/googledrive.svg' },
  { name: 'Slack', src: '/images/brand/automation/slack.svg' },
  { name: 'Odoo', src: '/images/brand/automation/odoo.svg' },
  { name: 'Supabase', src: '/images/brand/automation/supabase.svg' },
]
