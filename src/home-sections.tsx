import { ArrowRight, CalendarDays, CodeXml, Database, Layers3, Monitor, Sparkles, Target, Zap } from 'lucide-react'
import { local } from './commercial'
import { technologies } from './content'
import type { Locale } from './content'
import { homeContent as text, indicators, pillars, skillGroups, technologyIcons } from './home-content'
import { LogoLoop } from './logo-loop'
import { portfolioHref } from './site-metadata'

const skillIcons = [Monitor, Database, Zap, Layers3]
const pillarIcons = [CodeXml, Layers3, Target]
const indicatorIcons = [CalendarDays, CodeXml, Layers3, Target]
const loopTools = [...technologies, { name: 'Next.js', icon: CodeXml }, { name: 'Node.js', icon: Layers3 }, { name: 'PostgreSQL', icon: Database }, { name: 'Docker', icon: Layers3 }, { name: 'Tailwind CSS', icon: CodeXml }, { name: 'C', icon: CodeXml }]
const technologyLogos = loopTools.map(({ name, icon: Icon }) => ({
  title: name,
  node: technologyIcons[name]
    ? <img src={`./icons/technologies/${technologyIcons[name]}.svg`} data-brand={technologyIcons[name]} width={24} height={24} alt="" decoding="async" draggable={false} />
    : <Icon size={24} />,
}))

export function TechnologyLoop({ locale }: { locale: Locale }) {
  return (
    <section className="wrap logo-loop" aria-label={locale === 'pt' ? 'Tecnologias' : 'Technologies'}>
      <LogoLoop logos={technologyLogos} ariaLabel={locale === 'pt' ? 'Lista de tecnologias' : 'Technology list'} controlsHint={text.loopControls[locale]} />
    </section>
  )
}

export function AboutHighlights({ locale }: { locale: Locale }) {
  return <ul className="about-highlights" role="list">
    {pillars.map(({ title, body }, i) => {
      const Icon = pillarIcons[i]
      return <li key={title.pt} data-scroll-reveal="quiet" data-reveal-stagger><span className="feature-icon"><Icon size={20} /></span><div><strong>{title[locale]}</strong><p>{body[locale]}</p></div></li>
    })}
  </ul>
}

export function Skills({ locale, links = false }: { locale: Locale; links?: boolean }) {
  return <section className="wrap skills-section" id="skills" aria-labelledby="skills-title" tabIndex={-1}>
    <div className="section-heading" data-scroll-reveal="quiet">
      <h2 id="skills-title">{text.skillsTitle[locale]}<Sparkles className="heading-sparkle" size={22} aria-hidden="true" /></h2>
      <p>{text.skillsIntro[locale]}</p>
    </div>
    <div className="capabilities">
      {skillGroups.map(({ title, body, tools, learning }, i) => {
        const Icon = skillIcons[i]
        return <article className="capability" key={title.pt} data-scroll-reveal="" data-reveal-stagger data-motion-pointer="spotlight">
          <Icon size={25} aria-hidden="true" /><h3>{title[locale]}</h3><p>{body[locale]}</p>
          <p className="skill-label"><strong>{text.tools[locale]}</strong></p>
          <ul className="tags" aria-label={text.tools[locale]} role="list">{tools.map((tool) => <li key={tool}>{tool}</li>)}</ul>
          <p className="learning"><strong>{text.learning[locale]}</strong><span>{learning.join(' · ')}</span></p>
        </article>
      })}
    </div>
    {links && <div className="home-skills-more" data-scroll-reveal="quiet">
      <p>{text.skillsMore[locale]}</p>
      <div className="actions">
        <a className="button button-primary" href={portfolioHref('skills', locale)}>{local('Explorar minhas Hard Skills', 'Explore my Hard Skills')[locale]}<ArrowRight size={16} aria-hidden="true" /></a>
        <a className="button" href={portfolioHref('skills-soft', locale)}>{local('Conhecer minhas Soft Skills', 'Discover my Soft Skills')[locale]}<ArrowRight size={16} aria-hidden="true" /></a>
      </div>
    </div>}
  </section>
}

export function Indicators({ locale }: { locale: Locale }) {
  return <ul className="wrap indicators" role="list">
    {indicators.map(({ title, detail }, i) => {
      const Icon = indicatorIcons[i]
      return <li key={title.pt} data-scroll-reveal="quiet" data-reveal-stagger><Icon size={29} aria-hidden="true" /><div><strong>{title[locale]}</strong><span>{detail[locale]}</span></div></li>
    })}
  </ul>
}
