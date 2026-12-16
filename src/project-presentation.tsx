import { useEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Atom, BriefcaseBusiness, Check, CodeXml, ImageOff, Layers3, Monitor, Palette, PanelTop, Route, Smartphone, X, Zap, ZoomIn, ZoomOut } from 'lucide-react'
import { local } from './commercial'
import type { Locale } from './content'
import type { Project, ProjectImage, ProjectSection } from './portfolio-projects'
import { portfolioHref } from './site-metadata'
import { ThreeBodyLoader } from './loading-screen'

export const openProject = local('Abrir site', 'Open site')
export const learnAboutProject = local('Ver estudo de caso', 'View case study')
export const missingDemo = local('Demonstração indisponível', 'Demo unavailable')

export function ProjectIllustration({ image, locale, eager = false }: { image?: ProjectImage; locale: Locale; eager?: boolean }) {
  if (!image) return <span className="project-placeholder"><ImageOff size={32} aria-hidden="true" />
    {local('Imagem ainda indisponível', 'Image not yet available')[locale]}</span>
  return <img src={image.src} alt={image.alt[locale]} width={image.width} height={image.height} loading={eager ? 'eager' : 'lazy'} decoding="async" />
}

function moveCaseLight(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const box = event.currentTarget.getBoundingClientRect()
  event.currentTarget.style.setProperty('--case-light-x', `${(event.clientX - box.left) / box.width * 100}%`)
  event.currentTarget.style.setProperty('--case-light-y', `${(event.clientY - box.top) / box.height * 100}%`)
}

function mobilePreviewUrl(project: Project) {
  return project.published && project.showcase?.interactiveMobile ? project.publicUrl ?? project.demoUrl : undefined
}

function MobileProjectPreview({ image, locale, title, url }: { image?: ProjectImage; locale: Locale; title: string; url: string }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const externalLink = useRef<HTMLAnchorElement>(null)
  const frameKeys = useRef<AbortController | null>(null)
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const label = local('Versão mobile interativa', 'Interactive mobile preview')[locale]
  const action = local('Interagir', 'Try it')[locale]

  useEffect(() => {
    const modal = dialog.current
    if (!open || !modal) return
    // WebKit can focus controls in the parent dialog while this dialog is modal.
    const keepFocusInside = (event: FocusEvent) => {
      if (modal.open && event.target instanceof Node && !modal.contains(event.target)) {
        closeButton.current?.focus({ preventScroll: true })
      }
    }
    const owner = modal.ownerDocument
    owner.addEventListener('focusin', keepFocusInside, true)
    return () => owner.removeEventListener('focusin', keepFocusInside, true)
  }, [open])

  return <>
    <button type="button" ref={trigger} className={image ? 'case-phone case-phone-trigger' : 'button liquid-glass-button case-gallery-live'} aria-haspopup="dialog"
      aria-label={`${action} · ${label} · ${title}`} onClick={() => {
        dialog.current?.showModal()
        closeButton.current?.focus({ preventScroll: true })
        setLoading(true)
        setOpen(true)
      }}>
      {image && <ProjectIllustration image={image} locale={locale} />}
      <span className={image ? 'case-phone-action' : 'case-gallery-live-label'}><Smartphone size={13} aria-hidden="true" />{action}</span>
    </button>
    <dialog ref={dialog} className="case-mobile-preview" aria-label={`${label} · ${title}`} onKeyDown={event => {
      if (event.key !== 'Tab' || !event.shiftKey) return
      if (event.target === closeButton.current) {
        event.preventDefault()
        externalLink.current?.focus()
      } else if (event.target === externalLink.current) {
        event.preventDefault()
        const lastControl = event.currentTarget.querySelector('iframe') ?? closeButton.current
        lastControl?.focus()
      }
    }} onClose={() => {
      frameKeys.current?.abort()
      setOpen(false)
      trigger.current?.focus({ preventScroll: true })
    }}>
      <header className="case-mobile-toolbar">
        <div>
          <strong>{label}</strong>
          <a ref={externalLink} href={url} target="_blank" rel="noopener noreferrer">{local('Abrir em nova aba', 'Open in new tab')[locale]}<ArrowUpRight size={14} aria-hidden="true" /></a>
        </div>
        <button type="button" ref={closeButton} className="icon-button liquid-glass-button" autoFocus onClick={() => dialog.current?.close()}
          aria-label={local('Fechar versão mobile', 'Close mobile preview')[locale]}><X size={20} /></button>
      </header>
      <div className="case-mobile-viewport" data-loading={loading || undefined}>
        {open && <iframe title={`${title} · ${label}`} src={url} referrerPolicy="no-referrer" aria-busy={loading}
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
          onLoad={event => {
            setLoading(false)
            frameKeys.current?.abort()
            const child = event.currentTarget.contentDocument
            if (!child) return
            const keys = new AbortController()
            frameKeys.current = keys
            child.addEventListener('keydown', key => {
              if (key.key !== 'Escape' || key.defaultPrevented || child.querySelector(':modal')) return
              key.preventDefault()
              dialog.current?.close()
            }, { signal: keys.signal })
          }} />}
        {open && loading && <div className="project-window-loader case-mobile-loader" role="status">
          <span className="visually-hidden">{local('Carregando a versão mobile', 'Loading mobile preview')[locale]}</span>
          <ThreeBodyLoader />
        </div>}
      </div>
    </dialog>
  </>
}

export function ProjectCaseMedia({ project, locale }: { project: Project; locale: Locale }) {
  const mobile = project.gallery?.find(image => image.height > image.width) ??
    (project.showcase?.image && project.showcase.image.height > project.showcase.image.width ? project.showcase.image : undefined)
  if (!project.image && !mobile) return null
  const screenshot = project.image && project.image.width > project.image.height
  const previewUrl = mobilePreviewUrl(project)
  return <figure className="project-detail-cover case-media" data-phone={Boolean(mobile && project.image)} onPointerMove={moveCaseLight}>
    <div className={screenshot ? 'case-browser' : 'case-photo'}>
      {screenshot && <div className="case-browser-chrome" aria-hidden="true"><i /><i /><i /><span /></div>}
      <ProjectIllustration image={project.image ?? mobile} locale={locale} eager />
    </div>
    {mobile && project.image && (previewUrl
      ? <MobileProjectPreview image={mobile} locale={locale} title={project.title} url={previewUrl} />
      : <div className="case-phone"><ProjectIllustration image={mobile} locale={locale} /></div>)}
  </figure>
}

function Gallery({ images, locale, embedded, note, preview }: {
  images: readonly ProjectImage[]; locale: Locale; embedded?: boolean; note?: string; preview?: { title: string; url: string }
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLAnchorElement>(null)
  const [index, setIndex] = useState<number>()
  const [zoom, setZoom] = useState(false)
  const title = embedded ? local('Explore a experiência', 'Explore the experience')[locale] : local('Galeria', 'Gallery')[locale]
  const selected = index === undefined ? undefined : images[index]
  const move = (offset: number) => { setZoom(false); setIndex(value => ((value ?? 0) + images.length + offset) % images.length) }
  return <section className={embedded ? 'case-gallery' : undefined} aria-labelledby="project-gallery-title" data-case-reveal={embedded || undefined}>
    <h2 id="project-gallery-title" data-scroll-reveal="quiet">{title}</h2>
    {embedded && <p>{local('Veja a interface em detalhe e como ela se adapta a diferentes telas.', 'See the interface up close and how it adapts to different screens.')[locale]}</p>}
    <div className="project-gallery">
      {images.map((image, position) => {
        const portrait = image.height > image.width
        const thumbnail = <a href={image.src} key={image.src} className="gallery-thumbnail" data-scroll-reveal="" data-reveal-stagger
          data-portrait={portrait || undefined} aria-label={`${local('Ampliar', 'Enlarge')[locale]} · ${image.alt[locale]}`}
          onClick={(event) => {
            if (typeof dialog.current?.showModal !== 'function' || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
            event.preventDefault()
            opener.current = event.currentTarget
            setIndex(position)
            setZoom(false)
            dialog.current?.showModal()
          }}>
          <ProjectIllustration image={image} locale={locale} />
          <span className="gallery-zoom" aria-hidden="true"><ZoomIn size={18} /></span>
        </a>
        if (!embedded) return thumbnail
        return <figure key={image.src} className="case-gallery-item">
          {thumbnail}
          <figcaption className="case-gallery-caption">
            <span>{image.alt[locale]}</span>
            {portrait && preview && <MobileProjectPreview locale={locale} title={preview.title} url={preview.url} />}
          </figcaption>
        </figure>
      })}
      {embedded && images.length === 1 && note && <div className="case-gallery-note">
        {images[0].height > images[0].width ? <Smartphone aria-hidden="true" /> : <Monitor aria-hidden="true" />}
        <p>{note}</p>
      </div>}
    </div>
    <dialog ref={dialog} className="project-lightbox" aria-label={title} data-zoom={zoom || undefined}
      onKeyDown={event => {
        if (images.length < 2 || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return
        event.preventDefault()
        move(event.key === 'ArrowLeft' ? -1 : 1)
      }} onClose={() => opener.current?.focus({ preventScroll: true })}>
      <button type="button" className="icon-button" aria-label={local('Fechar imagem', 'Close image')[locale]} onClick={() => dialog.current?.close()}><X size={22} /></button>
      {embedded && <div className="case-viewer-controls">
        {images.length > 1 && <>
          <button type="button" className="icon-button" onClick={() => move(-1)} aria-label={local('Imagem anterior', 'Previous image')[locale]}><ArrowLeft size={19} /></button>
          <output aria-live="polite">{(index ?? 0) + 1} / {images.length}</output>
          <button type="button" className="icon-button" onClick={() => move(1)} aria-label={local('Próxima imagem', 'Next image')[locale]}><ArrowRight size={19} /></button>
        </>}
        <button type="button" className="icon-button" onClick={() => setZoom(value => !value)} aria-label={zoom ? local('Reduzir imagem', 'Zoom out')[locale] : local('Ampliar imagem', 'Zoom in')[locale]}>
          {zoom ? <ZoomOut size={19} /> : <ZoomIn size={19} />}
        </button>
      </div>}
      {selected && <div className="case-viewer-image"><ProjectIllustration image={selected} locale={locale} eager /></div>}
    </dialog>
  </section>
}

type CaseSection = ProjectSection & { role?: 'context' | 'problem' | 'solution' | 'features' }
const technologyIcons: Record<string, typeof CodeXml> = {
  React: Atom, 'Next.js': PanelTop, CSS: Palette, 'Tailwind CSS': Palette, 'Framer Motion': Zap,
}

function CaseFlow({ title, items, note, locale, technical }: {
  title: string; items: readonly ProjectSection['title'][]; note?: string; locale: Locale; technical?: boolean
}) {
  const Icon = technical ? Layers3 : Route
  return <section className="case-flow" data-case-reveal>
    <h2><Icon size={21} aria-hidden="true" />{title}</h2>
    {note && <p>{note}</p>}
    <ol>{items.map((item, index) => <li key={item.pt}>
      <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span><p>{item[locale]}</p>
    </li>)}</ol>
  </section>
}

function CaseBlocks({ sections, locale }: { sections: readonly CaseSection[]; locale: Locale }) {
  const notes = sections.filter(section => !section.ordered)
  return <>
    {notes.length > 0 && <div className="case-bento">
      {notes.map(({ title, text, items, role }) => <section key={title.pt} className="case-note" data-case-kind={role} data-case-reveal onPointerMove={moveCaseLight}>
        <h2>{title[locale]}</h2>
        {text && <p>{text[locale]}</p>}
        {items && <ul>{items.map(item => <li key={item.pt}><Check size={15} aria-hidden="true" />{item[locale]}</li>)}</ul>}
      </section>)}
    </div>}
    {sections.filter(section => section.ordered).map(section => section.items?.length
      ? <CaseFlow key={section.title.pt} title={section.title[locale]} items={section.items} note={section.text?.[locale]} locale={locale} />
      : section.text && <section key={section.title.pt} className="case-note" data-case-reveal><h2>{section.title[locale]}</h2><p>{section.text[locale]}</p></section>)}
  </>
}

export function ProjectPerspective({ project, locale, technical, onChange, embedded }: {
  project: Project; locale: Locale; technical: boolean; onChange: (technical: boolean, href: string) => void; embedded?: boolean
}) {
  const study = project.caseStudy
  const sections: CaseSection[] = []
  if (technical) {
    if (study?.technical) sections.push({ title: local('Decisões técnicas', 'Technical decisions'), text: study.technical })
    if (study?.contribution) sections.push({ title: local('Minha participação', 'My contribution'), text: study.contribution })
    if (study?.design) sections.push({ title: local('Decisões de design', 'Design decisions'), text: study.design })
    if (study?.learning) sections.push({ title: local('Aprendizado', 'Learning'), text: study.learning })
    sections.push(...project.technical ?? [])
  } else {
    if (study?.context) sections.push({ title: local('Contexto', 'Context'), text: study.context, role: 'context' })
    if (study?.problem) sections.push({ title: local('O problema', 'The problem'), text: study.problem, role: 'problem' })
    if (study?.solution) sections.push({ title: local('A solução', 'The solution'), text: study.solution, role: 'solution' })
    const features = project.features
    if (features?.[locale].length) sections.push({ title: local('Funcionalidades', 'Features'), items: features.pt.map((feature, index) => local(feature, features.en[index])), role: 'features' })
    sections.push(...project.commercial ?? [])
  }
  const gallery = project.gallery ?? []
  const previewUrl = embedded ? mobilePreviewUrl(project) : undefined
  const mobile = embedded && project.showcase?.image
  const images = mobile && mobile.height > mobile.width && !gallery.some(image => image.src === mobile.src) ? [...gallery, mobile] : gallery
  const views = [
    { page: 'project', isTechnical: false, Icon: BriefcaseBusiness,
      label: local('Visão comercial', 'Business overview'),
      hint: local('Conheça a solução e seu valor para o negócio.', 'Explore the solution and its value for the business.') },
    { page: 'project-technical', isTechnical: true, Icon: CodeXml,
      label: local('Visão técnica', 'Technical overview'),
      hint: local('Explore as tecnologias e decisões de implementação.', 'Explore the technologies and implementation decisions.') },
  ] as const
  return <>
    <nav className="project-views" id="project-perspective" role={embedded ? 'tablist' : undefined}
      data-technical={embedded ? technical : undefined}
      aria-label={local('Perspectivas do projeto', 'Project perspectives')[locale]}>
      {views.map(({ page, isTechnical, Icon, label, hint }) => <a key={page} href={`${portfolioHref(page, locale, project.slug)}#project-perspective`}
        id={embedded ? 'window-tab-' + page : undefined} role={embedded ? 'tab' : undefined}
        aria-selected={embedded ? technical === isTechnical : undefined}
        tabIndex={embedded && technical !== isTechnical ? -1 : undefined}
        aria-current={!embedded && technical === isTechnical ? 'page' : undefined} aria-controls="project-perspective-content"
        onKeyDown={event => {
          if (!embedded) return
          if (event.key === ' ') { event.preventDefault(); onChange(isTechnical, event.currentTarget.href); return }
          if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
          event.preventDefault()
          const next = event.key === 'Home' ? false : event.key === 'End' ? true : !isTechnical
          event.currentTarget.parentElement?.querySelector<HTMLElement>(`[id="window-tab-${next ? 'project-technical' : 'project'}"]`)?.focus({ preventScroll: true })
          onChange(next, event.currentTarget.href)
        }}
        onClick={(event) => {
          if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
          event.preventDefault()
          onChange(isTechnical, event.currentTarget.href)
        }}>
        <span className="feature-icon"><Icon size={21} aria-hidden="true" /></span>
        <span><strong>{label[locale]}</strong><small>{hint[locale]}</small></span>
        <ArrowRight className="project-view-arrow" size={17} aria-hidden="true" />
      </a>)}
    </nav>
    <div className="project-perspective-content" id="project-perspective-content" key={technical ? 'technical' : 'commercial'}
      role={embedded ? 'tabpanel' : undefined} tabIndex={embedded ? 0 : undefined}
      aria-labelledby={embedded ? 'window-tab-' + (technical ? 'project-technical' : 'project') : undefined}>
      {technical && <section className={embedded ? 'case-technologies' : undefined} data-case-reveal={embedded || undefined}>
        <h2 data-scroll-reveal="quiet">{local('Stack tecnológica', 'Technology stack')[locale]}</h2>
        {project.stack?.length ? <div className="case-study project-stack">{project.stack.map(({ title, tools }) => <div key={title.pt}>
          <h3>{title[locale]}</h3>
          <dl>{tools.map(({ name, usage, rationale }) => {
            const Icon = embedded ? technologyIcons[name] ?? CodeXml : CodeXml
            return <div key={name}>
              <dt><Icon size={16} aria-hidden="true" />{name}</dt>
              <dd>{usage[locale]}{rationale ? <p>{rationale[locale]}</p> : null}</dd>
            </div>
          })}</dl>
        </div>)}</div> : <ul className="tags" role="list">{project.technologies.map((tool) => <li key={tool}><CodeXml size={14} aria-hidden="true" />{tool}</li>)}</ul>}
      </section>}
      {technical && embedded && project.architecture && project.architecture.length > 0 && <CaseFlow title={local('Estrutura do projeto', 'Project structure')[locale]} items={project.architecture} locale={locale} technical />}
      {embedded ? <CaseBlocks sections={sections} locale={locale} /> : sections.length > 0 && <div className="case-study">{sections.map(({ title, text, items, ordered }) => {
        const List = ordered ? 'ol' : 'ul'
        return <div key={title.pt} data-scroll-reveal="quiet" data-reveal-stagger>
          <h2>{title[locale]}</h2>
          {text && <p>{text[locale]}</p>}
          {items?.length ? <List>{items.map((item, index) => <li key={index}>{item[locale]}</li>)}</List> : null}
        </div>
      })}</div>}
      {!technical && images.length > 0 && <Gallery images={images} locale={locale} embedded={embedded} note={study?.design?.[locale]}
        preview={previewUrl ? { title: project.title, url: previewUrl } : undefined} />}
    </div>
  </>
}
