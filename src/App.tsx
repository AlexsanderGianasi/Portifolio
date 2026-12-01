import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import {
  ArrowDown, ArrowUpRight, Check, ChevronDown, CodeXml, Download,
  Figma, Github, Globe2, Instagram, Linkedin, Mail, Menu, MessageCircle, Workflow, X,
} from 'lucide-react'
import { copy, heroPortrait, links, technologies } from './content'
import type { Copy, Locale } from './content'
import { ContactForm } from './interactive'
import { brl, commercialCopy, plans, services, whatsapp } from './commercial'
import { projects, projectStatus } from './portfolio-projects'
import type { Project } from './portfolio-projects'
import { portfolioHref } from './site-metadata'
import type { PortfolioPage } from './site-metadata'

const name = 'Alexsander Gianasi'
const socials = [
  { name: 'GitHub', href: links.github, icon: Github },
  { name: 'LinkedIn', href: links.linkedin, icon: Linkedin },
  { name: 'Instagram', href: links.instagram, icon: Instagram },
]
const homeNav = ['portfolio', 'skills', 'about'] as const
const skillIcons = [CodeXml, Figma, Workflow]

function ExternalLink({ href, className, children, label }: { href: string; className?: string; children: ReactNode; label?: string }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className={className} aria-label={label}>{children}</a>
}

function SocialLinks({ t }: { t: Copy }) {
  return (
    <ul className="socials" role="list">
      {socials.map(({ name, href, icon: Icon }) => (
        <li key={name}><ExternalLink href={href} label={`${name} (${t.newTab})`} className="icon-button"><Icon size={18} /></ExternalLink></li>
      ))}
    </ul>
  )
}

function Wordmark() {
  return <><span className="brand-mark" aria-hidden="true">AG</span><span>{name}</span></>
}

function Header({ locale, page, t }: { locale: Locale; page: PortfolioPage; t: Copy }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  const toggle = useRef<HTMLButtonElement>(null)
  const nav = useRef<HTMLElement>(null)
  const home = portfolioHref('home', locale)

  useEffect(() => {
    if (open) nav.current?.querySelector('a')?.focus()
  }, [open])

  useEffect(() => {
    if (page !== 'home' || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver((entries) => {
      const current = entries.find((entry) => entry.isIntersecting)
      if (current) setActive(current.target.id)
    }, { rootMargin: '-18% 0px -58% 0px' })

    for (const id of ['home', ...homeNav, 'contact']) {
      const section = document.getElementById(id)
      if (section) observer.observe(section)
    }
    return () => observer.disconnect()
  }, [page])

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
        <a href={page === 'home' ? '#home' : home} className="wordmark" onClick={() => follow('home')}><Wordmark /></a>
        <nav ref={nav} id="main-nav" className="main-nav" aria-label={t.navigation} data-open={open}>
          {homeNav.map((id) => (
            <a href={page === 'home' ? `#${id}` : `${home}#${id}`} key={id} aria-current={page === 'home' && active === id ? 'location' : undefined} onClick={() => follow(id)}>{t.nav[id]}</a>
          ))}
          <a href={portfolioHref('services', locale)} aria-current={page === 'services' ? 'page' : undefined}>{t.nav.services}</a>
          <a className="mobile-contact" href="#contact" onClick={() => follow('contact')}>{t.nav.contact}</a>
        </nav>
        <div className="header-actions">
          <a className="language icon-button" href={portfolioHref(page, locale === 'pt' ? 'en' : 'pt')} hrefLang={locale === 'pt' ? 'en' : 'pt-BR'} aria-label={t.language}>
            <Globe2 size={16} /><span>{locale === 'pt' ? 'EN' : 'PT'}</span>
          </a>
          <a className="button header-contact" href="#contact">{t.nav.contact}<ArrowUpRight size={16} /></a>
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
    <section className="hero wrap" id="home" aria-labelledby="hero-title" tabIndex={-1}>
      <div className="hero-copy">
        <p className="identity"><strong>{name}</strong><span>{t.role}</span></p>
        <h1 id="hero-title">{t.headline} <span>{t.highlight}</span></h1>
        <p className="hero-intro">{t.intro}</p>
        <div className="actions hero-actions">
          <a href="#portfolio" className="button button-primary">{t.explore}<ArrowDown size={18} /></a>
          <a href={links.resume} className="button" download><Download size={17} />{t.download}</a>
        </div>
        <div className="hero-links">
          <p className="availability"><span aria-hidden="true" />{t.available}</p>
          <SocialLinks t={t} />
        </div>
      </div>
      <figure className="portrait">
        <img {...heroPortrait} alt={t.portrait} fetchPriority="high" />
      </figure>
    </section>
  )
}

function SectionHeading({ id, title, description }: { id: string; title: string; description?: string }) {
  return <div className="section-heading"><h2 id={id}>{title}</h2>{description && <p>{description}</p>}</div>
}

function ProjectCard({ project, locale, t }: { project: Project; locale: Locale; t: Copy }) {
  const { image } = project
  const text = commercialCopy[locale]
  return (
    <article className="project-card" aria-labelledby={project.id}>
      <div className="project-preview">
        <img src={image.src} width={image.width} height={image.height} alt={image.alt[locale]} loading="lazy" decoding="async" />
        <span className={`project-status status-${project.status}`}>{projectStatus[project.status][locale]}</span>
      </div>
      <div className="project-body">
        <p className="project-meta">{project.category[locale]}</p>
        <h3 id={project.id}>{project.title}</h3>
        <p>{project.description[locale]}</p>
        {project.features && <ul className="project-features" role="list">
          {project.features[locale].map((feature) => <li key={feature}><Check size={17} />{feature}</li>)}
        </ul>}
        <ul className="tags" role="list">{project.technologies.map((technology) => <li key={technology}>{technology}</li>)}</ul>
        <div className="actions project-actions">
          <ExternalLink className="button button-primary" href={project.demoUrl} label={`${text.visit} ${project.title} (${t.newTab})`}>{text.visit}<ArrowUpRight size={17} /></ExternalLink>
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
  const text = commercialCopy[locale]
  return (
    <section className="section" id="portfolio" aria-labelledby="portfolio-title" tabIndex={-1}>
      <div className="wrap">
        <SectionHeading id="portfolio-title" title={t.projectsTitle} description={text.projectIntro} />
        <div className="projects">{projects.map((project) => <ProjectCard key={project.id} project={project} locale={locale} t={t} />)}</div>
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

function Skills({ locale, t }: { locale: Locale; t: Copy }) {
  return (
    <section className="section skills-section" id="skills" aria-labelledby="skills-title" tabIndex={-1}>
      <div className="wrap">
        <div className="skills-layout">
          <div className="skills-intro">
            <SectionHeading id="skills-title" title={t.skillsTitle} description={t.skillsIntro} />
            <a href={portfolioHref('services', locale)} className="text-link">{t.servicesLink}<ArrowUpRight size={18} /></a>
          </div>
          <div className="capabilities">
            {t.skills.map(({ title, detail }, index) => {
              const Icon = skillIcons[index]
              return <article className="capability" key={title}><span className="feature-icon"><Icon size={23} /></span><div><h3>{title}</h3><p>{detail}</p></div></article>
            })}
          </div>
        </div>
        <div className="technology-section">
          <h3>{t.tech}</h3>
          <ul className="technology-list" role="list">
            {technologies.map(({ icon: Icon, name }) => <li key={name}><Icon size={17} />{name}</li>)}
          </ul>
        </div>
      </div>
    </section>
  )
}

function About({ t }: { t: Copy }) {
  return (
    <section className="wrap section about" id="about" aria-labelledby="about-title" tabIndex={-1}>
      <SectionHeading id="about-title" title={t.aboutTitle} />
      <div className="about-body">
        <p className="about-lead">{t.aboutHeading}</p>
        {t.about.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      </div>
    </section>
  )
}

function ServicesPage({ locale, t }: { locale: Locale; t: Copy }) {
  return (
    <>
      <section className="services-hero" aria-labelledby="services-page-title">
        <div className="wrap service-intro">
          <h1 id="services-page-title">{t.servicesPageTitle}</h1>
          <p>{t.servicesPageIntro}</p>
          <nav className="service-nav" aria-label={t.nav.services}>
            {(['services', 'plans', 'faq'] as const).map((id) => <a className="button" key={id} href={`#${id}`}>{t.nav[id]}<ArrowDown size={16} /></a>)}
          </nav>
        </div>
      </section>
      <Services locale={locale} t={t} />
      <Plans locale={locale} t={t} />
      <section className="wrap section process-section" id="process" aria-labelledby="process-title">
        <SectionHeading id="process-title" title={t.processTitle} description={t.processIntro} />
        <ol className="process-list">
          {t.process.map(({ title, body }, index) => <li key={title}><span className="process-step" aria-hidden="true">{index + 1}</span><h3>{title}</h3><p>{body}</p></li>)}
        </ol>
      </section>
      <section className="wrap section faq" id="faq" aria-labelledby="faq-title" tabIndex={-1}>
        <SectionHeading id="faq-title" title={t.faqTitle} />
        <div className="faq-list">
          {t.faq.map(({ question, answer }) => <details key={question} name="faq"><summary>{question}<ChevronDown size={19} /></summary><p>{answer}</p></details>)}
        </div>
      </section>
    </>
  )
}

function Contact({ t }: { t: Copy }) {
  return (
    <section className="wrap section contact" id="contact" aria-labelledby="contact-title" tabIndex={-1}>
      <div className="contact-layout">
        <div className="contact-info"><SectionHeading id="contact-title" title={t.contactTitle} description={t.contactIntro} /></div>
        <div className="contact-actions">
          <ExternalLink href={links.whatsapp} className="button button-primary" label={`${t.whatsapp} (${t.newTab})`}><MessageCircle size={18} />{t.whatsapp}<ArrowUpRight size={17} /></ExternalLink>
          <a href={`mailto:${links.email}`} className="email-link"><Mail size={18} />{links.email}</a>
        </div>
      </div>
      <details className="form-disclosure">
        <summary>{t.formDisclosure}<ChevronDown size={17} /></summary>
        <ContactForm t={t} />
      </details>
    </section>
  )
}

export function App({ locale, page }: { locale: Locale; page: PortfolioPage }) {
  const t = copy[locale]
  const home = portfolioHref('home', locale)
  const servicesPage = portfolioHref('services', locale)
  return (
    <div className={`site site-${page}`}>
      <a className="skip-link" href="#main">{t.skip}</a>
      <Header locale={locale} page={page} t={t} />
      <main id="main" tabIndex={-1}>
        {page === 'home' ? <>
          <Hero t={t} />
          <ProjectGallery locale={locale} t={t} />
          <Skills locale={locale} t={t} />
          <About t={t} />
        </> : <ServicesPage locale={locale} t={t} />}
        <Contact t={t} />
      </main>
      <footer className="site-footer">
        <div className="wrap footer-inner">
          <a className="wordmark" href={page === 'home' ? '#home' : home}><Wordmark /></a>
          <nav aria-label={t.footerNavigation}>
            <a href={page === 'home' ? '#portfolio' : `${home}#portfolio`}>{t.nav.portfolio}</a>
            <a href={servicesPage}>{t.nav.services}</a>
            <a href={page === 'services' ? '#faq' : `${servicesPage}#faq`}>{t.nav.faq}</a>
            <a href="#contact">{t.nav.contact}</a>
          </nav>
          <SocialLinks t={t} />
        </div>
      </footer>
    </div>
  )
}
