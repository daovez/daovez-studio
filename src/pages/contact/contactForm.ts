export const services = [
  ['web', 'Desarrollo web'],
  ['automatizacion', 'Automatización'],
  ['ia', 'Inteligencia artificial'],
  ['erp', 'ERP / CRM'],
  ['otros', 'Otros'],
] as const

export interface ContactValues {
  name: string
  email: string
  company: string
  service: string
  message: string
  privacy: boolean
  /** Honeypot: oculto para personas; si llega relleno, es un bot. */
  website: string
}

export type ContactField = keyof Omit<ContactValues, 'website'>
export type ContactErrors = Partial<Record<ContactField, string>>

export const emptyContact: ContactValues = { name: '', email: '', company: '', service: '', message: '', privacy: false, website: '' }
export const MESSAGE_MAX = 2000

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function validateField(field: ContactField, values: ContactValues): string | undefined {
  switch (field) {
    case 'name': return values.name.trim().length < 2 ? 'Indica tu nombre.' : undefined
    case 'email': return !values.email.trim() ? 'Indica tu correo electrónico.' : !EMAIL_PATTERN.test(values.email.trim()) ? 'Introduce un correo electrónico válido.' : undefined
    case 'service': return !values.service ? 'Elige un servicio.' : undefined
    case 'message': return values.message.trim().length < 10 ? 'Cuéntanos un poco más (mínimo 10 caracteres).' : undefined
    case 'privacy': return !values.privacy ? 'Debes aceptar la política de privacidad.' : undefined
    default: return undefined
  }
}

export function validateContact(values: ContactValues): ContactErrors {
  const errors: ContactErrors = {}
  for (const field of ['name', 'email', 'service', 'message', 'privacy'] as const) {
    const error = validateField(field, values)
    if (error) errors[field] = error
  }
  return errors
}

export type SendFailure = 'validation' | 'rate_limited' | 'not_configured' | 'network' | 'server'

export class ContactSendError extends Error {
  kind: SendFailure
  fields?: ContactErrors
  constructor(kind: SendFailure, fields?: ContactErrors) {
    super(kind)
    this.kind = kind
    this.fields = fields
  }
}

/** Envía el formulario a la función serverless; nunca toca credenciales en el cliente. */
export async function sendContact(values: ContactValues, signal?: AbortSignal): Promise<void> {
  let response: Response
  try {
    response = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...values, name: values.name.trim(), email: values.email.trim(), company: values.company.trim(), message: values.message.trim() }),
      signal,
    })
  } catch {
    throw new ContactSendError('network')
  }
  const data = await response.json().catch(() => null) as { ok?: boolean; error?: string; fields?: ContactErrors } | null
  if (response.ok && data?.ok) return
  if (data?.error === 'validation') throw new ContactSendError('validation', data.fields)
  if (data?.error === 'rate_limited' || response.status === 429) throw new ContactSendError('rate_limited')
  if (data?.error === 'not_configured') throw new ContactSendError('not_configured')
  throw new ContactSendError('server')
}
