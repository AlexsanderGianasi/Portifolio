import { useEffect } from 'react'
import type { RefObject } from 'react'
import { bindPointerMotion } from './pointer-motion'

const sectionIds = ['portfolio', 'about', 'skills', 'featured-services', 'contact']

export function useMotionMarker(ref: RefObject<HTMLElement | null>, state: string, selector: string) {
  useEffect(() => {
    const group = ref.current
    if (!group) return
    const update = () => {
      const selected = group.querySelector<HTMLElement>(selector)
      if (!selected || !selected.offsetWidth) {
        group.removeAttribute('data-marker')
        return
      }
      const container = group.getBoundingClientRect()
      const item = selected.getBoundingClientRect()
      group.style.setProperty('--marker-x', `${item.left - container.left - group.clientLeft}px`)
      group.style.setProperty('--marker-y', `${item.top - container.top - group.clientTop}px`)
      group.style.setProperty('--marker-scale', String(item.width / 100))
      group.style.setProperty('--marker-height', `${item.height}px`)
      group.setAttribute('data-marker', state)
    }
    update()
    const resize = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null
    resize?.observe(group)
    return () => resize?.disconnect()
  }, [ref, state, selector])
}

export function usePortfolioMotion(header: RefObject<HTMLElement | null>, onSection?: (id: string) => void) {
  useEffect(() => {
    const bar = header.current
    if (!bar) return
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    const hero = onSection ? document.querySelector<HTMLElement>('.hero') : null
    const stableSections = onSection ? sectionIds.flatMap((id) => document.getElementById(id) ?? []).reverse() : []
    const large = matchMedia('(min-width: 48rem)')
    const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-scroll-depth]'))
    const stopPointer = bindPointerMotion(document.body)
    let frame = 0
    let active = ''
    const update = () => {
      frame = 0
      const y = window.scrollY
      const distance = document.documentElement.scrollHeight - window.innerHeight
      const headerHeight = bar.offsetHeight
      const height = `${headerHeight}px`
      const root = document.documentElement
      if (root.style.getPropertyValue('--header-height') !== height) root.style.setProperty('--header-height', height)
      bar.setAttribute('data-scrolled', String(y > 12))
      bar.style.setProperty('--scroll-progress', String(distance > 0 ? Math.min(1, y / distance) : 0))
      if (onSection) {
        const threshold = headerHeight + Math.min(window.innerHeight * .22, 150)
        const current = stableSections.find((section) => section.getBoundingClientRect().top <= threshold)
        const id = distance > 0 && y >= distance - 1 ? 'contact' : current?.id ?? 'home'
        if (id !== active) {
          active = id
          onSection(id)
        }
      }
      const motion = !preference.matches && large.matches && !document.hidden
      if (hero) hero.style.setProperty('--hero-shift', `${motion && y < hero.offsetHeight ? Math.min(y * .04, 17) : 0}px`)
      for (const section of sections) {
        if (!motion || !section.hasAttribute('data-in-view')) {
          section.style.removeProperty('--scroll-depth')
          continue
        }
        const position = section.getBoundingClientRect()
        const offset = (window.innerHeight / 2 - position.top - position.height / 2) * .045
        section.style.setProperty('--scroll-depth', `${Math.max(-12, Math.min(12, offset))}px`)
      }
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    preference.addEventListener('change', schedule)
    large.addEventListener('change', schedule)
    const visibility = () => {
      document.documentElement.toggleAttribute('data-motion-hidden', document.hidden)
      schedule()
    }
    document.addEventListener('visibilitychange', visibility)
    visibility()
    const resize = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(schedule) : null
    resize?.observe(bar)
    resize?.observe(document.body)
    const reveal = 'IntersectionObserver' in window
      ? new IntersectionObserver((entries, observer) => {
          for (const { isIntersecting, target } of entries) {
            const retain = target.matches('[data-ambient], [data-scroll-depth]')
            if (retain) target.toggleAttribute('data-in-view', isIntersecting)
            if (!isIntersecting || !target.hasAttribute('data-reveal')) continue
            target.classList.add('is-revealed')
            if (!retain) observer.unobserve(target)
          }
          schedule()
        }, { threshold: .05 })
      : null
    const animated = '[data-reveal], [data-ambient], [data-scroll-depth]'
    document.documentElement.toggleAttribute('data-motion-observed', Boolean(reveal))
    document.querySelectorAll(animated).forEach((element) => reveal?.observe(element))
    const additions = reveal ? new MutationObserver((records) => {
      for (const { addedNodes, removedNodes } of records) {
        for (const node of removedNodes) {
          if (!(node instanceof Element) || node.isConnected) continue
          if (node.matches(animated)) reveal.unobserve(node)
          node.querySelectorAll(animated).forEach((element) => reveal.unobserve(element))
        }
        for (const node of addedNodes) {
          if (!(node instanceof Element) || !node.isConnected) continue
          if (node.matches(animated)) reveal.observe(node)
          node.querySelectorAll(animated).forEach((element) => reveal.observe(element))
        }
      }
    }) : null
    additions?.observe(document.querySelector('main') ?? document.body, { childList: true, subtree: true })
    return () => {
      cancelAnimationFrame(frame)
      reveal?.disconnect()
      additions?.disconnect()
      document.documentElement.removeAttribute('data-motion-observed')
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      preference.removeEventListener('change', schedule)
      large.removeEventListener('change', schedule)
      document.removeEventListener('visibilitychange', visibility)
      stopPointer()
      resize?.disconnect()
    }
  }, [header, onSection])
}
