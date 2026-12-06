import { ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, BookOpen, ChevronDown, CodeXml, Compass, Download, Heart, Repeat2, ShieldCheck, Smile, Target } from 'lucide-react'
import type { CSSProperties } from 'react'
import { local } from './commercial'
import { links } from './content'
import type { Locale } from './content'
import { journeyChapters, journeyHero, journeyScenes, journeySteps, journeyValues, journeyTimeline } from './journey-content'
import { JourneyReveal } from './journey-reveal'
import { JourneyCalibration } from './journey-calibration'
import { projects } from './portfolio-projects'
import { portfolioHref } from './site-metadata'

const valueIcons = [BookOpen, ShieldCheck, Smile, Compass, Target, Repeat2]
const firstProject = projects.find(({ slug }) => slug === 'hs-imas')
const number = (index: number) => String(index + 1).padStart(2, '0')

const lastScene = journeyTimeline.at(-1)

function ChapterLinks({ locale }: { locale: Locale }) {
  const path = portfolioHref('journey', locale)
  return <ol>{journeyChapters.map(({ id, label }, index) => <li key={id}>
    <a href={`${path}#${id}`} data-journey-link={id} data-journey-label={label[locale]}><span>{number(index)}</span>{label[locale]}</a>
  </li>)}</ol>
}

function Steps({ items, locale }: { items: readonly ReturnType<typeof local>[]; locale: Locale }) {
  return <ol className="journey-steps">{items.map((item) => <li key={item.pt}>{item[locale]}</li>)}</ol>
}

function ProjectDetails({ locale }: { locale: Locale }) {
  if (!firstProject) return null
  const { slug, publicUrl, demoUrl, technologies, image } = firstProject
  const url = publicUrl ?? demoUrl
  return <div className="journey-project">
    {image && <img className="journey-project-preview" src={image.src} alt={image.alt[locale]} width={image.width} height={image.height} loading="lazy" decoding="async" />}
    <Steps items={journeySteps.project} locale={locale} />
    <ul className="tags" role="list">{technologies.map((tool) => <li key={tool}>{tool}</li>)}</ul>
    <div className="actions">
      {url && <a className="button" href={url} target="_blank" rel="noopener noreferrer">
        {local('Abrir site', 'Open site')[locale]}<ArrowUpRight size={17} aria-hidden="true" />
        <span className="visually-hidden"> ({local('abre em nova aba', 'opens in a new tab')[locale]})</span>
      </a>}
      <a className="button button-primary" href={portfolioHref('project', locale, slug)}>{local('Conhecer o projeto', 'Explore the project')[locale]}<ArrowRight size={17} aria-hidden="true" /></a>
      <a className="text-link" href={`${portfolioHref('project', locale, slug)}#project-perspective`}>{local('Visão comercial', 'Commercial view')[locale]}</a>
      <a className="text-link" href={portfolioHref('project-technical', locale, slug)}>{local('Visão técnica', 'Technical view')[locale]}</a>
    </div>
  </div>
}

function StoryChapter({ chapter, index, locale }: { chapter: typeof journeyChapters[number]; index: number; locale: Locale }) {
  const { id, label, title, paragraphs, quote, scene, layout } = chapter
  const art = scene && journeyScenes[scene]
  const reverse = index % 2 === 1
  return <section id={id} className="journey-chapter" aria-labelledby={`${id}-title`} tabIndex={-1}
    data-journey-chapter data-journey-frame={id} data-journey-growth={id === 'evolucao' || undefined} data-layout={layout}
    data-reverse={reverse} data-scene={scene} data-stage-left={journeyTimeline[index + 1].artLeft || undefined}>
    <div className="journey-chapter-copy">
      <p className="journey-chapter-label"><span>{number(index)}</span>{label[locale]}</p>
      <h2 id={`${id}-title`} aria-label={title[locale]}><JourneyReveal text={title[locale]} /></h2>
      {paragraphs.length > 0 && <div className="journey-prose">{paragraphs.map((paragraph) => <p key={paragraph.pt}>{paragraph[locale]}</p>)}</div>}
      {id === 'rotina' && <ol className="journey-routine">{journeySteps.routine.map(({ time, label }) => <li key={time}><time dateTime={time}>{locale === 'pt' ? time.replace(':', 'h') : time}</time>{label[locale]}</li>)}</ol>}
      {id === 'proposito' && <p className="journey-milestone"><BookOpen size={18} aria-hidden="true" />{local('Engenharia de Software em andamento', 'Software Engineering degree in progress')[locale]}</p>}
    </div>
    {art && <figure className={scene === 'development' ? 'journey-scene' : 'journey-scene journey-cutout'}>
      <img src={`./images/journey/${scene}.webp`} width={art.width ?? 920} height={art.height} alt={art.alt[locale]} loading="lazy" decoding="async" />
      {art.caption && <figcaption>{art.caption[locale]}</figcaption>}
    </figure>}
    {id === 'descoberta' && <ul className="journey-study tags" aria-label={local('Conhecimentos estudados', 'Topics I studied')[locale]}>{['C', 'JavaScript', 'TypeScript', 'React'].map((tool) => <li key={tool}>{tool}</li>)}</ul>}
    {id === 'primeiro-projeto' && <ProjectDetails locale={locale} />}
    {id === 'evolucao' && <Steps locale={locale} items={journeySteps.growth} />}
    {id === 'inteligencia-artificial' && <div className="journey-method">
      <code aria-hidden="true">while (learning) <span>{'{ … }'}</span></code>
      <Steps locale={locale} items={journeySteps.ai} />
    </div>}
    {id === 'valores' && <ul className="journey-values" role="list">{journeyValues.map(({ title, detail }, value) => {
      const Icon = valueIcons[value]
      return <li key={title.pt} data-motion-pointer="spotlight">
        <Icon size={23} aria-hidden="true" /><h3>{title[locale]}</h3><p>{detail[locale]}</p>
      </li>
    })}</ul>}
    {quote && <blockquote className="journey-quote"><JourneyReveal text={quote[locale]} /></blockquote>}
    {id === 'futuro' && <div className="journey-next">
      <Heart size={34} strokeWidth={1.5} aria-hidden="true" />
      <div className="actions">
        <a className="button button-primary" href={portfolioHref('contact', locale)}>{local('Entrar em contato', 'Get in touch')[locale]}<ArrowRight size={17} aria-hidden="true" /></a>
        <a className="button" href={links.resume} download>{local('Baixar currículo', 'Download résumé')[locale]}<Download size={17} aria-hidden="true" /></a>
      </div>
      <div className="actions">
        <a className="text-link" href={portfolioHref('projects', locale)}>{journeyHero.projects[locale]}</a>
        <a className="text-link" href={portfolioHref('services', locale)}>{local('Conhecer meus serviços', 'Explore my services')[locale]}</a>
      </div>
    </div>}
  </section>
}

export function Journey({ locale }: { locale: Locale }) {
  const path = portfolioHref('journey', locale)
  const chapterLabel = local('Capítulos', 'Chapters')[locale]
  const previousLabel = local('Capítulo anterior', 'Previous chapter')[locale]
  const nextLabel = local('Próximo capítulo', 'Next chapter')[locale]
  const title = journeyHero.title.map((line) => line[locale])
  const firstLineWords = title[0].split(/\s+/).length
  const titleWords = title.join(' ').split(/\s+/).length
  return <div className="journey">
    <div className="wrap">
      <nav className="journey-breadcrumb" aria-label={local('Localização no site', 'Breadcrumb')[locale]}>
        <a href={portfolioHref('home', locale)}>{local('Início', 'Home')[locale]}</a><span aria-hidden="true">/</span>
        <span aria-current="page">{journeyHero.label[locale]}</span>
      </nav>
    </div>
    <div className="journey-track" data-journey-track style={{ '--journey-length': lastScene && lastScene.position + lastScene.length } as CSSProperties}>
      {import.meta.env.DEV && typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('journey-debug') && <JourneyCalibration />}
      <div className="journey-markers" data-journey-markers>
        {journeyTimeline.map(({ id, position }) => <div key={id} data-journey-marker={id} style={{ '--journey-position': position } as CSSProperties} />)}
      </div>
      <div className="journey-stage" data-journey-stage data-ambient data-motion-pointer="journey">
        <div className="journey-atmosphere" aria-hidden="true">
          <div className="journey-environment">
            <i className="journey-orbit-plane" data-journey-plane />
            <i className="journey-orbit-plane" data-journey-plane />
            <i className="journey-dust-plane" data-journey-plane><b /><b /><b /></i>
            <i className="journey-dust-plane" data-journey-plane><b /><b /><b /></i>
          </div>
        </div>
        <div className="journey-body wrap" data-journey-body>
          <div className="journey-rail">
            <button className="journey-reading" type="button" data-journey-reading hidden aria-pressed="false">
              <BookOpen size={17} aria-hidden="true" />{local('Modo leitura', 'Reading mode')[locale]}
            </button>
            <nav className="journey-index" aria-label={chapterLabel}>
              <p><a className="journey-index-home" href={`${path}#abertura`} data-journey-link="abertura" data-journey-label={journeyHero.label[locale]}>{journeyHero.label[locale]}</a></p>
              <ChapterLinks locale={locale} />
            </nav>
            <details className="journey-mobile-index" onClick={(event) => {
              if (event.target instanceof Element && event.target.closest('a')) event.currentTarget.open = false
            }}>
              <summary><span>{chapterLabel}<span data-journey-current /></span><ChevronDown size={19} aria-hidden="true" /></summary>
              <nav aria-label={chapterLabel}><ChapterLinks locale={locale} /></nav>
            </details>
            <div className="journey-controls" role="group" aria-label={chapterLabel}>
              <button type="button" data-journey-step="-1" aria-label={previousLabel} title={previousLabel} disabled><ArrowUp size={17} aria-hidden="true" /></button>
              <span className="journey-count" data-journey-current-count aria-hidden="true">00 / {journeyChapters.length}</span>
              <button type="button" data-journey-step="1" aria-label={nextLabel} title={nextLabel}
                data-next-label={nextLabel} data-footer-label={local('Ir para o rodapé', 'Go to the footer')[locale]}><ArrowDown size={17} aria-hidden="true" /></button>
            </div>
            <p className="visually-hidden" data-journey-announcement role="status" />
          </div>
          <div className="journey-composition"><div className="journey-chapters">
            {journeyChapters.map((chapter, index) => <StoryChapter key={chapter.id} chapter={chapter} index={index} locale={locale} />)}
          </div></div>
        </div>
      </div>
    </div>
  </div>
}
