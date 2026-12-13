import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { flushSync } from 'react-dom'
import { ArrowDown, ArrowRight, ArrowUpRight, Check, ChevronDown, ClipboardList, CodeXml, Layers3, MessageCircle, MonitorSmartphone, Send, ShieldCheck, SlidersHorizontal, Sparkles, Workflow, X } from 'lucide-react'
import { CampaignBanner } from './campaigns'
import { brl, commercialCopy, local, planGroups, serviceCategories, services, serviceTints, whatsapp } from './commercial'
import type { Plan, Service } from './commercial'
import { links, portrait } from './content'
import type { Copy, Locale } from './content'
import { contactFields, contactHref } from './contact-intent'
import { ContactForm } from './interactive'
import { transitionResults } from './motion-interactions'
import { animateWindow } from './project-expanded'
import { ServiceGuide } from './service-guide'
import { GlassFlipCard, reflectOnControl } from './project-showcase'
import { projects, projectStages, projectStatus } from './portfolio-projects'
import { aiIllustration } from './profile'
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

const storeTrust = [
  { icon: SlidersHorizontal, label: local('Soluções personalizadas', 'Tailored solutions') },
  { icon: MonitorSmartphone, label: local('Desenvolvimento responsivo', 'Responsive development') },
  { icon: ShieldCheck, label: local('Transparência em cada etapa', 'Clarity at every stage') },
]

function StoreHero({ locale }: { locale: Locale }) {
  const text = commercialCopy[locale]
  const lead = local('Seu negócio merece', 'Your business deserves')[locale].split(' ')
  const emphasis = local('mais do que apenas um site.', 'more than just a website.')[locale].split(' ')
  const words = (parts: string[], start = 0) => parts.map((word, index) => <Fragment key={index}>{index > 0 && ' '}
    <span className="store-hero-word" style={{ '--word-order': start + index } as CSSProperties}>{word}</span>
  </Fragment>)
  const catalog = storeAnchor(locale, 'services')
  return <section className="store-hero wrap" aria-labelledby="services-page-title" data-motion-pointer="hero">
    <div className="store-hero-copy" data-scroll-reveal="hero">
      <p className="store-badge"><Workflow size={16} aria-hidden="true" />{local('Soluções digitais personalizadas', 'Custom digital solutions')[locale]}</p>
      <h1 id="services-page-title">{words(lead)}{' '}<span className="store-hero-emphasis">{words(emphasis, lead.length)}</span></h1>
      <div className="store-hero-intro">
        <p>{local('Desenvolvo websites, sistemas personalizados, automações e soluções com inteligência artificial para ajudar seu negócio a crescer, simplificar processos e oferecer melhores experiências aos seus clientes.', 'I build websites, custom systems, automations, and AI solutions to help your business grow, simplify processes, and improve the customer experience.')[locale]}</p>
        <p>{local('Da presença digital à automação de processos, cada solução é pensada para atender às necessidades reais do seu negócio.', 'From building your online presence to automating workflows, each solution is shaped around what your business needs.')[locale]}</p>
      </div>
      <div className="actions store-hero-actions">
        <a className="button liquid-glass-button" data-glass-primary href={catalog} onPointerMove={reflectOnControl}>{local('Encontrar minha solução', 'Find my solution')[locale]}<ArrowDown size={17} aria-hidden="true" /></a>
        <a className="button liquid-glass-button" href={contactHref(locale, 'quote')} onPointerMove={reflectOnControl}>{text.quote}<ArrowRight size={17} aria-hidden="true" /></a>
      </div>
      <a className="text-link store-hero-projects" href={portfolioHref('projects', locale)}>{local('Conheça meus projetos', 'Explore my projects')[locale]}<ArrowUpRight size={16} aria-hidden="true" /></a>
      <ul className="store-hero-trust" role="list">{storeTrust.map(({ icon: Icon, label }) => <li key={label.pt}><Icon size={16} aria-hidden="true" />{label[locale]}</li>)}</ul>
    </div>
    <figure className="store-hero-visual" data-scroll-reveal="hero" data-scroll-depth data-ambient>
      <span className="store-hero-orbit" aria-hidden="true" />
      <picture>
        <source type="image/webp" srcSet={aiIllustration.srcSet} sizes="(min-width: 48rem) min(50vw, 704px), min(90vw, 520px)" />
        <img src={aiIllustration.original} width={aiIllustration.width} height={aiIllustration.height}
          alt={local('Alex com um notebook e um robô, ao lado dos painéis de ChatGPT, Claude, Codex e código.', 'Alex with a laptop and a robot, beside panels for ChatGPT, Claude, Codex, and code.')[locale]}
          fetchPriority="high" decoding="async" />
      </picture>
    </figure>
    <a className="store-hero-cue text-link" href={catalog} data-ambient>{local('Explore as soluções disponíveis', 'Explore the available solutions')[locale]}<ArrowDown size={16} aria-hidden="true" /></a>
  </section>
}

function ServiceCard({ service, locale, open }: { service: Service; locale: Locale; open: (entry: ServiceOpening) => void }) {
  const title = service.title[locale]
  const category = serviceCategories[service.category][locale]
  const actions = <div className="showcase-actions store-card-actions">
    <a className="button liquid-glass-button" data-glass-primary href={portfolioHref('service', locale, service.slug)}
      aria-haspopup="dialog" onPointerMove={reflectOnControl} onClick={event => {
        if (event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
        event.preventDefault()
        open({ service, opener: event.currentTarget })
      }}>{local('Ver detalhes', 'View details')[locale]}<ArrowRight size={15} aria-hidden="true" /></a>
    <a className="button liquid-glass-button" href={contactHref(locale, 'quote', { kind: 'service', slug: service.slug })} onPointerMove={reflectOnControl}>
      {commercialCopy[locale].quote}<ArrowUpRight size={15} aria-hidden="true" />
    </a>
  </div>
  return <GlassFlipCard title={title} locale={locale} frontLabel={local('Virar card', 'Flip card')[locale]} className="service-card store-card" style={glassStyle(service)}
    front={<div className="store-card-face store-card-front">
      <p className="store-card-category">{category}</p>
      <ServiceArt service={service} />
      <div className="store-card-heading">
        <h3>{title}</h3><ServicePrice service={service} locale={locale} />
      </div>
      {actions}
    </div>}
    back={<div className="store-card-face">
      <div className="store-card-heading">
        <p className="store-card-category">{category}</p>
        <h3>{title}</h3>
      </div>
      <div className="store-card-summary">
        <p>{service.description[locale]}</p>
        <p className="store-card-benefit"><Check size={16} aria-hidden="true" />{service.benefit[locale]}</p>
      </div>
      <ServicePrice service={service} locale={locale} />
      {actions}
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
  const category = serviceCategories[service.category][locale]
  const text = commercialCopy[locale]
  const quote = contactHref(locale, 'quote', { kind: 'service', slug: service.slug })
  const examples = projects.filter(project => project.published && project.relatedServices?.includes(service.slug))
  const related = services.filter(other => other.slug !== service.slug && other.category === service.category)
  useLayoutEffect(() => {
    const element = dialog.current!
    const detail = element.querySelector<HTMLElement>('.store-dialog-scroll')!
    card?.setAttribute('data-project-origin', '')
    element.showModal()
    element.querySelector<HTMLButtonElement>('.store-dialog-close')?.focus({ preventScroll: true })
    const animation = animateWindow(element, card, true, 'service')
    motion.current = animation
    detail.inert = Boolean(animation)
    void animation?.finished.then(() => {
      if (!closing.current) { animation.cleanup(); motion.current = null; detail.inert = false }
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
    element.setAttribute('data-service-closing', '')
    const detail = element.querySelector<HTMLElement>('.store-dialog-scroll')
    if (detail) detail.inert = true
    const animation = motion.current ?? animateWindow(element, card, false, 'service')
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
        <p className="store-dialog-context">{category}</p>
        <button type="button" className="icon-button liquid-glass-button store-dialog-close" onClick={close}
          aria-label={local('Fechar detalhes do serviço', 'Close service details')[locale]}><X size={22} /></button>
      </header>
      <div className="project-window-scroll store-dialog-scroll">
        <section className="store-dialog-hero" data-motion-pointer="hero" aria-labelledby="store-dialog-title">
          <div className="store-dialog-intro">
            <h2 id="store-dialog-title">{title}</h2>
            <p>{service.description[locale]}</p>
            <div className="store-dialog-pricing">
              <ServicePrice service={service} locale={locale} />
              <a className="button liquid-glass-button" data-glass-primary href={quote} onPointerMove={reflectOnControl}
                aria-label={`${text.quote} · ${title}`}>{text.quote}<ArrowRight size={16} aria-hidden="true" /></a>
            </div>
            <p className="store-dialog-terms">{text.serviceNote}</p>
          </div>
          <ServiceArt service={service} />
        </section>
        <div className="store-dialog-facts" data-service-facts>
          <ServiceGuide service={service} locale={locale} />
          {examples.length > 0 && <section className="store-dialog-examples">
            <h3>{local('Conheça exemplos do meu trabalho', 'See examples of my work')[locale]}</h3>
            <ul>{examples.map(example => {
              const image = example.showcase?.image ?? example.image
              return <li key={example.slug} className="store-example">
                {image && <img src={image.src} alt={image.alt[locale]} width={image.width} height={image.height} loading="lazy" decoding="async" />}
                <div>
                  <p className="store-example-status">{example.stage === 'demo' ? projectStages.demo[locale] : projectStatus[example.status][locale]}</p>
                  <h4>{example.title}</h4><p>{(example.showcase?.summary ?? example.description)[locale]}</p>
                </div>
                <a className="button liquid-glass-button" href={portfolioHref('project', locale, example.slug)}
                  aria-label={`${local('Conhecer projeto', 'Explore project')[locale]} · ${example.title}`}>
                  {local('Conhecer projeto', 'Explore project')[locale]}<ArrowUpRight size={15} aria-hidden="true" />
                </a>
              </li>
            })}</ul>
          </section>}
          <section className="store-dialog-contact">
            <h3>{local('Vamos desenvolver uma solução para o seu negócio?', 'Let’s build a solution for your business')[locale]}</h3>
            <div className="actions">
              <a className="button liquid-glass-button" data-glass-primary href={quote} onPointerMove={reflectOnControl}>{text.quote}<ArrowRight size={17} aria-hidden="true" /></a>
              <a className="button liquid-glass-button" href={whatsapp(text.message(title))} target="_blank" rel="noopener noreferrer"
                onPointerMove={reflectOnControl}>{local('Conversar pelo WhatsApp', 'Chat on WhatsApp')[locale]}<ArrowUpRight size={17} aria-hidden="true" /></a>
            </div>
          </section>
          {!!related.length && <details className="store-dialog-related">
            <summary>{local('Serviços relacionados', 'Related services')[locale]}<ChevronDown size={16} aria-hidden="true" /></summary>
            <ul>{related.map(other => <li key={other.slug}><a className="text-link" href={portfolioHref('service', locale, other.slug)}>{other.title[locale]}<ArrowUpRight size={14} aria-hidden="true" /></a></li>)}</ul>
          </details>}
        </div>
      </div>
    </div></div></div>
  </dialog>
}

function StoreCatalog({ locale, t }: StoreProps) {
  const [category, setCategory] = useState('all')
  const [expanded, setExpanded] = useState(false)
  const [collapsing, setCollapsing] = useState(false)
  const [opening, setOpening] = useState<ServiceOpening>()
  const frame = useRef<HTMLDivElement>(null)
  const grid = useRef<HTMLDivElement>(null)
  const activeMotion = useRef<Animation[]>([])
  const all = category === 'all'
  const matches = all ? services : services.filter(service => service.category === category)
  const total = matches.length
  const count = expanded ? total : Math.min(initialCount, total)
  const visible = collapsing ? matches : matches.slice(0, count)

  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const animations = activeMotion
    const viewport = frame.current
    const cancel = () => {
      if (!animations.current.length) return
      animations.current.forEach(animation => animation.cancel())
      animations.current = []
      viewport?.removeAttribute('data-resizing')
      setCollapsing(false)
    }
    reduced.addEventListener('change', cancel)
    window.addEventListener('resize', cancel)
    return () => {
      reduced.removeEventListener('change', cancel)
      window.removeEventListener('resize', cancel)
      animations.current.forEach(animation => animation.cancel())
    }
  }, [])

  function stopMotion() {
    activeMotion.current.forEach(animation => animation.cancel())
    activeMotion.current = []
    frame.current?.removeAttribute('data-resizing')
  }

  function select(next: string) {
    if (next === category) return
    transitionResults(() => {
      stopMotion()
      setCategory(next)
      setExpanded(false)
      setCollapsing(false)
    })
  }

  function toggle(button: HTMLButtonElement) {
    const viewport = frame.current
    const list = grid.current
    if (!viewport || !list) return
    const revealing = !expanded
    const animate = typeof viewport.animate === 'function' && !matchMedia('(prefers-reduced-motion: reduce)').matches
    const start = viewport.getBoundingClientRect().height
    const previous = Array.from(list.children).slice(initialCount).map(card => {
      const { opacity, filter, translate } = getComputedStyle(card)
      return { opacity, filter, translate }
    })
    stopMotion()
    const listTop = list.getBoundingClientRect().top
    const preview = Math.max(...Array.from(list.children).slice(0, initialCount).map(card => card.getBoundingClientRect().bottom - listTop))
    const buttonTop = button.getBoundingClientRect().top
    const navigationBottom = document.querySelector('.store-nav')?.getBoundingClientRect().bottom ?? 0
    const closingTop = buttonTop + preview - start
    const returnTo = window.scrollY + closingTop - Math.max(navigationBottom + 16, window.innerHeight * .38)

    // Measure both layouts before painting so the unfinished grid keeps its current height.
    viewport.setAttribute('data-resizing', '')
    flushSync(() => { setExpanded(revealing); setCollapsing(!revealing && animate) })
    const end = revealing ? list.getBoundingClientRect().height : preview
    if (animate) {
      const resize = viewport.animate([{ height: `${start}px` }, { height: `${end}px` }], {
        duration: 700, easing: 'cubic-bezier(.22,.75,.2,1)', fill: 'both',
      })
      const cards = Array.from(list.children).slice(initialCount) as HTMLElement[]
      const sharp = { opacity: 1, filter: 'none', translate: '0 0' }
      const blurred = { opacity: 0, filter: 'blur(8px)', translate: '0 24px' }
      activeMotion.current = [resize, ...cards.map((card, index) => {
        card.inert = !revealing
        const from = previous[index] ?? blurred
        return card.animate([from, revealing ? sharp : blurred], {
          duration: revealing ? 600 : 350,
          delay: revealing ? index * 100 : (cards.length - index - 1) * Math.min(55, 200 / cards.length),
          easing: 'cubic-bezier(.22,.75,.2,1)', fill: 'both',
        })
      })]
      void Promise.all(activeMotion.current.map(animation => animation.finished)).then(() => {
        if (activeMotion.current[0] !== resize) return
        if (!revealing) flushSync(() => setCollapsing(false))
        stopMotion()
      }, () => {})
    }
    if (!revealing && closingTop < navigationBottom + 16) {
      window.scrollTo({ top: returnTo, behavior: animate ? 'smooth' : 'instant' })
    }
    if (!animate) {
      // Commit the new layout with anchoring disabled before restoring the browser default.
      viewport.getBoundingClientRect()
      viewport.removeAttribute('data-resizing')
    }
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
    <div className="store-grid-frame" ref={frame} data-scroll-reveal="quiet">
      <div className="store-grid" id="store-results" ref={grid}>
        {visible.map(service => <ServiceCard key={service.slug} service={service} locale={locale} open={setOpening} />)}
      </div>
    </div>
    <div className="store-catalog-footer">
      {total > initialCount && <>
        <div className="store-expand-divider" aria-hidden="true"><Sparkles size={18} /></div>
        <h3>{local('Explore mais possibilidades', 'Explore more possibilities')[locale]}</h3>
        <p>{local('Conheça todas as soluções disponíveis para o seu negócio.', 'Discover all the solutions available for your business.')[locale]}</p>
        <button type="button" className="button liquid-glass-button store-expand-button" data-glass-primary aria-expanded={expanded} aria-controls="store-results"
          onPointerMove={reflectOnControl} onClick={event => toggle(event.currentTarget)}>
          {expanded ? local('Mostrar menos serviços', 'Show fewer services')[locale] : local(`Ver todos os ${total} serviços`, `View all ${total} services`)[locale]}
          <ArrowDown size={19} aria-hidden="true" />
        </button>
      </>}
      <p className="store-result-count" role="status">{local(
        `Exibindo ${count} de ${total} ${total === 1 ? 'serviço' : 'serviços'}`,
        `Showing ${count} of ${total} ${total === 1 ? 'service' : 'services'}`,
      )[locale]}</p>
      <p>{commercialCopy[locale].serviceNote}</p>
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
          <a className="text-link" href={contactHref(locale, 'quote', { kind: 'plan', slug: plan.slug })}>{contactFields.plan[locale]}</a>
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
      <a className="text-link" href={portfolioHref('contact', locale)}>{local('Falar comigo', 'Get in touch')[locale]}<ArrowRight size={17} /></a>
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
  return <section className="wrap store-section store-contact" id="contact" tabIndex={-1} aria-labelledby="store-contact-title">
    <div className="store-contact-band">
      <Send size={40} aria-hidden="true" />
      <div className="store-heading">
        <h2 id="store-contact-title">{local('Sua próxima grande ideia começa aqui.', 'Your next big idea starts here.')[locale]}</h2>
        <p>{local('Vamos conversar sobre seu negócio e encontrar uma solução digital adequada às suas necessidades.', 'Let’s talk about your business and find a digital solution that fits.')[locale]}</p>
      </div>
      <div className="actions">
        <a className="button button-primary" href={contactHref(locale, 'quote')}>{text.quote}<ArrowRight size={17} /></a>
        <a className="button" href={links.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp<ArrowUpRight size={17} /></a>
        <a className="text-link" href={portfolioHref('projects', locale)}>{local('Conhecer meus projetos', 'Explore my projects')[locale]}<ArrowUpRight size={15} /></a>
      </div>
    </div>
    <details className="form-disclosure store-form" id="store-quote-form">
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
