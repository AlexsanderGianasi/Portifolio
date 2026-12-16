import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { ArrowUp, ChevronDown, Download, Github, Globe2, Instagram, Linkedin, Menu, MessageCircle, X } from 'lucide-react'
import { links } from './content'
import type { Copy, Locale } from './content'
import { local } from './commercial'
import { homeContent as homeText } from './home-content'
import { homeSectionHref } from './home-navigation'
import { journeyInfo } from './journey-content'
import { useMotionMarker, usePortfolioMotion } from './motion'
import { PortfolioMascotLauncher } from './portfolio-mascot'
import { profile } from './profile'
import type { RouteScreens } from './route-screens'
import { portfolioHref } from './site-metadata'
import type { PortfolioPage } from './site-metadata'
import { ThemeSwitcher, ThemeSystemReset } from './theme-switcher'

const name = profile.brandName
const socials = [
  { name: 'GitHub', href: links.github, icon: Github },
  { name: 'LinkedIn', href: links.linkedin, icon: Linkedin },
  { name: 'Instagram', href: links.instagram, icon: Instagram },
  { name: 'WhatsApp', href: links.whatsapp, icon: MessageCircle },
]
const homeNav = ['home', 'about', 'portfolio', 'skills'] as const

export function ExternalLink({ href, className, children, label, magnetic }: { href: string; className?: string; children: ReactNode; label?: string; magnetic?: boolean }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className={className} aria-label={label} data-motion-pointer={magnetic ? 'magnetic' : undefined}>
    {magnetic ? <span className="magnetic-content">{children}</span> : children}
  </a>
}

export function SocialLinks({ t }: { t: Copy }) {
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
    if (event.pointerType !== 'mouse' || !matchMedia('(min-width: 57rem)').matches || !menu.current || menu.current.open) return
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

export function Header({ locale, page, languageHref, t, journeyProgress }: {
  locale: Locale; page: PortfolioPage; languageHref: string; t: Copy;
  journeyProgress?: NonNullable<RouteScreens['journey']>['createJourneyProgress']
}) {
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
  usePortfolioMotion(header, onHome ? setActive : undefined, journeyProgress)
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
              <a href={featuredHref} aria-current={featuredActive ? 'location' : undefined}>{homeText.featuredProjects[locale]}</a>
              <a href={portfolioHref('projects', locale)} aria-current={catalogActive ? 'page' : undefined}>{homeText.projectCatalog[locale]}</a>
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

export function Footer({ page, locale, t, mainHref }: { page: PortfolioPage; locale: Locale; t: Copy; mainHref: string }) {
  const home = portfolioHref('home', locale)
  const servicesPage = portfolioHref('services', locale)
  return (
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
  )
}
