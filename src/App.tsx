import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { ReactNode } from 'react'
import {
  ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, BriefcaseBusiness, ChevronDown, CodeXml, Download,
  Github, Globe2, Instagram, Linkedin, Mail, Menu, MessageCircle, Mouse, Search, Send, Sparkles, X,
} from 'lucide-react'
import { copy, heroPortrait, links, portrait } from './content'
import type { Copy, Locale } from './content'
import { ContactPage } from './contact-page'
import { commercialCopy, local, services, whatsapp } from './commercial'
import { featuredProjects, projects, projectGroups, projectKinds, projectStages, projectStatus } from './portfolio-projects'
import type { Project, ProjectGroup } from './portfolio-projects'
import { getSiteMetadata, portfolioHref } from './site-metadata'
import type { PortfolioPage } from './site-metadata'
import { profile } from './profile'
import { ThemeSwitcher, ThemeSystemReset } from './theme-switcher'
import { homeContent as homeText, serviceHighlights } from './home-content'
import { AboutHighlights, Indicators, Skills, TechnologyLoop } from './home-sections'
import { useMotionMarker, usePortfolioMotion } from './motion'
import { transitionResults } from './motion-interactions'
import { ServicePrice, ServicesStore } from './services-store'
import { contactFields, contactHref, localizedContactHref } from './contact-intent'
import type { ContactContext } from './contact-intent'
import { LoadingScreen } from './loading-screen'
import { PortfolioMascot, PortfolioMascotLauncher } from './portfolio-mascot'
import { Journey } from './journey'
import { journeyInfo } from './journey-content'
import { learnAboutProject, missingDemo, openProject, ProjectCaseMedia, ProjectIllustration, ProjectPerspective } from './project-presentation'
import { LiquidGlassProjectCard, projectTransitionNames, reflectOnControl } from './project-showcase'
import { ProjectExpandedDialog } from './project-expanded'
import type { ProjectOpening } from './project-expanded'
import { homeSectionHref, useHomeNavigation } from './home-navigation'
import { SkillsPage } from './skills-page'
import { normalizeProjectSearch } from './project-search'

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

function HeaderDropdown({ label, active, href, toggleLabel, follow, children }: {
  label: string; active?: 'page' | 'location'; href?: string; toggleLabel?: string;
  follow?: () => void; children: ReactNode
}) {
  const wrapper = useRef<HTMLDivElement>(null)
  const menu = useRef<HTMLDetailsElement>(null)
  const openedByHover = useRef(false)
  const close = () => {
    openedByHover.current = false
    if (menu.current) menu.current.open = false
  }

  useEffect(() => {
    const outside = (event: PointerEvent) => {
      if (menu.current?.open && event.target instanceof Node && !wrapper.current?.contains(event.target)) close()
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && openedByHover.current) close()
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [])

  return <div ref={wrapper} className="header-dropdown" data-split={Boolean(href)} onPointerEnter={event => {
    if (event.pointerType !== 'mouse' || !menu.current || menu.current.open) return
    openedByHover.current = true
    menu.current.open = true
  }} onPointerLeave={event => {
    if (openedByHover.current && !event.currentTarget.contains(document.activeElement)) close()
  }} onBlur={event => {
    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) close()
  }} onKeyDown={event => {
    if (event.key !== 'Escape' || !menu.current?.open) return
    event.stopPropagation()
    menu.current.querySelector('summary')?.focus()
    close()
  }}>
    {href && <a href={href} aria-current={active === 'location' ? active : undefined} data-nav-current={active === 'page' || undefined}
      onClick={() => { close(); follow?.() }}>{label}</a>}
    <details ref={menu} className="about-nav-toggle" data-active={active ? true : undefined}>
      <summary aria-label={toggleLabel} aria-current={href ? undefined : active} onClick={event => {
        if (!openedByHover.current) return
        openedByHover.current = false
        event.preventDefault()
      }}>{!href && label}<ChevronDown size={15} aria-hidden="true" /></summary>
      <div className="about-menu" onClick={event => {
        if (!(event.target instanceof Element) || !event.target.closest('a')) return
        close()
        follow?.()
      }}>{children}</div>
    </details>
  </div>
}

function Header({ locale, page, languageHref, t }: { locale: Locale; page: PortfolioPage; languageHref: string; t: Copy }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('home')
  const toggle = useRef<HTMLButtonElement>(null)
  const nav = useRef<HTMLElement>(null)
  const header = useRef<HTMLElement>(null)
  const home = portfolioHref('home', locale)
  const onHome = page === 'home'
  const aboutHref = homeSectionHref(locale, 'about', onHome)
  const featuredHref = homeSectionHref(locale, 'portfolio', onHome)
  const skillsHref = homeSectionHref(locale, 'skills', onHome)
  const catalogActive = page === 'projects' || page === 'project' || page === 'project-technical'
  const featuredActive = onHome && active === 'portfolio'
  const skillsActive = onHome && active === 'skills'
  const skillsPage = page === 'skills' || page === 'skills-soft'
  usePortfolioMotion(header, onHome ? setActive : undefined, page === 'journey')
  useMotionMarker(nav, `${active}:${open}`, ':scope > a[aria-current], .about-nav-toggle > summary[aria-current], .header-dropdown > a:is([aria-current], [data-nav-current])')

  useEffect(() => {
    if (!open) return
    nav.current?.querySelector('a')?.focus()
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    return () => document.removeEventListener('pointerdown', closeOutside)
  }, [open])

  function follow() {
    setOpen(false)
  }

  return (
    <header ref={header} className="site-header" onBlur={(event) => {
      // A touch may blur the focused link before WebKit activates the new one.
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false)
    }} onKeyDown={(event) => {
      if (event.key === 'Escape' && open) {
        setOpen(false)
        toggle.current?.focus()
      }
    }}>
      <div className="wrap header-inner">
        <a href={onHome ? homeSectionHref(locale, 'home', true) : home} className="wordmark" onClick={follow}><Wordmark /></a>
        <nav ref={nav} id="main-nav" className="main-nav" aria-label={t.navigation} data-open={open}>
          {homeNav.map(id => {
            if (id === 'about') return <HeaderDropdown key={id} label={t.nav[id]} follow={follow}
              active={page === 'journey' ? 'page' : page === 'home' && active === id ? 'location' : undefined}>
              <a href={aboutHref}>{t.aboutTitle}</a>
              <a href={portfolioHref('journey', locale)} aria-current={page === 'journey' ? 'page' : undefined}>{journeyInfo.label[locale]}</a>
            </HeaderDropdown>
            if (id === 'portfolio') return <HeaderDropdown key={id} label={t.nav[id]} href={featuredHref}
              toggleLabel={local('Opções de projetos', 'Project options')[locale]} follow={follow}
              active={featuredActive ? 'location' : catalogActive ? 'page' : undefined}>
              <a href={featuredHref} aria-current={featuredActive ? 'location' : undefined}>{t.nav[id]}</a>
              <a href={portfolioHref('projects', locale)} aria-current={catalogActive ? 'page' : undefined}>{local('Portfólio', 'Portfolio')[locale]}</a>
            </HeaderDropdown>
            if (id === 'skills') return <HeaderDropdown key={id} label={t.nav[id]} href={skillsHref}
              toggleLabel={local('Opções de habilidades', 'Skill options')[locale]} follow={follow}
              active={skillsActive ? 'location' : skillsPage ? 'page' : undefined}>
              <a href={skillsHref} aria-current={skillsActive ? 'location' : undefined}>{local('Visão geral', 'Overview')[locale]}</a>
              <a href={portfolioHref('skills', locale)} aria-current={page === 'skills' ? 'page' : undefined}>Hard Skills</a>
              <a href={portfolioHref('skills-soft', locale)} aria-current={page === 'skills-soft' ? 'page' : undefined}>Soft Skills</a>
            </HeaderDropdown>
            return <a href={homeSectionHref(locale, id, onHome)} key={id}
              aria-current={onHome && active === id ? 'location' : undefined} onClick={follow}>{t.nav[id]}</a>
          })}
          <a href={portfolioHref('services', locale)} aria-current={page === 'services' || page === 'service' ? 'page' : page === 'home' && active === 'featured-services' ? 'location' : undefined} onClick={follow}>{t.nav.services}</a>
          <a href={portfolioHref('contact', locale)} aria-current={page === 'contact' ? 'page' : undefined} onClick={follow}>{t.nav.contact}</a>
        </nav>
        <div className="header-actions">
          <ThemeSwitcher labels={t.theme} />
          <a className="language icon-button" href={languageHref} hrefLang={locale === 'pt' ? 'en' : 'pt-BR'} aria-label={t.language}>
            <Globe2 size={16} /><span>{locale === 'pt' ? 'EN' : 'PT'}</span>
          </a>
          <a className="button button-primary header-contact" href={links.resume} download><Download size={16} />{t.download}</a>
          <button type="button" ref={toggle} className="icon-button menu-toggle" aria-expanded={open} aria-controls="main-nav" aria-label={open ? t.closeMenu : t.openMenu} onClick={() => setOpen(current => !current)}>
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
          <PortfolioMascotLauncher locale={locale} docked />
        </div>
      </div>
      <span className="scroll-progress" aria-hidden="true" />
    </header>
  )
}

function Hero({ locale, t }: { locale: Locale; t: Copy }) {
  const [firstName, ...lastNames] = profile.fullName.split(' ')
  return (
    <section className="hero wrap" id="home" aria-labelledby="hero-title" tabIndex={-1} data-motion-pointer="hero" data-ambient>
      <div className="hero-copy" data-scroll-reveal="hero">
        <p className="hero-greeting">{t.greeting}</p>
        <h1 id="hero-title"><span className="hero-first-name">{firstName}</span> <span className="hero-last-name">{lastNames.join(' ')}</span></h1>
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

const emptyFilters = { search: '', category: '', technology: '', status: '', kind: '', sort: 'relevance', group: '' }

function ProjectCatalog({ locale, t }: { locale: Locale; t: Copy }) {
  const [filters, setFilters] = useState(emptyFilters)
  const [opening, setOpening] = useState<ProjectOpening>()
  const filterKey = 'portfolio-project-filters-' + locale
  useEffect(() => {
    let restore = 0
    const read = requestAnimationFrame(() => {
      try {
        const saved = sessionStorage.getItem(filterKey)
        if (saved) setFilters({ ...emptyFilters, ...JSON.parse(saved) })
        const positionKey = 'portfolio-project-position-' + locale
        const position = sessionStorage.getItem(positionKey)
        if (position !== null) {
          sessionStorage.removeItem(positionKey)
          restore = requestAnimationFrame(() => scrollTo({ top: Number(position), behavior: 'instant' }))
        }
      } catch { /* The catalog works without browser storage. */ }
    })
    return () => { cancelAnimationFrame(read); cancelAnimationFrame(restore) }
  }, [filterKey, locale])
  function updateFilters(next: typeof emptyFilters, animate = true) {
    try { sessionStorage.setItem(filterKey, JSON.stringify(next)) } catch { /* Keep filters in this page. */ }
    if (animate) transitionResults(() => setFilters(next))
    else setFilters(next)
  }
  const categories = [...new Set(projects.map(({ category }) => category[locale]))]
  const groups = (Object.keys(projectGroups) as ProjectGroup[]).filter(group => projects.some(project => project.group.includes(group)))
  const advancedCount = [filters.category, filters.technology, filters.status, filters.kind].filter(Boolean).length
  const tools = [...new Set(projects.flatMap(({ technologies }) => technologies))].sort()
  const query = normalizeProjectSearch(filters.search)
  const relevance = (project: Project) => (query && normalizeProjectSearch(project.title).includes(query) ? 10 : 0) + (project.featuredOrder ? 4 - project.featuredOrder : 0)
  const results = projects.filter((project) =>
    normalizeProjectSearch([project.title, project.description[locale], project.category[locale], ...project.technologies].join(' ')).includes(query) &&
    (!filters.category || project.category[locale] === filters.category) &&
    (!filters.group || project.group.some(group => group === filters.group)) &&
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
  return <section className="wrap section catalog showcase-catalog">
    <div className="showcase-hero">
      <div data-scroll-reveal="quiet">
        <p className="showcase-kicker">{local('Meu portfólio', 'My portfolio')[locale]}</p>
        <h1>{local('Ideias que se transformam em', 'Ideas that become')[locale]} <span>{local('soluções.', 'solutions.')[locale]}</span></h1>
        <p>{local('Explore os projetos, experiências e soluções digitais que representam minha evolução como desenvolvedor e minha forma de transformar conhecimento em aplicações reais.', 'Explore the projects, experiences, and digital solutions that reflect my growth as a developer and how I turn what I learn into real applications.')[locale]}</p>
      </div>
      <div className="showcase-hero-art" aria-hidden="true" data-scroll-depth>
        <img src={portrait.src} srcSet={portrait.srcSet} sizes="352px" width={portrait.width} height={portrait.height} alt="" />
        <CodeXml size={29} />
      </div>
    </div>
    <div className="project-filters" role="group" aria-label={t.filterProjects}>
      <button type="button" aria-pressed={!filters.group} onClick={() => updateFilters({ ...filters, group: '' })}>{t.allProjects}</button>
      {groups.map(group => <button type="button" key={group} aria-pressed={filters.group === group}
        onClick={() => updateFilters({ ...filters, group })}>{projectGroups[group][locale]}</button>)}
    </div>
    <form className="catalog-controls" role="search" onSubmit={(event) => event.preventDefault()}>
      <label className="showcase-search">{local('Buscar projeto', 'Search projects')[locale]}<span><Search size={17} aria-hidden="true" /><input type="search" value={filters.search} onChange={(event) => updateFilters({ ...filters, search: event.target.value }, false)} /></span></label>
      <label>{local('Ordenar', 'Sort')[locale]}<select value={filters.sort} onChange={(event) => updateFilters({ ...filters, sort: event.target.value })}>
        <option value="relevance">{local('Relevância', 'Relevance')[locale]}</option><option value="newest">{local('Mais recentes', 'Newest first')[locale]}</option><option value="oldest">{local('Mais antigos', 'Oldest first')[locale]}</option>
      </select></label>
      <details className="showcase-advanced">
        <summary>{local('Filtros avançados', 'Advanced filters')[locale]}{advancedCount ? ' (' + advancedCount + ')' : ''}</summary>
        <div className="showcase-advanced-fields">
          <label>{local('Categoria', 'Category')[locale]}<select value={filters.category} onChange={(event) => updateFilters({ ...filters, category: event.target.value })}><option value="">{t.allProjects}</option>{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label>{local('Tecnologia', 'Technology')[locale]}<select value={filters.technology} onChange={(event) => updateFilters({ ...filters, technology: event.target.value })}><option value="">{t.allProjects}</option>{tools.map((tool) => <option key={tool}>{tool}</option>)}</select></label>
          <label>Status<select value={filters.status} onChange={(event) => updateFilters({ ...filters, status: event.target.value })}><option value="">{t.allProjects}</option>{Object.entries(projectStages).filter(([key]) => projects.some((item) => item.stage === key)).map(([key, value]) => <option key={key} value={key}>{value[locale]}</option>)}</select></label>
          <label>{local('Tipo', 'Type')[locale]}<select value={filters.kind} onChange={(event) => updateFilters({ ...filters, kind: event.target.value })}><option value="">{t.allProjects}</option>{Object.entries(projectKinds).filter(([key]) => projects.some((item) => item.kind === key)).map(([key, value]) => <option key={key} value={key}>{value[locale]}</option>)}</select></label>
          <button className="button" type="button" onClick={() => updateFilters(emptyFilters)}>{local('Limpar filtros', 'Clear filters')[locale]}</button>
        </div>
      </details>
    </form>
    <p className="filter-results" role="status">{t.projectCount(results.length)}</p>
    <h2 className="visually-hidden">{t.catalogTitle}</h2>
    {results.length ? <div className="projects">{results.map((project, index) => <LiquidGlassProjectCard key={project.id} project={project} locale={locale} t={t}
      onExpand={(_, opener) => setOpening({ projects: results, index, opener })} />)}</div> :
      <p className="empty-results">{local('Nenhum projeto corresponde aos filtros. Experimente outra busca.', 'No projects match your filters. Try another search.')[locale]}</p>}
    {opening && <ProjectExpandedDialog entry={opening} locale={locale} t={t} onDismiss={() => setOpening(undefined)} Detail={ProjectDetail} />}
    <section className="showcase-cta" data-scroll-reveal="cta">
      <h2>{local('Seu negócio pode ser meu próximo projeto.', 'Your business could be my next project.')[locale]}</h2>
      <p>{local('Tem uma ideia ou precisa de uma solução digital personalizada? Vamos conversar sobre como posso transformar essa necessidade em um projeto real.', 'Have an idea or need a custom digital solution? Let’s talk about how I can turn that need into a real project.')[locale]}</p>
      <div className="actions">
        <a href={contactHref(locale, 'quote')} className="button button-primary">{commercialCopy[locale].quote}<ArrowRight size={17} /></a>
        <a className="button" href={portfolioHref('services', locale)}>{local('Conhecer meus serviços', 'Explore my services')[locale]}</a>
      </div>
    </section>
  </section>
}

function ProjectDetail({ locale, t, slug, technical, onPerspectiveChange, embedded = false, onBrowse }: {
  locale: Locale; t: Copy; slug?: string; technical: boolean; onPerspectiveChange: (technical: boolean, href: string) => void; embedded?: boolean; onBrowse?: () => void
}) {
  const project = projects.find((item) => item.slug === slug)
  if (!project) return <NotFound locale={locale} />
  const { title } = project
  const words = title.split(' ')
  const demo = project.publicUrl ?? project.demoUrl
  const demoLabel = embedded && project.stage === 'demo' ? local('Abrir demonstração', 'Open demo')[locale] : openProject[locale]
  const classification = projectStatus[project.status][locale]
  const kind = projectKinds[project.kind][locale]
  const text = commercialCopy[locale]
  const related = projects.filter((item) => item.id !== project.id && item.published && item.group.some((group) => project.group.includes(group))).slice(0, 3)
  const relevantServices = services.filter((service) => project.relatedServices?.includes(service.slug))
  return <article className="wrap section detail-page project-detail" data-page-entry={!embedded || undefined} data-showcase-project={project.slug} style={embedded ? undefined : projectTransitionNames(project.slug)}>
    {!embedded && <><nav className="project-breadcrumb" aria-label={local('Caminho do projeto', 'Project breadcrumb')[locale]}>
      <a href={portfolioHref('home', locale)}>{t.nav.home}</a>
      <span aria-hidden="true">/</span><a href={portfolioHref('projects', locale)}>{local('Projetos', 'Projects')[locale]}</a>
      <span aria-hidden="true">/</span><span aria-current="page">{title}</span>
    </nav>
    <a className="text-link showcase-return" href={portfolioHref('projects', locale)}>{local('Voltar aos projetos', 'Back to projects')[locale]}</a></>}
    <div className="showcase-detail-hero">
    <div className="showcase-detail-copy">
    <div className="project-detail-meta">
      <span className={`project-status status-${project.status}`}>{classification}</span>
      <ul role="list">
        <li>{project.category[locale]}</li>
        {(!embedded || classification !== kind && !(project.status === 'real' && project.kind === 'client')) && <li>{kind}</li>}
        <li>{projectStages[project.stage][locale]}</li>
      </ul>
      {!project.published && <strong>{local('Rascunho local', 'Local draft')[locale]}</strong>}
    </div>
    <h1 data-scroll-reveal="quiet" aria-label={embedded ? title : undefined}>{embedded
      ? words.map((word, index) => <span className="case-title-word" key={index} aria-hidden="true">{word}{index < words.length - 1 ? ' ' : ''}</span>)
      : title}</h1>
    <p data-scroll-reveal="quiet">{project.fullDescription[locale]}</p>
    <ul className="tags" role="list">{project.technologies.map((tool) => <li key={tool}>{tool}</li>)}</ul>
    <div className="actions detail-actions">
      {demo ? <a className={embedded ? 'button liquid-glass-button' : 'button button-primary'}
        data-glass-primary={embedded || undefined} href={demo} target="_blank" rel="noopener noreferrer"
        onPointerMove={embedded ? reflectOnControl : undefined}
        aria-label={`${demoLabel} (${t.newTab})`}>{demoLabel}<ArrowUpRight size={17} /></a> : <p>{missingDemo[locale]}</p>}
      {project.repositoryUrl && <ExternalLink className={embedded ? 'button liquid-glass-button' : 'button'} href={project.repositoryUrl} label={`${t.code} (${t.newTab})`}>{t.code}<Github size={17} /></ExternalLink>}
      {!embedded && <a className="button" href={`${portfolioHref(technical ? 'project-technical' : 'project', locale, slug)}#project-perspective`}>{local('Explorar projeto', 'Explore project')[locale]}<ArrowDown size={17} /></a>}
    </div>
    </div>
    {embedded ? <ProjectCaseMedia project={project} locale={locale} /> : <figure className="case-cover-frame project-detail-cover"><ProjectIllustration image={project.image} locale={locale} eager /></figure>}
    </div>
    <ProjectPerspective project={project} locale={locale} technical={technical} onChange={onPerspectiveChange} embedded={embedded} />
    {!technical ? <section className="case-contact" data-scroll-reveal="cta" data-case-reveal={embedded || undefined}>
      <div className="case-contact-copy">
        <h2>{embedded ? local('Precisa de uma solução como esta?', 'Need a solution like this?')[locale] : contactFields.project[locale]}</h2>
        <p>{local('Vamos conversar sobre como uma solução personalizada pode atender às necessidades do seu negócio.', 'Let’s talk about how a custom solution can meet your business needs.')[locale]}</p>
      </div>
      <div className="actions">
        <a href={contactHref(locale, 'quote', { kind: 'project', slug: project.slug })} className={embedded ? 'button liquid-glass-button' : 'button button-primary'} data-glass-primary={embedded || undefined}>{text.quote}<ArrowRight size={17} /></a>
        <QuoteLink href={whatsapp(text.similarMessage(title))} className={embedded ? 'button liquid-glass-button' : undefined} label={local('Conversar pelo WhatsApp', 'Chat on WhatsApp')[locale]} subject={title} t={t} />
        <a className={embedded ? 'button liquid-glass-button' : 'button'} href={portfolioHref('services', locale)}>{local('Conhecer meus serviços', 'Explore my services')[locale]}</a>
      </div>
      {relevantServices.length > 0 && <ul className="tags" role="list">{relevantServices.map((service) => <li key={service.slug}><a href={portfolioHref('service', locale, service.slug)}>{service.title[locale]}</a></li>)}</ul>}
    </section> : embedded ? <section className="case-contact case-contact-technical" data-case-reveal>
      <div className="case-contact-copy">
        <h2>{local('Quer conhecer mais sobre meu trabalho?', 'Want to see more of my work?')[locale]}</h2>
        <p>{local('Explore outros projetos ou entre em contato para conversarmos sobre novas oportunidades.', 'Explore other projects or get in touch about new opportunities.')[locale]}</p>
      </div>
      <div className="actions">
        {project.repositoryUrl && <ExternalLink className="button liquid-glass-button" href={project.repositoryUrl}>{t.code}<Github size={17} /></ExternalLink>}
        <a className="button liquid-glass-button" data-glass-primary href={links.resume} download>{t.download}<Download size={17} /></a>
        <button type="button" className="button liquid-glass-button" onClick={onBrowse}>{local('Conhecer outros projetos', 'Explore other projects')[locale]}</button>
        <a className="button liquid-glass-button" href={portfolioHref('contact', locale)}>{local('Entrar em contato', 'Get in touch')[locale]}</a>
        {project.documentationUrl && <ExternalLink className="button liquid-glass-button" href={project.documentationUrl}>{local('Documentação pública', 'Public documentation')[locale]}<ArrowUpRight size={17} /></ExternalLink>}
        <ExternalLink className="button liquid-glass-button" href={links.linkedin}>LinkedIn<Linkedin size={17} /></ExternalLink>
      </div>
    </section> : <div className="actions">
      {project.documentationUrl && <ExternalLink className="button" href={project.documentationUrl}>{local('Documentação pública', 'Public documentation')[locale]}<ArrowUpRight size={17} /></ExternalLink>}
      <a className="button" href={links.resume} download>{t.download}<Download size={17} /></a>
      <ExternalLink className="button" href={links.linkedin}>LinkedIn<Linkedin size={17} /></ExternalLink>
      <a className="button" href={contactHref(locale, 'opportunity')}>{local('Contato profissional', 'Professional contact')[locale]}</a>
    </div>}
    {!embedded && related.length > 0 && <section><SectionHeading id="related-projects" title={local('Projetos relacionados', 'Related projects')[locale]} /><div className="projects">{related.map((item) => <ProjectCard key={item.id} project={item} locale={locale} t={t} />)}</div></section>}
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
    <ServicePrice service={service} locale={locale} />
    <div className="actions">
      <QuoteLink href={whatsapp(text.message(service.title[locale]))} label={text.quote} subject={service.title[locale]} t={t} className="button button-primary" />
      <a className="button" href={contactHref(locale, 'quote', { kind: 'service', slug: service.slug })}>{contactFields.form[locale]}</a>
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

function subscribeToAddress(notify: () => void) {
  window.addEventListener('hashchange', notify)
  window.addEventListener('popstate', notify)
  return () => {
    window.removeEventListener('hashchange', notify)
    window.removeEventListener('popstate', notify)
  }
}

function localizedErrorHref(address: URL, locale: Locale) {
  const base = new URL(document.baseURI).pathname
  const requested = address.pathname.slice(base.length).replace(/^en(?:\/|$)/, '')
  if (!address.pathname.startsWith(base) || requested === '404.html') {
    return `${portfolioHref('not-found', locale)}${address.search}${address.hash}`
  }
  const target = new URL(address)
  target.pathname = `${base}${locale === 'en' ? 'en/' : ''}${requested}`
  return target.href
}

export function App({ locale, page: initialPage, slug }: { locale: Locale; page: PortfolioPage; slug?: string }) {
  const [page, setPage] = useState(initialPage)
  const [contactSelection, setContactSelection] = useState<ContactContext>()
  const href = useSyncExternalStore(subscribeToAddress, () => page === 'contact' || page === 'not-found' ? location.href : '', () => '')
  const projectPage = initialPage === 'project' || initialPage === 'project-technical'
  const skillsPage = initialPage === 'skills' || initialPage === 'skills-soft'
  useHomeNavigation(page === 'home')
  useEffect(() => {
    if (!projectPage && !skillsPage) return
    const alternate = projectPage ? 'project-technical' : 'skills-soft'
    const standard = projectPage ? 'project' : 'skills'
    const alternatePath = new URL(portfolioHref(alternate, locale, slug), document.baseURI).pathname
    const restore = () => setPage(window.location.pathname === alternatePath || window.location.pathname === `${alternatePath}index.html` ? alternate : standard)
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [locale, projectPage, skillsPage, slug])

  useEffect(() => {
    if (projectPage || skillsPage) document.title = getSiteMetadata(page, locale, slug).title
  }, [locale, page, projectPage, skillsPage, slug])

  function changePerspective(next: PortfolioPage, href: string) {
    if (next === page) return
    // Keep relative assets and links rooted at the original base after changing route depth.
    const base = document.querySelector('base')
    if (base) base.href = document.baseURI
    window.history.pushState(null, '', href)
    transitionResults(() => setPage(next))
  }

  const t = copy[locale]
  const home = portfolioHref('home', locale)
  const servicesPage = portfolioHref('services', locale)
  const otherLocale = locale === 'pt' ? 'en' : 'pt'
  const address = href ? new URL(href) : undefined
  const languageHref = page === 'contact' ? localizedContactHref(otherLocale, address, contactSelection)
    : page === 'not-found' && address ? localizedErrorHref(address, otherLocale)
    : portfolioHref(page, otherLocale, slug)
  const mainHref = page === 'home' ? '#main' : page === 'not-found' && address ? new URL('#main', address).href
    : `${portfolioHref(page, locale, slug)}#main`
  return (
    <div className={`site site-${page}`}>
      {page !== 'services' && <LoadingScreen locale={locale} />}
      <a className="skip-link" href={mainHref}>{t.skip}</a>
      <Header locale={locale} page={page} languageHref={languageHref} t={t} />
      <main id="main" tabIndex={-1}>
        {page === 'home' ? <>
          <div className="first-screen">
            <Hero locale={locale} t={t} />
            <a className="scroll-cue" href="#portfolio" data-ambient><Mouse size={21} aria-hidden="true" />{homeText.exploreWork[locale]}<ArrowDown size={14} aria-hidden="true" /></a>
            <TechnologyLoop locale={locale} />
          </div>
          <ProjectGallery locale={locale} t={t} />
          <About locale={locale} t={t} />
          <Skills locale={locale} links />
          <FeaturedServices locale={locale} />
          <Indicators locale={locale} />
          <HomeContact locale={locale} t={t} />
        </> : page === 'services' ? <ServicesStore locale={locale} t={t} /> :
          page === 'journey' ? <Journey locale={locale} /> :
          page === 'about' ? <><About locale={locale} t={t} long /><Skills locale={locale} /></> :
          page === 'projects' ? <ProjectCatalog locale={locale} t={t} /> :
          page === 'project' || page === 'project-technical' ? <ProjectDetail locale={locale} t={t} slug={slug} technical={page === 'project-technical'} onPerspectiveChange={(technical, href) => changePerspective(technical ? 'project-technical' : 'project', href)} /> :
          page === 'skills' || page === 'skills-soft' ? <SkillsPage locale={locale} t={t} view={page} onViewChange={changePerspective} /> :
          page === 'service' ? <ServiceDetail locale={locale} t={t} slug={slug} /> :
          page === 'contact' ? <ContactPage t={t} locale={locale} onContextChange={setContactSelection} /> : <NotFound locale={locale} />}
      </main>
      <footer className="site-footer" data-ambient data-scroll-reveal="footer">
        <div className="wrap footer-inner">
          <div className="footer-brand"><a className="wordmark" href={page === 'home' ? '#home' : home}><Wordmark /></a><p>{homeText.role[locale]}</p></div>
          <nav aria-label={t.footerNavigation}>
            <a href={home}>{t.nav.home}</a>
            <a href={portfolioHref('about', locale)}>{t.nav.about}</a>
            <a href={portfolioHref('projects', locale)}>{t.nav.portfolio}</a>
            <a href={homeSectionHref(locale, 'skills', page === 'home')}>{t.nav.skills}</a>
            <a href={servicesPage}>{t.nav.services}</a>
            <a href={`${servicesPage}#faq`}>{t.nav.faq}</a>
            <a href={portfolioHref('contact', locale)}>{t.nav.contact}</a>
          </nav>
          <SocialLinks t={t} />
        </div>
        <div className="wrap footer-bottom">
          <span>© {new Date().getUTCFullYear()} {name}. {homeText.rights[locale]}</span>
          <span>{homeText.footerNote[locale]}</span>
          <ThemeSystemReset label={t.theme.reset} />
          <a className="icon-button" href={mainHref} aria-label={homeText.top[locale]}><ArrowUp size={18} /></a>
        </div>
      </footer>
      <PortfolioMascot locale={locale} />
    </div>
  )
}
