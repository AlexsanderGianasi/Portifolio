import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, PointerEvent, ReactNode } from 'react'
import { ArrowRight, ArrowUpRight, Layers3, RotateCcw } from 'lucide-react'
import { local } from './commercial'
import type { Copy, Locale } from './content'
import { projectKinds, projectStages, projectStatus } from './portfolio-projects'
import type { Project } from './portfolio-projects'
import { learnAboutProject, openProject, ProjectIllustration } from './project-presentation'
import { portfolioHref } from './site-metadata'
import './project-showcase.css'

const hoverDelay = 260
const controls = 'a, button, input, select, textarea'

export function projectTransitionNames(slug: string): CSSProperties {
  return { '--project-cover-transition': 'showcase-cover-' + slug, '--project-title-transition': 'showcase-title-' + slug } as CSSProperties
}

export function projectGlassStyle({ showcase }: Project): CSSProperties {
  return {
    '--glass-color': showcase?.tint,
    '--glass-art-position': showcase?.position,
    '--glass-primary': showcase?.glass?.primary,
    '--glass-secondary': showcase?.glass?.secondary,
    '--glass-highlight': showcase?.glass?.highlight,
  } as CSSProperties
}

export function reflectOnControl(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== 'mouse') return
  const control = event.currentTarget
  const box = control.getBoundingClientRect()
  control.style.setProperty('--glass-button-x', `${(event.clientX - box.left) / box.width * 100}%`)
  control.style.setProperty('--glass-button-y', `${(event.clientY - box.top) / box.height * 100}%`)
}

export function GlassFlipCard({ title, locale, frontLabel, className, style, slug, front, back }: {
  title: string; locale: Locale; frontLabel: string; className?: string; style?: CSSProperties; slug?: string;
  front: ReactNode; back: ReactNode
}) {
  const [flipped, setFlipped] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  const flippedByHover = useRef(false)
  const faceControl = useRef<HTMLButtonElement>(null)
  const restoreControlFocus = useRef(false)
  const filterId = useId()
  const cancelHover = () => window.clearTimeout(timer.current)
  const toggle = (moveFocus: boolean) => {
    cancelHover()
    flippedByHover.current = false
    restoreControlFocus.current = moveFocus
    setFlipped(value => !value)
  }

  useEffect(() => () => window.clearTimeout(timer.current), [])
  useLayoutEffect(() => {
    if (restoreControlFocus.current) {
      restoreControlFocus.current = false
      faceControl.current?.focus({ preventScroll: true })
    }
  }, [flipped])

  function illuminate(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const card = event.currentTarget
    const box = card.getBoundingClientRect()
    const x = (event.clientX - box.left) / box.width
    const y = (event.clientY - box.top) / box.height
    card.style.setProperty('--glass-x', (x * 100) + '%')
    card.style.setProperty('--glass-y', (y * 100) + '%')
    if (event.target instanceof Element && event.target.closest(controls)) return
    card.style.setProperty('--glass-tilt-x', ((.5 - y) * 6) + 'deg')
    card.style.setProperty('--glass-tilt-y', ((x - .5) * 6) + 'deg')
  }

  const optics = <>
    <span className="showcase-glint" aria-hidden="true" />
    <span className="showcase-lens" aria-hidden="true" style={{ filter: `url("#${filterId}")` }} />
  </>
  const flipControl = (back: boolean) => {
    const hint = back ? local('Voltar à frente', 'Show front')[locale] : local('Ver o verso', 'Show back')[locale]
    const label = back ? hint : frontLabel
    const Icon = back ? RotateCcw : Layers3
    return <button className="showcase-flip icon-button liquid-glass-button" type="button"
      ref={flipped === back ? faceControl : undefined} onPointerMove={reflectOnControl}
      aria-label={label + ' · ' + title} title={hint} onClick={() => toggle(true)}>
      <Icon size={19} aria-hidden="true" />
    </button>
  }

  return <article className={'project-card showcase-card ' + (className ?? '')} aria-label={title}
    data-flipped={flipped} data-showcase-slug={slug} style={style}
    onPointerMove={illuminate}
    onPointerEnter={event => {
      const card = event.currentTarget
      if (flipped || card.hasAttribute('data-project-origin') || event.target instanceof Element && event.target.closest(controls)) return
      if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
      timer.current = window.setTimeout(() => {
        if (!card.querySelector('.showcase-actions:hover, .showcase-flip:hover, :focus-visible')) {
          flippedByHover.current = true
          setFlipped(true)
        }
      }, hoverDelay)
    }}
    onPointerLeave={event => {
      cancelHover()
      if (flippedByHover.current && event.pointerType === 'mouse' &&
        !event.currentTarget.hasAttribute('data-project-origin') && !event.currentTarget.querySelector(':focus-visible')) {
        flippedByHover.current = false
        setFlipped(false)
      }
    }}
    onFocusCapture={cancelHover} onClickCapture={cancelHover}
    onPointerOver={event => {
      if (event.target instanceof Element && event.target.closest(controls)) cancelHover()
    }}
    onClick={event => {
      if (event.target instanceof Element && !event.target.closest(controls)) {
        toggle(event.currentTarget.contains(document.activeElement))
      }
    }}>
    <svg className="showcase-optics" aria-hidden="true" width="0" height="0">
      <filter id={filterId}>
        <feTurbulence type="fractalNoise" baseFrequency=".015 .041" numOctaves="1" seed="4" result="refraction" />
        <feDisplacementMap in="SourceGraphic" in2="refraction" scale="6" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
    <div className="showcase-tilt">
      <div className="showcase-rotator">
        <div className="showcase-face showcase-front" inert={flipped} aria-hidden={flipped}>
          {optics}{flipControl(false)}{front}
        </div>
        <div className="showcase-face showcase-back" inert={!flipped} aria-hidden={!flipped}>
          {optics}{flipControl(true)}{back}
        </div>
      </div>
    </div>
  </article>
}

export function LiquidGlassProjectCard({ project, locale, t, onExpand }: {
  project: Project; locale: Locale; t: Copy; onExpand?: (project: Project, opener: HTMLAnchorElement) => void
}) {
  const details = portfolioHref('project', locale, project.slug)
  const image = project.showcase?.image ?? project.image
  const landscape = image && image.width > image.height
  const demo = project.publicUrl ?? project.demoUrl
  const localDemo = demo && !project.publicUrl && !/^https?:\/\//i.test(demo)
  const demoLabel = localDemo ? local('Abrir demonstração', 'Open demo')[locale] : openProject[locale]
  const more = <a className="button liquid-glass-button" data-glass-primary href={details} aria-haspopup={onExpand ? 'dialog' : undefined} aria-label={learnAboutProject[locale] + ' · ' + project.title}
    onPointerMove={reflectOnControl}
    onClick={event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      if (onExpand) {
        event.preventDefault()
        onExpand(project, event.currentTarget)
        return
      }
      try { sessionStorage.setItem('portfolio-project-position-' + locale, String(window.scrollY)) } catch { /* Native history still works. */ }
    }}>
    {learnAboutProject[locale]} <ArrowRight size={16} aria-hidden="true" />
  </a>
  const openDemo = demo && <a className="button liquid-glass-button" href={demo} target="_blank" rel="noopener noreferrer"
    onPointerMove={reflectOnControl}
    aria-label={`${demoLabel} · ${project.title} (${t.newTab})`}>
    {demoLabel}<ArrowUpRight size={16} aria-hidden="true" />
  </a>
  const artwork = <div className="showcase-cover" data-landscape={landscape || undefined}
    style={landscape ? { '--glass-art-ratio': image.width / image.height } as CSSProperties : undefined}>
    {image && landscape && <img className="showcase-cover-fill" src={image.src} alt="" width={image.width} height={image.height} loading="lazy" decoding="async" />}
    <div className="showcase-cover-image"><ProjectIllustration image={image} locale={locale} /></div>
  </div>
  return <GlassFlipCard title={project.title} locale={locale} frontLabel={local('Detalhes técnicos', 'Technical details')[locale]} slug={project.slug}
    style={{ ...projectTransitionNames(project.slug), ...projectGlassStyle(project) }}
    front={<>{artwork}
          <span className={`project-status showcase-status status-${project.status}`}>{projectStatus[project.status][locale]}</span>
          <div className="showcase-copy">
            <h3>{project.title}</h3>
            <p>{project.category[locale]}</p>
            <div className="showcase-actions">{openDemo}{more}</div>
          </div>
    </>}
    back={<>{artwork}
          <div className="showcase-copy">
            <p className="showcase-category">{projectStages[project.stage][locale]}</p>
            <p className="showcase-back-title">{project.title}</p>
            <p>{projectKinds[project.kind][locale]}</p>
            <ul className="tags" role="list">{project.technologies.slice(0, 3).map(tool => <li key={tool}>{tool}</li>)}</ul>
            <p>{project.showcase?.summary?.[locale] ?? project.description[locale]}</p>
            {project.features?.[locale].length ? <ul className="showcase-features">{project.features[locale].slice(0, 2).map(feature => <li key={feature}>{feature}</li>)}</ul> : null}
            <div className="showcase-actions">{openDemo}{more}</div>
          </div>
    </>}
  />
}
