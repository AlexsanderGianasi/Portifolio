import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { ComponentType } from 'react'
import { flushSync } from 'react-dom'
import { ArrowLeft, ArrowRight, ArrowUpRight, Link2, X } from 'lucide-react'
import { local } from './commercial'
import type { Copy, Locale } from './content'
import { ThreeBodyLoader } from './loading-screen'
import type { Project } from './portfolio-projects'
import { projectGlassStyle } from './project-showcase'
import { portfolioHref } from './site-metadata'
import { animateWindow, inViewport, prefersReducedMotion, windowEase } from './window-motion'

export type ProjectOpening = { projects: readonly Project[]; index: number; opener: HTMLAnchorElement }

export function ProjectExpandedDialog({ entry, locale, t, onDismiss, Detail }: {
  entry: ProjectOpening; locale: Locale; t: Copy; onDismiss: () => void
  Detail: ComponentType<{ locale: Locale; t: Copy; slug: string; technical: boolean; embedded: boolean; onPerspectiveChange: (next: boolean) => void; onBrowse: () => void }>
}) {
  const [index, setIndex] = useState(entry.index)
  const [technical, setTechnical] = useState(false)
  const [copied, setCopied] = useState(false)
  const [direction, setDirection] = useState(0)
  const [ready, setReady] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const animation = useRef<ReturnType<typeof animateWindow>>(null)
  const perspectiveExit = useRef<Animation | null>(null)
  const closingCard = useRef<HTMLElement | null>(null)
  const closing = useRef(false)
  const downOutside = useRef(false)
  const project = entry.projects[index]
  const total = entry.projects.length
  const href = portfolioHref(technical ? 'project-technical' : 'project', locale, project.slug)
  const demo = project.publicUrl ?? project.demoUrl
  const demoLabel = project.publicUrl ? local('Abrir site', 'Open site')[locale] : local('Abrir demonstração', 'Open demo')[locale]

  useLayoutEffect(() => {
    const element = dialog.current!
    const card = entry.opener.closest<HTMLElement>('.showcase-card')
    element.showModal()
    element.querySelector<HTMLButtonElement>('.project-window-close')?.focus({ preventScroll: true })
    const motion = animateWindow(element, card, true)
    animation.current = motion
    card?.setAttribute('data-project-origin', '')
    void motion?.finished.then(() => {
      if (!closing.current && animation.current === motion) { motion.cleanup(); animation.current = null }
    }, () => {})
    return () => {
      animation.current?.cleanup()
      perspectiveExit.current?.cancel()
      card?.removeAttribute('data-project-origin')
      closingCard.current?.removeAttribute('data-project-origin')
      if (element.open) element.close()
    }
  }, [entry])

  useEffect(() => {
    const image = content.current?.querySelector<HTMLImageElement>('.project-detail-cover img')
    const coverReady = image?.decode().catch(() => {})
    const windowReady = animation.current?.finished.catch(() => {})
    let cancelled = false
    let timer: number
    // Keep the indicator perceptible when the cover is already cached.
    const indicator = new Promise<void>(resolve => { timer = window.setTimeout(resolve, 160) })
    void Promise.all([coverReady, windowReady, indicator]).then(() => {
      if (!cancelled && !closing.current) setReady(true)
    })
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [project.slug])

  useEffect(() => {
    const viewport = scroller.current
    const article = content.current
    if (!viewport || !article || !ready) return
    const progress = () => {
      const range = viewport.scrollHeight - viewport.clientHeight
      viewport.parentElement?.style.setProperty('--project-reading', String(range > 0 ? viewport.scrollTop / range : 0))
    }
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const reveal = !media.matches ? new IntersectionObserver(entries => {
      entries.forEach(({ target, isIntersecting }) => target.toggleAttribute('data-case-visible', isIntersecting))
    }, { root: viewport, threshold: .08 }) : null
    article.querySelectorAll('[data-case-reveal]').forEach(element => reveal?.observe(element))
    const resize = new ResizeObserver(progress)
    resize.observe(viewport)
    resize.observe(article)
    viewport.addEventListener('scroll', progress, { passive: true })
    progress()
    return () => {
      viewport.removeEventListener('scroll', progress)
      viewport.parentElement?.style.removeProperty('--project-reading')
      resize.disconnect()
      reveal?.disconnect()
    }
  }, [project.slug, ready, technical])

  function close() {
    const element = dialog.current
    if (!element || closing.current) return
    closing.current = true
    perspectiveExit.current?.cancel()
    const card = document.querySelector<HTMLElement>(`[data-showcase-slug="${CSS.escape(project.slug)}"]`)
    closingCard.current = card
    const motion = animation.current ?? animateWindow(element, card, false)
    if (animation.current) animation.current.reverse()
    card?.setAttribute('data-project-origin', '')
    animation.current = motion
    function dismiss() {
      const original = entry.opener.closest('.showcase-card')
      original?.removeAttribute('data-project-origin')
      card?.removeAttribute('data-project-origin')
      dialog.current?.close()
      motion?.cleanup()
      animation.current = null
      const trigger = card?.querySelector<HTMLElement>('.showcase-face:not([inert]) [aria-haspopup="dialog"]')
      const returnFocus = trigger && inViewport(trigger.getBoundingClientRect()) ? trigger : entry.opener
      returnFocus.focus({ preventScroll: true })
      onDismiss()
    }
    if (motion) void motion.finished.then(dismiss, () => {})
    else dismiss()
  }

  function step(delta: number) {
    if (closing.current || total < 2) return
    animation.current?.finish()
    perspectiveExit.current?.cancel()
    setIndex(value => (value + delta + total) % total)
    setDirection(delta)
    setReady(false)
    setTechnical(false)
    setCopied(false)
    scroller.current?.scrollTo({ top: 0, behavior: 'instant' })
  }

  function changePerspective(next: boolean) {
    if (closing.current) return
    perspectiveExit.current?.cancel()
    if (next === technical) return
    animation.current?.finish()
    const viewport = scroller.current
    const tabs = viewport?.querySelector('.project-views')
    const shouldReset = viewport && tabs && tabs.getBoundingClientRect().top <= viewport.getBoundingClientRect().top + 8
    function restorePerspectivePosition(behavior: ScrollBehavior) {
      const target = viewport?.querySelector('.project-perspective-content')
      if (!shouldReset || !viewport || !tabs || !target) return
      viewport.scrollTo({ top: viewport.scrollTop + target.getBoundingClientRect().top - viewport.getBoundingClientRect().top - tabs.getBoundingClientRect().height - 10, behavior })
    }
    const panel = dialog.current?.querySelector('.project-perspective-content')
    if (!panel || prefersReducedMotion()) {
      flushSync(() => setTechnical(next))
      restorePerspectivePosition('instant')
      return
    }
    const exit = panel.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: 'ease-in', fill: 'forwards' })
    perspectiveExit.current = exit
    void exit.finished.then(() => {
      perspectiveExit.current = null
      flushSync(() => setTechnical(next))
      exit.cancel()
      restorePerspectivePosition('smooth')
      dialog.current?.querySelector('.project-perspective-content')?.animate(
        [{ opacity: 0, translate: '0 5px' }, { opacity: 1, translate: '0 0' }],
        { duration: 380, easing: windowEase },
      )
    }, () => {})
  }

  return <dialog ref={dialog} className="project-expanded" aria-modal="true" aria-labelledby="project-window-name" data-scroll-reveal-off
    style={projectGlassStyle(project)}
    onCancel={event => { if (event.target === event.currentTarget) { event.preventDefault(); close() } }}
    onPointerDown={event => { downOutside.current = event.target === event.currentTarget }}
    onClick={event => { if (downOutside.current && event.target === event.currentTarget) close() }}>
    <div className="project-window-backdrop" aria-hidden="true" />
    <div className="project-window">
      <div className="project-window-clip">
        <div className="project-window-inner">
          <header className="project-window-toolbar">
            <div className="project-window-identity" aria-live="polite">
              <strong id="project-window-name">{project.title}</strong>
              <span>{String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}</span>
            </div>
            <div className="project-window-actions">
              {total > 1 && <>
                <button className="icon-button liquid-glass-button project-window-prev" type="button" aria-label={local('Projeto anterior', 'Previous project')[locale]} onClick={() => step(-1)}><ArrowLeft size={18} /></button>
                <button className="icon-button liquid-glass-button project-window-next" type="button" aria-label={local('Próximo projeto', 'Next project')[locale]} onClick={() => step(1)}><ArrowRight size={18} /></button>
              </>}
              {demo && <a className="icon-button liquid-glass-button" href={demo} target="_blank" rel="noopener noreferrer" aria-label={demoLabel} title={demoLabel}><ArrowUpRight size={17} /></a>}
              {project.published && <button className="icon-button liquid-glass-button" type="button" title={local('Copiar link do projeto', 'Copy project link')[locale]}
                aria-label={local('Copiar link do projeto', 'Copy project link')[locale]} onClick={async () => {
                  const url = new URL(href, document.baseURI).href
                  try { await navigator.clipboard.writeText(url); setCopied(true) }
                  catch { window.prompt(local('Link do projeto', 'Project link')[locale], url) }
                }}><Link2 size={17} /></button>}
              <button className="icon-button liquid-glass-button project-window-close" type="button" aria-label={local('Fechar projeto', 'Close project')[locale]} onClick={close}><X size={20} /></button>
            </div>
          </header>
          <div className="visually-hidden" role="status">{copied ? local('Link copiado', 'Link copied')[locale] : ''}</div>
          {copied && <span className="project-window-copied" aria-hidden="true">{local('Link copiado', 'Link copied')[locale]}</span>}
          <div className="project-window-scroll" ref={scroller}>
            <div key={project.slug} ref={content} data-project-direction={direction} inert={!ready} aria-busy={!ready}>
              <Detail locale={locale} t={t} slug={project.slug} technical={technical} onPerspectiveChange={changePerspective} onBrowse={close} embedded />
            </div>
            {!ready && <div className="project-window-loader" role="status">
              <span className="visually-hidden">{local('Carregando projeto', 'Loading project')[locale]}</span>
              <ThreeBodyLoader />
            </div>}
          </div>
        </div>
      </div>
    </div>
  </dialog>
}
