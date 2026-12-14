import { useEffect } from 'react'
import type { RefObject } from 'react'
import { bindPointerMotion } from './pointer-motion'
import { bindVariableProximity } from './variable-proximity'
import { createScrollReveal, scrollRevealSelector } from './scroll-reveal'
import { bindSmoothWheel } from './smooth-wheel'
import type { createJourneyProgress } from './journey-progress'
import { markStartup } from './startup-timing'

const sectionIds = ['portfolio', 'about', 'skills', 'featured-services', 'contact']

export function useMotionMarker(ref: RefObject<HTMLElement | null>, state: string, selector: string) {
  useEffect(() => {
    const group = ref.current
    if (!group) return
    const desktop = matchMedia('(min-width: 57rem)')
    let resize: ResizeObserver | null = null
    const update = () => {
      const selected = group.querySelector<HTMLElement>(selector)
      if (!selected || !selected.offsetWidth) {
        group.removeAttribute('data-marker')
        return
      }
      const container = group.getBoundingClientRect()
      const item = selected.getBoundingClientRect()
      group.style.setProperty('--marker-x', `${item.left - container.left - group.clientLeft}px`)
      group.style.setProperty('--marker-scale', String(item.width / 100))
      group.setAttribute('data-marker', state)
    }
    const syncViewport = () => {
      if (!desktop.matches) {
        resize?.disconnect()
        resize = null
        group.removeAttribute('data-marker')
        return
      }
      update()
      if (typeof ResizeObserver !== 'undefined') {
        resize = new ResizeObserver(update)
        resize.observe(group)
      }
    }
    syncViewport()
    desktop.addEventListener('change', syncViewport)
    return () => {
      desktop.removeEventListener('change', syncViewport)
      resize?.disconnect()
    }
  }, [ref, state, selector])
}

export function usePortfolioMotion(header: RefObject<HTMLElement | null>, onSection?: (id: string) => void, journeyProgress?: typeof createJourneyProgress) {
  useEffect(() => {
    const bar = header.current
    if (!bar) return
    markStartup?.('motion-start')
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    const hero = onSection ? document.querySelector<HTMLElement>('.hero') : null
    const stableSections = onSection ? sectionIds.flatMap((id) => document.getElementById(id) ?? []).reverse() : []
    const large = matchMedia('(min-width: 48rem)')
    const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-scroll-depth]'))
    const stopPointer = bindPointerMotion(document.body)
    const site = bar.closest<HTMLElement>('.site')
    const proximity = site ? bindVariableProximity(site) : undefined
    const stopWheel = journeyProgress ? undefined : bindSmoothWheel(preference)
    const scrollReveal = createScrollReveal()
    let frame = 0
    let active = ''
    const update = () => {
      frame = 0
      const y = window.scrollY
      const viewport = window.innerHeight
      const distance = document.documentElement.scrollHeight - viewport
      const headerHeight = bar.offsetHeight
      const allowMotion = !preference.matches && !document.hidden
      const motion = allowMotion && large.matches
      const heroShift = hero && motion && y < hero.offsetHeight ? Math.min(y * .04, 17) : 0
      const depthOffsets = sections.map((section) => {
        if (!motion || !section.hasAttribute('data-in-view')) return null
        const { top, height } = section.getBoundingClientRect()
        return Math.max(-12, Math.min(12, (viewport / 2 - top - height / 2) * .045))
      })
      if (allowMotion) scrollReveal.measure()
      const threshold = headerHeight + Math.min(viewport * .22, 150)
      const current = onSection ? stableSections.find((section) => section.getBoundingClientRect().top <= threshold) : undefined
      const height = `${headerHeight}px`
      const root = document.documentElement
      if (root.style.getPropertyValue('--header-height') !== height) root.style.setProperty('--header-height', height)
      journey?.update(y, viewport, headerHeight)
      const scrolled = String(y > 12)
      if (bar.getAttribute('data-scrolled') !== scrolled) bar.setAttribute('data-scrolled', scrolled)
      bar.style.setProperty('--scroll-progress', String(distance > 0 ? Math.min(1, y / distance) : 0))
      if (onSection) {
        const id = distance > 0 && y >= distance - 1 ? 'contact' : current?.id ?? 'home'
        if (id !== active) {
          active = id
          onSection(id)
        }
      }
      if (hero) hero.style.setProperty('--hero-shift', `${heroShift}px`)
      sections.forEach((section, index) => {
        const offset = depthOffsets[index]
        if (offset === null) section.style.removeProperty('--scroll-depth')
        else section.style.setProperty('--scroll-depth', `${offset}px`)
      })
      scrollReveal.update(y, viewport, headerHeight, distance - y, allowMotion)
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update) }
    const journey = journeyProgress?.(schedule)
    const layoutChanged = () => {
      proximity?.clear()
      scrollReveal.invalidate()
      journey?.invalidate()
      schedule()
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', layoutChanged)
    preference.addEventListener('change', schedule)
    large.addEventListener('change', schedule)
    const visibility = () => {
      document.documentElement.toggleAttribute('data-motion-hidden', document.hidden)
      schedule()
    }
    document.addEventListener('visibilitychange', visibility)
    visibility()
    const resize = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(layoutChanged) : null
    resize?.observe(bar)
    resize?.observe(document.body)
    const reveal = 'IntersectionObserver' in window
      ? new IntersectionObserver((entries) => {
          for (const { isIntersecting, target } of entries) {
            target.toggleAttribute('data-in-view', isIntersecting)
          }
          schedule()
        }, { threshold: .05 })
      : null
    const nearby = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (target instanceof HTMLElement) scrollReveal.setVisible(target, isIntersecting)
      }
      schedule()
    }, { rootMargin: '160px 0px' }) : null
    const animated = '[data-ambient], [data-scroll-depth]'
    const register = (element: Element) => {
      if (element.matches(animated)) reveal?.observe(element)
      if (element.matches(scrollRevealSelector)) nearby?.observe(element)
    }
    document.documentElement.toggleAttribute('data-motion-observed', Boolean(reveal))
    const targets = `${animated}, ${scrollRevealSelector}`
    document.querySelectorAll(targets).forEach(register)
    const additions = nearby ? new MutationObserver((records) => {
      for (const { addedNodes, removedNodes } of records) {
        for (const node of removedNodes) {
          if (!(node instanceof Element) || node.isConnected) continue
          const unregister = (element: Element) => {
            reveal?.unobserve(element)
            nearby.unobserve(element)
            if (element instanceof HTMLElement) scrollReveal.setVisible(element, false)
          }
          if (node.matches(targets)) unregister(node)
          node.querySelectorAll(targets).forEach(unregister)
        }
        for (const node of addedNodes) {
          if (!(node instanceof Element) || !node.isConnected) continue
          register(node)
          node.querySelectorAll(targets).forEach(register)
        }
      }
      layoutChanged()
    }) : null
    additions?.observe(document.querySelector('main') ?? document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['open'] })
    markStartup?.('motion-end')
    return () => {
      cancelAnimationFrame(frame)
      journey?.dispose()
      reveal?.disconnect()
      nearby?.disconnect()
      scrollReveal.clear()
      additions?.disconnect()
      document.documentElement.removeAttribute('data-motion-observed')
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', layoutChanged)
      preference.removeEventListener('change', schedule)
      large.removeEventListener('change', schedule)
      document.removeEventListener('visibilitychange', visibility)
      stopPointer()
      proximity?.dispose()
      stopWheel?.()
      resize?.disconnect()
    }
  }, [header, journeyProgress, onSection])
}
