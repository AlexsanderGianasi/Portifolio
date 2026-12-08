import { useEffect } from 'react'
import type { Locale } from './content'
import { portfolioHref } from './site-metadata'

const homeSections = ['home', 'about', 'portfolio', 'skills', 'contact', 'main'] as const
type HomeSection = typeof homeSections[number]

export const homeSectionHref = (locale: Locale, section: HomeSection, onHome = false) =>
  `${onHome ? '' : portfolioHref('home', locale)}#${section}`

export function useHomeNavigation(onHome: boolean) {
  useEffect(() => {
    if (!onHome) return
    const sections = new Map(homeSections.map(id => [`#${id}`, document.getElementById(id)]))
    const aliases = new Map([['#inicio', '#home'], ['#sobre', '#about'], ['#projetos', '#portfolio'], ['#habilidades', '#skills']])
    const targetFor = (hash: string) => sections.get(aliases.get(hash) ?? hash)
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let revision = 0

    function cancel() {
      revision++
      cancelAnimationFrame(frame)
    }

    function scrollTo(target: HTMLElement, animate: boolean) {
      const headerHeight = document.querySelector('header.site-header')?.getBoundingClientRect().height ?? 0
      const gap = target.id === 'home' || target.id === 'main' ? 0 : 12
      const limit = document.documentElement.scrollHeight - window.innerHeight
      const top = Math.max(0, Math.min(limit, window.scrollY + target.getBoundingClientRect().top - headerHeight - gap))
      target.focus({ preventScroll: true })
      if (Math.abs(window.scrollY - top) > 2) window.scrollTo({ top, behavior: animate && !reduced.matches ? 'smooth' : 'instant' })
    }

    function restore() {
      cancel()
      const hash = location.hash
      const target = targetFor(hash)
      if (!target) return
      const request = revision
      const ready = () => {
        if (request === revision && location.hash === hash) frame = requestAnimationFrame(() => scrollTo(target, false))
      }
      // A client-rendered Home may mount after the browser tries to resolve the fragment.
      // Fonts and history restoration can still move a section before the first stable frame.
      if (document.fonts) void document.fonts.ready.then(ready)
      else ready()
    }

    function follow(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
      const link = event.target instanceof Element ? event.target.closest('a[href]') : null
      if (!(link instanceof HTMLAnchorElement) || link.hasAttribute('download') || (link.target && link.target !== '_self')) return
      const url = new URL(link.href)
      if (url.origin !== location.origin || url.pathname !== location.pathname || url.search !== location.search) return
      const target = targetFor(url.hash)
      if (!target) return
      event.preventDefault()
      cancel()
      if (url.hash !== location.hash) history.pushState(null, '', url)
      scrollTo(target, true)
    }

    function resume(event: PageTransitionEvent) {
      if (event.persisted) restore()
    }

    restore()
    document.addEventListener('click', follow)
    window.addEventListener('hashchange', restore)
    window.addEventListener('popstate', restore)
    window.addEventListener('pageshow', resume)
    for (const event of ['wheel', 'pointerdown', 'touchstart', 'keydown']) window.addEventListener(event, cancel, { capture: true, passive: true })
    return () => {
      cancel()
      document.removeEventListener('click', follow)
      window.removeEventListener('hashchange', restore)
      window.removeEventListener('popstate', restore)
      window.removeEventListener('pageshow', resume)
      for (const event of ['wheel', 'pointerdown', 'touchstart', 'keydown']) window.removeEventListener(event, cancel, true)
    }
  }, [onHome])
}
