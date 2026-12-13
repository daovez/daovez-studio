import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import HeroBackground from '../components/HeroBackground'
import { ContactSendError, emptyContact, MESSAGE_MAX, sendContact, services, validateContact, validateField, type ContactErrors, type ContactField, type ContactValues, type SendFailure } from './contact/contactForm'
import './contact/contact.css'

const EMAIL = 'info@daovezstudio.com'

const socials = [
  ['Instagram', 'https://www.instagram.com/daovez_studio/', <><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.3" cy="6.7" r=".6" fill="currentColor" /></>],
  ['LinkedIn', 'https://www.linkedin.com/in/daovez/', <><rect x="3.5" y="3.5" width="17" height="17" rx="3" /><path d="M8 10.5V16M8 7.8v.1M11.5 16v-5.5M11.5 13c0-1.6 1-2.6 2.3-2.6s2.2.9 2.2 2.6V16" /></>],
  ['GitHub', 'https://github.com/daovez', <path d="M9 19c-4 1.3-4-2-5.6-2.5M14.6 21v-3.4c0-1 .1-1.5-.5-2 2.8-.3 5.4-1.3 5.4-6a4.6 4.6 0 0 0-1.3-3.2 4.3 4.3 0 0 0-.1-3.2s-1-.3-3.4 1.3a11.6 11.6 0 0 0-6 0C6.3 3 5.3 3.3 5.3 3.3a4.3 4.3 0 0 0-.1 3.2A4.6 4.6 0 0 0 3.9 9.7c0 4.6 2.7 5.7 5.4 6-.6.5-.6 1.1-.5 2V21" />],
  ['YouTube', 'https://www.youtube.com/@daovez', <><rect x="2.5" y="5.5" width="19" height="13" rx="4" /><path d="m10.5 9.5 4 2.5-4 2.5z" fill="currentColor" /></>],
] as const

const failureMessages: Record<Exclude<SendFailure, 'validation'>, string> = {
  rate_limited: 'Has enviado varios mensajes seguidos. Espera unos minutos y vuelve a intentarlo.',
  not_configured: 'El formulario aún no está disponible.',
  network: 'No hay conexión con el servidor. Revisa tu conexión e inténtalo de nuevo.',
  server: 'No hemos podido enviar tu mensaje. Inténtalo de nuevo en unos minutos.',
}

type Status = 'idle' | 'sending' | 'success' | 'error'

export default function Contact() {
  const [values, setValues] = useState<ContactValues>(emptyContact)
  const [errors, setErrors] = useState<ContactErrors>({})
  const [touched, setTouched] = useState<Partial<Record<ContactField, boolean>>>({})
  const [status, setStatus] = useState<Status>('idle')
  const [failure, setFailure] = useState('')
  const request = useRef<AbortController | null>(null)
  const successHeading = useRef<HTMLHeadingElement>(null)
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    const previous = document.title
    document.title = 'Contacto — DAOVEZ Studio'
    return () => { document.title = previous; request.current?.abort() }
  }, [])
  useEffect(() => { if (status === 'success') successHeading.current?.focus() }, [status])

  function update(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    const { name, type, value } = event.target
    const next = { ...values, [name]: type === 'checkbox' ? (event.target as HTMLInputElement).checked : value }
    setValues(next)
    if (touched[name as ContactField] || errors[name as ContactField]) setErrors(current => ({ ...current, [name]: validateField(name as ContactField, next) }))
    if (status === 'error') setStatus('idle')
  }
  function blur(field: ContactField) {
    setTouched(current => ({ ...current, [field]: true }))
    setErrors(current => ({ ...current, [field]: validateField(field, values) }))
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (status === 'sending') return
    const found = validateContact(values)
    setErrors(found)
    setTouched({ name: true, email: true, service: true, message: true, privacy: true })
    if (Object.keys(found).length) {
      formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
      return
    }
    const controller = new AbortController()
    request.current = controller
    const timeout = setTimeout(() => controller.abort(), 15000)
    setStatus('sending')
    setFailure('')
    try {
      await sendContact(values, controller.signal)
      setStatus('success')
    } catch (error) {
      const kind = error instanceof ContactSendError ? error.kind : 'server'
      if (kind === 'validation' && error instanceof ContactSendError && error.fields) {
        setErrors(error.fields)
        setStatus('idle')
        return
      }
      setFailure(failureMessages[kind === 'validation' ? 'server' : kind])
      setStatus('error')
    } finally {
      clearTimeout(timeout)
      request.current = null
    }
  }

  function reset() {
    setValues(emptyContact)
    setErrors({})
    setTouched({})
    setStatus('idle')
  }

  const describedBy = (field: ContactField, extra?: string) => [errors[field] ? `${field}-error` : '', extra ?? ''].filter(Boolean).join(' ') || undefined
  const fieldError = (field: ContactField, inline = false) => errors[field] ? <p id={`${field}-error`} className={`contact-error${inline ? ' contact-error--inline' : ''}`}>{errors[field]}</p> : null
  const sending = status === 'sending'

  return (
    <section className="hero contact" aria-labelledby="contact-title">
      <HeroBackground />
      <div className="contact-layout">
        <div className="contact-intro">
          <h1 id="contact-title">Hablemos de tu próximo proyecto.</h1>
          <p className="contact-lead">Cuéntanos qué necesitas. Nosotros nos encargamos de la tecnología.</p>
          <dl className="contact-details">
            <div><dt>Correo</dt><dd><a href={`mailto:${EMAIL}`}>{EMAIL}</a></dd></div>
            <div><dt>Ubicación</dt><dd>Málaga, España</dd></div>
          </dl>
          <ul className="contact-socials" aria-label="Redes sociales">
            {socials.map(([label, href, icon]) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icon}</svg>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="contact-card">
          {status === 'success' ? (
            <div className="contact-success" role="status">
              <span className="contact-success-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
              </span>
              <h2 ref={successHeading} tabIndex={-1}>Mensaje enviado</h2>
              <p>Gracias, {values.name.trim().split(' ')[0]}. Hemos recibido tu mensaje y te responderemos lo antes posible en <strong>{values.email.trim()}</strong>.</p>
              <button type="button" className="contact-link-button" onClick={reset}>Enviar otro mensaje</button>
            </div>
          ) : (
            <form ref={formRef} className="contact-form" noValidate onSubmit={submit} aria-busy={sending}>
              <div className="contact-row">
                <div className="contact-field">
                  <label htmlFor="name">Nombre</label>
                  <input id="name" name="name" type="text" autoComplete="name" maxLength={100} required value={values.name} onChange={update} onBlur={() => blur('name')} aria-invalid={!!errors.name} aria-describedby={describedBy('name')} disabled={sending} />
                  {fieldError('name')}
                </div>
                <div className="contact-field">
                  <label htmlFor="email">Correo electrónico</label>
                  <input id="email" name="email" type="email" inputMode="email" autoComplete="email" maxLength={200} required value={values.email} onChange={update} onBlur={() => blur('email')} aria-invalid={!!errors.email} aria-describedby={describedBy('email')} disabled={sending} />
                  {fieldError('email')}
                </div>
              </div>
              <div className="contact-row">
                <div className="contact-field">
                  <label htmlFor="company">Empresa <span className="contact-optional">(opcional)</span></label>
                  <input id="company" name="company" type="text" autoComplete="organization" maxLength={120} value={values.company} onChange={update} disabled={sending} />
                </div>
                <div className="contact-field">
                  <label htmlFor="service">Servicio</label>
                  <div className="contact-select">
                    <select id="service" name="service" required value={values.service} onChange={update} onBlur={() => blur('service')} aria-invalid={!!errors.service} aria-describedby={describedBy('service')} disabled={sending}>
                      <option value="" disabled>Selecciona una opción</option>
                      {services.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                    </select>
                  </div>
                  {fieldError('service')}
                </div>
              </div>
              <div className="contact-field">
                <label htmlFor="message">Mensaje</label>
                <textarea id="message" name="message" rows={4} maxLength={MESSAGE_MAX} required value={values.message} onChange={update} onBlur={() => blur('message')} aria-invalid={!!errors.message} aria-describedby={describedBy('message', 'message-count')} disabled={sending} />
                <div className="contact-field-foot">
                  {fieldError('message', true) ?? <span />}
                  <span id="message-count" className="contact-count">{values.message.length}/{MESSAGE_MAX}</span>
                </div>
              </div>
              {/* Honeypot anti-spam: invisible para personas y lectores de pantalla */}
              <div className="contact-honeypot" aria-hidden="true">
                <label htmlFor="website">Sitio web</label>
                <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" value={values.website} onChange={update} />
              </div>
              <div className="contact-field">
                <label className="contact-check">
                  <input name="privacy" type="checkbox" checked={values.privacy} onChange={update} onBlur={() => blur('privacy')} aria-invalid={!!errors.privacy} aria-describedby={describedBy('privacy')} disabled={sending} />
                  <span className="contact-check-box" aria-hidden="true" />
                  <span>He leído y acepto la <a href="/privacidad">política de privacidad</a>.</span>
                </label>
                {fieldError('privacy')}
              </div>
              <div aria-live="assertive">
                {status === 'error' && <p className="contact-alert" role="alert">{failure} También puedes escribirnos a <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>}
              </div>
              <button type="submit" className="contact-submit" disabled={sending}>
                {sending ? <><span className="contact-spinner" aria-hidden="true" />Enviando…</> : 'Enviar mensaje'}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
