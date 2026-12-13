import { local, planGroups, services } from './commercial'
import type { Locale } from './content'
import { projects } from './portfolio-projects'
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

type ContactReason = keyof typeof contactReasons
type ContactTopic = { kind: 'service' | 'plan' | 'project'; slug: string }
export type ContactContext = { reason: ContactReason; topic?: ContactTopic }

const topics: readonly (ContactTopic & { label: Record<Locale, string> })[] = [
  ...services.map(({ slug, title: label }) => ({ kind: 'service' as const, slug, label })),
  ...planGroups.flatMap(({ plans }) => plans.map(({ slug, name: label }) => ({ kind: 'plan' as const, slug, label }))),
  ...projects.map(({ slug, title }) => ({ kind: 'project' as const, slug, label: local(title, title) })),
]

export function isContactReason(value: string): value is ContactReason {
  return Object.hasOwn(contactReasons, value)
}

export function contactTopicForSubject(subject: string): ContactTopic | undefined {
  const value = subject.trim()
  return topics.find(({ label }) => label.pt === value || label.en === value)
}

export function contactSubject(locale: Locale, topic?: ContactTopic) {
  return topics.find(({ kind, slug }) => kind === topic?.kind && slug === topic.slug)?.label[locale] ?? ''
}

export function readContactContext(search: string): ContactContext | undefined {
  const params = new URLSearchParams(search)
  const reason = params.get('reason') ?? ''
  if (!isContactReason(reason)) return undefined

  const topic = topics.find(({ kind, slug }) => params.get(kind) === slug)
    ?? contactTopicForSubject(params.get('subject') ?? '')
  return { reason, topic }
}

export function contactHref(locale: Locale, reason: ContactReason, topic?: ContactTopic, fragment = '#contact-form') {
  const params = new URLSearchParams({ reason })
  const subject = contactSubject(locale, topic)
  if (topic && subject) {
    params.set(topic.kind, topic.slug)
    params.set('subject', subject)
  }
  return `${portfolioHref('contact', locale)}?${params}${fragment}`
}

export function localizedContactHref(locale: Locale, address?: URL, selection?: ContactContext) {
  const context = selection ?? readContactContext(address?.search ?? '')
  const hash = address?.hash ?? ''
  const fragment = hash === '#contact-form' || hash === '#contact-options' ? hash : ''
  return context ? contactHref(locale, context.reason, context.topic, fragment || '#contact-form')
    : `${portfolioHref('contact', locale)}${fragment}`
}
