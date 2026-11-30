import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Send } from 'lucide-react'
import { links } from './content'
import type { Copy } from './content'


type FormStatus = 'idle' | 'sending' | 'sent' | 'error' | 'required'

export function ContactForm({ t }: { t: Copy }) {
  const [status, setStatus] = useState<FormStatus>('idle')
  const pending = useRef(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending.current) return
    const form = event.currentTarget
    const fields = new FormData(form)
    const emptyField = ['name', 'email', 'message'].find((key) => !String(fields.get(key) ?? '').trim())
    if (emptyField) {
      setStatus('required')
      form.querySelector<HTMLElement>(`[name="${emptyField}"]`)?.focus()
      return
    }

    pending.current = true
    setStatus('sending')
    try {
      const { sendForm } = await import('@emailjs/browser')
      await sendForm('service_rk54nfk', 'template_oa9mpf3', form, { publicKey: '7OMytcdtO0Or0HZEn' })
      form.reset()
      setStatus('sent')
    } catch {
      setStatus('error')
    } finally {
      pending.current = false
    }
  }

  return (
    <form id="contact-form" className="contact-form" action={`mailto:${links.email}`} method="post" encType="text/plain" onSubmit={submit} aria-labelledby="form-title">
      <h3 id="form-title">{t.formTitle}</h3>
      <label htmlFor="name">{t.name}</label>
      <input type="text" autoComplete="name" id="name" name="name" maxLength={120} required />
      <label htmlFor="email">{t.email}</label>
      <input type="email" autoComplete="email" id="email" name="email" maxLength={254} required />
      <label htmlFor="message">{t.message}</label>
      <textarea id="message" name="message" rows={4} maxLength={3000} required />
      <button type="submit" className="button" aria-disabled={status === 'sending'}>{t.submit}<Send size={16} /></button>
      <p className="feedback" data-status={status} role="status">{status !== 'idle' && t[status]}</p>
    </form>
  )
}
