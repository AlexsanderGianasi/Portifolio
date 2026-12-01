import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, FormEvent, MouseEvent } from 'react'
import {
  ArrowDown, ArrowRight, CalendarDays, Check, ChevronDown, ClipboardList, Clock3, HeartHandshake,
  Layers3, MapPin, Menu, MessageCircle, Plus, ScanLine, ShieldCheck, Sparkles, X,
} from 'lucide-react'
import { clinic, clinicWhatsApp } from './clinic'

const theme = Object.fromEntries(Object.entries(clinic.colors).map(([key, value]) => [`--clinic-${key}`, value])) as CSSProperties
const treatmentIcons = [ShieldCheck, ScanLine, Sparkles, Layers3]
const shortcuts = [
  { title: clinic.labels.treatments, href: '#tratamentos', icon: ClipboardList },
  { title: 'Como é a primeira visita', href: '#primeira-visita', icon: HeartHandshake },
  { title: clinic.labels.book, icon: CalendarDays },
]
const navigation = [
  { label: 'Tratamentos', href: '#tratamentos' },
  { label: clinic.labels.clinic, href: '#clinica' },
  { label: clinic.labels.questions, href: '#duvidas' },
]

export function OdontoFlow() {
  const header = useRef<HTMLElement>(null)
  const page = useRef<HTMLDivElement>(null)
  const drawer = useRef<HTMLDetailsElement>(null)
  const menuSummary = useRef<HTMLElement>(null)
  const modal = useRef<HTMLDialogElement>(null)
  const modalTitle = useRef<HTMLHeadingElement>(null)
  const successTitle = useRef<HTMLHeadingElement>(null)
  const opener = useRef<HTMLButtonElement>(null)
  const [day, setDay] = useState('')
  const [time, setTime] = useState('')
  const [interest, setInterest] = useState('')
  const [confirmed, setConfirmed] = useState(false)
  const appointmentDay = clinic.booking.days.find((item) => item.label === day)
  const whatsapp = clinicWhatsApp(clinic.contact.whatsapp)

  useEffect(() => {
    const updateHeader = () => header.current?.classList.toggle('is-scrolled', window.scrollY > 10)
    updateHeader()
    window.addEventListener('scroll', updateHeader, { passive: true })
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      return () => window.removeEventListener('scroll', updateHeader)
    }
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }
      }
    }, { threshold: 0.1 })
    page.current?.querySelectorAll('[data-reveal]').forEach((element) => observer.observe(element))
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', updateHeader)
    }
  }, [])

  useEffect(() => {
    if (confirmed) successTitle.current?.focus()
  }, [confirmed])

  function openBooking(event: MouseEvent<HTMLButtonElement>, treatment = '') {
    opener.current = event.currentTarget
    setDay('')
    setTime('')
    setInterest(treatment)
    setConfirmed(false)
    modal.current?.showModal()
    modalTitle.current?.focus()
  }

  function confirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (appointmentDay?.times.includes(time)) setConfirmed(true)
  }

  function closeBooking() {
    opener.current?.focus()
  }

  function followMobile(href: string) {
    if (drawer.current) drawer.current.open = false
    document.querySelector<HTMLElement>(href)?.focus({ preventScroll: true })
  }

  return (
    <div className="clinic-page" style={theme} ref={page}>
      <a className="skip-link" href="#conteudo">Pular para o conteúdo</a>
      <header className="clinic-header" ref={header}>
        <div className="wrap header-inner">
          <a className="clinic-brand" href="#inicio">
            <img src={clinic.brand.logo} width="44" height="44" alt="" />
            <span>{clinic.brand.name}<small>{clinic.brand.specialty}</small></span>
          </a>
          <nav className="desktop-nav" aria-label="Navegação principal">
            {navigation.map(({ href, label }) => <a key={href} href={href}>{label}</a>)}
          </nav>
          <button className="button primary header-book" type="button" onClick={openBooking}>{clinic.labels.book}<ArrowRight size={17} /></button>
          <details className="mobile-menu" ref={drawer} onKeyDown={(event) => {
            if (event.key === 'Escape' && drawer.current?.open) {
              drawer.current.open = false
              menuSummary.current?.focus()
            }
          }}>
            <summary ref={menuSummary}><Menu size={22} /><span>Menu</span></summary>
            <nav aria-label="Navegação móvel">
              {navigation.map(({ href, label }) => <a key={href} href={href} onClick={() => followMobile(href)}>{label}</a>)}
              <button className="button primary" type="button" onClick={openBooking}>{clinic.labels.book}<ArrowRight size={17} /></button>
            </nav>
          </details>
        </div>
      </header>

      <main id="conteudo" tabIndex={-1}>
        <section className="hero" id="inicio" aria-labelledby="hero-title">
          <div className="wrap hero-inner">
            <div className="hero-copy">
              <h1 id="hero-title">{clinic.hero.title} <span>{clinic.hero.highlight}</span></h1>
              <p>{clinic.hero.description}</p>
              <div className="hero-actions">
                <button className="button primary" type="button" onClick={openBooking}>{clinic.labels.book}<ArrowRight size={18} /></button>
                <a className="button secondary" href="#tratamentos">{clinic.labels.treatments}<ArrowDown size={17} /></a>
              </div>
            </div>
            <figure className="hero-photo">
              <img src={clinic.hero.image.src} srcSet={clinic.hero.image.srcSet} sizes="(min-width: 1200px) 650px, (min-width: 900px) 50vw, 95vw" width={clinic.hero.image.width} height={clinic.hero.image.height} alt={clinic.hero.image.alt} fetchPriority="high" />
              <figcaption title={clinic.hero.image.source}>{clinic.labels.image}</figcaption>
            </figure>
          </div>
        </section>

        <div className="wrap">
          <nav className="shortcuts" aria-label="Atalhos para pacientes" data-reveal="strip">
            {shortcuts.map(({ href, title, icon: Icon }) => {
              const content = <><span className="icon-tile"><Icon size={24} strokeWidth={1.7} /></span><span>{title}</span><ArrowRight className="shortcut-arrow" size={16} /></>
              return href ? <a key={title} href={href}>{content}</a> : <button key={title} type="button" onClick={openBooking}>{content}</button>
            })}
          </nav>
        </div>

        <section className="wrap treatments section" aria-labelledby="treatments-title" id="tratamentos" tabIndex={-1}>
          <div className="section-heading" data-reveal="heading">
            <h2 id="treatments-title">Tratamentos</h2>
            <p>{clinic.treatmentsIntro}</p>
          </div>
          <div className="treatment-grid" data-reveal="grid">
            {clinic.treatments.map((treatment, index) => {
              const Icon = treatmentIcons[index % treatmentIcons.length]
              return (
                <details className="treatment" key={treatment.id} name="tratamentos">
                  <summary>
                    <span className="icon-tile"><Icon size={24} strokeWidth={1.65} /></span>
                    <span className="treatment-name">{treatment.title}</span>
                    <span className="treatment-summary">{treatment.summary}</span>
                    <span className="treatment-more">Saiba mais <Plus size={17} /></span>
                  </summary>
                  <div className="treatment-detail">
                    <p>{treatment.detail}</p>
                    <button className="text-action" type="button" onClick={(event) => openBooking(event, treatment.title)}>{clinic.labels.book}<ArrowRight size={16} /></button>
                  </div>
                </details>
              )
            })}
          </div>
        </section>

        <section className="clinic-about section" id="clinica" aria-labelledby="clinic-title" tabIndex={-1}>
          <div className="wrap">
            <div className="about-grid">
              <figure className="about-photo" data-reveal="photo">
                <img src={clinic.about.image.src} alt={clinic.about.image.alt} width={clinic.about.image.width} height={clinic.about.image.height} loading="lazy" decoding="async" />
                <figcaption title={clinic.about.image.source}>{clinic.labels.image}</figcaption>
              </figure>
              <div className="about-copy" data-reveal="heading">
                <h2 id="clinic-title">{clinic.about.title}</h2>
                <p>{clinic.about.description}</p>
                <a className="text-action" href="#primeira-visita">{clinic.labels.visit}<ArrowDown size={18} /></a>
              </div>
            </div>
            <div className="first-visit" id="primeira-visita" tabIndex={-1}>
              <h3>{clinic.labels.visit}</h3>
              <ol role="list" data-reveal="grid">
                {clinic.visit.map(({ title, description }, index) => (
                  <li key={title}><span className="step" aria-hidden="true">{index + 1}</span><div><strong>{title}</strong><p>{description}</p></div></li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section className="section wrap faq" id="duvidas" aria-labelledby="faq-title" tabIndex={-1}>
          <div className="section-heading" data-reveal="heading"><h2 id="faq-title">Dúvidas frequentes</h2><p>{clinic.faqIntro}</p></div>
          <div className="faq-list" data-reveal="stack">
            {clinic.faq.map(({ question, answer }) => <details key={question} name="duvidas"><summary>{question}<ChevronDown size={20} /></summary><p>{answer}</p></details>)}
          </div>
        </section>

        <section className="closing section" aria-labelledby="closing-title">
          <svg aria-hidden="true" className="wave" viewBox="0 0 1440 95" preserveAspectRatio="none"><path d="M0 45c235-76 354 53 593 19C840 30 968-23 1153 12c127 24 195 15 287-7v90H0Z" /></svg>
          <div className="wrap closing-inner" data-reveal="closing">
            <div><h2 id="closing-title">{clinic.closing.title}</h2><p>{clinic.closing.description}</p></div>
            <div className="closing-actions">
              <button className="button primary" type="button" onClick={openBooking}>{clinic.labels.book}<ArrowRight size={18} /></button>
              {whatsapp && <a className="button secondary" href={whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} />Falar pelo WhatsApp</a>}
            </div>
            {(clinic.contact.address || clinic.contact.hours) && <address>
              {clinic.contact.address && <span><MapPin size={18} />{clinic.contact.address}</span>}
              {clinic.contact.hours && <span><Clock3 size={18} />{clinic.contact.hours}</span>}
            </address>}
          </div>
        </section>
      </main>

      <footer className="clinic-footer">
        <div className="wrap">
          <a className="clinic-brand" href="#inicio"><img src={clinic.brand.logo} width="34" height="34" alt="" /><span>{clinic.brand.name}<small>{clinic.brand.specialty}</small></span></a>
          <p>{clinic.labels.demo} · Fotos ilustrativas</p>
        </div>
      </footer>

      <dialog ref={modal} className="booking-dialog" aria-labelledby="booking-title" aria-describedby="booking-description" onClose={closeBooking}
        onClick={(event) => { if (event.target === event.currentTarget) modal.current?.close() }}>
        <div className="booking-panel">
          <header>
            <span className="icon-tile"><CalendarDays size={23} /></span>
            <button className="close-dialog" type="button" aria-label="Fechar agendamento" onClick={() => modal.current?.close()}><X size={22} /></button>
          </header>
          <h2 id="booking-title" ref={modalTitle} tabIndex={-1}>{clinic.labels.book}</h2>
          <p id="booking-description">{confirmed ? 'Resultado do agendamento demonstrativo.' : clinic.booking.example}</p>
          {interest && <p className="booking-interest">Tratamento de interesse: <strong>{interest}</strong></p>}
          {confirmed ? <div className="booking-success">
            <h3 ref={successTitle} tabIndex={-1}><Check size={23} />{clinic.booking.success}</h3>
            <p>{day} · {time}</p>
            <button className="button primary" type="button" onClick={() => modal.current?.close()}>Concluir</button>
          </div> : <form onSubmit={confirm} className="booking-form">
            <fieldset>
              <legend>Dia de exemplo</legend>
              <div className="choices">{clinic.booking.days.map(({ label }) => (
                <label key={label}><input type="radio" name="day" value={label} checked={day === label} onChange={() => { setDay(label); setTime('') }} required /><span>{label}</span></label>
              ))}</div>
            </fieldset>
            {appointmentDay && <fieldset>
              <legend>Horário de exemplo</legend>
              <div className="choices">{appointmentDay.times.map((slot) => (
                <label key={slot}><input type="radio" name="time" value={slot} checked={slot === time} onChange={() => setTime(slot)} required /><span>{slot}</span></label>
              ))}</div>
            </fieldset>}
            <button className="button primary" type="submit" disabled={!day || !time}>Confirmar simulação<ArrowRight size={18} /></button>
          </form>}
        </div>
      </dialog>
    </div>
  )
}
