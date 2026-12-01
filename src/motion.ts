import { useEffect } from 'react'
import type { RefObject } from 'react'

export function usePortfolioMotion(header: RefObject<HTMLElement | null>, home: boolean) {
  useEffect(() => {
    const bar = header.current
    if (!bar) return
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    const hero = home ? document.querySelector<HTMLElement>('.hero') : null
    let frame = 0
    const update = () => {
      frame = 0
      const y = window.scrollY
      const distance = document.documentElement.scrollHeight - window.innerHeight
      bar.setAttribute('data-scrolled', String(y > 12))
      bar.style.setProperty('--scroll-progress', String(distance > 0 ? Math.min(1, y / distance) : 0))
      if (hero) hero.style.setProperty('--hero-shift', `${preference.matches ? 0 : Math.min(y * .05, 24)}px`)
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    preference.addEventListener('change', schedule)
    const reveal = !preference.matches && 'IntersectionObserver' in window
      ? new IntersectionObserver((entries, observer) => {
          for (const { isIntersecting, target } of entries) {
            if (!isIntersecting) continue
            target.classList.add('is-revealed')
            observer.unobserve(target)
          }
        }, { threshold: .18 })
      : null
    document.querySelectorAll('[data-reveal]').forEach((element) => reveal?.observe(element))
    return () => {
      cancelAnimationFrame(frame)
      reveal?.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      preference.removeEventListener('change', schedule)
    }
  }, [header, home])
}
