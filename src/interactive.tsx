import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { LoaderCircle, Send } from 'lucide-react'
import { links } from './content'
import type { Copy, Locale } from './content'
import { whatsapp } from './commercial'
import { contactPrivacyCopy } from './contact-privacy-content'
import { contactFields, contactReasons, isContactReason } from './contact-intent'


type FormStatus = 'idle' | 'sending' | 'sent' | 'error' | 'required' | 'timeout' | 'unavailable'

declare const __PORTFOLIO_CONTACT_AVAILABLE__: boolean
export const contactAvailable = __PORTFOLIO_CONTACT_AVAILABLE__

export function useContactSubmission(locale: Locale, submitted?: () => void) {
  const [status, setStatus] = useState<FormStatus>('idle')
  const pending = useRef(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!contactAvailable || pending.current) return
    const form = event.currentTarget
    const fields = new FormData(form)
    const emptyField = Array.from(form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>('[required]'))
      .find(field => !field.disabled && !field.value.trim())
    if (emptyField) {
      setStatus('required')
      emptyField.focus()
      return
    }

    pending.current = true
    setStatus('sending')
    try {
      const { deliverContact } = await import('./email-delivery')
      const reason = String(fields.get('reason') ?? '')
      const reasonLabel = isContactReason(reason) ? contactReasons[reason][locale] : ''
      const subject = String(fields.get('subject') ?? '').trim()
      const company = String(fields.get('company') ?? '').trim()
      const opportunity = String(fields.get('opportunityType') ?? '').trim()
      const message = [
        reasonLabel && `${contactFields.reason[locale]}: ${reasonLabel}`,
        subject && `${contactFields.subject[locale]}: ${subject}`,
        company && `${locale === 'pt' ? 'Empresa' : 'Company'}: ${company}`,
        opportunity && `${locale === 'pt' ? 'Tipo de oportunidade' : 'Opportunity type'}: ${opportunity}`,
        String(fields.get('message')).trim(),
      ].filter(Boolean).join('\n\n')
      const outcome = await deliverContact({
        name: String(fields.get('name')).trim(), email: String(fields.get('email')).trim(), reason: reasonLabel, subject, message,
      })
      if (outcome === 'sent') {
        form.reset()
        submitted?.()
      }
      setStatus(outcome)
    } catch {
      setStatus('error')
    } finally {
      pending.current = false
    }
  }

  return { status, submit, clearFeedback: () => setStatus('idle') }
}

export function ContactFeedback({ status, t, locale }: { status: FormStatus; t: Copy; locale: Locale }) {
  const channel = status === 'unavailable' || status === 'timeout'
  return <p className="feedback" data-status={channel ? 'error' : status} role="status"><span key={status}>
    {channel ? <>{contactPrivacyCopy[status][locale]} <a href={`mailto:${links.email}`}>{contactPrivacyCopy.email[locale]}</a>.</>
      : status !== 'idle' && t[status]}
  </span></p>
}

export function ContactPrivacy({ locale }: { locale: Locale }) {
  return <p id="contact-privacy" className="contact-privacy">
    {contactPrivacyCopy.purpose[locale]}{' '}{contactPrivacyCopy.draft[locale]}
    <a href={`mailto:${links.email}`}>{contactPrivacyCopy.email[locale]}</a>.
  </p>
}

export function ContactUnavailable({ t, locale, subject }: { t: Copy; locale: Locale; subject?: string }) {
  const email = `mailto:${links.email}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`
  return <div className="contact-unavailable">
    <p id="contact-unavailable">{contactPrivacyCopy.direct[locale]}</p>
    <div className="actions">
      <a className="button" href={subject ? whatsapp(subject) : links.whatsapp} target="_blank" rel="noopener noreferrer">
        WhatsApp<span className="visually-hidden"> ({t.newTab})</span>
      </a>
      <a className="button" href={email}>{contactPrivacyCopy.directEmail[locale]}</a>
    </div>
  </div>
}

export function ContactForm({ t, locale }: { t: Copy; locale: Locale }) {
  const { status, submit } = useContactSubmission(locale)
  const reasonField = useRef<HTMLSelectElement>(null)
  const subjectField = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const reason = params.get('reason') ?? ''
    if (reasonField.current && isContactReason(reason)) reasonField.current.value = reason
    if (subjectField.current) subjectField.current.value = (params.get('subject') ?? '').replace(/[\r\n]+/g, ' ').trim().slice(0, 120)
  }, [])

  return (
    <form id="contact-form" className="contact-form" action={contactAvailable ? `mailto:${links.email}` : undefined} method="post" encType="text/plain" onSubmit={submit}
      aria-labelledby="form-title" aria-describedby={contactAvailable ? undefined : 'contact-unavailable'}>
      <h3 id="form-title">{t.formTitle}</h3>
      {!contactAvailable && <ContactUnavailable t={t} locale={locale} />}
      <label htmlFor="name">{t.name}</label>
      <input type="text" autoComplete="name" id="name" name="name" maxLength={120} required readOnly={!contactAvailable} />
      <label htmlFor="email">{t.email}</label>
      <input type="email" autoComplete="email" id="email" name="email" maxLength={254} required readOnly={!contactAvailable} />
      <label htmlFor="contact-reason">{contactFields.reason[locale]}</label>
      <select id="contact-reason" name="reason" ref={reasonField} defaultValue="">
        <option value="">{contactFields.select[locale]}</option>
        {Object.entries(contactReasons).map(([value, label]) => <option key={value} value={value}>{label[locale]}</option>)}
      </select>
      <label htmlFor="contact-subject">{contactFields.subject[locale]}</label>
      <input type="text" id="contact-subject" name="subject" maxLength={120} ref={subjectField} readOnly={!contactAvailable} />
      <label htmlFor="message">{t.message}</label>
      <textarea id="message" name="message" rows={4} maxLength={3000} required readOnly={!contactAvailable} />
      {contactAvailable && <ContactPrivacy locale={locale} />}
      <button type="submit" className="button" aria-describedby={contactAvailable ? 'contact-privacy' : 'contact-unavailable'} disabled={!contactAvailable || status === 'sending'}>
        {t.submit}{status === 'sending' ? <LoaderCircle className="form-spinner" size={16} aria-hidden="true" /> : <Send size={16} />}
      </button>
      <ContactFeedback status={status} t={t} locale={locale} />
    </form>
  )
}
