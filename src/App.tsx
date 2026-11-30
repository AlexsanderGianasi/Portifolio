import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import {
  ArrowDown, ArrowRight, ArrowUpRight, Check, ChevronDown, CodeXml,
  Download, Github, Globe2, Instagram, Layers3, Linkedin, Mail, Menu, MessageCircle, Rocket, Webhook, X,
} from 'lucide-react'
import { copy, heroPortrait, links, portrait, technologies } from './content'
import type { Copy, Locale } from './content'
import { ContactForm } from './interactive'
import { brl, commercialCopy, plans, services, whatsapp } from './commercial'
import { projectCategories, projects, projectStatus } from './portfolio-projects'
import type { Project, ProjectCategory } from './portfolio-projects'

const name = 'Alexsander Gianasi'
const socials = [
  { name: 'GitHub', href: links.github, icon: Github },
  { name: 'LinkedIn', href: links.linkedin, icon: Linkedin },
  { name: 'Instagram', href: links.instagram, icon: Instagram },
]
const navSections = ['home', 'services', 'portfolio', 'plans', 'about', 'faq', 'contact'] as const
const heroIcons = [CodeXml, Layers3, Rocket]
const processIcons = [MessageCircle, Layers3, CodeXml, Rocket]

function ExternalLink({ href, className, children, label }: { href: string; className?: string; children: ReactNode; label?: string }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className={className} aria-label={label}>{children}</a>
}

function SocialLinks({ t }: { t: Copy }) {
  return (
    <ul className="socials" role="list">
      {socials.map(({ name, href, icon: Icon }) => (
        <li key={name}>
          <ExternalLink href={href} label={`${name} (${t.newTab})`} className="icon-button"><Icon size={19} /></ExternalLink>
        </li>
      ))}
    </ul>
  )
}

function Wordmark({ t }: { t: Copy }) {
  return <><span className="brand-mark"><Webhook size={27} /></span><span>{name}<small>{t.role}</small></span></>
}

function Header({ locale, t }: { locale: Locale; t: Copy }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('home')
  const toggle = useRef<HTMLButtonElement>(null)
  const nav = useRef<HTMLElement>(null)

  useEffect(() => {
    if (open) nav.current?.querySelector('a')?.focus()
  }, [open])

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      const current = entries.find((entry) => entry.isIntersecting)
      if (current) setActive(current.target.id)
    }, { rootMargin: '-20% 0px -70% 0px' })

    for (const id of navSections) {
      const section = document.getElementById(id)
      if (section) observer.observe(section)
    }
    return () => observer.disconnect()
  }, [])

  function follow(id: string) {
    setActive(id)
    if (!open) return
    setOpen(false)
    document.getElementById(id)?.focus({ preventScroll: true })
  }

  return (
    <header className="site-header" onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
    }} onKeyDown={(event) => {
      if (event.key === 'Escape' && open) {
        setOpen(false)
        toggle.current?.focus()
      }
    }}>
      <div className="wrap header-inner">
        <a href="#home" className="wordmark" onClick={() => follow('home')}><Wordmark t={t} /></a>
        <nav ref={nav} id="main-nav" className="main-nav" aria-label={t.navigation} data-open={open}>
          {navSections.map((id) => (
            <a href={`#${id}`} key={id} aria-current={active === id ? 'location' : undefined} onClick={() => follow(id)}>{t.nav[id]}</a>
          ))}
        </nav>
        <div className="header-actions">
          <a className="language icon-button" href={locale === 'pt' ? './en.html' : './'} hrefLang={locale === 'pt' ? 'en' : 'pt-BR'} aria-label={t.language}>
            <Globe2 size={16} /> <span>{locale === 'pt' ? 'EN' : 'PT'}</span>
          </a>
          <ExternalLink className="button button-small header-contact" href={links.whatsapp} label={`${t.talk} (${t.newTab})`}><MessageCircle size={17} />{t.talk}</ExternalLink>
          <button type="button" ref={toggle} className="icon-button menu-toggle" aria-expanded={open} aria-controls="main-nav" aria-label={open ? t.closeMenu : t.openMenu} onClick={() => setOpen(!open)}>
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
    </header>
  )
}

function Hero({ t }: { t: Copy }) {
  return (
    <section className="hero" id="home" aria-labelledby="hero-title" tabIndex={-1}>
      <div className="wrap hero-layout">
        <div className="hero-copy">
          <p className="availability"><span aria-hidden="true" />{t.available}</p>
          <p className="hero-name">{name}</p>
          <h1 id="hero-title">{t.headline} <span>{t.highlight}</span></h1>
          <p className="hero-intro">{t.intro}</p>
          <div className="actions hero-actions">
            <ExternalLink href={links.whatsapp} className="button button-primary" label={`${t.talk} (${t.newTab})`}><MessageCircle size={17} />{t.talk}<ArrowRight size={17} /></ExternalLink>
            <a href="#portfolio" className="button">{t.explore}<ArrowDown size={17} /></a>
          </div>
          <div className="hero-links">
            <SocialLinks t={t} />
            <a href={links.resume} className="resume-link" download><Download size={17} />{t.download}</a>
          </div>
        </div>
        <div className="portrait">
          <img {...heroPortrait} alt={t.portrait} fetchPriority="high" />
        </div>
        <ul className="hero-facts" role="list">
          {t.heroFacts.map(({ title, detail }, index) => {
            const Icon = heroIcons[index]
            return <li key={title}><span className="feature-icon"><Icon size={23} /></span><div><strong>{title}</strong><p>{detail}</p></div></li>
          })}
        </ul>
      </div>
    </section>
  )
}

function SectionHeading({ id, title, description }: { id: string; title: string; description?: string }) {
  return <div className="section-heading"><h2 id={id}>{title}</h2>{description && <p>{description}</p>}</div>
}

function ProjectCard({ project, locale, t }: { project: Project; locale: Locale; t: Copy }) {
  const { image } = project
  const text = commercialCopy[locale]
  const href = project.bilingual && locale === 'en' ? `${project.demoUrl}?lang=en` : project.demoUrl
  return (
    <article className="project-card" aria-labelledby={project.id}>
      <div className="project-preview">
        <img src={image.src} width={image.width} height={image.height} alt={image.alt[locale]} loading="lazy" decoding="async" />
        <span className={`project-status status-${project.status}`}>{projectStatus[project.status][locale]}</span>
      </div>
      <div className="project-body">
        <p className="project-meta">{project.categories.map((category) => projectCategories[category][locale]).join(' · ')}</p>
        <h3 id={project.id}>{project.title}</h3>
        <p>{project.description[locale]}</p>
        {project.features && <ul className="project-features" role="list">
          {project.features[locale].map((feature) => <li key={feature}><Check size={17} />{feature}</li>)}
        </ul>}
        <ul className="tags" role="list">{project.technologies.map((technology) => <li key={technology}>{technology}</li>)}</ul>
        <div className="actions project-actions">
          <ExternalLink className="button button-primary" href={href} label={`${text.visit} ${project.title} (${t.newTab})`}>{text.visit}<ArrowUpRight size={17} /></ExternalLink>
          {project.repositoryUrl && <ExternalLink className="icon-button" href={project.repositoryUrl} label={`${t.code} · ${project.title} (${t.newTab})`}><Github size={18} /></ExternalLink>}
        </div>
        <QuoteLink href={whatsapp(text.similarMessage(project.title))} label={text.similar} t={t} className="similar-link" subject={project.title} />
      </div>
    </article>
  )
}

function QuoteLink({ href, label, t, className = 'button', subject }: { href: string; label: string; t: Copy; className?: string; subject: string }) {
  return <ExternalLink className={className} href={href} label={`${label} · ${subject} (${t.newTab})`}>{label}<ArrowUpRight size={16} /></ExternalLink>
}

function ProjectGallery({ locale, t }: { locale: Locale; t: Copy }) {
  const [category, setCategory] = useState<ProjectCategory>('all')
  const text = commercialCopy[locale]
  const visibleProjects = category === 'all' ? projects : projects.filter((project) => project.categories.includes(category))
  return (
    <section className="section" id="portfolio" aria-labelledby="portfolio-title" tabIndex={-1}>
      <div className="wrap">
        <SectionHeading id="portfolio-title" title={t.projectsTitle} description={text.projectIntro} />
        <div className="project-filters" role="group" aria-label={text.filter}>
          {(Object.keys(projectCategories) as ProjectCategory[]).map((key) => (
            <button className="chip" key={key} type="button" aria-pressed={category === key} onClick={() => setCategory(key)}>{projectCategories[key][locale]}</button>
          ))}
        </div>
        <p className="visually-hidden" role="status">{visibleProjects.length} {t.nav.portfolio.toLowerCase()}</p>
        <div className="projects">{visibleProjects.map((project) => <ProjectCard key={project.id} project={project} locale={locale} t={t} />)}</div>
        {!visibleProjects.length && <p>{text.empty}</p>}
      </div>
    </section>
  )
}

function Services({ locale, t }: { locale: Locale; t: Copy }) {
  const text = commercialCopy[locale]
  return (
    <section className="wrap section" id="services" aria-labelledby="services-title" tabIndex={-1}>
      <SectionHeading id="services-title" title={t.servicesTitle} description={t.servicesIntro} />
      <div className="services-grid">
        {services.map(({ icon: Icon, title, description, benefit, price, monthly, quoteOnly }) => (
          <article className="service-card" key={title.pt}>
            <header><span className="feature-icon"><Icon size={23} /></span><h3>{title[locale]}</h3></header>
            <p>{description[locale]}</p>
            <p className="service-benefit"><Check size={16} />{benefit[locale]}</p>
            <div className="service-action">
              <p className="service-price">{price ? <>{text.from} <strong>{brl(price)}{monthly && text.perMonth}</strong></> : quoteOnly ? text.quoteOnly : text.consultation}</p>
              <QuoteLink href={whatsapp(text.message(title[locale]))} label={text.quote} t={t} className="similar-link" subject={title[locale]} />
            </div>
          </article>
        ))}
      </div>
      <p className="commercial-note">{text.serviceNote}</p>
    </section>
  )
}

function Plans({ locale, t }: { locale: Locale; t: Copy }) {
  const text = commercialCopy[locale]
  return (
    <section className="wrap section" id="plans" aria-labelledby="plans-title" tabIndex={-1}>
      <SectionHeading id="plans-title" title={text.planTitle} description={text.planIntro} />
      <div className="plans-grid">
        {plans.map(({ name, description, audience, setup, monthly, recommended, features }) => (
          <article className="plan-card" key={name.pt} data-recommended={recommended || undefined}>
            {recommended && <span className="project-status status-demo">{text.recommended}</span>}
            <h3>{name[locale]}</h3><p>{description[locale]}</p><p>{audience[locale]}</p>
            <dl className="plan-prices">
              <div><dt>{text.setup}</dt><dd>{brl(setup)}</dd></div>
              <div><dt>{text.monthly}</dt><dd>{brl(monthly)}<small>{text.perMonth}</small></dd></div>
            </dl>
            <ul className="project-features" role="list">{features.map((feature) => <li key={feature.pt}><Check size={17} />{feature[locale]}</li>)}</ul>
            <QuoteLink href={whatsapp(text.message(name[locale]))} label={text.quote} t={t} className={recommended ? 'button button-primary' : 'button'} subject={name[locale]} />
          </article>
        ))}
      </div>
      <p className="commercial-note">{text.planNote}</p>
    </section>
  )
}

export function App({ locale }: { locale: Locale }) {
  const t = copy[locale]
  return (
    <>
      <a className="skip-link" href="#main">{t.skip}</a>
      <Header locale={locale} t={t} />
      <main id="main" tabIndex={-1}>
        <Hero t={t} />
        <section className="technology-section" aria-labelledby="tech-title" id="technologies">
          <div className="wrap">
            <div><h2 id="tech-title">{t.tech}</h2><p>{t.techIntro}</p></div>
            <ul className="technology-list" role="list">
              {technologies.map(({ icon: Icon, name }) => <li key={name}><Icon size={19} />{name}</li>)}
            </ul>
          </div>
        </section>

        <Services locale={locale} t={t} />
        <ProjectGallery locale={locale} t={t} />
        <Plans locale={locale} t={t} />

        <section className="section" id="process" aria-labelledby="process-title">
          <div className="wrap">
            <SectionHeading id="process-title" title={t.processTitle} description={t.processIntro} />
            <ol className="process-list" role="list">
              {t.process.map(({ title, body }, index) => {
                const Icon = processIcons[index]
                return <li key={title}><span className="feature-icon"><Icon size={22} /></span><div><h3>{index + 1}. {title}</h3><p>{body}</p></div></li>
              })}
            </ol>
          </div>
        </section>

        <div className="wrap section personal-grid">
          <section className="about" id="about" aria-labelledby="about-title" tabIndex={-1}>
            <div className="about-portrait"><img {...portrait} alt={t.portrait} loading="lazy" decoding="async" /></div>
            <div className="about-body">
              <SectionHeading id="about-title" title={t.aboutTitle} />
              <p className="about-lead">{t.aboutHeading}</p>
              {t.about.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              <a className="button" href={links.resume} download><Download size={17} />{t.download}</a>
            </div>
          </section>

          <section className="faq" id="faq" aria-labelledby="faq-title" tabIndex={-1}>
            <SectionHeading id="faq-title" title={t.faqTitle} />
            <div className="faq-list">
              {t.faq.map(({ question, answer }) => (
                <details key={question}><summary>{question}<ChevronDown size={19} /></summary><p>{answer}</p></details>
              ))}
            </div>
          </section>
        </div>

        <section className="wrap section" id="contact" aria-labelledby="contact-title" tabIndex={-1}>
          <div className="contact-layout">
            <div className="contact-info">
              <SectionHeading id="contact-title" title={t.contactTitle} description={t.contactIntro} />
            </div>
            <a href={`mailto:${links.email}`} className="email-link"><span className="feature-icon"><Mail size={20} /></span>{links.email}</a>
            <ExternalLink href={links.whatsapp} className="button button-primary" label={`${t.whatsapp} (${t.newTab})`}><MessageCircle size={18} />{t.whatsapp}<ArrowRight size={17} /></ExternalLink>
          </div>
          <details className="form-disclosure">
            <summary>{t.formDisclosure}<ChevronDown size={17} /></summary>
            <ContactForm t={t} />
          </details>
        </section>
      </main>
      <footer className="site-footer">
        <div className="wrap footer-inner">
          <a className="wordmark" href="#home"><Wordmark t={t} /></a>
          <nav aria-label={t.footerNavigation}>
            {navSections.filter((id) => id !== 'faq').map((id) => <a href={`#${id}`} key={id}>{t.nav[id]}</a>)}
          </nav>
          <SocialLinks t={t} />
        </div>
      </footer>
    </>
  )
}
