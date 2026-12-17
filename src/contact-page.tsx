import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import './contact-page.css'
import {
  ArrowDown, ArrowUpRight, BriefcaseBusiness, Check, ChevronDown, CircleCheck, Copy as CopyIcon, Download,
  Github, Linkedin, LoaderCircle, Mail, MessageCircle, Send, SlidersHorizontal, Sparkles,
} from 'lucide-react'
import { planGroups, services } from './commercial'
import { links } from './content'
import type { Copy, Locale } from './content'
import { contactCopy as text } from './contact-content'
import { contactFields, contactSubject, contactTopicForSubject, readContactContext } from './contact-intent'
import type { ContactContext } from './contact-intent'
import { contactAvailable, ContactFeedback, ContactPrivacy, ContactUnavailable, useContactSubmission } from './interactive'
import { reflectOnControl } from './project-showcase'
import { portfolioHref } from './site-metadata'

type Props = { t: Copy; locale: Locale }
type ContactPageProps = Props & { onContextChange: (context: ContactContext) => void }
const intents = ['project', 'work', 'other'] as const
type Intent = typeof intents[number]
const reasons = { project: 'quote', work: 'opportunity', other: 'other' } as const
const serviceOptions = services.map(({ title }) => title)
const planOptions = planGroups.flatMap(({ plans }) => plans.map(({ name }) => name))
const emptyDraft = { subject: '', message: '', opportunityType: '' }
const emptyDrafts = { project: emptyDraft, work: emptyDraft, other: emptyDraft }
const intentIcons = { project: Sparkles, work: BriefcaseBusiness, other: MessageCircle }
const trustIcons = [MessageCircle, SlidersHorizontal, CircleCheck]

export function ContactPage({ t, locale, onContextChange }: ContactPageProps) {
  return <div className="contact-page">
    <section className="wrap contact-hero" aria-labelledby="contact-title" data-motion-pointer="hero">
      <div className="contact-hero-copy">
        <span className="contact-availability-badge" data-contact-intro><span className="contact-availability-dot" />{text.badge[locale]}</span>
        <h1 id="contact-title" data-contact-intro>{text.title[locale]} <span>{text.titleAccent[locale]}</span></h1>
        <p data-contact-intro>{text.intro[locale]}</p>
        <p className="contact-hero-note" data-contact-intro>{text.aside[locale]}</p>
        <div className="actions contact-hero-actions" data-contact-intro>
          <a href={`${portfolioHref('contact', locale)}#contact-options`} className="button liquid-glass-button" data-glass-primary onPointerMove={reflectOnControl}
            onClick={event => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
              const target = document.getElementById('contact-options')
              if (!target) return
              event.preventDefault()
              target.focus({ preventScroll: true })
              target.scrollIntoView({ block: 'start' })
            }}>{text.talk[locale]}<ArrowDown size={18} aria-hidden="true" /></a>
          <a href={links.whatsapp} className="button" target="_blank" rel="noopener noreferrer">
            <MessageCircle size={17} aria-hidden="true" />{text.chat[locale]}
          </a>
          <a href={links.resume} className="button" download><Download size={17} aria-hidden="true" />{t.download}</a>
        </div>
      </div>
      <div className="contact-hero-art" aria-hidden="true">
        <span className="contact-hero-orbits" />
        <picture>
          <img src="./images/contact/hero-1152.webp" srcSet="./images/contact/hero-640.webp 640w, ./images/contact/hero-800.webp 800w, ./images/contact/hero-1152.webp 1152w"
            sizes="(max-width: 51.99rem) 92vw, (max-width: 83rem) 52vw, 660px" width={1152} height={649}
            loading="eager" fetchPriority="high" decoding="async" alt="" />
        </picture>
      </div>
    </section>
    <section className="wrap contact-workspace" id="contact-options" aria-labelledby="contact-options-title" tabIndex={-1}>
      <header className="contact-section-heading">
        <h2 id="contact-options-title">{text.choose[locale]}</h2>
        <p id="contact-options-intro">{text.chooseIntro[locale]}</p>
      </header>
      <div className="contact-workspace-grid">
        <IntentForm t={t} locale={locale} onContextChange={onContextChange} />
        <DirectContact t={t} locale={locale} />
      </div>
    </section>
    <section className="wrap contact-closing" aria-labelledby="contact-closing-title">
      <div className="contact-closing-copy">
        <Send size={28} aria-hidden="true" />
        <div><h2 id="contact-closing-title">{text.closing[locale]}</h2><p>{text.closingIntro[locale]}</p></div>
      </div>
      <div className="actions">
        <a className="button liquid-glass-button" data-glass-primary href={links.whatsapp} target="_blank" rel="noopener noreferrer" onPointerMove={reflectOnControl}>
          <MessageCircle size={17} aria-hidden="true" />{text.chat[locale]}<span className="visually-hidden"> ({t.newTab})</span>
        </a>
        <a className="button" href={portfolioHref('projects', locale)}>{text.projects[locale]}<ArrowUpRight size={17} aria-hidden="true" /></a>
      </div>
    </section>
  </div>
}

function IntentForm({ t, locale, onContextChange }: ContactPageProps) {
  const [intent, setIntent] = useState<Intent>('project')
  const [selectedIntent, setSelectedIntent] = useState<Intent>('project')
  const [drafts, setDrafts] = useState(emptyDrafts)
  const [context, setContext] = useState<ContactContext>()
  const form = useRef<HTMLFormElement>(null)
  const previousHeight = useRef(0)
  const formAnimation = useRef<Animation>(null)
  const fieldExit = useRef<Animation[]>([])
  const contextualSubject = intent === 'project' ? contactSubject(locale, context?.topic) : ''
  const knownSubject = [...serviceOptions, ...planOptions].some(option => option[locale] === contextualSubject)

  function reasonFor(next: Intent) {
    if (context?.reason === 'freelance' && next === 'project') return 'freelance'
    if (context?.reason === 'partnership' && next === 'work') return 'partnership'
    return reasons[next]
  }

  const reason = reasonFor(intent)
  const { status, submit, clearFeedback } = useContactSubmission(locale, () => {
    setDrafts(emptyDrafts)
    onContextChange({ reason })
  })
  const sending = status === 'sending'
  const draft = drafts[intent]

  useEffect(() => {
    const incoming = readContactContext(location.search)
    if (!incoming) return
    const { reason } = incoming
    const initialIntent = reason === 'quote' || reason === 'freelance' ? 'project' : reason === 'other' ? 'other' : 'work'
    const subject = contactSubject(locale, incoming.topic)
    const frame = requestAnimationFrame(() => {
      setContext(incoming)
      setIntent(initialIntent)
      setSelectedIntent(initialIntent)
      setDrafts(current => ({ ...current, [initialIntent]: { ...current[initialIntent], subject } }))
      if (!location.hash) form.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
    })
    return () => {
      cancelAnimationFrame(frame)
      fieldExit.current.forEach(animation => animation.cancel())
    }
  }, [locale])

  useLayoutEffect(() => {
    const surface = form.current
    if (!surface || !previousHeight.current) return
    const from = previousHeight.current
    previousHeight.current = 0
    const to = surface.getBoundingClientRect().height
    if (Math.abs(to - from) < 2) return
    const animation = surface.animate([{ height: `${from}px` }, { height: `${to}px` }], {
      duration: 350, easing: 'cubic-bezier(.22,.75,.2,1)',
    })
    formAnimation.current = animation
    return () => animation.cancel()
  }, [intent])

  function choose(next: Intent) {
    if (next === selectedIntent || sending) return
    const subject = drafts.project.subject
    const topic = subject === contactSubject(locale, context?.topic) ? context?.topic : contactTopicForSubject(subject)
    onContextChange({ reason: reasonFor(next), topic: next === 'project' ? topic : undefined })
    fieldExit.current.forEach(animation => animation.cancel())
    fieldExit.current = []
    setSelectedIntent(next)
    if (next === intent) return
    formAnimation.current?.cancel()
    clearFeedback()
    const surface = form.current
    if (!surface || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setIntent(next)
      return
    }
    fieldExit.current = Array.from(surface.querySelectorAll('.contact-select, .contact-full-field'), field =>
      field.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 100, easing: 'ease-out', fill: 'forwards' }),
    )
    void Promise.all(fieldExit.current.map(animation => animation.finished)).then(() => {
      fieldExit.current = []
      previousHeight.current = surface.getBoundingClientRect().height
      setIntent(next)
    }).catch(() => { /* A newer selection canceled the exit. */ })
  }

  function change(field: keyof typeof emptyDraft, value: string) {
    setDrafts(current => ({ ...current, [intent]: { ...current[intent], [field]: value } }))
  }

  return <div className="contact-compose">
    <fieldset className="contact-intents" disabled={sending} aria-labelledby="contact-options-title" aria-describedby="contact-options-intro" data-intent={selectedIntent}>
      {intents.map(value => {
        const Icon = intentIcons[value]
        return <label className="contact-intent" key={value} onPointerMove={reflectOnControl}>
          <input type="radio" name="contact-intent" value={value} checked={selectedIntent === value} aria-controls="contact-form"
            aria-labelledby={`contact-intent-${value}`} onChange={() => choose(value)} />
          <Icon size={22} aria-hidden="true" />
          <span><strong id={`contact-intent-${value}`}>{text[value][locale]}</strong>
            {value !== 'other' && <small>{text[value === 'project' ? 'projectIntro' : 'workIntro'][locale]}</small>}
          </span>
          <span className="contact-intent-check" aria-hidden="true"><Check size={13} /></span>
        </label>
      })}
    </fieldset>
    <form id="contact-form" ref={form} className="contact-form contact-intent-form" action={contactAvailable ? `mailto:${links.email}` : undefined} method="post" encType="text/plain"
      onSubmit={event => {
        if (intent === selectedIntent) void submit(event)
        else event.preventDefault()
      }} aria-labelledby="contact-form-title" aria-describedby={contactAvailable ? undefined : 'contact-unavailable'} tabIndex={-1}>
      <div className="contact-form-heading"><Mail size={21} aria-hidden="true" /><h3 id="contact-form-title">{text.formTitle[intent][locale]}</h3></div>
      {!contactAvailable && <ContactUnavailable t={t} locale={locale} subject={intent === 'project' ? draft.subject : undefined} />}
      <input type="hidden" name="reason" value={reason} />
      <div className="contact-form-grid">
        <label>{t.name}<input name="name" autoComplete="name" maxLength={120} required readOnly={!contactAvailable} /></label>
        <label>{t.email}<input type="email" name="email" autoComplete="email" maxLength={254} required readOnly={!contactAvailable} /></label>
        <label hidden={intent === 'other'}>{text.company[locale]} <span className="contact-field-note">({text.optional[locale]})</span>
          <input name="company" autoComplete="organization" maxLength={120} disabled={intent === 'other'} readOnly={!contactAvailable} />
        </label>
        {intent === 'project' && <div className="contact-select" key="service">
          <label htmlFor="contact-service">{text.service[locale]}</label>
          <select id="contact-service" name="subject" value={draft.subject} onChange={event => {
            const subject = event.target.value
            change('subject', subject)
            onContextChange({ reason, topic: contactTopicForSubject(subject) })
          }}>
            <option value="">{text.undecided[locale]}</option>
            {contextualSubject && !knownSubject && <option value={contextualSubject}>{contextualSubject}</option>}
            <optgroup label={text.catalog[locale]}>{serviceOptions.map(option => <option key={option.pt}>{option[locale]}</option>)}</optgroup>
            <optgroup label={text.plans[locale]}>{planOptions.map(option => <option key={option.pt}>{option[locale]}</option>)}</optgroup>
          </select><ChevronDown size={16} aria-hidden="true" />
        </div>}
        {intent === 'work' && <div className="contact-select" key="opportunity">
          <label htmlFor="contact-opportunity">{text.opportunity[locale]}</label>
          <select id="contact-opportunity" name="opportunityType" required value={draft.opportunityType} onChange={event => change('opportunityType', event.target.value)}>
            <option value="">{contactFields.select[locale]}</option>
            {text.opportunityOptions.map(option => <option key={option.pt}>{option[locale]}</option>)}
          </select><ChevronDown size={16} aria-hidden="true" />
        </div>}
        {intent !== 'project' && <label className="contact-full-field" key={`subject-${intent}`}>{contactFields.subject[locale]}
          <input name="subject" value={draft.subject} onChange={event => change('subject', event.target.value)} maxLength={120} required readOnly={!contactAvailable} />
        </label>}
        <div className="contact-full-field" key={`message-${intent}`}>
          <label htmlFor="contact-message">{intent === 'project' ? text.projectMessage[locale] : t.message}</label>
          <textarea id="contact-message" name="message" rows={4} maxLength={3000} value={draft.message} required readOnly={!contactAvailable}
            placeholder={intent === 'project' ? text.projectPlaceholder[locale] : undefined} onChange={event => change('message', event.target.value)} />
        </div>
      </div>
      {contactAvailable && <ContactPrivacy locale={locale} />}
      <button type="submit" className="button liquid-glass-button contact-submit" data-glass-primary
        aria-describedby={contactAvailable ? 'contact-privacy' : 'contact-unavailable'} disabled={!contactAvailable || sending || intent !== selectedIntent} onPointerMove={reflectOnControl}>
        {text.send[intent][locale]}{sending ? <LoaderCircle className="form-spinner" size={18} aria-hidden="true" /> : <Send size={18} aria-hidden="true" />}
      </button>
      <ContactFeedback t={t} status={status} locale={locale} />
    </form>
    <ul className="contact-trust" role="list">{text.trust.map((label, index) => {
      const Icon = trustIcons[index]
      return <li key={label.pt}><Icon size={16} aria-hidden="true" />{label[locale]}</li>
    })}</ul>
  </div>
}

function DirectContact({ t, locale }: Props) {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'copyError'>('idle')
  const channels = [
    { name: 'WhatsApp', description: text.whatsapp, href: links.whatsapp, icon: MessageCircle },
    { name: 'E-mail', description: text.email, href: `mailto:${links.email}`, icon: Mail },
    { name: 'LinkedIn', description: text.linkedin, href: links.linkedin, icon: Linkedin },
    { name: 'GitHub', description: text.github, href: links.github, icon: Github },
  ]

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(links.email)
      setCopyState('copied')
    } catch {
      setCopyState('copyError')
    }
  }

  return <aside className="contact-direct-panel" aria-labelledby="contact-direct-title">
    <h2 id="contact-direct-title">{text.direct[locale]}</h2>
    <ul className="contact-channels" role="list">{channels.map(({ name, description, href, icon: Icon }) => {
      const email = href.startsWith('mailto:')
      return <li className="contact-channel" key={name}>
        <a href={href} target={email ? undefined : '_blank'} rel={email ? undefined : 'noopener noreferrer'}>
          <span className="contact-channel-icon"><Icon size={21} aria-hidden="true" /></span>
          <span className="contact-channel-copy"><strong>{name}{!email && <span className="visually-hidden"> ({t.newTab})</span>}</strong>
            <span>{description[locale]}</span>{email && <span className="contact-email-address">{links.email}</span>}
          </span>
          <ArrowUpRight className="contact-channel-arrow" size={17} aria-hidden="true" />
        </a>
        {email && <button className="contact-copy" type="button" onClick={copyEmail} aria-label={text.copy[locale]} title={text.copy[locale]}>
          {copyState === 'copied' ? <Check size={17} aria-hidden="true" /> : <CopyIcon size={17} aria-hidden="true" />}
        </button>}
      </li>
    })}</ul>
    <p className="contact-copy-status" role="status">{copyState !== 'idle' && text[copyState][locale]}</p>
    <div className="contact-available">
      <BriefcaseBusiness size={19} aria-hidden="true" /><div>
        <h3>{text.available[locale]}</h3><p>{text.availability[locale]}</p>
      </div><span className="contact-availability-dot" />
    </div>
  </aside>
}
