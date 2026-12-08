import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { ArrowDown, ArrowRight, ArrowUpRight, Bot, Check, ChevronDown, ClipboardList, CodeXml, Layers3, LayoutTemplate, MessageCircle, Send, Workflow, X } from 'lucide-react'
import { CampaignBanner } from './campaigns'
import { brl, commercialCopy, local, planGroups, serviceCategories, services, serviceTints, whatsapp } from './commercial'
import type { Plan, Service } from './commercial'
import { heroPortrait, links, portrait } from './content'
import type { Copy, Locale } from './content'
import { contactFields, contactHref } from './contact-intent'
import { ContactForm } from './interactive'
import { transitionResults } from './motion-interactions'
import { animateWindow } from './project-expanded'
import { GlassFlipCard, reflectOnControl } from './project-showcase'
import { projects, projectStages, projectStatus } from './portfolio-projects'
import { portfolioHref } from './site-metadata'

const sections = ['services', 'plans', 'process', 'faq'] as const
const initialCount = 6
type StoreProps = { locale: Locale; t: Copy }
type ServiceOpening = { service: Service; opener: HTMLAnchorElement }
const storeAnchor = (locale: Locale, id: string) => portfolioHref('services', locale) + '#' + id

function glassStyle(service: Service): CSSProperties {
  return { '--glass-color': serviceTints[service.slug] } as CSSProperties
}

function ServiceArt({ service }: { service: Service }) {
  const Icon = service.icon
  return <div className="store-art" aria-hidden="true">
    <span className="store-art-orbit" />
    <span className="store-art-glass"><Icon size={69} strokeWidth={1.5} /></span>
    <span className="store-art-spark"><Layers3 size={17} /></span>
  </div>
}

export function ServicePrice({ service, locale }: { service: Service; locale: Locale }) {
  const text = commercialCopy[locale]
  return <p className="store-price">
    {service.price != null
      ? <><span>{text.from}</span><strong>{brl(service.price)}{service.monthly && <small>{text.perMonth}</small>}</strong></>
      : <strong>{service.quoteOnly ? text.quoteOnly : text.consultation}</strong>}
  </p>
}

function StoreNav({ locale, t }: StoreProps) {
  const [active, setActive] = useState<(typeof sections)[number]>('services')
  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const edge = (document.querySelector('.store-nav')?.getBoundingClientRect().bottom ?? 80) + 36
      setActive([...sections].reverse().find(id => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= edge) ?? 'services')
    }
    const request = () => { if (!frame) frame = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
    }
  }, [])
  return <nav className="store-nav wrap" aria-label={local('Seções de serviços', 'Service sections')[locale]}>
    {sections.map(id => <a key={id} href={storeAnchor(locale, id)} aria-current={active === id ? 'location' : undefined}>
      {id === 'process' ? local('Processo', 'Process')[locale] : t.nav[id]}
    </a>)}
  </nav>
}

function StoreHero({ locale }: { locale: Locale }) {
  const text = commercialCopy[locale]
  return <section className="store-hero wrap" aria-labelledby="services-page-title" data-motion-pointer="hero">
    <div className="store-hero-copy">
      <p className="store-badge"><Workflow size={16} aria-hidden="true" />{local('Soluções digitais personalizadas', 'Custom digital solutions')[locale]}</p>
      <h1 id="services-page-title">{local('Transforme seu negócio.', 'Transform your business.')[locale]}<br /> <span>{local('Eleve suas possibilidades.', 'Expand what’s possible.')[locale]}</span></h1>
      <p>{local('Desenvolvimento de websites, sistemas personalizados, automações e soluções inteligentes para empresas que desejam melhorar sua presença digital e simplificar seus processos.', 'Websites, custom systems, and intelligent automation for companies that want to improve their digital presence and simplify their operations.')[locale]}</p>
      <div className="actions">
        <a className="button button-primary" href={storeAnchor(locale, 'services')}>{local('Explorar serviços', 'Explore services')[locale]}<ArrowDown size={17} /></a>
        <a className="button" href={storeAnchor(locale, 'contact')}>{text.quote}<ArrowRight size={17} /></a>
      </div>
      <a className="text-link" href={portfolioHref('projects', locale)}>{local('Ver projetos realizados', 'See completed projects')[locale]}<ArrowUpRight size={16} /></a>
    </div>
    <figure className="store-hero-visual" aria-hidden="true">
      <span className="store-hero-orbit" />
      <span className="store-hero-element store-hero-element-web"><LayoutTemplate size={30} /></span>
      <span className="store-hero-element store-hero-element-ai"><Bot size={34} /></span>
      <span className="store-hero-element store-hero-element-flow"><Workflow size={24} /></span>
      <img src={heroPortrait.src} srcSet={heroPortrait.srcSet} sizes="(max-width: 650px) 80vw, 40vw" width={heroPortrait.width} height={heroPortrait.height} alt="" fetchPriority="high" decoding="async" />
    </figure>
  </section>
}

function ServiceCard({ service, locale, open }: { service: Service; locale: Locale; open: (entry: ServiceOpening) => void }) {
  const title = service.title[locale]
  const category = serviceCategories[service.category][locale]
  const quote = <a className="button liquid-glass-button" href={contactHref(locale, 'quote', title)} onPointerMove={reflectOnControl}>
    {commercialCopy[locale].quote}<ArrowUpRight size={15} aria-hidden="true" />
  </a>
  const details = <a className="button liquid-glass-button" data-glass-primary href={portfolioHref('service', locale, service.slug)}
    aria-haspopup="dialog" onPointerMove={reflectOnControl} onClick={event => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
      event.preventDefault()
      open({ service, opener: event.currentTarget })
    }}>{local('Ver detalhes', 'View details')[locale]}<ArrowRight size={15} aria-hidden="true" /></a>
  return <GlassFlipCard title={title} locale={locale} frontLabel={local('Virar card', 'Flip card')[locale]} className="service-card store-card" style={glassStyle(service)}
    front={<>
      <span className="store-card-category">{category}</span>
      <ServiceArt service={service} />
      <div className="showcase-copy store-card-copy">
        <h3>{title}</h3><ServicePrice service={service} locale={locale} />
        <div className="showcase-actions">{details}{quote}</div>
      </div>
    </>}
    back={<div className="showcase-copy store-card-copy">
      <p className="store-card-category-back">{category}</p>
      <h3>{title}</h3>
      <p>{service.description[locale]}</p>
      <p className="store-card-benefit"><Check size={16} aria-hidden="true" />{service.benefit[locale]}</p>
      <ServicePrice service={service} locale={locale} />
      <div className="showcase-actions">{details}{quote}</div>
    </div>}
  />
}

function ServiceExpanded({ entry, locale, dismiss }: { entry: ServiceOpening; locale: Locale; dismiss: () => void }) {
  const { service, opener } = entry
  const dialog = useRef<HTMLDialogElement>(null)
  const motion = useRef<ReturnType<typeof animateWindow>>(null)
  const closing = useRef(false)
  const outside = useRef(false)
  const card = opener.closest<HTMLElement>('.showcase-card')
  const title = service.title[locale]
  const text = commercialCopy[locale]
  const examples = projects.filter(project => project.published && project.relatedServices?.includes(service.slug))
  const related = services.filter(other => other.slug !== service.slug && other.category === service.category)
  useLayoutEffect(() => {
    const element = dialog.current!
    element.showModal()
    element.querySelector<HTMLButtonElement>('.store-dialog-close')?.focus({ preventScroll: true })
    const animation = animateWindow(element, card, true, true)
    motion.current = animation
    card?.setAttribute('data-project-origin', '')
    void animation?.finished.then(() => {
      if (!closing.current) { animation.cleanup(); motion.current = null }
    }, () => {})
    return () => {
      motion.current?.cleanup()
      card?.removeAttribute('data-project-origin')
      if (element.open) element.close()
    }
  }, [card])

  function close() {
    const element = dialog.current
    if (!element || closing.current) return
    closing.current = true
    const animation = motion.current ?? animateWindow(element, card, false, true)
    if (motion.current) motion.current.reverse()
    motion.current = animation
    const finish = () => {
      card?.removeAttribute('data-project-origin')
      element.close()
      opener.focus({ preventScroll: true })
      dismiss()
    }
    if (animation) void animation.finished.then(finish, () => {})
    else finish()
  }
  return <dialog ref={dialog} className="project-expanded service-expanded" data-scroll-reveal-off aria-labelledby="store-dialog-title" style={glassStyle(service)}
    onCancel={event => { if (event.target === event.currentTarget) { event.preventDefault(); close() } }}
    onPointerDown={event => { outside.current = event.target === event.currentTarget }}
    onClick={event => { if (outside.current && event.target === event.currentTarget) close() }}>
    <div className="project-window-backdrop" aria-hidden="true" />
    <div className="project-window"><div className="project-window-clip"><div className="project-window-inner">
      <header className="project-window-toolbar">
        <strong id="store-dialog-title">{title}</strong>
        <button type="button" className="icon-button liquid-glass-button store-dialog-close" onClick={close}
          aria-label={local('Fechar detalhes do serviço', 'Close service details')[locale]}><X size={22} /></button>
      </header>
      <div className="project-window-scroll store-dialog-scroll">
        <div className="store-dialog-hero">
          <div>
            <p className="store-badge">{serviceCategories[service.category][locale]}</p>
            <h2>{title}</h2>
            <p>{service.description[locale]}</p>
            <ServicePrice service={service} locale={locale} />
          </div>
          <ServiceArt service={service} />
        </div>
        <section className="store-dialog-section">
          <h3>{local('Como o serviço ajuda', 'How the service helps')[locale]}</h3>
          <p>{service.benefit[locale]}</p>
          <p>{text.serviceNote}</p>
          <div className="actions">
            <a className="button liquid-glass-button" data-glass-primary href={contactHref(locale, 'quote', title)}>{text.quote}<ArrowRight size={17} /></a>
            <a className="button liquid-glass-button" href={whatsapp(text.message(title))} target="_blank" rel="noopener noreferrer">WhatsApp<ArrowUpRight size={17} /></a>
          </div>
        </section>
        {examples.length > 0 && <section className="store-dialog-section">
          <h3>{local('Veja um projeto relacionado', 'See a related project')[locale]}</h3>
          <ul>{examples.map(example => <li key={example.slug}>
            <a className="text-link" href={portfolioHref('project', locale, example.slug)}>{example.title}<ArrowUpRight size={16} /></a>
            <span className="store-example-status">{example.stage === 'demo' ? projectStages.demo[locale] : projectStatus[example.status][locale]}</span>
          </li>)}</ul>
        </section>}
        {!!related.length && <section className="store-dialog-section">
          <h3>{local('Serviços relacionados', 'Related services')[locale]}</h3>
          <div className="actions">{related.map(other => <a key={other.slug} className="button" href={portfolioHref('service', locale, other.slug)}>{other.title[locale]}</a>)}</div>
        </section>}
      </div>
    </div></div></div>
  </dialog>
}

function StoreCatalog({ locale, t }: StoreProps) {
  const [category, setCategory] = useState('all')
  const [expanded, setExpanded] = useState(false)
  const [opening, setOpening] = useState<ServiceOpening>()
  const all = category === 'all'
  const visible = all ? (expanded ? services : services.slice(0, initialCount)) : services.filter(service => service.category === category)
  function select(next: string) {
    if (next !== category) transitionResults(() => { setCategory(next); setExpanded(false) })
  }
  return <section className="wrap store-section" id="services" aria-labelledby="services-title" tabIndex={-1}>
    <header className="store-heading">
      <h2 id="services-title">{local('Encontre a solução ideal para seu negócio.', 'Find the right solution for your business.')[locale]}</h2>
      <p>{local('Explore os serviços disponíveis e descubra qual solução se adapta às suas necessidades.', 'Explore the available services and find the right fit for your needs.')[locale]}</p>
    </header>
    <div className="project-filters service-filters" role="group" aria-label={local('Categorias de serviços', 'Service categories')[locale]}>
      <button type="button" aria-pressed={all} onClick={() => select('all')}>{t.allProjects}</button>
      {Object.entries(serviceCategories).map(([id, name]) => <button key={id} type="button" aria-pressed={category === id} onClick={() => select(id)}>{name[locale]}</button>)}
    </div>
    <p className="visually-hidden" role="status">{visible.length === 1
      ? local('1 serviço exibido', '1 service shown')[locale]
      : local(`${visible.length} serviços exibidos`, `${visible.length} services shown`)[locale]}</p>
    <div className="store-grid" id="store-results">
      {visible.map(service => <ServiceCard key={service.slug} service={service} locale={locale} open={setOpening} />)}
    </div>
    <div className="store-catalog-footer">
      <p>{commercialCopy[locale].serviceNote}</p>
      {all && services.length > initialCount && <button type="button" className="button" aria-expanded={expanded} aria-controls="store-results"
        onClick={() => transitionResults(() => setExpanded(value => !value))}>
        {expanded ? local('Mostrar menos', 'Show fewer')[locale] : local('Ver todos os serviços', 'Show all services')[locale]}<ChevronDown size={17} aria-hidden="true" />
      </button>}
    </div>
    {opening && <ServiceExpanded entry={opening} locale={locale} dismiss={() => setOpening(undefined)} />}
  </section>
}

function PlanPrice({ plan, locale, recurring = false }: { plan: Plan; locale: Locale; recurring?: boolean }) {
  const text = commercialCopy[locale]
  const base = recurring ? plan.monthly : plan.setup
  const offer = recurring ? plan.monthlyOffer : plan.setupOffer
  const price = offer ?? base
  if (price == null) return recurring ? text.consultation : text.quoteOnly
  return <>{offer != null && base != null && <del>{brl(base)}</del>} {brl(price)}{recurring && <small>{text.perMonth}</small>}</>
}

function StorePlans({ locale }: { locale: Locale }) {
  const text = commercialCopy[locale]
  return <section className="wrap store-section store-plans" id="plans" aria-labelledby="plans-title" tabIndex={-1}>
    <header className="store-heading">
      <h2 id="plans-title">{local('Soluções completas para o seu negócio.', 'Complete solutions for your business.')[locale]}</h2>
      <p>{text.planIntro}</p>
    </header>
    {planGroups.map(group => <section key={group.id} aria-label={group.title[locale]}>
      <div className="store-plan-grid">{group.plans.map(plan => <article key={plan.name.pt} className="plan-card store-plan" data-recommended={plan.recommended || undefined} data-motion-pointer="spotlight">
        <div className="store-plan-title"><h3>{plan.name[locale]}</h3>{plan.recommended && <span>{text.recommended}</span>}</div>
        <p>{plan.audience[locale]}</p><p>{plan.description[locale]}</p>
        <dl className="store-plan-prices">
          <div><dt>{text.setup}</dt><dd><PlanPrice plan={plan} locale={locale} /></dd></div>
          {(plan.monthly != null || plan.monthlyOffer != null) && <div><dt>{text.monthly}</dt><dd><PlanPrice plan={plan} locale={locale} recurring /></dd></div>}
        </dl>
        {plan.benefit && <p>{plan.benefit[locale]}</p>}
        {plan.estimate && <p>{plan.estimate[locale]}</p>}
        <ul>{plan.features.map(feature => <li key={feature.pt}><Check size={16} aria-hidden="true" />{feature[locale]}</li>)}</ul>
        {plan.terms && <p>{plan.terms[locale]}</p>}
        <div className="store-plan-actions">
          <a href={plan.quoteUrl ?? whatsapp(text.message(plan.name[locale]))} target="_blank" rel="noopener noreferrer"
            className={plan.recommended ? 'button button-primary' : 'button'}>{text.quote}<ArrowUpRight size={16} /></a>
          <a className="text-link" href={contactHref(locale, 'quote', plan.name[locale])}>{contactFields.plan[locale]}</a>
        </div>
      </article>)}</div>
      <p className="store-plan-note">{text.planNote}</p>
      <details className="store-comparison">
        <summary>{local('Comparar todos os planos', 'Compare all plans')[locale]}<ChevronDown size={18} aria-hidden="true" /></summary>
        <table>
          <thead><tr><th scope="col">{local('Plano', 'Plan')[locale]}</th><th scope="col">{text.setup}</th><th scope="col">{text.monthly}</th><th scope="col">{local('O que está incluso', 'What’s included')[locale]}</th></tr></thead>
          <tbody>{group.plans.map(plan => <tr key={plan.name.pt}>
            <th scope="row">{plan.name[locale]}</th>
            <td><span>{text.setup}</span><PlanPrice plan={plan} locale={locale} /></td>
            <td><span>{text.monthly}</span><PlanPrice plan={plan} locale={locale} recurring /></td>
            <td><ul>{plan.features.map(feature => <li key={feature.pt}>{feature[locale]}</li>)}</ul>{plan.terms && <p>{plan.terms[locale]}</p>}</td>
          </tr>)}</tbody>
        </table>
      </details>
    </section>)}
  </section>
}

const processIcons = [MessageCircle, ClipboardList, CodeXml, Send]

function StoreProcess({ locale, t }: StoreProps) {
  return <section className="wrap store-section store-process" id="process" aria-labelledby="process-title" tabIndex={-1} data-ambient>
    <header className="store-heading"><h2 id="process-title">{local('Da sua ideia à solução final.', 'From your idea to delivery.')[locale]}</h2><p>{t.processIntro}</p></header>
    <ol>
      {t.process.map(({ title, body }, index) => {
        const Icon = processIcons[index] ?? Workflow
        return <li key={title}>
          <span className="store-process-icon" aria-hidden="true"><Icon size={23} /></span>
          <div><span className="store-step-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span><h3>{title}</h3><p>{body}</p></div>
        </li>
      })}
    </ol>
  </section>
}

function StoreFAQ({ locale, t }: StoreProps) {
  const questions = t.faq.map(({ question, answer }) => <details key={question} name="faq"><summary>{question}<ChevronDown size={19} aria-hidden="true" /></summary><p>{answer}</p></details>)
  return <section className="wrap store-section faq store-faq" id="faq" aria-labelledby="faq-title" tabIndex={-1}>
    <div>
      <header className="store-heading"><h2 id="faq-title">{t.faqTitle}</h2><p>{local('Consulte as dúvidas mais comuns antes de começar um projeto.', 'Find answers to common questions before starting a project.')[locale]}</p></header>
      <a className="text-link" href={storeAnchor(locale, 'contact')}>{local('Falar comigo', 'Get in touch')[locale]}<ArrowRight size={17} /></a>
      <img src={portrait.src} srcSet={portrait.srcSet} sizes="240px" width={portrait.width} height={portrait.height} loading="lazy" decoding="async" alt="" />
    </div>
    <div className="faq-list">
      {questions.slice(0, 5)}
      {questions.length > 5 && <details className="store-more-faq"><summary>{local('Ver todas as perguntas', 'See all questions')[locale]}<ChevronDown size={19} aria-hidden="true" /></summary>
        <div>{questions.slice(5)}</div>
      </details>}
    </div>
  </section>
}

function StoreContact({ locale, t }: StoreProps) {
  const text = commercialCopy[locale]
  const form = useRef<HTMLDetailsElement>(null)
  return <section className="wrap store-section store-contact" id="contact" tabIndex={-1} aria-labelledby="store-contact-title">
    <div className="store-contact-band">
      <Send size={40} aria-hidden="true" />
      <div className="store-heading">
        <h2 id="store-contact-title">{local('Sua próxima grande ideia começa aqui.', 'Your next big idea starts here.')[locale]}</h2>
        <p>{local('Vamos conversar sobre seu negócio e encontrar uma solução digital adequada às suas necessidades.', 'Let’s talk about your business and find a digital solution that fits.')[locale]}</p>
      </div>
      <div className="actions">
        <a className="button button-primary" href={storeAnchor(locale, 'store-quote-form')} onClick={() => {
          if (form.current) form.current.open = true
        }}>{text.quote}<ArrowRight size={17} /></a>
        <a className="button" href={links.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp<ArrowUpRight size={17} /></a>
        <a className="text-link" href={portfolioHref('projects', locale)}>{local('Conhecer meus projetos', 'Explore my projects')[locale]}<ArrowUpRight size={15} /></a>
      </div>
    </div>
    <details className="form-disclosure store-form" id="store-quote-form" ref={form}>
      <summary>{t.formDisclosure}<ChevronDown size={17} aria-hidden="true" /></summary>
      <ContactForm locale={locale} t={t} />
    </details>
    <a className="text-link store-email" href={`mailto:${links.email}`}>{links.email}</a>
  </section>
}

export function ServicesStore({ locale, t }: StoreProps) {
  return <div className="services-store">
    <StoreHero locale={locale} />
    <CampaignBanner locale={locale} />
    <StoreNav locale={locale} t={t} />
    <StoreCatalog locale={locale} t={t} />
    <StorePlans locale={locale} />
    <StoreProcess locale={locale} t={t} />
    <StoreFAQ locale={locale} t={t} />
    <StoreContact locale={locale} t={t} />
  </div>
}
