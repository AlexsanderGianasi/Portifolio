import { local } from './commercial'
import type { Locale } from './content'
import { portfolioHref } from './site-metadata'

export const contactReasons = {
  opportunity: local('Oportunidade profissional', 'Job opportunity'),
  quote: local('Solicitação de orçamento', 'Request a quote'),
  freelance: local('Projeto freelance', 'Freelance project'),
  partnership: local('Parceria', 'Partnership'),
  other: local('Outros assuntos', 'Other inquiries'),
}

export const contactFields = {
  reason: local('Motivo do contato', 'Reason for getting in touch'),
  select: local('Selecione um motivo', 'Select a reason'),
  subject: local('Assunto', 'Subject'),
  form: local('Conversar sobre este serviço', 'Discuss this service'),
  plan: local('Conversar sobre este plano', 'Discuss this plan'),
  project: local('Precisa de uma solução como esta?', 'Need a solution like this?'),
}

export function isContactReason(value: string): value is keyof typeof contactReasons {
  return Object.hasOwn(contactReasons, value)
}

export function contactHref(locale: Locale, reason: keyof typeof contactReasons, subject?: string) {
  const params = new URLSearchParams({ reason })
  if (subject) params.set('subject', subject)
  return `${portfolioHref('contact', locale)}?${params}#contact-form`
}
