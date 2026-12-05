import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { ReactNode } from 'react'
import {
  ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, BriefcaseBusiness, Check, ChevronDown, CodeXml, Download,
  Github, Globe2, Instagram, Linkedin, Mail, Menu, MessageCircle, Moon, Mouse, Send, Sparkles, Sun, X,
} from 'lucide-react'
import { copy, heroPortrait, links, portrait } from './content'
import type { Copy, Locale } from './content'
import { ContactForm } from './interactive'
import { brl, commercialCopy, local, planGroups, serviceCategories, services, whatsapp } from './commercial'
import { featuredProjects, projects, projectGroups, projectKinds, projectStages, projectStatus } from './portfolio-projects'
import type { Project, ProjectGroup } from './portfolio-projects'
import { getSiteMetadata, portfolioHref } from './site-metadata'
import type { PortfolioPage } from './site-metadata'
import { profile } from './profile'
import { serverThemeIsDark, setTheme, subscribeTheme, themeIsDark } from './theme'
import { homeContent as homeText, serviceHighlights } from './home-content'
import { AboutHighlights, Indicators, Skills, TechnologyLoop } from './home-sections'
import { useMotionMarker, usePortfolioMotion } from './motion'
import { transitionResults } from './motion-interactions'
import { CampaignBanner } from './campaigns'
import { contactFields, contactHref } from './contact-intent'
import { LoadingScreen } from './loading-screen'
import { Journey } from './journey'
import { journeyHero } from './journey-content'
import { learnAboutProject, missingDemo, openProject, ProjectIllustration, ProjectPerspective } from './project-presentation'

const name = profile.brandName
const socials = [
  { name: 'GitHub', href: links.github, icon: Github },
  { name: 'LinkedIn', href: links.linkedin, icon: Linkedin },
  { name: 'Instagram', href: links.instagram, icon: Instagram },
  { name: 'WhatsApp', href: links.whatsapp, icon: MessageCircle },
]
const homeNav = ['home', 'about', 'portfolio', 'skills'] as const

function ExternalLink({ href, className, children, label, magnetic }: { href: string; className?: string; children: ReactNode; label?: string; magnetic?: boolean }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className={className} aria-label={label} data-motion-pointer={magnetic ? 'magnetic' : undefined}>
    {magnetic ? <span className="magnetic-content">{children}</span> : children}
  </a>
}

function MagneticLink({ href, className, children }: { href: string; className: string; children: ReactNode }) {
  return <a href={href} className={className} data-motion-pointer="magnetic"><span className="magnetic-content">{children}</span></a>
}

function SocialLinks({ t }: { t: Copy }) {
  return (
    <ul className="socials" role="list">
      {socials.map(({ name, href, icon: Icon }) => (
        <li key={name}><ExternalLink href={href} label={`${name} (${t.newTab})`} className="icon-button"><Icon size={18} /><span className="social-tooltip" aria-hidden="true">{name}</span></ExternalLink></li>
      ))}
    </ul>
  )
}

function Wordmark() {
  return <><img className="brand-mark" src="./brand/alex-a.svg" alt="" width={36} height={36} /><span>{name}</span></>
}

function Header({ locale, page, slug, t }: { locale: Locale; page: PortfolioPage; slug?: string; t: Copy }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('home')
  const toggle = useRef<HTMLButtonElement>(null)
  const nav = useRef<HTMLElement>(null)
  const header = useRef<HTMLElement>(null)
  const aboutMenu = useRef<HTMLDetailsElement>(null)
  const aboutOpenedByHover = useRef(false)
  const home = portfolioHref('home', locale)
  const aboutHref = page === 'home' ? '#about' : `${home}#about`
  const isDark = useSyncExternalStore(subscribeTheme, themeIsDark, serverThemeIsDark)
  usePortfolioMotion(header, page === 'home' ? setActive : undefined, page === 'journey')
  useMotionMarker(nav, `${active}:${open}`, ':scope > a[aria-current], .about-nav-toggle > summary[aria-current]')

  useEffect(() => {
    if (open) nav.current?.querySelector('a')?.focus()
  }, [open])

  useEffect(() => {
    const closeOutside = (event: PointerEvent) => {
      const menu = aboutMenu.current
      if (menu?.open && event.target instanceof Node && !menu.contains(event.target)) closeAboutMenu(menu)
    }
    const dismissHover = (event: KeyboardEvent) => {
      const menu = aboutMenu.current
      if (event.key === 'Escape' && aboutOpenedByHover.current && menu?.open) closeAboutMenu(menu)
    }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('keydown', dismissHover)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('keydown', dismissHover)
    }
  }, [])

  function closeAboutMenu(menu: HTMLDetailsElement) {
    aboutOpenedByHover.current = false
    menu.open = false
  }

  function follow(id: string) {
    if (!open) return
    setOpen(false)
    document.getElementById(id)?.focus({ preventScroll: true })
  }

  return (
    <header ref={header} className="site-header" onBlur={(event) => {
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
          {homeNav.map((id) => id === 'about' ? (
            <details key={id} ref={aboutMenu} className="about-nav-toggle" data-active={page === 'journey' || undefined}
              onPointerEnter={(event) => {
                if (event.pointerType !== 'mouse' || event.currentTarget.open) return
                aboutOpenedByHover.current = true
                event.currentTarget.open = true
              }} onPointerLeave={(event) => {
                if (aboutOpenedByHover.current && !event.currentTarget.contains(document.activeElement)) closeAboutMenu(event.currentTarget)
              }} onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) closeAboutMenu(event.currentTarget)
              }} onKeyDown={(event) => {
                if (event.key !== 'Escape' || !event.currentTarget.open) return
                event.stopPropagation()
                event.currentTarget.querySelector('summary')?.focus()
                closeAboutMenu(event.currentTarget)
              }}>
              <summary aria-current={page === 'home' && active === id ? 'location' : undefined} onClick={(event) => {
                if (!aboutOpenedByHover.current) return
                event.preventDefault()
                aboutOpenedByHover.current = false
              }}>{t.nav[id]}<ChevronDown size={15} aria-hidden="true" /></summary>
              <div className="about-menu">
                <a href={aboutHref} onClick={() => { if (aboutMenu.current) closeAboutMenu(aboutMenu.current); follow('about') }}>{t.aboutTitle}</a>
                <a href={portfolioHref('journey', locale)} aria-current={page === 'journey' ? 'page' : undefined}>{journeyHero.label[locale]}</a>
              </div>
            </details>
          ) : (
            <a href={page === 'home' ? `#${id}` : id === 'portfolio' ? portfolioHref('projects', locale) : `${home}#${id}`} key={id} aria-current={page === 'home' ? active === id ? 'location' : undefined : id === 'portfolio' && (page === 'projects' || page === 'project' || page === 'project-technical') ? 'page' : undefined} onClick={() => follow(id)}>{t.nav[id]}</a>
          ))}
          <a href={portfolioHref('services', locale)} aria-current={page === 'services' || page === 'service' ? 'page' : page === 'home' && active === 'featured-services' ? 'location' : undefined}>{t.nav.services}</a>
          <a href={page === 'home' ? '#contact' : portfolioHref('contact', locale)} aria-current={page === 'contact' ? 'page' : active === 'contact' ? 'location' : undefined} onClick={() => follow('contact')}>{t.nav.contact}</a>
        </nav>
        <div className="header-actions">
          <div className="theme-toggle" role="group" aria-label={t.theme}>
            <button className="light-theme icon-button" type="button" aria-pressed={!isDark} aria-label={locale === 'pt' ? 'Tema claro' : 'Light theme'} onClick={() => setTheme('light')}><Sun size={16} /></button>
            <button className="dark-theme icon-button" type="button" aria-pressed={isDark} aria-label={locale === 'pt' ? 'Tema escuro' : 'Dark theme'} onClick={() => setTheme('dark')}><Moon size={15} /></button>
          </div>
          <a className="language icon-button" href={portfolioHref(page, locale === 'pt' ? 'en' : 'pt', slug)} hrefLang={locale === 'pt' ? 'en' : 'pt-BR'} aria-label={t.language}>
            <Globe2 size={16} /><span>{locale === 'pt' ? 'EN' : 'PT'}</span>
          </a>
          <a className="button button-primary header-contact" href={links.resume} download><Download size={16} />{t.download}</a>
          <button type="button" ref={toggle} className="icon-button menu-toggle" aria-expanded={open} aria-controls="main-nav" aria-label={open ? t.closeMenu : t.openMenu} onClick={() => setOpen(!open)}>
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
      <span className="scroll-progress" aria-hidden="true" />
    </header>
  )
}

function Hero({ locale, t }: { locale: Locale; t: Copy }) {
  return (
    <section className="hero wrap" id="home" aria-labelledby="hero-title" tabIndex={-1} data-motion-pointer="hero" data-ambient>
      <div className="hero-copy" data-scroll-reveal="hero">
        <p className="hero-greeting">{t.greeting}</p>
        <h1 id="hero-title"><span className="hero-first-name">Alex</span> <span className="hero-last-name">Gianasi</span></h1>
        <p className="hero-role">{homeText.role[locale]}</p>
        <p className="hero-intro">{homeText.intro[locale]}</p>
        <div className="actions hero-actions">
          <a href="#portfolio" className="button button-primary">{homeText.explore[locale]}<ArrowRight size={18} /></a>
          <a href={portfolioHref('services', locale)} className="button">{homeText.exploreServices[locale]}<ArrowUpRight size={17} /></a>
        </div>
        <div className="hero-links">
          <SocialLinks t={t} />
          <a href={links.resume} className="text-link mobile-cv" download><Download size={16} />{t.download}</a>
        </div>
      </div>
      <figure className="hero-visual" data-scroll-reveal="hero">
        <span className="hero-ambient-light" aria-hidden="true" />
        <svg className="hero-orbit" viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true">
          <ellipse cx="100" cy="50" rx="98" ry="48" pathLength="100" vectorEffect="non-scaling-stroke" />
        </svg>
        <span className="hero-code" aria-hidden="true"><CodeXml size={30} /></span>
        <img src={heroPortrait.src} srcSet={heroPortrait.srcSet} sizes={heroPortrait.sizes} width={heroPortrait.width} height={heroPortrait.height} alt={t.heroPortrait} fetchPriority="high" />
        <figcaption className="availability"><BriefcaseBusiness size={16} aria-hidden="true" />{homeText.available[locale]}<span aria-hidden="true" /></figcaption>
      </figure>
    </section>
  )
}

export function SectionHeading({ id, title, description, accent }: { id: string; title: string; description?: string; accent?: boolean }) {
  return <div className="section-heading" data-scroll-reveal="quiet"><h2 id={id}>{title}{accent && <Sparkles className="heading-sparkle" size={24} aria-hidden="true" />}</h2>{description && <p>{description}</p>}</div>
}

function ProjectCard({ project, locale, t }: { project: Project; locale: Locale; t: Copy }) {
  const details = portfolioHref('project', locale, project.slug)
  const demo = project.publicUrl ?? project.demoUrl
  return (
    <article className="project-card" aria-labelledby={project.id} data-scroll-reveal="" data-reveal-stagger data-motion-pointer="tilt">
      <div className="project-preview">
        <a href={details} aria-label={`${local('Detalhes de', 'Details about')[locale]} ${project.title}`}>
          <ProjectIllustration image={project.image} locale={locale} />
        </a>
        <span className={`project-status status-${project.status}`}>{projectStatus[project.status][locale]}</span>
      </div>
      <div className="project-body">
        <div className="project-title"><h3 id={project.id}><a href={details}>{project.title}</a></h3></div>
        <p className="project-meta">{project.category[locale]} · {projectKinds[project.kind][locale]} · {projectStages[project.stage][locale]}</p>
        <p>{project.description[locale]}</p>
        <ul className="tags" role="list">{project.technologies.map((technology) => <li key={technology}>{technology}</li>)}</ul>
        <div className="project-card-actions">
          {demo ? <ExternalLink className="text-link" href={demo} label={`${openProject[locale]} · ${project.title} (${t.newTab})`}>{openProject[locale]} <ArrowUpRight size={16} /></ExternalLink> : <span>{missingDemo[locale]}</span>}
          <a className="text-link" href={details} aria-label={`${learnAboutProject[locale]} · ${project.title}`}>{learnAboutProject[locale]} <ArrowRight size={16} /></a>
        </div>
      </div>
    </article>
  )
}

function QuoteLink({ href, label, t, className = 'button', subject }: { href: string; label: string; t: Copy; className?: string; subject: string }) {
  return <ExternalLink className={className} href={href} label={`${label} · ${subject} (${t.newTab})`} magnetic={className.includes('button-primary')}>{label}<ArrowUpRight size={16} /></ExternalLink>
}

function ProjectGallery({ locale, t }: { locale: Locale; t: Copy }) {
  const [filter, setFilter] = useState<'all' | ProjectGroup>('all')
  const groups = Object.keys(projectGroups) as ProjectGroup[]
  const visible = filter === 'all' ? featuredProjects : featuredProjects.filter(({ group }) => group.includes(filter))
  return (
    <section className="wrap project-showcase" id="portfolio" aria-labelledby="portfolio-title" tabIndex={-1}>
      <div className="showcase-header">
        <SectionHeading id="portfolio-title" title={t.projectsTitle} description={homeText.portfolioIntro[locale]} accent />
        <div className="project-filters" data-scroll-reveal="quiet" role="group" aria-label={t.filterProjects}>
          <button type="button" aria-pressed={filter === 'all'} onClick={() => transitionResults(() => setFilter('all'))}>{t.allProjects}</button>
          {groups.map((group) => <button key={group} type="button" aria-pressed={filter === group} onClick={() => transitionResults(() => setFilter(group))}>{projectGroups[group][locale]}</button>)}
        </div>
      </div>
      <p className="visually-hidden" role="status">{t.projectCount(visible.length)}</p>
      {visible.length ? <div className="projects">{visible.map((project) => <ProjectCard key={project.id} project={project} locale={locale} t={t} />)}</div> :
        <p className="empty-results">{local('Nenhum destaque nessa categoria.', 'No featured projects in this category.')[locale]}</p>}
      <a className="text-link showcase-all" data-scroll-reveal="quiet" href={portfolioHref('projects', locale)}>{local('Ver todos os projetos', 'View all projects')[locale]}<ArrowRight size={17} /></a>
    </section>
  )
}

function Services({ locale, t }: { locale: Locale; t: Copy }) {
  const text = commercialCopy[locale]
  const [selection, setSelection] = useState('all')
  const categories = Object.entries(serviceCategories)
  return (
    <section className="wrap section" id="services" aria-labelledby="services-title" tabIndex={-1}>
      <SectionHeading id="services-title" title={t.servicesTitle} description={t.servicesIntro} />
      <div className="project-filters service-filters" data-scroll-reveal="quiet" role="group" aria-label={local('Categorias de serviços', 'Service categories')[locale]}>
        <button type="button" aria-pressed={selection === 'all'} onClick={() => transitionResults(() => setSelection('all'))}>{t.allProjects}</button>
        {categories.map(([category, title]) => <button type="button" key={category} aria-pressed={selection === category} onClick={() => transitionResults(() => setSelection(category))}>{title[locale]}</button>)}
      </div>
      {categories.filter(([category]) => selection === 'all' || selection === category).map(([category, categoryTitle]) => <section className="service-category" key={category}>
      <h3 data-scroll-reveal="quiet">{categoryTitle[locale]}</h3>
      <div className="services-grid">
        {services.filter((service) => service.category === category).map(({ icon: Icon, slug, title, description, benefit, price, monthly, quoteOnly }) => (
          <article className="service-card" key={title.pt} data-scroll-reveal="" data-reveal-stagger data-motion-pointer="tilt">
            <header><span className="feature-icon"><Icon size={23} /></span><h4><a href={portfolioHref('service', locale, slug)}>{title[locale]} <ArrowUpRight size={15} /></a></h4></header>
            <p>{description[locale]}</p>
            <p className="service-benefit"><Check size={16} />{benefit[locale]}</p>
            <div className="service-action">
              <p className="service-price">{price ? <>{text.from} <strong>{brl(price)}{monthly && text.perMonth}</strong></> : quoteOnly ? text.quoteOnly : text.consultation}</p>
              <QuoteLink href={whatsapp(text.message(title[locale]))} label={text.quote} t={t} className="similar-link" subject={title[locale]} />
            </div>
          </article>
        ))}
      </div></section>)}
      <p className="commercial-note">{text.serviceNote}</p>
    </section>
  )
}

function FeaturedServices({ locale }: { locale: Locale }) {
  const featured = serviceHighlights.flatMap(({ slug, title, detail }) => {
    const service = services.find((item) => item.slug === slug)
    return service ? [{ ...service, title, detail }] : []
  })
  return <section className="wrap featured-services" id="featured-services" aria-labelledby="featured-services-title">
    <SectionHeading id="featured-services-title" title={homeText.servicesTitle[locale]} description={homeText.servicesIntro[locale]} />
    <div className="featured-service-grid">
      {featured.map(({ icon: Icon, slug, title, detail, price }) => <article className="service-card" key={slug} data-scroll-reveal="" data-reveal-stagger data-motion-pointer="tilt">
        <header><span className="feature-icon"><Icon size={22} /></span><h3><a href={portfolioHref('service', locale, slug)}>{title[locale]}<ArrowUpRight size={15} aria-hidden="true" /></a></h3></header>
        <p>{detail[locale]}</p>
        {price == null && <p className="featured-service-note">{commercialCopy[locale].consultation}</p>}
      </article>)}
    </div>
    <a href={portfolioHref('services', locale)} className="text-link">{homeText.allServices[locale]}<ArrowRight size={17} /></a>
  </section>
}

function Plans({ locale, t }: { locale: Locale; t: Copy }) {
  const text = commercialCopy[locale]
  return (
    <section className="wrap section" id="plans" aria-labelledby="plans-title" tabIndex={-1}>
      <SectionHeading id="plans-title" title={text.planTitle} description={text.planIntro} />
      {planGroups.map(({ id, title, plans }) => <section className="service-category" key={id}>
      <h3>{title[locale]}</h3>
      <div className="plans-grid">
        {plans.map(({ name, description, audience, setup, monthly, setupOffer, monthlyOffer, recommended, features, benefit, terms, estimate, quoteUrl }) => (
          <article className="plan-card" key={name.pt} data-scroll-reveal="" data-reveal-stagger data-recommended={recommended || undefined} data-motion-pointer="tilt" data-ambient={recommended || undefined}>
            {recommended && <span className="project-status status-demo">{text.recommended}</span>}
            <h4>{name[locale]}</h4><p>{description[locale]}</p><p>{audience[locale]}</p>
            <dl className="plan-prices">
              <div><dt>{text.setup}</dt><dd>{setupOffer != null && setup != null && <del>{brl(setup)} </del>}{setupOffer != null ? brl(setupOffer) : setup != null ? brl(setup) : text.quoteOnly}</dd></div>
              {monthly != null && <div><dt>{text.monthly}</dt><dd>{monthlyOffer != null && <del>{brl(monthly)} </del>}{brl(monthlyOffer ?? monthly)}<small>{text.perMonth}</small></dd></div>}
            </dl>
            {benefit && <p>{benefit[locale]}</p>}
            {estimate && <p>{estimate[locale]}</p>}
            <ul className="project-features" role="list">{features.map((feature) => <li key={feature.pt}><Check size={17} />{feature[locale]}</li>)}</ul>
            {terms && <p>{terms[locale]}</p>}
            <QuoteLink href={quoteUrl ?? whatsapp(text.message(name[locale]))} label={text.quote} t={t} className={recommended ? 'button button-primary' : 'button'} subject={name[locale]} />
            <a className="text-link" href={contactHref(locale, 'quote', name[locale])}>{contactFields.plan[locale]}</a>
          </article>
        ))}
      </div>
      <p className="commercial-note">{text.planNote}</p>
      <details className="comparison">
        <summary>{local('Comparar planos', 'Compare plans')[locale]}</summary>
        <dl>{plans.map(({ name, setup, monthly, audience }) => <div key={name.pt}>
          <dt>{name[locale]}</dt><dd>{setup == null ? text.quoteOnly : brl(setup)}{monthly != null && ` · ${brl(monthly)}${text.perMonth}`}</dd><dd>{audience[locale]}</dd>
        </div>)}</dl>
      </details></section>)}
    </section>
  )
}

function About({ locale, t, long = false }: { locale: Locale; t: Copy; long?: boolean }) {
  const Title = long ? 'h1' : 'h2'
  return (
    <section className="wrap section about" id="about" aria-labelledby="about-title" tabIndex={-1}>
      <figure className="about-photo" data-scroll-reveal="" data-scroll-depth data-ambient>
        <span className="hero-code" aria-hidden="true"><CodeXml size={27} /></span>
        <img src={portrait.src} srcSet={portrait.srcSet} sizes={portrait.sizes} width={portrait.width} height={portrait.height} alt={t.aboutPortrait} loading={long ? 'eager' : 'lazy'} decoding="async" />
      </figure>
      <div className="about-body">
        <p className="about-kicker" data-scroll-reveal="quiet">{t.aboutTitle}</p>
        <Title className="about-lead" id="about-title" data-scroll-reveal="quiet">{homeText.aboutLead[locale]} <span>{homeText.aboutHighlight[locale]}</span></Title>
        <p data-scroll-reveal="quiet">{homeText.aboutIntro[locale]}</p>
        {long && t.about.map((paragraph) => <p data-scroll-reveal="quiet" key={paragraph}>{paragraph}</p>)}
        <AboutHighlights locale={locale} />
        {!long && <a className="text-link" data-scroll-reveal="quiet" href={portfolioHref('journey', locale)}>{homeText.moreAbout[locale]}<ArrowRight size={16} /></a>}
      </div>
    </section>
  )
}

function ServicesPage({ locale, t }: { locale: Locale; t: Copy }) {
  const servicesPage = portfolioHref('services', locale)
  return (
    <>
      <section className="services-hero" aria-labelledby="services-page-title">
        <div className="wrap service-intro">
          <h1 data-scroll-reveal="quiet" id="services-page-title">{local('Soluções digitais para negócios que querem evoluir.', 'Digital solutions for businesses ready to grow.')[locale]}</h1>
          <p>{local('Desenvolvimento de websites, sistemas personalizados, automações e soluções inteligentes para transformar a presença digital do seu negócio.', 'Websites, custom systems, automation, and intelligent tools for your business.')[locale]}</p>
          <nav className="service-nav" aria-label={t.nav.services}>
            {(['services', 'plans', 'faq'] as const).map((id) => <a className="button" key={id} href={`${servicesPage}#${id}`}>{t.nav[id]}<ArrowDown size={16} /></a>)}
            <QuoteLink href={whatsapp(commercialCopy[locale].message(t.nav.services))} label={commercialCopy[locale].quote} t={t} className="button button-primary" subject={t.nav.services} />
          </nav>
        </div>
      </section>
      <CampaignBanner locale={locale} />
      <Services locale={locale} t={t} />
      <Plans locale={locale} t={t} />
      <section className="wrap section process-section" id="process" aria-labelledby="process-title">
        <SectionHeading id="process-title" title={t.processTitle} description={t.processIntro} />
        <ol className="process-list">
          {t.process.map(({ title, body }, index) => <li data-scroll-reveal="quiet" data-reveal-stagger key={title}><span className="process-step" aria-hidden="true">{index + 1}</span><h3>{title}</h3><p>{body}</p></li>)}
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

const emptyFilters = { search: '', category: '', technology: '', status: '', kind: '', sort: 'relevance' }

function ProjectCatalog({ locale, t }: { locale: Locale; t: Copy }) {
  const [filters, setFilters] = useState(emptyFilters)
  const categories = [...new Set(projects.map(({ category }) => category[locale]))]
  const tools = [...new Set(projects.flatMap(({ technologies }) => technologies))].sort()
  const query = filters.search.trim().toLocaleLowerCase(locale)
  const relevance = (project: Project) => (query && project.title.toLocaleLowerCase(locale).includes(query) ? 10 : 0) + (project.featuredOrder ? 4 - project.featuredOrder : 0)
  const results = projects.filter((project) =>
    [project.title, project.description[locale], project.category[locale], ...project.technologies].join(' ').toLocaleLowerCase(locale).includes(query) &&
    (!filters.category || project.category[locale] === filters.category) &&
    (!filters.technology || project.technologies.includes(filters.technology)) &&
    (!filters.status || project.stage === filters.status) &&
    (!filters.kind || project.kind === filters.kind),
  ).sort((first, second) => {
    if (filters.sort === 'relevance') {
      const difference = relevance(second) - relevance(first)
      if (difference) return difference
    }
    if (!first.createdAt || !second.createdAt) return Number(Boolean(second.createdAt)) - Number(Boolean(first.createdAt)) || first.title.localeCompare(second.title, locale)
    return (filters.sort === 'oldest' ? 1 : -1) * first.createdAt.localeCompare(second.createdAt)
  })
  return <section className="wrap section catalog">
    <h1 data-scroll-reveal="quiet">{local('Projetos que transformam ideias em realidade.', 'Projects that turn ideas into reality.')[locale]}</h1>
    <p>{local('Explore minhas aplicações, experiências e soluções desenvolvidas para resolver problemas reais.', 'Explore my applications, experiences, and solutions for real problems.')[locale]}</p>
    <form className="catalog-controls" role="search" onSubmit={(event) => event.preventDefault()}>
      <label>{local('Buscar projeto', 'Search projects')[locale]}<input type="search" value={filters.search} onChange={(event) => setFilters({ ...filters, search: event.target.value })} /></label>
      <label>{local('Categoria', 'Category')[locale]}<select value={filters.category} onChange={(event) => setFilters({ ...filters, category: event.target.value })}><option value="">{t.allProjects}</option>{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
      <label>{local('Tecnologia', 'Technology')[locale]}<select value={filters.technology} onChange={(event) => setFilters({ ...filters, technology: event.target.value })}><option value="">{t.allProjects}</option>{tools.map((tool) => <option key={tool}>{tool}</option>)}</select></label>
      <label>Status<select value={filters.status} onChange={(event) => setFilters({ ...filters, status: event.target.value })}><option value="">{t.allProjects}</option>{Object.entries(projectStages).filter(([key]) => projects.some((item) => item.stage === key)).map(([key, value]) => <option key={key} value={key}>{value[locale]}</option>)}</select></label>
      <label>{local('Tipo', 'Type')[locale]}<select value={filters.kind} onChange={(event) => setFilters({ ...filters, kind: event.target.value })}><option value="">{t.allProjects}</option>{Object.entries(projectKinds).filter(([key]) => projects.some((item) => item.kind === key)).map(([key, value]) => <option key={key} value={key}>{value[locale]}</option>)}</select></label>
      <label>{local('Ordenar', 'Sort')[locale]}<select value={filters.sort} onChange={(event) => setFilters({ ...filters, sort: event.target.value })}>
        <option value="relevance">{local('Relevância', 'Relevance')[locale]}</option><option value="newest">{local('Mais recentes', 'Newest first')[locale]}</option><option value="oldest">{local('Mais antigos', 'Oldest first')[locale]}</option>
      </select></label>
      <button className="button" type="button" onClick={() => setFilters(emptyFilters)}>{local('Limpar filtros', 'Clear filters')[locale]}</button>
    </form>
    <p className="filter-results" role="status">{t.projectCount(results.length)}</p>
    {results.length ? <div className="projects">{results.map((project) => <ProjectCard key={project.id} project={project} locale={locale} t={t} />)}</div> :
      <p className="empty-results">{local('Nenhum projeto corresponde aos filtros. Experimente outra busca.', 'No projects match your filters. Try another search.')[locale]}</p>}
  </section>
}

function ProjectDetail({ locale, t, slug, technical, onPerspectiveChange }: {
  locale: Locale; t: Copy; slug?: string; technical: boolean; onPerspectiveChange: (technical: boolean, href: string) => void
}) {
  const project = projects.find((item) => item.slug === slug)
  if (!project) return <NotFound locale={locale} />
  const { title } = project
  const demo = project.publicUrl ?? project.demoUrl
  const text = commercialCopy[locale]
  const related = projects.filter((item) => item.id !== project.id && item.published && item.group.some((group) => project.group.includes(group))).slice(0, 3)
  const relevantServices = services.filter((service) => project.relatedServices?.includes(service.slug))
  return <article className="wrap section detail-page project-detail" data-page-entry>
    <nav className="project-breadcrumb" aria-label={local('Caminho do projeto', 'Project breadcrumb')[locale]}>
      <a href={portfolioHref('home', locale)}>{t.nav.home}</a>
      <span aria-hidden="true">/</span><a href={portfolioHref('projects', locale)}>{local('Projetos', 'Projects')[locale]}</a>
      <span aria-hidden="true">/</span><span aria-current="page">{title}</span>
    </nav>
    <div className="project-detail-meta">
      <span className={`project-status status-${project.status}`}>{projectStatus[project.status][locale]}</span>
      <ul role="list">
        <li>{project.category[locale]}</li>
        <li>{projectKinds[project.kind][locale]}</li>
        <li>{projectStages[project.stage][locale]}</li>
      </ul>
      {!project.published && <strong>{local('Rascunho local', 'Local draft')[locale]}</strong>}
    </div>
    <h1 data-scroll-reveal="quiet">{title}</h1>
    <p data-scroll-reveal="quiet">{project.fullDescription[locale]}</p>
    <ul className="tags" role="list">{project.technologies.map((tool) => <li key={tool}>{tool}</li>)}</ul>
    <div className="actions detail-actions">
      {demo ? <ExternalLink className="button button-primary" href={demo} label={`${openProject[locale]} (${t.newTab})`}>{openProject[locale]}<ArrowUpRight size={17} /></ExternalLink> : <p>{missingDemo[locale]}</p>}
      {project.repositoryUrl && <ExternalLink className="button" href={project.repositoryUrl} label={`${t.code} (${t.newTab})`}>{t.code}<Github size={17} /></ExternalLink>}
      <a className="button" href={`${portfolioHref(technical ? 'project-technical' : 'project', locale, slug)}#project-perspective`}>{local('Explorar projeto', 'Explore project')[locale]}<ArrowDown size={17} /></a>
    </div>
    <figure className="case-cover-frame project-detail-cover" data-scroll-reveal="" data-scroll-depth><ProjectIllustration image={project.image} locale={locale} eager /></figure>
    <ProjectPerspective project={project} locale={locale} technical={technical} onChange={onPerspectiveChange} />
    {!technical ? <section className="case-contact" data-scroll-reveal="cta">
      <h2>{contactFields.project[locale]}</h2>
      <p>{local('Vamos conversar sobre uma solução adequada às necessidades do seu negócio.', 'Let’s talk about a solution that fits your business needs.')[locale]}</p>
      <div className="actions">
        <QuoteLink href={whatsapp(text.similarMessage(title))} label={local('Conversar pelo WhatsApp', 'Chat on WhatsApp')[locale]} subject={title} t={t} />
        <MagneticLink href={contactHref(locale, 'quote', title)} className="button button-primary">{text.quote}<ArrowRight size={17} /></MagneticLink>
        <a className="button" href={portfolioHref('services', locale)}>{local('Conhecer meus serviços', 'Explore my services')[locale]}</a>
      </div>
      {relevantServices.length > 0 && <ul className="tags" role="list">{relevantServices.map((service) => <li key={service.slug}><a href={portfolioHref('service', locale, service.slug)}>{service.title[locale]}</a></li>)}</ul>}
    </section> : <div className="actions">
      {project.documentationUrl && <ExternalLink className="button" href={project.documentationUrl}>{local('Documentação pública', 'Public documentation')[locale]}<ArrowUpRight size={17} /></ExternalLink>}
      <a className="button" href={links.resume} download>{t.download}<Download size={17} /></a>
      <ExternalLink className="button" href={links.linkedin}>LinkedIn<Linkedin size={17} /></ExternalLink>
      <a className="button" href={portfolioHref('contact', locale)}>{local('Contato profissional', 'Professional contact')[locale]}</a>
    </div>}
    {related.length > 0 && <section><SectionHeading id="related-projects" title={local('Projetos relacionados', 'Related projects')[locale]} /><div className="projects">{related.map((item) => <ProjectCard key={item.id} project={item} locale={locale} t={t} />)}</div></section>}
  </article>
}

function ServiceDetail({ locale, t, slug }: { locale: Locale; t: Copy; slug?: string }) {
  const service = services.find((item) => item.slug === slug)
  if (!service) return <NotFound locale={locale} />
  const text = commercialCopy[locale]
  return <article className="wrap section detail-page" data-page-entry>
    <a className="text-link" href={portfolioHref('services', locale)}>{local('← Todos os serviços', '← All services')[locale]}</a>
    <span className="feature-icon service-detail-icon" data-scroll-depth><service.icon size={23} /></span>
    <h1 data-scroll-reveal="quiet">{service.title[locale]}</h1><p data-scroll-reveal="quiet">{service.description[locale]}</p>
    <h2 data-scroll-reveal="quiet">{local('Como o serviço ajuda', 'How this service helps')[locale]}</h2><p data-scroll-reveal="quiet">{service.benefit[locale]}</p>
    <p className="service-price">{service.price ? <>{text.from} <strong>{brl(service.price)}{service.monthly && text.perMonth}</strong></> : text.quoteOnly}</p>
    <div className="actions">
      <QuoteLink href={whatsapp(text.message(service.title[locale]))} label={text.quote} subject={service.title[locale]} t={t} className="button button-primary" />
      <a className="button" href={contactHref(locale, 'quote', service.title[locale])}>{contactFields.form[locale]}</a>
      {slug === 'odontoflow' && <a className="button" href={portfolioHref('project', locale, slug)}>{local('Ver demonstração', 'View demo')[locale]}<ArrowRight size={17} /></a>}
    </div>
  </article>
}

function NotFound({ locale }: { locale: Locale }) {
  return <section className="wrap section detail-page"><p className="about-kicker">404</p>
    <h1>{local('Página não encontrada.', 'Page not found.')[locale]}</h1>
    <p>{local('O endereço pode ter mudado. Volte ao início ou explore os projetos.', 'This address may have changed. Go home or explore the projects.')[locale]}</p>
    <div className="actions"><a className="button button-primary" href={portfolioHref('home', locale)}>{local('Voltar ao início', 'Go home')[locale]}</a>
      <a className="button" href={portfolioHref('projects', locale)}>{homeText.seeProjects[locale]}<ArrowRight size={17} /></a></div>
  </section>
}

function HomeContact({ locale, t }: { locale: Locale; t: Copy }) {
  return <section className="wrap home-contact" id="contact" aria-labelledby="home-contact-title" tabIndex={-1} data-scroll-reveal="cta" data-ambient>
    <div className="home-contact-title"><Send size={35} aria-hidden="true" /><h2 id="home-contact-title">{homeText.cta[locale]}</h2></div>
    <p>{homeText.ctaIntro[locale]}</p>
    <div className="actions">
      <MagneticLink className="button" href={portfolioHref('contact', locale)}><Mail size={17} />{homeText.contact[locale]}</MagneticLink>
      <MagneticLink className="button" href={contactHref(locale, 'quote')}>{commercialCopy[locale].quote}<ArrowRight size={17} /></MagneticLink>
      <ExternalLink href={links.whatsapp} className="contact-direct" label={`${t.whatsapp} (${t.newTab})`}><MessageCircle size={17} /><span>WhatsApp</span></ExternalLink>
    </div>
  </section>
}

function Contact({ t, locale, standalone = false }: { t: Copy; locale: Locale; standalone?: boolean }) {
  return (
    <section className="wrap section contact" id="contact" aria-labelledby="contact-title" tabIndex={-1}>
      <div className="contact-layout">
        <div className="contact-info"><Send size={30} aria-hidden="true" />{standalone ? <div className="section-heading" data-scroll-reveal="quiet"><h1 id="contact-title">{t.contactTitle}</h1><p>{t.contactIntro}</p></div> : <SectionHeading id="contact-title" title={t.contactTitle} description={t.contactIntro} />}</div>
        <div className="contact-actions">
          <ExternalLink href={links.whatsapp} className="button button-primary" label={`${t.whatsapp} (${t.newTab})`}><MessageCircle size={18} />{t.whatsapp}<ArrowUpRight size={17} /></ExternalLink>
          <a href={`mailto:${links.email}`} className="email-link"><Mail size={18} />{links.email}</a>
        </div>
      </div>
      {standalone ? <div className="form-disclosure"><ContactForm t={t} locale={locale} /></div> : <details className="form-disclosure">
        <summary>{t.formDisclosure}<ChevronDown size={17} /></summary>
        <ContactForm t={t} locale={locale} />
      </details>}
    </section>
  )
}

export function App({ locale, page: initialPage, slug }: { locale: Locale; page: PortfolioPage; slug?: string }) {
  const [page, setPage] = useState(initialPage)
  const projectPage = initialPage === 'project' || initialPage === 'project-technical'
  useEffect(() => {
    if (!projectPage) return
    const technicalPath = new URL(portfolioHref('project-technical', locale, slug), document.baseURI).pathname
    const restore = () => setPage(window.location.pathname === technicalPath || window.location.pathname === `${technicalPath}index.html`
      ? 'project-technical' : 'project')
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [locale, projectPage, slug])

  useEffect(() => {
    if (projectPage) document.title = getSiteMetadata(page, locale, slug).title
  }, [locale, page, projectPage, slug])

  function changePerspective(technical: boolean, href: string) {
    const next = technical ? 'project-technical' : 'project'
    if (next === page) return
    // Keep relative assets and links rooted at the original base after changing route depth.
    const base = document.querySelector('base')
    if (base) base.href = document.baseURI
    window.history.pushState(null, '', href)
    setPage(next)
  }

  const t = copy[locale]
  const home = portfolioHref('home', locale)
  const servicesPage = portfolioHref('services', locale)
  return (
    <div className={`site site-${page}`}>
      <LoadingScreen locale={locale} />
      <a className="skip-link" href={page === 'home' ? '#main' : `${portfolioHref(page, locale, slug)}#main`}>{t.skip}</a>
      <Header locale={locale} page={page} slug={slug} t={t} />
      <main id="main" tabIndex={-1}>
        {page === 'home' ? <>
          <div className="first-screen">
            <Hero locale={locale} t={t} />
            <a className="scroll-cue" href="#portfolio" data-ambient><Mouse size={21} aria-hidden="true" />{homeText.exploreWork[locale]}<ArrowDown size={14} aria-hidden="true" /></a>
            <TechnologyLoop locale={locale} />
          </div>
          <ProjectGallery locale={locale} t={t} />
          <About locale={locale} t={t} />
          <Skills locale={locale} />
          <FeaturedServices locale={locale} />
          <Indicators locale={locale} />
          <HomeContact locale={locale} t={t} />
        </> : page === 'services' ? <><ServicesPage locale={locale} t={t} /><Contact t={t} locale={locale} /></> :
          page === 'journey' ? <Journey locale={locale} /> :
          page === 'about' ? <><About locale={locale} t={t} long /><Skills locale={locale} /></> :
          page === 'projects' ? <ProjectCatalog locale={locale} t={t} /> :
          page === 'project' || page === 'project-technical' ? <ProjectDetail locale={locale} t={t} slug={slug} technical={page === 'project-technical'} onPerspectiveChange={changePerspective} /> :
          page === 'service' ? <ServiceDetail locale={locale} t={t} slug={slug} /> :
          page === 'contact' ? <Contact t={t} locale={locale} standalone /> : <NotFound locale={locale} />}
      </main>
      <footer className="site-footer" data-ambient data-scroll-reveal="footer">
        <div className="wrap footer-inner">
          <div className="footer-brand"><a className="wordmark" href={page === 'home' ? '#home' : home}><Wordmark /></a><p>{homeText.role[locale]}</p></div>
          <nav aria-label={t.footerNavigation}>
            <a href={home}>{t.nav.home}</a>
            <a href={portfolioHref('about', locale)}>{t.nav.about}</a>
            <a href={portfolioHref('projects', locale)}>{t.nav.portfolio}</a>
            <a href={servicesPage}>{t.nav.services}</a>
            <a href={`${servicesPage}#faq`}>{t.nav.faq}</a>
            <a href={portfolioHref('contact', locale)}>{t.nav.contact}</a>
          </nav>
          <SocialLinks t={t} />
        </div>
        <div className="wrap footer-bottom">
          <span>© {new Date().getUTCFullYear()} {name}. {homeText.rights[locale]}</span>
          <span>{homeText.footerNote[locale]}</span>
          <a className="icon-button" href={page === 'home' ? '#main' : `${portfolioHref(page, locale, slug)}#main`} aria-label={homeText.top[locale]}><ArrowUp size={18} /></a>
        </div>
      </footer>
    </div>
  )
}
