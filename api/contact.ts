/**
 * POST /api/contact — Función serverless de Vercel que envía el formulario de contacto por correo.
 *
 * Las credenciales solo viven en variables de entorno del servidor (nunca en el cliente):
 *   RESEND_API_KEY      Clave de la API de Resend (https://resend.com)
 *   CONTACT_TO_EMAIL    Buzón que recibe los mensajes (p. ej. info@daovezstudio.com)
 *   CONTACT_FROM_EMAIL  Remitente verificado en Resend (p. ej. "daovez studio <web@daovezstudio.com>")
 *   ALLOWED_ORIGINS     (opcional) Orígenes permitidos separados por comas
 */

const SERVICES: Record<string, string> = {
  web: 'Desarrollo web',
  automatizacion: 'Automatización',
  ia: 'Inteligencia artificial',
  erp: 'ERP / CRM',
  otros: 'Otros',
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const MAX_BODY_BYTES = 10_000
const RATE_LIMIT = 5
const RATE_WINDOW_MS = 10 * 60 * 1000

/* Límite de envíos por IP. Es "best effort": cada instancia de la función tiene su propia memoria. */
const recentByIp = new Map<string, number[]>()

type Fields = { name: string; email: string; company: string; service: string; message: string; privacy: boolean; website: string }

function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  })
}

function clean(value: unknown, max: number): string {
  return typeof value === 'string' ? value.replace(/\u0000/g, '').trim().slice(0, max) : ''
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!)
}

function originAllowed(request: Request): boolean {
  const origin = request.headers.get('origin')
  if (!origin) return false
  const allowed = (process.env.ALLOWED_ORIGINS ?? '').split(',').map(item => item.trim()).filter(Boolean)
  if (allowed.length) return allowed.includes(origin)
  try {
    return new URL(origin).host === new URL(request.url).host
  } catch {
    return false
  }
}

function rateLimited(ip: string): boolean {
  const now = Date.now()
  const hits = (recentByIp.get(ip) ?? []).filter(time => now - time < RATE_WINDOW_MS)
  hits.push(now)
  recentByIp.set(ip, hits)
  return hits.length > RATE_LIMIT
}

function validate(fields: Fields): Record<string, string> {
  const errors: Record<string, string> = {}
  if (fields.name.length < 2) errors.name = 'Indica tu nombre.'
  if (!EMAIL_PATTERN.test(fields.email)) errors.email = 'Introduce un correo electrónico válido.'
  if (!(fields.service in SERVICES)) errors.service = 'Elige un servicio.'
  if (fields.message.length < 10) errors.message = 'Cuéntanos un poco más (mínimo 10 caracteres).'
  if (!fields.privacy) errors.privacy = 'Debes aceptar la política de privacidad.'
  return errors
}

export async function POST(request: Request): Promise<Response> {
  if (!originAllowed(request)) return json(403, { ok: false, error: 'forbidden' })
  if (!(request.headers.get('content-type') ?? '').includes('application/json')) return json(415, { ok: false, error: 'unsupported' })

  const raw = await request.text()
  if (raw.length > MAX_BODY_BYTES) return json(413, { ok: false, error: 'too_large' })

  let body: Record<string, unknown>
  try {
    body = JSON.parse(raw)
  } catch {
    return json(400, { ok: false, error: 'invalid' })
  }

  const fields: Fields = {
    name: clean(body.name, 100),
    email: clean(body.email, 200),
    company: clean(body.company, 120),
    service: clean(body.service, 40),
    message: clean(body.message, 2000),
    privacy: body.privacy === true,
    website: clean(body.website, 200),
  }

  // Honeypot: los bots rellenan el campo oculto. Respondemos "ok" sin enviar nada.
  if (fields.website) return json(200, { ok: true })

  const errors = validate(fields)
  if (Object.keys(errors).length) return json(422, { ok: false, error: 'validation', fields: errors })

  const ip = (request.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'unknown'
  if (rateLimited(ip)) return json(429, { ok: false, error: 'rate_limited' })

  const apiKey = process.env.RESEND_API_KEY
  const to = process.env.CONTACT_TO_EMAIL
  const from = process.env.CONTACT_FROM_EMAIL
  if (!apiKey || !to || !from) {
    console.error('[contact] Faltan variables de entorno RESEND_API_KEY, CONTACT_TO_EMAIL o CONTACT_FROM_EMAIL')
    return json(503, { ok: false, error: 'not_configured' })
  }

  const service = SERVICES[fields.service]
  const rows: [string, string][] = [
    ['Nombre', fields.name],
    ['Correo', fields.email],
    ['Empresa', fields.company || '—'],
    ['Servicio', service],
  ]
  const html = `<div style="font-family:Arial,sans-serif;font-size:14px;color:#111">
<h2 style="margin:0 0 16px">Nuevo mensaje desde daovezstudio.com</h2>
<table cellpadding="6" style="border-collapse:collapse">${rows.map(([label, value]) => `<tr><td style="color:#666">${label}</td><td><strong>${escapeHtml(value)}</strong></td></tr>`).join('')}</table>
<p style="margin:20px 0 6px;color:#666">Mensaje</p>
<p style="white-space:pre-wrap;margin:0">${escapeHtml(fields.message)}</p>
</div>`
  const text = `${rows.map(([label, value]) => `${label}: ${value}`).join('\n')}\n\nMensaje:\n${fields.message}`

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${apiKey}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: fields.email,
        subject: `Contacto web · ${service} · ${fields.name}`.replace(/[\r\n]+/g, ' '),
        html,
        text,
      }),
      signal: AbortSignal.timeout(10_000),
    })
    if (!response.ok) {
      console.error('[contact] Resend respondió', response.status, await response.text().catch(() => ''))
      return json(502, { ok: false, error: 'send_failed' })
    }
  } catch (error) {
    console.error('[contact] Error enviando el correo', error)
    return json(502, { ok: false, error: 'send_failed' })
  }

  return json(200, { ok: true })
}
