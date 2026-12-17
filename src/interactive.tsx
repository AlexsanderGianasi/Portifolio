import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { LoaderCircle, Send } from 'lucide-react'
import { links } from './content'
import type { Copy, Locale } from './content'
import { contactPrivacyCopy } from './contact-privacy-content'
import { contactFields, contactReasons, isContactReason } from './contact-intent'


type FormStatus = 'idle' | 'sending' | 'sent' | 'error' | 'required' | 'timeout' | 'unavailable'

export function useContactSubmission(locale: Locale, submitted?: () => void) {
  const [status, setStatus] = useState<FormStatus>('idle')
  const pending = useRef(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending.current) return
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
    <form id="contact-form" className="contact-form" action={`mailto:${links.email}`} method="post" encType="text/plain" onSubmit={submit} aria-labelledby="form-title">
      <h3 id="form-title">{t.formTitle}</h3>
      <label htmlFor="name">{t.name}</label>
      <input type="text" autoComplete="name" id="name" name="name" maxLength={120} required />
      <label htmlFor="email">{t.email}</label>
      <input type="email" autoComplete="email" id="email" name="email" maxLength={254} required />
      <label htmlFor="contact-reason">{contactFields.reason[locale]}</label>
      <select id="contact-reason" name="reason" ref={reasonField} defaultValue="">
        <option value="">{contactFields.select[locale]}</option>
        {Object.entries(contactReasons).map(([value, label]) => <option key={value} value={value}>{label[locale]}</option>)}
      </select>
      <label htmlFor="contact-subject">{contactFields.subject[locale]}</label>
      <input type="text" id="contact-subject" name="subject" maxLength={120} ref={subjectField} />
      <label htmlFor="message">{t.message}</label>
      <textarea id="message" name="message" rows={4} maxLength={3000} required />
      <ContactPrivacy locale={locale} />
      <button type="submit" className="button" aria-describedby="contact-privacy" disabled={status === 'sending'}>
        {t.submit}{status === 'sending' ? <LoaderCircle className="form-spinner" size={16} aria-hidden="true" /> : <Send size={16} />}
      </button>
      <ContactFeedback status={status} t={t} locale={locale} />
    </form>
  )
}
