import { useRef, useState } from 'react'
import { ArrowRight, BriefcaseBusiness, CodeXml, ImageOff, X, ZoomIn } from 'lucide-react'
import { local } from './commercial'
import type { Locale } from './content'
import type { Project, ProjectImage, ProjectSection } from './portfolio-projects'
import { portfolioHref } from './site-metadata'

export const openProject = local('Abrir site', 'Open site')
export const learnAboutProject = local('Saiba mais', 'Learn more')
export const missingDemo = local('Demonstração indisponível', 'Demo unavailable')

export function ProjectIllustration({ image, locale, eager = false }: { image?: ProjectImage; locale: Locale; eager?: boolean }) {
  if (!image) return <span className="project-placeholder"><ImageOff size={32} aria-hidden="true" />
    {local('Imagem ainda indisponível', 'Image not yet available')[locale]}</span>
  return <img src={image.src} alt={image.alt[locale]} width={image.width} height={image.height} loading={eager ? 'eager' : 'lazy'} decoding="async" />
}

function Gallery({ images, locale }: { images: readonly ProjectImage[]; locale: Locale }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLAnchorElement>(null)
  const [selected, setSelected] = useState<ProjectImage>()
  const title = local('Galeria', 'Gallery')[locale]
  return <section aria-labelledby="project-gallery-title">
    <h2 id="project-gallery-title" data-scroll-reveal="quiet">{title}</h2>
    <div className="project-gallery">
      {images.map((image) => <a href={image.src} key={image.src} className="gallery-thumbnail" data-scroll-reveal="" data-reveal-stagger
        aria-label={`${local('Ampliar', 'Enlarge')[locale]} · ${image.alt[locale]}`}
        onClick={(event) => {
          if (typeof dialog.current?.showModal !== 'function' || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
          event.preventDefault()
          opener.current = event.currentTarget
          setSelected(image)
          dialog.current?.showModal()
        }}>
        <ProjectIllustration image={image} locale={locale} />
        <span className="gallery-zoom" aria-hidden="true"><ZoomIn size={18} /></span>
      </a>)}
    </div>
    <dialog ref={dialog} className="project-lightbox" aria-label={title} onClose={() => opener.current?.focus()}>
      <button type="button" className="icon-button" aria-label={local('Fechar imagem', 'Close image')[locale]} onClick={() => dialog.current?.close()}><X size={22} /></button>
      {selected && <ProjectIllustration image={selected} locale={locale} eager />}
    </dialog>
  </section>
}

export function ProjectPerspective({ project, locale, technical, onChange }: {
  project: Project; locale: Locale; technical: boolean; onChange: (technical: boolean, href: string) => void
}) {
  const study = project.caseStudy
  const sections: ProjectSection[] = []
  if (technical) {
    if (study?.technical) sections.push({ title: local('Decisões técnicas', 'Technical decisions'), text: study.technical })
    if (study?.contribution) sections.push({ title: local('Minha participação', 'My contribution'), text: study.contribution })
    if (study?.design) sections.push({ title: local('Decisões de design', 'Design decisions'), text: study.design })
    if (study?.learning) sections.push({ title: local('Aprendizado', 'Learning'), text: study.learning })
    sections.push(...project.technical ?? [])
  } else {
    if (study?.context) sections.push({ title: local('Contexto', 'Context'), text: study.context })
    if (study?.problem) sections.push({ title: local('O problema', 'The problem'), text: study.problem })
    if (study?.solution) sections.push({ title: local('A solução', 'The solution'), text: study.solution })
    const features = project.features
    if (features?.[locale].length) sections.push({ title: local('Funcionalidades', 'Features'), items: features.pt.map((feature, index) => local(feature, features.en[index])) })
    sections.push(...project.commercial ?? [])
  }
  const views = [
    { page: 'project', isTechnical: false, Icon: BriefcaseBusiness,
      label: local('Visão comercial', 'Business overview'),
      hint: local('Solução, funcionalidades e aplicação no negócio.', 'Solution, features, and business applications.') },
    { page: 'project-technical', isTechnical: true, Icon: CodeXml,
      label: local('Visão técnica', 'Technical overview'),
      hint: local('Tecnologias e decisões de implementação.', 'Technologies and implementation decisions.') },
  ] as const
  return <>
    <nav className="project-views" id="project-perspective" aria-label={local('Perspectivas do projeto', 'Project perspectives')[locale]}>
      {views.map(({ page, isTechnical, Icon, label, hint }) => <a key={page} href={`${portfolioHref(page, locale, project.slug)}#project-perspective`}
        aria-current={technical === isTechnical ? 'page' : undefined} aria-controls="project-perspective-content"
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
    <div className="project-perspective-content" id="project-perspective-content" key={technical ? 'technical' : 'commercial'}>
      {technical && <section>
        <h2 data-scroll-reveal="quiet">{local('Stack tecnológica', 'Technology stack')[locale]}</h2>
        {project.stack?.length ? <div className="case-study project-stack">{project.stack.map(({ title, tools }) => <div key={title.pt}>
          <h3>{title[locale]}</h3>
          <dl>{tools.map(({ name, usage, rationale }) => <div key={name}>
            <dt><CodeXml size={16} aria-hidden="true" />{name}</dt>
            <dd>{usage[locale]}{rationale ? <p>{rationale[locale]}</p> : null}</dd>
          </div>)}</dl>
        </div>)}</div> : <ul className="tags" role="list">{project.technologies.map((tool) => <li key={tool}><CodeXml size={14} aria-hidden="true" />{tool}</li>)}</ul>}
      </section>}
      {sections.length > 0 && <div className="case-study">{sections.map(({ title, text, items, ordered }) => {
        const List = ordered ? 'ol' : 'ul'
        return <div key={title.pt} data-scroll-reveal="quiet" data-reveal-stagger>
          <h2>{title[locale]}</h2>
          {text && <p>{text[locale]}</p>}
          {items?.length ? <List>{items.map((item, index) => <li key={index}>{item[locale]}</li>)}</List> : null}
        </div>
      })}</div>}
      {!technical && project.gallery?.length ? <Gallery images={project.gallery} locale={locale} /> : null}
    </div>
  </>
}
