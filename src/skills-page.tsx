import './skills-page.css'
import {
  ArrowDown, ArrowRight, ArrowUpRight, BookOpen, Bot, CheckCircle2, ChevronDown, CodeXml, Compass,
  Database, Download, Fingerprint, HeartHandshake, Layers3, Mail, Monitor, Search, ShieldCheck, Sparkles, Target, Terminal, Workflow,
} from 'lucide-react'
import { local } from './commercial'
import { links, portrait } from './content'
import type { Copy, Locale } from './content'
import { technologyIcons } from './home-content'
import { journeySteps, journeyValues } from './journey-content'
import { projectStages, projectStatus } from './portfolio-projects'
import { aiIllustration } from './profile'
import { portfolioHref } from './site-metadata'
import { aiChapter, learningRoadmap, skillLevel, softSkills, technicalEvidence, technologyGroups, valuesQuote } from './skills-content'
import type { Technology } from './skills-content'

export type SkillsView = 'skills' | 'skills-soft'
type SkillPageProps = { locale: Locale; t: Copy; view: SkillsView; onViewChange: (view: SkillsView, href: string) => void }
type ViewLinksProps = Pick<SkillPageProps, 'locale' | 'view' | 'onViewChange'>

const views = [
  {
    id: 'skills', name: 'Hard Skills', icon: CodeXml,
    title: local('Competências técnicas', 'Technical skills'),
    description: local('Conhecimentos, tecnologias e ferramentas que utilizo para desenvolver soluções digitais.', 'The knowledge, technologies, and tools I use to build digital solutions.'),
  },
  {
    id: 'skills-soft', name: 'Soft Skills', icon: HeartHandshake,
    title: local('Competências comportamentais', 'Interpersonal skills'),
    description: local('Os princípios e comportamentos que orientam minha forma de aprender, trabalhar e enfrentar desafios.', 'The principles and behaviors that guide how I learn, work, and take on challenges.'),
  },
] as const

const groupIcons = { frontend: Monitor, backend: Database, tooling: Terminal, ai: Bot, fundamentals: BookOpen }
const softIcons = [Search, Compass, Target, BookOpen, Workflow, Layers3, ShieldCheck, Mail, Fingerprint, CheckCircle2]
const journeyHref = (locale: Locale, chapter?: string) => portfolioHref('journey', locale) + (chapter ? `#${chapter}` : '')
const plainClick = (event: React.MouseEvent) => event.button === 0 && !event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey

function SkillsHero({ locale, onViewChange }: ViewLinksProps) {
  return <section className="wrap skills-hero" aria-labelledby="competencies-title" data-motion-pointer="hero" data-ambient>
    <div className="skills-hero-copy" data-scroll-reveal="hero">
      <p className="skills-page-label"><Sparkles size={15} aria-hidden="true" />{local('Minhas competências', 'My skills')[locale]}</p>
      <h1 id="competencies-title">{local('Conhecimento que se transforma em soluções.', 'Knowledge put to work.')[locale]}</h1>
      <p>{local('Combino conhecimento técnico, curiosidade, aprendizado contínuo e responsabilidade para desenvolver soluções digitais e evoluir constantemente como profissional.', 'I combine technical skills, curiosity, continuous learning, and responsibility to build digital solutions and keep growing as a developer.')[locale]}</p>
      <div className="actions">
        {views.map(({ id }, index) => {
          const href = portfolioHref(id, locale)
          return <a key={id} className={`button${index === 0 ? ' button-primary' : ''}`} href={href} onClick={event => {
            if (!plainClick(event)) return
            event.preventDefault()
            onViewChange(id, href)
            const tab = document.getElementById(`tab-${id}`)
            tab?.focus({ preventScroll: true })
            document.getElementById('skills-perspectives')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
          }}>{index === 0 ? local('Explorar Hard Skills', 'Explore Hard Skills')[locale] : local('Conhecer Soft Skills', 'Discover Soft Skills')[locale]}<ArrowDown size={17} aria-hidden="true" /></a>
        })}
      </div>
    </div>
    <figure className="skills-hero-art" aria-hidden="true" data-scroll-reveal="hero">
      <span className="skills-hero-decoration"><span className="skills-hero-orbit" /></span>
      <span className="skills-hero-tile skills-hero-tile-code"><CodeXml size={32} /></span>
      <span className="skills-hero-tile skills-hero-tile-flow"><Workflow size={24} /></span>
      <img src={portrait.src} srcSet={portrait.srcSet} sizes="(max-width: 42rem) 80vw, 41vw" alt="" width={portrait.width} height={portrait.height} fetchPriority="high" decoding="async" />
    </figure>
  </section>
}

function ViewSwitcher({ locale, view, onViewChange }: ViewLinksProps) {
  return <div className="wrap skills-switcher-wrap" id="skills-perspectives">
    <div className="skills-switcher" role="tablist" aria-label={local('Perspectivas de habilidades', 'Skill perspectives')[locale]} onKeyDown={event => {
      const tabs = Array.from(event.currentTarget.querySelectorAll<HTMLAnchorElement>('[role="tab"]'))
      const current = tabs.findIndex(tab => tab === event.target)
      if (current === -1 || !['ArrowLeft', 'ArrowRight', 'Home', 'End', ' '].includes(event.key)) return
      event.preventDefault()
      const index = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : event.key === ' ' ? current : (current + 1) % tabs.length
      tabs[index]?.focus()
      tabs[index]?.click()
    }}>
      {views.map(({ id, name, icon: Icon }) => <a key={id} id={`tab-${id}`} role="tab" href={portfolioHref(id, locale)} aria-controls="skills-panel"
        aria-selected={id === view} tabIndex={view === id ? 0 : -1} onClick={event => {
          if (!plainClick(event)) return
          event.preventDefault()
          onViewChange(id, event.currentTarget.href)
        }}><Icon size={19} aria-hidden="true" />{name}</a>)}
    </div>
  </div>
}

function TechnologyCard({ technology, locale, category }: { technology: Technology; locale: Locale; category: (typeof technologyGroups)[number] }) {
  const { name, level, deepening, note } = technology
  const examples = technicalEvidence.filter(project => project.technologies.includes(name))
  const file = technologyIcons[name]
  const Icon = groupIcons[category.id]
  const label = name === 'Lógica de programação' && locale === 'en' ? 'Programming logic' : name
  const heading = <>
    {file ? <img src={`./icons/technologies/${file}.svg`} data-brand={file} width={22} height={22} alt="" loading="lazy" /> : <Icon size={22} aria-hidden="true" />}
    <span><strong>{label}</strong><span className="technology-level" data-level={level}>{skillLevel[level][locale]}</span></span>
  </>
  if (!examples.length && !note && !deepening) return <li className="technology-row"><div className="technology-label">{heading}</div></li>
  return <li className="technology-row">
    <details name={`technologies-${category.id}`}>
      <summary className="technology-label">{heading}<ChevronDown className="technology-arrow" size={17} aria-hidden="true" /></summary>
      <div className="technology-notes">
        {note && <p>{note[locale]}</p>}
        {deepening && <p className="technology-level" data-level="deepening">{skillLevel.deepening[locale]}</p>}
        {examples.map(project => {
          const usage = project.stack?.flatMap(group => group.tools).find(tool => tool.name === name)?.usage
          return <div key={project.slug}>
            <a href={portfolioHref('project-technical', locale, project.slug)} className="text-link">{project.title}<ArrowUpRight size={14} aria-hidden="true" /></a>
            {usage && <p>{usage[locale]}</p>}
          </div>
        })}
      </div>
    </details>
  </li>
}

function TechnicalBento({ locale }: { locale: Locale }) {
  return <div className="technical-bento">
    {technologyGroups.map(category => {
      const Icon = groupIcons[category.id]
      return <section key={category.id} className="skills-glass tech-category" data-category={category.id} data-motion-pointer="spotlight"
        aria-labelledby={`category-${category.id}`}>
        <div className="skills-card-title"><span className="skills-cube"><Icon size={25} aria-hidden="true" /></span><h3 id={`category-${category.id}`}>{category.title[locale]}</h3></div>
        <p>{category.intro[locale]}</p>
        <ul className="technology-list" aria-label={category.title[locale]}>{category.technologies.map(technology => <TechnologyCard key={technology.name} technology={technology} category={category} locale={locale} />)}</ul>
      </section>
    })}
  </div>
}

function ProjectEvidence({ locale }: { locale: Locale }) {
  return <section className="skills-section-group" aria-labelledby="skills-evidence" data-scroll-reveal="quiet">
    <h3 id="skills-evidence">{local('Conhecimento aplicado em projetos', 'Skills in practice')[locale]}</h3>
    <p>{local('Abra a visão técnica para ver como as decisões de desenvolvimento se traduzem em cada projeto.', 'Open a technical case study to see how development choices shaped each project.')[locale]}</p>
    <div className="skills-evidence-grid">
      {technicalEvidence.map(project => <article key={project.slug} className="skills-glass skills-evidence-card">
        {project.image && <img src={project.image.src} alt="" width={project.image.width} height={project.image.height} loading="lazy" decoding="async" />}
        <div>
          <p className="skills-evidence-status">{project.stage === 'demo' ? projectStages.demo[locale] : projectStatus[project.status][locale]}</p>
          <h4>{project.title}</h4>
          <ul className="tags" aria-label={local('Tecnologias utilizadas', 'Technologies used')[locale]}>{project.technologies.map(name => <li key={name}>{name}</li>)}</ul>
          <a className="text-link" href={portfolioHref('project-technical', locale, project.slug)} aria-label={`${local('Ver estudo técnico', 'View technical case study')[locale]} · ${project.title}`}>
            {local('Ver estudo técnico', 'View technical case study')[locale]}<ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
      </article>)}
    </div>
  </section>
}

function HardSkills({ locale }: { locale: Locale }) {
  return <>
    <TechnicalBento locale={locale} />
    <ProjectEvidence locale={locale} />
    {aiChapter && <section className="skills-section-group skills-ai" aria-labelledby="skills-ai" data-scroll-reveal="quiet">
      <div className="skills-glass skills-ai-scene">
        <div>
          <h3 id="skills-ai">{local('Como uso IA para desenvolver e aprender', 'How I use AI to build and learn')[locale]}</h3>
          {aiChapter.paragraphs.map(paragraph => <p key={paragraph.pt}>{paragraph[locale]}</p>)}
          <a className="text-link" href={journeyHref(locale, aiChapter.id)}>{local('Ler este capítulo', 'Read this chapter')[locale]}<ArrowRight size={16} aria-hidden="true" /></a>
        </div>
        <img src={aiIllustration.src} srcSet={aiIllustration.srcSet} sizes="(max-width: 47rem) 90vw, min(45vw, 560px)"
          alt="" width={aiIllustration.width} height={aiIllustration.height} loading="lazy" decoding="async" />
      </div>
      <ol className="skills-ai-flow">{journeySteps.ai.map(step => <li key={step.pt}>{step[locale]}</li>)}</ol>
    </section>}
    <section className="skills-section-group skills-roadmap" aria-labelledby="skills-roadmap" data-scroll-reveal="quiet">
      <h3 id="skills-roadmap">{local('Sempre existe um próximo passo.', 'There’s always a next step.')[locale]}</h3>
      <ol>{learningRoadmap.map(step => <li key={step.title.pt}>
        <p>{step.status[locale]}</p><h4>{step.title[locale]}</h4><p>{step.text[locale]}</p>
      </li>)}</ol>
    </section>
  </>
}

function SoftSkills({ locale }: { locale: Locale }) {
  return <>
    <div className="soft-bento">
      {softSkills.map((skill, index) => {
        const Icon = softIcons[index] ?? Compass
        return <article key={skill.id} className="skills-glass soft-skill" data-skill={skill.id} data-motion-pointer="spotlight">
          <div>
            <div className="skills-card-title"><span className="skills-cube"><Icon size={23} aria-hidden="true" /></span><h3>{skill.title[locale]}</h3></div>
            <p className="soft-skill-summary">{skill.summary[locale]}</p>
            {skill.evidence && <p>{skill.evidence[locale]}</p>}
            <a className="text-link" href={journeyHref(locale, skill.chapter)} aria-label={`${local('Ler na trajetória', 'Read in my journey')[locale]} · ${skill.title[locale]}`}>
              {local('Ler na trajetória', 'Read in my journey')[locale]}<ArrowRight size={15} aria-hidden="true" />
            </a>
          </div>
          {skill.id === 'curiosity' && <img src="./images/journey/minecraft.webp" width={1200} height={895} alt="" loading="lazy" decoding="async" />}
        </article>
      })}
    </div>
    <section className="skills-section-group skills-values" aria-labelledby="skills-values" data-scroll-reveal="quiet">
      <div className="skills-values-lead">
        <h3 id="skills-values">{local('Princípios que guiam meu trabalho', 'Principles that guide my work')[locale]}</h3>
        {valuesQuote && <blockquote>“{valuesQuote[locale]}”</blockquote>}
        <a className="text-link" href={journeyHref(locale, 'valores')}>{local('Conhecer minha trajetória', 'Explore my journey')[locale]}<ArrowRight size={16} aria-hidden="true" /></a>
      </div>
      <dl>{journeyValues.map(value => <div key={value.title.pt}><dt>{value.title[locale]}</dt><dd>{value.detail[locale]}</dd></div>)}</dl>
    </section>
  </>
}

function SkillsContact({ locale, t }: Pick<SkillPageProps, 'locale' | 't'>) {
  return <section className="wrap skills-contact" aria-labelledby="skills-contact" data-scroll-reveal="cta" data-ambient>
    <div>
      <h2 id="skills-contact">{local('Conhecimento, dedicação e vontade de evoluir.', 'Knowledge, dedication, and room to grow.')[locale]}</h2>
      <p>{local('Estou aberto a novas oportunidades profissionais, projetos e desafios que me permitam aplicar meus conhecimentos e continuar evoluindo como desenvolvedor.', 'I’m open to professional opportunities and projects where I can apply what I know and keep growing as a developer.')[locale]}</p>
    </div>
    <div className="skills-contact-actions">
      <div className="actions">
        <a className="button button-primary" href={links.resume} download><Download size={17} aria-hidden="true" />{t.download}</a>
        <a className="button" href={portfolioHref('contact', locale)}>{local('Entrar em contato', 'Get in touch')[locale]}<ArrowRight size={17} aria-hidden="true" /></a>
      </div>
      <div className="actions">
        <a className="text-link" href={portfolioHref('projects', locale)}>{local('Conhecer meus projetos', 'Explore my projects')[locale]}<ArrowUpRight size={15} aria-hidden="true" /></a>
        <a className="text-link" href={journeyHref(locale)}>{local('Conhecer minha trajetória', 'Explore my journey')[locale]}<ArrowUpRight size={15} aria-hidden="true" /></a>
      </div>
    </div>
  </section>
}

export function SkillsPage({ locale, t, view, onViewChange }: SkillPageProps) {
  const current = views[view === 'skills' ? 0 : 1]
  return <div className="skills-page" data-skill-view={view}>
    <SkillsHero locale={locale} view={view} onViewChange={onViewChange} />
    <ViewSwitcher locale={locale} view={view} onViewChange={onViewChange} />
    <div className="wrap skills-panel" id="skills-panel" role="tabpanel" aria-labelledby={`tab-${view}`} tabIndex={0}>
      <header className="skills-panel-heading"><h2>{current.title[locale]}</h2><p>{current.description[locale]}</p></header>
      {view === 'skills' ? <HardSkills locale={locale} /> : <SoftSkills locale={locale} />}
    </div>
    <SkillsContact locale={locale} t={t} />
  </div>
}
