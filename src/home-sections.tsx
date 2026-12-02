import { useState } from 'react'
import { CalendarDays, CodeXml, Database, Layers3, Monitor, Pause, Play, Sparkles, Target, Zap } from 'lucide-react'
import { technologies } from './content'
import type { Locale } from './content'
import { homeContent as text, indicators, pillars, skillGroups } from './home-content'
import { LogoLoop } from './logo-loop'

const skillIcons = [Monitor, Database, Zap, Layers3]
const pillarIcons = [CodeXml, Layers3, Target]
const indicatorIcons = [CalendarDays, CodeXml, Layers3, Target]
const loopTools = [...technologies, { name: 'Next.js', icon: CodeXml }, { name: 'Node.js', icon: Layers3 }, { name: 'PostgreSQL', icon: Database }, { name: 'Docker', icon: Layers3 }, { name: 'Tailwind CSS', icon: CodeXml }, { name: 'C', icon: CodeXml }]
const brandIcons: Record<string, string> = {
  HTML: 'html5', CSS: 'css', JavaScript: 'javascript', TypeScript: 'typescript', React: 'react',
  'Next.js': 'nextdotjs', 'Node.js': 'nodedotjs', 'Tailwind CSS': 'tailwindcss', Python: 'python',
  C: 'c', PostgreSQL: 'postgresql', Git: 'git', GitHub: 'github', Docker: 'docker', Figma: 'figma',
}

const technologyLogos = loopTools.map(({ name, icon: Icon }) => ({
  title: name,
  node: brandIcons[name]
    ? <img src={`./icons/technologies/${brandIcons[name]}.svg`} data-brand={brandIcons[name]} width={24} height={24} alt="" decoding="async" draggable={false} />
    : <Icon size={24} />,
}))

export function TechnologyLoop({ locale }: { locale: Locale }) {
  const [paused, setPaused] = useState(false)
  return (
    <section className="wrap logo-loop" aria-label={locale === 'pt' ? 'Tecnologias' : 'Technologies'} data-paused={paused}>
      <LogoLoop logos={technologyLogos} paused={paused} ariaLabel={locale === 'pt' ? 'Lista de tecnologias' : 'Technology list'} />
      <button type="button" className="icon-button logo-loop-control" aria-label={(paused ? text.play : text.pause)[locale]} onClick={() => setPaused(!paused)}>
        {paused ? <Play size={16} /> : <Pause size={16} />}
      </button>
    </section>
  )
}

export function AboutHighlights({ locale }: { locale: Locale }) {
  return <ul className="about-highlights" role="list">
    {pillars.map(({ title, body }, i) => {
      const Icon = pillarIcons[i]
      return <li key={title.pt}><span className="feature-icon"><Icon size={20} /></span><div><strong>{title[locale]}</strong><p>{body[locale]}</p></div></li>
    })}
  </ul>
}

export function Skills({ locale }: { locale: Locale }) {
  return <section className="wrap skills-section" id="skills" aria-labelledby="skills-title" tabIndex={-1} data-reveal>
    <div className="section-heading">
      <h2 id="skills-title">{text.skillsTitle[locale]}<Sparkles className="heading-sparkle" size={22} aria-hidden="true" /></h2>
      <p>{text.skillsIntro[locale]}</p>
    </div>
    <div className="capabilities">
      {skillGroups.map(({ title, body, tools, learning }, i) => {
        const Icon = skillIcons[i]
        return <article className="capability" key={title.pt} data-motion-pointer="spotlight">
          <Icon size={25} aria-hidden="true" /><h3>{title[locale]}</h3><p>{body[locale]}</p>
          <p className="skill-label"><strong>{text.tools[locale]}</strong></p>
          <ul className="tags" aria-label={text.tools[locale]} role="list">{tools.map((tool) => <li key={tool}>{tool}</li>)}</ul>
          <p className="learning"><strong>{text.learning[locale]}</strong><span>{learning.join(' · ')}</span></p>
        </article>
      })}
    </div>
  </section>
}

export function Indicators({ locale }: { locale: Locale }) {
  return <ul className="wrap indicators" role="list" data-reveal>
    {indicators.map(({ title, detail }, i) => {
      const Icon = indicatorIcons[i]
      return <li key={title.pt}><Icon size={29} aria-hidden="true" /><div><strong>{title[locale]}</strong><span>{detail[locale]}</span></div></li>
    })}
  </ul>
}
